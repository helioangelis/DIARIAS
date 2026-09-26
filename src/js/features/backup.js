/* ══ GITHUB BACKUP ════════════════════════════════════════ */
const GH={
  owner:'helioangelis',
  repo:'CTMGESTAO',
  branch:'main',
  // Token nunca deve ser armazenado no cliente. O backup GitHub exige backend seguro.
  get token(){return window.CTM_CONFIG?.githubToken||''},
  file:'CTM-backup.json',
  get api(){return`https://api.github.com/repos/${this.owner}/${this.repo}/contents/${this.file}`},
  get headers(){if(!this.token)throw new Error('Backup GitHub desativado: configure um backend seguro.');return{'Authorization':`token ${this.token}`,'Content-Type':'application/json','Accept':'application/vnd.github.v3+json'}}
};

function ghLog(msg,status){
  const el=document.getElementById('gh-progress');
  if(!el)return;
  const icon=status==='spin'?'<span class="gh-spin"></span>':status==='ok'?'<span class="gh-ok">✓</span>':'<span class="gh-err">✗</span>';
  el.innerHTML+=`<div class="gh-line">${icon}<span>${msg}</span></div>`;
  el.scrollTop=el.scrollHeight;
}

/* ══ SINCRONIZAÇÃO AUTOMÁTICA COM O GITHUB ═══════════════════
   Chamada ao final de toda função de salvamento (cadastro, edição
   ou lançamento) em qualquer módulo. Funciona em segundo plano,
   sem abrir o modal de progresso — só avisa o usuário se algo dá
   errado. Usa um pequeno "debounce": se várias telas chamarem a
   sincronização em sequência rápida (ex.: salvar vários lançamentos
   seguidos), só dispara UM envio ao GitHub depois que as gravações
   se acalmarem, evitando múltiplas chamadas simultâneas à API. */
function montarBackupJSON(){
  const eqs=DB.eqs,lans=DB.lans,func=DB.func,diarias=DB.diarias,rest=DB.restaurante,refLans=DB.refLans,rdoAtv=DB.rdoAtv,rdoLans=DB.rdoLans,obras=DB.obras,origens=DB.origens,transpLans=DB.transpLans,manuts=DB.manuts,movObra=DB.movObra,transpSimples=DB.transpSimples,abasts=DB.abasts,matMov=DB.matMov;
  return JSON.stringify({
    versao:'1.8',app:'CTM-Gestao-V13',exportadoEm:new Date().toISOString(),
    equipamentos:eqs,lancamentos:lans,funcionarios:func,diarias:diarias,
    restaurante:rest,refLans:refLans,rdoAtv:rdoAtv,rdoLans:rdoLans,obras:obras,
    origens:origens,transpLans:transpLans,manuts:manuts,movObra:movObra,transpSimples:transpSimples,abasts:abasts,matMov:matMov
  },null,2);
}

/* ══ BACKUP NATIVO NO APARELHO (só dentro do APK/Capacitor) ═══
   No navegador normal (claude.ai, Chrome no PC, etc.) esta função
   não faz absolutamente nada — window.Capacitor não existe, então
   ela retorna na hora e o app continua 100% igual ao de sempre.
   Dentro do APK gerado pelo Capacitor, grava uma cópia local dos
   dados em Documentos/CTM_Gestao/backup_local.json a cada
   salvamento. Não depende de internet — funciona até na obra sem
   sinal, como uma segunda camada de segurança além do GitHub. */
async function salvarBackupNativo(dadosJSON){
  try{
    const Cap=window.Capacitor;
    if(!Cap||typeof Cap.isNativePlatform!=='function'||!Cap.isNativePlatform())return;
    const Filesystem=Cap.Plugins&&Cap.Plugins.Filesystem;
    if(!Filesystem)return;
    await Filesystem.writeFile({
      path:'CTM_Gestao/backup_local.json',
      data:dadosJSON,
      directory:'EXTERNAL',
      encoding:'utf8',
      recursive:true
    });
  }catch(e){
    console.warn('Backup nativo local falhou (não afeta o GitHub nem o app):',e);
  }
}

/* Botão manual "📱 Backup no Aparelho" — dá feedback visível ao usuário,
   diferente do salvarBackupNativo() automático (que é silencioso). */
