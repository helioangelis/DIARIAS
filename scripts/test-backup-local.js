const fs = require('fs');
const path = require('path');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const checks = [
  ['Firebase continua configurado', source.includes('projectId: "angelis-gerenciamento"')],
  ['espera pela sincronização online antes da inicialização', source.includes('await Promise.race([fsOnlineReady')],
  ['Firebase hidrata, inicia listener e envia fila pendente', source.includes("fsPullAll().then(function(){fsHydrated=true;fsStartLiveSync();return fsFlushAll();}") && source.includes('if(fsOnlineReadyResolve)fsOnlineReadyResolve();') && source.includes('fsCollection().onSnapshot(function(snapshot)') && source.includes('FS_OUTBOX_KEY')],
  ['login aplica o perfil da empresa após hidratar', source.includes("aplicarEmpresaNaUI();if(typeof updateDBStatus==='function')updateDBStatus();")],
  ['backup local nativo implementado (storage interno DATA — SEC-08)', source.includes('async function salvarBackupNativo(') && source.includes("path:'Angelis/backup_local.json'") && source.includes("directory:'DATA'") && !source.includes("directory:'EXTERNAL'")],
  ['backup local agendado após salvamentos', source.includes('function agendarBackupLocal()') && !source.includes('autoSyncGitHub')],
  ['fechamento grava backup local', source.includes('async function fecharApp(){') && source.includes('salvarBackupNativo(montarBackupJSON())')],
  ['fechamento usa saída nativa no APK', source.includes('Capacitor?.Plugins?.App?.exitApp')],
  ['funções do backup GitHub removidas', !source.includes('verificarBackupGitHub') && !source.includes('salvarNoGitHub') && !source.includes('ghSalvarBackup')],
  ['modal de backup GitHub removido', !source.includes('id="gh-modal"')],
  ['botões da interface apontam para backup local', source.includes('onclick="salvarBackupNativoManual()"')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Backup local/Firebase: ${checks.length} checks passed.`);
