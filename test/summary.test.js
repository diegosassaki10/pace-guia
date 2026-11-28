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

const FULL = { cooperM: 2400, t3: 720, t5: 1300 };

test('resumo completo traz Cooper com VO2máx, distância e pace médio', () => {
  const s = buildSummary(FULL);
  assert.match(s, /Cooper 12 min/);
  assert.match(s, /2400 m/);
  assert.match(s, /38–46 mL\/kg\/min/);
  assert.match(s, /5:00\/km/);
});
test('resumo completo traz cada teste com tempo e pace', () => {
  const s = buildSummary(FULL);
  assert.match(s, /Teste 3 km[^\n]*12:00[^\n]*4:00\/km/);
  assert.match(s, /Teste 5 km[^\n]*21:40[^\n]*4:20\/km/);
});
test('resumo completo traz projeção de provas, com meia e maratona em faixa', () => {
  const s = buildSummary(FULL);
  assert.match(s, /10 km/);
  assert.match(s, /Meia/);
  assert.match(s, /Maratona/);
  assert.match(s, /Meia[^\n]*–/);
  assert.match(s, /Maratona[^\n]*–/);
});
test('resumo completo traz velocidade crítica e as cinco zonas com pace', () => {
  const s = buildSummary(FULL);
  assert.match(s, /Velocidade crítica[^\n]*4:50\/km/);
  for (const z of ['Z1', 'Z2', 'Z3', 'Z4', 'Z5']) assert.match(s, new RegExp(z));
  assert.match(s, /Z4[^\n]*4:42–4:59/);
  assert.match(s, /Z1[^\n]*6:12–8:03/);
  assert.match(s, /referência: velocidade crítica/);
});
test('só o 5 km: zonas saem do 10 km projetado e dizem isso', () => {
  const s = buildSummary({ t5: 1300 });
  assert.match(s, /Z4[^\n]*4:23–4:39/);
  assert.match(s, /referência: 10 km projetado/);
});
test('só o Cooper: não traz zonas nem projeção de prova', () => {
  const s = buildSummary({ cooperM: 2400 });
  assert.doesNotMatch(s, /Z1|Meia|Maratona/);
});
test('o resumo avisa que zonas são convenção e resultados são estimativas', () => {
  const s = buildSummary(FULL);
  assert.match(s, /convenção/);
  assert.match(s, /estimativas/i);
});
