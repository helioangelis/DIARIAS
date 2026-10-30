const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.json'), 'utf8'));
const source = manifest.map(f => src(f)).join('\n');
const regras = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
const auth = src('315-authperfil-js.html');
const checks = [];
function ok(nome, cond) { checks.push({ nome, ok: Boolean(cond) }); }

ok('manifest nomeia módulos novos', manifest.includes('02-login.html') && manifest.includes('13-perfil.html') && manifest.includes('315-authperfil-js.html'));
ok('tela de login no markup (02-login)', src('02-login.html').includes('id="screen-login"') && src('02-login.html').includes('authPrincipal()'));
ok('tela de perfil no markup (13-perfil)', src('13-perfil.html').includes('id="screen-perfil"') && src('13-perfil.html').includes('salvarPerfilEmpresa()'));
ok('autenticação e-mail/senha (sem anônimo)', !source.includes('signInAnonymously') && source.includes('signInWithEmailAndPassword') && source.includes('createUserWithEmailAndPassword') && source.includes('sendPasswordResetEmail'));
ok('dados por empresa em usuarios/{uid}/dados', src('31-script-core.html').includes("fsDb.collection('usuarios').doc(u).collection('dados')"));
ok('perfil salvo em usuarios/{uid}/perfil', auth.includes("collection('perfil').doc('empresa')"));
ok('regras fecham ctm_data e todo o resto', regras.includes('match /{document=**}') && regras.includes('allow read, write: if false;'));
ok('regras: dado isolado por empresa + master', regras.includes('request.auth.uid == empresa || souMaster()'));
ok('regras: master reivindicado uma única vez', regras.includes('allow create: if logado() && !existeMaster();'));
ok('regras: somente master lista empresas', regras.includes('allow list: if souMaster();'));
ok('limites de teste configuráveis pelo master', regras.includes('match /config/limites') && auth.includes('LIMITES.dias') && auth.includes('maxRegistros'));
ok('conta nova nasce vazia (sem seed automático)', auth.includes('criadoEm:firebase.firestore.FieldValue.serverTimestamp()') && !auth.includes('d.equipamentos=[{'));
ok('bloqueio de módulos ao fim do teste', src('31-script-core.html').includes('bloquearModuloTela(id)') && auth.includes('TELAS_COM_DADOS'));
ok('backup permanece na tela de fim de teste', src('13-perfil.html').includes('exportData()'));
ok('cabeçalho/relatórios usam nome da empresa', source.includes('EMP_NOME()') && source.includes('EMP_FOOTER()'));
ok('nome fixo não restou nos relatórios', !['34-funcctrl-js.html', '36-rdo-js.html', '37-transporte-js.html', '38-finais-js.html'].some(f => src(f).includes('>Angelis Gerenciamento de Obras</div>')));
ok('hero da home personalizada', src('03-home.html').includes('id="home-company-name"') && src('03-home.html').includes('Minha empresa'));
ok('menu desktop tem perfil e sair', src('01-head.html').includes("abrirModulo('perfil')") && src('01-head.html').includes('authSairPerguntar()'));
ok('sair limpa dados locais do aparelho', auth.includes('function limparDadosLocais()') && auth.includes("confirm('Sair da conta?"));
ok('contas trocadas não herdam dados locais', auth.includes('function preverContaDiferente(') && src('31-script-core.html').includes('preverContaDiferente(user.uid)'));
ok('nav bloqueia módulos sem login', src('31-script-core.html').includes('!fsUserUid()') && src('31-script-core.html').includes('mostrarTelaLogin();return;'));
ok('login fecha a tela e carrega perfil (ganchos de estado)', src('31-script-core.html').includes('onAuthEntrou(user)') && auth.includes('function onAuthEntrou(') && auth.includes('esconderTelaLogin();') && auth.includes('tentarReivindicarMaster()') && auth.includes('aplicarEmpresaNaUI();'));
ok('saiu volta para o login com aparelho limpo', auth.includes('function onAuthSaiu(){') && auth.includes('limparDadosLocais();') && auth.includes('mostrarTelaLogin();'));

const jsChain = ['31-script-core.html', '315-authperfil-js.html', '32-cadastros-js.html', '33-maquinas-js.html', '34-funcctrl-js.html', '35-refeicao-js.html', '36-rdo-js.html', '37-transporte-js.html', '38-finais-js.html'];
ok('bloco JS único (sem <script> aninhado)', jsChain.filter(f => /<\/?script/i.test(src(f))).length === 2 && src('31-script-core.html').trimStart().startsWith('<script>') && src('38-finais-js.html').trimEnd().endsWith('</script>'));

// EMP_NOME/EMP_FOOTER — fallback correto sem firebase
const iniN = auth.indexOf('function EMP_NOME()');
const fimN = auth.indexOf('function eMaster()');
if (iniN < 0 || fimN < 0) throw new Error('FAIL funções EMP_NOME/EMP_FOOTER não encontradas');
const ctx = { EMP: { razao: '', cidade: '' } };
vm.runInNewContext(auth.slice(iniN, fimN), ctx);
const nome = ctx.EMP_NOME(), footer = ctx.EMP_FOOTER();
if (nome !== 'Angelis Gerenciamento de Obras') throw new Error('FAIL fallback EMP_NOME: ' + nome);
if (footer !== 'Angelis Gerenciamento de Obras · Uberlândia, MG') throw new Error('FAIL fallback EMP_FOOTER: ' + footer);
console.log('PASS fallback EMP_NOME/EMP_FOOTER sem perfil: ' + nome);

for (const c of checks) {
  if (!c.ok) throw new Error('FAIL ' + c.nome);
  console.log('PASS ' + c.nome);
}
console.log('Multiempresa: ' + (checks.length + 1) + ' checks passed.');
