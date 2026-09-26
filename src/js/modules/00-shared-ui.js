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

