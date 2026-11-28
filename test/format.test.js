import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTime, formatTime, formatDuration, formatPace, parseDistanceMeters, maskTime } from '../js/format.js';

test('parseTime lê m:ss em segundos', () => {
  assert.equal(parseTime('25:10'), 1510);
  assert.equal(parseTime(' 5:00 '), 300);
});
test('parseTime recusa entrada inválida', () => {
  for (const bad of ['25:70', '5:5', 'abc', '', '0:00', '12', '1:2:3']) {
    assert.equal(parseTime(bad), null, `deveria recusar "${bad}"`);
  }
});
test('formatTime e formatPace dão m:ss', () => {
  assert.equal(formatTime(1510), '25:10');
  assert.equal(formatPace(290), '4:50');
  assert.equal(formatPace(299.6), '5:00');
});
test('formatDuration usa h:mm:ss a partir de 1 hora', () => {
  assert.equal(formatDuration(3725), '1:02:05');
  assert.equal(formatDuration(1510), '25:10');
});
test('parseDistanceMeters aceita metros, e km entre 1 e 10 com vírgula', () => {
  assert.equal(parseDistanceMeters('2400'), 2400);
  assert.equal(parseDistanceMeters('2,4'), 2400);
  assert.equal(parseDistanceMeters('2.4'), 2400);
});
test('parseDistanceMeters recusa negativo, zero e vazio', () => {
  for (const bad of ['-5', '0', '', 'abc']) {
    assert.equal(parseDistanceMeters(bad), null, `deveria recusar "${bad}"`);
  }
});

test('maskTime insere os dois pontos antes dos dois últimos dígitos', () => {
  assert.equal(maskTime('2510'), '25:10');
  assert.equal(maskTime('510'), '5:10');
  assert.equal(maskTime('25'), '25');
  assert.equal(maskTime(''), '');
  assert.equal(maskTime('25:10'), '25:10');
  assert.equal(maskTime('ab12x345'), '123:45');
  assert.equal(maskTime('1234567'), '123:45');
});
