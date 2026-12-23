'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const helperStart = source.indexOf('function fsClone(');
const helperEnd = source.indexOf('function fsRefreshLocalDependents(', helperStart);
assert(helperStart >= 0 && helperEnd > helperStart, 'Firebase sync helpers must remain extractable for regression tests');

const values = new Map();
const context = {
  FS_OUTBOX_KEY: 'ctm_fs_outbox_v1',
  localStorage: {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  },
  console,
};
const helpers = source.slice(helperStart, helperEnd);
vm.runInNewContext(`${helpers}\nthis.api = { fsDelta, fsApplyDelta, fsQueueDelta, fsOutboxRead };`, context);
const api = context.api;
const plain = value => JSON.parse(JSON.stringify(value));

const before = [{ id: 'truck-1', mod: 'Basculante' }, { id: 'truck-2', mod: 'Caminhão 2' }];
const after = [{ id: 'truck-1', mod: 'Basculante 8x4' }, { id: 'truck-3', mod: 'Caminhão 3' }];
const delta = api.fsDelta(before, after);
assert.strictEqual(delta.type, 'array', 'array records should be synchronized as ID-based changes');
assert.deepStrictEqual(plain(delta.deletes), ['truck-2'], 'deletions should be represented explicitly');
assert.deepStrictEqual(plain(delta.upserts).map(row => row.id).sort(), ['truck-1', 'truck-3']);

const remote = [
  { id: 'truck-1', mod: 'Basculante antigo' },
  { id: 'truck-2', mod: 'Caminhão 2' },
  { id: 'truck-remoto', mod: 'Adicionado em outro aparelho' },
];
const merged = plain(api.fsApplyDelta(remote, delta));
assert.deepStrictEqual(merged, [
  { id: 'truck-1', mod: 'Basculante 8x4' },
  { id: 'truck-remoto', mod: 'Adicionado em outro aparelho' },
  { id: 'truck-3', mod: 'Caminhão 3' },
], 'applying local changes must retain unrelated remote records and apply local update/add/delete');

const secondDelta = api.fsDelta(after, [
  { id: 'truck-1', mod: 'Basculante 8x4', obra: 'Obra A' },
  { id: 'truck-3', mod: 'Caminhão 3' },
]);
assert(api.fsQueueDelta('ctm_eqs', delta, 1000), 'first local operation should persist to the outbox');
assert(api.fsQueueDelta('ctm_eqs', secondDelta, 2000), 'subsequent local operation should compose into the outbox');
const outbox = plain(api.fsOutboxRead());
assert.strictEqual(outbox.ctm_eqs.seq, 2, 'outbox should track successive local revisions');
const queuedMerge = plain(api.fsApplyDelta(remote, outbox.ctm_eqs));
assert(queuedMerge.some(row => row.id === 'truck-remoto'), 'queued writes must preserve unrelated cloud records');
assert(!queuedMerge.some(row => row.id === 'truck-2'), 'queued deletes must be retained');
assert(queuedMerge.some(row => row.id === 'truck-1' && row.obra === 'Obra A'), 'latest queued update must win for the same record');

const importStart = source.indexOf('function importData(){');
const importEnd = source.indexOf('/* \u2550\u2550 TOAST', importStart);
const importFunction = source.slice(importStart, importEnd);
assert(importFunction.includes('Array.isArray(d.equipamentos)') && importFunction.includes('camposLista.some'), 'backup import should validate list schemas');
assert(importFunction.includes('await fsImportBatch(['), 'backup import must use the shared local/Firebase pipeline');
assert(!/localStorage\.setItem\(['"]ctm_/.test(importFunction), 'backup import must not bypass the persistence layer');
const keyMatch = source.match(/const FS_KEYS=\[([^\]]+)\]/);
assert(keyMatch, 'the Firebase key registry must be present');
const keys = [...keyMatch[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
const importedKeys = new Set([...importFunction.matchAll(/\['(ctm_[^']+)'/g)].map(match => match[1]));
assert.strictEqual(keys.length, 17, 'the complete functional registry should cover all 17 data keys');
keys.forEach(key => {
  assert(source.includes(`fsPush('${key}',v)`), `${key} DB setter must use the common Firebase pipeline`);
  assert(importedKeys.has(key), `${key} must be included in the validated backup import`);
});

assert(source.includes("fsCollection().onSnapshot(function(snapshot)"), 'Firebase synchronization must listen for remote changes');
assert(source.includes('fsDb.runTransaction(function(transaction)'), 'Firebase writes should merge against the latest document');
assert(source.includes('function fsScheduleRetry(key)'), 'failed/offline writes must be retried with controlled backoff');
assert(source.includes('function fsSemSessao()') && source.includes('Math.min(fsAuthRetryDelay,2000)'), 'sem conta ativa o aplicativo abre a tela de login em vez de logar anônimo');
assert(source.includes('${pendentes} alteração(ões) vão para a nuvem em instantes'), 'the header should distinguish pending Firebase writes');
assert(source.includes("ctm_func:['fillDiaSel','fillFilFunc']"), 'function changes must refresh diary and report selects');
assert(source.includes("ctm_diarias:['renderDiaList','fillFilFunc','renderRelFunc']"), 'diary changes must refresh diary list and report');
assert(source.includes("ctm_obras:['popularSelectsObra']"), 'construction site changes must refresh suggestions');
const openFunc = source.slice(source.indexOf("if(id==='funcctrl'){"), source.indexOf('\n  }', source.indexOf("if(id==='funcctrl'){")));
assert(openFunc.includes('fillDiaSel()') && openFunc.includes('renderDiaList()') && openFunc.includes('renderRelFunc()'), 'opening Diarias must refresh diary and report screens');
const refreshAll = source.slice(source.indexOf('function atualizarTudoPosRestauracao(){'), source.indexOf('\n}', source.indexOf('function atualizarTudoPosRestauracao(){')));
assert(['fillDiaSel()', 'renderDiaList()', 'fillFilFunc()', 'renderRelFunc()'].every(fn => refreshAll.includes(fn)), 'full Firebase/import refresh must include Diarias screens');

console.log('Firebase sync regressions: ID merge, offline outbox, import validation, live sync and select refresh passed.');
