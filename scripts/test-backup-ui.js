const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.json'), 'utf8'));
const checks = [];
const ok = (nome, cond) => { checks.push({ nome, ok: Boolean(cond) }); };

// ── tela própia ──
ok('tela Backup & dados está no manifest', manifest.includes('14-backup.html'));
const bkp = src('14-backup.html');
ok('tela com status de sincronização ao vivo', ['bkp-sync-dot', 'bkp-sync-title', 'bkp-sync-sub'].every(id => bkp.includes(id)));
ok('tela conta os registros', ['bkp-total', 'cnt-eqs', 'cnt-lans', 'cnt-func', 'cnt-diarias', 'cnt-obras'].every(id => bkp.includes(id)));
ok('destinos das cópias descritos (nuvem + aparelho)', bkp.includes('bkp-nuvem-estado') && bkp.includes('bkp-aparelho-info') && bkp.includes('área interna do aplicativo') && !bkp.includes('Angelis/backup_local.json'));
ok('ações: baixar, restaurar e cópia no aparelho', ['exportData()', 'importData()', 'salvarBackupNativoManual()'].every(fn => bkp.includes(fn)));
ok('cópia no aparelho começa oculta (só APK)', bkp.includes('id="btn-bkp-aparelho"') && bkp.includes('hidden'));
ok('logout encerra sessão e abre a landing na web', src('315-authperfil-js.html').includes('firebase.auth().signOut()') && src('315-authperfil-js.html').includes('angelis-gerenciamento.web.app') && src('315-authperfil-js.html').includes('window.location.href'));

// ── home limpa ──
const home = src('03-home.html');
ok('aviso "exporte diariamente" removido da home', !home.includes('Exporte diariamente') && !home.includes('o banco local pode ser limpo'));
ok('card antigo de backup removido da home', !home.includes('backup-card') && !home.includes('db-count'));
ok('home traz atalho para Backup & dados', home.includes("abrirModulo('backup')") && home.includes('bkp-strip') && home.includes('Tudo salvo automaticamente na nuvem'));
ok('home sem alerta de banco vazio (silencioso)', !home.includes('alert-empty') && !home.includes('Banco vazio'));

// ── núcleo ──
const core = src('31-script-core.html');
ok('cabeçalho da tela backup configurado', core.includes("backup:      {title:'Backup',"));
ok('função de busca abre Backup & dados', core.includes("modulo:'backup'") && core.includes('Cópias de segurança'));
ok('abrirModulo prepara a tela de backup', core.includes("id==='backup'&&typeof prepararBackupScreen==='function'"));
ok('estado de sincronização isolado em função', core.includes('function estadoSincInfo()') && core.includes('function pintaEstadoSinc()') && core.includes('  pintaEstadoSinc();'));
ok('contagem total na tela backup', core.includes("getElementById('bkp-total')") && core.includes('DB.manuts.length+DB.movObra.length'));
ok('marcador do cabeçalho continua live', core.includes("const live=document.querySelector('.live')") && core.includes("live.querySelector('.dot')"));

// ── módulo de backup nativo ──
const fnc = src('34-funcctrl-js.html');
ok('tela preparada ao abrir (prepararBackupScreen)', fnc.includes('function prepararBackupScreen()') && fnc.includes('pintaEstadoSinc()'));
ok('botão "no aparelho" só aparece no APK', fnc.includes('botApar.hidden=!nativo') && fnc.includes('Cap.isNativePlatform'));
ok('última cópia no aparelho é registrada', fnc.includes("localStorage.setItem('angelis_bkp_aparelho_ts'") && fnc.includes("localStorage.getItem('angelis_bkp_aparelho_ts'"));
ok('salvar cópia atualiza a tela', fnc.includes('prepararBackupScreen();'));

// ── descoberta ──
ok('perfil aponta para Backup & dados', src('13-perfil.html').includes("abrirModulo('backup')") && src('13-perfil.html').includes('Backup &amp; dados'));
ok('menu desktop tem Backup & dados', src('01-head.html').includes("abrirModulo('backup');fecharDesktopMenus()"));

// ── perímetro ──
const auth = src('315-authperfil-js.html');
ok('backup livre durante o teste (não é tela com dados)', !auth.includes("'backup'"));
ok('bloqueio de módulos continua aplicado', auth.includes('TELAS_COM_DADOS') && core.includes('bloquearModuloTela(id)'));

for (const c of checks) {
  if (!c.ok) throw new Error('FAIL ' + c.nome);
  console.log('PASS ' + c.nome);
}
console.log('Backup & dados (tela própria): ' + checks.length + ' checks passed.');
