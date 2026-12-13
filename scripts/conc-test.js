/* Simulação de concorrência/outbox do Angelis contra o EMULADOR.
   Usa as funções PURAS reais extraídas de src/31-script-core.html:
   fsRecordId, fsSame, fsClone, fsDefaultValue, fsDelta, fsApplyDelta
   e replica o fluxo exato de fsFlushKey (runTransaction + merge + outbox). */
const fs = require('fs');
const path = require('path');
const { initializeTestEnvironment, assertSucceeds } = require('@firebase/rules-unit-testing');

// ---- extração das funções reais do app ----
const src = fs.readFileSync(path.join(__dirname, '..', 'src', '31-script-core.html'), 'utf8');
function extract(name, extra = 0) {
  const i = src.indexOf('function ' + name);
  if (i < 0) throw new Error('fn não encontrada: ' + name);
  // fecha chaves de forma robusta
  let depth = 0, end = -1;
  for (let j = i; j < src.length && j < i + 20000; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return src.slice(i, end);
}
const code = [
  extract('fsRecordId'), extract('fsClone'), extract('fsSame'),
  extract('fsDefaultValue'), extract('fsDelta'), extract('fsApplyDelta'),
  extract('fsUpdatedAtMillis'),
].join('\n');
eval(code);

const MCP = 'concorrenciaUid', REF = 'usuarios/' + MCP + '/dados/ctm_lans';
const R1 = { id: 'it1', obra: 'OBRA-A', qtd: 10 };   // item editado pelos dois

(async () => {
  const env = await initializeTestEnvironment({
    projectId: 'angelis-gerenciamento',
    firestore: { rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8'), port: 8080, host: '127.0.0.1' },
  });
  await env.clearFirestore();
  const fire = env.authenticatedContext(MCP).firestore();
  const db = () => fire;

  // réplica fiel de fsFlushKey (merge por último a flushar)
  const flush = async (device, pending, isoStamp) => {
    const ref = db().doc(REF);
    const task = db().runTransaction(tr =>
      tr.get(ref).then(doc => {
        const remote = doc.exists && doc.data() && Object.prototype.hasOwnProperty.call(doc.data(), 'value') ? doc.data().value : fsDefaultValue(pending.type === 'replace' ? {} : []);
        const merged = fsApplyDelta(remote, pending);
        const remoteTs = doc.exists && doc.data() ? fsUpdatedAtMillis(doc.data().updatedAt) : 0;
        tr.set(ref, { value: merged, updatedAt: { seconds: isoStamp / 1000, nanoseconds: 0 } });
        return { value: merged };
      }));
    return task;
  };

  const find = (a) => { const x = (a || []).find(v => v.id === R1.id); return x ? x : null; };

  // ---------- SEED inicial: item comum ----------
  await assertSucceeds(db().doc(REF).set({ value: [R1], updatedAt: { seconds: 1, nanoseconds: 0 } }));

  // ---------- S1: 2 dispositivos online, itens DIFERENTES ----------
  {
    const pend1 = fsDelta([R1], [{ ...R1, qtd: 11 }, { id: 'c1', obra: 'OBRA-A', dev: 'D1' }]);
    const pend2 = fsDelta([R1], [{ ...R1 }, { id: 'c2', obra: 'OBRA-A', dev: 'D2' }]);
    const r1 = await flush('D1', pend1, Date.now());
    const r2 = await flush('D2', pend2, Date.now());
    const final = r2.value;
    const ok = final.some(v => v.id === 'c1') && final.some(v => v.id === 'c2');
    console.log('S1 itens DIFERENTES, ambos online => ' + (ok ? 'CONCILIADOS (nenhum perde item)' : 'PERDA!') + ' | itens finais: ' + final.map(v => v.id).join(','));

    // S1b: MESMO item editado por ambos (campos diferentes)
    const p1 = fsDelta([R1], [{ ...R1, qtd: 20 }]);
    await flush('D1', p1, Date.now());
    const atual = (await db().doc(REF).get()).data().value;
    const p2 = fsDelta(atual, [{ ...R1, obra: 'OBRA-A-EDITADA-PORMONTE' }]);
    const r = await flush('D2', p2, Date.now());
    const item = find(r.value);
    console.log('S1b MESMO item, edits diferentes => ' + JSON.stringify(item) + (item.qtd === 20 && item.obra === 'OBRA-A' ? ' (perdeu edit de D1 em obra? NAO — merge por item inteiro: venceu o ÚLTIMO flush em TODOS os campos)' : ' (venceu último)'));
  }

  // reset
  await db().doc(REF).set({ value: [R1], updatedAt: { seconds: 1, nanoseconds: 0 } });

  // ---------- S2: D1 OFFLINE edita mesmo item; D2 ONLINE edita e flusha; depois D1 volta ----------
  {
    const pendD1 = fsDelta([R1], [{ ...R1, qtd: 555 }]); // D1 offline: só na fila
    // D2 edita usando visão STALE (sem saber do edit de D1... espera: D1 não flushou) — D2 edita OUTRO item e o MESMO? melhor: D2 edita MESMO item
    await flush('D2', fsDelta([R1], [{ ...R1, qtd: 777, obs: 'editado-d2' }]), Date.now());
    // D1 reconecta e flusha o pendente antigo
    const r = await flush('D1', pendD1, Date.now());
    const item = find(r.value);
    console.log('S2 D1 OFFLINE, depois volta => item final: ' + JSON.stringify(item) + (item.obs === 'editado-d2' && item.qtd === 555 ? ' => PERDA SILENCIOSA do qtd=777/obs de D2 (D1-venc-LWW)' : ' => merge ok'));
  }

  // ---------- S3: conflito delete vs edit ----------
  await db().doc(REF).set({ value: [R1, { id: 'it2', obra: 'OBRA-A' }], updatedAt: { seconds: 2, nanoseconds: 0 } });
  // D1 apaga it1 offline (delta: deletes:[it1]); D2 edita it2 e R1? foco conflito: D2 edita it1 offline, ambos voltam, ordem delete antes do edit
  {
    const pendDelete = { type: 'array', upserts: [], deletes: [R1.id] };
    const pendEditD2 = fsDelta([R1], [{ ...R1, obs: 'editado-antes-do-delete' }]);
    // D1 delete primeiro, depois D2 edit stale
    const r1 = await flush('D1', pendDelete, Date.now());
    const r2 = await flush('D2', pendEditD2, Date.now());
    const item = find(r2.value);
    console.log('S3a DELETE(D1) vs EDIT(D2), delete primeiro => item final: ' + JSON.stringify(item) + ' => ' + (item ? 'ZUMBI (deletado voltou)' : 'removido (edit perdido)'));
    // ordem contrária
    await db().doc(REF).set({ value: [R1], updatedAt: { seconds: 2, nanoseconds: 0 } });
    const a = await flush('D2', pendEditD2, Date.now());
    const b = await flush('D1', pendDelete, Date.now());
    console.log('S3b DELETE(D1) vs EDIT(D2), edit primeiro => item final: ' + JSON.stringify(find(b.value)) + ' => edit PERDIDO por delete posterior');
  }

  // ---------- S4: outbox de backup gigante (10k itens ~ 800KB) ----------
  {
    const big = [];
    for (let i = 0; i < 10000; i++) big.push({ id: 'g' + i, obs: 'A'.repeat(80) });
    const ref = db().doc(REF);
    try {
      await db().runTransaction(tr => tr.get(ref).then(d => {
        const remote = d.exists ? d.data().value : [];
        const merged = fsApplyDelta(remote, { type: 'replace', value: big });
        tr.set(ref, { value: merged, updatedAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 } });
        return merged;
      }));
      console.log('S4 10k itens no DOC => aceito (docs de {value} SEM limite lógico)');
    } catch (e) {
      console.log('S4 10k itens no DOC => rejeitado: ' + (e.message || e).slice(0, 90));
    }
  }

  await env.cleanup();
  process.exit(0);
})().catch(e => { console.error('ERRO:', e); process.exit(1); });
