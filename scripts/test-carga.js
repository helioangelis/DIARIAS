/* ═══════════════════════════════════════════════════════════════════
   TESTE DE CARGA / CONCORRÊNCIA (emulador local :8080)
   Simula o comportamento do app com mais de 10 usuários:
     A) 12 EMPRESAS distintas gravando em rajada (isolamento + latência)
     B) 12 usuários SIMULTÂNEOS da MESMA empresa gravando lançamentos
        diferentes no MESMO documento — prova do merge 3-way (sem perda)
     C) "Outro aparelho" entrando depois e hidratando (leitura do estado)
   Replica fielmente o fluxo real do app (src/31-script-core.html):
     transação → lê remoto → fsApplyDelta3 → set { value, updatedAt }
   Uso:  node scripts/test-carga.js   (emulador precisa estar rodando)
   ═══════════════════════════════════════════════════════════════════ */
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');

const rules = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8');

/* ── cópias fiéis das funções de merge do app (src/31) ────────────── */
function fsClone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function fsSame(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; } }
function fsRecordId(v) { return v && v.id !== undefined && v.id !== null ? String(v.id) : null; }
function fsDelta(base, next) {
  if (fsSame(base, next)) return null;
  if (Array.isArray(base) && Array.isArray(next) && base.every(v => fsRecordId(v) !== null) && next.every(v => fsRecordId(v) !== null)) {
    const before = new Map(base.map(v => [fsRecordId(v), v]));
    const after = new Map(next.map(v => [fsRecordId(v), v]));
    const upserts = []; after.forEach((value, id) => { if (!before.has(id) || !fsSame(before.get(id), value)) upserts.push(fsClone(value)); });
    const deletes = []; before.forEach((value, id) => { if (!after.has(id)) deletes.push(id); });
    if (!upserts.length && !deletes.length) return null;
    const tocados = new Set(upserts.map(v => fsRecordId(v)).concat(deletes));
    const bases = []; before.forEach((v, id) => { if (tocados.has(id)) bases.push(fsClone(v)); });
    return { type: 'array', upserts, deletes, bases };
  }
  return { type: 'replace', value: fsClone(next) };
}
function fsApplyDelta3(base, delta) {
  if (!delta) return fsClone(base);
  if (delta.type !== 'array') {
    // replace: assume remote desconhecido → sobrescreve (como no app)
    return fsClone(delta.value);
  }
  let result = Array.isArray(base) ? fsClone(base) : [];
  const bases = new Map((delta.bases || []).map(v => [fsRecordId(v), v]));
  const removed = new Set(delta.deletes || []);
  if (removed.size) result = result.filter(item => { const id = fsRecordId(item); if (!removed.has(id)) return true; const b = bases.get(id); return b !== undefined && !fsSame(item, b); });
  (delta.upserts || []).forEach(item => {
    const id = fsRecordId(item); if (id === null) return;
    const b = bases.get(id);
    const index = result.findIndex(e => fsRecordId(e) === id);
    if (index < 0) { if (b === undefined) result.push(fsClone(item)); }
    else {
      const cur = result[index];
      if (b !== undefined && !fsSame(cur, b)) {
        const out = fsClone(cur);
        for (const k in item) if (Object.prototype.hasOwnProperty.call(item, k) && fsSame(cur[k], b[k])) out[k] = fsClone(item[k]);
        result[index] = out;
      } else result[index] = fsClone(item);
    }
  });
  return result;
}
/* grava EXATAMENTE como o fsFlushKey do app — incluindo o retry com
   backoff que o app faz no catch (fsScheduleRetry, até 5 tentativas) */
function flushComoApp(db, uid, key, delta, writeAt, maxTentativas) {
  const ref = db.doc('usuarios/' + uid + '/dados/' + key);
  const tentar = async (n) => {
    try {
      return await db.runTransaction(async t => {
        const doc = await t.get(ref);
        const remote = doc.exists && doc.data() && Object.prototype.hasOwnProperty.call(doc.data(), 'value') ? doc.data().value : [];
        const merged = fsApplyDelta3(remote, delta);
        const remoteTs = doc.exists && doc.data() && typeof doc.data().updatedAt === 'number' ? doc.data().updatedAt : 0;
        const updatedAt = Math.max(writeAt, remoteTs + 1);
        t.set(ref, { value: merged, updatedAt });
        return { n: Array.isArray(merged) ? merged.length : 1, tamRemoto: Array.isArray(remote) ? remote.length : 0 };
      });
    } catch (e) {
      const codigo = e.code || '';
      const contavel = codigo === 'failed-precondition' || codigo === 'aborted' || codigo === 'unavailable';
      if (contavel && n < (maxTentativas || 10)) {
        await new Promise(r => setTimeout(r, 500 * n)); // backoff crescente (app: 1s→2s→4s…; aqui encurtado)
        return tentar(n + 1);
      }
      throw e;
    }
  };
  return tentar(1);
}

