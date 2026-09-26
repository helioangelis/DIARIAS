/* ══ RDO – SEÇÕES COLAPSÁVEIS (reduz o tamanho da tela de lançamento) ══ */
function toggleRdoSecao(id,forcar){
  const body=document.getElementById('rdo-sec-'+id);
  const head=document.getElementById('rdo-sec-head-'+id);
  const chev=document.getElementById('rdo-sec-chev-'+id);
  if(!body)return;
  const abrir=forcar!=null?forcar:!body.classList.contains('open');
  body.classList.toggle('open',abrir);
  if(head)head.classList.toggle('open',abrir);
  if(chev)chev.textContent=abrir?'▴':'▾';
}
function abrirTodasRdoSecoes(){
  ['maq','efetivo','atv','desc'].forEach(id=>toggleRdoSecao(id,true));
}
function fecharTodasRdoSecoes(){
  ['maq','efetivo','atv','desc'].forEach(id=>toggleRdoSecao(id,false));
}
function atualizarRdoBadge(id,texto,ativo){
  const b=document.getElementById('rdo-sec-badge-'+id);
  if(!b)return;
  b.textContent=texto;
  b.classList.toggle('on',!!ativo);
}
function atualizarBadgeDescObs(){
  const temObs=!!document.getElementById('rdo-lan-obs')?.value.trim();
  const n=rdoTempDesc.length;
  let txt='nenhuma';
  if(n&&temObs)txt=`${n} item(ns) + obs.`;
  else if(n)txt=`${n} item(ns)`;
  else if(temObs)txt='observação';
  atualizarRdoBadge('desc',txt,n>0||temObs);
}

/* ══ RDO – TEMPO DO DIA ════════════════════════════════════ */
function atualizarTempoBtns(tempo){
  // tempo pode ser objeto {manha,tarde} (novo formato) ou string (legado)
  const manha=(tempo&&typeof tempo==='object')?tempo.manha||'':typeof tempo==='string'?tempo:'';
  const tarde=(tempo&&typeof tempo==='object')?tempo.tarde||'':'';
  const im=document.getElementById('rdo-lan-tempo-manha');
  const it=document.getElementById('rdo-lan-tempo-tarde');
  if(im)im.value=manha;
  if(it)it.value=tarde;
}

