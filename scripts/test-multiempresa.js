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
ok('regras: master reivindicado uma única vez (SEC-02: só o uid do criador)', regras.includes("&& !existeMaster() && masterValido()") && regras.includes("request.auth.uid == 'zvIXSQxdBxfrDFTtoVp6hULzsj02'"));
ok('regras: somente master lista empresas', regras.includes('allow list: if souMaster();'));
ok('regras: empresa pode criar doc-pai usuarios/{uid}', regras.includes('empresaMetaValido') && regras.includes('allow create, update: if logado() && request.auth.uid == empresa && empresaMetaValido();'));
ok('login garante doc-pai da empresa', auth.includes('function fsGarantirDocEmpresa()') && auth.includes('fsGarantirDocEmpresa()'));
ok('suporte lista via collection(usuarios) — collectionGroup não tem allow list', src('316-suporte-js.html').includes("fsDb.collection('usuarios').get()") && !src('316-suporte-js.html').includes("collectionGroup('perfil')"));
ok('limites de teste configuráveis pelo master', regras.includes('match /config/limites') && auth.includes('LIMITES.dias') && auth.includes('maxRegistros'));
ok('conta nova nasce vazia (sem seed automático)', auth.includes('criadoEm:firebase.firestore.FieldValue.serverTimestamp()') && !auth.includes('d.equipamentos=[{'));
ok('bloqueio de módulos ao fim do teste', src('31-script-core.html').includes('bloquearModuloTela(id)') && auth.includes('TELAS_COM_DADOS'));
ok('backup permanece acessível no fim do teste (tela Backup & dados)', src('14-backup.html').includes('exportData()') && src('14-backup.html').includes('importData()') && !auth.includes("'backup'"));
ok('atalho de backup na home e no perfil', src('03-home.html').includes("abrirModulo('backup')") && src('13-perfil.html').includes("abrirModulo('backup')"));
ok('cabeçalho/relatórios usam nome da empresa', source.includes('EMP_NOME()') && source.includes('EMP_FOOTER()'));
ok('nome fixo não restou nos relatórios', !['34-funcctrl-js.html', '36-rdo-js.html', '37-transporte-js.html', '38-finais-js.html'].some(f => src(f).includes('>Angelis Gerenciamento de Obras</div>')));
ok('hero da home personalizada', src('03-home.html').includes('id="home-company-name"') && src('03-home.html').includes('Minha empresa'));
ok('menu desktop tem perfil e sair', src('01-head.html').includes("abrirModulo('perfil')") && src('01-head.html').includes('authSairPerguntar()'));
ok('sair limpa dados locais do aparelho', auth.includes('function limparDadosLocais()') && auth.includes("confirmarAcao('Sair da conta?"));
ok('contas trocadas não herdam dados locais', auth.includes('function preverContaDiferente(') && src('31-script-core.html').includes('preverContaDiferente(user.uid)'));
ok('nav bloqueia módulos sem login', src('31-script-core.html').includes('!fsUserUid()') && src('31-script-core.html').includes('mostrarTelaLogin();return;'));
ok('login fecha a tela e carrega perfil (ganchos de estado)', src('31-script-core.html').includes('onAuthEntrou(user)') && auth.includes('function onAuthEntrou(') && auth.includes('esconderTelaLogin();') && auth.includes('tentarReivindicarMaster()') && auth.includes('aplicarEmpresaNaUI();'));
ok('saiu volta para o login com aparelho limpo', auth.includes('function onAuthSaiu(){') && auth.includes('limparDadosLocais();') && auth.includes('mostrarTelaLogin();'));

const jsChain = ['31-script-core.html', '315-authperfil-js.html', '32-cadastros-js.html', '33-maquinas-js.html', '34-funcctrl-js.html', '35-refeicao-js.html', '36-rdo-js.html', '37-transporte-js.html', '38-finais-js.html'];
ok('bloco JS único (sem <script> aninhado)', jsChain.filter(f => /<\/?script/i.test(src(f))).length === 2 && src('31-script-core.html').trimStart().startsWith('<script>') && src('38-finais-js.html').trimEnd().endsWith('</script>'));

// ── identidade própria: sem marca CTM, sem logo embutido ──
ok('nenhuma referência à marca CTM nos fontes', !/CTM/.test(source));
ok('nenhum logo embutido em base64', !/data:image\/(png|jpeg);base64/i.test(source));
ok('logo da empresa é componentizado (logoEmpresaHTML/monograma)', auth.includes('function logoEmpresaHTML(') && auth.includes('function EMP_INICIAIS()'));
ok('header e hero usam o logo dinâmico', src('01-head.html').includes('id="hdr-logo"') && src('03-home.html').includes('id="hero-logo"') && auth.includes("getElementById('hdr-logo')") && auth.includes("getElementById('hero-logo')"));
ok('relatórios imprimem o logo/nome da empresa', ['34-funcctrl-js.html', '35-refeicao-js.html', '36-rdo-js.html', '37-transporte-js.html', '38-finais-js.html'].every(f => src(f).includes('logoEmpresaHTML(')));
ok('perfil permite enviar e remover logo', src('13-perfil.html').includes('id="pf-logo-file"') && src('13-perfil.html').includes('perfilLogoUpload(this)') && auth.includes('function perfilLogoUpload(') && auth.includes('function removerLogoEmpresa()'));
ok('logo é salvo no perfil da empresa', auth.includes('logo:EMP.logo') && auth.includes('EMP.logo=d.logo'));
ok('primeiro acesso abre o assistente de identidade', auth.includes('if(EMP_NOVO){') && auth.includes("abrirModulo('perfil')") && auth.includes('Personalize a identidade da sua empresa'));
ok('backup local fora da pasta antiga (Angelis/)', src('34-funcctrl-js.html').includes("path:'Angelis/backup_local.json'") && !source.includes('CTM_Manus'));

// EMP_NOME/EMP_FOOTER — fallback correto sem firebase
const iniN = auth.indexOf('function EMP_NOME()');
const fimN = auth.indexOf('function eMaster()');
if (iniN < 0 || fimN < 0) throw new Error('FAIL funções EMP_NOME/EMP_FOOTER não encontradas');
const ctx = { EMP: { razao: '', cidade: '' } };
vm.runInNewContext(auth.slice(iniN, fimN), ctx);
const nome = ctx.EMP_NOME(), footer = ctx.EMP_FOOTER();
if (nome !== 'Apont.AI') throw new Error('FAIL fallback EMP_NOME: ' + nome);
if (footer !== 'Apont.AI · Uberlândia, MG') throw new Error('FAIL fallback EMP_FOOTER: ' + footer);
console.log('PASS fallback EMP_NOME/EMP_FOOTER sem perfil: ' + nome);

for (const c of checks) {
  if (!c.ok) throw new Error('FAIL ' + c.nome);
  console.log('PASS ' + c.nome);
}
console.log('Multiempresa: ' + (checks.length + 1) + ' checks passed.');
