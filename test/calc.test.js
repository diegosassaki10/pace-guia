import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COOPER, PROJECTION, ZONES } from '../js/constants.js';
import { cooperVo2, cooperAvgPaceSecPerKm, projectTime, projectRaces, zonesFromPace } from '../js/calc.js';

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('cooperVo2: mid segue a equação em km das constantes', () => {
  const r = cooperVo2(2400);
  close(r.mid, COOPER.perKm * 2.4 - COOPER.offset);
});
test('cooperVo2: faixa é mid ± bandMl', () => {
  const r = cooperVo2(2400);
  close(r.low, r.mid - COOPER.bandMl);
  close(r.high, r.mid + COOPER.bandMl);
  assert.ok(r.low < r.mid && r.mid < r.high);
});
test('cooperVo2: abaixo do piso devolve null', () => {
  assert.equal(cooperVo2(COOPER.floorMeters - 1), null);
});
test('cooperVo2: fora da faixa validada avisa, dentro não', () => {
  assert.equal(cooperVo2(2400).outsideRange, false);
  assert.equal(cooperVo2(COOPER.validatedMeters[0] - 100).outsideRange, true);
  assert.equal(cooperVo2(COOPER.validatedMeters[1] + 100).outsideRange, true);
});
test('cooperAvgPaceSecPerKm: 2400 m em 12 min = 300 s/km', () => {
  assert.equal(cooperAvgPaceSecPerKm(2400), 300);
});

test('projectTime: mesma distância devolve o mesmo tempo', () => {
  assert.equal(projectTime(1500, 5000, 5000), 1500);
});
test('projectTime: 5 km -> 10 km usa o expoente das constantes', () => {
  close(projectTime(1500, 5000, 10000), 1500 * 2 ** PROJECTION.exp);
});
test('projectRaces: meia e maratona têm limite lento maior que o rápido', () => {
  const r = projectRaces(1500, 5000);
  assert.ok(r.half.slow > r.half.fast);
  assert.ok(r.full.slow > r.full.fast);
});
test('projectRaces: no teste de 5 km o k5 é o próprio tempo', () => {
  assert.equal(projectRaces(1500, 5000).k5, 1500);
});
test('projectRaces: no teste de 3 km o k5 é projetado', () => {
  close(projectRaces(840, 3000).k5, 840 * (5000 / 3000) ** PROJECTION.exp);
});
test('zonesFromPace: 5 zonas, Z1 a mais lenta, sem lacunas', () => {
  const z = zonesFromPace(300);
  assert.equal(z.length, 5);
  assert.equal(z[0].id, 'Z1');
  assert.ok(z[0].slowSecPerKm > z[4].slowSecPerKm);
  for (let i = 1; i < z.length; i++) close(z[i].slowSecPerKm, z[i - 1].fastSecPerKm);
  assert.ok(z.every(x => x.fastSecPerKm < x.slowSecPerKm));
});
test('zonesFromPace: Z4 envolve o pace de referência', () => {
  const z4 = zonesFromPace(300).find(x => x.id === 'Z4');
  assert.ok(z4.fastSecPerKm < 300 && 300 < z4.slowSecPerKm);
});