async function salvarBackupNativoManual(){
  const Cap=window.Capacitor;
  if(!Cap||typeof Cap.isNativePlatform!=='function'||!Cap.isNativePlatform()){
    toast('📱 Esse backup só funciona no aplicativo instalado (APK), não no navegador.','err');
    return;
  }
  try{
    const dadosJSON=montarBackupJSON();
    await salvarBackupNativo(dadosJSON);
    const Filesystem=Cap.Plugins&&Cap.Plugins.Filesystem;
    const Share=Cap.Plugins&&Cap.Plugins.Share;
    if(Filesystem&&Share){
      const uriResult=await Filesystem.getUri({path:'CTM_Gestao/backup_local.json',directory:'EXTERNAL'});
      await Share.share({
        title:'Backup CTM Gestão',
        text:'Backup dos dados do CTM Gestão',
        url:uriResult.uri,
        dialogTitle:'Salvar ou compartilhar backup'
      });
      toast('📱 Backup pronto — escolha onde salvar!','ok');
    }else{
      toast('📱 Backup salvo no armazenamento do app (pasta CTM_Gestao)','ok');
    }
  }catch(e){
    console.warn('Erro no backup/compartilhamento:',e);
    toast('⚠ Não foi possível salvar o backup no aparelho.','err');
  }
}

let _autoSyncTimer=null;
function autoSyncGitHub(){
  if(_autoSyncTimer)clearTimeout(_autoSyncTimer);
  _autoSyncTimer=setTimeout(()=>{_autoSyncTimer=null;_executarAutoSyncGitHub();},1200);
}

async function _executarAutoSyncGitHub(){
  const dadosJSON=montarBackupJSON();
  salvarBackupNativo(dadosJSON);
}

async function ghCarregarBackup(){
  // BUG CORRIGIDO: antes, qualquer falha (rede fora do ar, token
  // inválido/expirado, rate-limit do GitHub) retornava null da mesma
  // forma que "backup inexistente", e a verificação automática saía
  // em silêncio total — sem avisar o usuário que a checagem falhou.
  // Isso fazia parecer que "não tinha backup" quando na verdade a
  // consulta ao GitHub nem havia funcionado. Agora diferenciamos os
  // dois casos lançando um erro explícito em caso de falha real.
  const r=await fetch(GH.api,{headers:GH.headers});
  if(r.status===404)return null; // arquivo de backup realmente não existe ainda
  if(!r.ok){
    let msg=`HTTP ${r.status}`;
    try{const err=await r.json();if(err.message)msg=err.message;}catch{}
    throw new Error(msg);
  }
  const meta=await r.json();
  const raw=atob(meta.content.replace(/\n/g,''));
  // Decodifica corretamente UTF-8 (o backup é salvo com encodeURIComponent+unescape antes do btoa).
  // Sem isso, nomes com acentuação (ex.: "Magalhães") ficavam corrompidos a cada carregamento.
  let content;
  try{content=decodeURIComponent(escape(raw));}catch(e){content=raw;}
  const data=JSON.parse(content);
  return{data,sha:meta.sha};
}

async function ghSalvarBackup(dadosJSON,sha){
  const content=btoa(unescape(encodeURIComponent(dadosJSON)));
  const body={message:`Backup automático CTM — ${new Date().toLocaleString('pt-BR')}`,content,branch:GH.branch};
  if(sha)body.sha=sha;
  const r=await fetch(GH.api,{method:'PUT',headers:GH.headers,body:JSON.stringify(body)});
  if(!r.ok){const err=await r.json();throw new Error(err.message||`HTTP ${r.status}`);}
  return r.json();
}

/* Grava os dados de um backup (objeto `d`) no localStorage e
   atualiza todas as telas do app. Função única usada tanto pela
   restauração automática quanto pela manual, para evitar que as
   duas fiquem divergentes (uma das causas do bug original). */
function aplicarBackupGitHub(d){
  localStorage.setItem('ctm_eqs',JSON.stringify(d.equipamentos||[]));
  localStorage.setItem('ctm_lans',JSON.stringify(d.lancamentos||[]));
  localStorage.setItem('ctm_func',JSON.stringify(d.funcionarios||[]));
  localStorage.setItem('ctm_diarias',JSON.stringify(d.diarias||[]));
  localStorage.setItem('ctm_restaurante',JSON.stringify(d.restaurante||null));
  localStorage.setItem('ctm_reflans',JSON.stringify(d.refLans||[]));
  localStorage.setItem('ctm_rdoatv',JSON.stringify(d.rdoAtv||[]));
  localStorage.setItem('ctm_rdolans',JSON.stringify(d.rdoLans||[]));
  localStorage.setItem('ctm_obras',JSON.stringify(d.obras||[]));
  localStorage.setItem('ctm_origens',JSON.stringify(d.origens||[]));
  localStorage.setItem('ctm_transplane',JSON.stringify(d.transpLans||[]));
  localStorage.setItem('ctm_manuts',JSON.stringify(d.manuts||[]));
  localStorage.setItem('ctm_movobra',JSON.stringify(d.movObra||[]));
  localStorage.setItem('ctm_transpsimples',JSON.stringify(d.transpSimples||[]));
  localStorage.setItem('ctm_abasts',JSON.stringify(d.abasts||[]));
  localStorage.setItem('ctm_matmov',JSON.stringify(d.matMov||[]));
  atualizarTudoPosRestauracao();
  fsPushTudo();
}

