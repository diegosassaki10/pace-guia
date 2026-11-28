// Monta o texto do resumo que o aluno envia pelo WhatsApp. Módulo puro, sem DOM.
import { formatPace, formatDuration } from './format.js';
import { cooperVo2, cooperAvgPaceSecPerKm, projectRaces, criticalSpeed, plausiblePace } from './calc.js';

/**
 * state: { cooperM?: number (metros), t3?: number (segundos), t5?: number (segundos) }.
 * Valores ausentes ou impossíveis são ignorados. Sem nenhum resultado válido devolve ''.
 */
export function buildSummary(state = {}) {
  const lines = [];

  const vo2 = state.cooperM > 0 && plausiblePace(cooperAvgPaceSecPerKm(state.cooperM))
    ? cooperVo2(state.cooperM) : null;
  if (vo2) {
    lines.push(`Cooper 12 min: ${Math.round(state.cooperM)} m, VO₂máx estimado ${Math.round(vo2.low)}–${Math.round(vo2.high)} mL/kg/min`);
  }

  const ok = (sec, km) => sec > 0 && plausiblePace(sec / km);
  const t3 = ok(state.t3, 3) ? state.t3 : null;
  const t5 = ok(state.t5, 5) ? state.t5 : null;
  if (t3) lines.push(`Teste 3 km: ${formatDuration(t3)} (${formatPace(t3 / 3)}/km)`);
  if (t5) lines.push(`Teste 5 km: ${formatDuration(t5)} (${formatPace(t5 / 5)}/km)`);

  if (t3 && t5) {
    const cv = criticalSpeed(t3, t5);
    if (cv.ok) lines.push(`Velocidade crítica: ${formatPace(cv.cvPaceSecPerKm)}/km`);
  }

  const base = t5 ? { sec: t5, from: 5000 } : t3 ? { sec: t3, from: 3000 } : null;
  if (base) {
    const k10 = projectRaces(base.sec, base.from).k10;
    lines.push(`Projeção 10 km: ${formatDuration(k10)} (${formatPace(k10 / 10)}/km)`);
  }

  if (lines.length === 0) return '';
  return ['Pace Guia — meus resultados', ...lines, 'Estimativas de campo, não medidas.'].join('\n');
}
