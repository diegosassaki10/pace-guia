// Monta o texto do resumo que o aluno envia pelo WhatsApp. Módulo puro, sem DOM.
import { formatPace, formatDuration } from './format.js';
import {
  cooperVo2, cooperAvgPaceSecPerKm, projectRaces, zonesFromPace, pickZoneReference, plausiblePace,
} from './calc.js';

const BASIS_TEXT = {
  cv: 'velocidade crítica',
  t5: '10 km projetado a partir do teste de 5 km',
  t3: '10 km projetado a partir do teste de 3 km',
};

const range = (a, b) => `${a}–${b}`;
const paceKm = (sec, km) => `${formatPace(sec / km)}/km`;

function projectionLines(sec, fromM) {
  const p = projectRaces(sec, fromM);
  const rangeLine = (label, r, km) =>
    `${label}: ${range(formatDuration(r.fast), formatDuration(r.slow))} (${range(formatPace(r.fast / km), formatPace(r.slow / km))}/km)`;
  return [
    `5 km: ${formatDuration(p.k5)} (${paceKm(p.k5, 5)})`,
    `10 km: ${formatDuration(p.k10)} (${paceKm(p.k10, 10)})`,
    rangeLine('Meia (21 km)', p.half, 21.0975),
    rangeLine('Maratona (42 km)', p.full, 42.195),
  ];
}

/**
 * state: { cooperM?: number (metros), t3?: number (segundos), t5?: number (segundos) }.
 * Valores ausentes ou impossíveis são ignorados. Sem nenhum resultado válido devolve ''.
 */
export function buildSummary(state = {}) {
  const blocks = [];

  const vo2 = state.cooperM > 0 && plausiblePace(cooperAvgPaceSecPerKm(state.cooperM))
    ? cooperVo2(state.cooperM) : null;
  if (vo2) {
    blocks.push([
      '*Cooper 12 min*',
      `Distância: ${Math.round(state.cooperM)} m`,
      `VO₂máx estimado: ${range(Math.round(vo2.low), Math.round(vo2.high))} mL/kg/min`,
      `Pace médio no teste: ${formatPace(cooperAvgPaceSecPerKm(state.cooperM))}/km`,
    ]);
  }

  const ok = (sec, km) => sec > 0 && plausiblePace(sec / km);
  const t3 = ok(state.t3, 3) ? state.t3 : null;
  const t5 = ok(state.t5, 5) ? state.t5 : null;

  if (t3) {
    blocks.push([
      `Teste 3 km: ${formatDuration(t3)} (${paceKm(t3, 3)})`,
      '*Projeção a partir do 3 km*',
      ...projectionLines(t3, 3000),
    ]);
  }
  if (t5) {
    blocks.push([
      `Teste 5 km: ${formatDuration(t5)} (${paceKm(t5, 5)})`,
      '*Projeção a partir do 5 km*',
      ...projectionLines(t5, 5000),
    ]);
  }

  const ref = pickZoneReference({ t3: t3 ?? undefined, t5: t5 ?? undefined });
  if (ref?.cv) {
    const lines = ['*Velocidade crítica*', `Velocidade crítica: ${formatPace(ref.cv.cvPaceSecPerKm)}/km`];
    if (ref.cv.dPrime !== null) lines.push(`Reserva acima da VC (D′): ${Math.round(ref.cv.dPrime)} m (secundário)`);
    for (const w of ref.cv.warnings) lines.push(`Aviso: ${w}`);
    blocks.push(lines);
  }
  if (ref) {
    blocks.push([
      `*Zonas de ritmo* (referência: ${BASIS_TEXT[ref.basis]})`,
      ...zonesFromPace(ref.refPaceSecPerKm).map((z) =>
        `${z.id} ${z.label}: ${range(formatPace(z.fastSecPerKm), formatPace(z.slowSecPerKm))}/km`),
    ]);
  }

  if (blocks.length === 0) return '';
  const foot = ['Resultados são estimativas de campo, não medidas.'];
  if (ref) foot.unshift('Zonas são convenção de prática, não limiares medidos.');
  return ['*Pace Guia — meus resultados*', ...blocks.map((b) => b.join('\n')), foot.join('\n')].join('\n\n');
}
