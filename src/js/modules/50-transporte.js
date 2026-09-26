/* ══ TRANSPORTE – TAB NAV ══════════════════════════════════ */
function showTabTransp(id,btn){
  _ativarAba('#screen-transporte','tab-',id,'transp-scroll');
  if(id==='transpLancamento'){
    transpPopularSelects();renderTranspList();
    transpSimplesPopularSelects();renderTranspSimplesList();
  }
  if(id==='transpOrigens'){renderOrigList();}
  if(id==='transpChegadaSaida'){matMovPopularSelects();renderMatMovList();}
  if(id==='transpRelatorio'){popularSelectsObra();renderTranspRel();transpSimplesPopularFiltrosRel();renderTranspSimplesRel();}
}

/* ══ TRANSPORTE – POPULA SELECTS ══════════════════════════ */
function transpPopularSelects(){
  // Equipamentos
  const selEq=document.getElementById('transp-eq');
  if(selEq){
    const cur=selEq.value;
    selEq.innerHTML='<option value="">— Selecione o equipamento —</option>'+
      DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)}${e.emp?' — '+esc(e.emp):''}</option>`).join('');
    if(cur)selEq.value=cur;
  }
  // Origens
  const selOrig=document.getElementById('transp-origem');
  if(selOrig){
    const cur=selOrig.value;
    selOrig.innerHTML='<option value="">— Selecione a origem —</option>'+
      [...DB.origens].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(o=>`<option value="${o.id}">${esc(o.nome)}${o.local?' — '+esc(o.local):''}</option>`).join('');
    if(cur)selOrig.value=cur;
  }
  // Atividades
  const selAtv=document.getElementById('transp-atv');
  if(selAtv){
    const cur=selAtv.value;
    selAtv.innerHTML='<option value="">— Selecione a atividade (opcional) —</option>'+
      [...DB.rdoAtv].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
    if(cur)selAtv.value=cur;
  }
  // Destinos (obras)
  popularSelectsObra();
}

function transpPopularRelFiltros(){
  popularSelectsObra();
  // filtro de origem no relatório
  const selOrig=document.getElementById('trel-origem');
  if(selOrig){
    const cur=selOrig.value;
    selOrig.innerHTML='<option value="">Todas as origens</option>'+
      [...DB.origens].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(o=>`<option value="${o.id}">${esc(o.nome)}</option>`).join('');
    selOrig.value=cur||'';
  }
  renderTranspRel();
}

/* ══ TRANSPORTE – AUTO EQUIPAMENTO POR ORIGEM ═══════════════ */
function transpAutoEquip(){/* reservado para lógica futura */}

/* ══ TRANSPORTE – SALVAR TICKET ════════════════════════════ */
function salvarTransp(){
  const dt=document.getElementById('transp-dt').value;
  const ticket=document.getElementById('transp-ticket').value.trim();
  const origemId=document.getElementById('transp-origem').value;
  const destino=document.getElementById('transp-destino').value;
  const eqId=document.getElementById('transp-eq').value;
  const material=document.getElementById('transp-material').value.trim();
  const pb=parseFloat(document.getElementById('transp-pb').value)||0;
  const pl=parseFloat(document.getElementById('transp-pl').value)||0;
  const atvId=document.getElementById('transp-atv').value;
  const obs=document.getElementById('transp-obs').value.trim();
  const editId=document.getElementById('transp-edit-id').value;

  if(!dt){toast('Informe a data!','err');return;}
  if(!ticket){toast('Informe o número do ticket!','err');return;}
  if(!origemId){toast('Selecione a origem!','err');return;}
  if(!destino){toast('Selecione a obra de destino!','err');return;}
  if(!eqId){toast('Selecione o equipamento!','err');return;}
  if(!material){toast('Informe o tipo de material!','err');return;}
  if(pb<=0){toast('Informe o peso bruto!','err');return;}
  if(pl<=0){toast('Informe o peso líquido!','err');return;}

  const origem=DB.origens.find(o=>o.id===origemId);
  const eq=DB.eqs.find(e=>e.id===eqId);
  const atv=atvId?DB.rdoAtv.find(a=>a.id===atvId):null;

  const registro={
    id:editId||uid(),
    dt,ticket,
    origemId,origemNome:origem?.nome||origemId,
    destino,
    eqId,eqMod:eq?.mod||eqId,eqEmp:eq?.emp||'',
    material,
    atvId:atv?.id||'',atvNome:atv?.nome||'',
    pb,pl,obs,
    ts:new Date().toISOString()
  };

  if(editId){
    DB.transpLans=DB.transpLans.map(t=>t.id===editId?registro:t);
    toast('Ticket atualizado!');
  }else{
    DB.transpLans=[registro,...DB.transpLans];
    toast('Ticket registrado!');
  }
  limparFormTransp();
  renderTranspList();
  autoSyncGitHub();
}

function limparFormTransp(){
  document.getElementById('transp-ticket').value='';
  document.getElementById('transp-origem').value='';
  document.getElementById('transp-destino').value='';
  document.getElementById('transp-eq').value='';
  document.getElementById('transp-material').value='';
  document.getElementById('transp-atv').value='';
  document.getElementById('transp-pb').value='';
  document.getElementById('transp-pl').value='';
  document.getElementById('transp-obs').value='';
  document.getElementById('transp-edit-id').value='';
  const ind=document.getElementById('transp-edit-indicator');
  if(ind)ind.style.display='none';
  document.getElementById('transp-dt').value=todayISO();
}

function cancelarEdicaoTransp(){limparFormTransp();}

/* ══ TRANSPORTE – OCR DE TICKET POR FOTO ═══════════════════
   Usa a biblioteca Tesseract.js (carregada sob demanda via CDN,
   só quando o usuário abre o modal de OCR pela 1ª vez) para ler
   o texto do ticket impresso na foto e pré-preencher o formulário
   de lançamento. O usuário sempre confere/edita os campos antes
   de usar — o OCR de foto de celular pode errar dígitos. */
let _tesseractCarregado=false;

function carregarTesseract(){
  return new Promise((resolve,reject)=>{
    if(window.Tesseract){_tesseractCarregado=true;resolve();return;}
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload=()=>{_tesseractCarregado=true;resolve();};
    s.onerror=()=>reject(new Error('Falha ao carregar a biblioteca de OCR — verifique sua conexão com a internet.'));
    document.head.appendChild(s);
  });
}

function ocrLog(msg,status){
  const el=document.getElementById('ocr-progress');
  if(!el)return;
  const icon=status==='spin'?'<span class="gh-spin"></span>':status==='ok'?'<span class="gh-ok">✓</span>':'<span class="gh-err">✗</span>';
  el.innerHTML+=`<div class="gh-line">${icon}<span>${msg}</span></div>`;
  el.scrollTop=el.scrollHeight;
}

function abrirModalOcr(){
  const modal=document.getElementById('ocr-modal');
  if(!modal)return;
  document.getElementById('ocr-progress').innerHTML='';
  document.getElementById('ocr-preview').innerHTML='';
  document.getElementById('ocr-fields').style.display='none';
  document.getElementById('ocr-btn-usar').style.display='none';
  document.getElementById('ocr-modal-sub').textContent='Selecione ou tire uma foto do ticket impresso';
  document.getElementById('ocr-file-input').value='';
  _modalFocoAnterior=document.activeElement;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  const box=modal.querySelector('.gh-modal-box');
  if(box)setTimeout(()=>box.focus(),60);
}

function fecharModalOcr(){
  const modal=document.getElementById('ocr-modal');
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
  if(_modalFocoAnterior&&_modalFocoAnterior.focus)_modalFocoAnterior.focus();
}

document.getElementById('ocr-file-input').addEventListener('change', async function(e){
  const file=e.target.files[0];
  if(!file)return;
  document.getElementById('ocr-fields').style.display='none';
  document.getElementById('ocr-btn-usar').style.display='none';
  document.getElementById('ocr-progress').innerHTML='';
  const url=URL.createObjectURL(file);
  document.getElementById('ocr-preview').innerHTML=`<img src="${url}" style="max-width:100%;max-height:220px;border-radius:10px;border:1px solid var(--bd)">`;

  try{
    if(!_tesseractCarregado){
      ocrLog('Carregando biblioteca de OCR...','spin');
      await carregarTesseract();
      ocrLog('Biblioteca carregada','ok');
    }
    ocrLog('Reconhecendo texto da foto (pode levar alguns segundos)...','spin');
    const {data:{text}}=await Tesseract.recognize(file,'por');
    ocrLog('Texto reconhecido','ok');
    const dados=ocrExtrairDadosTicket(text);
    ocrPreencherCampos(dados);
    document.getElementById('ocr-modal-sub').textContent='Confira os dados extraídos abaixo';
  }catch(err){
    ocrLog(`Erro: ${err.message}`,'err');
    document.getElementById('ocr-modal-sub').textContent='❌ Não foi possível ler a foto — você pode digitar os dados manualmente no formulário.';
  }
});

/* Extrai os campos do texto bruto reconhecido pelo OCR, com base no
   layout do ticket da Pedreira Beira Rio (Ticket / Placa Cavalo /
   Item / Peso Bruto / Peso Líquido). Cada regex é tolerante a
   pequenas variações de espaçamento e maiúsculas/minúsculas que o
   OCR costuma introduzir. */
function ocrExtrairDadosTicket(textoBruto){
  const t=textoBruto.replace(/\r/g,'');
  const dados={ticket:'',placa:'',material:'',data:'',pb:'',pl:''};

  const mTicket=t.match(/Ticket[:\s]*0*([0-9]{3,7})\s*\/\s*(\d{2,4})/i);
  if(mTicket)dados.ticket=mTicket[1].replace(/^0+/,'');

  const mPlaca=t.match(/Placa\s*Cavalo[\s\S]{0,40}?([A-Z]{3}[\s-]?\d{4})/i);
  if(mPlaca)dados.placa=mPlaca[1].replace(/[\s-]/g,'').toUpperCase();

  const mItem=t.match(/Item\s*\n+\s*([A-Za-zÀ-ú0-9][A-Za-zÀ-ú0-9 ]{1,25})/i);
  if(mItem)dados.material=mItem[1].trim();

  const mBrutoBloco=t.match(/Peso\s*Bruto[\s\S]{0,140}/i);
  if(mBrutoBloco){
    const bloco=mBrutoBloco[0];
    const mData=bloco.match(/(\d{2})[\/.](\d{2})[\/.](\d{2,4})/);
    if(mData){let ano=mData[3];if(ano.length===2)ano='20'+ano;dados.data=`${ano}-${mData[2]}-${mData[1]}`;}
    const mPeso=bloco.match(/([\d.]{4,9})\s*kg/i);
    if(mPeso)dados.pb=(parseFloat(mPeso[1].replace(/\./g,''))/1000).toFixed(3);
  }

  const mLiqBloco=t.match(/Peso\s*L[íi]quido[\s\S]{0,80}/i);
  if(mLiqBloco){
    const mPeso=mLiqBloco[0].match(/([\d.]{4,9})\s*kg/i);
    if(mPeso)dados.pl=(parseFloat(mPeso[1].replace(/\./g,''))/1000).toFixed(3);
  }

  return dados;
}

function ocrPreencherCampos(d){
  document.getElementById('ocr-f-data').value=d.data||'';
  document.getElementById('ocr-f-ticket').value=d.ticket||'';
  document.getElementById('ocr-f-placa').value=d.placa||'';
  document.getElementById('ocr-f-material').value=d.material||'';
  document.getElementById('ocr-f-pb').value=d.pb||'';
  document.getElementById('ocr-f-pl').value=d.pl||'';
  document.getElementById('ocr-fields').style.display='block';
  document.getElementById('ocr-btn-usar').style.display='block';
}

/* Copia os dados conferidos/corrigidos pelo usuário para o formulário
   principal de "Novo Ticket". Tenta casar a placa digitada com o
   cadastro de equipamentos (campo "Modelo", que costuma conter a
   placa embutida, ex: "BASCULANTE CLK6255"); se não achar, deixa o
   campo Equipamento em branco para seleção manual. Origem, Destino
   e Atividade não vêm da foto — o usuário seleciona manualmente. */
function ocrPreencherFormulario(){
  const placa=document.getElementById('ocr-f-placa').value.trim().toUpperCase().replace(/[\s-]/g,'');
  const eq=placa?DB.eqs.find(e=>(e.mod||'').toUpperCase().replace(/[\s-]/g,'').includes(placa)):null;

  document.getElementById('transp-dt').value=document.getElementById('ocr-f-data').value||todayISO();
  document.getElementById('transp-ticket').value=document.getElementById('ocr-f-ticket').value;
  document.getElementById('transp-material').value=document.getElementById('ocr-f-material').value;
  document.getElementById('transp-pb').value=document.getElementById('ocr-f-pb').value;
  document.getElementById('transp-pl').value=document.getElementById('ocr-f-pl').value;

  if(eq){
    document.getElementById('transp-eq').value=eq.id;
    toast(`✓ Dados preenchidos! Equipamento identificado: ${eq.mod}`);
  }else{
    toast(placa?'Dados preenchidos, mas a placa não foi encontrada nos equipamentos — selecione manualmente.':'Dados preenchidos! Selecione o equipamento.','err');
  }
  fecharModalOcr();
  showTabTransp('transpLancamento');
}

function editarTransp(id){
  const t=DB.transpLans.find(x=>x.id===id);if(!t)return;
  transpPopularSelects();
  document.getElementById('transp-dt').value=t.dt||'';
  document.getElementById('transp-ticket').value=t.ticket||'';
  document.getElementById('transp-origem').value=t.origemId||'';
  document.getElementById('transp-destino').value=t.destino||'';
  document.getElementById('transp-eq').value=t.eqId||'';
  document.getElementById('transp-material').value=t.material||'';
  document.getElementById('transp-atv').value=t.atvId||'';
  document.getElementById('transp-pb').value=t.pb||'';
  document.getElementById('transp-pl').value=t.pl||'';
  document.getElementById('transp-obs').value=t.obs||'';
  document.getElementById('transp-edit-id').value=t.id;
  const ind=document.getElementById('transp-edit-indicator');
  if(ind)ind.style.display='flex';
  // scroll ao topo do formulário
  document.getElementById('transp-scroll').scrollTop=0;
  showTabTransp('transpLancamento');
}

function deletarTransp(id){
  const t=DB.transpLans.find(x=>x.id===id);
  if(!confirm(`Excluir o ticket #${t?.ticket||id}?`))return;
  DB.transpLans=DB.transpLans.filter(x=>x.id!==id);
  renderTranspList();
  renderTranspRel();
  toast('Ticket excluído.','err');
}