(async () => {
  const t0 = Date.now();
  const env = await initializeTestEnvironment({
    projectId: 'angelis-gerenciamento',
    firestore: { rules, port: 8080, host: '127.0.0.1' },
  });
  try { await env.clearFirestore(); } catch (e) {
    await new Promise(r => setTimeout(r, 1500));
    await env.clearFirestore(); // emulador às vezes cancela a 1ª chamada após restart
  }
  const MCP = 'zvIXSQxdBxfrDFTtoVp6hULzsj02';

  // seed do MASTER (como no app: a primeira conta reivindica config/master)
  await assertSucceeds(env.authenticatedContext(MCP).firestore().doc('config/master').set({ uid: MCP, reivindicadoEm: Date.now() }));

  const lat = { A: [], B: [] };
  const erros = [];
  let okA = 0, failA = 0, okB = 0, failB = 0, isolamentoOK = 0, isolamentoFAIL = 0;

  /* ══ A) 20 EMPRESAS CONCORRENTES ═══════════════════════════════════ */
  const N_EMPRESAS = 20;
  const MODULOS = ['ctm_lans', 'ctm_eqs', 'ctm_func', 'ctm_obras', 'ctm_rdoatv', 'ctm_matmov'];
  const TAM = { ctm_lans: 30, ctm_eqs: 15, ctm_func: 20, ctm_obras: 5, ctm_rdoatv: 10, ctm_matmov: 12 };

  const promessasA = [];
  for (let e = 1; e <= N_EMPRESAS; e++) {
    const uid = 'emp' + String(e).padStart(2, '0') + '_empresa';
    const ctx = env.authenticatedContext(uid);
    for (const mod of MODULOS) {
      const itens = Array.from({ length: TAM[mod] }, (_, i) => ({
        id: 'e' + e + '_' + mod + '_' + i,
        nome: mod + ' item ' + i + ' da empresa ' + e,
        valor: i * 10, obs: 'carga simulada'
      }));
      const ini = Date.now();
      promessasA.push(
        flushComoApp(ctx.firestore(), uid, mod, fsDelta([], itens), Date.now())
          .then(() => { lat.A.push(Date.now() - ini); okA++; })
          .catch(err => { failA++; erros.push('A ' + uid + '/' + mod + ': ' + (err.code || err.message || err).toString().slice(0, 80)); })
      );
    }
  }
  // tentativas de invasão entre empresas (devem falhar)
  const invasoes = [];
  for (let e = 2; e <= N_EMPRESAS; e++) {
    const alvo = 'emp01_empresa';
    const ctx = env.authenticatedContext('emp' + String(e).padStart(2, '0') + '_empresa');
    invasoes.push(
      assertFails(ctx.firestore().doc('usuarios/' + alvo + '/dados/ctm_lans').set({ value: [{ id: 'invasor' }], updatedAt: Date.now() }))
        .then(() => { isolamentoOK++; })
        .catch(() => { isolamentoFAIL++; erros.push('ISOLAMENTO: emp' + e + ' gravou em emp01!'); })
    );
    invasoes.push(
      assertFails(ctx.firestore().doc('usuarios/' + alvo + '/dados/ctm_lans').get())
        .then(() => { isolamentoOK++; })
        .catch(() => { isolamentoFAIL++; erros.push('ISOLAMENTO: emp' + e + ' leu emp01!'); })
    );
  }
  await Promise.all([...promessasA, ...invasoes]);

  /* ══ B) 20 USUÁRIOS SIMULTÂNEOS DA MESMA EMPRESA ═══════════════════ */
  const UID_B = 'emp03_empresa'; // empresa já com ctm_lans (30 itens) do cenário A
  const POR_USUARIO = 5; // 20 × 5 = 100 lançamentos NOVOS no mesmo doc
  const promessasB = [];
  const tamanhosB = [];
  for (let u = 1; u <= 20; u++) {
    const ctx = env.authenticatedContext(UID_B);
    const itens = Array.from({ length: POR_USUARIO }, (_, i) => ({
      id: 'usr' + String(u).padStart(2, '0') + '_lan_' + i,
      nome: 'lançamento do usuário ' + u + ' nº ' + i,
      valor: u * 100 + i, obs: 'concorrência'
    }));
    const ini = Date.now();
    promessasB.push(
      flushComoApp(ctx.firestore(), UID_B, 'ctm_lans', fsDelta([], itens), Date.now())
        .then(r => { lat.B.push(Date.now() - ini); okB++; tamanhosB.push('usr' + u + '→' + r.n + 'itens(remoto ' + r.tamRemoto + ')'); })
        .catch(err => { failB++; erros.push('B usr' + u + ': ' + (err.code || err.message || err).toString().slice(0, 80)); })
    );
  }
  await Promise.all(promessasB);

  // integridade: os 30 originais + 60 novos = 90 itens, nenhum perdido
  const leitor = env.authenticatedContext(UID_B).firestore();
  const docFinal = await leitor.doc('usuarios/' + UID_B + '/dados/ctm_lans').get();
  const final = docFinal.data().value || [];
  const ids = new Set(final.map(v => v.id));
  const esperados = [];
  for (let i = 0; i < 30; i++) esperados.push('e3_ctm_lans_' + i); // mesmo formato do cenário A ('e'+e+'_')
  for (let u = 1; u <= 20; u++) for (let i = 0; i < POR_USUARIO; i++) esperados.push('usr' + String(u).padStart(2, '0') + '_lan_' + i);
  const perdidos = esperados.filter(id => !ids.has(id));
  const duplicados = final.length - ids.size;
  console.log('   [diag] tamanhos pós-merge: ' + tamanhosB.join(', '));

  /* ══ C) OUTRO APARELHO HIDRATANDO (leitura do estado consolidado) ══ */
  const iniC = Date.now();
  const snap = await leitor.collection('usuarios/' + UID_B + '/dados').get();
  const hidratados = snap.size;
  const latC = Date.now() - iniC;

  /* ══ D) MASTER lê TODAS as 12 empresas (navegação de suporte) ══════ */
  const iniD = Date.now();
  let masterLeu = 0;
  for (let e = 1; e <= N_EMPRESAS; e++) {
    const uid = 'emp' + String(e).padStart(2, '0') + '_empresa';
    const s = await env.authenticatedContext(MCP).firestore().doc('usuarios/' + uid + '/dados/ctm_lans').get();
    if (s.exists) masterLeu++;
  }
  const latD = Date.now() - iniD;

  /* ══ RELATÓRIO ════════════════════════════════════════════════════ */
  const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p / 100))] : null; };
  const resumo = a => a.length ? ('média ' + Math.round(a.reduce((x, y) => x + y, 0) / a.length) + 'ms · p50 ' + pct(a, 50) + 'ms · p95 ' + pct(a, 95) + 'ms · máx ' + Math.max(...a) + 'ms') : '—';

  console.log('════════ TESTE DE CARGA — ' + N_EMPRESAS + ' empresas + 20 usuários simultâneos ════════');
  console.log('A) ' + N_EMPRESAS + ' empresas × ' + MODULOS.length + ' módulos (' + Object.values(TAM).reduce((a, b) => a + b, 0) + ' registros):');
  console.log('   gravadas OK: ' + okA + ' | falhas: ' + failA + ' | ' + resumo(lat.A));
  console.log('   isolamento entre empresas: ' + isolamentoOK + ' bloqueios corretos / ' + isolamentoFAIL + ' vazamentos');
  console.log('B) 20 usuários da MESMA empresa no MESMO doc (ctm_lans):');
  console.log('   gravados OK: ' + okB + ' | falhas: ' + failB + ' | ' + resumo(lat.B));
  console.log('   integridade: esperados ' + esperados.length + ' itens → encontrados ' + ids.size + (perdidos.length ? ' | ⚠ PERDIDOS (' + perdidos.length + '): ' + perdidos.join(',') : ' | ✓ NENHUM PERDIDO') + (duplicados > 0 ? ' | ⚠ ' + duplicados + ' duplicados' : ' | sem duplicados'));
  console.log('C) hidratação (outro aparelho): ' + hidratados + ' docs em ' + latC + 'ms');
  console.log('D) MASTER lendo as ' + N_EMPRESAS + ' empresas: ' + masterLeu + '/' + N_EMPRESAS + ' em ' + latD + 'ms');
  if (erros.length) { console.log('\nERROS:'); erros.slice(0, 10).forEach(e => console.log('  ' + e)); }
  console.log('\nTempo total do teste: ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
  const problema = failA + failB + isolamentoFAIL + perdidos.length + duplicados;
  console.log(problema === 0 ? 'RESULTADO: TUDO OK ✓' : 'RESULTADO: ' + problema + ' problema(s) ⚠');
  await env.cleanup();
  process.exit(problema ? 2 : 0);
})().catch(e => { console.error('FALHA GERAL:', e); process.exit(1); });
