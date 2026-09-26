/* ══════════════════════════════════════════════════════════
   MÓDULO: DIÁRIAS DE FUNCIONÁRIOS
   ══════════════════════════════════════════════════════════ */
const fmtBRL=v=>'R$ '+(parseFloat(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

/* ── CADASTRO DE FUNCIONÁRIOS ─────────────────────────────── */
function cadastrarFunc(){
  const nome=document.getElementById('func-nome').value.trim();
  const tel=document.getElementById('func-tel').value.trim();
  const cpf=document.getElementById('func-cpf').value.trim();
  const pix=document.getElementById('func-pix').value.trim();
  const funcao=document.getElementById('func-funcao').value.trim();
  const valor=parseFloat(document.getElementById('func-valor').value)||0;
  if(!nome){toast('Informe o nome do funcionário!','err');return;}
  if(!funcao){toast('Informe a função do funcionário!','err');return;}
  DB.func=[...DB.func,{id:uid(),nome,tel,cpf,pix,funcao,valor}];
  ['func-nome','func-tel','func-cpf','func-pix','func-funcao','func-valor'].forEach(id=>document.getElementById(id).value='');
  renderFuncList();toast('Funcionário cadastrado!');
  autoSyncGitHub();
}
function renderFuncList(){
  const el=document.getElementById('func-list');if(!el)return;
  const fs=DB.func;
  const bT=document.getElementById('nb-cnt-f'),bTn=document.getElementById('tnb-cnt-f');
  if(bT){bT.textContent=fs.length;bT.className='nbadge'+(fs.length>0?' visible':'');}
  if(bTn)bTn.textContent=fs.length;
  if(!fs.length){el.innerHTML='<div class="empty"><div class="ei">👷</div><p>Nenhum funcionário cadastrado</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+fs.map(f=>`
    <div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">👤 ${esc(f.nome)}</div>
        <div class="eqsub">🔧 ${esc(f.funcao)} — 💰 ${fmtBRL(f.valor)}/diária</div>
        <div class="eqsub">${f.tel?'📞 '+esc(f.tel):''}${f.tel&&f.cpf?' · ':''}${f.cpf?'🆔 '+esc(f.cpf):''}</div>
        ${f.pix?`<div class="eqsub">🔑 PIX: ${esc(f.pix)}</div>`:''}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativo</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditFunc('${f.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarFunc('${f.id}')">✕</button>
      </div>
    </div>`).join('')+'</div>';
}
function deletarFunc(id){
  const f=DB.func.find(x=>x.id===id);
  const qtd=DB.diarias.filter(d=>d.funcId===id).length;
  const msg=qtd>0
    ?`Remover este funcionário?\n\nIsso também excluirá ${qtd} diária(s) registrada(s) para "${f?.nome||''}".\n\nEsta ação não pode ser desfeita.`
    :'Remover este funcionário?';
  if(!confirm(msg))return;
  DB.func=DB.func.filter(x=>x.id!==id);
  DB.diarias=DB.diarias.filter(d=>d.funcId!==id);
  renderFuncList();
  toast(qtd>0?`Funcionário e ${qtd} diária(s) removidos.`:'Funcionário removido.');
}
function abrirEditFunc(id){
  const f=DB.func.find(x=>x.id===id);if(!f)return;
  document.getElementById('edt-func-id').value=f.id;
  document.getElementById('edt-func-nome').value=f.nome||'';
  document.getElementById('edt-func-tel').value=f.tel||'';
  document.getElementById('edt-func-cpf').value=f.cpf||'';
  document.getElementById('edt-func-pix').value=f.pix||'';
  document.getElementById('edt-func-funcao').value=f.funcao||'';
  document.getElementById('edt-func-valor').value=f.valor||'';
  abrirModalA11y('modal-func');
}
function fecharModalFunc(){fecharModalA11y('modal-func');}
function salvarEdicaoFunc(){
  const id=document.getElementById('edt-func-id').value;
  const nome=document.getElementById('edt-func-nome').value.trim();
  const tel=document.getElementById('edt-func-tel').value.trim();
  const cpf=document.getElementById('edt-func-cpf').value.trim();
  const pix=document.getElementById('edt-func-pix').value.trim();
  const funcao=document.getElementById('edt-func-funcao').value.trim();
  const valor=parseFloat(document.getElementById('edt-func-valor').value)||0;
  if(!nome){toast('Informe o nome do funcionário!','err');return;}
  if(!funcao){toast('Informe a função do funcionário!','err');return;}
  DB.func=DB.func.map(f=>f.id===id?{...f,nome,tel,cpf,pix,funcao,valor}:f);
  fecharModalFunc();renderFuncList();toast('Funcionário atualizado!');
  autoSyncGitHub();
}

/* ── LANÇAMENTO DE DIÁRIA ──────────────────────────────────── */
function fillDiaSel(){
  const sel=document.getElementById('dia-func');const cur=sel.value;
  let opts='<option value="">— Selecione —</option>';
  DB.func.forEach(function(f){
    try{opts+=`<option value="${f.id}">${esc(f.nome)}</option>`;}catch(e){console.warn('Erro ao listar funcionario na diaria:',f,e);}
  });
  sel.innerHTML=opts;
  if(cur)sel.value=cur;
  if(!document.getElementById('dia-dt').value)document.getElementById('dia-dt').value=todayISO();
}
function autoValor(){
  const id=document.getElementById('dia-func').value;
  const f=DB.func.find(x=>x.id===id);
  document.getElementById('dia-funcao').value=f?f.funcao:'';
}
function limparDiaria(){
  ['dia-funcao','dia-obra','dia-obs'].forEach(id=>{document.getElementById(id).value='';});
  document.getElementById('dia-func').value='';
  document.getElementById('dia-dt').value=todayISO();
}
function salvarDiaria(){
  const funcId=document.getElementById('dia-func').value;
  const dt=document.getElementById('dia-dt').value;
  if(!funcId){toast('Selecione o funcionário!','err');return;}
  if(!dt){toast('Informe a data!','err');return;}
  const f=DB.func.find(x=>x.id===funcId);
  const obra=document.getElementById('dia-obra').value.trim();
  const obs=document.getElementById('dia-obs').value.trim();
  DB.diarias=[...DB.diarias,{id:uid(),tipo:'func',funcId,nome:f.nome,funcao:f.funcao,valor:f.valor||0,dt,obra,status:'pendente',obs,ts:new Date().toISOString()}];
  limparDiaria();renderDiaList();toast('Diária salva!');
  autoSyncGitHub();
}
function iniciaisDia(nome){
  const partes=(nome||'').trim().split(/\s+/).filter(Boolean);
  if(!partes.length)return '?';
  const a=partes[0][0]||'';
  const b=partes.length>1?partes[partes.length-1][0]:'';
  return (a+b).toUpperCase();
}
function renderDiaList(){
  const el=document.getElementById('dia-list');if(!el)return;
  const dias=[...DB.diarias].filter(function(d){return(d.tipo||'func')==='func';}).sort((a,b)=>b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts));
  const cntEl=document.getElementById('dia-list-cnt');if(cntEl)cntEl.textContent=dias.length;
  if(!dias.length){el.innerHTML='<div class="empty"><div class="ei">📄</div><p>Nenhuma diária registrada</p></div>';return;}
  el.innerHTML=dias.map(d=>{
    return `<div class="dia-card">
      <div class="dia-avatar">${iniciaisDia(d.nome)}</div>
      <div class="dia-info">
        <div class="dia-name">${esc(d.nome)}</div>
        <div class="dia-meta">
          <span>📅 ${fmtDate(d.dt)}</span>
          <span>🔧 ${esc(d.funcao)}</span>
          ${d.obra?`<span>🏗 ${esc(d.obra)}</span>`:''}
        </div>
      </div>
      <div class="dia-actions">
        <button class="btn btn-edit btn-sm" onclick="abrirEditDia('${d.id}')">✎</button>
        <button class="btn btn-er btn-sm" onclick="excluirDiaDireto('${d.id}')">✕</button>
      </div>
    </div>`;
  }).join('');
}
function excluirDiaDireto(id){
  if(!confirm('Excluir esta diária?'))return;
  DB.diarias=DB.diarias.filter(d=>d.id!==id);renderDiaList();renderDiaMaqList();renderRelFunc();toast('Excluído.');
}
function abrirEditDia(id){
  const d=DB.diarias.find(x=>x.id===id);if(!d)return;
  const sel=document.getElementById('edt-dia-func');
  let optsEdt='';
  DB.func.forEach(function(f){
    try{optsEdt+=`<option value="${f.id}">${esc(f.nome)}</option>`;}catch(e){console.warn('Erro ao listar funcionario na edicao de diaria:',f,e);}
  });
  sel.innerHTML=optsEdt;
  document.getElementById('edt-dia-id').value=d.id;
  sel.value=d.funcId;
  document.getElementById('edt-dia-dt').value=d.dt;
  setObraSelectValue('edt-dia-obra',d.obra||'');
  document.getElementById('edt-dia-obs').value=d.obs||'';
  abrirModalA11y('modal-dia');
}
function fecharModalDia(){fecharModalA11y('modal-dia');}
function salvarEdicaoDia(){
  const id=document.getElementById('edt-dia-id').value;
  const funcId=document.getElementById('edt-dia-func').value;
  const dt=document.getElementById('edt-dia-dt').value;
  if(!funcId||!dt){toast('Selecione funcionário e data!','err');return;}
  const f=DB.func.find(x=>x.id===funcId)||{nome:'—',funcao:'—'};
  DB.diarias=DB.diarias.map(d=>d.id===id?{
    ...d,funcId,nome:f.nome,funcao:f.funcao,dt,
    obra:document.getElementById('edt-dia-obra').value.trim(),
    obs:document.getElementById('edt-dia-obs').value.trim()
  }:d);
  fecharModalDia();renderDiaList();renderRelFunc();toast('Diária atualizada!');
  autoSyncGitHub();
}
function fillDiaMaqSel(){
  const sel=document.getElementById('dia-maq-eq');const cur=sel.value;
  sel.innerHTML='<option value="">— Selecione —</option>'+
    DB.eqs.map(function(e){return`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`;}).join('');
  if(cur)sel.value=cur;
  if(!document.getElementById('dia-maq-dt').value)document.getElementById('dia-maq-dt').value=todayISO();
}
function limparDiariaMaq(){
  ['dia-maq-obra','dia-maq-obs'].forEach(function(id){document.getElementById(id).value='';});
  document.getElementById('dia-maq-eq').value='';
  document.getElementById('dia-maq-dt').value=todayISO();
}
function salvarDiariaMaq(){
  const eqId=document.getElementById('dia-maq-eq').value;
  const dt=document.getElementById('dia-maq-dt').value;
  if(!eqId){toast('Selecione o equipamento!','err');return;}
  if(!dt){toast('Informe a data!','err');return;}
  const eq=DB.eqs.find(function(x){return x.id===eqId;});
  const obra=document.getElementById('dia-maq-obra').value.trim();
  const obs=document.getElementById('dia-maq-obs').value.trim();
  DB.diarias=[...DB.diarias,{id:uid(),tipo:'maq',funcId:eqId,nome:eq.mod,funcao:eq.emp,valor:0,dt,obra,status:'pendente',obs,ts:new Date().toISOString()}];
  limparDiariaMaq();renderDiaMaqList();toast('Diária de máquina salva!');
  autoSyncGitHub();
}
function renderDiaMaqList(){
  const el=document.getElementById('dia-maq-list');if(!el)return;
  const dias=[...DB.diarias].filter(function(d){return d.tipo==='maq';}).sort(function(a,b){return b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts);});
  const cntEl=document.getElementById('dia-maq-list-cnt');if(cntEl)cntEl.textContent=dias.length;
  if(!dias.length){el.innerHTML='<div class="empty"><div class="ei">📄</div><p>Nenhuma diária de máquina registrada</p></div>';return;}
  el.innerHTML=dias.map(function(d){
    return `<div class="dia-card">
      <div class="dia-avatar">${iniciaisDia(d.nome)}</div>
      <div class="dia-info">
        <div class="dia-name">${esc(d.nome)}</div>
        <div class="dia-meta">
          <span>📅 ${fmtDate(d.dt)}</span>
          <span>🏢 ${esc(d.funcao)}</span>
          ${d.obra?`<span>🏗 ${esc(d.obra)}</span>`:''}
        </div>
      </div>
      <div class="dia-actions">
        <button class="btn btn-edit btn-sm" onclick="abrirEditDiaMaq('${d.id}')">✎</button>
        <button class="btn btn-er btn-sm" onclick="excluirDiaDireto('${d.id}')">✕</button>
      </div>
    </div>`;
  }).join('');
}
function abrirEditDiaMaq(id){
  const d=DB.diarias.find(function(x){return x.id===id;});if(!d)return;
  const sel=document.getElementById('edt-diamaq-eq');
  sel.innerHTML=DB.eqs.map(function(e){return`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`;}).join('');
  document.getElementById('edt-diamaq-id').value=d.id;
  sel.value=d.funcId;
  document.getElementById('edt-diamaq-dt').value=d.dt;
  setObraSelectValue('edt-diamaq-obra',d.obra||'');
  document.getElementById('edt-diamaq-obs').value=d.obs||'';
  abrirModalA11y('modal-dia-maq');
}
function fecharModalDiaMaq(){fecharModalA11y('modal-dia-maq');}
function salvarEdicaoDiaMaq(){
  const id=document.getElementById('edt-diamaq-id').value;
  const eqId=document.getElementById('edt-diamaq-eq').value;
  const dt=document.getElementById('edt-diamaq-dt').value;
  if(!eqId||!dt){toast('Selecione equipamento e data!','err');return;}
  const eq=DB.eqs.find(function(x){return x.id===eqId;})||{mod:'—',emp:'—'};
  DB.diarias=DB.diarias.map(function(d){return d.id===id?Object.assign({},d,{
    funcId:eqId,nome:eq.mod,funcao:eq.emp,dt,
    obra:document.getElementById('edt-diamaq-obra').value.trim(),
    obs:document.getElementById('edt-diamaq-obs').value.trim()
  }):d;});
  fecharModalDiaMaq();renderDiaMaqList();renderRelFunc();toast('Diária de máquina atualizada!');
  autoSyncGitHub();
}
function setRelfTipo(tipo){
  document.getElementById('filf-tipo').value=tipo;
  document.getElementById('btn-relf-func').className='mode-btn'+(tipo==='func'?' active':'');
  document.getElementById('btn-relf-maq').className='mode-btn'+(tipo==='maq'?' active':'');
  const lbl=document.getElementById('filf-func-label');if(lbl)lbl.textContent=tipo==='maq'?'Equipamento':'Funcionário';
  document.getElementById('filf-func').value='';
  fillFilFunc();
  renderRelFunc();
}
function fillFilFunc(){
  const tipo=document.getElementById('filf-tipo')?.value||'func';
  const sel=document.getElementById('filf-func');const cur=sel.value;
  if(tipo==='maq'){
    const eqsComDia=DB.eqs.filter(function(e){return DB.diarias.some(function(d){return d.tipo==='maq'&&d.funcId===e.id;});});
    sel.innerHTML='<option value="">Todos (resumo)</option>'+
      eqsComDia.map(function(e){return`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`;}).join('');
  }else{
    const funcsComDia=DB.func.filter(function(f){return DB.diarias.some(function(d){return(d.tipo||'func')==='func'&&d.funcId===f.id;});});
    sel.innerHTML='<option value="">Todos (resumo)</option>'+
      funcsComDia.map(function(f){return`<option value="${f.id}">${esc(f.nome)} — ${esc(f.funcao)}</option>`;}).join('');
  }
  if(cur)sel.value=cur;
}
function clearFilFunc(){
  ['filf-func','filf-ini','filf-fim'].forEach(function(id){document.getElementById(id).value='';});
  renderRelFunc();
}
function renderRelFunc(){
  const tipo=document.getElementById('filf-tipo')?.value||'func';
  let dias=[...DB.diarias].filter(function(d){return(d.tipo||'func')===tipo;});
  const fFunc=document.getElementById('filf-func')?.value||'';
  const fIni=document.getElementById('filf-ini')?.value||'';
  const fFim=document.getElementById('filf-fim')?.value||'';
  if(fFunc)dias=dias.filter(function(d){return d.funcId===fFunc;});
  if(fIni)dias=dias.filter(function(d){return d.dt>=fIni;});
  if(fFim)dias=dias.filter(function(d){return d.dt<=fFim;});
  const porFunc={};
  dias.forEach(function(d){
    if(!porFunc[d.funcId])porFunc[d.funcId]={nome:d.nome,funcao:d.funcao,itens:[]};
    porFunc[d.funcId].itens.push(d);
  });
  const funcKeys=Object.keys(porFunc).sort(function(a,b){return porFunc[a].nome.localeCompare(porFunc[b].nome,'pt-BR');});
  const emptyEl=document.getElementById('relfc-empty');
  const listEl=document.getElementById('relfc-list');
  if(!dias.length){
    if(emptyEl)emptyEl.style.display='flex';
    if(listEl)listEl.innerHTML='';
    return;
  }
  if(emptyEl)emptyEl.style.display='none';
  const icone=tipo==='maq'?'🚜':'👷';
  if(listEl)listEl.innerHTML=funcKeys.map(function(key){
    const g=porFunc[key];
    const itens=[...g.itens].sort(function(a,b){return b.dt.localeCompare(a.dt);});
    const linhas=itens.map(function(d){
      return `<div class="dia-card">
        <div class="dia-avatar">${iniciaisDia(d.nome)}</div>
        <div class="dia-info">
          <div class="dia-name">${fmtDate(d.dt)}</div>
          <div class="dia-meta">
            ${d.obra?`<span>🏗 ${esc(d.obra)}</span>`:''}
            ${d.obs?`<span>📝 ${esc(d.obs)}</span>`:''}
          </div>
        </div>
      </div>`;
    }).join('');
    return `<div class="card" style="margin-bottom:10px">
      <div class="ct" style="justify-content:space-between">${icone} ${esc(g.nome)}<span class="tag">${itens.length} diária(s)</span></div>
      ${linhas}
    </div>`;
  }).join('');
}
function printRelatorioFunc(){
  const tipo=document.getElementById('filf-tipo')?.value||'func';
  let dias=[...DB.diarias].filter(function(d){return(d.tipo||'func')===tipo;});
  const fFunc=document.getElementById('filf-func')?.value||'';
  const fIni=document.getElementById('filf-ini')?.value||'';
  const fFim=document.getElementById('filf-fim')?.value||'';
  if(fFunc)dias=dias.filter(d=>d.funcId===fFunc);
  if(fIni)dias=dias.filter(d=>d.dt>=fIni);
  if(fFim)dias=dias.filter(d=>d.dt<=fFim);
  if(!dias.length){toast('Nenhum dado para imprimir!','err');return;}
  const now=new Date().toLocaleString('pt-BR');
  const fd=d=>d?d.split('-').reverse().join('/'):'-';
  const periodo=(fIni&&fFim)?`${fd(fIni)} a ${fd(fFim)}`:(fIni?`A partir de ${fd(fIni)}`:(fFim?`Até ${fd(fFim)}`:'Todo o período'));
  const icone=tipo==='maq'?'🚜':'👷';
  const tituloTipo=tipo==='maq'?'Máquinas e Equipamentos':'Funcionários';
  const porFunc={};
  dias.forEach(function(d){
    if(!porFunc[d.funcId])porFunc[d.funcId]={nome:d.nome,funcao:d.funcao,itens:[]};
    porFunc[d.funcId].itens.push(d);
  });
  const funcKeys=Object.keys(porFunc).sort(function(a,b){return porFunc[a].nome.localeCompare(porFunc[b].nome,'pt-BR');});
  const blocos=funcKeys.map(function(key){
    const g=porFunc[key];
    const itens=[...g.itens].sort(function(a,b){return a.dt.localeCompare(b.dt);});
    const linhas=itens.map(function(d,i){
      return `<tr class="${i%2===0?'ev':''}">
      <td>${fd(d.dt)}</td><td>${d.obra?esc(d.obra):'—'}</td><td>${d.obs?esc(d.obs):'—'}</td>
    </tr>`;
    }).join('');
    return `<div class="stitle">${icone} ${esc(g.nome)} — ${esc(g.funcao)}</div>
    <table>
      <thead><tr><th>Data</th><th>Obra</th><th>Observações</th></tr></thead>
      <tbody>${linhas}</tbody>
      <tfoot><tr class="tf"><td colspan="3"><strong>TOTAL — ${itens.length} diária(s)</strong></td></tr></tfoot>
    </table>`;
  }).join('');
  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório de Diárias — ${tituloTipo}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#c41c1c;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10.5px}
th{background:#1a3a8a;color:#fff;padding:7px 9px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase}
td{padding:6px 9px;border-bottom:1px solid #efefef}
tr.ev td{background:#f9f9ff}
.tf td{background:#1a3a8a!important;color:#fff!important;font-weight:700;padding:9px}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 portrait}}
</style></head><body>
<div class="hdr">
  <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório de Diárias — ${tituloTipo} — Uberlândia · MG</div></div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>Período: <strong>${periodo}</strong></div></div>
</div>
${blocos}
</body></html>`;
  abrirRelatorio(html);
}

function fillFilSel(){
  const sel=document.getElementById('fil-eq');const cur=sel.value;
  const idsComDados=new Set([
    ...DB.lans.map(l=>l.eqId),
    ...DB.manuts.map(m=>m.eqId),
    ...DB.movObra.map(m=>m.eqId),
    ...DB.abasts.map(a=>a.eqId),
  ]);
  const eqsComLan=DB.eqs.filter(e=>idsComDados.has(e.id));
  sel.innerHTML='<option value="">Todos (resumo)</option>'+
    eqsComLan.map(e=>`<option value="${e.id}">${esc(e.mod)}${e.obra?' – '+esc(e.obra):''}</option>`).join('');
  if(cur)sel.value=cur;
}
function clearFil(){
  ['fil-eq','fil-ini','fil-fim'].forEach(id=>{document.getElementById(id).value='';});
  renderRel();
}
function deletarLan(id){
  if(!confirm('Excluir este lançamento?'))return;
  DB.lans=DB.lans.filter(l=>l.id!==id);renderLanList();renderRel();toast('Excluído.');
}

function renderRel(){
  let lans=[...DB.lans];
  const fEq=document.getElementById('fil-eq')?.value||'';
  const fIni=document.getElementById('fil-ini')?.value||'';
  const fFim=document.getElementById('fil-fim')?.value||'';
  if(fEq)lans=lans.filter(l=>l.eqId===fEq);
  if(fIni)lans=lans.filter(l=>l.dt>=fIni);
  if(fFim)lans=lans.filter(l=>l.dt<=fFim);
  lans.sort((a,b)=>b.dt.localeCompare(a.dt));

  const totH  =lans.reduce((s,l)=>s+parseHStr(l.tot),0);
  const totEfe=lans.reduce((s,l)=>s+parseHStr(l.efe),0);
  const totAbs=lans.reduce((s,l)=>s+(parseFloat(l.abs)||0),0);
  const totExtraSums=lans.reduce((s,l)=>s+parseHStr(l.extra),0);
  const acSums=getActiveCols();
  document.getElementById('sums').innerHTML=`
    <div class="sc"><div class="sl">Diárias</div><div class="sv w">${lans.length}</div></div>
    <div class="sc"><div class="sl">H. Totais</div><div class="sv">${lans.length?fmtH(totH):'—'}</div></div>
    <div class="sc"><div class="sl">H. Efetivas</div><div class="sv g">${lans.length?fmtH(totEfe):'—'}</div></div>
    ${acSums.includes('ext')?`<div class="sc"><div class="sl">H. Extras</div><div class="sv b">${lans.length?fmtH(totExtraSums):'—'}</div></div>`:''}
    ${acSums.includes('abs')?`<div class="sc"><div class="sl">Abastec.</div><div class="sv b">${totAbs.toFixed(0)} L</div></div>`:''}`;

  // Mostrar/ocultar card de campos
  const camposCard=document.getElementById('campos-card');
  if(camposCard)camposCard.style.display=fEq?'block':'none';

  // Info do cabeçalho (Equipamento / Obra)
  const relInfo=document.getElementById('rel-info');
  if(relInfo){
    if(fEq){
      const eq=DB.eqs.find(e=>e.id===fEq);
      relInfo.style.display='flex';
      relInfo.innerHTML=`🏗 <strong>${esc(eq?.mod||'—')}</strong>${eq?.obra?' — Obra: '+esc(eq.obra):' — Obra: —'}`;
    }else if(lans.length){
      const obras=[...new Set(lans.map(l=>l.obra).filter(Boolean))];
      relInfo.style.display='flex';
      relInfo.innerHTML=obras.length
        ?`🏗 <strong>Obra${obras.length>1?'s':''}:</strong> ${obras.map(esc).join(', ')}`
        :`🏗 <strong>Obra:</strong> —`;
    }else{
      relInfo.style.display='none';
    }
  }

  const empty=document.getElementById('rel-empty');
  // Oculta tudo primeiro
  ['seq-mobile','seq-desk','rel-cards','rel-desk','rel-resumo-cat'].forEach(id=>{
    const el=document.getElementById(id);if(el)el.style.display='none';
  });

  // Manutenções e Chegada/Saída são independentes dos lançamentos diários —
  // por isso são sempre calculadas, mesmo quando não há lançamento no período.
  const temManut=renderRelManutSecao(fEq,fIni,fFim);
  const temMov=renderRelMovSecao(fEq,fIni,fFim);

  if(!lans.length){
    if(empty){
      empty.style.display='block';
      empty.querySelector('p').textContent=(temManut||temMov)
        ?'Nenhum lançamento diário encontrado neste período (veja manutenção/movimentação abaixo).'
        :'Nenhum lançamento encontrado';
    }
    return;
  }
  if(empty)empty.style.display='none';

  if(!fEq){
    renderSummary(lans);
  }else{
    renderDetail(lans);
  }
  renderResumoCategoria(lans);
}

/* ── RELATÓRIO: MANUTENÇÕES no período filtrado (integra ao relatório de máquinas) ── */
function renderRelManutSecao(fEq,fIni,fFim){
  const card=document.getElementById('rel-manut-cat');if(!card)return false;
  let ms=[...DB.manuts];
  if(fEq)ms=ms.filter(m=>m.eqId===fEq);
  if(fIni)ms=ms.filter(m=>m.dtIni>=fIni);
  if(fFim)ms=ms.filter(m=>m.dtIni<=fFim);
  if(!ms.length){card.style.display='none';return false;}
  ms.sort((a,b)=>(b.dtIni+b.hIni).localeCompare(a.dtIni+a.hIni));

  const abertas=ms.filter(m=>m.status==='aberta').length;
  const fechadas=ms.filter(m=>m.status==='fechada');
  const totalMin=fechadas.reduce((s,m)=>s+(calcDuracaoManut(m)?.totalMin||0),0);
  document.getElementById('rel-manut-sums').innerHTML=`
    <div class="ref-tot-card"><div class="ref-tot-label">🔧 Manutenções</div><div class="ref-tot-val">${ms.length}</div></div>
    <div class="ref-tot-card"><div class="ref-tot-label">⏳ Em andamento</div><div class="ref-tot-val" style="color:var(--red)">${abertas}</div></div>
    <div class="ref-tot-card"><div class="ref-tot-label">⏱ Tempo parado</div><div class="ref-tot-val" style="color:var(--er)">${fmtDuracaoManut(totalMin)}</div></div>`;

  document.getElementById('rel-manut-lista').innerHTML=ms.map(m=>{
    const aberta=m.status==='aberta';
    const dur=calcDuracaoManut(m);
    return`<div class="info-resumo" style="margin-bottom:8px">
      <div class="ii"><label>${esc(m.eqMod)}</label><span class="obra">${aberta?'⏳ Em andamento':'✅ '+fmtDuracaoManut(dur.totalMin)}</span></div>
      <div class="ii"><label>Início</label><span>${fmtDate(m.dtIni)} ${esc(m.hIni)}</span></div>
      <div class="ii"><label>Fim</label><span>${m.dtFim?fmtDate(m.dtFim)+' '+esc(m.hFim):'—'}</span></div>
    </div>`;
  }).join('');
  card.style.display='block';
  return true;
}

/* ── RELATÓRIO: CHEGADA/SAÍDA DA OBRA no período filtrado ── */
function renderRelMovSecao(fEq,fIni,fFim){
  const card=document.getElementById('rel-mov-cat');if(!card)return false;
  let ms=[...DB.movObra];
  if(fEq)ms=ms.filter(m=>m.eqId===fEq);
  if(fIni)ms=ms.filter(m=>m.dt>=fIni);
  if(fFim)ms=ms.filter(m=>m.dt<=fFim);
  if(!ms.length){card.style.display='none';return false;}
  ms.sort((a,b)=>(b.dt+b.hora).localeCompare(a.dt+a.hora));

  document.getElementById('rel-mov-lista').innerHTML=ms.map(m=>{
    const saida=m.tipo==='saida';
    return`<div class="info-resumo" style="margin-bottom:8px">
      <div class="ii"><label>${esc(m.eqMod)}</label><span class="obra">${saida?'⬅️ Saída':'➡️ Chegada'}</span></div>
      <div class="ii"><label>Data/Hora</label><span>${fmtDate(m.dt)} ${esc(m.hora)}</span></div>
      <div class="ii"><label>Horímetro</label><span>${m.horimetro?esc(m.horimetro)+' h':'—'}</span></div>
      <div class="ii"><label>Combustível</label><span>${COMBUST_LABEL[m.combustivel]||m.combustivel||'—'}</span></div>
    </div>`;
  }).join('');
  card.style.display='block';
  return true;
}

/* ── RESUMO POR CATEGORIA (abastecimento, manutenção, refeição, alimentação) ── */
function renderResumoCategoria(lans){
  const el=document.getElementById('rel-resumo-cat');
  const grid=document.getElementById('rel-resumo-cat-grid');
  if(!el||!grid)return;
  if(!lans.length){el.style.display='none';return;}
  const ac=getActiveCols();
  const totAbs=lans.reduce((s,l)=>s+(parseFloat(l.abs)||0),0);
  const tPar  =lans.reduce((s,l)=>s+(parseFloat(l.par)||0),0);
  const tRef  =lans.reduce((s,l)=>s+(parseFloat(l.ref)||0),0);
  const tMan  =lans.reduce((s,l)=>s+(parseFloat(l.man)||0),0);
  const tAli  =lans.reduce((s,l)=>s+(parseFloat(l.ali)||0),0);
  const qtdAbs=lans.filter(l=>(parseFloat(l.abs)||0)>0).length;
  const cards=[];
  if(ac.includes('abs'))cards.push(`<div class="ref-tot-card"><div class="ref-tot-label">⛽ Abastec.</div><div class="ref-tot-val" style="color:var(--bluB)">${totAbs.toFixed(0)} L</div><div class="ref-tot-sub">${qtdAbs} lanç.</div></div>`);
  if(ac.includes('par'))cards.push(`<div class="ref-tot-card"><div class="ref-tot-label">⏸ Parada</div><div class="ref-tot-val" style="color:var(--warn)">${tPar.toFixed(1)}h</div></div>`);
  if(ac.includes('ref'))cards.push(`<div class="ref-tot-card"><div class="ref-tot-label">🍽 Refeição</div><div class="ref-tot-val" style="color:var(--ok)">${tRef.toFixed(1)}h</div></div>`);
  if(ac.includes('man'))cards.push(`<div class="ref-tot-card"><div class="ref-tot-label">🔧 Manut.</div><div class="ref-tot-val" style="color:var(--er)">${tMan.toFixed(1)}h</div></div>`);
  if(ac.includes('ali'))cards.push(`<div class="ref-tot-card"><div class="ref-tot-label">🍱 Aliment.</div><div class="ref-tot-val" style="color:var(--ok)">${tAli.toFixed(1)}h</div></div>`);
  if(!cards.length){el.style.display='none';return;}
  el.style.display='block';
  grid.innerHTML=cards.join('');
}

/* ── RESUMO (todos os equipamentos) ──────────────────────── */
function renderSummary(lans){
  // agrupar por equipamento
  const ac=getActiveCols();
  const showAbs=ac.includes('abs');
  const showExt=ac.includes('ext');
  const groups={};
  lans.forEach(l=>{
    if(!groups[l.eqId])groups[l.eqId]={eqId:l.eqId,mod:l.mod,emp:l.emp,obra:l.obra,dias:0,totH:0,efeH:0,abs:0,dis:0,extra:0};
    const g=groups[l.eqId];g.dias++;
    g.totH+=parseHStr(l.tot);g.efeH+=parseHStr(l.efe);
    g.abs+=(parseFloat(l.abs)||0);g.dis+=(parseFloat(l.dis)||0);g.extra+=parseHStr(l.extra);
  });
  const gs=Object.values(groups);

  // MOBILE
  const mob=document.getElementById('seq-mobile');
  if(mob){
    mob.style.display='flex';
    mob.innerHTML=gs.map(g=>`
      <div class="seq-card">
        <div class="seq-hd">
          <div>
            <div class="seq-name">⚙️ ${esc(g.mod)}</div>
            <div class="seq-emp">🏢 ${esc(g.emp)}</div>
          </div>
        </div>
        <div class="seq-stats">
          <div class="seq-stat"><div class="seq-n w">${g.dias}</div><div class="seq-l">Total Diárias</div></div>
          <div class="seq-stat"><div class="seq-n red">${fmtH(g.totH)}</div><div class="seq-l">Total h</div></div>
          <div class="seq-stat"><div class="seq-n ok">${fmtH(g.efeH)}</div><div class="seq-l">Efetivas</div></div>
          ${showExt?`<div class="seq-stat"><div class="seq-n bl">${fmtH(g.extra)}</div><div class="seq-l">Extras</div></div>`:''}
          ${showAbs?`<div class="seq-stat"><div class="seq-n bl">${g.abs.toFixed(0)} L</div><div class="seq-l">Abast.</div></div>`:''}
        </div>
      </div>`).join('');
  }
  // DESKTOP
  const desk=document.getElementById('seq-desk');
  const thead=document.getElementById('seq-thead');
  const tbody=document.getElementById('seq-body');
  const tfoot=document.getElementById('seq-foot');
  if(desk){
    desk.style.display='block';
    if(thead)thead.innerHTML=`<tr><th>Equipamento</th><th>Empresa</th><th>Total Diárias</th><th class="th-tot">Total Horas</th>${showExt?'<th>Extras</th>':''}<th>Efetivas</th><th>À Disp.</th>${showAbs?'<th>Abast.</th>':''}</tr>`;
    if(tbody)tbody.innerHTML=gs.map(g=>`<tr>
      <td><strong>${esc(g.mod)}</strong></td>
      <td style="color:var(--mu)">${esc(g.emp)}</td>
      <td>${g.dias}</td>
      <td class="td-tot">${fmtH(g.totH)}</td>
      ${showExt?`<td class="td-tot">${fmtH(g.extra)}</td>`:''}
      <td class="td-efe">${fmtH(g.efeH)}</td>
      <td class="td-dis">${g.dis.toFixed(1)}h</td>
      ${showAbs?`<td>${g.abs.toFixed(0)} L</td>`:''}
    </tr>`).join('');
    if(tfoot){
      const tT=gs.reduce((s,g)=>s+g.totH,0),tE=gs.reduce((s,g)=>s+g.efeH,0),tD=gs.reduce((s,g)=>s+g.dias,0),tA=gs.reduce((s,g)=>s+g.abs,0),tDs=gs.reduce((s,g)=>s+g.dis,0),tEx=gs.reduce((s,g)=>s+g.extra,0);
      tfoot.innerHTML=`<tr><td colspan="2" style="color:var(--red)">TOTAL — ${gs.length} equip.</td><td>${tD}</td><td class="td-tot">${fmtH(tT)}</td>${showExt?`<td class="td-tot">${fmtH(tEx)}</td>`:''}<td class="td-efe">${fmtH(tE)}</td><td class="td-dis">${tDs.toFixed(1)}h</td>${showAbs?`<td>${tA.toFixed(0)} L</td>`:''}</tr>`;
    }
  }
}

/* ── DETALHE (equipamento específico) ────────────────────── */
function renderDetail(lans){
  const ac=getActiveCols();
  const totH  =lans.reduce((s,l)=>s+parseHStr(l.tot),0);
  const totEfe=lans.reduce((s,l)=>s+parseHStr(l.efe),0);
  const totAbs=lans.reduce((s,l)=>s+(parseFloat(l.abs)||0),0);
  const tPar  =lans.reduce((s,l)=>s+(parseFloat(l.par)||0),0);
  const tRef  =lans.reduce((s,l)=>s+(parseFloat(l.ref)||0),0);
  const tMan  =lans.reduce((s,l)=>s+(parseFloat(l.man)||0),0);
  const tAli  =lans.reduce((s,l)=>s+(parseFloat(l.ali)||0),0);
  const totDis=lans.reduce((s,l)=>s+(parseFloat(l.dis)||0),0);
  const totExtra=lans.reduce((s,l)=>s+parseHStr(l.extra),0);

  // MOBILE CARDS
  const cards=document.getElementById('rel-cards');
  if(cards){cards.style.display='flex';cards.innerHTML=lans.map(l=>buildCard(l,ac)).join('');}

  // DESKTOP TABLE
  const desk=document.getElementById('rel-desk');
  const thead=document.getElementById('data-thead');
  const tbody=document.getElementById('t-body');
  const tfoot=document.getElementById('t-foot');
  if(desk){
    desk.style.display='block';
    if(thead)thead.innerHTML=buildTHead(ac);
    if(tbody)tbody.innerHTML=lans.map(l=>buildTRow(l,ac)).join('');
    if(tfoot&&lans.length)tfoot.innerHTML=buildTFoot(ac,lans,totH,totEfe,totAbs,tPar,tRef,tMan,tAli,totDis,totExtra);
  }
}

/* ══ IMPRIMIR: bloco de Manutenções + Chegada/Saída (reutilizado nos 2 relatórios) ══ */
function buildManutMovPrintHTML(fEq,fIni,fFim){
  const fd=d=>d?d.split('-').reverse().join('/'):'-';
  let out='';
  let ms=[...DB.manuts];
  if(fEq)ms=ms.filter(m=>m.eqId===fEq);
  if(fIni)ms=ms.filter(m=>m.dtIni>=fIni);
  if(fFim)ms=ms.filter(m=>m.dtIni<=fFim);
  if(ms.length){
    ms.sort((a,b)=>(a.dtIni+a.hIni).localeCompare(b.dtIni+b.hIni));
    const rows=ms.map((m,i)=>{
      const dur=calcDuracaoManut(m);
      return`<tr class="${i%2===0?'ev':''}">
        <td>${esc(m.eqMod)}</td>
        <td>${fd(m.dtIni)} ${esc(m.hIni)}</td>
        <td>${m.dtFim?fd(m.dtFim)+' '+esc(m.hFim):'—'}</td>
        <td>${m.status==='aberta'?'Em andamento':fmtDuracaoManut(dur.totalMin)}</td>
      </tr>`;
    }).join('');
    out+=`<div class="stitle">Manutenções no Período</div>
    <table>
      <thead><tr><th>Equipamento</th><th>Início</th><th>Fim</th><th>Tempo Parado</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  }
  let mv=[...DB.movObra];
  if(fEq)mv=mv.filter(m=>m.eqId===fEq);
  if(fIni)mv=mv.filter(m=>m.dt>=fIni);
  if(fFim)mv=mv.filter(m=>m.dt<=fFim);
  if(mv.length){
    const{pares,abertos}=_movEquipPares(fEq,fIni,fFim);
    if(pares.length){
      const totDiasPares=pares.reduce((s,p)=>s+p.dias,0);
      const totHorimPares=pares.reduce((s,p)=>s+(p.horas||0),0);
      const rowsPares=[...pares].sort((a,b)=>a.de.dt.localeCompare(b.de.dt)).map((p,i)=>`<tr class="${i%2===0?'ev':''}">
        <td>${esc(p.eqMod)}</td>
        <td>${p.de.tipo==='saida'?'Saída':'Chegada'}<br><span style="color:#888">${fd(p.de.dt)} ${esc(p.de.hora)}${p.de.horimetro?' · '+esc(p.de.horimetro)+'h':''}</span></td>
        <td>${p.ate.tipo==='saida'?'Saída':'Chegada'}<br><span style="color:#888">${fd(p.ate.dt)} ${esc(p.ate.hora)}${p.ate.horimetro?' · '+esc(p.ate.horimetro)+'h':''}</span></td>
        <td>${p.dias.toFixed(1)}</td>
        <td>${p.horas!==null?p.horas.toFixed(1)+' h':'—'}</td>
      </tr>`).join('');
      out+=`<div class="stitle">Chegada/Saída da Obra no Período</div>
      <table>
        <thead><tr><th>Equipamento</th><th>De</th><th>Até</th><th>Dias</th><th>Diferença Horímetro</th></tr></thead>
        <tbody>${rowsPares}</tbody>
        <tfoot><tr class="tf"><td colspan="3"><strong>TOTAL — ${pares.length} movimentação(ões)</strong></td><td>${totDiasPares.toFixed(1)}</td><td>${totHorimPares?totHorimPares.toFixed(1)+' h':'—'}</td></tr></tfoot>
      </table>`;
    }
    if(abertos.length){
      const rowsAbertos=[...abertos].sort((a,b)=>a.ev.dt.localeCompare(b.ev.dt)).map((a,i)=>`<tr class="${i%2===0?'ev':''}">
        <td>${esc(a.eqMod)}</td>
        <td>${a.ev.tipo==='saida'?'Saída':'Chegada'}</td>
        <td>${fd(a.ev.dt)} ${esc(a.ev.hora)}</td>
        <td>${a.ev.horimetro?esc(a.ev.horimetro)+' h':'—'}</td>
      </tr>`).join('');
      out+=`<div class="stitle">Movimentações em Aberto (sem par registrado)</div>
      <table>
        <thead><tr><th>Equipamento</th><th>Tipo</th><th>Data/Hora</th><th>Horímetro</th></tr></thead>
        <tbody>${rowsAbertos}</tbody>
      </table>`;
    }
  }
  return out;
}

function printRelatorio(){
  let lans=[...DB.lans];
  const fEq=document.getElementById('fil-eq')?.value||'';
  const fIni=document.getElementById('fil-ini')?.value||'';
  const fFim=document.getElementById('fil-fim')?.value||'';
  if(fEq)lans=lans.filter(l=>l.eqId===fEq);
  if(fIni)lans=lans.filter(l=>l.dt>=fIni);
  if(fFim)lans=lans.filter(l=>l.dt<=fFim);
  lans.sort((a,b)=>a.dt.localeCompare(b.dt));
  const manutMovHTML=buildManutMovPrintHTML(fEq,fIni,fFim);
  if(!lans.length&&!manutMovHTML){toast('Nenhum dado para imprimir!','err');return;}

  const eq=fEq?DB.eqs.find(e=>e.id===fEq):null;
  const acTop=getActiveCols();
  const totH  =lans.reduce((s,l)=>s+parseHStr(l.tot),0);
  const totEfe=lans.reduce((s,l)=>s+parseHStr(l.efe),0);
  const totAbs=lans.reduce((s,l)=>s+(parseFloat(l.abs)||0),0);
  const totExtraTop=lans.reduce((s,l)=>s+parseHStr(l.extra),0);
  const fd=d=>d?d.split('-').reverse().join('/'):'-';
  const periodo=(fIni&&fFim)?`${fd(fIni)} a ${fd(fFim)}`:(fIni?`A partir de ${fd(fIni)}`:(fFim?`Até ${fd(fFim)}`:'Todo o período'));
  const now=new Date().toLocaleString('pt-BR');
  const obrasLista=[...new Set(lans.map(l=>l.obra).filter(Boolean))];
  const obraTxt=eq?(esc(eq.obra)||'—'):(obrasLista.length?obrasLista.map(esc).join(', '):'—');

  let body='';
  if(!lans.length){
    // sem lançamentos no período — só manutenção/movimentação (já validado acima que existe algo)
  }else if(!fEq){
    /* RESUMO todos equipamentos */
    const groups={};
    lans.forEach(l=>{
      if(!groups[l.eqId])groups[l.eqId]={mod:l.mod,emp:l.emp,obra:l.obra,dias:0,totH:0,efeH:0,abs:0,dis:0,extra:0};
      const g=groups[l.eqId];g.dias++;
      g.totH+=parseHStr(l.tot);g.efeH+=parseHStr(l.efe);g.abs+=(parseFloat(l.abs)||0);g.dis+=(parseFloat(l.dis)||0);g.extra+=parseHStr(l.extra);
    });
    const gs=Object.values(groups);
    const rows=gs.map((g,i)=>`<tr class="${i%2===0?'ev':''}">
      <td><strong>${esc(g.mod)}</strong></td><td>${esc(g.emp)}</td>
      <td>${g.dias}</td><td class="tot">${fmtH(g.totH)}</td>${acTop.includes('ext')?`<td class="tot">${fmtH(g.extra)}</td>`:''}<td class="efe">${fmtH(g.efeH)}</td>
      <td class="dis">${g.dis.toFixed(1)}h</td>${acTop.includes('abs')?`<td>${g.abs.toFixed(0)} L</td>`:''}
    </tr>`).join('');
    const tT=gs.reduce((s,g)=>s+g.totH,0),tE=gs.reduce((s,g)=>s+g.efeH,0),tD=gs.reduce((s,g)=>s+g.dias,0),tA=gs.reduce((s,g)=>s+g.abs,0),tDs=gs.reduce((s,g)=>s+g.dis,0),tEx=gs.reduce((s,g)=>s+g.extra,0);
    body=`<div class="stitle">Resumo por Equipamento</div>
    <table>
      <thead><tr><th>Equipamento</th><th>Empresa</th><th>Total Diárias</th><th>Total Horas</th>${acTop.includes('ext')?'<th>Extras</th>':''}<th>Efetivas</th><th>À Disp.</th>${acTop.includes('abs')?'<th>Abast.</th>':''}</tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr class="tf"><td colspan="2"><strong>TOTAIS — ${gs.length} equip.</strong></td><td>${tD}</td><td class="tot">${fmtH(tT)}</td>${acTop.includes('ext')?`<td class="tot">${fmtH(tEx)}</td>`:''}<td class="efe">${fmtH(tE)}</td><td class="dis">${tDs.toFixed(1)}h</td>${acTop.includes('abs')?`<td>${tA.toFixed(0)} L</td>`:''}</tr></tfoot>
    </table>`;
  }else{
    /* DETALHE equipamento específico */
    const ac=getActiveCols();
    let pThs='<th>Data</th><th>Equipamento</th>';
    ac.forEach(id=>{const col=COLS.find(c=>c.id===id);if(col)col.ths.forEach(t=>{pThs+=`<th${id==='tot'?' class="tot-h"':''}>${t}</th>`;});});
    const pHead=`<tr>${pThs}</tr>`;
    const tPar=lans.reduce((s,l)=>s+(parseFloat(l.par)||0),0);
    const tRef=lans.reduce((s,l)=>s+(parseFloat(l.ref)||0),0);
    const tMan=lans.reduce((s,l)=>s+(parseFloat(l.man)||0),0);
    const tAli=lans.reduce((s,l)=>s+(parseFloat(l.ali)||0),0);
    const tDis=lans.reduce((s,l)=>s+(parseFloat(l.dis)||0),0);
    const pRows=lans.map((l,i)=>{
      const frac=l.frac?'<sup style="color:#f59e0b;font-size:9px"> frac</sup>':'';
      let tds=`<td>${fd(l.dt)}${frac}</td><td>${esc(l.mod)}</td>`;
      if(ac.includes('emp'))tds+=`<td>${esc(l.emp)}</td>`;
      if(ac.includes('ini'))tds+=`<td>${l.ini||'—'}</td><td>${l.ter||'—'}</td>`;
      if(ac.includes('tot'))tds+=`<td class="tot">${l.tot||'—'}</td>`;
      if(ac.includes('nrm'))tds+=`<td>${l.tot?'09h 00m':'—'}</td>`;
      if(ac.includes('ext'))tds+=`<td class="tot">${l.extra&&l.extra!=='0'?l.extra:(l.tot?'00h 00m':'—')}</td>`;
      if(ac.includes('par'))tds+=`<td class="mu">${l.par||0}h</td>`;
      if(ac.includes('ref'))tds+=`<td class="mu">${l.ref||0}h</td>`;
      if(ac.includes('man'))tds+=`<td class="mu">${l.man||0}h</td>`;
      if(ac.includes('ali'))tds+=`<td class="mu">${l.ali||0}h</td>`;
      if(ac.includes('dis'))tds+=`<td class="dis">${l.dis||0}h</td>`;
      if(ac.includes('efe'))tds+=`<td class="efe">${l.efe||'—'}</td>`;
      if(ac.includes('abs'))tds+=`<td>${l.abs||0} L</td>`;
      return`<tr class="${i%2===0?'ev':''}">${tds}</tr>`;
    }).join('');
    let span=2;if(ac.includes('emp'))span++;if(ac.includes('ini'))span+=2;
    let fTds=`<td colspan="${span}"><strong>TOTAIS — ${lans.length} diárias</strong></td>`;
    if(ac.includes('tot'))fTds+=`<td class="tot">${fmtH(totH)}</td>`;
    if(ac.includes('nrm')){const qtdNrmP=lans.filter(l=>l.tot&&!ehFimDeSemana(l.dt)).length;fTds+=`<td>${qtdNrmP?fmtH(qtdNrmP*NORMAL_H):'—'}</td>`;}
    if(ac.includes('ext'))fTds+=`<td class="tot">${fmtH(totExtraTop)}</td>`;
    if(ac.includes('par'))fTds+=`<td class="mu">${tPar.toFixed(1)}h</td>`;
    if(ac.includes('ref'))fTds+=`<td class="mu">${tRef.toFixed(1)}h</td>`;
    if(ac.includes('man'))fTds+=`<td class="mu">${tMan.toFixed(1)}h</td>`;
    if(ac.includes('ali'))fTds+=`<td class="mu">${tAli.toFixed(1)}h</td>`;
    if(ac.includes('dis'))fTds+=`<td class="dis">${tDis.toFixed(1)}h</td>`;
    if(ac.includes('efe'))fTds+=`<td class="efe">${fmtH(totEfe)}</td>`;
    if(ac.includes('abs'))fTds+=`<td>${totAbs.toFixed(0)} L</td>`;
    body=`<div class="stitle">Detalhamento por Dia</div>
    <table>
      <thead>${pHead}</thead><tbody>${pRows}</tbody>
      <tfoot><tr class="tf">${fTds}</tr></tfoot>
    </table>`;
  }
  body+=manutMovHTML;

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório CTM${eq?' – '+esc(eq.mod):''}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.ctm-mark{display:flex;border:2.5px solid #1a3a8a;border-radius:5px;overflow:hidden;margin-right:12px;flex-shrink:0;font-family:Arial Black,sans-serif;font-size:18px;font-weight:900}
.ctm-mark .lc,.ctm-mark .lm{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#fff;color:#1a3a8a}
.ctm-mark .lt{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#1a3a8a;color:#fff}
.hdr-left{display:flex;align-items:center}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#f5f7ff;border:1px solid #d0d8f0;border-left:4px solid #1a3a8a;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ii label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.8px;color:#888;margin-bottom:1px}
.ii span{font-size:13px;font-weight:700;color:#111}
.ii .obra{color:#1a3a8a}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#c41c1c;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
.tgrid{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.tc{border:1px solid #e0e0e0;border-radius:6px;padding:10px 14px;text-align:center;min-width:110px;flex:1}
.tc label{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#888;display:block;margin-bottom:3px}
.tc span{font-size:18px;font-weight:900;color:#c41c1c;display:block}
.tc span.g{color:#16a34a}.tc span.b{color:#1a3a8a}.tc span.w{color:#111}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10.5px}
th{background:#1a3a8a;color:#fff;padding:7px 9px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
th.tot-h{background:#c41c1c}
td{padding:6px 9px;border-bottom:1px solid #efefef;vertical-align:middle;white-space:nowrap}
tr.ev td{background:#f9f9ff}
td.tot{color:#c41c1c;font-weight:900;font-size:13px}
td.efe{color:#16a34a;font-weight:700}
td.obra{color:#1a3a8a;font-weight:600}
td.dis{color:#16a34a}
td.mu{color:#888}
.tf td{background:#1a3a8a!important;color:#fff!important;font-weight:700;padding:9px;border:none;font-size:11px}
.tf .tot{color:#ffb3b3!important;font-size:14px}.tf .efe{color:#7fffb0!important}.tf .dis{color:#7fffb0!important}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 landscape}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    <img src="data:image/png;base64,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" alt="CTM" style="height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0">
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório de Controle de Equipamentos — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>Total: <strong>${lans.length} diárias</strong></div></div>
</div>
<div class="ibox">
  <div class="ii"><label>Equipamento</label><span>${eq?esc(eq.mod):'Todos os equipamentos'}</span></div>
  <div class="ii"><label>Empresa</label><span>${eq?esc(eq.emp):'CTM'}</span></div>
  <div class="ii"><label>Obra</label><span class="obra">${obraTxt}</span></div>
  <div class="ii"><label>Período</label><span>${periodo}</span></div>
</div>
<div class="stitle">Resumo</div>
<div class="tgrid">
  <div class="tc"><label>Diárias</label><span class="w">${lans.length}</span></div>
  <div class="tc"><label>Total Horas</label><span>${fmtH(totH)}</span></div>
  <div class="tc"><label>Horas Efetivas</label><span class="g">${fmtH(totEfe)}</span></div>
  ${acTop.includes('ext')?`<div class="tc"><label>Horas Extras</label><span class="b">${fmtH(totExtraTop)}</span></div>`:''}
  ${acTop.includes('abs')?`<div class="tc"><label>Abastecimento</label><span class="b">${totAbs.toFixed(0)} L</span></div>`:''}
</div>
${body}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

/* ══ RELATÓRIO COMPLETO (todos equipamentos + todos lançamentos) ══ */
function printRelatorioCompleto(){
  const eqs=DB.eqs;
  const fIni=document.getElementById('fil-ini')?.value||'';
  const fFim=document.getElementById('fil-fim')?.value||'';
  let lans=[...DB.lans];
  if(fIni)lans=lans.filter(l=>l.dt>=fIni);
  if(fFim)lans=lans.filter(l=>l.dt<=fFim);
  const temManut=DB.manuts.some(m=>(!fIni||m.dtIni>=fIni)&&(!fFim||m.dtIni<=fFim));
  const temMov=DB.movObra.some(m=>(!fIni||m.dt>=fIni)&&(!fFim||m.dt<=fFim));
  if(!lans.length&&!temManut&&!temMov){toast('Nenhum dado encontrado no período informado!','err');return;}

  const fd=d=>d?d.split('-').reverse().join('/'):'-';
  const now=new Date().toLocaleString('pt-BR');
  const periodo=(fIni&&fFim)?`${fd(fIni)} a ${fd(fFim)}`:(fIni?`A partir de ${fd(fIni)}`:(fFim?`Até ${fd(fFim)}`:'Todo o período'));
  const ac=COLS.map(c=>c.id); // todas as colunas

  // monta thead/tfoot reutilizando os helpers já existentes
  let pThs='<th>Data</th><th>Equipamento</th>';
  ac.forEach(id=>{const col=COLS.find(c=>c.id===id);if(col)col.ths.forEach(t=>{pThs+=`<th${id==='tot'?' class="tot-h"':''}>${t}</th>`;});});
  const pHead=`<tr>${pThs}</tr>`;

  function linhaPorEquip(eq,lEqOverride){
    const lEq=(lEqOverride||lans.filter(l=>l.eqId===eq.id)).sort((a,b)=>a.dt.localeCompare(b.dt));
    const manutMovEq=buildManutMovPrintHTML(eq.id,fIni,fFim);
    if(!lEq.length){
      return `<div class="stitle">⚙️ ${esc(eq.mod)}</div>
      <div class="ibox" style="margin-bottom:10px">
        <div class="ii"><label>Empresa</label><span>${esc(eq.emp)}</span></div>
        <div class="ii"><label>Obra</label><span class="obra">${eq.obra?esc(eq.obra):'—'}</span></div>
      </div>
      <p style="color:#888;font-size:10.5px;margin-bottom:14px">Nenhum lançamento registrado para este equipamento.</p>
      ${manutMovEq}`;
    }
    const eTotH  =lEq.reduce((s,l)=>s+parseHStr(l.tot),0);
    const eTotEfe=lEq.reduce((s,l)=>s+parseHStr(l.efe),0);
    const eTotAbs=lEq.reduce((s,l)=>s+(parseFloat(l.abs)||0),0);
    const eTotExtra=lEq.reduce((s,l)=>s+parseHStr(l.extra),0);
    const eTPar=lEq.reduce((s,l)=>s+(parseFloat(l.par)||0),0);
    const eTRef=lEq.reduce((s,l)=>s+(parseFloat(l.ref)||0),0);
    const eTMan=lEq.reduce((s,l)=>s+(parseFloat(l.man)||0),0);
    const eTAli=lEq.reduce((s,l)=>s+(parseFloat(l.ali)||0),0);
    const eTDis=lEq.reduce((s,l)=>s+(parseFloat(l.dis)||0),0);

    const pRows=lEq.map((l,i)=>{
      const frac=l.frac?'<sup style="color:#f59e0b;font-size:9px"> frac</sup>':'';
      let tds=`<td>${fd(l.dt)}${frac}</td><td>${esc(l.mod)}</td>`;
      if(ac.includes('emp'))tds+=`<td>${esc(l.emp)}</td>`;
      if(ac.includes('ini'))tds+=`<td>${l.ini||'—'}</td><td>${l.ter||'—'}</td>`;
      if(ac.includes('tot'))tds+=`<td class="tot">${l.tot||'—'}</td>`;
      if(ac.includes('nrm'))tds+=`<td>${l.tot?'09h 00m':'—'}</td>`;
      if(ac.includes('ext'))tds+=`<td class="tot">${l.extra&&l.extra!=='0'?l.extra:(l.tot?'00h 00m':'—')}</td>`;
      if(ac.includes('par'))tds+=`<td class="mu">${l.par||0}h</td>`;
      if(ac.includes('ref'))tds+=`<td class="mu">${l.ref||0}h</td>`;
      if(ac.includes('man'))tds+=`<td class="mu">${l.man||0}h</td>`;
      if(ac.includes('ali'))tds+=`<td class="mu">${l.ali||0}h</td>`;
      if(ac.includes('dis'))tds+=`<td class="dis">${l.dis||0}h</td>`;
      if(ac.includes('efe'))tds+=`<td class="efe">${l.efe||'—'}</td>`;
      if(ac.includes('abs'))tds+=`<td>${l.abs||0} L</td>`;
      return`<tr class="${i%2===0?'ev':''}">${tds}</tr>`;
    }).join('');
    let span=2;if(ac.includes('emp'))span++;if(ac.includes('ini'))span+=2;
    let fTds=`<td colspan="${span}"><strong>TOTAIS — ${lEq.length} diária(s)</strong></td>`;
    if(ac.includes('tot'))fTds+=`<td class="tot">${fmtH(eTotH)}</td>`;
    if(ac.includes('nrm')){const qtdNrmE=lEq.filter(l=>l.tot&&!ehFimDeSemana(l.dt)).length;fTds+=`<td>${qtdNrmE?fmtH(qtdNrmE*NORMAL_H):'—'}</td>`;}
    if(ac.includes('ext'))fTds+=`<td class="tot">${fmtH(eTotExtra)}</td>`;
    if(ac.includes('par'))fTds+=`<td class="mu">${eTPar.toFixed(1)}h</td>`;
    if(ac.includes('ref'))fTds+=`<td class="mu">${eTRef.toFixed(1)}h</td>`;
    if(ac.includes('man'))fTds+=`<td class="mu">${eTMan.toFixed(1)}h</td>`;
    if(ac.includes('ali'))fTds+=`<td class="mu">${eTAli.toFixed(1)}h</td>`;
    if(ac.includes('dis'))fTds+=`<td class="dis">${eTDis.toFixed(1)}h</td>`;
    if(ac.includes('efe'))fTds+=`<td class="efe">${fmtH(eTotEfe)}</td>`;
    if(ac.includes('abs'))fTds+=`<td>${eTotAbs.toFixed(0)} L</td>`;

    return `<div class="stitle">⚙️ ${esc(eq.mod)} — ${lEq.length} diária(s)</div>
    <div class="ibox" style="margin-bottom:10px">
      <div class="ii"><label>Empresa</label><span>${esc(eq.emp)}</span></div>
      <div class="ii"><label>Obra</label><span class="obra">${eq.obra?esc(eq.obra):'—'}</span></div>
      <div class="ii"><label>Total Horas</label><span>${fmtH(eTotH)}</span></div>
      <div class="ii"><label>Horas Efetivas</label><span class="obra" style="color:#16a34a">${fmtH(eTotEfe)}</span></div>
      ${ac.includes('ext')?`<div class="ii"><label>Horas Extras</label><span class="obra" style="color:#1a3a8a">${fmtH(eTotExtra)}</span></div>`:''}
    </div>
    <table>
      <thead>${pHead}</thead><tbody>${pRows}</tbody>
      <tfoot><tr class="tf">${fTds}</tr></tfoot>
    </table>
    ${manutMovEq}`;
  }

  // Exibe equipamentos com lançamento, manutenção OU movimentação no período informado
  const eqsComLan=eqs.filter(e=>
    lans.some(l=>l.eqId===e.id)||
    DB.manuts.some(m=>m.eqId===e.id&&(!fIni||m.dtIni>=fIni)&&(!fFim||m.dtIni<=fFim))||
    DB.movObra.some(m=>m.eqId===e.id&&(!fIni||m.dt>=fIni)&&(!fFim||m.dt<=fFim))
  );
  let secoes=eqsComLan.map(e=>linhaPorEquip(e)).join('');

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório Completo CTM</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.ctm-mark{display:flex;border:2.5px solid #1a3a8a;border-radius:5px;overflow:hidden;margin-right:12px;flex-shrink:0;font-family:Arial Black,sans-serif;font-size:18px;font-weight:900}
.ctm-mark .lc,.ctm-mark .lm{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#fff;color:#1a3a8a}
.ctm-mark .lt{width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#1a3a8a;color:#fff}
.hdr-left{display:flex;align-items:center}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#f5f7ff;border:1px solid #d0d8f0;border-left:4px solid #1a3a8a;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px}
.ii label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.8px;color:#888;margin-bottom:1px}
.ii span{font-size:13px;font-weight:700;color:#111}
.ii .obra{color:#1a3a8a}
.stitle{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#c41c1c;border-bottom:2px solid #1a3a8a;padding-bottom:5px;margin:18px 0 10px;page-break-after:avoid}
.tgrid{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.tc{border:1px solid #e0e0e0;border-radius:6px;padding:10px 14px;text-align:center;min-width:110px;flex:1}
.tc label{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#888;display:block;margin-bottom:3px}
.tc span{font-size:18px;font-weight:900;color:#c41c1c;display:block}
.tc span.g{color:#16a34a}.tc span.b{color:#1a3a8a}.tc span.w{color:#111}
table{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:10.5px}
th{background:#1a3a8a;color:#fff;padding:7px 9px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
th.tot-h{background:#c41c1c}
td{padding:6px 9px;border-bottom:1px solid #efefef;vertical-align:middle;white-space:nowrap}
tr.ev td{background:#f9f9ff}
td.tot{color:#c41c1c;font-weight:900;font-size:13px}
td.efe{color:#16a34a;font-weight:700}
td.dis{color:#16a34a}
td.mu{color:#888}
.tf td{background:#1a3a8a!important;color:#fff!important;font-weight:700;padding:9px;border:none;font-size:11px}
.tf .tot{color:#ffb3b3!important;font-size:14px}.tf .efe{color:#7fffb0!important}.tf .dis{color:#7fffb0!important}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
.eqsec{page-break-inside:avoid}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 landscape}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    <img src="data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCACTAVcDASIAAhEBAxEB/8QAHQABAQADAQEBAQEAAAAAAAAAAAYFBwgDBAkCAf/EAE4QAAEEAQICBQUJCwgLAAAAAAABAgMEBQYRBxIIEyExQRRRYZXTFiI2N1ZXlLTSFTI0QlVxc3V2sbMXGCQzNVJTkUNUcnSBhIWSk6HR/8QAGwEBAAIDAQEAAAAAAAAAAAAAAAQGAgMFAQf/xAA1EQACAQICBgcGBwEAAAAAAAAAAQIDBBEhBRITMZHRBkFRUlOhsRUyYXFygRQWIjNCssHw/9oADAMBAAIRAxEAPwDssAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAETqO3nstrtul8PmFwsNfGtv2LMddkssivkcxjE592tRORyquyqvZ3H9+5bV3zk5T1dU9ma9d45Ikq3iknOaWOeGf+JlmCM9y2rvnJynq6p7Me5bVvzkZT1dU9mNeXd9OY2FPxFwlyLMbkYuldXfOTlE/6dU9mPcrq75ycp6uqezGvLu+nMbCn4i4S5FmNzWSM137s3aRTWTOoSimQ8vXHR+U7K9Y+q2/q9t0335d/AzPuX1j85F/1ZW+yeKo3/H0Mp20YYY1Fnn/LkWm43Iv3L6x+cjIerK32Qml9Y/ORkPVlb7J7ry7vpzMNjT8RcJci03G5F+5fWPzkZD1ZW+yTuvrOW0XhXZLMcUb7VXdIK7MbVWSd+33rU5f817k8TyVXVWLWX25mylabaap05pt7klLkbW3G5org7qPW/EqteZa1VLiI8YrG9ZSqQrNYV/Mqc6va5vYjfxWpuXy6N1Mq9nE/Uaf8pS9gY06+0ipRTwfy5m260c7StKjWmlJb1m/RFvuNyITRup9/jQ1J9EpewHuN1P8AOhqT6JS9gZ68u6/LmR9jT8RcJci33G5Ee43U/wA6GpPolL2A9xup/nQ1J9EpewPNeXdflzGxp+IuEuRbgkuG+Tylv7u4nMW23rWGyS00tpEkazsWKORrnNTsRyJJsu2yLtv4laZxkpLFGqrTdOWqwADI1gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAoBE0/jvyP7O1vrExbETT+O/I/s7W+sTGb1/lpMDoTUGdhTeTHYyzbYnnWOJz0/cYUk3ku1ki6eDj9K9DnXpF8e8rWzlvSOhraVGVHrDeyTERZHSJ2OjiXtRqN7ld37oqJttuuI6Iizas1ZqmhqW5dy8FnENZL5XaklcqLKnbzOXdF8UVF3RURfA58VXuVXSPdI9y7ue5d1cviqr4qp0J0GPh5qD9Vs/ioW66tKdtZSUFnln170cClVlVrJyI7jvw41Hw1zfPFkMhc09bevkdxZnKrF/wAKRd+x6eC9zk7U7d0TsbhQ57+GGlnyOc57sRVVyuXdVXqm95ltR4TF6iwlrC5qlFcoWmKyaGROxU86eKKi9qKnaioioNN4qDBafx2FrSSSQUK0daN0m3M5rGo1FXbs32Q4VxeO4pRjJZrr7SfSobOba3MnG/HZJ+zjPrLiT6W+WyuG4SeW4bK3sZa+6MDOup2Hwycq827eZiouy+YrG/HZL+zjPrLjHcfdG2te6Rx+mq0j4WWMtXdZmb3xQt5lkcnp5d9vSqESylGNZOe5PMmXqbgkt+qjnOjJxBqdH3McQMjrXVSS3LlatjEdmLG7YkmRJJU9/wBnMu7U9DV8HGtf5QuIHy81X65sfbOrulhQqYro9S4zHwMr1KlilBBExOxjGyNRrU/MiIcVlr0bqXEJVHFe8+rqwRwrhOnJRT6jcfEjK60xGitEalo8QtSouYxbPK66Zqwj2St32k2599np4/3mr5yZlzeZz1WnazmUuZKxHCkbZbU7pXo1F7t3dv8A98TG1mLcwkEFiR706lGNVy78qJ3bb+Y9cbE6GjFC9NnMTlX/AIKUTTWkadxbyo4YShNr5rM+x9Euj1TR93C5b1o1KaePZJ4ZcP8ATpHodfgmpv0tb90hobpIWbEfHTVbY7ErGpZi2Rr1RE/o8Rvnodfgepv0tb90hrHpi6Lnwuv01dArpcfntke7vSKzGxGqzfzK1qOT0o/zHX6KSitVS6015lI6bJvSVZrqa9Ea14aa0yGi9cYvUbLFiSKrKiWYusVetgd2SN2XvXlVVT0oh+iGPuVshQr3qczZq1iJssUjV3R7HJuip+dFPzGN/wCg+KuaxnRl1BjayS+W4meHH07e3ZHDZV3cv99iI/ZPBFj8x39L2O11Zw344cdxVrSvqYqXzMD0o+Is2rOIMmNxdx6YfCq6tCsUio2abdOtk7O/tTlT0NVU++NpdBiaWbTep+tlkkVL0Oyucq7J1fpOTERERERNkTuQ6v6Cfwc1R/vsP8NT3SNCFCx1I9WAtqjnXxZtvhv8Kde/r1v1SuWxE8N/hTr39et+qVy2KjS93j6nfu/3PtH+qAANhGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUBQCJp/Hfkf2drfWJij1ZiY8/pbLYKZ3LHkaU1R6+ZJGKxf3k7T+O/I/s7W+sTFqYUm1i12sk3SxcfpXofmNkKVvG37GOvwuht1ZXQzxu72Paqtcn+aKb+6DHw81B+q2fxUNjdIHgPFra8/UumJq9HPOREsxTbthubJsiqqIqseiIic2yoqIiL5yP6OOkdbcNdQamyWoNHZVypjEZWhrdXKtmRJEVGMc1yt3X0qmyb+YtVxf0rmzkk8JZZfdHBp0J0qyxWRvrijrzB8PdLzZzNyKveytWjVOtsybboxiL/7VexE7VMzpbIS5bTOLys0TIpbtOKw9jFVWtV7EcqIq96JucX8TdKcbdf6kmzub0bledUVlauzl6qrH4MZu782696r2r4InZeiq01PRuEqWYnRTwY+vHIxybK1zY2oqL6UVDjXNtChSjhJOT34PcTaVWVSbxWCMG347Jf2cZ9ZcWfgRe6N41TOcqIiabaqqvh/SXGquNvGh0rptO6MtbR/e2clGva7wVkS+bzv/wAvOcapcQoRcpdpYbTRdxpOvClQXUsX1JdrPk6YHEHDXNKT6Kxj0uWvKon25mORY4VY/m5N/wAZ+6bKnh2+PYcplVn2vkxsiNa57uZq7Im695NeT2P9Xm/7FLR0ZvY1bSUptL9T9EROlug/Z95CjRTl+lYvDe8WVOH/ALLr/wCwfUfNimuZjq7XtVrkYm6KnafSfNb943VRrvP1PueiU1YUU+7H0R0T0OvwPU36Wt+6QxWeyFfWfEriLwazdhI0vzMuYGxIvZXtsrROViehdubbxTrE/GMr0OvwTU36Wt+6QgOL/Dbina45ZnVmldN3JY23YLVG5HYgaiuZFGm6I6RF7HNVFRU7e0t/R6MJUsJSUcng3245HxTpk5LStXBY5rhqo0NaoXquTlxdipLHfinWu+uqe/SVHcqs9K83Z6TpXizoaPQPROq4WRkaZGTIVrORkb+PO527k38UaiIxPQ1C6xnCluc4sYPijl8cmLmdQbYyOKe5rnMyLEa1rt2qrVbtuu6L3xsXxXbK9KPTmc1RwplxWnsbLkby3oJEhjc1qq1rl3X3yonZ+c71bSSr1qUdyTTfz5FXhbOEJvgcJHVvQR/sHVSeHlkH8NxpL+RXit8h8j/5YftnRPRA0fqnSGJ1FDqfCz4t9mxC+BsrmKr0RrkVU5XL3dhL0tcUp2zUZJvLrNVpCSqptGweG/wp17+vW/VK5bETw3+FOvf1636pXLYqFL3ePqWC7/c+0f6oAA2EYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAjtS4XUVfVrNUaXbjbNiWklK3Vvyvia5jXq9j2va1yoqK5yKiou6bd23b5eXcUfk5pT1xP7A/vN6czV3P5q1FaYjblKOLG2uucj8bK1siK5rNtl3c5rt0Xd23K7sa0m7ugNVWqNjyfLNxtyNscmO5LUksUU7IGxvWVFROsjmXna9q+Co/sk7W69nnk2SVcZJSinh24/40USXuKPyc0p64n9gPLuKPyc0p64n9gYLIaF1LYhzTEuQSNs26k9Fksq89dGWeaZnO1qbsdE1Ea1yKrVc9nMrOVE+K5w61X929TWKmRibQyEdiPHwLdlb1G8VNsXMnKu6c1eX0s6xzk5lkeiNm+1j8RHw4+fMqvLuKPyd0p64n9gPLeKPyd0p63n9geWX0lkb2UoXK6wUXsgupLIyRVdFJI5HV3NRE2crF5l8O/xRST1Bw61xkMdVgo5WtQWNW9ZH5ZI5OZMdYgfKj+Xm5nzSwv3XtasKSdr+waj7zH4iPhx8+Z4cQdBcTdWvsZFMnhMbYsVm0ZaME8ixvro5X9svJuqq5e1OVE27DXn833iB/iYL6ZJ7M6Cx2J1IurrVvI2IZcJfxqVpaS2HOdXkjd7xzF2991jZJed3vVTljRN+1Uj5OHuq2R4KSpaqwz0nWJLu1uRqz81yGWNrVRvvV6qN7Obb3vNyoioqqRquj6VWWtLHidmz6UX1lT2dHVS+lf8/uaon4D60r2a9afI6Zinsuc2vG++9rpVRquVGose7lRqKq7eCKp7J0feIG/9bgfpknszc+N0trKk3FOZeqb0M5euyxLM5zbNazanVIlcrd06qCSPlbsqczGt3RGop8tTQWpaNmqkOWZZxkNuKy6hZme9Xx9VZR9d0i788bZ5mSsR3gxGdiNapr9l2/x4kv8AOulO2PA1EvR81/vt12BX0+WSezC9H3iAn+mwK/muSezNu2dE6rmwuZrPmoMt3sc1sDoLMrY4LCUZK6tarkV6N6x6PR26r3rtv3/bn9Laryc7HwW4aLWUYatTktP3pSMmY91hNkTmc5qK3bzMRqrs923nsq3+PEfnXSvejwJzhbw919w/ozvx1vTtya+rVtV7DpWtjVm/KrJGpu775d0VqeBZ9fxS/J2kPpdj7BitZaL1RktTyZTD5VtWpNex01iq+xI1JW1rEL3KnL2JzR+UNc3bZ69VuuyKeWF0LqStcxt6XIxxyVpVbarrO+WC1Xdbmm5VauyNkajoeV+3g9n3q7kynQjTioxbwODc6RqXVWVatFOT3vDkZvr+KX5O0h9LsfYP86/il+TtIfS7H2CUg0Bq9mjcTiVsVPL62Psw27CXHp108lNYWu3Ru+yScq8y++Xl5l3d3+k2gtbSYqet92oWWFqZCCpLHZkaypPPJE+C02NE2R0SMc3lTx35VRJHImep8WaNuu4vPmU/X8UvydpD6XY+wOv4pfk7SH0ux9gZfT2Ytahzk7Yq89HIY6tWi6yw5qsli69yv5ETZN3PhTdF7Uau/wB6iLgMXoXVNHL4i3DdhiZTx+OjmVtt+75oFndZTbbZWzdZG1VXzcypu1qHmp8WNuu4vPmWGgsDdwsGTtZW1DYyeWuuu2lgarYo3KxjGsZv2qiNY1N1713XsKQmOHuN1HiauTp6gux3mPvyWaU6Pcr+rlRJHsci93LM6VGoiqiR8idm2yU5nGKisEaqlR1JOUgAD0wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/2Q==" alt="CTM" style="height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0">
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório Completo — Todos os Equipamentos e Lançamentos — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>Período: <strong>${periodo}</strong></div><div>Total: <strong>${lans.length} diária(s)</strong> · <strong>${eqsComLan.length} equipamento(s)</strong></div></div>
</div>
${secoes||'<p style="color:#888">Nenhum equipamento cadastrado.</p>'}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

/* ══ RELATÓRIO — CHEGADA/SAÍDA DE MÁQUINAS ═══════════════════
   Pareia cada registro de "saída" com a "chegada" seguinte do mesmo
   equipamento (ou vice-versa) para calcular quantos dias o equipamento
   ficou fora/na obra em cada movimentação, e a diferença de horímetro
   entre os dois registros, quando ambos tiverem esse valor preenchido.
   Eventos sem par (ex.: uma saída sem chegada registrada ainda) entram
   como "movimentação em aberto" e não somam dias/horímetro. */
function _movEquipPares(fEq,fIni,fFim){
  const porEq={};
  DB.movObra.forEach(m=>{
    if(fEq&&m.eqId!==fEq)return;
    if(!porEq[m.eqId])porEq[m.eqId]={eqId:m.eqId,eqMod:m.eqMod,eqEmp:m.eqEmp,eventos:[]};
    porEq[m.eqId].eventos.push(m);
  });
  const pares=[],abertos=[];
  Object.values(porEq).forEach(g=>{
    g.eventos.sort((a,b)=>(a.dt+a.hora).localeCompare(b.dt+b.hora));
    let pendente=null;
    g.eventos.forEach(ev=>{
      if(!pendente){pendente=ev;return;}
      if(pendente.tipo!==ev.tipo){
        const dtA=new Date(pendente.dt+'T'+(pendente.hora||'00:00'));
        const dtB=new Date(ev.dt+'T'+(ev.hora||'00:00'));
        const dias=(dtB-dtA)/86400000;
        let horas=null;
        const hA=parseFloat(pendente.horimetro),hB=parseFloat(ev.horimetro);
        if(!isNaN(hA)&&!isNaN(hB))horas=hB-hA;
        pares.push({eqId:g.eqId,eqMod:g.eqMod,eqEmp:g.eqEmp,de:pendente,ate:ev,dias,horas});
        pendente=null;
      }else{
        // dois eventos do mesmo tipo seguidos — o mais antigo fica solto
        abertos.push({eqId:g.eqId,eqMod:g.eqMod,eqEmp:g.eqEmp,ev:pendente});
        pendente=ev;
      }
    });
    if(pendente)abertos.push({eqId:g.eqId,eqMod:g.eqMod,eqEmp:g.eqEmp,ev:pendente});
  });
  // filtro de período aplicado pela data do evento inicial de cada par/aberto
  const dentro=dt=>(!fIni||dt>=fIni)&&(!fFim||dt<=fFim);
  return{
    pares:pares.filter(p=>dentro(p.de.dt)),
    abertos:abertos.filter(a=>dentro(a.ev.dt))
  };
}

function printRelatorioMovEquip(){
  const fEq=document.getElementById('fil-eq')?.value||'';
  const fIni=document.getElementById('fil-ini')?.value||'';
  const fFim=document.getElementById('fil-fim')?.value||'';
  const{pares,abertos}=_movEquipPares(fEq,fIni,fFim);
  if(!pares.length&&!abertos.length){toast('Nenhuma movimentação de chegada/saída encontrada no período!','err');return;}

  const periodoTxt=(fIni&&fFim)?`${fmtDate(fIni)} a ${fmtDate(fFim)}`:(fIni?`A partir de ${fmtDate(fIni)}`:(fFim?`Até ${fmtDate(fFim)}`:'Todos os períodos'));
  const eqNomeFil=fEq?(DB.eqs.find(e=>e.id===fEq)?.mod||fEq):'Todos os equipamentos';
  const now=new Date().toLocaleString('pt-BR');

  const totDias=pares.reduce((s,p)=>s+p.dias,0);
  const paresComHorim=pares.filter(p=>p.horas!==null);
  const totHorim=paresComHorim.reduce((s,p)=>s+p.horas,0);

  // resumo por equipamento
  const porEq={};
  pares.forEach(p=>{
    if(!porEq[p.eqId])porEq[p.eqId]={mod:p.eqMod,dias:0,horas:0,temHoras:false,n:0};
    porEq[p.eqId].dias+=p.dias;porEq[p.eqId].n++;
    if(p.horas!==null){porEq[p.eqId].horas+=p.horas;porEq[p.eqId].temHoras=true;}
  });
  const eqKeys=Object.keys(porEq).sort((a,b)=>porEq[b].dias-porEq[a].dias);
  const tblEq=eqKeys.length?`<table><thead><tr><th>Equipamento</th><th>Movimentações</th><th>Dias (soma)</th><th>Horímetro (soma)</th></tr></thead>
    <tbody>${eqKeys.map((k,i)=>`<tr class="${i%2===0?'ev':''}">
      <td>${esc(porEq[k].mod)}</td><td class="num">${porEq[k].n}</td>
      <td class="num">${porEq[k].dias.toFixed(1)}</td>
      <td class="num">${porEq[k].temHoras?porEq[k].horas.toFixed(1)+' h':'—'}</td>
    </tr>`).join('')}</tbody>
    <tfoot><tr class="tf"><td>TOTAL</td><td class="num">${pares.length}</td><td class="num">${totDias.toFixed(1)}</td><td class="num">${paresComHorim.length?totHorim.toFixed(1)+' h':'—'}</td></tr></tfoot></table>`
    :`<p style="color:#888;font-size:11px">Nenhuma movimentação completa (com par de chegada e saída) no período.</p>`;

  const linhasDetalhe=pares.sort((a,b)=>a.de.dt.localeCompare(b.de.dt)).map((p,i)=>`<tr class="${i%2===0?'ev':''}">
    <td>${esc(p.eqMod)}</td>
    <td>${p.de.tipo==='saida'?'⬅️ Saída':'➡️ Chegada'}<br><span style="color:#888">${fmtDate(p.de.dt)} ${esc(p.de.hora)}${p.de.horimetro?' · ⏱ '+esc(p.de.horimetro)+'h':''}</span></td>
    <td>${p.ate.tipo==='saida'?'⬅️ Saída':'➡️ Chegada'}<br><span style="color:#888">${fmtDate(p.ate.dt)} ${esc(p.ate.hora)}${p.ate.horimetro?' · ⏱ '+esc(p.ate.horimetro)+'h':''}</span></td>
    <td class="num">${p.dias.toFixed(1)}</td>
    <td class="num">${p.horas!==null?p.horas.toFixed(1)+' h':'—'}</td>
  </tr>`).join('');

  const linhasAbertas=abertos.length?`<div class="stitle">⏳ Movimentações em Aberto (sem par registrado)</div>
    <table><thead><tr><th>Equipamento</th><th>Tipo</th><th>Data/Hora</th><th>Horímetro</th></tr></thead>
    <tbody>${abertos.sort((a,b)=>a.ev.dt.localeCompare(b.ev.dt)).map((a,i)=>`<tr class="${i%2===0?'ev':''}">
      <td>${esc(a.eqMod)}</td><td>${a.ev.tipo==='saida'?'⬅️ Saída':'➡️ Chegada'}</td>
      <td>${fmtDate(a.ev.dt)} ${esc(a.ev.hora)}</td><td class="num">${a.ev.horimetro||'—'}</td>
    </tr>`).join('')}</tbody></table>`:'';

  const logoEl=document.querySelector('#app-header img');
  const logoSrc=logoEl?logoEl.src:'';

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório de Chegada/Saída de Máquinas — ${periodoTxt}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.hdr-left{display:flex;align-items:center}
.hdr-left img{height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#eef2ff;border:1px solid #c7d2fe;border-left:4px solid #1a3a8a;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ii label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.8px;color:#888;margin-bottom:1px}
.ii span{font-size:13px;font-weight:700;color:#111}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a3a8a;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
.tgrid{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.tc{border:1px solid #e0e0e0;border-radius:6px;padding:10px 14px;text-align:center;min-width:110px;flex:1}
.tc label{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#888;display:block;margin-bottom:3px}
.tc span{font-size:18px;font-weight:900;color:#1a3a8a;display:block}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10px}
th{background:#1a3a8a;color:#fff;padding:7px 8px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
td{padding:5px 8px;border-bottom:1px solid #efefef;vertical-align:top}
tr.ev td{background:#eef2ff}
td.num{text-align:right;font-weight:700;font-family:'Arial Narrow',Arial,sans-serif;color:#1a3a8a}
.tf td{background:#1a3a8a!important;color:#fff!important;font-weight:700;padding:8px;border:none;font-size:10.5px}
.tf .num{color:#c7d2fe!important;font-size:12px;text-align:right}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 landscape}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    ${logoSrc?`<img src="${logoSrc}" alt="CTM">`:''}
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório de Chegada/Saída de Máquinas — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div></div>
</div>
<div class="ibox">
  <div class="ii"><label>Período</label><span>${periodoTxt}</span></div>
  <div class="ii"><label>Equipamento filtrado</label><span>${esc(eqNomeFil)}</span></div>
</div>
<div class="stitle">Resumo Geral</div>
<div class="tgrid">
  <div class="tc"><label>🔁 Movimentações</label><span>${pares.length}</span></div>
  <div class="tc"><label>📅 Total de Dias</label><span>${totDias.toFixed(1)}</span></div>
  <div class="tc"><label>⏱ Total Horímetro</label><span>${paresComHorim.length?totHorim.toFixed(1):'—'}</span></div>
</div>
<div class="stitle">🚚 Resumo por Equipamento</div>${tblEq}
<div class="stitle">📋 Detalhe das Movimentações</div>
<table><thead><tr><th>Equipamento</th><th>De</th><th>Até</th><th>Dias</th><th>Diferença Horímetro</th></tr></thead>
<tbody>${linhasDetalhe}</tbody></table>
${linhasAbertas}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
// BUG CORRIGIDO: toISOString() sempre retorna a data em UTC. Para quem está
// no fuso de Brasília (UTC-3), qualquer lançamento feito entre ~21h e 23h59
// local já "virava o dia" em UTC — a data ficava gravada um dia à frente da
// data real, fazendo lançamentos de "ontem" à noite somem dos relatórios
// filtrados por "ontem" (e some do backup filtrado por aquele dia, mesmo
// estando salvo). isoLocal() usa os componentes locais do Date (ano/mês/dia
// do fuso do dispositivo), que é o que o usuário realmente vê no relógio.
function isoLocal(d){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;}
function todayISO(){return isoLocal(new Date())}
function fmtDate(d){return d?d.split('-').reverse().join('/'):'—'}

/* ══ ATUALIZAÇÃO COMPLETA DE TELAS APÓS RESTAURAÇÃO ═══════════
   BUG CORRIGIDO: antes, após importar um backup (manual ou via
   GitHub), apenas alguns módulos eram re-renderizados na tela
   (Equipamentos, Funcionários, Obras, Atividades RDO, Origens e
   Tickets de Transporte). Os módulos de Lançamentos de Equipamento,
   Diárias, Refeições, Viagens de RDO e o Relatório de Transporte
   continuavam mostrando dados antigos/vazios na tela até o usuário
   trocar de aba manualmente — mesmo com os dados já corretamente
   restaurados no localStorage. Isso dava a falsa impressão de que
   a restauração "não funcionava". Esta função garante que TODAS as
   telas sejam atualizadas imediatamente após qualquer restauração. */
function atualizarTudoPosRestauracao(){
  updateDBStatus();
  renderEqList();
  fillLanSel();renderLanList();renderRel();
  renderFuncList();
  fillDiaSel();renderDiaList();fillDiaMaqSel();renderDiaMaqList();renderRelFunc();
  renderObraList();
  renderRdoAtvList();
  popularSelectsObra();
  renderOrigList();
  transpPopularSelects();renderTranspList();renderTranspRel();
  transpSimplesPopularSelects();renderTranspSimplesList();renderTranspSimplesRel();
  carregarRestauranteForm();renderRefLanList();renderRefRelatorio();
  fillRdoSels();fillRdoRelSel();renderRdoLanList();renderRdoRelatorio();
  renderColSelector();
  fillManutSel();renderManutList();
  fillMovSel();renderMovList();
  fillAbastSel();renderAbastList();
}