/* ══ TRANSPORTE – FILTROS DA LISTA (popular selects) ═══════ */
function transpPopularFiltrosLista(){
  const selObra=document.getElementById('transp-fil-obra');
  if(selObra){
    const cur=selObra.value;
    selObra.innerHTML='<option value="">Todas as obras</option>'+
      [...DB.obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(o=>`<option value="${esc(o.nome)}">${esc(o.nome)}</option>`).join('');
    selObra.value=cur||'';
  }
  const selEq=document.getElementById('transp-fil-eq');
  if(selEq){
    const cur=selEq.value;
    const eqIds=new Set(DB.transpLans.map(l=>l.eqId));
    const eqs=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selEq.innerHTML='<option value="">Todos os caminhões</option>'+
      eqs.map(e=>`<option value="${e.id}">${esc(e.mod||e.id)}</option>`).join('');
    selEq.value=cur||'';
  }
  const selMat=document.getElementById('transp-fil-material');
  if(selMat){
    const cur=selMat.value;
    const materiais=[...new Set(DB.transpLans.map(l=>(l.material||'').trim()).filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR'));
    selMat.innerHTML='<option value="">Todos os materiais</option>'+
      materiais.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
    selMat.value=cur||'';
  }
}

/* ══ TRANSPORTE – LISTA DE TICKETS ════════════════════════ */
function renderTranspList(){
  const el=document.getElementById('transp-list');if(!el)return;
  transpPopularFiltrosLista();
  const ini=document.getElementById('transp-fil-ini')?.value||'';
  const fim=document.getElementById('transp-fil-fim')?.value||'';
  const obraFil=document.getElementById('transp-fil-obra')?.value||'';
  const eqFil=document.getElementById('transp-fil-eq')?.value||'';
  const matFil=document.getElementById('transp-fil-material')?.value||'';
  let lans=[...DB.transpLans].sort((a,b)=>b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts));
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(obraFil)lans=lans.filter(l=>l.destino===obraFil);
  if(eqFil)lans=lans.filter(l=>l.eqId===eqFil);
  if(matFil)lans=lans.filter(l=>l.material===matFil);
  const cnt=document.getElementById('transp-count');
  if(cnt)cnt.textContent=`${lans.length} ticket(s)`;
  if(!lans.length){
    el.innerHTML='<div class="empty"><div class="ei">🎫</div><p>Nenhum ticket encontrado com os filtros selecionados.</p></div>';
    return;
  }
  el.innerHTML=lans.map(t=>`
    <div class="transp-item">
      <div class="transp-item-hd">
        <span class="transp-ticket">🎫 #${esc(t.ticket)}</span>
        <span class="transp-date">📅 ${fmtDate(t.dt)}</span>
      </div>
      <div class="transp-material">${esc(t.material)}</div>
      ${t.atvNome?`<div style="font-size:12px;color:var(--ok);font-weight:600;margin-bottom:3px">🚛 Ativ.: ${esc(t.atvNome)}</div>`:''}
      <div class="transp-rota">📍 ${esc(t.origemNome)} <span style="color:var(--mu)">→</span> 🏗️ ${esc(t.destino)}</div>
      <div style="font-size:12px;color:var(--mu);margin-bottom:4px">🚛 ${esc(t.eqMod)}${t.eqEmp?' — '+esc(t.eqEmp):''}</div>
      <div class="transp-pesos">
        <div class="transp-peso"><span>Bruto</span> ${fmtTon(t.pb)} t</div>
        <div class="transp-peso"><span>Líquido</span> ${fmtTon(t.pl)} t</div>
        <div class="transp-peso" style="color:var(--bluB)"><span>Tara</span> ${fmtTon(Math.max(0,t.pb-t.pl))} t</div>
      </div>
      ${t.obs?`<div style="font-size:11px;color:var(--mu);margin-top:6px;font-style:italic">📝 ${esc(t.obs)}</div>`:''}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-edit btn-sm" onclick="editarTransp('${t.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarTransp('${t.id}')">✕ Excluir</button>
      </div>
    </div>`).join('');
}

function fmtTon(v){return(+v||0).toFixed(3).replace('.',',');}

/* ══════════════════════════════════════════════════════════
   TRANSPORTE — MODO SIMPLES
   (data, caminhão, material, atividade, quantidade de viagens)
   ══════════════════════════════════════════════════════════ */
function transpSetModoLan(modo){
  document.getElementById('transp-modo-simples').style.display=modo==='simples'?'':'none';
  document.getElementById('transp-modo-avancado').style.display=modo==='avancado'?'':'none';
  document.querySelectorAll('#tab-transpLancamento > .seg .seg-btn').forEach(b=>b.classList.toggle('active',b.dataset.v===modo));
  if(modo==='simples'){transpSimplesPopularSelects();renderTranspSimplesList();}
}

function transpSimplesPopularSelects(){
  const selEq=document.getElementById('transps-eq');
  if(selEq){
    const cur=selEq.value;
    selEq.innerHTML='<option value="">— Selecione —</option>'+
      DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)}${e.emp?' — '+esc(e.emp):''}</option>`).join('');
    if(cur)selEq.value=cur;
  }
  const selAtv=document.getElementById('transps-atv');
  if(selAtv){
    const cur=selAtv.value;
    selAtv.innerHTML='<option value="">— Selecione (opcional) —</option>'+
      [...DB.rdoAtv].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
    if(cur)selAtv.value=cur;
  }
  const dl=document.getElementById('transps-material-opts');
  if(dl){
    const materiais=new Set();
    DB.transpSimples.forEach(t=>{if(t.material)materiais.add(t.material);});
    DB.transpLans.forEach(t=>{if(t.material)materiais.add(t.material);});
    dl.innerHTML=[...materiais].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(m=>`<option value="${esc(m)}">`).join('');
  }
  if(!document.getElementById('transps-dt').value)document.getElementById('transps-dt').value=todayISO();
}

function transpSimplesPopularFiltros(){
  const selEq=document.getElementById('transps-fil-eq');
  if(selEq){
    const cur=selEq.value;
    const eqIds=new Set(DB.transpSimples.map(t=>t.eqId));
    const eqs=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selEq.innerHTML='<option value="">Todos os caminhões</option>'+
      eqs.map(e=>`<option value="${e.id}">${esc(e.mod)}</option>`).join('');
    selEq.value=cur||'';
  }
  const selMat=document.getElementById('transps-fil-material');
  if(selMat){
    const cur=selMat.value;
    const materiais=[...new Set(DB.transpSimples.map(t=>(t.material||'').trim()).filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR'));
    selMat.innerHTML='<option value="">Todos os materiais</option>'+
      materiais.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
    selMat.value=cur||'';
  }
  const selAtv=document.getElementById('transps-fil-atv');
  if(selAtv){
    const cur=selAtv.value;
    const atvIds=new Set(DB.transpSimples.map(t=>t.atvId).filter(Boolean));
    const atvs=DB.rdoAtv.filter(a=>atvIds.has(a.id)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    selAtv.innerHTML='<option value="">Todas as atividades</option>'+
      atvs.map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
    selAtv.value=cur||'';
  }
}

function salvarTranspSimples(){
  const dt=document.getElementById('transps-dt').value;
  const eqId=document.getElementById('transps-eq').value;
  const material=document.getElementById('transps-material').value.trim();
  const atvId=document.getElementById('transps-atv').value;
  const qtd=parseInt(document.getElementById('transps-qtd').value)||0;
  const obs=document.getElementById('transps-obs').value.trim();
  const editId=document.getElementById('transps-edit-id').value;

  if(!dt){toast('Informe a data!','err');return;}
  if(!eqId){toast('Selecione o caminhão!','err');return;}
  if(!material){toast('Informe o tipo de material!','err');return;}
  if(qtd<1){toast('Informe a quantidade de viagens!','err');return;}

  const eq=DB.eqs.find(e=>e.id===eqId);
  const atv=atvId?DB.rdoAtv.find(a=>a.id===atvId):null;

  const registro={
    id:editId||uid(),
    dt,eqId,eqMod:eq?.mod||eqId,eqEmp:eq?.emp||'',
    material,
    atvId:atv?.id||'',atvNome:atv?.nome||'',
    qtd,obs,
    ts:new Date().toISOString()
  };

  if(editId){
    DB.transpSimples=DB.transpSimples.map(t=>t.id===editId?registro:t);
    toast('Lançamento atualizado!');
  }else{
    DB.transpSimples=[registro,...DB.transpSimples];
    toast('Lançamento registrado!');
  }
  limparFormTranspSimples();
  renderTranspSimplesList();
  autoSyncGitHub();
}

function limparFormTranspSimples(){
  document.getElementById('transps-eq').value='';
  document.getElementById('transps-material').value='';
  document.getElementById('transps-atv').value='';
  document.getElementById('transps-qtd').value='';
  document.getElementById('transps-obs').value='';
  document.getElementById('transps-edit-id').value='';
  const ind=document.getElementById('transps-edit-indicator');
  if(ind)ind.style.display='none';
  document.getElementById('transps-dt').value=todayISO();
}
function cancelarEdicaoTranspSimples(){limparFormTranspSimples();}

function editarTranspSimples(id){
  const t=DB.transpSimples.find(x=>x.id===id);if(!t)return;
  transpSimplesPopularSelects();
  document.getElementById('transps-dt').value=t.dt||'';
  document.getElementById('transps-eq').value=t.eqId||'';
  document.getElementById('transps-material').value=t.material||'';
  document.getElementById('transps-atv').value=t.atvId||'';
  document.getElementById('transps-qtd').value=t.qtd||'';
  document.getElementById('transps-obs').value=t.obs||'';
  document.getElementById('transps-edit-id').value=t.id;
  const ind=document.getElementById('transps-edit-indicator');
  if(ind)ind.style.display='flex';
  document.getElementById('transp-scroll').scrollTop=0;
  transpSetModoLan('simples');
}

function excluirTranspSimples(id){
  if(!confirm('Excluir este lançamento?'))return;
  DB.transpSimples=DB.transpSimples.filter(t=>t.id!==id);
  renderTranspSimplesList();
  toast('Excluído.');
}

function renderTranspSimplesList(){
  const el=document.getElementById('transps-list');if(!el)return;
  transpSimplesPopularFiltros();
  const ini=document.getElementById('transps-fil-ini')?.value||'';
  const fim=document.getElementById('transps-fil-fim')?.value||'';
  const eqFil=document.getElementById('transps-fil-eq')?.value||'';
  const matFil=document.getElementById('transps-fil-material')?.value||'';
  const atvFil=document.getElementById('transps-fil-atv')?.value||'';
  let lans=[...DB.transpSimples].sort((a,b)=>b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts));
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(eqFil)lans=lans.filter(l=>l.eqId===eqFil);
  if(matFil)lans=lans.filter(l=>l.material===matFil);
  if(atvFil)lans=lans.filter(l=>l.atvId===atvFil);
  const cnt=document.getElementById('transps-count');
  if(cnt)cnt.textContent=`${lans.length} lançamento(s)`;
  if(!lans.length){
    el.innerHTML='<div class="empty"><div class="ei">🎫</div><p>Nenhum lançamento encontrado com os filtros selecionados.</p></div>';
    return;
  }
  el.innerHTML=lans.map(t=>`
    <div class="transp-item">
      <div class="transp-item-hd">
        <span class="transp-date">📅 ${fmtDate(t.dt)}</span>
        <span style="font-weight:800;color:#15803d">${t.qtd} viagem(ns)</span>
      </div>
      <div class="transp-material">${esc(t.material)}</div>
      ${t.atvNome?`<div style="font-size:12px;color:var(--ok);font-weight:600;margin-bottom:3px">🚛 Ativ.: ${esc(t.atvNome)}</div>`:''}
      <div style="font-size:12px;color:var(--mu);margin-bottom:4px">🚚 ${esc(t.eqMod)}${t.eqEmp?' — '+esc(t.eqEmp):''}</div>
      ${t.obs?`<div style="font-size:11px;color:var(--mu);margin-top:6px;font-style:italic">📝 ${esc(t.obs)}</div>`:''}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-edit btn-sm" onclick="editarTranspSimples('${t.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="excluirTranspSimples('${t.id}')">✕ Excluir</button>
      </div>
    </div>`).join('');
}

/* ══════════════════════════════════════════════════════════
   RELATÓRIO DE TRANSPORTE — TOGGLE SIMPLES/AVANÇADO
   ══════════════════════════════════════════════════════════ */
function transpSetModoRel(modo){
  document.getElementById('transprel-simples').style.display=modo==='simples'?'':'none';
  document.getElementById('transprel-avancado').style.display=modo==='avancado'?'':'none';
  document.querySelectorAll('#tab-transpRelatorio > .seg .seg-btn').forEach(b=>b.classList.toggle('active',b.dataset.v===modo));
  if(modo==='simples'){transpSimplesPopularFiltrosRel();renderTranspSimplesRel();}
  else{transpPopularRelFiltros();}
}

function transpSimplesPopularFiltrosRel(){
  const selEq=document.getElementById('transprels-eq');
  if(selEq){
    const cur=selEq.value;
    const eqIds=new Set(DB.transpSimples.map(t=>t.eqId));
    const eqs=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selEq.innerHTML='<option value="">Todos os caminhões</option>'+
      eqs.map(e=>`<option value="${e.id}">${esc(e.mod)}</option>`).join('');
    selEq.value=cur||'';
  }
  const selAtv=document.getElementById('transprels-atv');
  if(selAtv){
    const cur=selAtv.value;
    const atvIds=new Set(DB.transpSimples.map(t=>t.atvId).filter(Boolean));
    const atvs=DB.rdoAtv.filter(a=>atvIds.has(a.id)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
    selAtv.innerHTML='<option value="">Todas as atividades</option>'+
      atvs.map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
    selAtv.value=cur||'';
  }
  const selMat=document.getElementById('transprels-material');
  if(selMat){
    const cur=selMat.value;
    const materiais=[...new Set(DB.transpSimples.map(t=>(t.material||'').trim()).filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR'));
    selMat.innerHTML='<option value="">Todos os materiais</option>'+
      materiais.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
    selMat.value=cur||'';
  }
}

function transpSimplesFiltrarLans(){
  const ini=document.getElementById('transprels-ini')?.value||'';
  const fim=document.getElementById('transprels-fim')?.value||'';
  const eqFil=document.getElementById('transprels-eq')?.value||'';
  const atvFil=document.getElementById('transprels-atv')?.value||'';
  const matFil=document.getElementById('transprels-material')?.value||'';
  let lans=[...DB.transpSimples];
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(eqFil)lans=lans.filter(l=>l.eqId===eqFil);
  if(atvFil)lans=lans.filter(l=>l.atvId===atvFil);
  if(matFil)lans=lans.filter(l=>l.material===matFil);
  return lans;
}

function _transpSimplesResumos(lans){
  const porMaterial={},porAtv={},porEq={},porDia={};
  lans.forEach(t=>{
    const km=t.material||'—';
    if(!porMaterial[km])porMaterial[km]=0;
    porMaterial[km]+=t.qtd;
    const ka=t.atvNome||'Sem atividade';
    if(!porAtv[ka])porAtv[ka]=0;
    porAtv[ka]+=t.qtd;
    const ke=t.eqMod||'—';
    if(!porEq[ke])porEq[ke]=0;
    porEq[ke]+=t.qtd;
    const kd=t.dt||'—';
    if(!porDia[kd])porDia[kd]=0;
    porDia[kd]+=t.qtd;
  });
  return{porMaterial,porAtv,porEq,porDia};
}
function _transpSimplesTabelaHTML(obj){
  const keys=Object.keys(obj).sort((a,b)=>obj[b]-obj[a]);
  if(!keys.length)return`<p style="color:var(--mu);font-size:12.5px">Nenhum dado no período.</p>`;
  const total=keys.reduce((s,k)=>s+obj[k],0);
  return`<table style="width:100%;border-collapse:collapse">
    <tbody>${keys.map((k,i)=>`<tr style="${i%2===0?'background:rgba(0,0,0,.02)':''}">
      <td style="padding:7px 10px;font-size:12.5px">${esc(k)}</td>
      <td style="padding:7px 10px;text-align:right;font-weight:700;color:#15803d;font-size:12.5px">${obj[k]} viagem(ns)</td>
    </tr>`).join('')}</tbody>
    <tfoot><tr style="border-top:2px solid #15803d">
      <td style="padding:8px 10px;font-weight:800;font-size:12px">TOTAL</td>
      <td style="padding:8px 10px;text-align:right;font-weight:900;color:#15803d;font-size:14px">${total}</td>
    </tr></tfoot>
  </table>`;
}
/* Igual à tabela genérica acima, mas ordenada cronologicamente (não por
   quantidade) e com as datas formatadas em dd/mm/aaaa — faz mais sentido
   para um resumo por dia do que ordenar por total de viagens. */
function _transpSimplesTabelaDiaHTML(obj){
  const keys=Object.keys(obj).sort((a,b)=>a.localeCompare(b));
  if(!keys.length)return`<p style="color:var(--mu);font-size:12.5px">Nenhum dado no período.</p>`;
  const total=keys.reduce((s,k)=>s+obj[k],0);
  return`<table style="width:100%;border-collapse:collapse">
    <tbody>${keys.map((k,i)=>`<tr style="${i%2===0?'background:rgba(0,0,0,.02)':''}">
      <td style="padding:7px 10px;font-size:12.5px">${fmtDate(k)}</td>
      <td style="padding:7px 10px;text-align:right;font-weight:700;color:#15803d;font-size:12.5px">${obj[k]} viagem(ns)</td>
    </tr>`).join('')}</tbody>
    <tfoot><tr style="border-top:2px solid #15803d">
      <td style="padding:8px 10px;font-weight:800;font-size:12px">TOTAL</td>
      <td style="padding:8px 10px;text-align:right;font-weight:900;color:#15803d;font-size:14px">${total}</td>
    </tr></tfoot>
  </table>`;
}

function renderTranspSimplesRel(){
  transpSimplesPopularFiltrosRel();
  const lans=transpSimplesFiltrarLans();
  const totViagens=lans.reduce((s,t)=>s+t.qtd,0);
  const eqUnicos=new Set(lans.map(t=>t.eqId)).size;
  const elCnt=document.getElementById('transprels-cnt');if(elCnt)elCnt.textContent=lans.length;
  const elViagens=document.getElementById('transprels-viagens');if(elViagens)elViagens.textContent=totViagens;
  const elEq=document.getElementById('transprels-eq-cnt');if(elEq)elEq.textContent=eqUnicos;
  const{porMaterial,porAtv,porEq,porDia}=_transpSimplesResumos(lans);
  const elMat=document.getElementById('transprels-por-material');if(elMat)elMat.innerHTML=_transpSimplesTabelaHTML(porMaterial);
  const elAtv=document.getElementById('transprels-por-atv');if(elAtv)elAtv.innerHTML=_transpSimplesTabelaHTML(porAtv);
  const elEqTab=document.getElementById('transprels-por-eq');if(elEqTab)elEqTab.innerHTML=_transpSimplesTabelaHTML(porEq);
  const elDia=document.getElementById('transprels-por-dia');if(elDia)elDia.innerHTML=_transpSimplesTabelaDiaHTML(porDia);
}

function printRelatorioTranspSimples(){
  const lans=transpSimplesFiltrarLans().sort((a,b)=>a.dt.localeCompare(b.dt));
  if(!lans.length){toast('Nenhum lançamento para imprimir!','err');return;}
  const ini=document.getElementById('transprels-ini')?.value||'';
  const fim=document.getElementById('transprels-fim')?.value||'';
  const eqFil=document.getElementById('transprels-eq')?.value||'';
  const atvFil=document.getElementById('transprels-atv')?.value||'';
  const matFil=document.getElementById('transprels-material')?.value||'';
  const totViagens=lans.reduce((s,t)=>s+t.qtd,0);
  const{porMaterial,porAtv,porEq,porDia}=_transpSimplesResumos(lans);

  const showMaterial=document.getElementById('transprels-show-material')?.checked??true;
  const showAtividade=document.getElementById('transprels-show-atividade')?.checked??true;
  const showCaminhao=document.getElementById('transprels-show-caminhao')?.checked??true;
  const showDia=document.getElementById('transprels-show-dia')?.checked??true;
  const showDetalhe=document.getElementById('transprels-show-detalhe')?.checked??true;
  if(!showMaterial&&!showAtividade&&!showCaminhao&&!showDia&&!showDetalhe){toast('Selecione ao menos uma seção para exibir no relatório!','err');return;}

  let periodoTxt='Todos os períodos';
  if(ini&&fim)periodoTxt=`${fmtDate(ini)} a ${fmtDate(fim)}`;
  else if(ini)periodoTxt=`A partir de ${fmtDate(ini)}`;
  else if(fim)periodoTxt=`Até ${fmtDate(fim)}`;

  const eqNomeFil=eqFil?(DB.eqs.find(e=>e.id===eqFil)?.mod||eqFil):'Todos';
  const atvNomeFil=atvFil?(DB.rdoAtv.find(a=>a.id===atvFil)?.nome||atvFil):'Todas';
  const matNomeFil=matFil||'Todos';
  const now=new Date().toLocaleString('pt-BR');

  const tblResumo=(obj)=>{
    const keys=Object.keys(obj).sort((a,b)=>obj[b]-obj[a]);
    const total=keys.reduce((s,k)=>s+obj[k],0);
    const linhas=keys.map((k,i)=>`<tr class="${i%2===0?'ev':''}"><td>${esc(k)}</td><td class="num">${obj[k]}</td></tr>`).join('');
    return`<table><tbody>${linhas}</tbody>
    <tfoot><tr class="tf"><td>TOTAL — ${total} viagem(ns)</td><td class="num">${total}</td></tr></tfoot></table>`;
  };
  const tblResumoDia=(obj)=>{
    const keys=Object.keys(obj).sort((a,b)=>a.localeCompare(b));
    const total=keys.reduce((s,k)=>s+obj[k],0);
    const linhas=keys.map((k,i)=>`<tr class="${i%2===0?'ev':''}"><td>${fmtDate(k)}</td><td class="num">${obj[k]}</td></tr>`).join('');
    return`<table><tbody>${linhas}</tbody>
    <tfoot><tr class="tf"><td>TOTAL — ${total} viagem(ns)</td><td class="num">${total}</td></tr></tfoot></table>`;
  };

  const linhasDetalhe=lans.map((t,i)=>`<tr class="${i%2===0?'ev':''}">
    <td>${fmtDate(t.dt)}</td><td>${esc(t.eqMod)}</td><td>${esc(t.material)}</td><td>${esc(t.atvNome||'—')}</td><td class="num">${t.qtd}</td>
  </tr>`).join('');

  const secMaterial=showMaterial?`<div class="stitle">📦 Resumo por Material</div>${tblResumo(porMaterial)}`:'';
  const secAtividade=showAtividade?`<div class="stitle">🚛 Resumo por Atividade</div>${tblResumo(porAtv)}`:'';
  const secCaminhao=showCaminhao?`<div class="stitle">🚚 Resumo por Caminhão</div>${tblResumo(porEq)}`:'';
  const secDia=showDia?`<div class="stitle">🗓 Resumo por Dia</div>${tblResumoDia(porDia)}`:'';
  const secDetalhe=showDetalhe?`<div class="stitle">📋 Detalhe dos Lançamentos</div>
<table><thead><tr><th>Data</th><th>Caminhão</th><th>Material</th><th>Atividade</th><th>Viagens</th></tr></thead>
<tbody>${linhasDetalhe}</tbody></table>`:'';

  const logoEl=document.querySelector('#app-header img');
  const logoSrc=logoEl?logoEl.src:'';

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório Simples de Transporte — ${periodoTxt}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.hdr-left{display:flex;align-items:center}
.hdr-left img{height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#fffbf0;border:1px solid #fde68a;border-left:4px solid #b45309;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.ii label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.8px;color:#888;margin-bottom:1px}
.ii span{font-size:13px;font-weight:700;color:#111}
.ii .obra{color:#b45309}
.stitle{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#b45309;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin:14px 0 10px}
.tgrid{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.tc{border:1px solid #e0e0e0;border-radius:6px;padding:10px 14px;text-align:center;min-width:110px;flex:1}
.tc label{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#888;display:block;margin-bottom:3px}
.tc span{font-size:18px;font-weight:900;color:#b45309;display:block}
.tc span.g{color:#16a34a}.tc span.r{color:#c41c1c}.tc span.b{color:#1a3a8a}
table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10px}
th{background:#1a3a8a;color:#fff;padding:7px 8px;text-align:left;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;white-space:nowrap}
td{padding:5px 8px;border-bottom:1px solid #efefef;vertical-align:top}
tr.ev td{background:#fffbf0}
td.num{text-align:right;font-weight:700;font-family:'Arial Narrow',Arial,sans-serif;color:#15803d}
.tf td{background:#b45309!important;color:#fff!important;font-weight:700;padding:8px;border:none;font-size:10.5px}
.tf .num{color:#fef3c7!important;font-size:12px;text-align:right}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 landscape}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    ${logoSrc?`<img src="${logoSrc}" alt="CTM">`:''}
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório Simples de Transporte de Material — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>Lançamentos no período: <strong>${lans.length}</strong></div></div>
</div>
<div class="ibox">
  <div class="ii"><label>Período</label><span>${periodoTxt}</span></div>
  <div class="ii"><label>Caminhão filtrado</label><span>${esc(eqNomeFil)}</span></div>
  <div class="ii"><label>Atividade filtrada</label><span class="obra">${esc(atvNomeFil)}</span></div>
  <div class="ii"><label>Material filtrado</label><span class="obra">${esc(matNomeFil)}</span></div>
</div>
<div class="stitle">Resumo Geral</div>
<div class="tgrid">
  <div class="tc"><label>🎫 Total de Viagens</label><span>${totViagens}</span></div>
</div>
${secMaterial}
${secAtividade}
${secCaminhao}
${secDia}
${secDetalhe}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

/* ══ TRANSPORTE – ORIGENS ══════════════════════════════════ */
function cadastrarOrigem(){
  const nome=document.getElementById('orig-nome').value.trim();
  const local=document.getElementById('orig-local').value.trim();
  if(!nome){toast('Informe o nome da origem!','err');return;}
  const dup=DB.origens.find(o=>o.nome.toLowerCase()===nome.toLowerCase());
  if(dup){toast('Origem já cadastrada!','err');return;}
  DB.origens=[...DB.origens,{id:uid(),nome,local}];
  document.getElementById('orig-nome').value='';
  document.getElementById('orig-local').value='';
  renderOrigList();
  transpPopularSelects();
  toast('Origem cadastrada!');
  autoSyncGitHub();
}

function deletarOrigem(id){
  const o=DB.origens.find(x=>x.id===id);if(!o)return;
  const usos=DB.transpLans.filter(t=>t.origemId===id).length;
  if(!confirm(`Remover a origem "${o.nome}"?${usos>0?`\n\n${usos} ticket(s) referencia esta origem (os tickets NÃO serão excluídos).`:''}`))return;
  DB.origens=DB.origens.filter(x=>x.id!==id);
  renderOrigList();
  transpPopularSelects();
  toast('Origem removida.');
}

function renderOrigList(){
  const el=document.getElementById('orig-list');if(!el)return;
  const ors=[...DB.origens].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  const cnt=document.getElementById('tnb-cnt-orig');
  if(cnt)cnt.textContent=ors.length;
  if(!ors.length){el.innerHTML='<div class="empty"><div class="ei">📍</div><p>Nenhuma origem cadastrada</p></div>';return;}
  el.innerHTML=ors.map(o=>{
    const usos=DB.transpLans.filter(t=>t.origemId===o.id).length;
    return`<div class="orig-item">
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:14px">📍 ${esc(o.nome)}</div>
        ${o.local?`<div style="font-size:12px;color:var(--mu);margin-top:2px">📌 ${esc(o.local)}</div>`:''}
        <div style="font-size:11px;color:var(--mu);margin-top:3px">${usos} ticket(s) registrado(s)</div>
      </div>
      <button class="btn btn-edit btn-sm" onclick="abrirEditOrig('${o.id}')">✎ Editar</button>
      <button class="btn btn-er btn-sm" onclick="deletarOrigem('${o.id}')">✕</button>
    </div>`;
  }).join('');
}

function abrirEditOrig(id){
  const o=DB.origens.find(x=>x.id===id);if(!o)return;
  document.getElementById('edt-orig-id').value=o.id;
  document.getElementById('edt-orig-nome').value=o.nome||'';
  document.getElementById('edt-orig-local').value=o.local||'';
  abrirModalA11y('modal-orig');
}
function fecharModalOrig(){fecharModalA11y('modal-orig');}
function salvarEdicaoOrig(){
  const id=document.getElementById('edt-orig-id').value;
  const nome=document.getElementById('edt-orig-nome').value.trim();
  const local=document.getElementById('edt-orig-local').value.trim();
  if(!nome){toast('Informe o nome da origem!','err');return;}
  const dup=DB.origens.find(o=>o.id!==id&&o.nome.toLowerCase()===nome.toLowerCase());
  if(dup){toast('Já existe uma origem com esse nome!','err');return;}
  const origAtual=DB.origens.find(o=>o.id===id);
  const nomeAntigo=origAtual?.nome;
  DB.origens=DB.origens.map(o=>o.id===id?{...o,nome,local}:o);
  // Atualiza o nome em tickets de transporte já registrados
  if(nomeAntigo&&nomeAntigo!==nome){
    DB.transpLans=DB.transpLans.map(t=>t.origemId===id?{...t,origemNome:nome}:t);
  }
  fecharModalOrig();renderOrigList();transpPopularSelects();toast('Origem atualizada!');
  autoSyncGitHub();
}

/* ══ TRANSPORTE – RELATÓRIO ════════════════════════════════ */
function renderTranspRel(){
  // Sempre re-popula o select de origens para garantir que esteja atualizado
  const selOrig=document.getElementById('trel-origem');
  if(selOrig){
    const cur=selOrig.value;
    selOrig.innerHTML='<option value="">Todas as origens</option>'+
      [...DB.origens].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(o=>`<option value="${o.id}">${esc(o.nome)}</option>`).join('');
    selOrig.value=cur||'';
  }
  // Sempre re-popula o select de atividades
  const selAtvRel=document.getElementById('trel-atv');
  if(selAtvRel){
    const cur=selAtvRel.value;
    selAtvRel.innerHTML='<option value="">Todas as atividades</option>'+
      [...DB.rdoAtv].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))
        .map(a=>`<option value="${a.id}">${esc(a.nome)}</option>`).join('');
    selAtvRel.value=cur||'';
  }
  // Sempre re-popula o select de caminhões (equipamentos com ticket registrado)
  const selEqRel=document.getElementById('trel-eq');
  if(selEqRel){
    const cur=selEqRel.value;
    const eqIds=new Set(DB.transpLans.map(l=>l.eqId));
    const eqs=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selEqRel.innerHTML='<option value="">Todos os caminhões</option>'+
      eqs.map(e=>`<option value="${e.id}">${esc(e.mod||e.id)}</option>`).join('');
    selEqRel.value=cur||'';
  }
  // Sempre re-popula o select de materiais
  const selMatRel=document.getElementById('trel-material');
  if(selMatRel){
    const cur=selMatRel.value;
    const materiais=[...new Set(DB.transpLans.map(l=>(l.material||'').trim()).filter(Boolean))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR'));
    selMatRel.innerHTML='<option value="">Todos os materiais</option>'+
      materiais.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
    selMatRel.value=cur||'';
  }

  const ini=document.getElementById('trel-ini')?.value||'';
  const fim=document.getElementById('trel-fim')?.value||'';
  const origemFil=selOrig?.value||'';
  const destFil=document.getElementById('trel-destino')?.value||'';
  const atvFil=selAtvRel?.value||'';
  const eqFil=selEqRel?.value||'';
  const matFil=selMatRel?.value||'';

  let lans=[...DB.transpLans].sort((a,b)=>a.dt.localeCompare(b.dt)||a.ts.localeCompare(b.ts));
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(origemFil)lans=lans.filter(l=>l.origemId===origemFil);
  if(destFil)lans=lans.filter(l=>l.destino===destFil);
  if(atvFil)lans=lans.filter(l=>l.atvId===atvFil);
  if(eqFil)lans=lans.filter(l=>l.eqId===eqFil);
  if(matFil)lans=lans.filter(l=>l.material===matFil);

  const totPB=lans.reduce((s,l)=>s+(+l.pb||0),0);
  const totPL=lans.reduce((s,l)=>s+(+l.pl||0),0);
  const eqsUnicos=new Set(lans.map(l=>l.eqId)).size;

  // Agrupa por atividade
  const porAtv={};
  lans.forEach(t=>{
    const key=t.atvId||'sem';
    if(!porAtv[key])porAtv[key]={nome:t.atvNome||'Sem atividade definida',tickets:[],pb:0,pl:0};
    porAtv[key].tickets.push(t);
    porAtv[key].pb+=(+t.pb||0);
    porAtv[key].pl+=(+t.pl||0);
  });
  const atvKeys=Object.keys(porAtv).sort((a,b)=>porAtv[a].nome.localeCompare(porAtv[b].nome,'pt-BR'));

  document.getElementById('trel-cnt').textContent=lans.length||'0';
  document.getElementById('trel-pl-tot').textContent=fmtTon(totPL);
  document.getElementById('trel-eq-cnt').textContent=eqsUnicos||'0';
  const elAtvCnt=document.getElementById('trel-atv-cnt');
  if(elAtvCnt)elAtvCnt.textContent=atvKeys.length||'0';

  const container=document.getElementById('trel-por-atv');
  const empty=document.getElementById('trel-empty');

  if(!lans.length){
    if(container)container.innerHTML='';
    if(empty)empty.style.display='flex';
    return;
  }
  if(empty)empty.style.display='none';

  if(container){
    container.innerHTML=atvKeys.map(key=>{
      const g=porAtv[key];
      const tks=[...g.tickets].sort((a,b)=>a.dt.localeCompare(b.dt)||a.ts.localeCompare(b.ts));
      const linhas=tks.map((t,i)=>`
        <tr style="${i%2===0?'background:rgba(0,0,0,.02)':''}">
          <td style="padding:7px 10px;font-size:12.5px;white-space:nowrap">${fmtDate(t.dt)}</td>
          <td style="padding:7px 10px;font-size:12.5px;font-weight:700;color:var(--warn);white-space:nowrap">#${esc(t.ticket)}</td>
          <td style="padding:7px 10px;font-size:12.5px;white-space:nowrap">${esc(t.origemNome)}</td>
          <td style="padding:7px 10px;font-size:12.5px;white-space:nowrap">${esc(t.destino)}</td>
          <td style="padding:7px 10px;font-size:12.5px;white-space:nowrap">${esc(t.material)}</td>
          <td style="padding:7px 10px;font-size:12.5px;white-space:nowrap">${esc(t.eqMod)}</td>
          <td style="padding:7px 10px;text-align:right;font-size:12.5px;font-weight:700;white-space:nowrap">${fmtTon(t.pl)} t</td>
        </tr>`).join('');
      return`<div class="card" style="margin-bottom:10px">
        <div class="ct">🚛 ${esc(g.nome)}<span style="margin-left:auto;font-family:'Barlow',sans-serif;font-size:11px;font-weight:600;color:var(--mu);letter-spacing:0">${tks.length} viagem(ns)</span></div>
        <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;min-width:680px">
          <thead><tr>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Data</th>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Ticket</th>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Origem</th>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Destino</th>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Material</th>
            <th style="text-align:left;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">Equipamento</th>
            <th style="text-align:right;font-size:10.5px;color:var(--mu);padding:4px 10px;white-space:nowrap">P. Líq.</th>
          </tr></thead>
          <tbody>${linhas}</tbody>
          <tfoot><tr style="border-top:2px solid var(--warn)">
            <td colspan="6" style="padding:8px 10px;font-weight:800;font-size:12px;white-space:nowrap">TOTAL — ${tks.length} viagem(ns)</td>
            <td style="padding:8px 10px;text-align:right;font-weight:900;font-size:14px;white-space:nowrap">${fmtTon(g.pl)} t</td>
          </tr></tfoot>
        </table>
        </div>
      </div>`;
    }).join('');
  }
}

/* ══════════════════════════════════════════════════════════
   MÓDULO: MANUTENÇÃO DE EQUIPAMENTO (início → fim, soma dias/horas)
   ══════════════════════════════════════════════════════════ */
function fillManutSel(){
  const opts='<option value="">— Selecione —</option>'+
    DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  const sel=document.getElementById('manut-eq');
  if(sel){const cur=sel.value;sel.innerHTML=opts;if(cur)sel.value=cur;}
  const selFil=document.getElementById('manut-fil-eq');
  if(selFil){
    const cur=selFil.value;
    const eqIds=new Set(DB.manuts.map(m=>m.eqId));
    const eqsComManut=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selFil.innerHTML='<option value="">Todos os equipamentos</option>'+
      eqsComManut.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
    selFil.value=cur||'';
  }
  if(!document.getElementById('manut-dtini').value)document.getElementById('manut-dtini').value=todayISO();
  if(!document.getElementById('manut-hini').value){
    const n=new Date();document.getElementById('manut-hini').value=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
  }
}

/* Calcula a duração entre início e fim de uma manutenção em dias/horas/minutos. */
function calcDuracaoManut(m){
  if(!m.dtFim||!m.hFim)return null;
  const ini=new Date(`${m.dtIni}T${(m.hIni||'00:00')}:00`);
  const fim=new Date(`${m.dtFim}T${(m.hFim||'00:00')}:00`);
  let ms=fim-ini;
  if(isNaN(ms)||ms<0)ms=0;
  const totalMin=Math.round(ms/60000);
  return{totalMin,dias:Math.floor(totalMin/1440),horas:Math.floor((totalMin%1440)/60),min:totalMin%60};
}
function fmtDuracaoManut(totalMin){
  if(totalMin==null)return'—';
  const dias=Math.floor(totalMin/1440),horas=Math.floor((totalMin%1440)/60),min=totalMin%60;
  const partes=[];
  if(dias>0)partes.push(`${dias}d`);
  if(horas>0||dias>0)partes.push(`${horas}h`);
  partes.push(`${min}min`);
  return partes.join(' ');
}

function salvarManut(){
  const eqId=document.getElementById('manut-eq').value;
  const dtIni=document.getElementById('manut-dtini').value;
  const hIni=document.getElementById('manut-hini').value;
  if(!eqId||!dtIni||!hIni){toast('Selecione equipamento, data e hora de início!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM'};
  DB.manuts=[{
    id:uid(),eqId,eqMod:eq.mod,eqEmp:eq.emp,
    dtIni,hIni,obsIni:document.getElementById('manut-obs').value.trim(),
    dtFim:null,hFim:null,obsFim:'',
    status:'aberta',ts:new Date().toISOString()
  },...DB.manuts];
  document.getElementById('manut-obs').value='';
  fillManutSel();renderManutList();
  toast(`Manutenção iniciada — ${eq.mod}`);
  autoSyncGitHub();
}

function abrirModalManutFim(id){
  const m=DB.manuts.find(x=>x.id===id);if(!m)return;
  document.getElementById('manut-fim-id').value=m.id;
  document.getElementById('manut-fim-info').innerHTML=
    `<div class="ii"><label>Equipamento</label><span class="obra">${esc(m.eqMod)}</span></div>`+
    `<div class="ii"><label>Início da manutenção</label><span>${fmtDate(m.dtIni)} às ${esc(m.hIni)}</span></div>`+
    (m.obsIni?`<div class="ii"><label>Observação inicial</label><span>${esc(m.obsIni)}</span></div>`:'');
  const n=new Date();
  document.getElementById('manut-dtfim').value=todayISO();
  document.getElementById('manut-hfim').value=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
  document.getElementById('manut-obsfim').value='';
  abrirModalA11y('modal-manut');
}
function fecharModalManut(){fecharModalA11y('modal-manut');}
function salvarFimManut(){
  const id=document.getElementById('manut-fim-id').value;
  const dtFim=document.getElementById('manut-dtfim').value;
  const hFim=document.getElementById('manut-hfim').value;
  if(!dtFim||!hFim){toast('Informe a data e a hora do fim!','err');return;}
  const m=DB.manuts.find(x=>x.id===id);if(!m)return;
  const testeDur=calcDuracaoManut({...m,dtFim,hFim});
  if(new Date(`${dtFim}T${hFim}:00`)<new Date(`${m.dtIni}T${m.hIni}:00`)){
    toast('A data/hora do fim não pode ser antes do início!','err');return;
  }
  DB.manuts=DB.manuts.map(x=>x.id===id?{
    ...x,dtFim,hFim,obsFim:document.getElementById('manut-obsfim').value.trim(),status:'fechada'
  }:x);
  fecharModalManut();renderManutList();
  toast(`Manutenção concluída — tempo parado: ${fmtDuracaoManut(testeDur.totalMin)}`);
  autoSyncGitHub();
}
function reabrirManut(id){
  if(!confirm('Reabrir esta manutenção? A data/hora de fim registrada será removida.'))return;
  DB.manuts=DB.manuts.map(x=>x.id===id?{...x,dtFim:null,hFim:null,status:'aberta'}:x);
  renderManutList();toast('Manutenção reaberta.');
}
function excluirManut(id){
  if(!confirm('Excluir este registro de manutenção?'))return;
  DB.manuts=DB.manuts.filter(x=>x.id!==id);
  fillManutSel();renderManutList();toast('Excluído.');
}

function renderManutList(){
  const el=document.getElementById('manut-list');if(!el)return;
  fillManutSel();
  const filEq=document.getElementById('manut-fil-eq')?.value||'';
  let ms=[...DB.manuts];
  if(filEq)ms=ms.filter(m=>m.eqId===filEq);
  ms.sort((a,b)=>(b.dtIni+b.hIni).localeCompare(a.dtIni+a.hIni));

  const abertas=ms.filter(m=>m.status==='aberta');
  const fechadas=ms.filter(m=>m.status==='fechada');
  const totalMinParado=fechadas.reduce((s,m)=>s+(calcDuracaoManut(m)?.totalMin||0),0);
  const svA=document.getElementById('manut-sv-aberta');if(svA)svA.textContent=abertas.length;
  const svF=document.getElementById('manut-sv-fechada');if(svF)svF.textContent=fechadas.length;
  const svT=document.getElementById('manut-sv-total');if(svT)svT.textContent=fmtDuracaoManut(totalMinParado);

  if(!ms.length){
    el.innerHTML='<div class="empty"><div class="ei">🔧</div><p>Nenhuma manutenção registrada'+(filEq?' para este equipamento':'')+'.</p></div>';
    return;
  }

  el.innerHTML=ms.map(m=>{
    const dur=calcDuracaoManut(m);
    const aberta=m.status==='aberta';
    return`<div class="card" style="margin-bottom:10px;border-left:4px solid ${aberta?'var(--red)':'var(--ok, #1a9e5c)'}">
      <div class="ct" style="display:flex;align-items:center;gap:8px">
        🔧 ${esc(m.eqMod)}
        <span style="margin-left:auto;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:${aberta?'rgba(220,50,50,.12)':'rgba(26,158,92,.12)'};color:${aberta?'var(--red)':'var(--ok,#1a9e5c)'}">${aberta?'⏳ Em andamento':'✅ Concluída'}</span>
      </div>
      <div class="info-resumo" style="margin:8px 0">
        <div class="ii"><label>Início</label><span>${fmtDate(m.dtIni)} às ${esc(m.hIni)}</span></div>
        <div class="ii"><label>Fim</label><span>${m.dtFim?`${fmtDate(m.dtFim)} às ${esc(m.hFim)}`:'—'}</span></div>
        <div class="ii"><label>Tempo parado</label><span class="obra">${aberta?'—':fmtDuracaoManut(dur.totalMin)}</span></div>
        ${m.obsIni?`<div class="ii"><label>Observação (início)</label><span>${esc(m.obsIni)}</span></div>`:''}
        ${m.obsFim?`<div class="ii"><label>Observação (fim)</label><span>${esc(m.obsFim)}</span></div>`:''}
      </div>
      <div class="btn-row">
        ${aberta
          ?`<button class="btn btn-ok" onclick="abrirModalManutFim('${m.id}')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>Finalizar</button>`
          :`<button class="btn btn-ghost" onclick="reabrirManut('${m.id}')">↺ Reabrir</button>`}
        <button class="btn btn-ghost" onclick="excluirManut('${m.id}')" style="color:var(--red)">🗑 Excluir</button>
      </div>
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════════════════════════
   MÓDULO: CHEGADA/SAÍDA DA OBRA (registros independentes,
   com horímetro e nível de combustível)
   ══════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════
   MÓDULO: ABASTECIMENTO DE EQUIPAMENTO
   ══════════════════════════════════════════════════════════ */
const ABAST_LABEL={diesel:'Diesel',gasolina:'Gasolina',alcool:'Álcool'};

function autoObraAbast(){
  const eqId=document.getElementById('abast-eq').value;
  document.getElementById('abast-obra').value=DB.eqs.find(e=>e.id===eqId)?.obra||'';
}

function fillAbastSel(){
  const opts='<option value="">— Selecione —</option>'+
    DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  const sel=document.getElementById('abast-eq');
  if(sel){const cur=sel.value;sel.innerHTML=opts;if(cur)sel.value=cur;}

  const selFil=document.getElementById('abast-fil-eq');
  if(selFil){
    const cur=selFil.value;
    const eqIds=new Set(DB.abasts.map(a=>a.eqId));
    const eqsComAbast=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selFil.innerHTML='<option value="">Todos os equipamentos</option>'+
      eqsComAbast.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
    selFil.value=cur||'';
  }

  const selFilObra=document.getElementById('abast-fil-obra');
  if(selFilObra){
    const cur=selFilObra.value;
    const obrasComAbast=[...new Set(DB.abasts.map(a=>a.obra).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    selFilObra.innerHTML='<option value="">Todas as obras</option>'+
      obrasComAbast.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('');
    selFilObra.value=cur||'';
  }

  if(!document.getElementById('abast-dt').value)document.getElementById('abast-dt').value=todayISO();
}

function salvarAbast(){
  const eqId=document.getElementById('abast-eq').value;
  const dt=document.getElementById('abast-dt').value;
  const lt=parseFloat(document.getElementById('abast-lt').value);
  const tipo=document.getElementById('abast-tipo').value;
  if(!eqId){toast('Selecione o equipamento!','err');return;}
  if(!dt){toast('Informe a data!','err');return;}
  if(!lt||lt<=0){toast('Informe o total abastecido (litros)!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM',obra:''};
  DB.abasts=[{
    id:uid(),eqId,eqMod:eq.mod,eqEmp:eq.emp,obra:eq.obra||'',
    data:dt,litros:lt,tipo,ts:new Date().toISOString()
  },...DB.abasts];
  document.getElementById('abast-lt').value='';
  fillAbastSel();renderAbastList();
  toast(`Abastecimento registrado — ${eq.mod} (${lt} L)`);
  autoSyncGitHub();
}

function excluirAbast(id){
  if(!confirm('Excluir este registro de abastecimento?'))return;
  DB.abasts=DB.abasts.filter(x=>x.id!==id);
  fillAbastSel();renderAbastList();toast('Excluído.');
}

function renderAbastList(){
  const el=document.getElementById('abast-list');if(!el)return;
  fillAbastSel();
  const filEq=document.getElementById('abast-fil-eq')?.value||'';
  const filObra=document.getElementById('abast-fil-obra')?.value||'';
  const filTipo=document.getElementById('abast-fil-tipo')?.value||'';

  let as=[...DB.abasts];
  if(filEq)as=as.filter(a=>a.eqId===filEq);
  if(filObra)as=as.filter(a=>a.obra===filObra);
  if(filTipo)as=as.filter(a=>a.tipo===filTipo);
  as.sort((a,b)=>b.data.localeCompare(a.data)||b.ts.localeCompare(a.ts));

  const sums=document.querySelector('#abast-sums .sc:nth-child(1) .sv');
  if(sums)sums.textContent=as.length;
  const totalLt=as.reduce((s,a)=>s+(a.litros||0),0);
  const totDiesel=as.filter(a=>a.tipo==='diesel').reduce((s,a)=>s+(a.litros||0),0);
  const totGas=as.filter(a=>a.tipo==='gasolina').reduce((s,a)=>s+(a.litros||0),0);
  const totAlc=as.filter(a=>a.tipo==='alcool').reduce((s,a)=>s+(a.litros||0),0);
  const svT=document.getElementById('abast-sv-total');if(svT)svT.textContent=`${totalLt} L`;
  const svD=document.getElementById('abast-sv-diesel');if(svD)svD.textContent=`${totDiesel} L`;
  const svG=document.getElementById('abast-sv-gasolina');if(svG)svG.textContent=`${totGas} L`;
  const svA=document.getElementById('abast-sv-alcool');if(svA)svA.textContent=`${totAlc} L`;

  if(!as.length){
    el.innerHTML='<div class="empty"><div class="ei">⛽</div><p>Nenhum abastecimento registrado'+((filEq||filObra||filTipo)?' para este filtro':'')+'.</p></div>';
    return;
  }

  el.innerHTML=as.map(a=>{
    return`<div class="card" style="margin-bottom:10px;border-left:4px solid var(--bluB)">
      <div class="ct" style="display:flex;align-items:center;gap:8px">
        ⛽ ${esc(a.eqMod)}
        <span style="margin-left:auto;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:rgba(26,58,138,.1);color:var(--bluB)">${ABAST_LABEL[a.tipo]||a.tipo}</span>
      </div>
      <div class="info-resumo" style="margin:8px 0">
        <div class="ii"><label>Data</label><span>${fmtDate(a.data)}</span></div>
        <div class="ii"><label>Obra</label><span class="obra">${esc(a.obra||'—')}</span></div>
        <div class="ii"><label>Total abastecido</label><span class="obra">${a.litros} L</span></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-ghost" onclick="excluirAbast('${a.id}')" style="color:var(--red)">🗑 Excluir</button>
      </div>
    </div>`;
  }).join('');
}

const COMBUST_LABEL={cheio:'🟢 Cheio','3/4':'🟢 3/4','1/2':'🟡 1/2','1/4':'🟠 1/4',reserva:'🔴 Reserva'};

function movSetTipo(v){
  document.getElementById('mov-tipo').value=v;
  document.querySelectorAll('#mov-tipo-seg .seg-btn').forEach(b=>b.classList.toggle('active',b.dataset.v===v));
}

function fillMovSel(){
  const opts='<option value="">— Selecione —</option>'+
    DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  const sel=document.getElementById('mov-eq');
  if(sel){const cur=sel.value;sel.innerHTML=opts;if(cur)sel.value=cur;}
  const selFil=document.getElementById('mov-fil-eq');
  if(selFil){
    const cur=selFil.value;
    const eqIds=new Set(DB.movObra.map(m=>m.eqId));
    const eqsComMov=DB.eqs.filter(e=>eqIds.has(e.id)).sort((a,b)=>(a.mod||'').localeCompare(b.mod||'','pt-BR'));
    selFil.innerHTML='<option value="">Todos os equipamentos</option>'+
      eqsComMov.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
    selFil.value=cur||'';
  }
  if(!document.getElementById('mov-dt').value)document.getElementById('mov-dt').value=todayISO();
  if(!document.getElementById('mov-hora').value){
    const n=new Date();document.getElementById('mov-hora').value=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
  }
}

function salvarMovObra(){
  const eqId=document.getElementById('mov-eq').value;
  const dt=document.getElementById('mov-dt').value;
  const hora=document.getElementById('mov-hora').value;
  const horimetro=document.getElementById('mov-horim').value;
  if(!eqId||!dt||!hora){toast('Selecione equipamento, data e hora!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM'};
  const tipo=document.getElementById('mov-tipo').value;
  const diaria=document.getElementById('mov-diaria').checked;
  DB.movObra=[{
    id:uid(),eqId,eqMod:eq.mod,eqEmp:eq.emp,tipo,
    dt,hora,horimetro:horimetro||'',combustivel:document.getElementById('mov-combust').value,
    diaria,obs:document.getElementById('mov-obs').value.trim(),ts:new Date().toISOString()
  },...DB.movObra];
  document.getElementById('mov-horim').value='';
  document.getElementById('mov-obs').value='';
  document.getElementById('mov-diaria').checked=true;
  fillMovSel();renderMovList();
  toast(`${tipo==='saida'?'Saída':'Chegada'} registrada — ${eq.mod}`);
  autoSyncGitHub();
}

function excluirMov(id){
  if(!confirm('Excluir este registro de movimentação?'))return;
  DB.movObra=DB.movObra.filter(x=>x.id!==id);
  fillMovSel();renderMovList();toast('Excluído.');
}
function abrirEditMov(id){
  const m=DB.movObra.find(x=>x.id===id);if(!m)return;
  const sel=document.getElementById('edt-mov-eq');
  sel.innerHTML=DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  document.getElementById('edt-mov-id').value=m.id;
  sel.value=m.eqId;
  document.getElementById('edt-mov-tipo').value=m.tipo;
  document.getElementById('edt-mov-dt').value=m.dt;
  document.getElementById('edt-mov-hora').value=m.hora;
  document.getElementById('edt-mov-horim').value=m.horimetro||'';
  document.getElementById('edt-mov-combust').value=m.combustivel||'cheio';
  document.getElementById('edt-mov-obs').value=m.obs||'';
  document.getElementById('edt-mov-diaria').checked=m.diaria!==false;
  abrirModalA11y('modal-mov');
}
function fecharModalMov(){fecharModalA11y('modal-mov');}
function salvarEdicaoMov(){
  const id=document.getElementById('edt-mov-id').value;
  const eqId=document.getElementById('edt-mov-eq').value;
  const dt=document.getElementById('edt-mov-dt').value;
  const hora=document.getElementById('edt-mov-hora').value;
  if(!eqId||!dt||!hora){toast('Selecione equipamento, data e hora!','err');return;}
  const eq=DB.eqs.find(x=>x.id===eqId)||{mod:'—',emp:'CTM'};
  DB.movObra=DB.movObra.map(m=>m.id===id?{
    ...m,eqId,eqMod:eq.mod,eqEmp:eq.emp,
    tipo:document.getElementById('edt-mov-tipo').value,
    dt,hora,
    horimetro:document.getElementById('edt-mov-horim').value||'',
    combustivel:document.getElementById('edt-mov-combust').value,
    diaria:document.getElementById('edt-mov-diaria').checked,
    obs:document.getElementById('edt-mov-obs').value.trim()
  }:m);
  fecharModalMov();fillMovSel();renderMovList();toast('Movimentação atualizada!');
  autoSyncGitHub();
}

function renderMovList(){
  const el=document.getElementById('mov-list');if(!el)return;
  fillMovSel();
  const filEq=document.getElementById('mov-fil-eq')?.value||'';
  let ms=[...DB.movObra];
  if(filEq)ms=ms.filter(m=>m.eqId===filEq);
  ms.sort((a,b)=>(b.dt+b.hora).localeCompare(a.dt+a.hora));

  if(!ms.length){
    el.innerHTML='<div class="empty"><div class="ei">🚚</div><p>Nenhuma movimentação registrada'+(filEq?' para este equipamento':'')+'.</p></div>';
    return;
  }

  // Para mostrar a diferença de horímetro em relação ao registro anterior do MESMO equipamento
  const porEq={};
  [...ms].sort((a,b)=>(a.dt+a.hora).localeCompare(b.dt+b.hora)).forEach(m=>{
    const h=parseFloat(m.horimetro);
    if(!isNaN(h)&&porEq[m.eqId]!=null){
      m._diffHorim=(h-porEq[m.eqId]).toFixed(1);
    }
    if(!isNaN(h))porEq[m.eqId]=h;
  });

  el.innerHTML=ms.map(m=>{
    const saida=m.tipo==='saida';
    return`<div class="card" style="margin-bottom:10px;border-left:4px solid ${saida?'var(--blu,#2550cc)':'var(--ok,#1a9e5c)'}">
      <div class="ct" style="display:flex;align-items:center;gap:8px">
        ${saida?'⬅️':'➡️'} ${esc(m.eqMod)}
        <span style="margin-left:auto;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:${saida?'rgba(37,80,204,.12)':'rgba(26,158,92,.12)'};color:${saida?'var(--bluB,#2550cc)':'var(--ok,#1a9e5c)'}">${saida?'Saída da Obra':'Chegada na Obra'}</span>
      </div>
      <div class="info-resumo" style="margin:8px 0">
        <div class="ii"><label>Data/Hora</label><span>${fmtDate(m.dt)} às ${esc(m.hora)}</span></div>
        <div class="ii"><label>Horímetro</label><span class="obra">${m.horimetro?esc(m.horimetro)+' h':'—'}${m._diffHorim!=null?` <span style="font-weight:400;color:var(--mu)">(${m._diffHorim>=0?'+':''}${m._diffHorim}h desde o último)</span>`:''}</span></div>
        <div class="ii"><label>Combustível</label><span>${COMBUST_LABEL[m.combustivel]||m.combustivel}</span></div>
        ${m.obs?`<div class="ii"><label>Observação</label><span>${esc(m.obs)}</span></div>`:''}
        <div class="ii"><label>Diária</label><span>${m.diaria!==false?'✅ Conta':'➖ Não conta'}</span></div>
      </div>
      <div class="btn-row">
        <button class="btn btn-edit" onclick="abrirEditMov('${m.id}')">✎ Editar</button>
        <button class="btn btn-ghost" onclick="excluirMov('${m.id}')" style="color:var(--red)">🗑 Excluir</button>
      </div>
    </div>`;
  }).join('');
}
