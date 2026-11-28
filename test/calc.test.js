import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COOPER, PROJECTION, ZONES, CV_MODEL } from '../js/constants.js';
import { cooperVo2, cooperAvgPaceSecPerKm, projectTime, projectRaces, zonesFromPace, criticalSpeed, plausiblePace, pickZoneReference } from '../js/calc.js';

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

test('criticalSpeed: 3 km em 12:00 e 5 km em 21:40 dão VC de 290 s/km', () => {
  const r = criticalSpeed(720, 1300);
  assert.equal(r.ok, true);
  close(r.cv, 2000 / 580, 1e-9);
  close(r.cvPaceSecPerKm, 290, 1e-6);
  close(r.dPrime, 3000 - (2000 / 580) * 720, 1e-6);
});
test('criticalSpeed: 5 km mais rápido ou igual ao 3 km é impossível', () => {
  for (const [t3, t5] of [[1300, 720], [720, 720]]) {
    const r = criticalSpeed(t3, t5);
    assert.equal(r.ok, false);
    assert.ok(r.reason.length > 0);
  }
});
test('criticalSpeed: pace do 5 km mais rápido que o do 3 km gera aviso de teste não máximo', () => {
  const r = criticalSpeed(900, 1400);
  assert.equal(r.ok, true);
  assert.ok(r.warnings.some(w => /máximo/i.test(w)));
  assert.equal(r.dPrime, null);
});
test('criticalSpeed: 5 km acima de 15 min avisa sobre a janela do modelo', () => {
  const r = criticalSpeed(720, 1300);
  assert.ok(1300 > CV_MODEL.maxTrialSeconds);
  assert.ok(r.warnings.some(w => /15 min/.test(w)));
});
test('criticalSpeed: 5 km e 3 km dentro de 2–15 min não avisam janela', () => {
  const r = criticalSpeed(500, 880);
  assert.equal(r.ok, true);
  assert.ok(!r.warnings.some(w => /15 min/.test(w)));
});

test('plausiblePace: recusa ritmos que nenhum humano corre ou que não são corrida', () => {
  assert.equal(plausiblePace(300), true);
  assert.equal(plausiblePace(600), true);
  assert.equal(plausiblePace(60), false);
  assert.equal(plausiblePace(2000), false);
  assert.equal(plausiblePace(NaN), false);
});

test('pickZoneReference: com os dois testes usa a velocidade crítica', () => {
  const r = pickZoneReference({ t3: 720, t5: 1300 });
  assert.equal(r.basis, 'cv');
  close(r.refPaceSecPerKm, 290, 1e-6);
});
test('pickZoneReference: só 5 km usa o 10 km projetado', () => {
  const r = pickZoneReference({ t5: 1300 });
  assert.equal(r.basis, 't5');
  close(r.refPaceSecPerKm, projectRaces(1300, 5000).k10 / 10);
});
test('pickZoneReference: só 3 km usa o 10 km projetado dele', () => {
  const r = pickZoneReference({ t3: 720 });
  assert.equal(r.basis, 't3');
  close(r.refPaceSecPerKm, projectRaces(720, 3000).k10 / 10);
});
test('pickZoneReference: dois testes incoerentes caem para o 5 km', () => {
  assert.equal(pickZoneReference({ t3: 1300, t5: 720 }).basis, 't5');
});
test('pickZoneReference: sem testes de tempo devolve null', () => {
  assert.equal(pickZoneReference({}), null);
});
