import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COOPER, PROJECTION, CV_MODEL, ZONES } from '../js/constants.js';

test('Cooper: equação em km e piso plausível', () => {
  assert.equal(typeof COOPER.perKm, 'number');
  assert.equal(typeof COOPER.offset, 'number');
  assert.ok(COOPER.floorMeters > 0);
  assert.ok(COOPER.validatedMeters[0] < COOPER.validatedMeters[1]);
  assert.ok(COOPER.bandMl > 0);
});

test('Projeção: expoente longo é mais conservador que o curto', () => {
  assert.ok(PROJECTION.expLong > PROJECTION.exp);
  assert.ok(PROJECTION.exp > 1);
});

test('Modelo CV: janela recomendada de duração é coerente', () => {
  assert.ok(CV_MODEL.minTrialSeconds < CV_MODEL.maxTrialSeconds);
});

test('Zonas: 5 zonas contíguas em ordem crescente, sem lacunas', () => {
  assert.equal(ZONES.length, 5);
  assert.deepEqual(ZONES.map(z => z.id), ['Z1', 'Z2', 'Z3', 'Z4', 'Z5']);
  for (let i = 1; i < ZONES.length; i++) {
    assert.equal(ZONES[i].fromPct, ZONES[i - 1].toPct);
  }
  for (const z of ZONES) assert.ok(z.fromPct < z.toPct && z.label.length > 0);
});
