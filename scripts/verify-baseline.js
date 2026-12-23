const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const checks = [];
function check(name, condition, detail) {
  checks.push({name, ok: Boolean(condition), detail});
}

const manifest = JSON.parse(read('src/manifest.json'));
const modulos = manifest.map((nome) => read(path.join('src', nome))).join('\n');
const bundle = fs.existsSync(path.join(root, 'www/index.html')) ? read('www/index.html') : '';
const capacitor = JSON.parse(read('capacitor.config.json'));
const pkg = JSON.parse(read('package.json'));
const androidGradle = read('android/app/build.gradle');
const strings = read('android/app/src/main/res/values/strings.xml');
const apkWorkflow = read('.github/workflows/build-unificado.yml');
const versionName = read('VERSION_NAME').trim();
const workflows = fs.readdirSync(path.join(root, '.github/workflows')).filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'));

check('manifest lists modular source files', manifest.length >= 10 && manifest.includes('31-script-core.html'), `${manifest.length} arquivos`);
check('source size matches DIARIAS scale', modulos.length > 150000, `${modulos.length} bytes`);
check('app title is DIARIAS', modulos.includes('<title>DIARIAS</title>'));
// Fragments de JS puro NAO podem conter tags <script>: o 31-script-core.html abre
// o script principal e o 38-finais-js.html o fecha; uma tag no meio quebra o parse
// e despeja codigo cru na tela. Bundle precisa ter pares balanceados (3 vendor + principal + relatorio).
const jsFrags = manifest.filter((n) => /-js\.html$/.test(n));
const fragsOk = jsFrags.every((n) => {
  const txt = read(path.join('src', n));
  if (/<script[\s>]/i.test(txt)) return false; // nenhuma abertura
  if (n === '38-finais-js.html') return /<\/script>/.test(txt); // fecha o script principal
  return !/<\/script/i.test(txt);
});
check('fragments de JS nao tem tags de script', fragsOk, jsFrags.join(', '));
const opens = (bundle.match(/<script[\s>]/g) || []).length;
const closes = (bundle.match(/<\/script>/g) || []).length;
check('bundle tem pares de script balanceados', opens === closes && opens === 6, `opens=${opens} closes=${closes}`);
check('Firebase configuration points to own project', modulos.includes('projectId: "angelis-gerenciamento"') && modulos.includes('authDomain: "angelis-gerenciamento.firebaseapp.com"'));
check('update channel uses own Firebase Hosting', modulos.includes('https://apontaiapp.web.app/updates/manifest.json') && modulos.includes('https://angelis-gerenciamento.web.app/updates/manifest.json'));
const allowlistFn = (modulos.match(/function _urlAtualizacaoAutorizada\([^)]*\)\{.*?\}/) || [''])[0];
check('updater allowlist limited to release repository', modulos.includes('_urlAtualizacaoAutorizada') && /helioangelis\\\/Angelis-Gerenciamento-Releases\\\/releases\\\/download\\\//.test(allowlistFn) && !/web\.app|hosting|googleapis|firebase/i.test(allowlistFn), allowlistFn || 'função não encontrada');
check('DIARIAS mantém apenas Diárias e Relatório de Diárias', ['id="screen-funcctrl"', 'id="modal-dia"', 'id="tab-fc-diaria"', 'id="tab-fc-relatorio"'].every((marker) => modulos.includes(marker)) && !['screen-cadastros', 'screen-maquinas', 'screen-refeicao', 'screen-rdo', 'screen-transporte', 'screen-suporte', 'tab-fc-cadastro', 'tab-fc-diaria-maq'].some((id) => modulos.includes(`id="${id}"`)));
check('campos Funcionário e Obra seguem livres com sugestões', modulos.includes('id="dia-func"') && modulos.includes('list="dia-func-list"') && modulos.includes('id="dia-obra" list="lista-obras"') && modulos.includes('id="edt-dia-obra" list="lista-obras"'));
check('GitHub token is not embedded', !/ghp_[A-Za-z0-9]{20,}/.test(modulos));
check('real operational backup is absent', !fs.existsSync(path.join(root, 'CTM-backup.json')) && !fs.existsSync(path.join(root, 'Angelis-backup.json')));
check('generated bundle is large enough', bundle.length > 150000, `${bundle.length} bytes`);

// reconstruir o bundle a partir dos módulos (igual ao build.js) e comparar
const appVersion = process.env.APP_VERSION || versionName || '0.0';
const appBuild = process.env.APP_BUILD || '0';
const esperado = manifest.map((nome) => read(path.join('src', nome))).join('\n')
  .split('__APP_VERSION__').join(appVersion)
  .split('__APP_BUILD__').join(appBuild);
check('bundle matches modular source byte-for-byte', bundle.length > 0 && bundle === esperado, `${bundle.length} vs ${esperado.length} bytes`);
const versionText = `rev ${appVersion} · build ${appBuild}`;
check('installed version/build appears in desktop Help and mobile home', modulos.includes('id="app-version-desktop"') && modulos.includes('id="app-version-home"') && (modulos.match(/rev __APP_VERSION__ · build __APP_BUILD__/g) || []).length === 2);
check('compiled bundle substitutes both displayed version/build labels', bundle.split(versionText).length - 1 === 2 && !bundle.includes('__APP_VERSION__') && !bundle.includes('__APP_BUILD__'), versionText);

check('Capacitor app id', capacitor.appId === 'br.com.angelis.gerenciamento');
check('Capacitor app name', capacitor.appName === 'DIARIAS');
check('Android package', androidGradle.includes('br.com.angelis.gerenciamento'));
check('Android label', strings.includes('<string name="app_name">DIARIAS</string>'));
check('build unificado habilitado e workflows separados removidos', workflows.includes('build-unificado.yml') && !workflows.includes('build-apk.yml') && !workflows.includes('build-desktop.yml') && !workflows.includes('deploy-site.yml') && !workflows.includes('deploy-landing.yml') && !workflows.includes('security-scan.yml'), workflows.join(', '));
check('workflow unificado tem dispatch manual', read('.github/workflows/build-unificado.yml').includes('workflow_dispatch'));
check('APK pipeline builds release', apkWorkflow.includes('assembleRelease') && apkWorkflow.includes('app-release.apk'));
check('APK release increments versionCode', apkWorkflow.includes('versionCodeOverride=${{ env.BUILD_NUM }}') && apkWorkflow.includes('< BUILD_NUMBER') && !apkWorkflow.includes('github.run_number') && androidGradle.includes('versionCodeOverride'));
check('versionName is controlled separately', /^1\.\d+(\.\d+)?$/.test(versionName) && androidGradle.includes('versionNameOverride') && apkWorkflow.includes('VERSION_NAME'));
const releaseBuild = androidGradle.slice(androidGradle.indexOf('release {', androidGradle.indexOf('buildTypes {')));
const releaseBlock = releaseBuild.slice(0, releaseBuild.indexOf('\n        }') > 0 ? releaseBuild.indexOf('\n        }') : releaseBuild.length);
check('release exige keystore de produção (SEC-13)', releaseBlock.includes('ANGELIS_KEYSTORE_FILE') && releaseBlock.includes('GradleException') && releaseBlock.includes('signingConfig signingConfigs.release') && !releaseBlock.includes('signingConfig signingConfigs.debug'));
const cspMeta = (modulos.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/) || ['', ''])[1];
const firebaseJson = JSON.parse(read('firebase.json'));
const cspHosting = firebaseJson.hosting?.find((h) => h.site === 'apontaiapp')?.headers?.find((h) => h.headers?.some((x) => x.key === 'Content-Security-Policy'))?.headers?.find((x) => x.key === 'Content-Security-Policy')?.value || '';
check('CSP libera OCR (jsDelivr + wasm + worker)', ['script-src', 'connect-src', 'worker-src'].every((d) => new RegExp(`(?:^|; )${d} [^;]*cdn\\.jsdelivr\\.net`).test(cspMeta)) && cspMeta.includes("'wasm-unsafe-eval'") && cspMeta.includes('tessdata.projectnaptha.com') && cspMeta.includes('worker-src') && cspHosting.includes("'wasm-unsafe-eval'") && cspHosting.includes('https://cdn.jsdelivr.net') && cspHosting.includes('https://tessdata.projectnaptha.com') && cspHosting.includes('worker-src'));
check('package identity is Angelis', pkg.name === 'angelis-gerenciamento' && pkg.build?.appId === 'br.com.angelis.gerenciamento.desktop');
check('no ctm-gestao credential remains', !modulos.includes('AIzaSy' + 'CqvAExQYfvpI9sYc7lUDY8XskT9U9Fvag') && !modulos.includes('projectId: "ctm-gestao"'));
// multiempresa
const autenticacao = modulos.includes('02-login.html') ? true : manifest.includes('02-login.html');
check('multiempresa: login por e-mail/senha (sem anônimo)', !modulos.includes('signInAnonymously') && modulos.includes('signInWithEmailAndPassword') && modulos.includes('screen-login'));
check('multiempresa: dados isolados por conta', modulos.includes("collection('usuarios').doc(u).collection('dados')"));
const regrasFs = fs.existsSync(path.join(root, 'firestore.rules')) ? read('firestore.rules') : '';
check('multiempresa: regras fecham o banco por padrão', regrasFs.includes('match /{document=**}') && regrasFs.includes('allow read, write: if false;'));
check('multiempresa: perfil da empresa nos relatórios', modulos.includes('EMP_NOME()') && modulos.includes('EMP_FOOTER()') && modulos.includes('screen-perfil'));
check('multiempresa: limite de teste configurável', modulos.includes('maxRegistros') && modulos.includes('bloquearModuloTela(id)'));

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'} ${item.name}${item.detail ? ` (${item.detail})` : ''}`);
}
if (failed.length) process.exit(1);
console.log(`Baseline DIARIAS: ${checks.length} checks passed.`);
