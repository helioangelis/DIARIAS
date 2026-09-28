const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const checks = [];
function check(name, condition, detail) {
  checks.push({name, ok: Boolean(condition), detail});
}

const source = read('src/app.html');
const bundle = fs.existsSync(path.join(root, 'www/index.html')) ? read('www/index.html') : '';
const capacitor = JSON.parse(read('capacitor.config.json'));
const pkg = JSON.parse(read('package.json'));
const androidGradle = read('android/app/build.gradle');
const strings = read('android/app/src/main/res/values/strings.xml');
const apkWorkflow = read('.github/workflows/build-apk.yml');
const versionName = read('VERSION_NAME').trim();
const workflows = fs.readdirSync(path.join(root, '.github/workflows')).filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'));

check('source size matches build-62 scale', source.length > 470000, `${source.length} bytes`);
check('original single-page source is present', source.includes('CTM Manus – Sistema de Gestão V10'));
check('Firebase configuration remains shared', source.includes('projectId: "ctm-gestao"'));
check('all core modules remain in source', ['RDO', 'TRANSPORTE', 'REFEIÇÕES', 'CHEGADA/SAÍDA DE MATERIAIS'].every((marker) => source.includes(marker)));
check('GitHub token is not embedded', !/ghp_[A-Za-z0-9]{20,}/.test(source));
check('real operational backup is absent', !fs.existsSync(path.join(root, 'CTM-backup.json')));
check('generated bundle is large enough', bundle.length > 470000, `${bundle.length} bytes`);
check('Capacitor app id is parallel', capacitor.appId === 'br.com.ctm.manus');
check('Capacitor app name is CTM Manus', capacitor.appName === 'CTM Manus');
check('Android package is parallel', androidGradle.includes('br.com.ctm.manus'));
check('Android label is CTM Manus', strings.includes('<string name="app_name">CTM Manus</string>'));
check('APK workflow remains enabled', workflows.includes('build-apk.yml'), workflows.join(', '));
check('desktop workflow is manual only', !workflows.includes('build-desktop.yml') || read('.github/workflows/build-desktop.yml').includes('workflow_dispatch'));
check('APK pipeline builds release', apkWorkflow.includes('assembleRelease') && apkWorkflow.includes('app-release.apk'));
check('APK release increments versionCode', apkWorkflow.includes('versionCodeOverride=${{ github.run_number }}') && androidGradle.includes('versionCodeOverride'));
check('versionName is controlled separately', /^(1\.\d+)$/.test(versionName) && androidGradle.includes('versionNameOverride') && apkWorkflow.includes('VERSION_NAME'));
check('release has temporary installable signing', androidGradle.includes('release') && androidGradle.includes('signingConfig signingConfigs.debug'));
check('package identity is CTM Manus', pkg.name === 'ctm-manus' && pkg.build?.appId === 'br.com.ctm.manus.desktop');

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'} ${item.name}${item.detail ? ` (${item.detail})` : ''}`);
}
if (failed.length) process.exit(1);
console.log(`Baseline build-62: ${checks.length} checks passed.`);
