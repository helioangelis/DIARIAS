const { initializeTestEnvironment, assertSucceeds, assertFails, readRules } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');

const rules = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8');

(async () => {
  const env = await initializeTestEnvironment({
    projectId: 'angelis-gerenciamento',
    firestore: { rules, port: 8080, host: '127.0.0.1' },
  });
  await env.clearFirestore();

  const MCP = 'zvIXSQxdBxfrDFTtoVp6hULzsj02';
  const A = 'contaA_empresaA', B = 'contaB_empresaB';

  // seed: documento existente da empresa B (gravação pelo próprio B)
  const ctxB = env.authenticatedContext(B);
  await assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').set({ listas: [1, 2, 3] }));
  await assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/perfil/empresa').set({ razao: 'Empresa B' }));

  const ctxA = env.authenticatedContext(A);
  const ctxAnon = env.unauthenticatedContext();
  const ctxM = env.authenticatedContext(MCP);

  let pass = 0, fail = 0;
  async function t(nome, fn) {
    try { await fn(); pass++; console.log('PASS | ' + nome); }
    catch (e) { fail++; console.log('FAIL | ' + nome + '  :: ' + (e.message || e).replace(/\n/g, ' ').slice(0, 150)); }
  }

  // 1) Empresa A não lê/escreve dados de B
  await t('A NÃO deve ler dados de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('A NÃO deve listar dados de B', () => assertFails(ctxA.firestore().collection('usuarios/' + B + '/dados').get()));
  await t('A NÃO deve gravar em B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').set({ x: 1 })));
  await t('A NÃO deve apagar de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').delete()));
  await t('A NÃO deve ler perfil de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/perfil/empresa').get()));

  // 2) deslogado não lê nada
  await t('anon deve ter get NEGADO (dados)', () => assertFails(ctxAnon.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('anon deve ter get NEGADO (perfil)', () => assertFails(ctxAnon.firestore().doc('usuarios/' + B + '/perfil/empresa').get()));
  await t('anon deve ter config/master NEGADO', () => assertFails(ctxAnon.firestore().doc('config/master').get()));

  // 3) config/master: ninguém além do master atual altera
  // seed do master (integração: simular bootstrap)
  await assertSucceeds(ctxA.firestore().doc('config/master').set({ uid: MCP })); // create permitido enquanto !existeMaster
  await t('A (não-master) não deve trocar config/master', () => assertFails(ctxB.firestore().doc('config/master').set({ uid: B })));
  await t('MASTER deve poder manter config/master', () => assertSucceeds(ctxM.firestore().doc('config/master').set({ uid: MCP })));
  // (recomendação do usuário: write:false p/ todos via regra — comport ATUAL: master tem acesso)

  // 4) validação de tipo/tamanho pelo dono do doc
  const grande = 'x'.repeat(900 * 1024); // ~900KB < limite de 1MiB do Firestore
  await t('regras ACEITAM campo gigante (~900KB) — falta validação', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_eqs').set({ payload: grande })));
  await t('regras ACEITAM tipos absurdos (função/modelo livre) — falta validação', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_nv').set({ html: '<script>alert(1)</script>', nota: -1e9, lista: [1, 2, 3] }))); // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag — payload de TESTE intencional
  await t('doc de 1.2MiB deve falhar (limite físico do Firestore)', async () => {
    await assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_grande').set({ payload: 'x' + 'y'.repeat(1300 * 1024) }));
  });

  // 5) MASTER lê dados de outra empresa (comport ATUAL permitido pelas regras)
  await t('MASTER deve poder LER dados de B (manutenção)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('MASTER deve poder ESCRVER em B (manutenção, reforça risco XSS)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/dados/ctm_ataque').set({ payload: '<img onerror>' })));

  // 6) controles positivos
  await t('A lê/gravar no próprio doc', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_eqs').set({ ok: true })));
  await t('qualquer logado lê config/master (leitura exposta do uid do master)', () => assertSucceeds(ctxB.firestore().doc('config/master').get()));

  console.log('\nRESUMO: ' + pass + ' pass / ' + fail + ' fail');
  await env.cleanup();
  process.exit(fail ? 2 : 0);
})();
