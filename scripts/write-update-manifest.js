const fs = require('fs');
const path = require('path');

const [platform, version, build, fileName, url] = process.argv.slice(2);
if (!['apk', 'desktop'].includes(platform) || !version || !build || !fileName || !url) {
  throw new Error('Uso: node scripts/write-update-manifest.js <apk|desktop> <versão> <build> <arquivo> <url>');
}
const file = path.join(__dirname, '..', 'www', 'updates', 'manifest.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
let manifest = {};
if (fs.existsSync(file)) {
  try { manifest = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { manifest = {}; }
}
manifest[platform] = { version, build: Number(build), fileName, url };
manifest.updatedAt = new Date().toISOString();
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Manifesto atualizado: ${platform} v${version} build ${build}`);
