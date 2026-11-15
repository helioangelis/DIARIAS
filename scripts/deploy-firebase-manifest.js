'use strict';

const crypto = require('crypto');
const fs = require('fs');
const zlib = require('zlib');

const API_BASE = 'https://firebasehosting.googleapis.com/v1beta1';
const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token';
const HOSTING_SCOPE = 'https://www.googleapis.com/auth/firebase.hosting';

function createJwtAssertion(serviceAccount, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!serviceAccount || !serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error('A credencial Firebase precisa conter client_email e private_key.');
  }
  const tokenUri = serviceAccount.token_uri || DEFAULT_TOKEN_URI;
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claims = Buffer.from(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: HOSTING_SCOPE,
    aud: tokenUri,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  })).toString('base64url');
  const unsigned = `${header}.${claims}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), serviceAccount.private_key).toString('base64url');
  return `${unsigned}.${signature}`;
}

async function responseJson(response, label) {
  const text = await response.text();
  let data = {};
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  if (!response.ok) {
    const detail = data.error && data.error.message ? data.error.message : (data.message || text || response.statusText || 'sem detalhes');
    throw new Error(`${label} falhou (HTTP ${response.status}): ${String(detail).slice(0, 1200)}`);
  }
  return data;
}

async function getAccessToken(serviceAccount, fetchImpl = fetch) {
  const assertion = createJwtAssertion(serviceAccount);
  const response = await fetchImpl(serviceAccount.token_uri || DEFAULT_TOKEN_URI, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });
  const data = await responseJson(response, 'OAuth token exchange');
  if (!data.access_token) throw new Error('OAuth não retornou access_token.');
  return data.access_token;
}

async function apiRequest(fetchImpl, url, token, method = 'GET', body = undefined) {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
  const options = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await fetchImpl(url, options);
  return responseJson(response, `Firebase Hosting ${method} ${url}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function deployManifest({ serviceAccount, siteId = 'angelis-gerenciamento', manifestPath, fetchImpl = fetch, sleepImpl = sleep, maxPolls = 120 }) {
  if (!manifestPath || !fs.existsSync(manifestPath)) throw new Error(`Manifesto não encontrado: ${manifestPath || '(caminho vazio)'}`);
  const manifestBytes = fs.readFileSync(manifestPath);
  const compressed = zlib.gzipSync(manifestBytes, { mtime: 0 });
  const manifestHash = crypto.createHash('sha256').update(compressed).digest('hex');
  const token = await getAccessToken(serviceAccount, fetchImpl);
  const sitePath = `sites/${siteId}`;

  // Clonar a versão live preserva index.html, assets, rewrites e headers atuais.
  const channel = await apiRequest(fetchImpl, `${API_BASE}/${sitePath}/channels/live`, token);
  const sourceVersion = channel.release && channel.release.version && channel.release.version.name;
  if (!sourceVersion) throw new Error('O canal live não informou uma versão para clonar; o site não foi alterado.');

  let operation = await apiRequest(fetchImpl, `${API_BASE}/${sitePath}/versions:clone`, token, 'POST', {
    sourceVersion,
    finalize: false,
  });
  for (let attempt = 0; !operation.done && attempt < maxPolls; attempt += 1) {
    if (!operation.name) throw new Error('A clonagem Firebase não retornou o nome da operação.');
    await sleepImpl(1000);
    operation = await apiRequest(fetchImpl, `${API_BASE}/${operation.name}`, token);
  }
  if (!operation.done) throw new Error('Tempo esgotado aguardando a clonagem da versão live.');
  if (operation.error) throw new Error(`Clonagem da versão live falhou: ${JSON.stringify(operation.error).slice(0, 1200)}`);

  const versionName = operation.response && (operation.response.name || (operation.response.version && operation.response.version.name));
  if (!versionName || !versionName.startsWith(`${sitePath}/versions/`)) {
    throw new Error('A clonagem não retornou uma versão válida para o site de destino.');
  }

  const populated = await apiRequest(fetchImpl, `${API_BASE}/${versionName}:populateFiles`, token, 'POST', {
    files: { '/updates/manifest.json': manifestHash },
  });
  if (!populated.uploadUrl || !Array.isArray(populated.uploadRequiredHashes)) {
    throw new Error('Firebase não retornou os dados de upload do manifesto.');
  }
  const uploadUrl = new URL(populated.uploadUrl);
  if (uploadUrl.protocol !== 'https:' || uploadUrl.hostname !== 'upload-firebasehosting.googleapis.com' || uploadUrl.username || uploadUrl.password) {
    throw new Error('Firebase retornou um destino de upload não autorizado.');
  }
  if (populated.uploadRequiredHashes.includes(manifestHash)) {
    uploadUrl.pathname = `${uploadUrl.pathname.replace(/\/+$/, '')}/${manifestHash}`;
    const uploadResponse = await fetchImpl(uploadUrl.toString(), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/octet-stream' },
      body: compressed,
      redirect: 'error',
    });
    await responseJson(uploadResponse, 'Upload do manifesto Firebase');
  }

  await apiRequest(fetchImpl, `${API_BASE}/${versionName}?updateMask=status`, token, 'PATCH', { status: 'FINALIZED' });
  const release = await apiRequest(
    fetchImpl,
    `${API_BASE}/${sitePath}/releases?versionName=${encodeURIComponent(versionName)}`,
    token,
    'POST',
    { message: 'Atualização do manifesto automático do Angelis Gerenciamento de Obras' },
  );
  return { sourceVersion, versionName, releaseName: release.name, manifestHash };
}

async function main() {
  const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawCredentials) throw new Error('O segredo FIREBASE_SERVICE_ACCOUNT_ANGELIS_GERENCIAMENTO não está configurado.');
  let serviceAccount;
  try { serviceAccount = JSON.parse(rawCredentials); }
  catch { throw new Error('O segredo FIREBASE_SERVICE_ACCOUNT_ANGELIS_GERENCIAMENTO não contém JSON válido.'); }
  const manifestPath = process.argv[2] || 'www/updates/manifest.json';
  // Canal de atualização vive nos DOIS sites: apontai.web.app (novo) e o antigo,
  // porque os instaladores já distribuídos ainda podem apontar para o antigo.
  const sites = ['apontaiapp', 'angelis-gerenciamento'];
  const resultados = [];
  for (const siteId of sites) {
    try {
      const result = await deployManifest({ serviceAccount, manifestPath, siteId });
      console.log(`Manifesto publicado no Firebase Hosting (${siteId}): ${result.releaseName} (versão clonada ${result.sourceVersion} -> ${result.versionName}).`);
      resultados.push({ siteId, ok: true });
    } catch (e) {
      console.warn(`Falha no deploy do manifesto em "${siteId}": ${e.message}`);
      resultados.push({ siteId, ok: false, erro: e.message });
    }
  }
  if (resultados.every(r => !r.ok)) throw new Error('Nenhum dos sites aceitou o deploy do manifesto.');
}

if (require.main === module) {
  main().catch(error => {
    console.error(`Deploy REST do manifesto falhou: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { API_BASE, HOSTING_SCOPE, createJwtAssertion, deployManifest };