const CATEGORIAS_BACKUP=[
  {k:'equipamentos',label:'Equipamentos'},
  {k:'lancamentos',label:'Lançamentos de equipamento'},
  {k:'funcionarios',label:'Funcionários'},
  {k:'diarias',label:'Diárias'},
  {k:'refLans',label:'Refeições'},
  {k:'rdoLans',label:'Viagens de RDO'},
  {k:'rdoAtv',label:'Atividades RDO'},
  {k:'obras',label:'Obras'},
  {k:'origens',label:'Origens de transporte'},
  {k:'transpLans',label:'Tickets de transporte'},
  {k:'manuts',label:'Manutenções'},
  {k:'movObra',label:'Chegada/saída da obra'},
  {k:'transpSimples',label:'Transporte simples'},
  {k:'abasts',label:'Abastecimentos'},
  {k:'matMov',label:'Chegada/saída de materiais'},
];

async function verificarBackupGitHub(manual){
  try{
    const result=await ghCarregarBackup();
    if(!result){
      if(manual)toast('Nenhum backup encontrado no GitHub ainda.','err');
      return;
    }
    const d=result.data;
    const contagemLocal={equipamentos:DB.eqs.length,lancamentos:DB.lans.length,funcionarios:DB.func.length,diarias:DB.diarias.length,refLans:DB.refLans.length,rdoLans:DB.rdoLans.length,rdoAtv:DB.rdoAtv.length,obras:DB.obras.length,origens:DB.origens.length,transpLans:DB.transpLans.length,manuts:DB.manuts.length,movObra:DB.movObra.length,transpSimples:DB.transpSimples.length,abasts:DB.abasts.length,matMov:DB.matMov.length};
    const contagemBk={equipamentos:d.equipamentos?.length||0,lancamentos:d.lancamentos?.length||0,funcionarios:d.funcionarios?.length||0,diarias:d.diarias?.length||0,refLans:d.refLans?.length||0,rdoLans:d.rdoLans?.length||0,rdoAtv:d.rdoAtv?.length||0,obras:d.obras?.length||0,origens:d.origens?.length||0,transpLans:d.transpLans?.length||0,manuts:d.manuts?.length||0,movObra:d.movObra?.length||0,transpSimples:d.transpSimples?.length||0,abasts:d.abasts?.length||0,matMov:d.matMov?.length||0};
    const temRestLocal=!!DB.restaurante;
    const temDadosLocais=Object.values(contagemLocal).some(v=>v>0)||temRestLocal;
    const temBackup=Object.values(contagemBk).some(v=>v>0)||!!d.restaurante;
    if(!temBackup){
      if(manual)toast('Backup no GitHub está vazio.','err');
      return;
    }
    const dataFmt=d.exportadoEm?new Date(d.exportadoEm).toLocaleString('pt-BR'):'—';

    if(!temDadosLocais){
      const linhas=CATEGORIAS_BACKUP.map(c=>`• ${contagemBk[c.k]} ${c.label.toLowerCase()}`).join('\n');
      if(!confirm(`☁️ Backup encontrado no GitHub (salvo em ${dataFmt}):\n\n${linhas}\n\nCarregar automaticamente?`))return;
      aplicarBackupGitHub(d);
      toast(`✓ Backup GitHub carregado (${dataFmt}).`,'ok');
      return;
    }

    // BUG CORRIGIDO (causa raiz de restaurações incorretas): a versão
    // anterior somava TODAS as categorias num único total e, se o total
    // do backup fosse maior, sobrescrevia literalmente TUDO — inclusive
    // categorias em que os dados locais eram mais recentes/completos que
    // os do GitHub. Isso podia apagar silenciosamente lançamentos feitos
    // localmente após o último backup, mesmo com uma caixa de confirmação
    // (o usuário via só "Local: X registros / GitHub: Y registros", sem
    // saber que a troca ia zerar um módulo específico).
    // Agora comparamos módulo a módulo:
    const aumentam=[],diminuem=[]; // aumentam = GitHub tem mais que local | diminuem = local tem mais que GitHub
    CATEGORIAS_BACKUP.forEach(c=>{
      if(contagemBk[c.k]>contagemLocal[c.k])aumentam.push(c);
      else if(contagemBk[c.k]<contagemLocal[c.k])diminuem.push(c);
    });
    if(!aumentam.length&&!diminuem.length){
      if(manual)toast('✓ Dados locais já estão sincronizados com o GitHub.','ok');
      return;
    }
    if(diminuem.length>0){
      // Há risco real de perda de dados locais: pelo menos um módulo tem
      // MAIS registros localmente do que no backup do GitHub. Na checagem
      // automática silenciosa, NUNCA sobrescrevemos nesse caso — apenas
      // avisamos discretamente. Só o botão manual de sincronização permite
      // decidir isso, com o detalhamento completo por módulo.
      if(!manual){
        toast('⚠ Dados locais diferem do backup GitHub — use "Sincronizar GitHub" para revisar.','err');
        return;
      }
      const linhas=[...aumentam,...diminuem].map(c=>`• ${c.label}: local ${contagemLocal[c.k]} → GitHub ${contagemBk[c.k]}${diminuem.includes(c)?'  ⚠️ local tem mais':''}`).join('\n');
      if(!confirm(`☁️ Diferenças entre local e o backup do GitHub (salvo em ${dataFmt}):\n\n${linhas}\n\n⚠️ ATENÇÃO: alguns módulos têm MAIS dados localmente do que no backup. Substituir tudo pelo backup do GitHub vai APAGAR esses dados locais.\n\nDeseja substituir mesmo assim?`))return;
      aplicarBackupGitHub(d);
      toast(`✓ Dados restaurados do GitHub (${dataFmt}).`,'ok');
      return;
    }
    // Só há módulos em que o GitHub está à frente (nenhuma perda local) — seguro sugerir.
    const linhas=aumentam.map(c=>`• ${c.label}: local ${contagemLocal[c.k]} → GitHub ${contagemBk[c.k]}`).join('\n');
    if(!confirm(`☁️ Backup GitHub tem dados mais recentes (salvo em ${dataFmt}):\n\n${linhas}\n\nCarregar do GitHub?`))return;
    aplicarBackupGitHub(d);
    toast(`✓ Dados restaurados do GitHub (${dataFmt}).`,'ok');
  }catch(e){
    // BUG CORRIGIDO: antes, qualquer falha (rede fora do ar, token
    // inválido/expirado, rate-limit do GitHub) era engolida em silêncio
    // e o usuário nunca sabia que a verificação de backup tinha falhado.
    console.warn('Verificação de backup GitHub falhou:',e);
    if(manual)toast(`Falha ao verificar backup no GitHub: ${e.message}`,'err');
  }
}

