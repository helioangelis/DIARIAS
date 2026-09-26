/* ══ DB STATUS ════════════════════════════════════════════ */
function updateDBStatus(){
  const ne=DB.eqs.length,nl=DB.lans.length,nf=DB.func.length,nd=DB.diarias.length,nr=DB.refLans.length,nra=DB.rdoAtv.length,nrl=DB.rdoLans.length,no=DB.obras.length,nori=DB.origens.length,ntr=DB.transpLans.length;
  const ce=document.getElementById('cnt-eqs'),cl=document.getElementById('cnt-lans');
  if(ce)ce.textContent=ne;if(cl)cl.textContent=nl;
  const cf=document.getElementById('cnt-func'),cd=document.getElementById('cnt-diarias');
  if(cf)cf.textContent=nf;if(cd)cd.textContent=nd;
  const co=document.getElementById('cnt-obras');if(co)co.textContent=no;
  const al=document.getElementById('alert-empty');
  if(al)al.className='alert-empty'+(ne===0&&nl===0&&nf===0&&nd===0&&nr===0&&nrl===0?' show':'');
  const lt=document.getElementById('live-txt');
  if(lt)lt.textContent=(nl+nr+nrl+ntr)+' reg.';
  const bB=document.getElementById('nb-cnt'),bT=document.getElementById('tnb-cnt');
  if(bB){bB.textContent=ne;bB.className='nbadge'+(ne>0?' visible':'');}
  if(bT)bT.textContent=ne;
  const bBf=document.getElementById('nb-cnt-f'),bTf=document.getElementById('tnb-cnt-f');
  if(bBf){bBf.textContent=nf;bBf.className='nbadge'+(nf>0?' visible':'');}
  if(bTf)bTf.textContent=nf;
  const bBr=document.getElementById('nb-cnt-rdo'),bTr=document.getElementById('tnb-cnt-rdo');
  if(bBr){bBr.textContent=nra;bBr.className='nbadge'+(nra>0?' visible':'');}
  if(bTr)bTr.textContent=nra;
  const bBo=document.getElementById('nb-cnt-obras'),bTo=document.getElementById('tnb-cnt-obras');
  if(bBo){bBo.textContent=no;bBo.className='nbadge'+(no>0?' visible':'');}
  if(bTo)bTo.textContent=no;
  // badge origens no módulo transporte
  const bOrig=document.getElementById('tnb-cnt-orig');
  if(bOrig)bOrig.textContent=nori;
}

