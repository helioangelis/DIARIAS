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

