import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COOPER } from '../js/constants.js';
import { cooperVo2, cooperAvgPaceSecPerKm } from '../js/calc.js';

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
