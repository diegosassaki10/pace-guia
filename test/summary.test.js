import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSummary } from '../js/summary.js';

test('sem nenhum resultado devolve texto vazio', () => {
  assert.equal(buildSummary({}), '');
});
test('Cooper e 5 km: traz a faixa de VO2máx e o pace do 5 km', () => {
  const s = buildSummary({ cooperM: 2400, t5: 1300 });
  assert.match(s, /38–46/);
  assert.match(s, /4:20/);
  assert.match(s, /10 km/);
});
test('3 km e 5 km juntos: traz a velocidade crítica', () => {
  const s = buildSummary({ t3: 720, t5: 1300 });
  assert.match(s, /Velocidade crítica/);
  assert.match(s, /4:50/);
});
test('nunca traz NaN, Infinity ou undefined', () => {
  for (const st of [{ cooperM: 2400 }, { t3: 720 }, { t5: 1300 }, { t3: 1300, t5: 720 }, { cooperM: 300 }]) {
    assert.doesNotMatch(buildSummary(st), /NaN|Infinity|undefined/);
  }
});
test('3 km maior que 5 km não inventa velocidade crítica', () => {
  assert.doesNotMatch(buildSummary({ t3: 1300, t5: 720 }), /Velocidade crítica/);
});
