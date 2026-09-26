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