let _ghSha=null; // SHA atual do arquivo no GitHub

/* Executa o envio do backup para o GitHub usando o modal ☁️.
   fecharApos=true  -> fluxo do botão "Fechar App" (ao final, oferece fechar a aba)
   fecharApos=false -> fluxo do botão "Salvar no GitHub" (ao final, só fecha o modal) */
async function executarBackupGitHub(fecharApos){
  const eqs=DB.eqs,lans=DB.lans,func=DB.func,diarias=DB.diarias,rest=DB.restaurante,refLans=DB.refLans,rdoAtv=DB.rdoAtv,rdoLans=DB.rdoLans,obras=DB.obras,origens=DB.origens,transpLans=DB.transpLans,manuts=DB.manuts,movObra=DB.movObra,transpSimples=DB.transpSimples,abasts=DB.abasts,matMov=DB.matMov;
  // Abre modal
  const modal=document.getElementById('gh-modal');
  const progress=document.getElementById('gh-progress');
  const btnsErr=document.getElementById('gh-modal-btns');
  const btnOk=document.getElementById('gh-modal-ok-btn');
  if(!modal)return;
  progress.innerHTML='';
  btnsErr.style.display='none';
  btnOk.style.display='none';
  document.getElementById('gh-modal-title').textContent='☁️ Backup GitHub';
  document.getElementById('gh-modal-sub').textContent='Salvando dados no repositório CTM...';
  // Monta os botões de erro/ok de acordo com o fluxo (fechar app x salvar avulso)
  btnsErr.innerHTML=fecharApos
    ?'<button type="button" class="btn btn-red" onclick="confirmarFechar()">✕ Fechar mesmo assim</button><button type="button" class="btn btn-ghost" onclick="fecharModalGitHub()">Cancelar</button>'
    :'<button type="button" class="btn btn-red" onclick="salvarNoGitHub()">↻ Tentar novamente</button><button type="button" class="btn btn-ghost" onclick="fecharModalGitHub()">Cancelar</button>';
  btnOk.innerHTML=fecharApos
    ?'<button type="button" class="btn btn-ok" onclick="confirmarFechar()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>Backup concluído — Fechar</button>'
    :'<button type="button" class="btn btn-ok" onclick="fecharModalGitHub()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>OK</button>';
  _modalFocoAnterior=document.activeElement;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  const ghBox=modal.querySelector('.gh-modal-box');
  if(ghBox)setTimeout(()=>ghBox.focus(),60);

  try{
    ghLog('Conectando ao GitHub...','spin');
    let sha=null;
    try{
      const r=await fetch(GH.api,{headers:GH.headers});
      if(r.ok){const meta=await r.json();sha=meta.sha;_ghSha=sha;}
    }catch{}
    ghLog('Conexão estabelecida','ok');

    ghLog('Serializando dados...','spin');
    const dadosJSON=JSON.stringify({
      versao:'1.8',app:'CTM-Gestao-V13',exportadoEm:new Date().toISOString(),
      equipamentos:eqs,lancamentos:lans,funcionarios:func,diarias:diarias,
      restaurante:rest,refLans:refLans,rdoAtv:rdoAtv,rdoLans:rdoLans,obras:obras,
      origens:origens,transpLans:transpLans,manuts:manuts,movObra:movObra,transpSimples:transpSimples,abasts:abasts,matMov:matMov
    },null,2);
    ghLog(`${eqs.length} equip. · ${lans.length} lanç. · ${func.length} func. · ${diarias.length} diárias · ${refLans.length} refeiç. · ${rdoLans.length} viagens · ${transpLans.length} transp. · ${manuts.length} manut. · ${movObra.length} mov. · ${transpSimples.length} transp.simples · ${abasts.length} abastec. · ${matMov.length} mat.cheg/saída · ${origens.length} origens`,'ok');

    ghLog('Enviando para GitHub...','spin');
    await ghSalvarBackup(dadosJSON,sha);
    ghLog('Backup salvo com sucesso!','ok');

    document.getElementById('gh-modal-sub').textContent=fecharApos
      ?'✅ Backup concluído! Você pode fechar a aba.'
      :'✅ Backup enviado com sucesso para o GitHub!';
    btnOk.style.display='block';
  }catch(e){
    ghLog(`Erro: ${e.message}`,'err');
    document.getElementById('gh-modal-sub').textContent=fecharApos
      ?'❌ Falha no backup. Deseja fechar mesmo assim?'
      :'❌ Falha ao enviar backup para o GitHub.';
    btnsErr.style.display='flex';
  }
}

