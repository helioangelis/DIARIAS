const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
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
  const AGORA = () => Date.now();
  const DIA = 86400000;

  // seed: perfil PRIMEIRO (as regras medem o teste pela criação do perfil),
  // depois os dados — sempre pelo próprio usuário, no formato do app.
  const ctxB = env.authenticatedContext(B);
  await assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/perfil/empresa').set({ razao: 'Empresa B', criadoEmMs: AGORA() }));
  await assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').set({ value: [1, 2, 3], updatedAt: AGORA() }));

  const ctxA = env.authenticatedContext(A);
  const ctxAnon = env.unauthenticatedContext();
  const ctxM = env.authenticatedContext(MCP);
  // seed do perfil de A (mínimo; o teste 6 completa os campos via merge)
  await assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ criadoEmMs: AGORA() }));

  let pass = 0, fail = 0;
  async function t(nome, fn) {
    try { await fn(); pass++; console.log('PASS | ' + nome); }
    catch (e) { fail++; console.log('FAIL | ' + nome + '  :: ' + (e.message || e).replace(/\n/g, ' ').slice(0, 150)); }
  }

  // 1) Empresa A não lê/escreve dados de B
  await t('A NÃO deve ler dados de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('A NÃO deve listar dados de B', () => assertFails(ctxA.firestore().collection('usuarios/' + B + '/dados').get()));
  await t('A NÃO deve gravar em B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').set({ value: [{ x: 1 }], updatedAt: AGORA() })));
  await t('A NÃO deve apagar de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').delete()));
  await t('A NÃO deve ler perfil de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/perfil/empresa').get()));

  // 2) deslogado não lê nada
  await t('anon deve ter get NEGADO (dados)', () => assertFails(ctxAnon.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('anon deve ter get NEGADO (perfil)', () => assertFails(ctxAnon.firestore().doc('usuarios/' + B + '/perfil/empresa').get()));
  await t('anon deve ter config/master NEGADO', () => assertFails(ctxAnon.firestore().doc('config/master').get()));

  // 3) config/master: só o uid do criador pode reivindicar (SEC-02)
  await t('outra conta NÃO deve criar config/master (SEC-02)', () => assertFails(ctxB.firestore().doc('config/master').set({ uid: B })));
  await t('outra conta NÃO deve criar config/master apontando p/ uid real (SEC-02)', () => assertFails(ctxA.firestore().doc('config/master').set({ uid: MCP })));
  await t('MASTER real deve criar config/master (bootstrap)', () => assertSucceeds(ctxM.firestore().doc('config/master').set({ uid: MCP })));
  await t('A (não-master) não deve trocar config/master', () => assertFails(ctxB.firestore().doc('config/master').set({ uid: B })));
  await t('MASTER deve poder manter config/master', () => assertSucceeds(ctxM.firestore().doc('config/master').set({ uid: MCP })));

  // 4) validação de forma/tamanho dos dados (regras recusam fora do formato)
  const grande = 'x'.repeat(900 * 1024); // ~900KB
  await t('campo fora do formato ({payload: 900KB}) deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_eqs').set({ payload: grande })));
  await t('tipos/keys absurdos ({html, nota, lista}) devem FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_nv').set({ html: '<img src=x onerror=alert(1)>', nota: -1e9, lista: [1, 2, 3] }))); // payload de TESTE: injeção genérica (regras recusam por forma)
  await t('chave fora da lista de módulos deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_qualquer').set({ value: [1], updatedAt: AGORA() })));
  await t('updatedAt negativo deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_lans').set({ value: [], updatedAt: -5 })));
  await t('updatedAt 2 dias no futuro deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_lans').set({ value: [], updatedAt: AGORA() + 2 * DIA })));
  await t('string gigante dentro do formato (1.3MB) deve FALHAR (validação ou limite físico)', async () => {
    let rejeitado = false;
    try { await ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_eqs').set({ value: 'x'.repeat(1300 * 1024), updatedAt: AGORA() }); }
    catch (e) { rejeitado = true; }
    if (!rejeitado) throw new Error('esperava rejeição da escrita gigante');
  });
  await t('formato correto do app deve PASSAR (empresa em teste — SEC-04)', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_eqs').set({ value: [{ id: 'a', nome: 'Escavadeira' }], updatedAt: AGORA() })));

  // 5) MASTER lê/Escreve dados de outra empresa (manutenção — formato validado)
  await t('MASTER deve poder LER dados de B (manutenção)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').get()));
  await t('MASTER deve poder ESCREVER em B no formato válido (manutenção)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/dados/ctm_eqs').set({ value: ['<img onerror>'], updatedAt: AGORA() })));
  await t('MASTER NÃO deve ESCREVER fora do formato em B', () => assertFails(ctxM.firestore().doc('usuarios/' + B + '/dados/ctm_excecao').set({ payload: 'x' })));

  // 6) perfil e limites: forma validada (merge, sem reescrever criadoEmMs — SEC-04)
  await t('perfil completo do app deve PASSAR (update via merge)', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({
    razao: 'Empresa A', cnpj: '12.345.678/0001-90', contato: 'contato@a.com', cidade: 'Uberlândia', cor: '#15803d', logo: '', atualizadoEm: AGORA()
  }, { merge: true })));
  await t('perfil com logo dataURL PNG deve PASSAR', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==' }, { merge: true })));
  await t('logo malicioso (não é dataURL de imagem) deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ logo: '"><img src=x onerror=alert(1)>' }, { merge: true })));
  await t('razao de 300 caracteres deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ razao: 'R'.repeat(300) }, { merge: true })));
  await t('perfil com campo desconhecido deve FALHAR', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ admin: true }, { merge: true })));
  await t('limites fora da forma (campo estranho) deve FALHAR para não-master', () => assertFails(ctxA.firestore().doc('config/limites').set({ dias: 30, maxRegistros: 100, hacker: true })));
  await t('limites válidos pelo MASTER devem PASSAR', () => assertSucceeds(ctxM.firestore().doc('config/limites').set({ dias: 30, maxRegistros: 100 })));
  await t('limites com valores absurdos devem FALHAR', () => assertFails(ctxM.firestore().doc('config/limites').set({ dias: 999999, maxRegistros: -1 })));

  // 7) controles positivos
  await t('A lê/gravar no próprio doc (formato correto)', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/dados/ctm_lans').set({ value: [], updatedAt: AGORA() })));
  await t('qualquer logado lê config/master (leitura exposta do uid do master)', () => assertSucceeds(ctxB.firestore().doc('config/master').get()));

  // 8) assinatura da empresa (liberação pós-teste) — escrita exclusiva do MASTER
  await t('A deve poder LER a própria assinatura (inexistente)', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/assinatura/situacao').get()));
  await t('A NÃO deve gravar a própria assinatura (autopromoção)', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA() })));
  await t('A NÃO deve apagar a própria assinatura', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/assinatura/situacao').delete()));
  await t('A NÃO deve ler assinatura de B', () => assertFails(ctxA.firestore().doc('usuarios/' + B + '/assinatura/situacao').get()));
  await t('anon NÃO deve ler assinatura de B', () => assertFails(ctxAnon.firestore().doc('usuarios/' + B + '/assinatura/situacao').get()));
  await t('MASTER deve gravar assinatura ATIVA em B', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA() })));
  await t('MASTER deve gravar assinatura SUSPENSA em B (com obs)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'suspensa', liberadoEm: AGORA(), obs: 'inadimplente desde 11/2026' })));
  await t('MASTER deve LER assinatura de B', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').get()));
  await t('MASTER NÃO deve gravar status desconhecido', () => assertFails(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'vitalicia', liberadoEm: AGORA() })));
  await t('MASTER NÃO deve gravar campo estranho na assinatura', () => assertFails(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA(), plano: 'gold' })));
  await t('MASTER NÃO deve gravar liberadoEm 2 dias no futuro', () => assertFails(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA() + 2 * DIA })));
  await t('MASTER NÃO deve gravar obs gigante (>280)', () => assertFails(ctxM.firestore().doc('usuarios/' + B + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA(), obs: 'o'.repeat(300) })));
  await t('B lê a própria assinatura gravada pelo MASTER (ativa)', () => assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/assinatura/situacao').get()));

  // 9) SEC-10: documentos com nome fixo (empresa / situacao)
  await t('perfil em doc com outro nome deve FALHAR (SEC-10)', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/extra').set({ razao: 'Fantasma' })));
  await t('assinatura em doc com outro nome deve FALHAR (SEC-10)', () => assertFails(ctxM.firestore().doc('usuarios/' + A + '/assinatura/extra').set({ status: 'ativa', liberadoEm: AGORA() })));

  // 10) SEC-04: teste (trial) real — a gravação de dados é medida no servidor
  const C = 'contaC_empresaC';
  const ctxC = env.authenticatedContext(C);
  await t('empresa com perfil criado há 31 dias deve conseguir criar o perfil', () => assertSucceeds(ctxC.firestore().doc('usuarios/' + C + '/perfil/empresa').set({
    razao: 'Empresa C', criadoEmMs: AGORA() - 31 * DIA, criadoEm: new Date(AGORA() - 31 * DIA)
  })));
  await t('TESTE EXPIRADO (31 dias, limite 30) NÃO deve gravar dados', () => assertFails(ctxC.firestore().doc('usuarios/' + C + '/dados/ctm_eqs').set({ value: [], updatedAt: AGORA() })));
  await t('MASTER deve poder escrever em C mesmo com teste expirado (manutenção)', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + C + '/dados/ctm_eqs').set({ value: [], updatedAt: AGORA() })));
  await t('MASTER deve poder liberar assinatura ATIVA em C', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + C + '/assinatura/situacao').set({ status: 'ativa', liberadoEm: AGORA() })));
  await t('assinatura ATIVA deve liberar gravação mesmo com teste expirado', () => assertSucceeds(ctxC.firestore().doc('usuarios/' + C + '/dados/ctm_eqs').set({ value: [1], updatedAt: AGORA() })));
  await t('MASTER deve poder SUSPENDER a assinatura de C', () => assertSucceeds(ctxM.firestore().doc('usuarios/' + C + '/assinatura/situacao').set({ status: 'suspensa', liberadoEm: AGORA() })));
  await t('assinatura SUSPENSA NÃO deve liberar gravação (teste já expirado)', () => assertFails(ctxC.firestore().doc('usuarios/' + C + '/dados/ctm_eqs').set({ value: [2], updatedAt: AGORA() })));

  // teste dentro do prazo: empresa nova (criada agora) grava normalmente
  await t('empresa em TESTE (perfil criado agora) deve gravar dados', () => assertSucceeds(ctxB.firestore().doc('usuarios/' + B + '/dados/ctm_lans').set({ value: [], updatedAt: AGORA() })));

  // duração zero desativa o teste
  await t('MASTER define limites dias:0 (teste desativado)', () => assertSucceeds(ctxM.firestore().doc('config/limites').set({ dias: 0, maxRegistros: 100 })));
  await t('com dias:0, empresa em teste NÃO deve gravar dados', () => assertFails(ctxB.firestore().doc('usuarios/' + B + '/dados/ctm_lans').set({ value: [1], updatedAt: AGORA() })));
  await t('MASTER restaura limites dias:30', () => assertSucceeds(ctxM.firestore().doc('config/limites').set({ dias: 30, maxRegistros: 100 })));

  // SEC-04: prorrogação do teste via perfil deve ser recusada
  await t('update movendo criadoEmMs para o futuro deve FALHAR (anti-prorrogação)', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ criadoEmMs: AGORA() + 60 * DIA }, { merge: true })));
  await t('update injetando criadoEm deve FALHAR (perfil sem criadoEm)', () => assertFails(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ criadoEm: new Date(AGORA() + 60 * DIA) }, { merge: true })));
  await t('update normal do perfil (sem mexer no início) deve PASSAR', () => assertSucceeds(ctxA.firestore().doc('usuarios/' + A + '/perfil/empresa').set({ cidade: 'Patos de Minas' }, { merge: true })));

  // criadoEm no futuro recusado no CREATE do perfil
  const D = 'contaD_empresaD';
  const ctxD = env.authenticatedContext(D);
  await t('perfil com criadoEm 3 dias no futuro deve FALHAR no create', () => assertFails(ctxD.firestore().doc('usuarios/' + D + '/perfil/empresa').set({
    razao: 'Empresa D', criadoEmMs: AGORA() + 3 * DIA, criadoEm: new Date(AGORA() + 3 * DIA)
  })));
  await t('criadoEm futuro NÃO deve liberar gravação de dados', () => assertFails(ctxD.firestore().doc('usuarios/' + D + '/dados/ctm_eqs').set({ value: [], updatedAt: AGORA() })));

  console.log('\nRESUMO: ' + pass + ' pass / ' + fail + ' fail');
  await env.cleanup();
  process.exit(fail ? 2 : 0);
})();