/* ══ EXPORT/IMPORT ════════════════════════════════════════ */
function exportData(){
  const eqs=DB.eqs,lans=DB.lans,func=DB.func,diarias=DB.diarias,rest=DB.restaurante,refLans=DB.refLans,rdoAtv=DB.rdoAtv,rdoLans=DB.rdoLans,obras=DB.obras,origens=DB.origens,transpLans=DB.transpLans,manuts=DB.manuts,movObra=DB.movObra,transpSimples=DB.transpSimples,abasts=DB.abasts,matMov=DB.matMov;
  if(!eqs.length&&!lans.length&&!func.length&&!diarias.length&&!rest&&!refLans.length&&!rdoAtv.length&&!rdoLans.length&&!obras.length&&!origens.length&&!transpLans.length&&!manuts.length&&!movObra.length&&!transpSimples.length&&!abasts.length&&!matMov.length){toast('Nenhum dado para exportar!','err');return;}
  const blob=new Blob([JSON.stringify({versao:'1.8',app:'CTM-Gestao-V13',exportadoEm:new Date().toISOString(),equipamentos:eqs,lancamentos:lans,funcionarios:func,diarias:diarias,restaurante:rest,refLans:refLans,rdoAtv:rdoAtv,rdoLans:rdoLans,obras:obras,origens:origens,transpLans:transpLans,manuts:manuts,movObra:movObra,transpSimples:transpSimples,abasts:abasts,matMov:matMov},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=`CTM-backup-${todayISO()}.json`;
  document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
  toast(`Backup salvo: ${eqs.length} equip. · ${lans.length} lanç. · ${func.length} func. · ${diarias.length} diárias · ${refLans.length} refeiç. · ${rdoLans.length} viagens · ${transpLans.length} transp. · ${manuts.length} manut. · ${movObra.length} mov. · ${transpSimples.length} transp.simples · ${abasts.length} abastec. · ${matMov.length} mat.cheg/saída`);
}
function importData(){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=(e)=>{
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{
      try{
        const d=JSON.parse(ev.target.result);
        if(!d.equipamentos||!d.lancamentos){toast('Arquivo inválido!','err');return;}
        const func=d.funcionarios||[],diarias=d.diarias||[],refLans=d.refLans||[],rdoAtv=d.rdoAtv||[],rdoLans=d.rdoLans||[],obras=d.obras||[],origens=d.origens||[],transpLans=d.transpLans||[],manuts=d.manuts||[],movObra=d.movObra||[],transpSimples=d.transpSimples||[],abasts=d.abasts||[],matMov=d.matMov||[];
        if(!confirm(`Importar backup?\n• ${d.equipamentos.length} equipamento(s)\n• ${d.lancamentos.length} lançamento(s)\n• ${func.length} funcionário(s)\n• ${diarias.length} diária(s)\n• ${refLans.length} refeição(ões)\n• ${rdoLans.length} viagem(ns)\n• ${obras.length} obra(s)\n• ${transpLans.length} ticket(s) de transporte\n• ${manuts.length} manutenção(ões)\n• ${movObra.length} movimentação(ões) de obra\n• ${transpSimples.length} transporte(s) simples\n• ${abasts.length} abastecimento(s)\n• ${matMov.length} mov. de material na obra\n\nOs dados atuais serão substituídos.`))return;
        localStorage.setItem('ctm_eqs',JSON.stringify(d.equipamentos));
        localStorage.setItem('ctm_lans',JSON.stringify(d.lancamentos));
        localStorage.setItem('ctm_func',JSON.stringify(func));
        localStorage.setItem('ctm_diarias',JSON.stringify(diarias));
        localStorage.setItem('ctm_restaurante',JSON.stringify(d.restaurante||null));
        localStorage.setItem('ctm_reflans',JSON.stringify(refLans));
        localStorage.setItem('ctm_rdoatv',JSON.stringify(rdoAtv));
        localStorage.setItem('ctm_rdolans',JSON.stringify(rdoLans));
        localStorage.setItem('ctm_obras',JSON.stringify(obras));
        localStorage.setItem('ctm_origens',JSON.stringify(origens));
        localStorage.setItem('ctm_transplane',JSON.stringify(transpLans));
        localStorage.setItem('ctm_manuts',JSON.stringify(manuts));
        localStorage.setItem('ctm_movobra',JSON.stringify(movObra));
        localStorage.setItem('ctm_transpsimples',JSON.stringify(transpSimples));
        localStorage.setItem('ctm_abasts',JSON.stringify(abasts));
        localStorage.setItem('ctm_matmov',JSON.stringify(matMov));
        atualizarTudoPosRestauracao();
        toast(`Backup carregado: ${d.equipamentos.length} equip. · ${d.lancamentos.length} lanç. · ${transpLans.length} transp. · ${manuts.length} manut. · ${movObra.length} mov. · ${transpSimples.length} transp.simples · ${abasts.length} abastec. · ${matMov.length} mat.cheg/saída`);
      }catch{toast('Erro ao ler o arquivo!','err');}
    };
    reader.readAsText(file);
  };
  document.body.appendChild(input);input.click();document.body.removeChild(input);
}

/* ══ COLUNAS ══════════════════════════════════════════════ */
const COLS=[
  {id:'emp', label:'🏢 Empresa',        ths:['Empresa'],          def:false},
  {id:'ini', label:'⏱ Início/Término', ths:['Início','Término'], def:true},
  {id:'tot', label:'🕐 Total Horas',    ths:['Total h'],          def:true},
  {id:'nrm', label:'🕘 Hora Normal',    ths:['H. Normal'],        def:true},
  {id:'ext', label:'⏱ Horas Extras',   ths:['Extras'],           def:true},
  {id:'par', label:'⏸ Hora Parada',    ths:['Parada'],           def:true},
  {id:'ref', label:'🍽 Refeição',       ths:['Refeiç.'],          def:true},
  {id:'man', label:'🔧 Manutenção',     ths:['Manut.'],           def:true},
  {id:'ali', label:'🍱 Alimentação',    ths:['Alim.'],            def:true},
  {id:'dis', label:'⏺ À Disposição',   ths:['À Disp.'],          def:true},
  {id:'efe', label:'✅ Hrs. Efetivas',  ths:['Efetivas'],         def:true},
  {id:'abs', label:'⛽ Abastecimento',  ths:['Abast.'],           def:true},
];
const PRESETS={
  all:   COLS.map(c=>c.id),
  none:  [],
  horas: ['ini','tot','nrm','ext','dis','efe'],
  resumo:['ini','tot','ext','dis','efe','abs'],
};

function renderColSelector(){
  const saved=JSON.parse(localStorage.getItem('ctm_cols')||'null');
  const grid=document.getElementById('col-grid');if(!grid)return;
  grid.innerHTML=COLS.map(c=>{
    const checked=(saved===null)?c.def:(saved[c.id]!==undefined?saved[c.id]:c.def);
    return`<label class="col-chk${checked?' on':''}" id="lbl-${c.id}" onclick="toggleCol('${c.id}')">
      <input type="checkbox" id="col-${c.id}" ${checked?'checked':''} onclick="event.stopPropagation();toggleCol('${c.id}')">
      ${c.label}
    </label>`;
  }).join('');
}
function toggleCol(id){
  const cb=document.getElementById('col-'+id),lbl=document.getElementById('lbl-'+id);
  cb.checked=!cb.checked;lbl.className='col-chk'+(cb.checked?' on':'');
  saveColPrefs();
}
function saveColPrefs(){
  const p={};COLS.forEach(c=>{const el=document.getElementById('col-'+c.id);if(el)p[c.id]=el.checked;});
  localStorage.setItem('ctm_cols',JSON.stringify(p));
}
function setPreset(key){
  const active=PRESETS[key]||[];
  COLS.forEach(c=>{
    const cb=document.getElementById('col-'+c.id),lbl=document.getElementById('lbl-'+c.id);
    if(cb&&lbl){cb.checked=active.includes(c.id);lbl.className='col-chk'+(cb.checked?' on':'');}
  });
  saveColPrefs();renderRel();
}
function getActiveCols(){
  return COLS.filter(c=>{const el=document.getElementById('col-'+c.id);return!el||el.checked;}).map(c=>c.id);
}

/* ══ TABLE BUILDERS ═══════════════════════════════════════ */
function buildTHead(ac){
  let ths='<th>Data</th><th>Equipamento</th>';
  ac.forEach(id=>{const col=COLS.find(c=>c.id===id);if(col)col.ths.forEach(t=>{ths+=`<th${id==='tot'?' class="th-tot"':''}>${t}</th>`;});});
  return`<tr>${ths}<th></th></tr>`;
}
function buildTRow(l,ac){
  const fracTag=l.frac?'<span class="frac-tag">Frac.</span>':'';
  let tds=`<td><strong>${fmtDate(l.dt)}</strong>${fracTag}</td><td>${esc(l.mod)}</td>`;
  if(ac.includes('emp')) tds+=`<td class="td-par">${esc(l.emp)}</td>`;
  if(ac.includes('ini')) tds+=`<td>${l.ini||'—'}</td><td>${l.ter||'—'}</td>`;
  if(ac.includes('tot')) tds+=`<td class="td-tot">${l.tot||'—'}</td>`;
  if(ac.includes('nrm')) tds+=`<td>${l.tot?'09h 00m':'—'}</td>`;
  if(ac.includes('ext')) tds+=`<td class="td-tot">${l.extra&&l.extra!=='0'?l.extra:(l.tot?'00h 00m':'—')}</td>`;
  if(ac.includes('par')) tds+=`<td class="td-par">${l.par||0}h</td>`;
  if(ac.includes('ref')) tds+=`<td class="td-par">${l.ref||0}h</td>`;
  if(ac.includes('man')) tds+=`<td class="td-par">${l.man||0}h</td>`;
  if(ac.includes('ali')) tds+=`<td class="td-par">${l.ali||0}h</td>`;
  if(ac.includes('dis')) tds+=`<td class="td-dis">${l.dis||0}h</td>`;
  if(ac.includes('efe')) tds+=`<td class="td-efe">${l.efe||'—'}</td>`;
  if(ac.includes('abs')) tds+=`<td>${l.abs||0} L</td>`;
  tds+=`<td style="white-space:nowrap"><button class="btn btn-edit btn-sm" onclick="abrirEditLan('${l.id}')">✎</button> <button class="btn btn-er btn-sm" onclick="deletarLan('${l.id}')">✕</button></td>`;
  return`<tr>${tds}</tr>`;
}
function buildTFoot(ac,lans,totH,totEfe,totAbs,tPar,tRef,tMan,tAli,totDis,totExtra){
  let span=2;
  if(ac.includes('emp'))span++;if(ac.includes('ini'))span+=2;
  let tds=`<td colspan="${span}" style="color:var(--red)">TOTAL — ${lans.length} reg.</td>`;
  if(ac.includes('tot'))tds+=`<td class="td-tot">${fmtH(totH)}</td>`;
  if(ac.includes('nrm')){const qtdNrm=lans.filter(l=>l.tot&&!ehFimDeSemana(l.dt)).length;tds+=`<td>${qtdNrm?fmtH(qtdNrm*NORMAL_H):'—'}</td>`;}
  if(ac.includes('ext'))tds+=`<td class="td-tot">${fmtH(totExtra||0)}</td>`;
  if(ac.includes('par'))tds+=`<td class="td-par">${tPar.toFixed(1)}h</td>`;
  if(ac.includes('ref'))tds+=`<td class="td-par">${tRef.toFixed(1)}h</td>`;
  if(ac.includes('man'))tds+=`<td class="td-par">${tMan.toFixed(1)}h</td>`;
  if(ac.includes('ali'))tds+=`<td class="td-par">${tAli.toFixed(1)}h</td>`;
  if(ac.includes('dis'))tds+=`<td class="td-dis">${totDis.toFixed(1)}h</td>`;
  if(ac.includes('efe'))tds+=`<td class="td-efe">${fmtH(totEfe)}</td>`;
  if(ac.includes('abs'))tds+=`<td>${totAbs.toFixed(0)} L</td>`;
  return`<tr>${tds}<td></td></tr>`;
}
function buildCard(l,ac){
  const fracTag=l.frac?'<span class="frac-tag">Fracionado</span>':'';
  let body='';
  if(ac.includes('ini'))  body+=`<div class="rel-row"><span class="rel-lbl">Início / Término</span><span class="rel-val">${l.ini||'—'} → ${l.ter||'—'}</span></div>`;
  if(ac.includes('tot'))  body+=`<div class="rel-row"><span class="rel-lbl">Total de Horas</span><span class="rel-val TOT">${l.tot||'—'}</span></div>`;
  if(ac.includes('nrm')&&l.tot)  body+=`<div class="rel-row"><span class="rel-lbl">Hora Normal</span><span class="rel-val">09h 00m</span></div>`;
  if(ac.includes('ext')&&l.tot)  body+=`<div class="rel-row"><span class="rel-lbl">Horas Extras</span><span class="rel-val bl">${l.extra&&l.extra!=='0'?l.extra:'00h 00m'}</span></div>`;
  if(ac.includes('efe'))  body+=`<div class="rel-row"><span class="rel-lbl">Horas Efetivas</span><span class="rel-val ok">${l.efe||'—'}</span></div>`;
  if(ac.includes('dis')&&(parseFloat(l.dis)||0)>0) body+=`<div class="rel-row"><span class="rel-lbl">À Disposição</span><span class="rel-val bl">${l.dis||0}h</span></div>`;
  const showPR=ac.includes('par')||ac.includes('ref');
  if(showPR)body+=`<div class="rel-row"><span class="rel-lbl">Parada / Refeição</span><span class="rel-val">${ac.includes('par')?l.par||0:'-'}h / ${ac.includes('ref')?l.ref||0:'-'}h</span></div>`;
  const showMA=ac.includes('man')||ac.includes('ali');
  if(showMA)body+=`<div class="rel-row"><span class="rel-lbl">Manut. / Aliment.</span><span class="rel-val">${ac.includes('man')?l.man||0:'-'}h / ${ac.includes('ali')?l.ali||0:'-'}h</span></div>`;
  if(ac.includes('abs'))  body+=`<div class="rel-row"><span class="rel-lbl">Abastecimento</span><span class="rel-val">${l.abs||0} L</span></div>`;
  const empFt=ac.includes('emp')?`<span class="rel-emp">🏢 ${esc(l.emp)}</span>`:`<span></span>`;
  return`<div class="rel-card">
    <div class="rel-card-hd"><span class="rel-date">📅 ${fmtDate(l.dt)} ${fracTag}</span><span class="rel-equip">${esc(l.mod)}</span></div>
    <div class="rel-body">${body||'<p style="color:var(--mu);font-size:12px;text-align:center">Nenhum campo selecionado</p>'}</div>
    <div class="rel-card-ft">${empFt}<div style="display:flex;gap:6px"><button class="btn btn-edit btn-sm" onclick="abrirEditLan('${l.id}')">✎ Editar</button><button class="btn btn-er btn-sm" onclick="deletarLan('${l.id}')">✕ Excluir</button></div></div>
  </div>`;
}

/* ══ TOAST ════════════════════════════════════════════════ */
let _tt;
function toast(msg,type='ok'){
  const el=document.getElementById('toast');el.textContent=msg;el.className=`${type} show`;
  el.setAttribute('role',type==='err'?'alert':'status');
  clearTimeout(_tt);_tt=setTimeout(()=>el.classList.remove('show'),3200);
}

/* ══ ACESSIBILIDADE — MODAIS (foco, teclado, leitor de tela) ═
   Sistema único usado por todos os modais (.modal-bg e .gh-modal-bg):
   - trava o foco dentro do modal aberto (Tab / Shift+Tab)
   - fecha com a tecla Esc (exceto o modal de backup, que está em
     andamento e não deve ser fechado sem confirmação explícita)
   - devolve o foco ao elemento que abriu o modal, ao fechar
   - clique no fundo escurecido fecha o modal (mesma exceção)
══════════════════════════════════════════════════════════ */
let _modalFocoAnterior=null;
const FOCAVEIS_SEL='a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function abrirModalA11y(id){
  const modal=document.getElementById(id);
  if(!modal)return;
  _modalFocoAnterior=document.activeElement;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  const alvo=modal.querySelector(FOCAVEIS_SEL);
  if(alvo)setTimeout(()=>alvo.focus(),60);
}
function fecharModalA11y(id){
  const modal=document.getElementById(id);
  if(!modal)return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
  if(_modalFocoAnterior&&typeof _modalFocoAnterior.focus==='function'){
    _modalFocoAnterior.focus();_modalFocoAnterior=null;
  }
}
function _modalAberto(){
  return document.querySelector('.modal-bg.show, .gh-modal-bg.show');
}
document.addEventListener('keydown',e=>{
  const modal=_modalAberto();
  if(!modal)return;
  if(e.key==='Escape'){
    const fechar=modal.dataset.close;
    if(fechar&&typeof window[fechar]==='function'){e.preventDefault();window[fechar]();}
    return;
  }
  if(e.key!=='Tab')return;
  const focaveis=modal.querySelectorAll(FOCAVEIS_SEL);
  if(!focaveis.length)return;
  const primeiro=focaveis[0],ultimo=focaveis[focaveis.length-1];
  if(e.shiftKey&&document.activeElement===primeiro){e.preventDefault();ultimo.focus();}
  else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primeiro.focus();}
});
document.addEventListener('click',e=>{
  if(e.target.classList&&e.target.classList.contains('modal-bg')&&e.target.dataset.close){
    const fn=window[e.target.dataset.close];
    if(typeof fn==='function')fn();
  }
});

/* ══ ACESSIBILIDADE — ABAS (role=tab / tabpanel, teclado ◀▶) ═
   Aplica o padrão ARIA de abas aos grupos .tnb (desktop) e .nbt
   (mobile) já existentes, sem alterar o layout visual.
══════════════════════════════════════════════════════════ */
function configurarAbasA11y(){
  document.querySelectorAll('nav.topnav').forEach(nav=>nav.setAttribute('role','tablist'));
  document.querySelectorAll('[data-tab]').forEach(btn=>{
    btn.setAttribute('role','tab');
    btn.setAttribute('aria-selected',btn.classList.contains('active')?'true':'false');
  });
  document.querySelectorAll('.tab').forEach(panel=>panel.setAttribute('role','tabpanel'));
  // navegação por seta entre abas do mesmo grupo
  document.querySelectorAll('.topnav, .mod-bnav').forEach(group=>{
    group.addEventListener('keydown',e=>{
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
      const abas=[...group.querySelectorAll('[role="tab"]')];
      const i=abas.indexOf(document.activeElement);
      if(i===-1)return;
      e.preventDefault();
      const prox=e.key==='ArrowRight'?(i+1)%abas.length:(i-1+abas.length)%abas.length;
      abas[prox].focus();abas[prox].click();
    });
  });
}
/* Ativa uma aba de forma consistente nas duas barras (topo/rodapé), dentro
   do escopo da tela informada — corrige a aba ativa e o aria-selected nos
   dois conjuntos de botões ao mesmo tempo, evitando dessincronização. */
function _ativarAba(scopeSel,panelIdPrefix,id,scrollId){
  const root=document.querySelector(scopeSel);
  if(!root)return;
  root.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  root.querySelectorAll('[data-tab]').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-selected','false');});
  const painel=document.getElementById(panelIdPrefix+id);
  if(painel)painel.classList.add('active');
  root.querySelectorAll(`[data-tab="${id}"]`).forEach(b=>{b.classList.add('active');b.setAttribute('aria-selected','true');});
  if(scrollId){const sc=document.getElementById(scrollId);if(sc)sc.scrollTop=0;}
}

/* ══ SCREEN NAV ═══════════════════════════════════════════ */
const HDRS={
  home:        {title:'CTM',              sub:'Construtora Triângulo Mineiro',back:false},
  cadastros:   {title:'Cadastros',        sub:'Equipamentos, Funcionários, Obras e Atividades',back:true},
  maquinas:    {title:'Lançamentos',      sub:'Controle de Equipamentos',     back:true},
  funcctrl:    {title:'Funcionários',     sub:'Cadastro, diária e relatório', back:true},
  refeicao:    {title:'Refeições',        sub:'Controle de Alimentação',      back:true},
  rdo:         {title:'RDO',              sub:'Relatório Diário de Operações',back:true},
  transporte:  {title:'Transporte',       sub:'Controle de Transporte de Material',back:true},
};
const SEARCH_INDEX=[
  {label:'Chegada / Saída de Máquina',desc:'Registrar movimentação de entrada ou saída de equipamento na obra (com horímetro)',modulo:'maquinas',tab:'movEquip',fn:'showTab',kw:'chegada saida movimentacao horimetro obra entrada maquina equipamento'},
  {label:'Lançamento de Horas — Máquinas',desc:'Registrar horas trabalhadas (normal, fracionado ou horímetro)',modulo:'maquinas',tab:'lancamento',fn:'showTab',kw:'lancamento horas normal fracionado horimetro maquina equipamento trabalho'},
  {label:'Relatório de Máquinas',desc:'Relatório de horas e produtividade dos equipamentos',modulo:'maquinas',tab:'relatorio',fn:'showTab',kw:'relatorio maquinas horas equipamento'},
  {label:'Manutenção de Equipamento',desc:'Registrar início e fim de manutenção de um equipamento',modulo:'maquinas',tab:'manutencao',fn:'showTab',kw:'manutencao conserto oficina equipamento maquina'},
  {label:'Abastecimento',desc:'Registrar abastecimento de combustível de um equipamento',modulo:'maquinas',tab:'abastecimento',fn:'showTab',kw:'abastecimento combustivel diesel gasolina equipamento maquina'},
  {label:'Cadastro de Equipamentos',desc:'Cadastrar um novo equipamento ou máquina',modulo:'cadastros',tab:'cadEquip',fn:'showTabCad',kw:'cadastro equipamento maquina novo'},
  {label:'Cadastro de Obras',desc:'Cadastrar uma nova obra/local',modulo:'cadastros',tab:'cadObra',fn:'showTabCad',kw:'cadastro obra novo local'},
  {label:'Cadastro de Atividades',desc:'Cadastrar atividades usadas no RDO',modulo:'cadastros',tab:'cadAtv',fn:'showTabCad',kw:'cadastro atividade rdo'},
  {label:'Cadastro de Funcionários',desc:'Cadastrar um novo funcionário',modulo:'funcctrl',tab:'cadastro',fn:'showTabFC',kw:'cadastro funcionario novo pessoa'},
  {label:'Diária de Funcionário',desc:'Lançar a diária trabalhada de um funcionário',modulo:'funcctrl',tab:'diaria',fn:'showTabFC',kw:'diaria funcionario lancamento trabalho'},
  {label:'Diária de Máquina/Equipamento',desc:'Lançar a diária de uso de um equipamento',modulo:'funcctrl',tab:'diaria-maq',fn:'showTabFC',kw:'diaria maquina equipamento lancamento'},
  {label:'Relatório de Diárias',desc:'Relatório de diárias de funcionários ou máquinas',modulo:'funcctrl',tab:'relatorio',fn:'showTabFC',kw:'relatorio diaria funcionario maquina pagamento'},
  {label:'Cadastro de Restaurante',desc:'Cadastrar dados do restaurante/fornecedor de refeições',modulo:'refeicao',tab:'rCadastro',fn:'showTabR',kw:'restaurante cadastro refeicao fornecedor'},
  {label:'Lançamento de Refeições',desc:'Lançar almoço ou janta de um dia',modulo:'refeicao',tab:'rLancamento',fn:'showTabR',kw:'refeicao almoco janta lancamento comida'},
  {label:'Relatório de Refeições',desc:'Relatório de consumo de refeições por período',modulo:'refeicao',tab:'rRelatorio',fn:'showTabR',kw:'relatorio refeicao consumo almoco janta'},
  {label:'RDO — Diário de Obra',desc:'Lançamento diário de atividades e efetivo da obra',modulo:'rdo',kw:'rdo diario obra atividade efetivo'},
  {label:'Transporte de Material',desc:'Registro de tickets de transporte de material',modulo:'transporte',kw:'transporte ticket material peso caminhao'}
];
function normalizarBusca(s){
  return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function buscarFuncao(){
  const q=normalizarBusca(document.getElementById('app-search').value);
  const resEl=document.getElementById('app-search-results');
  if(!q){resEl.innerHTML='';window.__searchResults=null;return;}
  const achados=SEARCH_INDEX.filter(function(item){
    const texto=normalizarBusca(item.label+' '+item.desc+' '+item.kw);
    return texto.includes(q);
  });
  window.__searchResults=achados;
  if(!achados.length){resEl.innerHTML='<div class="empty" style="padding:14px"><div class="ei">🔎</div><p>Nenhuma função encontrada</p></div>';return;}
  resEl.innerHTML=achados.map(function(item,i){
    return '<div class="eqitem" style="cursor:pointer;margin-bottom:6px" onclick="irParaBusca('+i+')">'
      +'<div style="flex:1;min-width:0"><div class="eqname">'+esc(item.label)+'</div><div class="eqsub">'+esc(item.desc)+'</div></div>'
      +'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="flex-shrink:0;color:var(--mu)"><polyline points="9 18 15 12 9 6"/></svg>'
      +'</div>';
  }).join('');
}
function irParaBusca(i){
  const item=window.__searchResults&&window.__searchResults[i];
  if(!item)return;
  abrirModulo(item.modulo);
  if(item.tab&&item.fn){
    setTimeout(function(){
      const btn=document.querySelector('[data-tab="'+item.tab+'"]');
      if(typeof window[item.fn]==='function')window[item.fn](item.tab,btn,'t');
    },80);
  }
  document.getElementById('app-search').value='';
  document.getElementById('app-search-results').innerHTML='';
}
function abrirModulo(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+id).classList.add('active');
  updateHeader(id);
  if(id==='cadastros'){document.getElementById('cad-scroll').scrollTop=0;renderEqList();renderObraList();renderRdoAtvList();popularSelectsObra();}
  if(id==='maquinas'){document.getElementById('maq-scroll').scrollTop=0;popularSelectsObra();fillLanSel();renderEqList();}
  if(id==='funcctrl'){document.getElementById('funcctrl-scroll').scrollTop=0;popularSelectsObra();renderFuncList();fillDiaSel();renderDiaList();fillDiaMaqSel();renderDiaMaqList();}
  if(id==='refeicao'){document.getElementById('ref-scroll').scrollTop=0;carregarRestauranteForm();renderRefLanList();renderRefRelatorio();}
  if(id==='rdo'){
    document.getElementById('rdo-scroll').scrollTop=0;
    popularSelectsObra();
    renderRdoAtvList();fillRdoSels();
    if(!document.getElementById('rdo-lan-edit-id').value){
      if(!document.getElementById('rdo-lan-dt').value)document.getElementById('rdo-lan-dt').value=todayISO();
      renderRdoAtividadesTemp();renderRdoEfetivoTemp();
    }
  }
  if(id==='transporte'){
    document.getElementById('transp-scroll').scrollTop=0;
    renderOrigList();
    transpPopularSelects();
    renderTranspList();
    if(!document.getElementById('transp-dt').value)document.getElementById('transp-dt').value=todayISO();
  }
}
function voltarHome(){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-home').classList.add('active');
  updateHeader('home');
}
function updateHeader(id){
  const cfg=HDRS[id]||HDRS.home;
  document.getElementById('hdr-title').textContent=cfg.title;
  document.getElementById('hdr-sub').textContent=cfg.sub;
  let ex=document.getElementById('hdr-back');
  if(cfg.back){
    if(!ex){const b=document.createElement('button');b.id='hdr-back';b.className='btn-back';
      b.innerHTML='<svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>Início';
      b.onclick=voltarHome;document.getElementById('app-header').insertBefore(b,document.getElementById('app-header').firstChild);}
  }else{if(ex)ex.remove();}
}

/* ══ SUB-TAB NAV — CADASTROS GERAIS ═══════════════════════ */
function showTabCad(id,btn){
  _ativarAba('#screen-cadastros','tab-',id,'cad-scroll');
  if(id==='cadEquip'){renderEqList();popularSelectsObra();}
  
  if(id==='cadObra'){renderObraList();}
  if(id==='cadAtv'){renderRdoAtvList();}
}

/* ══ SUB-TAB NAV ══════════════════════════════════════════ */
function showTab(id,btn,type){
  _ativarAba('#screen-maquinas','tab-',id,'maq-scroll');
  if(id==='lancamento'){fillLanSel();renderLanList();}
  if(id==='relatorio'){renderColSelector();fillFilSel();renderRel();}
  if(id==='manutencao'){fillManutSel();renderManutList();}
  if(id==='movEquip'){fillMovSel();renderMovList();}
  if(id==='abastecimento'){fillAbastSel();renderAbastList();}
}

/* ══ SUB-TAB NAV — FUNCIONÁRIOS ═══════════════════════════ */
function showTabFC(id,btn,type){
  _ativarAba('#screen-funcctrl','tab-fc-',id,'funcctrl-scroll');
  if(id==='cadastro'){renderFuncList();}
  if(id==='diaria'){fillDiaSel();renderDiaList();}
  if(id==='diaria-maq'){fillDiaMaqSel();renderDiaMaqList();}
  if(id==='relatorio'){fillFilFunc();renderRelFunc();}
}

/* ══ CADASTRO ═════════════════════════════════════════════ */
function cadastrar(){
  const mod=document.getElementById('eq-mod').value.trim();
  const emp=document.getElementById('eq-emp').value.trim()||'CTM – Construtora Triângulo Mineiro';
  const obra=document.getElementById('eq-obra').value.trim();
  if(!mod){toast('Informe o modelo do equipamento!','err');return;}
  DB.eqs=[...DB.eqs,{id:uid(),mod,emp,obra}];
  document.getElementById('eq-mod').value='';document.getElementById('eq-emp').value='';document.getElementById('eq-obra').value='';
  renderEqList();toast('Equipamento cadastrado!');
  autoSyncGitHub();
}
function deletarEq(id){
  const eq=DB.eqs.find(e=>e.id===id);
  const qtdLans=DB.lans.filter(l=>l.eqId===id).length;
  const msg=qtdLans>0
    ?`Remover este equipamento?\n\nIsso também excluirá ${qtdLans} lançamento(s)/movimentação(ões) registrados para "${eq?.mod||''}".\n\nEsta ação não pode ser desfeita.`
    :'Remover este equipamento?';
  if(!confirm(msg))return;
  DB.eqs=DB.eqs.filter(e=>e.id!==id);
  DB.lans=DB.lans.filter(l=>l.eqId!==id);
  renderEqList();
  toast(qtdLans>0?`Equipamento e ${qtdLans} lançamento(s) removidos.`:'Equipamento removido.');
}
function abrirEditEq(id){
  const e=DB.eqs.find(x=>x.id===id);if(!e)return;
  document.getElementById('edt-eq-id').value=e.id;
  document.getElementById('edt-eq-mod').value=e.mod||'';
  document.getElementById('edt-eq-emp').value=e.emp||'';
  setObraSelectValue('edt-eq-obra',e.obra||'');
  abrirModalA11y('modal-eq');
}
function fecharModalEq(){fecharModalA11y('modal-eq');}
function salvarEdicaoEq(){
  const id=document.getElementById('edt-eq-id').value;
  const mod=document.getElementById('edt-eq-mod').value.trim();
  const emp=document.getElementById('edt-eq-emp').value.trim()||'CTM – Construtora Triângulo Mineiro';
  const obra=document.getElementById('edt-eq-obra').value.trim();
  if(!mod){toast('Informe o modelo do equipamento!','err');return;}
  DB.eqs=DB.eqs.map(e=>e.id===id?{...e,mod,emp,obra}:e);
  fecharModalEq();renderEqList();toast('Equipamento atualizado!');
  autoSyncGitHub();
}
function renderEqList(){
  const eqs=DB.eqs;updateDBStatus();
  const el=document.getElementById('eq-list');
  if(!eqs.length){el.innerHTML='<div class="empty"><div class="ei">🔧</div><p>Nenhum equipamento cadastrado</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+eqs.map(e=>`
    <div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">⚙️ ${esc(e.mod)}</div>
        <div class="eqsub">🏢 ${esc(e.emp)}</div>
        ${e.obra?`<div class="eqobra">🏗 ${esc(e.obra)}</div>`:''}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativo</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditEq('${e.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarEq('${e.id}')">✕</button>
      </div>
    </div>`).join('')+'</div>';
}

/* ══ AUTO-OBRA ════════════════════════════════════════════ */
function autoObra(){
  const eqId=document.getElementById('lan-eq').value;
  document.getElementById('lan-obra').value=DB.eqs.find(e=>e.id===eqId)?.obra||'';
  renderLanList();
}

/* ══ CADASTRO DE OBRAS ════════════════════════════════════ */
function cadastrarObra(){
  const nome=document.getElementById('obra-nome').value.trim();
  if(!nome){toast('Informe o nome da obra!','err');return;}
  const duplicado=DB.obras.find(o=>o.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Obra já cadastrada!','err');return;}
  DB.obras=[...DB.obras,{id:uid(),nome}];
  document.getElementById('obra-nome').value='';
  renderObraList();popularSelectsObra();
  toast('Obra cadastrada!');
  autoSyncGitHub();
}
function contarUsosObra(nome){
  const neq=DB.eqs.filter(e=>e.obra===nome).length;
  const ndi=DB.diarias.filter(d=>d.obra===nome).length;
  const nrd=DB.rdoLans.filter(l=>l.obra===nome).length;
  return neq+ndi+nrd;
}
function deletarObra(id){
  const o=DB.obras.find(x=>x.id===id);if(!o)return;
  const qtd=contarUsosObra(o.nome);
  const msg=qtd>0
    ?`Remover a obra "${o.nome}"?\n\nEla está sendo usada em ${qtd} registro(s) (equipamentos, diárias ou RDO). Os registros existentes NÃO serão apagados, mas a obra sairá da lista de seleção.\n\nEsta ação não pode ser desfeita.`
    :`Remover a obra "${o.nome}"?`;
  if(!confirm(msg))return;
  DB.obras=DB.obras.filter(x=>x.id!==id);
  renderObraList();popularSelectsObra();
  toast('Obra removida.');
}
function renderObraList(){
  const obras=DB.obras;updateDBStatus();
  const el=document.getElementById('obra-list');if(!el)return;
  if(!obras.length){el.innerHTML='<div class="empty"><div class="ei">🏗</div><p>Nenhuma obra cadastrada</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+[...obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).map(o=>{
    const qtd=contarUsosObra(o.nome);
    return`<div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">🏗 ${esc(o.nome)}</div>
        <div class="eqsub">${qtd} registro(s) usando esta obra</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativa</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditObra('${o.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarObra('${o.id}')">✕</button>
      </div>
    </div>`;
  }).join('')+'</div>';
}
function abrirEditObra(id){
  const o=DB.obras.find(x=>x.id===id);if(!o)return;
  document.getElementById('edt-obra-id').value=o.id;
  document.getElementById('edt-obra-nome').value=o.nome||'';
  abrirModalA11y('modal-obra');
}
function fecharModalObra(){fecharModalA11y('modal-obra');}
function salvarEdicaoObra(){
  const id=document.getElementById('edt-obra-id').value;
  const nome=document.getElementById('edt-obra-nome').value.trim();
  if(!nome){toast('Informe o nome da obra!','err');return;}
  const obraAtual=DB.obras.find(o=>o.id===id);
  const nomeAntigo=obraAtual?.nome;
  const duplicado=DB.obras.find(o=>o.id!==id&&o.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Já existe uma obra com esse nome!','err');return;}
  // Atualiza o nome em todos os registros que referenciam esta obra
  DB.obras=DB.obras.map(o=>o.id===id?{...o,nome}:o);
  if(nomeAntigo&&nomeAntigo!==nome){
    DB.eqs=DB.eqs.map(e=>e.obra===nomeAntigo?{...e,obra:nome}:e);
    DB.diarias=DB.diarias.map(d=>d.obra===nomeAntigo?{...d,obra:nome}:d);
    DB.rdoLans=DB.rdoLans.map(l=>l.obra===nomeAntigo?{...l,obra:nome}:l);
    DB.lans=DB.lans.map(l=>l.obra===nomeAntigo?{...l,obra:nome}:l);
  }
  fecharModalObra();renderObraList();popularSelectsObra();toast('Obra atualizada!');
  autoSyncGitHub();
}

/* Preenche todos os <select> de obra do app com o cadastro central,
   preservando o valor atualmente selecionado em cada um. */
function popularSelectsObra(){
  const obras=[...DB.obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  ['eq-obra','edt-eq-obra','dia-obra','edt-dia-obra','rdo-lan-obra','transp-destino','trel-destino','matmov-obra','matmov-fil-obra'].forEach(id=>{
    const sel=document.getElementById(id);if(!sel)return;
    const cur=sel.value;
    let opts=obras.map(o=>`<option value="${esc(o.nome)}">${esc(o.nome)}</option>`).join('');
    if(cur&&!obras.some(o=>o.nome===cur))opts+=`<option value="${esc(cur)}">${esc(cur)} (não cadastrada)</option>`;
    const placeholder=(id.startsWith('trel')||id==='matmov-fil-obra')?'Todas as obras':'— Selecione a obra —';
    sel.innerHTML=`<option value="">${placeholder}</option>`+opts;
    sel.value=cur||'';
  });
}
/* Define o valor de um <select> de obra, criando uma opção temporária
   se o valor não estiver no cadastro central (ex: dado antigo/editado). */
function setObraSelectValue(selId,value){
  popularSelectsObra();
  const sel=document.getElementById(selId);if(!sel)return;
  if(value&&![...sel.options].some(o=>o.value===value)){
    const opt=document.createElement('option');
    opt.value=value;opt.textContent=value+' (não cadastrada)';
    sel.appendChild(opt);
  }
  sel.value=value||'';
}

/* ══ MODO FRACIONADO ══════════════════════════════════════ */
function setModo(modo){
  document.getElementById('lan-modo-horas').value=modo;
  document.getElementById('horario-normal').style.display=modo==='normal'?'block':'none';
  document.getElementById('horario-frac').style.display=modo==='frac'?'block':'none';
  document.getElementById('horario-horim').style.display=modo==='horim'?'block':'none';
  document.getElementById('btn-normal').className='mode-btn'+(modo==='normal'?' active':'');
  document.getElementById('btn-frac').className='mode-btn'+(modo==='frac'?' active':'');
  document.getElementById('btn-horim').className='mode-btn'+(modo==='horim'?' active':'');
  document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';
  if(modo!=='normal'){document.getElementById('lan-ini').value='';document.getElementById('lan-ter').value='';}
  if(modo!=='horim'){document.getElementById('lan-horim-ini').value='';document.getElementById('lan-horim-fim').value='';}
  if(modo!=='frac'){document.getElementById('lan-hfrac').value='';}
}

/* ══ CAMINHÃO-PIPA — VIAGEM OU HORÁRIO ═══════════════════════
   O cadastro de equipamento não tem um campo "tipo" estruturado — a
   identificação é só por texto (modelo). Por isso detectamos o
   caminhão-pipa procurando "pipa" no nome do modelo cadastrado. Para
   esse equipamento, o lançamento pode ser feito por horário (padrão,
   igual aos demais) ou por número de viagens no dia. */
function isPipa(eqId){
  const eq=DB.eqs.find(e=>e.id===eqId);
  return!!(eq&&/pipa/i.test(eq.mod||''));
}
function atualizarCardPipa(){
  const eqId=document.getElementById('lan-eq').value;
  const pipaCard=document.getElementById('lan-pipa-card');
  if(!pipaCard)return;
  const ehPipa=isPipa(eqId);
  pipaCard.style.display=ehPipa?'block':'none';
  if(!ehPipa)setModoLancPipa('horario');
}
function setModoLancPipa(modo){
  const viagem=modo==='viagem';
  const modoEl=document.getElementById('lan-modo-pipa');if(modoEl)modoEl.value=modo;
  const bH=document.getElementById('btn-lan-horario'),bV=document.getElementById('btn-lan-viagem');
  if(bH)bH.className='mode-btn'+(!viagem?' active':'');
  if(bV)bV.className='mode-btn'+(viagem?' active':'');
  const horCard=document.getElementById('lan-horarios-card'),viaCard=document.getElementById('lan-viagens-card');
  const extras=document.getElementById('lan-horas-extras'),efeWrap=document.getElementById('lan-efe-wrap');
  if(horCard)horCard.style.display=viagem?'none':'block';
  if(viaCard)viaCard.style.display=viagem?'block':'none';
  if(extras)extras.style.display=viagem?'none':'block';
  if(efeWrap)efeWrap.style.display=viagem?'none':'block';
}
/* Mesma lógica de viagem/horário, só que para o modal de edição */
function atualizarCardPipaEdit(){
  const eqId=document.getElementById('edt-lan-eq').value;
  const card=document.getElementById('edt-lan-pipa-card');
  if(!card)return;
  const ehPipa=isPipa(eqId);
  card.style.display=ehPipa?'block':'none';
  if(!ehPipa)setModoLancPipaEdit('horario');
}
function setModoLancPipaEdit(modo){
  const viagem=modo==='viagem';
  const modoEl=document.getElementById('edt-lan-modo-pipa');if(modoEl)modoEl.value=modo;
  const bH=document.getElementById('edt-btn-lan-horario'),bV=document.getElementById('edt-btn-lan-viagem');
  if(bH)bH.className='mode-btn'+(!viagem?' active':'');
  if(bV)bV.className='mode-btn'+(viagem?' active':'');
  const viagensWrap=document.getElementById('edt-lan-viagens-wrap');
  const fracSelectWrap=document.getElementById('edt-lan-frac-select-wrap');
  const horasFields=document.getElementById('edt-lan-horas-fields');
  if(viagensWrap)viagensWrap.style.display=viagem?'block':'none';
  if(fracSelectWrap)fracSelectWrap.style.display=viagem?'none':'block';
  if(horasFields)horasFields.style.display=viagem?'none':'block';
}

/* ══ CÁLCULO ══════════════════════════════════════════════ */
const NORMAL_H=9; // jornada normal fixa, usada para calcular horas extras
function ehFimDeSemana(dt){
  if(!dt)return false;
  const p=dt.split('-').map(Number);
  const dia=new Date(p[0],p[1]-1,p[2]).getDay();
  return dia===0||dia===6;
}
(function migrarExtraFimDeSemana(){
  if(localStorage.getItem('ctm_migrado_extra_fds'))return;
  try{
    let alterou=false;
    const atualizados=DB.lans.map(function(l){
      if(l.tot&&ehFimDeSemana(l.dt)&&l.extra!==l.tot){alterou=true;return Object.assign({},l,{extra:l.tot});}
      return l;
    });
    if(alterou)DB.lans=atualizados;
  }catch(e){console.warn('Migracao extra FDS falhou',e);}
  localStorage.setItem('ctm_migrado_extra_fds','1');
})();
function calcH(){
  const modo=document.getElementById('lan-modo-horas').value;
  let totH=0;
  if(modo==='normal'){
    const ini=document.getElementById('lan-ini').value,ter=document.getElementById('lan-ter').value;
    if(!ini||!ter){document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';return;}
    const[h1,m1]=ini.split(':').map(Number),[h2,m2]=ter.split(':').map(Number);
    let totM=(h2*60+m2)-(h1*60+m1);if(totM<0)totM+=1440;totH=totM/60;
  }else if(modo==='horim'){
    const hi=parseFloat(document.getElementById('lan-horim-ini').value);
    const hf=parseFloat(document.getElementById('lan-horim-fim').value);
    if(isNaN(hi)||isNaN(hf)){document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';return;}
    totH=Math.max(0,hf-hi);
  }else{
    totH=parseFloat(document.getElementById('lan-hfrac').value)||0;
  }
  document.getElementById('lan-tot').value=totH>0?fmtH(totH):'';
  const _dtCalc=document.getElementById('lan-dt')?.value||'';
  document.getElementById('lan-extra').value=totH>0?fmtH(ehFimDeSemana(_dtCalc)?totH:Math.max(0,totH-NORMAL_H)):'';
  const par=parseFloat(document.getElementById('lan-par').value)||0;
  const ref=parseFloat(document.getElementById('lan-ref').value)||0;
  const ali=parseFloat(document.getElementById('lan-ali').value)||0;
  // dis NÃO subtrai
  document.getElementById('lan-efe').value=totH>0?fmtH(Math.max(0,totH-par-ref-ali)):'';
}
function fmtH(h){const hh=Math.floor(h);const mm=Math.round((h-hh)*60);return`${String(hh).padStart(2,'0')}h ${String(mm).padStart(2,'0')}m`}
function parseHStr(s){if(!s)return 0;const m=s.match(/(\d+)h\s*(\d+)m/);return m?(parseInt(m[1])+parseInt(m[2])/60):0}

/* ══ LANÇAMENTO ═══════════════════════════════════════════ */
function fillLanSel(){
  const sel=document.getElementById('lan-eq');const cur=sel.value;
  sel.innerHTML='<option value="">— Selecione —</option>'+
    DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  if(cur){sel.value=cur;autoObra();atualizarCardPipa();}
  renderLanList();
}
function salvar(){
  const eqId=document.getElementById('lan-eq').value;const dt=document.getElementById('lan-dt').value;
  if(!eqId||!dt){toast('Selecione equipamento e data!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM',obra:''};
  const modoPipa=document.getElementById('lan-modo-pipa')?.value||'horario';
  const ehViagem=isPipa(eqId)&&modoPipa==='viagem';
  if(ehViagem){
    const viagens=parseInt(document.getElementById('lan-viagens').value)||0;
    if(viagens<=0){toast('Informe o número de viagens!','err');return;}
    DB.lans=[{
      id:uid(),eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:false,modoPipa:'viagem',
      viagens,ini:'',ter:'',tot:'',
      par:'0',ref:'0',man:'0',ali:'0',dis:'0',extra:'0',
      abs:document.getElementById('lan-abs').value||'0',efe:'',
      ts:new Date().toISOString()
    },...DB.lans];
    limpar();renderLanList();toast(`Lançamento salvo — ${viagens} viagem(ns)!`);
    autoSyncGitHub();
    return;
  }
  const modoH=document.getElementById('lan-modo-horas').value;
  const totHSalvar=parseHStr(document.getElementById('lan-tot').value);
  DB.lans=[{
    id:uid(),eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:modoH!=='normal',modoH,modoPipa:'horario',
    ini:modoH==='normal'?document.getElementById('lan-ini').value:'',
    ter:modoH==='normal'?document.getElementById('lan-ter').value:'',
    horimIni:modoH==='horim'?document.getElementById('lan-horim-ini').value:'',
    horimFim:modoH==='horim'?document.getElementById('lan-horim-fim').value:'',
    tot:document.getElementById('lan-tot').value,
    par:document.getElementById('lan-par').value||'0',
    ref:document.getElementById('lan-ref').value||'0',
    man:'0',
    ali:document.getElementById('lan-ali').value||'0',
    dis:document.getElementById('lan-dis').value||'0',
    abs:document.getElementById('lan-abs').value||'0',
    efe:document.getElementById('lan-efe').value,
    extra:totHSalvar>0?fmtH(ehFimDeSemana(dt)?totHSalvar:Math.max(0,totHSalvar-NORMAL_H)):'0',
    ts:new Date().toISOString()
  },...DB.lans];
  limpar();renderLanList();toast('Lançamento salvo!');
  autoSyncGitHub();
}
function limpar(){
  ['lan-eq','lan-obra','lan-ini','lan-ter','lan-tot','lan-par','lan-ref',
   'lan-ali','lan-dis','lan-abs','lan-efe','lan-hfrac','lan-horim-ini','lan-horim-fim','lan-viagens','lan-extra']
    .forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  // Limpa registros RDO com obra "undefined" (dados legados corrompidos)
  const rdoLansFix=DB.rdoLans.map(l=>({...l,obra:(l.obra&&l.obra!=='undefined')?l.obra:''}));
  if(JSON.stringify(rdoLansFix)!==JSON.stringify(DB.rdoLans))DB.rdoLans=rdoLansFix;

  document.getElementById('lan-dt').value=todayISO();
  setModo('normal');
  atualizarCardPipa();
  renderLanList();
}

/* ══ LISTA DE LANÇAMENTOS (aba Lançamento) ═══════════════════ */
function renderLanList(){
  const el=document.getElementById('lan-list');if(!el)return;
  const eqId=document.getElementById('lan-eq')?.value||'';
  let lans=[...DB.lans];
  if(eqId)lans=lans.filter(l=>l.eqId===eqId);
  lans.sort((a,b)=>b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts));
  const tituloEl=document.getElementById('lan-list-titulo');
  if(tituloEl){
    if(eqId){
      const eq=DB.eqs.find(e=>e.id===eqId);
      tituloEl.textContent=`📋 Lançamentos — ${eq?eq.mod:'Equipamento'} (${lans.length})`;
    }else{
      tituloEl.textContent='📋 Lançamentos Realizados (todos)';
    }
  }
  if(!lans.length){
    el.innerHTML=`<div class="empty"><div class="ei">📄</div><p>${eqId?'Nenhum lançamento para este equipamento':'Nenhum lançamento registrado'}</p></div>`;
    return;
  }
  el.innerHTML='<div class="eqlist">'+lans.map(l=>{
    const viagemMode=l.modoPipa==='viagem';
    const fracTag=(!viagemMode&&l.frac)?'<span class="frac-tag">Frac.</span>':(viagemMode?'<span class="frac-tag">🚚 Viagem</span>':'');
    const hr=viagemMode?`${l.viagens||0} viagem(ns)`:(l.frac?`${l.tot||'—'} (direto)`:`${l.ini||'—'} → ${l.ter||'—'} (${l.tot||'—'})`);
    const linha2=viagemMode
      ?`<div class="eqsub">🚚 ${l.viagens||0} viagem(ns) · ⛽ ${l.abs||0} L</div>`
      :`<div class="eqsub">✅ Efetivas: ${l.efe||'—'} · ⛽ ${l.abs||0} L</div>`;
    return`<div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">📅 ${fmtDate(l.dt)} ${fracTag}</div>
        <div class="eqsub">⚙️ ${esc(l.mod)} — ${viagemMode?'🚚':'⏱'} ${hr}</div>
        ${linha2}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button class="btn btn-edit btn-sm" onclick="abrirEditLan('${l.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="excluirLanDireto('${l.id}')">✕</button>
      </div>
    </div>`;
  }).join('')+'</div>';
}
function excluirLanDireto(id){
  if(!confirm('Excluir este lançamento?'))return;
  DB.lans=DB.lans.filter(l=>l.id!==id);renderLanList();renderRel();toast('Excluído.');
}

/* ══ EDIÇÃO DE LANÇAMENTO ═════════════════════════════════════ */
function abrirEditLan(id){
  const l=DB.lans.find(x=>x.id===id);if(!l)return;
  const sel=document.getElementById('edt-lan-eq');
  sel.innerHTML=DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  document.getElementById('edt-lan-id').value=l.id;
  sel.value=l.eqId;
  document.getElementById('edt-lan-dt').value=l.dt;
  document.getElementById('edt-lan-frac').value=l.frac?'1':'0';
  document.getElementById('edt-lan-ini').value=l.ini||'';
  document.getElementById('edt-lan-ter').value=l.ter||'';
  document.getElementById('edt-lan-hfrac').value=l.frac?parseHStr(l.tot):'';
  document.getElementById('edt-lan-par').value=l.par||'0';
  document.getElementById('edt-lan-ref').value=l.ref||'0';
  document.getElementById('edt-lan-ali').value=l.ali||'0';
  document.getElementById('edt-lan-dis').value=l.dis||'0';
  document.getElementById('edt-lan-abs').value=l.abs||'0';
  document.getElementById('edt-lan-viagens').value=l.viagens||'';
  atualizarCardPipaEdit();
  setModoLancPipaEdit(l.modoPipa==='viagem'?'viagem':'horario');
  abrirModalA11y('modal-lan');
}
function fecharModalLan(){fecharModalA11y('modal-lan');}
function salvarEdicaoLan(){
  const id=document.getElementById('edt-lan-id').value;
  const eqId=document.getElementById('edt-lan-eq').value;
  const dt=document.getElementById('edt-lan-dt').value;
  if(!eqId||!dt){toast('Selecione equipamento e data!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM',obra:''};
  const modoPipa=document.getElementById('edt-lan-modo-pipa')?.value||'horario';
  const ehViagem=isPipa(eqId)&&modoPipa==='viagem';
  if(ehViagem){
    const viagens=parseInt(document.getElementById('edt-lan-viagens').value)||0;
    if(viagens<=0){toast('Informe o número de viagens!','err');return;}
    DB.lans=DB.lans.map(l=>l.id===id?{
      ...l,eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:false,modoPipa:'viagem',
      viagens,ini:'',ter:'',tot:'',par:'0',ref:'0',ali:'0',efe:'',extra:'0',
      abs:document.getElementById('edt-lan-abs').value||'0'
    }:l);
    fecharModalLan();renderLanList();renderRel();toast('Lançamento atualizado!');
    autoSyncGitHub();
    return;
  }
  const frac=document.getElementById('edt-lan-frac').value==='1';
  let totH=0,ini='',ter='';
  if(frac){
    totH=parseFloat(document.getElementById('edt-lan-hfrac').value)||0;
  }else{
    ini=document.getElementById('edt-lan-ini').value;
    ter=document.getElementById('edt-lan-ter').value;
    if(ini&&ter){
      const[h1,m1]=ini.split(':').map(Number),[h2,m2]=ter.split(':').map(Number);
      let totM=(h2*60+m2)-(h1*60+m1);if(totM<0)totM+=1440;totH=totM/60;
    }
  }
  const par=parseFloat(document.getElementById('edt-lan-par').value)||0;
  const ref=parseFloat(document.getElementById('edt-lan-ref').value)||0;
  const ali=parseFloat(document.getElementById('edt-lan-ali').value)||0;
  const lOrig=DB.lans.find(x=>x.id===id);
  const man=parseFloat(lOrig?.man)||0; // campo legado, preservado como estava (não editável mais aqui)
  const efeH=Math.max(0,totH-par-ref-man-ali);
  DB.lans=DB.lans.map(l=>l.id===id?{
    ...l,eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac,modoPipa:'horario',viagens:undefined,
    ini,ter,
    tot:totH>0?fmtH(totH):'',
    par:String(par),ref:String(ref),ali:String(ali),
    dis:document.getElementById('edt-lan-dis').value||'0',
    abs:document.getElementById('edt-lan-abs').value||'0',
    efe:totH>0?fmtH(efeH):'',
    extra:totH>0?fmtH(ehFimDeSemana(dt)?totH:Math.max(0,totH-NORMAL_H)):'0'
  }:l);
  fecharModalLan();renderLanList();renderRel();toast('Lançamento atualizado!');
  autoSyncGitHub();
}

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
    <img src="data:image/png;base64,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" alt="CTM" style="height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0">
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


/* ══ REFEIÇÕES ════════════════════════════════════════════ */

/* --- TAB NAV --- */
function showTabR(id,btn){
  _ativarAba('#screen-refeicao','tab-',id,'ref-scroll');
  if(id==='rLancamento'){renderRefLanList();}
  if(id==='rRelatorio'){renderRefRelatorio();}
}

/* --- RESTAURANTE --- */
function salvarRestaurante(){
  const nome=document.getElementById('rest-nome').value.trim();
  if(!nome){toast('Informe o nome do restaurante!','err');return;}
  const rest={
    nome,
    tel:document.getElementById('rest-tel').value.trim(),
    vref:parseFloat(document.getElementById('rest-vref').value)||0,
    vmarm:parseFloat(document.getElementById('rest-vmarm').value)||0,
    vjanta:parseFloat(document.getElementById('rest-vjanta').value)||0,
    vmarmjanta:parseFloat(document.getElementById('rest-vmarmjanta').value)||0,
  };
  DB.restaurante=rest;
  exibirRestSalvo(rest);
  toast(`✓ Restaurante "${rest.nome}" salvo!`);
  autoSyncGitHub();
}

function exibirRestSalvo(rest){
  const el=document.getElementById('rest-salvo');
  const info=document.getElementById('rest-salvo-info');
  if(!rest||!el)return;
  el.style.display='block';
  info.innerHTML=`
    <strong>🏪 ${esc(rest.nome)}</strong><br>
    ${rest.tel?`📞 ${esc(rest.tel)}<br>`:''}
    ☀️ Almoço — Refeição: <strong>R$ ${fmt2(rest.vref)}</strong>${rest.vmarm?` · Marmitex: <strong>R$ ${fmt2(rest.vmarm)}</strong>`:'(marmitex não cadastrado)'}<br>
    🌙 Janta — Refeição: <strong>R$ ${fmt2(rest.vjanta)}</strong>${rest.vmarmjanta?` · Marmitex: <strong>R$ ${fmt2(rest.vmarmjanta)}</strong>`:''}
  `;
}

function carregarRestauranteForm(){
  const rest=DB.restaurante;
  if(!rest)return;
  document.getElementById('rest-nome').value=rest.nome||'';
  document.getElementById('rest-tel').value=rest.tel||'';
  document.getElementById('rest-vref').value=rest.vref||'';
  document.getElementById('rest-vmarm').value=rest.vmarm||'';
  document.getElementById('rest-vjanta').value=rest.vjanta||'';
  document.getElementById('rest-vmarmjanta').value=rest.vmarmjanta||'';
  exibirRestSalvo(rest);
}

/* --- LANÇAMENTO --- */
function rlanAtualizarValor(){
  const rest=DB.restaurante;
  if(!rest){rlanCalcTotal();return;}
  const tipo=document.getElementById('rlan-tipo').value;
  const servico=document.getElementById('rlan-servico').value;
  let vunit=0;
  if(tipo==='almoco')  vunit=servico==='marmitex'?(rest.vmarm||0):(rest.vref||0);
  if(tipo==='janta')   vunit=servico==='marmitex'?(rest.vmarmjanta||0):(rest.vjanta||0);
  document.getElementById('rlan-vunit').value=vunit||'';
  rlanCalcTotal();
}

function rlanCalcTotal(){
  const qtd=parseInt(document.getElementById('rlan-qtd').value)||0;
  const vunit=parseFloat(document.getElementById('rlan-vunit').value)||0;
  const total=qtd*vunit;
  document.getElementById('rlan-vtotal').value=total>0?`R$ ${fmt2(total)}`:'R$ 0,00';
}

function lancarRefeicao(){
  const dt=document.getElementById('rlan-dt').value;
  const tipo=document.getElementById('rlan-tipo').value;
  const qtd=parseInt(document.getElementById('rlan-qtd').value)||0;
  const servico=document.getElementById('rlan-servico').value;
  const vunit=parseFloat(document.getElementById('rlan-vunit').value)||0;
  if(!dt){toast('Informe a data!','err');return;}
  if(!tipo){toast('Selecione o tipo (Almoço ou Janta)!','err');return;}
  if(qtd<1){toast('Informe a quantidade!','err');return;}
  const vtotal=qtd*vunit;
  const lan={id:uid(),dt,tipo,servico,qtd,vunit,vtotal,obs:document.getElementById('rlan-obs').value.trim()};
  const arr=DB.refLans;arr.unshift(lan);DB.refLans=arr;
  // reset
  document.getElementById('rlan-qtd').value='';
  document.getElementById('rlan-vunit').value='';
  document.getElementById('rlan-vtotal').value='R$ 0,00';
  document.getElementById('rlan-obs').value='';
  renderRefLanList();
  toast(`✓ ${tipo==='almoco'?'Almoço':'Janta'} — ${qtd} refeição(ões) — R$ ${fmt2(vtotal)}`);
  autoSyncGitHub();
}

function deletarRefLan(id){
  if(!confirm('Excluir este lançamento?'))return;
  DB.refLans=DB.refLans.filter(r=>r.id!==id);
  renderRefLanList();
  toast('Lançamento excluído','err');
}
function abrirEditRefLan(id){
  const l=DB.refLans.find(r=>r.id===id);if(!l)return;
  document.getElementById('edt-reflan-id').value=l.id;
  document.getElementById('edt-reflan-dt').value=l.dt||'';
  document.getElementById('edt-reflan-tipo').value=l.tipo||'almoco';
  document.getElementById('edt-reflan-servico').value=l.servico||'refeicao';
  document.getElementById('edt-reflan-qtd').value=l.qtd||'';
  document.getElementById('edt-reflan-vunit').value=l.vunit||'';
  document.getElementById('edt-reflan-vtotal').value=`R$ ${fmt2(l.vtotal||0)}`;
  document.getElementById('edt-reflan-obs').value=l.obs||'';
  abrirModalA11y('modal-reflan');
}
function fecharModalRefLan(){fecharModalA11y('modal-reflan');}
function edtReflanCalcTotal(){
  const qtd=parseInt(document.getElementById('edt-reflan-qtd').value)||0;
  const vunit=parseFloat(document.getElementById('edt-reflan-vunit').value)||0;
  document.getElementById('edt-reflan-vtotal').value=`R$ ${fmt2(qtd*vunit)}`;
}
function salvarEdicaoRefLan(){
  const id=document.getElementById('edt-reflan-id').value;
  const dt=document.getElementById('edt-reflan-dt').value;
  const tipo=document.getElementById('edt-reflan-tipo').value;
  const qtd=parseInt(document.getElementById('edt-reflan-qtd').value)||0;
  const servico=document.getElementById('edt-reflan-servico').value;
  const vunit=parseFloat(document.getElementById('edt-reflan-vunit').value)||0;
  if(!dt){toast('Informe a data!','err');return;}
  if(!tipo){toast('Selecione o tipo (Almoço ou Janta)!','err');return;}
  if(qtd<1){toast('Informe a quantidade!','err');return;}
  const vtotal=qtd*vunit;
  const obs=document.getElementById('edt-reflan-obs').value.trim();
  DB.refLans=DB.refLans.map(r=>r.id===id?{...r,dt,tipo,servico,qtd,vunit,vtotal,obs}:r);
  fecharModalRefLan();renderRefLanList();
  toast('Lançamento atualizado!');
  autoSyncGitHub();
}

function renderRefLanList(){
  const mesEl=document.getElementById('rlan-filtro-mes');
  const mes=mesEl?mesEl.value:'';
  let lans=DB.refLans;
  if(mes)lans=lans.filter(l=>l.dt&&l.dt.startsWith(mes));
  lans.sort((a,b)=>b.dt.localeCompare(a.dt));
  const el=document.getElementById('ref-lan-list');
  if(!el)return;
  if(!lans.length){el.innerHTML='<div class="empty"><div class="ei">🍽️</div><p>Nenhum lançamento neste período</p></div>';return;}
  el.innerHTML=lans.map(l=>`
    <div class="ref-lan-item">
      <div class="ref-lan-date">${fmtDate(l.dt)}</div>
      <div class="ref-lan-tipo ${l.tipo}">${l.tipo==='almoco'?'☀️ Almoço':'🌙 Janta'}</div>
      <div class="ref-lan-info">
        <div class="ref-lan-qtd">${l.qtd} ${l.servico==='marmitex'?'marmitex':'refeição(ões)'}</div>
        <div class="ref-lan-val">R$ ${fmt2(l.vunit)} un. ${l.obs?'· '+esc(l.obs):''}</div>
      </div>
      <div class="ref-lan-total">R$ ${fmt2(l.vtotal)}</div>
      <div style="display:flex;gap:6px;flex-shrink:0">
        <button class="btn btn-edit btn-sm" onclick="abrirEditRefLan('${l.id}')" style="padding:6px 8px;min-height:32px">✎</button>
        <button class="btn btn-er btn-sm" onclick="deletarRefLan('${l.id}')" style="padding:6px 8px;min-height:32px">✕</button>
      </div>
    </div>
  `).join('');
}

/* --- RELATÓRIO --- */
/* --- ATALHOS DE PERÍODO --- */
function rrelAplicarAtalho(){
  const tipo=document.getElementById('rrel-atalho').value;
  if(!tipo)return;
  const hoje=new Date();
  let ini,fim;
  if(tipo==='hoje'){
    ini=fim=todayISO();
  }else if(tipo==='semana'){
    const d7=new Date(hoje);d7.setDate(d7.getDate()-6);
    ini=isoLocal(d7);fim=todayISO();
  }else if(tipo==='mes'){
    ini=isoLocal(new Date(hoje.getFullYear(),hoje.getMonth(),1));
    fim=todayISO();
  }else if(tipo==='mesAnterior'){
    const primeiroDiaMesAtual=new Date(hoje.getFullYear(),hoje.getMonth(),1);
    const ultimoDiaMesAnterior=new Date(primeiroDiaMesAtual-1);
    const primeiroDiaMesAnterior=new Date(ultimoDiaMesAnterior.getFullYear(),ultimoDiaMesAnterior.getMonth(),1);
    ini=isoLocal(primeiroDiaMesAnterior);
    fim=isoLocal(ultimoDiaMesAnterior);
  }
  document.getElementById('rrel-dt-ini').value=ini;
  document.getElementById('rrel-dt-fim').value=fim;
  renderRefRelatorio();
}

function renderRefRelatorio(){
  const dtIniEl=document.getElementById('rrel-dt-ini');
  const dtFimEl=document.getElementById('rrel-dt-fim');
  const dtIni=dtIniEl?dtIniEl.value:'';
  const dtFim=dtFimEl?dtFimEl.value:'';
  const totaisWrap=document.getElementById('rrel-totais-wrap');
  const emptyEl=document.getElementById('rrel-empty');
  const restHd=document.getElementById('rrel-rest-hd');
  if(!dtIni||!dtFim){
    if(totaisWrap)totaisWrap.style.display='none';
    if(emptyEl){emptyEl.style.display='block';emptyEl.querySelector('p').textContent='Selecione a data início e fim para gerar o relatório';}
    if(restHd)restHd.style.display='none';
    return;
  }
  let lans=DB.refLans.filter(l=>l.dt&&l.dt>=dtIni&&l.dt<=dtFim);
  // restaurante
  const rest=DB.restaurante;
  const restInfoEl=document.getElementById('rrel-rest-info');
  if(rest&&restHd){
    restHd.style.display='block';
    if(restInfoEl)restInfoEl.innerHTML=`
      <strong style="font-size:15px">${esc(rest.nome)}</strong><br>
      ${rest.tel?`📞 ${esc(rest.tel)}<br>`:''}
      ☀️ Almoço: R$ ${fmt2(rest.vref)}${rest.vmarm?' · Marmitex: R$ '+fmt2(rest.vmarm):''}<br>
      🌙 Janta: R$ ${fmt2(rest.vjanta)}${rest.vmarmjanta?' · Marmitex: R$ '+fmt2(rest.vmarmjanta):''}
    `;
  } else if(restHd) restHd.style.display='none';

  if(!lans.length){
    if(totaisWrap)totaisWrap.style.display='none';
    if(emptyEl){emptyEl.style.display='block';emptyEl.querySelector('p').textContent='Nenhum lançamento neste período';}
    return;
  }
  if(emptyEl)emptyEl.style.display='none';
  if(totaisWrap)totaisWrap.style.display='block';

  // calcular totais
  let almocoQtd=0,almocoVal=0,jantaQtd=0,jantaVal=0;
  lans.forEach(l=>{
    if(l.tipo==='almoco'){almocoQtd+=l.qtd;almocoVal+=l.vtotal;}
    else{jantaQtd+=l.qtd;jantaVal+=l.vtotal;}
  });
  document.getElementById('rrel-almoco-qtd').textContent=almocoQtd;
  document.getElementById('rrel-almoco-val').textContent=`R$ ${fmt2(almocoVal)}`;
  document.getElementById('rrel-janta-qtd').textContent=jantaQtd;
  document.getElementById('rrel-janta-val').textContent=`R$ ${fmt2(jantaVal)}`;
  document.getElementById('rrel-total-qtd').textContent=`${almocoQtd+jantaQtd} refeições`;
  document.getElementById('rrel-total-val').textContent=`R$ ${fmt2(almocoVal+jantaVal)}`;

  // detalhamento por data
  lans.sort((a,b)=>a.dt.localeCompare(b.dt));
  const detalheEl=document.getElementById('rrel-detalhe');
  if(detalheEl) detalheEl.innerHTML=lans.map(l=>`
    <div class="rel-row">
      <div>
        <div class="rel-date" style="font-size:13px">${fmtDate(l.dt)}</div>
        <div style="font-size:11px;color:var(--mu)">${l.tipo==='almoco'?'☀️ Almoço':'🌙 Janta'} · ${l.qtd} ${l.servico==='marmitex'?'marmitex':'refeiç.'} · R$ ${fmt2(l.vunit)} un.${l.obs?' · '+esc(l.obs):''}</div>
      </div>
      <div class="ref-lan-total" style="font-size:14px">R$ ${fmt2(l.vtotal)}</div>
    </div>
  `).join('');
}

function imprimirRelatorioRef(){
  const dtIni=document.getElementById('rrel-dt-ini').value;
  const dtFim=document.getElementById('rrel-dt-fim').value;
  if(!dtIni||!dtFim){toast('Selecione a data início e fim primeiro!','err');return;}
  const rest=DB.restaurante;
  let lans=DB.refLans.filter(l=>l.dt&&l.dt>=dtIni&&l.dt<=dtFim);
  lans.sort((a,b)=>a.dt.localeCompare(b.dt));
  if(!lans.length){toast('Nenhum lançamento neste período!','err');return;}
  let almocoQtd=0,almocoVal=0,jantaQtd=0,jantaVal=0;
  lans.forEach(l=>{if(l.tipo==='almoco'){almocoQtd+=l.qtd;almocoVal+=l.vtotal;}else{jantaQtd+=l.qtd;jantaVal+=l.vtotal;}});
  const mesFmt=`${fmtDate(dtIni)} a ${fmtDate(dtFim)}`;
  const almLans=lans.filter(l=>l.tipo==='almoco');
  const janLans=lans.filter(l=>l.tipo==='janta');
  const colAlm=almLans.map(l=>`<tr><td>${fmtDate(l.dt)}</td><td>${l.qtd}</td><td>R$ ${fmt2(l.vunit)}</td><td><strong>R$ ${fmt2(l.vtotal)}</strong></td></tr>`).join('');
  const colJan=janLans.map(l=>`<tr><td>${fmtDate(l.dt)}</td><td>${l.qtd}</td><td>R$ ${fmt2(l.vunit)}</td><td><strong>R$ ${fmt2(l.vtotal)}</strong></td></tr>`).join('');
  const logoEl=document.querySelector('#app-header img');
  const logoSrc=logoEl?logoEl.src:'';
  const html=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Relatório Refeições ${mesFmt}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:Arial,sans-serif;font-size:12px;color:#111;padding:28px 32px}
    .hd{display:flex;align-items:center;gap:20px;border-bottom:2.5px solid #1a3a8a;padding-bottom:14px;margin-bottom:20px}
    .hd img{height:56px}
    .hd-txt h1{font-size:18px;font-weight:800;color:#1a3a8a;letter-spacing:1px;text-transform:uppercase}
    .hd-txt p{font-size:11px;color:#555;margin-top:3px}
    .rest-box{background:#f4f9f4;border:1px solid #b6d9b6;border-radius:8px;padding:12px 16px;margin-bottom:18px}
    .rest-box h2{font-size:14px;font-weight:800;color:#1a5c28;margin-bottom:4px}
    .rest-box p{font-size:11px;color:#333;line-height:1.7}
    .summary{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px}
    .sum-box{border:1.5px solid #ddd;border-radius:8px;padding:12px;text-align:center}
    .sum-box.alm{border-color:#aed6b0}.sum-box.jan{border-color:#f5c97a}.sum-box.tot{border-color:#1a3a8a}
    .sum-label{font-size:10px;text-transform:uppercase;letter-spacing:.8px;color:#666;margin-bottom:4px}
    .sum-n{font-size:26px;font-weight:900;color:#1a5c28;line-height:1}
    .sum-box.jan .sum-n{color:#b45309}.sum-box.tot .sum-n{color:#1a3a8a}
    .sum-v{font-size:12px;color:#555;margin-top:3px;font-weight:700}
    .cols{display:grid;grid-template-columns:1fr 1fr;gap:20px}
    .col-title{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.8px;border-bottom:1.5px solid #333;padding-bottom:5px;margin-bottom:8px}
    .col-title.alm{color:#1a5c28;border-color:#1a5c28}
    .col-title.jan{color:#b45309;border-color:#b45309}
    table{width:100%;border-collapse:collapse;font-size:11px}
    thead th{background:#f0f0f0;padding:6px 8px;text-align:left;font-weight:700;letter-spacing:.5px;font-size:10px;text-transform:uppercase;border-bottom:1.5px solid #ddd}
    tbody td{padding:5px 8px;border-bottom:1px solid #eee}
    tfoot td{padding:7px 8px;font-weight:800;border-top:2px solid #333;background:#f8f8f8}
    .total-geral{margin-top:18px;border-top:2.5px solid #1a3a8a;padding-top:12px;display:flex;justify-content:space-between;align-items:center}
    .total-geral span{font-size:14px;font-weight:800;color:#1a3a8a}
    .total-geral strong{font-size:22px;font-weight:900;color:#1a5c28}
    @media print{body{padding:16px 20px}}
  </style></head><body>
  <div class="hd">
    ${logoSrc?`<img src="${logoSrc}" alt="CTM">`:''}
    <div class="hd-txt">
      <h1>Relatório de Refeições</h1>
      <p>Período: ${mesFmt} · Gerado em ${new Date().toLocaleString('pt-BR')}</p>
    </div>
  </div>
  ${rest?`<div class="rest-box"><h2>🏪 ${esc(rest.nome)}</h2><p>${rest.tel?`📞 ${esc(rest.tel)}<br>`:''}
  ☀️ Almoço: R$ ${fmt2(rest.vref)}${rest.vmarm?' · Marmitex: R$ '+fmt2(rest.vmarm):''}&nbsp;&nbsp;&nbsp;
  🌙 Janta: R$ ${fmt2(rest.vjanta)}${rest.vmarmjanta?' · Marmitex: R$ '+fmt2(rest.vmarmjanta):''}
  </p></div>`:''}
  <div class="summary">
    <div class="sum-box alm"><div class="sum-label">☀️ Almoço</div><div class="sum-n">${almocoQtd}</div><div class="sum-v">R$ ${fmt2(almocoVal)}</div></div>
    <div class="sum-box jan"><div class="sum-label">🌙 Janta</div><div class="sum-n">${jantaQtd}</div><div class="sum-v">R$ ${fmt2(jantaVal)}</div></div>
    <div class="sum-box tot"><div class="sum-label">Total Geral</div><div class="sum-n">${almocoQtd+jantaQtd}</div><div class="sum-v">R$ ${fmt2(almocoVal+jantaVal)}</div></div>
  </div>
  <div class="cols">
    <div>
      <div class="col-title alm">☀️ Almoços</div>
      ${almLans.length?`<table><thead><tr><th>Data</th><th>Qtd</th><th>Unit.</th><th>Total</th></tr></thead>
      <tbody>${colAlm}</tbody>
      <tfoot><tr><td colspan="3">Total Almoços</td><td>R$ ${fmt2(almocoVal)}</td></tr></tfoot></table>`:'<p style="color:#888;font-size:11px;padding:8px 0">Sem almoços no período</p>'}
    </div>
    <div>
      <div class="col-title jan">🌙 Jantas</div>
      ${janLans.length?`<table><thead><tr><th>Data</th><th>Qtd</th><th>Unit.</th><th>Total</th></tr></thead>
      <tbody>${colJan}</tbody>
      <tfoot><tr><td colspan="3">Total Jantas</td><td>R$ ${fmt2(jantaVal)}</td></tr></tfoot></table>`:'<p style="color:#888;font-size:11px;padding:8px 0">Sem jantas no período</p>'}
    </div>
  </div>
  <div class="total-geral"><span>TOTAL A PAGAR NO MÊS</span><strong>R$ ${fmt2(almocoVal+jantaVal)}</strong></div>
  
  </body></html>`;
  abrirRelatorio(html);
}

function fmt2(v){return(parseFloat(v)||0).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');}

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
/* ══ CHEGADA/SAÍDA DE MATERIAIS NA OBRA ═══════════════════ */
function matMovSetTipo(v){
  document.getElementById('matmov-tipo').value=v;
  document.querySelectorAll('#matmov-tipo-seg .seg-btn').forEach(b=>b.classList.toggle('active',b.dataset.v===v));
}

function matMovPopularSelects(){
  popularSelectsObra();
  const dl=document.getElementById('matmov-material-opts');
  if(dl){
    const materiais=new Set();
    DB.matMov.forEach(m=>{if(m.material)materiais.add(m.material);});
    DB.transpSimples.forEach(t=>{if(t.material)materiais.add(t.material);});
    DB.transpLans.forEach(t=>{if(t.material)materiais.add(t.material);});
    dl.innerHTML=[...materiais].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(m=>`<option value="${esc(m)}">`).join('');
  }
  if(!document.getElementById('matmov-dt').value)document.getElementById('matmov-dt').value=todayISO();
  if(!document.getElementById('matmov-hora').value){
    const now=new Date();
    document.getElementById('matmov-hora').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  }
}

function limparFormMatMov(){
  ['matmov-material','matmov-qtd','matmov-forn','matmov-nf','matmov-placa','matmov-obs'].forEach(id=>{
    const el=document.getElementById(id);if(el)el.value='';
  });
  document.getElementById('matmov-edit-id').value='';
  document.getElementById('matmov-edit-indicator').style.display='none';
  matMovSetTipo('chegada');
}

function salvarMatMov(){
  const tipo=document.getElementById('matmov-tipo').value;
  const dt=document.getElementById('matmov-dt').value;
  const hora=document.getElementById('matmov-hora').value;
  const obra=document.getElementById('matmov-obra').value;
  const material=document.getElementById('matmov-material').value.trim();
  const qtd=document.getElementById('matmov-qtd').value;
  if(!dt||!hora||!obra||!material||!qtd){toast('Preencha data, hora, obra, material e quantidade!','err');return;}
  const editId=document.getElementById('matmov-edit-id').value;
  const registro={
    id:editId||uid(),tipo,dt,hora,obra,material,
    qtd:parseFloat(qtd),un:document.getElementById('matmov-un').value,
    fornecedor:document.getElementById('matmov-forn').value.trim(),
    nf:document.getElementById('matmov-nf').value.trim(),
    placa:document.getElementById('matmov-placa').value.trim(),
    obs:document.getElementById('matmov-obs').value.trim(),
    ts:editId?(DB.matMov.find(m=>m.id===editId)?.ts||new Date().toISOString()):new Date().toISOString()
  };
  if(editId){
    DB.matMov=DB.matMov.map(m=>m.id===editId?registro:m);
    toast('Movimentação atualizada!');
  }else{
    DB.matMov=[registro,...DB.matMov];
    toast(`${tipo==='saida'?'Saída':'Chegada'} de material registrada — ${material}`);
  }
  limparFormMatMov();
  matMovPopularSelects();renderMatMovList();
  autoSyncGitHub();
}

function editarMatMov(id){
  const m=DB.matMov.find(x=>x.id===id);if(!m)return;
  matMovSetTipo(m.tipo);
  document.getElementById('matmov-dt').value=m.dt;
  document.getElementById('matmov-hora').value=m.hora;
  setObraSelectValue('matmov-obra',m.obra);
  document.getElementById('matmov-material').value=m.material;
  document.getElementById('matmov-qtd').value=m.qtd;
  document.getElementById('matmov-un').value=m.un||'m³';
  document.getElementById('matmov-forn').value=m.fornecedor||'';
  document.getElementById('matmov-nf').value=m.nf||'';
  document.getElementById('matmov-placa').value=m.placa||'';
  document.getElementById('matmov-obs').value=m.obs||'';
  document.getElementById('matmov-edit-id').value=id;
  document.getElementById('matmov-edit-indicator').style.display='flex';
  document.getElementById('matmov-dt').scrollIntoView({behavior:'smooth',block:'center'});
}

function cancelarEdicaoMatMov(){limparFormMatMov();}

function excluirMatMov(id){
  if(!confirm('Excluir este registro de movimentação de material?'))return;
  DB.matMov=DB.matMov.filter(x=>x.id!==id);
  renderMatMovList();toast('Excluído.');
}

function renderMatMovList(){
  const el=document.getElementById('matmov-list');if(!el)return;
  const ini=document.getElementById('matmov-fil-ini')?.value||'';
  const fim=document.getElementById('matmov-fil-fim')?.value||'';
  const filObra=document.getElementById('matmov-fil-obra')?.value||'';
  const filTipo=document.getElementById('matmov-fil-tipo')?.value||'';
  let ms=[...DB.matMov];
  if(ini)ms=ms.filter(m=>m.dt>=ini);
  if(fim)ms=ms.filter(m=>m.dt<=fim);
  if(filObra)ms=ms.filter(m=>m.obra===filObra);
  if(filTipo)ms=ms.filter(m=>m.tipo===filTipo);
  ms.sort((a,b)=>(b.dt+b.hora).localeCompare(a.dt+a.hora));

  const cntEl=document.getElementById('matmov-count');
  if(cntEl)cntEl.textContent=ms.length?`${ms.length} registro(s)`:'';

  if(!ms.length){
    el.innerHTML='<div class="empty"><div class="ei">🚧</div><p>Nenhuma movimentação registrada'+(filObra||filTipo||ini||fim?' para este filtro':'')+'.</p></div>';
    return;
  }
  el.innerHTML=ms.map(m=>{
    const chegada=m.tipo==='chegada';
    return`<div class="card" style="margin-bottom:10px;border-left:4px solid ${chegada?'var(--ok,#1a9e5c)':'var(--blu,#2550cc)'}">
      <div class="ct" style="display:flex;align-items:center;gap:8px">
        ${chegada?'➡️':'⬅️'} ${esc(m.material)}
        <span style="margin-left:auto;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:${chegada?'rgba(26,158,92,.12)':'rgba(37,80,204,.12)'};color:${chegada?'var(--ok,#1a9e5c)':'var(--bluB,#2550cc)'}">${chegada?'Chegada na Obra':'Saída da Obra'}</span>
      </div>
      <div class="info-resumo" style="margin:8px 0">
        <div class="ii"><label>Data/Hora</label><span>${fmtDate(m.dt)} às ${esc(m.hora)}</span></div>
        <div class="ii"><label>Obra</label><span class="obra">${esc(m.obra)}</span></div>
        <div class="ii"><label>Quantidade</label><span>${m.qtd} ${esc(m.un||'')}</span></div>
        ${m.fornecedor?`<div class="ii"><label>Fornecedor/Transportadora</label><span>${esc(m.fornecedor)}</span></div>`:''}
        ${m.nf?`<div class="ii"><label>Nota Fiscal</label><span>${esc(m.nf)}</span></div>`:''}
        ${m.placa?`<div class="ii"><label>Placa</label><span>${esc(m.placa)}</span></div>`:''}
        ${m.obs?`<div class="ii"><label>Observação</label><span>${esc(m.obs)}</span></div>`:''}
      </div>
      <div class="btn-row">
        <button class="btn btn-ghost" onclick="editarMatMov('${m.id}')">✏️ Editar</button>
        <button class="btn btn-ghost" onclick="excluirMatMov('${m.id}')" style="color:var(--red)">🗑 Excluir</button>
      </div>
    </div>`;
  }).join('');
}

function printRelatorioTransp(){
  const ini=document.getElementById('trel-ini')?.value||'';
  const fim=document.getElementById('trel-fim')?.value||'';
  const origemFil=document.getElementById('trel-origem')?.value||'';
  const destFil=document.getElementById('trel-destino')?.value||'';
  const atvFil=document.getElementById('trel-atv')?.value||'';
  const eqFil=document.getElementById('trel-eq')?.value||'';
  const matFil=document.getElementById('trel-material')?.value||'';

  let lans=[...DB.transpLans].sort((a,b)=>a.dt.localeCompare(b.dt)||a.ts.localeCompare(b.ts));
  if(ini)lans=lans.filter(l=>l.dt>=ini);
  if(fim)lans=lans.filter(l=>l.dt<=fim);
  if(origemFil)lans=lans.filter(l=>l.origemId===origemFil);
  if(destFil)lans=lans.filter(l=>l.destino===destFil);
  if(atvFil)lans=lans.filter(l=>l.atvId===atvFil);
  if(eqFil)lans=lans.filter(l=>l.eqId===eqFil);
  if(matFil)lans=lans.filter(l=>l.material===matFil);

  if(!lans.length){toast('Nenhum ticket para imprimir!','err');return;}

  const totPB=lans.reduce((s,l)=>s+(+l.pb||0),0);
  const totPL=lans.reduce((s,l)=>s+(+l.pl||0),0);
  const eqsUnicos=new Set(lans.map(l=>l.eqId)).size;

  let periodoTxt='Todos os períodos';
  if(ini&&fim)periodoTxt=`${fmtDate(ini)} a ${fmtDate(fim)}`;
  else if(ini)periodoTxt=`A partir de ${fmtDate(ini)}`;
  else if(fim)periodoTxt=`Até ${fmtDate(fim)}`;

  const origemNomeFil=origemFil?(DB.origens.find(o=>o.id===origemFil)?.nome||origemFil):'Todas';
  const atvNomeFil=atvFil?(DB.rdoAtv.find(a=>a.id===atvFil)?.nome||atvFil):'Todas';
  const eqNomeFil=eqFil?(DB.eqs.find(e=>e.id===eqFil)?.mod||eqFil):'Todos';
  const matNomeFil=matFil||'Todos';
  const now=new Date().toLocaleString('pt-BR');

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

  const blocosAtv=atvKeys.map(key=>{
    const g=porAtv[key];
    const tks=[...g.tickets].sort((a,b)=>a.dt.localeCompare(b.dt)||a.ts.localeCompare(b.ts));
    const linhas=tks.map((t,i)=>`
      <tr class="${i%2===0?'ev':''}">
        <td>${fmtDate(t.dt)}</td>
        <td class="ticket">#${esc(t.ticket)}</td>
        <td>${esc(t.origemNome)}</td>
        <td>${esc(t.destino)}</td>
        <td>${esc(t.material)}</td>
        <td>${esc(t.eqMod)}<br><span style="font-size:9px;color:#888">${esc(t.eqEmp||'')}</span></td>
        <td class="num pl">${fmtTon(t.pl)}</td>
      </tr>`).join('');
    return`<div class="stitle">🚛 ${esc(g.nome)}</div>
    <table>
      <thead><tr>
        <th>Data</th><th>Ticket</th><th>Origem</th><th>Destino</th>
        <th>Material</th><th>Equipamento</th>
        <th style="text-align:right">P. Líq. (t)</th>
      </tr></thead>
      <tbody>${linhas}</tbody>
      <tfoot>
        <tr class="tf">
          <td colspan="6"><strong>TOTAL — ${esc(g.nome)} — ${tks.length} viagem(ns)</strong></td>
          <td class="num pl-tot">${fmtTon(g.pl)}</td>
        </tr>
      </tfoot>
    </table>`;
  }).join('');

  const logoEl=document.querySelector('#app-header img');
  const logoSrc=logoEl?logoEl.src:'';

  const html=`<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório de Transporte — ${periodoTxt}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;background:#fff;padding:18px}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;padding-bottom:12px;border-bottom:4px solid #1a3a8a}
.hdr-left{display:flex;align-items:center}
.hdr-left img{height:36px;width:auto;object-fit:contain;margin-right:12px;flex-shrink:0}
.co-name{font-size:16px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1a3a8a}
.co-sub{font-size:9px;color:#888;letter-spacing:.8px;text-transform:uppercase;margin-top:2px}
.pi{text-align:right;font-size:10px;color:#666;line-height:1.6}
.ibox{background:#fffbf0;border:1px solid #fde68a;border-left:4px solid #b45309;border-radius:4px;padding:10px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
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
td.num{text-align:right;font-weight:700;font-family:'Arial Narrow',Arial,sans-serif}
td.pb{color:#c41c1c}
td.pl{color:#15803d}
td.ticket{font-weight:800;color:#b45309;font-size:11px}
.tf td{background:#b45309!important;color:#fff!important;font-weight:700;padding:8px;border:none;font-size:10.5px}
.tf .num{color:#fef3c7!important;font-size:12px;text-align:right}
.tf .pl-tot{color:#bbf7d0!important;font-size:13px;font-weight:900;text-align:right}
.foot{border-top:1px solid #e0e0e0;padding-top:8px;margin-top:10px;display:flex;justify-content:space-between;font-size:9px;color:#bbb}
@media print{body{padding:8px}@page{margin:12mm 8mm;size:A4 landscape}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    ${logoSrc?`<img src="${logoSrc}" alt="CTM">`:''}
    <div><div class="co-name">Construtora Triângulo Mineiro</div><div class="co-sub">Relatório de Transporte de Material — Uberlândia · MG</div></div>
  </div>
  <div class="pi"><div>Emitido em:</div><div><strong>${now}</strong></div><div>Tickets no período: <strong>${lans.length}</strong></div></div>
</div>
<div class="ibox">
  <div class="ii"><label>Período</label><span>${periodoTxt}</span></div>
  <div class="ii"><label>Origem filtrada</label><span class="obra">${esc(origemNomeFil)}</span></div>
  <div class="ii"><label>Destino filtrado</label><span>${esc(destFil||'Todos')}</span></div>
  <div class="ii"><label>Atividade filtrada</label><span class="obra">${esc(atvNomeFil)}</span></div>
  <div class="ii"><label>Caminhão filtrado</label><span>${esc(eqNomeFil)}</span></div>
  <div class="ii"><label>Material filtrado</label><span class="obra">${esc(matNomeFil)}</span></div>
</div>
<div class="stitle">Resumo Geral</div>
<div class="tgrid">
  <div class="tc"><label>📋 Atividades</label><span>${atvKeys.length}</span></div>
  <div class="tc"><label>🎫 Total de Viagens</label><span>${lans.length}</span></div>
  <div class="tc"><label>⚖️ Material Total (Líq.)</label><span class="g">${fmtTon(totPL)} t</span></div>
  <div class="tc"><label>🚛 Equipamentos</label><span class="b">${eqsUnicos}</span></div>
</div>
${blocosAtv}
<div class="foot">
  <span>CTM — Construtora Triângulo Mineiro Ltda · Uberlândia, MG</span>
  <span>Gerado automaticamente • ${now}</span>
</div>

</body></html>`;

  abrirRelatorio(html);
}

/* ══ DESTACAR CAMPOS OBRIGATÓRIOS ══════════════════════════ */
function destacarCamposObrigatorios(){
  document.querySelectorAll('.fg > label').forEach(lb=>{
    if(lb.textContent.includes('*')){
      lb.classList.add('req');
      const fg=lb.closest('.fg');
      const field=fg?.querySelector('input:not([type=checkbox]),select');
      if(field)field.classList.add('req-field');
    }
  });
}

/* ══ INIT ═════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  // Migração: na primeira execução após esta atualização, cria o cadastro
  // de Obras a partir dos nomes já digitados em equipamentos, diárias e RDO.
  if(localStorage.getItem('ctm_obras')===null){
    const nomes=new Set();
    DB.eqs.forEach(e=>{if(e.obra)nomes.add(e.obra.trim());});
    DB.diarias.forEach(d=>{if(d.obra)nomes.add(d.obra.trim());});
    DB.rdoLans.forEach(l=>{if(l.obra)nomes.add(l.obra.trim());});
    DB.obras=[...nomes].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR')).map(nome=>({id:uid(),nome}));
  }

  // Limpa lançamentos órfãos (de equipamentos já excluídos anteriormente)
  const eqIds=new Set(DB.eqs.map(e=>e.id));
  const lansAtuais=DB.lans;
  const lansLimpos=lansAtuais.filter(l=>eqIds.has(l.eqId));
  if(lansLimpos.length!==lansAtuais.length)DB.lans=lansLimpos;

  // Limpa diárias órfãs (de funcionários já excluídos anteriormente)
  const funcIds=new Set(DB.func.map(f=>f.id));
  const diasAtuais=DB.diarias;
  const diasLimpas=diasAtuais.filter(d=>funcIds.has(d.funcId));
  if(diasLimpas.length!==diasAtuais.length)DB.diarias=diasLimpas;

  document.getElementById('lan-dt').value=todayISO();
  // inicializar campos do módulo refeição
  const rlanDt=document.getElementById('rlan-dt');
  if(rlanDt)rlanDt.value=todayISO();
  const mesAtual=todayISO().slice(0,7);
  const rlanMes=document.getElementById('rlan-filtro-mes');
  if(rlanMes)rlanMes.value=mesAtual;
  // relatório: período padrão = mês atual (dia 1 até hoje)
  const rrelDtIni=document.getElementById('rrel-dt-ini');
  const rrelDtFim=document.getElementById('rrel-dt-fim');
  if(rrelDtIni)rrelDtIni.value=mesAtual+'-01';
  if(rrelDtFim)rrelDtFim.value=todayISO();
  // inicializar campo de data do RDO
  const rdoLanDt=document.getElementById('rdo-lan-dt');
  if(rdoLanDt)rdoLanDt.value=todayISO();
  // inicializar campo de data do Transporte
  const transpDt=document.getElementById('transp-dt');
  if(transpDt)transpDt.value=todayISO();
  renderEqList();
  renderFuncList();
  renderObraList();
  renderRdoAtvList();
  popularSelectsObra();
  renderColSelector();
  updateDBStatus();
  destacarCamposObrigatorios();
  configurarAbasA11y();
  const ne=DB.eqs.length,nl=DB.lans.length,nf=DB.func.length,nd=DB.diarias.length,nrl=DB.rdoLans.length,nr=DB.refLans.length,nra=DB.rdoAtv.length,no=DB.obras.length,nori=DB.origens.length,ntr=DB.transpLans.length,nma=DB.manuts.length,nmo=DB.movObra.length,nts=DB.transpSimples.length,nab=DB.abasts.length,nmm=DB.matMov.length,temRest=!!DB.restaurante;
  setTimeout(()=>{
    if(ne===0&&nl===0&&nf===0&&nd===0&&nr===0&&nrl===0&&nra===0&&no===0&&nori===0&&ntr===0&&nma===0&&nmo===0&&nts===0&&nab===0&&nmm===0&&!temRest){
      toast('⚠ Banco vazio — buscando dados na nuvem (Firebase)...','ok');
    } else {
      toast(`✓ ${nl} lanç. · ${ne} equip. · ${nf} func. · ${nd} diárias · ${nrl} viagens · ${ntr} transp. carregados`,'ok');
    }
  },700);
});