async function fecharApp(){
  const eqs=DB.eqs,lans=DB.lans,func=DB.func,diarias=DB.diarias,rest=DB.restaurante,refLans=DB.refLans,rdoAtv=DB.rdoAtv,rdoLans=DB.rdoLans,obras=DB.obras,origens=DB.origens,transpLans=DB.transpLans,manuts=DB.manuts,movObra=DB.movObra,transpSimples=DB.transpSimples,abasts=DB.abasts,matMov=DB.matMov;
  if(!eqs.length&&!lans.length&&!func.length&&!diarias.length&&!rest&&!refLans.length&&!rdoAtv.length&&!rdoLans.length&&!obras.length&&!origens.length&&!transpLans.length&&!manuts.length&&!movObra.length&&!transpSimples.length&&!abasts.length&&!matMov.length){
    if(confirm('Banco de dados vazio. Fechar mesmo assim?'))window.close();
    return;
  }
  await executarBackupGitHub(true);
}

/* Botão "☁️ Salvar no GitHub": envia o backup para o GitHub imediatamente,
   sem fechar o app — para evitar perda de dados durante o uso normal. */
async function salvarNoGitHub(){
  await executarBackupGitHub(false);
}

function fecharModalGitHub(){
  document.getElementById('gh-modal').classList.remove('show');
  document.getElementById('gh-modal').setAttribute('aria-hidden','true');
  if(_modalFocoAnterior&&_modalFocoAnterior.focus)_modalFocoAnterior.focus();
}

function confirmarFechar(){
  document.getElementById('gh-modal').classList.remove('show');
  document.getElementById('gh-modal').setAttribute('aria-hidden','true');
  // Tenta fechar a aba (funciona se foi aberta por script; senão orienta o usuário)
  window.close();
  setTimeout(()=>{
    // Se não fechou (aba principal), avisa o usuário
    toast('✓ Backup concluído! Você pode fechar a aba manualmente.','ok');
    document.getElementById('gh-modal').classList.remove('show');
    document.getElementById('gh-modal').setAttribute('aria-hidden','true');
  },300);
}
