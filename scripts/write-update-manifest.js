const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const [platform, version, build, fileName, url, shaOrFile] = process.argv.slice(2);
if (!['apk', 'desktop'].includes(platform) || !version || !build || !fileName || !url || !shaOrFile) {
  throw new Error('Uso: node scripts/write-update-manifest.js <apk|desktop> <versão> <build> <arquivo> <url> <sha256|caminho-local>');
}

function normalizarSha256(value) {
  const raw = String(value || '').trim().replace(/^sha256:/i, '');
  if (!/^[a-f0-9]{64}$/i.test(raw)) return null;
  return raw.toLowerCase();
}

function resolverSha256(value) {
  const direto = normalizarSha256(value);
  if (direto) return direto;
  const filePath = path.resolve(value);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    throw new Error(`Arquivo para SHA-256 não encontrado: ${filePath}`);
  }
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const sha256 = resolverSha256(shaOrFile);
const file = path.join(__dirname, '..', 'www', 'updates', 'manifest.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
let manifest = {};
if (fs.existsSync(file)) {
  try { manifest = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { manifest = {}; }
}
manifest[platform] = { version, build: Number(build), fileName, url, sha256 };
manifest.updatedAt = new Date().toISOString();
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Manifesto atualizado: ${platform} v${version} build ${build} sha256=${sha256}`);
