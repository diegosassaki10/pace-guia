import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveResult, loadResult } from '../js/storage.js';

function fakeStore() {
  const m = new Map();
  return { setItem: (k, v) => m.set(k, String(v)), getItem: k => (m.has(k) ? m.get(k) : null) };
}
const broken = {
  setItem() { throw new Error('indisponível'); },
  getItem() { throw new Error('indisponível'); },
};

test('ida e volta devolve o mesmo valor', () => {
  const s = fakeStore();
  assert.equal(saveResult('t5', '25:10', s), true);
  assert.equal(loadResult('t5', s), '25:10');
});
test('chave nunca salva devolve null', () => {
  assert.equal(loadResult('cooper', fakeStore()), null);
});
test('armazenamento que lança erro não derruba o app', () => {
  assert.equal(saveResult('t3', '12:00', broken), false);
  assert.equal(loadResult('t3', broken), null);
});
test('sem armazenamento nenhum (undefined) também não lança', () => {
  assert.equal(saveResult('t3', '12:00', null), false);
  assert.equal(loadResult('t3', null), null);
});
