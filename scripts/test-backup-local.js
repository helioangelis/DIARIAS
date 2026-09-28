const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');
const checks = [
  ['Firebase continua configurado', source.includes('projectId: "ctm-gestao"')],
  ['espera pela sincronização online antes da inicialização', source.includes('await Promise.race([fsOnlineReady')],
  ['Firebase resolve a inicialização após o pull', source.includes('fsPullAll().finally(function(){if(fsOnlineReadyResolve)fsOnlineReadyResolve();})')],
  ['backup local nativo implementado', source.includes('async function salvarBackupNativo(') && source.includes("path:'CTM_Manus/backup_local.json'")],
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