/* ══ RDO – DESCRIÇÃO POR ITENS ═════════════════════════════ */
let rdoTempDesc=[];
function addDescItem(){
  const inp=document.getElementById('rdo-lan-desc-input');
  if(!inp)return;
  const txt=inp.value.trim();
  if(!txt){toast('Digite o texto do item!','err');return;}
  rdoTempDesc.push(txt);
  inp.value='';
  renderDescList();
  inp.focus();
}
function removerDescItem(idx){
  rdoTempDesc.splice(idx,1);
  renderDescList();
}
function renderDescList(){
  const el=document.getElementById('rdo-lan-desc-list');
  if(!el)return;
  atualizarBadgeDescObs();
  if(!rdoTempDesc.length){el.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhum item adicionado.</p>';return;}
  el.innerHTML=rdoTempDesc.map((txt,i)=>`
    <div class="eqitem" style="padding:7px 10px;gap:8px">
      <span style="font-size:12px;font-weight:700;color:#15803d;min-width:20px">${i+1}.</span>
      <div style="flex:1;font-size:13px">${esc(txt)}</div>
      <button class="btn btn-er btn-sm" onclick="removerDescItem(${i})">✕</button>
    </div>`).join('');
}

/* ══ RDO – NAVEGAÇÃO ═══════════════════════════════════════ */
function showTabRdo(id,btn){
  _ativarAba('#screen-rdo','tab-',id,'rdo-scroll');
  if(id==='rdoLancamento'){fillRdoSels();renderRdoLanList();}
  if(id==='rdoRelatorio'){fillRdoRelSel();renderRdoRelatorio();}
}

/* ══ RDO – CADASTRO DE ATIVIDADES ═══════════════════════════ */
function cadastrarAtividade(){
  const nome=document.getElementById('rdo-atv-nome').value.trim();
  if(!nome){toast('Informe o nome da atividade!','err');return;}
  const duplicado=DB.rdoAtv.find(a=>a.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Atividade já cadastrada!','err');return;}
  const m3=parseFloat(document.getElementById('rdo-atv-m3').value)||0;
  DB.rdoAtv=[...DB.rdoAtv,{id:uid(),nome,m3:m3||null}];
  document.getElementById('rdo-atv-nome').value='';
  document.getElementById('rdo-atv-m3').value='';
  renderRdoAtvList();
  toast('Atividade cadastrada!');
  autoSyncGitHub();
}
function deletarAtividade(id){
  const atv=DB.rdoAtv.find(a=>a.id===id);
  const qtdLans=DB.rdoLans.filter(l=>(l.atividades||[]).some(a=>a.atvId===id)).length;
  const msg=qtdLans>0
    ?`Remover a atividade "${atv?.nome||''}"?\n\nEla será removida de ${qtdLans} RDO(s) já lançado(s).\n\nEsta ação não pode ser desfeita.`
    :`Remover a atividade "${atv?.nome||''}"?`;
  if(!confirm(msg))return;
  DB.rdoAtv=DB.rdoAtv.filter(a=>a.id!==id);
  DB.rdoLans=DB.rdoLans.map(l=>({...l,atividades:(l.atividades||[]).filter(a=>a.atvId!==id)}));
  renderRdoAtvList();
  toast(qtdLans>0?`Atividade removida e atualizada em ${qtdLans} RDO(s).`:'Atividade removida.');
}
function abrirEditAtividade(id){
  const a=DB.rdoAtv.find(x=>x.id===id);if(!a)return;
  document.getElementById('edt-atv-id').value=a.id;
  document.getElementById('edt-atv-nome').value=a.nome||'';
  document.getElementById('edt-atv-m3').value=a.m3||'';
  abrirModalA11y('modal-atv');
}
function fecharModalAtv(){fecharModalA11y('modal-atv');}
function salvarEdicaoAtividade(){
  const id=document.getElementById('edt-atv-id').value;
  const nome=document.getElementById('edt-atv-nome').value.trim();
  if(!nome){toast('Informe o nome da atividade!','err');return;}
  const duplicado=DB.rdoAtv.find(a=>a.id!==id&&a.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Já existe uma atividade com esse nome!','err');return;}
  const m3=parseFloat(document.getElementById('edt-atv-m3').value)||0;
  const atvAntiga=DB.rdoAtv.find(a=>a.id===id);
  const nomeAntigo=atvAntiga?.nome;
  DB.rdoAtv=DB.rdoAtv.map(a=>a.id===id?{...a,nome,m3:m3||null}:a);
  if(nomeAntigo&&nomeAntigo!==nome){
    DB.rdoLans=DB.rdoLans.map(l=>({...l,atividades:(l.atividades||[]).map(x=>x.atvId===id?{...x,nome}:x)}));
  }
  fecharModalAtv();renderRdoAtvList();fillRdoSels();toast('Atividade atualizada!');
  autoSyncGitHub();
}
function renderRdoAtvList(){
  const atvs=DB.rdoAtv;updateDBStatus();
  const el=document.getElementById('rdo-atv-list');
  if(!atvs.length){el.innerHTML='<div class="empty"><div class="ei">🚛</div><p>Nenhuma atividade cadastrada</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+atvs.map(a=>{
    const qtd=DB.rdoLans.filter(l=>(l.atividades||[]).some(x=>x.atvId===a.id)).length;
    const m3Tag=a.m3?`<span class="tag" style="background:rgba(21,128,61,.12);color:#15803d;border:1px solid rgba(21,128,61,.3)">${a.m3} m³/viagem</span>`:'';
    return`<div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">🚛 ${esc(a.nome)}</div>
        <div class="eqsub" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:3px">${m3Tag}<span>${qtd} RDO(s)</span></div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativa</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditAtividade('${a.id}')">✎</button>
        <button class="btn btn-er btn-sm" onclick="deletarAtividade('${a.id}')">✕</button>
      </div>
    </div>`;
  }).join('')+'</div>';
}


/* ══ RELATÓRIO DE CADASTROS (Equip./Func./Obras/Atividades) ══ */
function printRelatorioCadastro(tipo){
  const LOGO="data:image/png;base64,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";
  const now=new Date().toLocaleString('pt-BR');
  let titulo='', subtitulo='', cols=[], rows=[], totalLabel='';

  if(tipo==='eq'){
    const list=[...DB.eqs].sort((a,b)=>a.mod.localeCompare(b.mod,'pt-BR'));
    titulo='Relatório de Equipamentos Cadastrados';
    subtitulo='Frota CTM';
    cols=['#','Modelo do Equipamento','Empresa','Obra'];
    rows=list.map((e,i)=>{
      const qtdLans=DB.lans.filter(l=>l.eqId===e.id).length;
      return [i+1, e.mod, e.emp||'CTM – Construtora Triângulo Mineiro', e.obra||'—', `${qtdLans} lanç.`];
    });
    totalLabel=`${list.length} equipamento(s) cadastrado(s)`;
  }else if(tipo==='func'){
    const list=[...DB.func].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    const incluirDiaria=document.getElementById('rel-func-diaria')?.checked||false;
    titulo='Relatório de Funcionários Cadastrados';
    subtitulo='Equipe CTM';
    cols=incluirDiaria
      ?['#','Nome','Função','Telefone','CPF','Chave PIX','Diária (R$)']
      :['#','Nome','Função','Telefone','CPF','Chave PIX'];
    rows=list.map((f,i)=>{
      const base=[i+1, f.nome, f.funcao||'—', f.tel||'—', f.cpf||'—', f.pix||'—'];
      if(incluirDiaria)base.push(f.valor?fmtBRL(f.valor):'—');
      return base;
    });
    totalLabel=`${list.length} funcionário(s) cadastrado(s)`;
  }else if(tipo==='obra'){
    const list=[...DB.obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    titulo='Relatório de Obras Cadastradas';
    subtitulo='Obras e Locais CTM';
    cols=['#','Nome da Obra / Local','Equip. Vinculados','Diárias Lançadas','RDOs Lançados'];
    rows=list.map((o,i)=>{
      const neq=DB.eqs.filter(e=>e.obra===o.nome).length;
      const ndi=DB.diarias.filter(d=>d.obra===o.nome).length;
      const nrd=DB.rdoLans.filter(l=>l.obra===o.nome).length;
      return [i+1, o.nome, neq, ndi, nrd];
    });
    totalLabel=`${list.length} obra(s) cadastrada(s)`;
  }else if(tipo==='atv'){
    const list=[...DB.rdoAtv].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    titulo='Relatório de Atividades Cadastradas';
    subtitulo='Atividades do RDO';
    cols=['#','Atividade','RDOs com esta Atividade'];
    rows=list.map((a,i)=>{
      const qtd=DB.rdoLans.filter(l=>(l.atividades||[]).some(x=>x.atvId===a.id)).length;
      return [i+1, a.nome, `${qtd} RDO(s)`];
    });
    totalLabel=`${list.length} atividade(s) cadastrada(s)`;
  }else{
    return;
  }

  if(!rows.length){toast('Nenhum item cadastrado para gerar relatório!','err');return;}

  const thead='<tr>'+cols.map(c=>`<th>${esc(c)}</th>`).join('')+'</tr>';
  const tbody=rows.map((r,i)=>`<tr class="${i%2===0?'ev':''}">`+r.map((v,ci)=>`<td${ci===0?' style="color:#888;font-weight:700"':''}>${esc(String(v))}</td>`).join('')+'</tr>').join('');

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)} – CTM</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.hdr-left{display:flex;align-items:center}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#c41c1c;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10.5px}
th{background:#1a3a8a;color:#fff;padding:7px 9px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
td{padding:6px 9px;border-bottom:1px solid #efefef;vertical-align:middle}
tr.ev td{background:#f9f9ff}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 10mm;size:A4 portrait}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    <img src="${LOGO}" alt="CTM" style="height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0">
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">${esc(titulo)} — ${esc(subtitulo)}</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>${esc(totalLabel)}</div></div>
</div>
<div class="stitle">${esc(subtitulo)}</div>
<table>
  <thead>${thead}</thead>
  <tbody>${tbody}</tbody>
</table>
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

/* ══ RDO – SELECTS ═════════════════════════════════════════ */
function fillRdoSels(){
  const sel=document.getElementById('rdo-lan-atv');
  if(!sel)return;
  const cur=sel.value;
  sel.innerHTML='<option value="">— Selecione a atividade —</option>'+
    DB.rdoAtv.map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
  if(cur)sel.value=cur;
  renderRdoMaqChecklist();
  renderRdoLanList();
  popularMateriaisRdoAtv();
}
function fillRdoRelSel(){
  const sel=document.getElementById('rdorel-obra');
  if(!sel)return;
  const cur=sel.value;
  // Coleta obras únicas dos lançamentos, ordenadas alfabeticamente
  const obras=[...new Set(DB.rdoLans.map(l=>l.obra).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  sel.innerHTML='<option value="">— Selecione a obra —</option>'+
    obras.map(o=>`<option value="${o}"${o===cur?' selected':''}>${esc(o)}</option>`).join('');
}
/* Popula o select de Atividade com TODAS as atividades cadastradas (lançadas ou não na obra) */
function fillRdoRelAtvSel(lansObra){
  const sel=document.getElementById('rdorel-atv');
  if(!sel)return;
  const cur=sel.value;
  const atvsCad=[...DB.rdoAtv].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  sel.innerHTML='<option value="">Todas as atividades</option>'+
    atvsCad.map(a=>`<option value="${a.id}"${a.id===cur?' selected':''}>${esc(a.nome)}</option>`).join('');
  if(cur&&!atvsCad.some(a=>a.id===cur))sel.value='';
}

/* ══ RDO – ESTADO TEMPORÁRIO DO LANÇAMENTO EM EDIÇÃO ═══════ */
let rdoTempAtividades=[];
let rdoTempEfetivo=[];

/* ══ RDO – FILTRO DE MÁQUINAS NO RELATÓRIO ══════════════════ */
let _rdoRelMaqUltimaObra='';
let _rdoRelMaqUltimoIni='';
let _rdoRelMaqUltimoFim='';

function fillRdoRelMaqFiltro(maqKeys){
  const wrap=document.getElementById('rdorel-maq-filtro-wrap');
  const el=document.getElementById('rdorel-maq-filtro-lista');
  if(!wrap||!el)return;
  const showMaq=document.getElementById('rdorel-show-maquinas')?.checked!==false;
  const obra=document.getElementById('rdorel-obra')?.value||'';
  wrap.style.display=(showMaq&&obra)?'':'none';
  if(!showMaq||!obra)return;
  const ini=document.getElementById('rdorel-ini')?.value||'';
  const fim=document.getElementById('rdorel-fim')?.value||'';
  const resetar=(obra!==_rdoRelMaqUltimaObra||ini!==_rdoRelMaqUltimoIni||fim!==_rdoRelMaqUltimoFim);
  _rdoRelMaqUltimaObra=obra;_rdoRelMaqUltimoIni=ini;_rdoRelMaqUltimoFim=fim;
  const currentChecked=resetar?null:new Set([...document.querySelectorAll('.rdorel-maq-filter-chk:checked')].map(c=>c.value));
  if(!maqKeys.length){
    el.innerHTML='<p style="color:var(--mu);font-size:12.5px;padding:4px 0">Nenhuma máquina lançada neste período.</p>';
    return;
  }
  el.innerHTML=maqKeys.map(id=>{
    const eq=DB.eqs.find(e=>e.id===id);
    const nome=eq?esc(eq.mod):'Equipamento removido';
    const isChecked=!currentChecked||currentChecked.has(id);
    return`<label style="display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--br);cursor:pointer">
      <input type="checkbox" class="rdorel-maq-filter-chk" value="${id}" ${isChecked?'checked':''} style="width:18px;height:18px;flex-shrink:0;accent-color:#15803d" onchange="renderRdoRelatorio()">
      <span style="flex:1;min-width:0;font-size:13.5px"><strong>${nome}</strong></span>
    </label>`;
  }).join('');
}
function pegarMaquinasFiltradas(){
  const chks=[...document.querySelectorAll('.rdorel-maq-filter-chk')];
  if(!chks.length)return null;
  return new Set(chks.filter(c=>c.checked).map(c=>c.value));
}
function rdoRelMaqSelecionarTodas(){
  document.querySelectorAll('.rdorel-maq-filter-chk').forEach(c=>c.checked=true);
  renderRdoRelatorio();
}
function rdoRelMaqDesmarcarTodas(){
  document.querySelectorAll('.rdorel-maq-filter-chk').forEach(c=>c.checked=false);
  renderRdoRelatorio();
}

function renderRdoMaqChecklist(){
  const el=document.getElementById('rdo-lan-maq-list');
  if(!el)return;
  const eqs=DB.eqs;
  if(!eqs.length){el.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhum equipamento cadastrado ainda.</p>';atualizarRdoBadge('maq','nenhuma',false);return;}
  el.innerHTML=eqs.map(e=>`
    <label style="display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--br);cursor:pointer">
      <input type="checkbox" class="rdo-maq-chk" value="${e.id}" style="width:18px;height:18px;flex-shrink:0;accent-color:#15803d" onchange="atualizarBadgeMaq()">
      <span style="flex:1;min-width:0;font-size:13.5px">
        <strong>${esc(e.mod)}</strong>${e.obra?` <span style="color:var(--mu);font-size:11.5px">— ${esc(e.obra)}</span>`:''}
      </span>
    </label>`).join('');
  atualizarBadgeMaq();
}
function atualizarBadgeMaq(){
  const n=pegarMaquinasMarcadas().length;
  atualizarRdoBadge('maq',n?`${n} selecionada(s)`:'nenhuma',n>0);
}
function marcarMaquinasChecklist(ids){
  document.querySelectorAll('.rdo-maq-chk').forEach(chk=>{chk.checked=ids.includes(chk.value);});
}
function pegarMaquinasMarcadas(){
  return[...document.querySelectorAll('.rdo-maq-chk:checked')].map(chk=>chk.value);
}

/* ══ RDO – ATIVIDADES DO DIA (lista temporária) ═════════════ */
function addAtividadeRdo(){
  const atvId=document.getElementById('rdo-lan-atv').value;
  const qtd=parseInt(document.getElementById('rdo-lan-qtd').value)||0;
  const material=document.getElementById('rdo-lan-atv-material').value.trim();
  if(!atvId){toast('Selecione a atividade!','err');return;}
  if(qtd<1){toast('Informe a quantidade de viagens!','err');return;}
  const atv=DB.rdoAtv.find(a=>a.id===atvId)||{nome:'—'};
  const existente=rdoTempAtividades.find(a=>a.atvId===atvId&&(a.material||'')===material);
  if(existente){existente.qtd+=qtd;}
  else{rdoTempAtividades.push({atvId,nomeAtv:atv.nome,qtd,material});}
  document.getElementById('rdo-lan-qtd').value='';
  document.getElementById('rdo-lan-atv-material').value='';
  renderRdoAtividadesTemp();
}
function removerAtividadeTemp(idx){
  rdoTempAtividades.splice(idx,1);
  renderRdoAtividadesTemp();
}
function popularMateriaisRdoAtv(){
  const dl=document.getElementById('rdo-atv-material-opts');
  if(!dl)return;
  const materiais=new Set();
  DB.rdoLans.forEach(l=>(l.atividades||[]).forEach(a=>{if(a.material)materiais.add(a.material);}));
  dl.innerHTML=[...materiais].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(m=>`<option value="${esc(m)}">`).join('');
}
function renderRdoAtividadesTemp(){
  const el=document.getElementById('rdo-lan-atv-list');
  if(!el)return;
  atualizarRdoBadge('atv',rdoTempAtividades.length?`${rdoTempAtividades.length} adicionada(s)`:'nenhuma',rdoTempAtividades.length>0);
  if(!rdoTempAtividades.length){el.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhuma atividade adicionada ainda.</p>';return;}
  el.innerHTML=rdoTempAtividades.map((a,idx)=>{
    const atvDef=DB.rdoAtv.find(x=>x.id===a.atvId);
    const m3unit=atvDef?.m3||0;
    const m3total=m3unit?` · <span style="color:#0f766e;font-weight:700">${(a.qtd*m3unit).toFixed(1)} m³</span>`:'';
    return`<div class="eqitem" style="padding:8px 10px">
      <div style="flex:1;min-width:0;font-size:13px"><strong>${esc(a.nomeAtv)}</strong>${a.material?` <span style="color:var(--mu)">(${esc(a.material)})</span>`:''} — <span style="color:#15803d;font-weight:700">${a.qtd} viagem(ns)</span>${m3total}</div>
      <button class="btn btn-er btn-sm" onclick="removerAtividadeTemp(${idx})">✕</button>
    </div>`;}).join('');
}

/* ══ RDO – EFETIVO DO DIA (lista temporária) ════════════════ */
function addEfetivoRdo(){
  const funcao=document.getElementById('rdo-lan-funcao').value.trim();
  const qtd=parseInt(document.getElementById('rdo-lan-qtdfunc').value)||0;
  if(!funcao){toast('Informe a função!','err');return;}
  if(qtd<1){toast('Informe a quantidade!','err');return;}
  const existente=rdoTempEfetivo.find(e=>e.funcao.toLowerCase()===funcao.toLowerCase());
  if(existente){existente.qtd+=qtd;}
  else{rdoTempEfetivo.push({funcao,qtd});}
  document.getElementById('rdo-lan-funcao').value='';
  document.getElementById('rdo-lan-qtdfunc').value='';
  renderRdoEfetivoTemp();
}
function removerEfetivoTemp(funcao){
  rdoTempEfetivo=rdoTempEfetivo.filter(e=>e.funcao!==funcao);
  renderRdoEfetivoTemp();
}
function renderRdoEfetivoTemp(){
  const el=document.getElementById('rdo-lan-efetivo-list');
  if(!el)return;
  const totalBadge=rdoTempEfetivo.reduce((s,e)=>s+e.qtd,0);
  atualizarRdoBadge('efetivo',rdoTempEfetivo.length?`${totalBadge} pessoa(s)`:'nenhum',rdoTempEfetivo.length>0);
  if(!rdoTempEfetivo.length){el.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhum efetivo adicionado ainda.</p>';return;}
  const total=rdoTempEfetivo.reduce((s,e)=>s+e.qtd,0);
  el.innerHTML=rdoTempEfetivo.map(e=>`
    <div class="eqitem" style="padding:8px 10px">
      <div style="flex:1;min-width:0;font-size:13px"><strong>${esc(e.funcao)}</strong> — <span style="color:#15803d;font-weight:700">${e.qtd}</span></div>
      <button class="btn btn-er btn-sm" onclick="removerEfetivoTemp('${e.funcao.replace(/'/g,"\\'")}')">✕</button>
    </div>`).join('')+`<div style="text-align:right;font-size:12.5px;color:var(--mu);margin-top:6px">Total do dia: <strong style="color:var(--tx)">${total}</strong></div>`;
}

/* ══ RDO – LANÇAMENTO DIÁRIO (atividades + efetivo + máquinas) ══ */
function salvarRdoLan(){
  const obraRaw=document.getElementById('rdo-lan-obra').value;
  const obra=(obraRaw&&obraRaw!=='undefined')?obraRaw.trim():'';
  const dt=document.getElementById('rdo-lan-dt').value;
  if(!obra){toast('Informe a obra / local!','err');return;}
  if(!dt){toast('Informe a data!','err');return;}
  if(!rdoTempAtividades.length&&!rdoTempEfetivo.length){toast('Adicione ao menos uma atividade ou efetivo!','err');return;}
  const maquinas=pegarMaquinasMarcadas();
  const obs=document.getElementById('rdo-lan-obs').value.trim();
  const desc=[...rdoTempDesc];
  const tempo={
    manha:document.getElementById('rdo-lan-tempo-manha')?.value||'',
    tarde:document.getElementById('rdo-lan-tempo-tarde')?.value||''
  };
  const editId=document.getElementById('rdo-lan-edit-id').value;

  const registro={
    obra,dt,tempo,
    atividades:[...rdoTempAtividades],
    efetivo:[...rdoTempEfetivo],
    maquinas,
    desc,
    obs,
    ts:new Date().toISOString()
  };

  if(editId){
    DB.rdoLans=DB.rdoLans.map(l=>l.id===editId?{...l,...registro,id:editId}:l);
    toast('RDO atualizado!');
  }else{
    DB.rdoLans=[{id:uid(),...registro},...DB.rdoLans];
    toast('RDO do dia salvo!');
  }
  limparRdoLan();
  renderRdoLanList();
  autoSyncGitHub();
}
function limparRdoLan(){
  document.getElementById('rdo-lan-edit-id').value='';
  document.getElementById('rdo-lan-obra').value='';
  document.getElementById('rdo-lan-dt').value=todayISO();
  document.getElementById('rdo-lan-atv').value='';
  document.getElementById('rdo-lan-qtd').value='';
  document.getElementById('rdo-lan-funcao').value='';
  document.getElementById('rdo-lan-qtdfunc').value='';
  document.getElementById('rdo-lan-obs').value='';
  document.getElementById('rdo-lan-desc-input').value='';
  rdoTempDesc=[];
  renderDescList();
  atualizarTempoBtns({manha:'',tarde:''});
  rdoTempAtividades=[];
  rdoTempEfetivo=[];
  renderRdoAtividadesTemp();
  renderRdoEfetivoTemp();
  renderRdoMaqChecklist();
  fecharTodasRdoSecoes();
  const btn=document.getElementById('rdo-lan-save-btn');
  if(btn)btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>Salvar RDO do Dia';
}
function editarRdoLan(id){
  const l=DB.rdoLans.find(x=>x.id===id);if(!l)return;
  document.getElementById('rdo-lan-edit-id').value=l.id;
  setObraSelectValue('rdo-lan-obra',l.obra||'');
  document.getElementById('rdo-lan-dt').value=l.dt||'';
  document.getElementById('rdo-lan-obs').value=l.obs||'';
  // desc: suporte a string legada e novo formato array
  rdoTempDesc=Array.isArray(l.desc)?[...l.desc]:(l.desc?[l.desc]:[]);
  renderDescList();
  // tempo: suporte a string legada e novo formato objeto
  const tempoCarregar=(l.tempo&&typeof l.tempo==='object')?l.tempo:{manha:typeof l.tempo==='string'?l.tempo:'',tarde:''};
  atualizarTempoBtns(tempoCarregar);
  rdoTempAtividades=[...(l.atividades||[])];
  rdoTempEfetivo=[...(l.efetivo||[])];
  renderRdoAtividadesTemp();
  renderRdoEfetivoTemp();
  renderRdoMaqChecklist();
  marcarMaquinasChecklist(l.maquinas||[]);
  atualizarBadgeMaq();
  abrirTodasRdoSecoes();
  const btn=document.getElementById('rdo-lan-save-btn');
  if(btn)btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>Salvar Alterações';
  document.getElementById('rdo-scroll').scrollTop=0;
  toast('Editando RDO — altere os campos e salve.');
}
function deletarRdoLan(id){
  if(!confirm('Remover este RDO do dia?'))return;
  DB.rdoLans=DB.rdoLans.filter(l=>l.id!==id);
  renderRdoLanList();
  toast('RDO removido.');
}
function renderRdoLanList(){
  const el=document.getElementById('rdo-lan-list');
  const tit=document.getElementById('rdo-lan-list-titulo');
  if(!el)return;
  let lans=[...DB.rdoLans];
  lans.sort((a,b)=>b.dt.localeCompare(a.dt)||(b.ts||'').localeCompare(a.ts||''));
  if(tit)tit.textContent=`📋 RDOs Lançados (${lans.length})`;
  if(!lans.length){el.innerHTML='<div class="empty"><div class="ei">📋</div><p>Nenhum lançamento ainda</p></div>';return;}
  el.innerHTML=lans.map(l=>{
    const totViagens=(l.atividades||[]).reduce((s,a)=>s+a.qtd,0);
    const totM3=(l.atividades||[]).reduce((s,a)=>{const def=DB.rdoAtv.find(x=>x.id===a.atvId);return s+(def?.m3||0)*a.qtd;},0);
    const totEfetivo=(l.efetivo||[]).reduce((s,e)=>s+e.qtd,0);
    const nMaq=(l.maquinas||[]).length;
    const atvTxt=(l.atividades||[]).map(a=>`${esc(a.nomeAtv)}${a.material?` (${esc(a.material)})`:''} (${a.qtd})`).join(', ')||'—';
    const efeTxt=(l.efetivo||[]).map(e=>`${esc(e.funcao)} (${e.qtd})`).join(', ')||'—';
    const maqNomes=(l.maquinas||[]).map(id=>{const eq=DB.eqs.find(e=>e.id===id);return eq?esc(eq.mod):null;}).filter(Boolean).join(', ')||'—';
    return`
    <div class="eqitem" style="flex-direction:column;gap:6px;align-items:stretch">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <div style="flex:1;min-width:0">
          <div class="eqname">📅 ${fmtDate(l.dt)} · 🏗 ${esc(l.obra||'—')}${(()=>{const tm=l.tempo&&typeof l.tempo==='object'?l.tempo:{manha:typeof l.tempo==='string'?l.tempo:'',tarde:''};const TL={'sol':'☀️','parcial':'⛅','nublado':'☁️','chuva':'🌧️','tempestade':'⛈️'};const m=TL[tm.manha]||'';const t=TL[tm.tarde]||'';return(m||t)?` · <span style="font-weight:600">${m?'☀'+m+' Manhã':''}${m&&t?' / ':''}${t?t+' Tarde':''}</span>`:''})()}</div>
          <div class="eqsub">🚛 Atividades: ${atvTxt} ${totViagens?`· <strong style="color:#15803d">${totViagens} viagem(ns)</strong>`:''} ${totM3?`· <strong style="color:#0f766e">${totM3.toFixed(1)} m³</strong>`:''}</div>
          <div class="eqsub">👷 Efetivo: ${efeTxt} ${totEfetivo?`· <strong style="color:#15803d">${totEfetivo} no total</strong>`:''}</div>
          <div class="eqsub">🔧 Máquinas (${nMaq}): ${maqNomes}</div>
          ${(()=>{const arr=Array.isArray(l.desc)?l.desc:(l.desc?[l.desc]:[]);return arr.length?'<div class="eqsub" style="color:#1a3a8a;font-weight:600">📝 '+arr.map((t,i)=>`${i+1}. ${esc(t)}`).join(' · ')+'</div>':''})()}
          ${l.obs?`<div class="eqsub" style="color:var(--mu)">💬 ${esc(l.obs)}</div>`:''}
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
          <button class="btn btn-edit btn-sm" onclick="editarRdoLan('${l.id}')">✎ Editar</button>
          <button class="btn btn-er btn-sm" onclick="deletarRdoLan('${l.id}')">✕</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

/* Liga/desliga uma seção do relatório de RDO (Atividades, Efetivo ou Máquinas) */
function toggleRdoRelOpt(key){
  const cb=document.getElementById('rdorel-show-'+key),lbl=document.getElementById('lbl-rdorel-show-'+key);
  if(!cb)return;
  cb.checked=!cb.checked;
  if(lbl)lbl.className='col-chk'+(cb.checked?' on':'');
  if(key==='maquinas'){
    const wrap=document.getElementById('rdorel-maq-filtro-wrap');
    if(wrap){const obra=document.getElementById('rdorel-obra')?.value||'';wrap.style.display=(cb.checked&&obra)?'':'none';}
  }
  renderRdoRelatorio();
}

/* Checkboxes de seções opcionais no Relatório Simples de Transporte
   (resumos por material/atividade/caminhão e detalhe dos lançamentos). */
function toggleTranspSimplesRelOpt(key){
  const cb=document.getElementById('transprels-show-'+key),lbl=document.getElementById('lbl-transprels-show-'+key);
  if(!cb)return;
  cb.checked=!cb.checked;
  if(lbl)lbl.className='col-chk'+(cb.checked?' on':'');
}

/* ══ RDO – RELATÓRIO ═══════════════════════════════════════ */
/* Agrupa lançamentos de RDO por data — se houver mais de um lançamento
   no mesmo dia, mescla tudo em um só bloco (sem repetir a data). */
function agruparRdoPorDia(lans,atvFiltro){
  const porDia={};
  const ordem=[];
  lans.forEach(l=>{
    if(!porDia[l.dt]){porDia[l.dt]={dt:l.dt,tempo:l.tempo||null,atividades:[],efetivo:[],maquinas:new Set(),desc:[],obsArr:[]};ordem.push(l.dt);}
    const d=porDia[l.dt];
    if(!d.tempo&&l.tempo)d.tempo=l.tempo;
    (l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).forEach(a=>{
      const ex=d.atividades.find(x=>x.atvId===a.atvId&&(x.material||'')===(a.material||''));
      if(ex)ex.qtd+=a.qtd;
      else d.atividades.push({...a});
    });
    (l.efetivo||[]).forEach(e=>{
      const ex=d.efetivo.find(x=>x.funcao===e.funcao);
      if(ex)ex.qtd+=e.qtd;
      else d.efetivo.push({...e});
    });
    (l.maquinas||[]).forEach(id=>d.maquinas.add(id));
    const descArr=Array.isArray(l.desc)?l.desc:(l.desc?[l.desc]:[]);
    d.desc.push(...descArr);
    if(l.obs)d.obsArr.push(l.obs);
  });
  return ordem.sort().map(dt=>{
    const d=porDia[dt];
    return{dt,tempo:d.tempo,atividades:d.atividades,efetivo:d.efetivo,maquinas:[...d.maquinas],desc:d.desc,obs:d.obsArr.join(' | ')};
  });
}

function renderRdoRelatorio(){
  const obra=document.getElementById('rdorel-obra')?.value||'';
  const ini=document.getElementById('rdorel-ini')?.value||'';
  const fim=document.getElementById('rdorel-fim')?.value||'';
  const wrap=document.getElementById('rdorel-totais-wrap');
  const empty=document.getElementById('rdorel-empty');
  if(!obra){
    if(wrap)wrap.style.display='none';
    if(empty){empty.style.display='flex';}
    return;
  }
  // Lançamentos da obra (sem período) — usados para popular o filtro de atividade
  const lansObra=DB.rdoLans.filter(l=>l.obra===obra);
  fillRdoRelAtvSel(lansObra);
  const atvFiltro=document.getElementById('rdorel-atv')?.value||'';

  // Filtra lançamentos pela obra, período e (se houver) atividade selecionada
  let lans=lansObra;
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(atvFiltro)lans=lans.filter(l=>(l.atividades||[]).some(a=>a.atvId===atvFiltro));
  lans.sort((a,b)=>a.dt.localeCompare(b.dt));
  const totalGeral=lans.reduce((s,l)=>s+(l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).reduce((s2,a)=>s2+a.qtd,0),0);
  if(wrap)wrap.style.display='block';
  if(empty)empty.style.display='none';
  document.getElementById('rdorel-nome-obra').textContent=obra;
  const rowAtv=document.getElementById('rdorel-row-atv');
  if(atvFiltro){
    const nomeAtv=lansObra.flatMap(l=>l.atividades||[]).find(a=>a.atvId===atvFiltro)?.nomeAtv||'';
    document.getElementById('rdorel-nome-atv').textContent=nomeAtv;
    if(rowAtv)rowAtv.style.display='flex';
  }else if(rowAtv)rowAtv.style.display='none';
  let periodoTxt='Todos os períodos';
  if(ini&&fim)periodoTxt=`${fmtDate(ini)} até ${fmtDate(fim)}`;
  else if(ini)periodoTxt=`A partir de ${fmtDate(ini)}`;
  else if(fim)periodoTxt=`Até ${fmtDate(fim)}`;
  document.getElementById('rdorel-periodo').textContent=periodoTxt;
  document.getElementById('rdorel-total-viagens').textContent=totalGeral;
  const totalM3Geral=lans.reduce((s,l)=>s+(l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).reduce((s2,a)=>{const def=DB.rdoAtv.find(x=>x.id===a.atvId);return s2+(def?.m3||0)*a.qtd;},0),0);
  const rowM3=document.getElementById('rdorel-row-m3');
  const spanM3=document.getElementById('rdorel-total-m3');
  if(rowM3){rowM3.style.display=totalM3Geral>0?'flex':'none';}
  if(spanM3)spanM3.textContent=totalM3Geral.toFixed(1)+' m³';

  // O que exibir no relatório (controlado pelas opções marcadas pelo usuário)
  const showAtv=document.getElementById('rdorel-show-atv')?.checked!==false;
  const showEfe=document.getElementById('rdorel-show-efetivo')?.checked!==false;
  const showMaq=document.getElementById('rdorel-show-maquinas')?.checked!==false;
  const showClima=document.getElementById('rdorel-show-clima')?.checked!==false;
  const cardAtvResumo=document.getElementById('rdorel-card-atv-resumo');if(cardAtvResumo)cardAtvResumo.style.display=showAtv?'':'none';
  const cardEfe=document.getElementById('rdorel-card-efetivo');if(cardEfe)cardEfe.style.display=showEfe?'':'none';
  const cardMaq=document.getElementById('rdorel-card-maquinas');if(cardMaq)cardMaq.style.display=showMaq?'':'none';

  const TL_={'sol':'☀️','parcial':'⛅','nublado':'☁️','chuva':'🌧️','tempestade':'⛈️'};
  function _tempoStr(tempo){
    const tm=tempo&&typeof tempo==='object'?tempo:{manha:typeof tempo==='string'?tempo:'',tarde:''};
    const m=TL_[tm.manha]||'';const t=TL_[tm.tarde]||'';
    const parts=[];if(m)parts.push(m+' Manhã');if(t)parts.push(t+' Tarde/Noite');
    return parts.join(' · ');
  }

  // Agrupa por atividade + material (apenas totais do período — o detalhe
  // dia a dia fica centralizado na seção "Por Dia" logo abaixo, sem repetir datas)
  const porAtv={};
  lans.forEach(l=>{
    (l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).forEach(a=>{
      const atvDef=DB.rdoAtv.find(x=>x.id===a.atvId);
      const m3unit=atvDef?.m3||0;
      const key=a.atvId+'|'+(a.material||'');
      if(!porAtv[key])porAtv[key]={nome:a.nomeAtv,material:a.material||'',m3unit,total:0,totalM3:0};
      porAtv[key].total+=a.qtd;
      porAtv[key].totalM3+=m3unit*a.qtd;
    });
  });
  const atvKeys=Object.keys(porAtv).sort((a,b)=>porAtv[a].nome.localeCompare(porAtv[b].nome,'pt-BR')||porAtv[a].material.localeCompare(porAtv[b].material,'pt-BR'));
  const elAtvResumo=document.getElementById('rdorel-atv-resumo');
  if(elAtvResumo){
    if(!atvKeys.length){
      elAtvResumo.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhuma atividade no período.</p>';
    }else{
      const temM3Geral=atvKeys.some(k=>porAtv[k].m3unit>0);
      const linhas=atvKeys.map((k,i)=>{
        const atv=porAtv[k];const temM3=atv.m3unit>0;
        return`<tr style="${i%2===0?'background:rgba(0,0,0,.02)':''}">
          <td style="padding:7px 10px;font-size:12.5px">${esc(atv.nome)}${atv.material?` <span style="color:var(--mu)">(${esc(atv.material)})</span>`:''}</td>
          <td style="padding:7px 10px;text-align:right;font-weight:700;color:#15803d;font-size:12.5px">${atv.total}</td>
          ${temM3Geral?`<td style="padding:7px 10px;text-align:right;font-weight:700;color:#0f766e;font-size:12.5px">${temM3?atv.totalM3.toFixed(1)+' m³':'—'}</td>`:''}
        </tr>`;
      }).join('');
      const totGeralViagens=atvKeys.reduce((s,k)=>s+porAtv[k].total,0);
      const totGeralM3=atvKeys.reduce((s,k)=>s+porAtv[k].totalM3,0);
      elAtvResumo.innerHTML=`<table style="width:100%;border-collapse:collapse">
        <thead><tr>
          <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px">Atividade</th>
          <th style="text-align:right;font-size:10.5px;color:var(--mu);padding:4px 10px">Viagens</th>
          ${temM3Geral?'<th style="text-align:right;font-size:10.5px;color:#0f766e;padding:4px 10px">M³</th>':''}
        </tr></thead>
        <tbody>${linhas}</tbody>
        <tfoot><tr style="border-top:2px solid #15803d">
          <td style="padding:8px 10px;font-weight:800;font-size:12px">TOTAL</td>
          <td style="padding:8px 10px;text-align:right;font-weight:900;color:#15803d;font-size:14px">${totGeralViagens}</td>
          ${temM3Geral?`<td style="padding:8px 10px;text-align:right;font-weight:900;color:#0f766e;font-size:14px">${totGeralM3.toFixed(1)} m³</td>`:''}
        </tr></tfoot>
      </table>`;
    }
  }

  // Agrupa efetivo por função (total do período)
  const porFuncao={};
  lans.forEach(l=>{
    (l.efetivo||[]).forEach(e=>{
      if(!porFuncao[e.funcao])porFuncao[e.funcao]=0;
      porFuncao[e.funcao]+=e.qtd;
    });
  });
  const funcKeys=Object.keys(porFuncao).sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const elEfe=document.getElementById('rdorel-efetivo');
  if(elEfe){
    elEfe.innerHTML=funcKeys.length?funcKeys.map(f=>`
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--br);font-size:13px">
        <span>${esc(f)}</span><strong style="color:#15803d">${porFuncao[f]}</strong>
      </div>`).join('')+`<div style="text-align:right;margin-top:6px;font-size:12.5px;color:var(--mu)">Total geral: <strong style="color:var(--tx)">${funcKeys.reduce((s,f)=>s+porFuncao[f],0)}</strong></div>`
      :'<p style="color:var(--mu);font-size:12.5px">Nenhum efetivo lançado no período.</p>';
  }

  // Lista de máquinas que estiveram presentes no período (total, sem detalhe de dias)
  const maqSet=new Set();
  lans.forEach(l=>(l.maquinas||[]).forEach(id=>maqSet.add(id)));
  const maqKeys=[...maqSet];
  fillRdoRelMaqFiltro(maqKeys);
  const maqFiltro=pegarMaquinasFiltradas();
  const maqExibir=maqFiltro?maqKeys.filter(id=>maqFiltro.has(id)):maqKeys;
  const elMaq=document.getElementById('rdorel-maquinas');
  if(elMaq){
    elMaq.innerHTML=maqExibir.length?maqExibir.map(id=>{
      const eq=DB.eqs.find(e=>e.id===id);
      return`<div style="padding:6px 0;border-bottom:1px solid var(--br);font-size:13px">
        ${eq?esc(eq.mod):'Equipamento removido'}
      </div>`;
    }).join('')
    :(maqKeys.length?'<p style="color:var(--mu);font-size:12.5px">Nenhuma máquina selecionada no filtro acima.</p>':'<p style="color:var(--mu);font-size:12.5px">Nenhuma máquina lançada no período.</p>');
  }

  // ══ POR DIA — tudo de um único dia centralizado em um só bloco;
  // se houver mais de um lançamento no mesmo dia, mescla tudo e
  // mostra a data apenas uma vez ══
  const elPorDia=document.getElementById('rdorel-por-dia');
  if(elPorDia){
    const diasAgrupados=agruparRdoPorDia(lans,atvFiltro);
    if(!diasAgrupados.length){
      elPorDia.innerHTML='<p style="color:var(--mu);font-size:12.5px">Nenhum RDO lançado no período.</p>';
    }else{
      elPorDia.innerHTML=diasAgrupados.map(l=>{
        const tempoTxt=_tempoStr(l.tempo);
        const atvsDia=l.atividades;
        const descArr=l.desc;
        const maqNomes=l.maquinas.map(id=>DB.eqs.find(e=>e.id===id)?.mod).filter(Boolean);
        return`<div class="card" style="margin-bottom:10px">
          <div class="ct" style="display:flex;align-items:center;gap:8px">
            📅 ${fmtDate(l.dt)}
            ${showClima&&tempoTxt?`<span style="margin-left:auto;font-family:'Barlow',sans-serif;font-size:11.5px;font-weight:700;color:#15803d;letter-spacing:0;text-transform:none">${tempoTxt}</span>`:''}
          </div>
          ${showAtv&&atvsDia.length?`<div style="margin-bottom:8px">
            ${atvsDia.map(a=>{const def=DB.rdoAtv.find(x=>x.id===a.atvId);const m3=def?.m3?(a.qtd*def.m3).toFixed(1)+' m³':'';
              return`<div style="font-size:13px;padding:3px 0"><strong>🚛 ${esc(a.nomeAtv)}</strong>${a.material?` <span style="color:var(--mu)">(${esc(a.material)})</span>`:''} — <span style="color:#15803d;font-weight:700">${a.qtd} viagem(ns)</span>${m3?` · <span style="color:#0f766e;font-weight:700">${m3}</span>`:''}</div>`;
            }).join('')}
          </div>`:''}
          ${showEfe&&l.efetivo.length?`<div style="margin-bottom:8px;font-size:13px">👷 <strong>Efetivo:</strong> ${l.efetivo.map(e=>`${esc(e.funcao)} (${e.qtd})`).join(', ')}</div>`:''}
          ${showMaq&&maqNomes.length?`<div style="margin-bottom:8px;font-size:13px">🔧 <strong>Máquinas:</strong> ${maqNomes.map(esc).join(', ')}</div>`:''}
          ${descArr.length?`<div style="margin-bottom:6px">${descArr.map((t,i)=>`<div style="font-size:13px;color:var(--tx);line-height:1.6"><strong style="color:#15803d">📝 ${i+1}.</strong> ${esc(t)}</div>`).join('')}</div>`:''}
          ${l.obs?`<div style="font-size:12.5px;color:var(--mu)">💬 ${esc(l.obs)}</div>`:''}
        </div>`;
      }).join('');
    }
  }
}
function limparRdoFiltro(){
  const o=document.getElementById('rdorel-obra');if(o)o.value='';
  const a=document.getElementById('rdorel-atv');if(a)a.value='';
  const i=document.getElementById('rdorel-ini');if(i)i.value='';
  const f=document.getElementById('rdorel-fim');if(f)f.value='';
  ['atv','efetivo','maquinas'].forEach(key=>{
    const cb=document.getElementById('rdorel-show-'+key),lbl=document.getElementById('lbl-rdorel-show-'+key);
    if(cb)cb.checked=true;
    if(lbl)lbl.className='col-chk on';
  });
  _rdoRelMaqUltimaObra='';_rdoRelMaqUltimoIni='';_rdoRelMaqUltimoFim='';
  const wrapFiltro=document.getElementById('rdorel-maq-filtro-wrap');if(wrapFiltro)wrapFiltro.style.display='none';
  renderRdoRelatorio();
}

/* ══ RDO – IMPRIMIR RELATÓRIO PDF ═══════════════════════════ */
function printRelatorioRdo(){
  const obra=document.getElementById('rdorel-obra')?.value||'';
  const atvFiltro=document.getElementById('rdorel-atv')?.value||'';
  const ini=document.getElementById('rdorel-ini')?.value||'';
  const fim=document.getElementById('rdorel-fim')?.value||'';
  const showAtv=document.getElementById('rdorel-show-atv')?.checked!==false;
  const showEfe=document.getElementById('rdorel-show-efetivo')?.checked!==false;
  const showMaq=document.getElementById('rdorel-show-maquinas')?.checked!==false;
  const showClimaPdf=document.getElementById('rdorel-show-clima')?.checked!==false;
  if(!obra){toast('Selecione uma obra primeiro!','err');return;}
  let lans=DB.rdoLans.filter(l=>l.obra===obra);
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(atvFiltro)lans=lans.filter(l=>(l.atividades||[]).some(a=>a.atvId===atvFiltro));
  if(!lans.length){toast('Nenhum RDO encontrado para imprimir!','err');return;}
  lans.sort((a,b)=>a.dt.localeCompare(b.dt));
  const nomeAtvFiltro=atvFiltro?(lans.flatMap(l=>l.atividades||[]).find(a=>a.atvId===atvFiltro)?.nomeAtv||''):'';

  const totalGeral=lans.reduce((s,l)=>s+(l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).reduce((s2,a)=>s2+a.qtd,0),0);
  let periodoTxt='Todos os períodos';
  if(ini&&fim)periodoTxt=`${fmtDate(ini)} a ${fmtDate(fim)}`;
  else if(ini)periodoTxt=`A partir de ${fmtDate(ini)}`;
  else if(fim)periodoTxt=`Até ${fmtDate(fim)}`;
  const now=new Date().toLocaleString('pt-BR');

  // Agrupa por atividade + material (totais do período — o detalhe dia a dia vai na seção "Por Dia")
  const porAtv={};
  lans.forEach(l=>{
    (l.atividades||[]).filter(a=>!atvFiltro||a.atvId===atvFiltro).forEach(a=>{
      const atvDef=DB.rdoAtv.find(x=>x.id===a.atvId);
      const m3unit=atvDef?.m3||0;
      const key=a.atvId+'|'+(a.material||'');
      if(!porAtv[key])porAtv[key]={nome:a.nomeAtv,material:a.material||'',m3unit,total:0,totalM3:0};
      porAtv[key].total+=a.qtd;
      porAtv[key].totalM3+=m3unit*a.qtd;
    });
  });
  const atvKeys=Object.keys(porAtv).sort((a,b)=>porAtv[a].nome.localeCompare(porAtv[b].nome,'pt-BR')||porAtv[a].material.localeCompare(porAtv[b].material,'pt-BR'));
  const totalGeralM3=atvKeys.reduce((s,k)=>s+porAtv[k].totalM3,0);
  const temM3Geral=atvKeys.some(k=>porAtv[k].m3unit>0);
  const linhasAtvResumo=atvKeys.map((k,i)=>{
    const atv=porAtv[k];const temM3=atv.m3unit>0;
    return`<tr class="${i%2===0?'ev':''}">
      <td>${esc(atv.nome)}${atv.material?` <span style="color:#888">(${esc(atv.material)})</span>`:''}</td>
      <td class="tot">${atv.total}</td>
      ${temM3Geral?`<td class="m3c">${temM3?atv.totalM3.toFixed(1)+' m³':'—'}</td>`:''}
    </tr>`;
  }).join('');
  const resumoAtvHTML=atvKeys.length?`<table>
    <thead><tr><th>Atividade</th><th>Viagens</th>${temM3Geral?'<th style="color:#bdf5cf">M³</th>':''}</tr></thead>
    <tbody>${linhasAtvResumo}</tbody>
    <tfoot><tr class="tf"><td><strong>TOTAL GERAL</strong></td><td class="tot">${totalGeral}</td>${temM3Geral?`<td class="m3c" style="color:#bdf5cf!important;font-size:13px!important">${totalGeralM3.toFixed(1)} m³</td>`:''}</tr></tfoot>
  </table>`:'<p style="color:#888;font-size:10.5px;margin-bottom:14px">Nenhuma atividade lançada no período.</p>';

  // Efetivo por função
  const porFuncao={};
  lans.forEach(l=>(l.efetivo||[]).forEach(e=>{porFuncao[e.funcao]=(porFuncao[e.funcao]||0)+e.qtd;}));
  const funcKeys=Object.keys(porFuncao).sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const totalEfetivo=funcKeys.reduce((s,f)=>s+porFuncao[f],0);
  const linhasEfe=funcKeys.map((f,i)=>`<tr class="${i%2===0?'ev':''}"><td>${esc(f)}</td><td class="tot">${porFuncao[f]}</td></tr>`).join('');

  // Máquinas (lista simples, respeitando filtro de seleção do relatório)
  const maqSetImp=new Set();
  lans.forEach(l=>(l.maquinas||[]).forEach(id=>maqSetImp.add(id)));
  const maqFiltroImp=pegarMaquinasFiltradas();
  const maqKeys=maqFiltroImp?[...maqSetImp].filter(id=>maqFiltroImp.has(id)):[...maqSetImp];
  const linhasMaq=maqKeys.map((id,i)=>{
    const eq=DB.eqs.find(e=>e.id===id);
    return`<tr class="${i%2===0?'ev':''}"><td>${eq?esc(eq.mod):'Equipamento removido'}</td></tr>`;
  }).join('');

  const logoEl=document.querySelector('#app-header img');
  const logoSrc=logoEl?logoEl.src:'';

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório RDO – ${esc(obra)}${nomeAtvFiltro?' – '+esc(nomeAtvFiltro):''}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:11px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.hdr-left{display:flex;align-items:center}
.hdr-left img{height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#f5f7ff;border:1px solid #d0d8f0;border-left:4px solid #15803d;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ii label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.8px;color:#888;margin-bottom:1px}
.ii span{font-size:13px;font-weight:700;color:#111}
.ii .obra{color:#15803d}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#15803d;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
.tgrid{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.tc{border:1px solid #e0e0e0;border-radius:6px;padding:10px 14px;text-align:center;min-width:110px;flex:1}
.tc label{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#888;display:block;margin-bottom:3px}
.tc span{font-size:18px;font-weight:900;color:#15803d;display:block}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10.5px}
th{background:#1a3a8a;color:#fff;padding:7px 9px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
td{padding:6px 9px;border-bottom:1px solid #efefef;vertical-align:middle}
tr.ev td{background:#f9f9ff}
td.tot{color:#15803d;font-weight:900;font-size:13px;text-align:right}
td.m3c{color:#0f766e;font-weight:700;font-size:12px;text-align:right}
.tf td{background:#15803d!important;color:#fff!important;font-weight:700;padding:9px;border:none;font-size:11px}
.tf .tot{color:#bdf5cf!important;font-size:14px}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 10mm;size:A4 portrait}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    ${logoSrc?`<img src="${logoSrc}" alt="CTM">`:''}
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório Diário de Obra (RDO) — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>RDOs no período: <strong>${lans.length}</strong></div></div>
</div>
<div class="ibox">
  <div class="ii"><label>Obra / Local</label><span class="obra">${esc(obra)}</span></div>
  <div class="ii"><label>Período</label><span>${periodoTxt}</span></div>
  ${nomeAtvFiltro?`<div class="ii"><label>Atividade</label><span class="obra">${esc(nomeAtvFiltro)}</span></div>`:''}
</div>
<div class="tgrid">
  ${showAtv?`<div class="tc"><label>Atividades</label><span>${atvKeys.length}</span></div>
  <div class="tc"><label>Total de Viagens</label><span>${totalGeral}</span></div>
  ${totalGeralM3>0?`<div class="tc"><label style="color:#0f766e">Total M³</label><span style="color:#0f766e">${totalGeralM3.toFixed(1)}</span></div>`:''}`:''}
  ${showEfe?`<div class="tc"><label>Efetivo Total</label><span>${totalEfetivo}</span></div>`:''}
  ${showMaq?`<div class="tc"><label>Máquinas</label><span>${maqKeys.length}</span></div>`:''}
</div>
${(()=>{
  const TLp={sol:'☀️',parcial:'⛅',nublado:'☁️',chuva:'🌧️',tempestade:'⛈️'};
  function tempoStrP(tempo){
    const tm=tempo&&typeof tempo==='object'?tempo:{manha:typeof tempo==='string'?tempo:'',tarde:''};
    const m=tm.manha?(TLp[tm.manha]||'')+' '+tm.manha.charAt(0).toUpperCase()+tm.manha.slice(1)+' (Manhã)':'';
    const t=tm.tarde?(TLp[tm.tarde]||'')+' '+tm.tarde.charAt(0).toUpperCase()+tm.tarde.slice(1)+' (Tarde/Noite)':'';
    return[m,t].filter(Boolean).join(' · ');
  }
  const diasAgrupados=agruparRdoPorDia(lans,atvFiltro);
  const blocos=diasAgrupados.map(l=>{
    const tempoTxt=showClimaPdf?tempoStrP(l.tempo):'';
    const atvsDia=l.atividades;
    const descArr=l.desc;
    const maqNomesDia=l.maquinas.map(id=>DB.eqs.find(e=>e.id===id)?.mod).filter(Boolean);
    const linhasInfo=[];
    if(showAtv&&atvsDia.length){
      linhasInfo.push(atvsDia.map(a=>{const def=DB.rdoAtv.find(x=>x.id===a.atvId);const m3=def?.m3?` · <span style="color:#0f766e">${(a.qtd*def.m3).toFixed(1)} m³</span>`:'';
        return`<div>🚛 <strong>${esc(a.nomeAtv)}</strong>${a.material?` <span style="color:#888">(${esc(a.material)})</span>`:''} — <span style="color:#15803d;font-weight:700">${a.qtd} viagem(ns)</span>${m3}</div>`;}).join(''));
    }
    if(showEfe&&l.efetivo.length)linhasInfo.push(`<div>👷 <strong>Efetivo:</strong> ${l.efetivo.map(e=>`${esc(e.funcao)} (${e.qtd})`).join(', ')}</div>`);
    if(showMaq&&maqNomesDia.length)linhasInfo.push(`<div>🔧 <strong>Máquinas:</strong> ${maqNomesDia.map(esc).join(', ')}</div>`);
    if(descArr.length)linhasInfo.push(descArr.map((t,i)=>`<div>📝 <strong style="color:#15803d">${i+1}.</strong> ${esc(t)}</div>`).join(''));
    if(l.obs)linhasInfo.push(`<div style="color:#666">💬 ${esc(l.obs)}</div>`);
    return`<div style="padding:8px 0;border-bottom:1px solid #efefef">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">
        <strong style="color:#1a3a8a;font-size:11px">${fmtDate(l.dt)}</strong>
        ${tempoTxt?`<span style="font-size:9.5px;color:#15803d;font-weight:700">${tempoTxt}</span>`:''}
      </div>
      <div style="font-size:10.5px;line-height:1.7;padding-left:4px">${linhasInfo.join('')||'<span style="color:#999">Sem detalhes adicionais.</span>'}</div>
    </div>`;
  }).join('');
  return `<div class="stitle">📅 Detalhe por Dia</div>${blocos}`;
})()}
${showAtv?`<div class="stitle">🚛 Resumo por Atividade <span style="font-weight:400;font-size:9px;color:#666">(total do período)</span></div>${resumoAtvHTML}`:''}
${showEfe?`<div class="stitle">👷 Efetivo por Função</div>
<table>
  <thead><tr><th>Função</th><th>Total</th></tr></thead>
  <tbody>${linhasEfe}</tbody>
  <tfoot><tr class="tf"><td><strong>TOTAL GERAL</strong></td><td class="tot">${totalEfetivo}</td></tr></tfoot>
</table>`:''}
${showMaq?`<div class="stitle">🔧 Máquinas Utilizadas</div>
<table>
  <thead><tr><th>Equipamento</th></tr></thead>
  <tbody>${linhasMaq}</tbody>
</table>`:''}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

