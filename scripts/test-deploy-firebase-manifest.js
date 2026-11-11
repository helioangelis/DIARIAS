'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { HOSTING_SCOPE, createJwtAssertion, deployManifest } = require('./deploy-firebase-manifest');

async function run() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const serviceAccount = {
    type: 'service_account', // nosemgrep: generic.secrets.security.detected-google-gcm-service-account.detected-google-gcm-service-account — chave RSA gerada em RUNTIME (generateKeyPairSync), fixture de teste
    client_email: 'angelis-deploy@example.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    token_uri: 'https://oauth2.googleapis.com/token',
  };
  const assertion = createJwtAssertion(serviceAccount, 1800000000);
  const [encodedHeader, encodedClaims, encodedSignature] = assertion.split('.');
  const signingInput = Buffer.from(`${encodedHeader}.${encodedClaims}`);
  assert(crypto.verify('RSA-SHA256', signingInput, publicKey, Buffer.from(encodedSignature, 'base64url')));
  const claims = JSON.parse(Buffer.from(encodedClaims, 'base64url').toString('utf8'));
  assert.strictEqual(claims.scope, HOSTING_SCOPE, 'JWT must request only the Firebase Hosting scope');
  assert.strictEqual(claims.iss, serviceAccount.client_email);
  assert.strictEqual(claims.exp - claims.iat, 3600);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'angelis-firebase-manifest-'));
  const manifestPath = path.join(directory, 'manifest.json');
  const manifest = JSON.stringify({ apk: { version: '1.1.0', build: 52, fileName: 'angelis-gerenciamento.apk', url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-build-52/angelis-gerenciamento.apk' } });
  fs.writeFileSync(manifestPath, `${manifest}\n`);

  const calls = [];
  let expectedCompressed;
  const fetchImpl = async (url, options = {}) => {
    const method = options.method || 'GET';
    if (url === serviceAccount.token_uri) {
      calls.push('oauth');
      const form = new URLSearchParams(options.body);
      const tokenAssertion = form.get('assertion');
      const parts = tokenAssertion.split('.');
      assert.strictEqual(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
      assert(crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), publicKey, Buffer.from(parts[2], 'base64url')));
      return reply(200, { access_token: 'test-access-token', expires_in: 3600 });
    }
    assert.strictEqual(options.headers.Authorization, 'Bearer test-access-token');
    if (url.endsWith('/sites/angelis-gerenciamento/channels/live') && method === 'GET') {
      calls.push('channel');
      return reply(200, { name: 'sites/angelis-gerenciamento/channels/live', release: { version: { name: 'sites/angelis-gerenciamento/versions/live-v1' } } });
    }
    if (url.endsWith('/sites/angelis-gerenciamento/versions:clone') && method === 'POST') {
      calls.push('clone');
      assert.deepStrictEqual(JSON.parse(options.body), { sourceVersion: 'sites/angelis-gerenciamento/versions/live-v1', finalize: false });
      return reply(200, { name: 'operations/clone-v2', done: true, response: { name: 'sites/angelis-gerenciamento/versions/cloned-v2' } });
    }
    if (url.endsWith('/sites/angelis-gerenciamento/versions/cloned-v2:populateFiles') && method === 'POST') {
      calls.push('populate');
      const request = JSON.parse(options.body);
      assert.deepStrictEqual(Object.keys(request.files), ['/updates/manifest.json'], 'only the manifest path should be changed');
      const hash = request.files['/updates/manifest.json'];
      const expectedHash = crypto.createHash('sha256').update(zlib.gzipSync(Buffer.from(`${manifest}\n`), { mtime: 0 })).digest('hex');
      assert.strictEqual(hash, expectedHash, 'Firebase path hash must match the gzipped manifest content');
      return reply(200, { uploadUrl: 'https://upload-firebasehosting.googleapis.com/upload/sites/angelis-gerenciamento/versions/cloned-v2/files', uploadRequiredHashes: [hash] });
    }
    if (url.startsWith('https://upload-firebasehosting.googleapis.com/') && method === 'POST') {
      calls.push('upload');
      expectedCompressed = options.body;
      assert.strictEqual(options.headers['Content-Type'], 'application/octet-stream');
      assert.strictEqual(options.redirect, 'error');
      assert.strictEqual(zlib.gunzipSync(options.body).toString('utf8'), `${manifest}\n`);
      return reply(200, null);
    }
    if (url.endsWith('/sites/angelis-gerenciamento/versions/cloned-v2?updateMask=status') && method === 'PATCH') {
      calls.push('finalize');
      assert.deepStrictEqual(JSON.parse(options.body), { status: 'FINALIZED' });
      return reply(200, { name: 'sites/angelis-gerenciamento/versions/cloned-v2', status: 'FINALIZED' });
    }
    if (url.includes('/sites/angelis-gerenciamento/releases?versionName=') && method === 'POST') {
      calls.push('release');
      const parsed = new URL(url);
      assert.strictEqual(parsed.searchParams.get('versionName'), 'sites/angelis-gerenciamento/versions/cloned-v2');
      return reply(200, { name: 'sites/angelis-gerenciamento/releases/manifest-v2' });
    }
    throw new Error(`Unexpected Firebase API request: ${method} ${url}`);
  };

  try {
    const result = await deployManifest({ serviceAccount, siteId: 'angelis-gerenciamento', manifestPath, fetchImpl, sleepImpl: async () => {}, maxPolls: 2 });
    assert.deepStrictEqual(calls, ['oauth', 'channel', 'clone', 'populate', 'upload', 'finalize', 'release']);
    assert.strictEqual(result.sourceVersion, 'sites/angelis-gerenciamento/versions/live-v1');
    assert.strictEqual(result.versionName, 'sites/angelis-gerenciamento/versions/cloned-v2');
    assert.strictEqual(result.releaseName, 'sites/angelis-gerenciamento/releases/manifest-v2');
    assert(expectedCompressed && result.manifestHash);
    console.log('Firebase Hosting REST deploy tests: JWT scope, live clone, manifest-only upload, finalize and release passed.');
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

function reply(status, payload) {
  const body = payload === null ? '' : JSON.stringify(payload);
  return { ok: status >= 200 && status < 300, status, statusText: '', text: async () => body };
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
