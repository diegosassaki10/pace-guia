// Cálculos do Pace Guia. Módulo puro: sem DOM, sem armazenamento.
import { COOPER } from './constants.js';

/**
 * VO2máx estimado pelo Cooper 12 min, como faixa (mL/kg/min).
 * Devolve null abaixo de COOPER.floorMeters.
 */
export function cooperVo2(distanceM) {
  if (!(distanceM >= COOPER.floorMeters)) return null;
  const mid = COOPER.perKm * (distanceM / 1000) - COOPER.offset;
  const [minOk, maxOk] = COOPER.validatedMeters;
  return {
    low: mid - COOPER.bandMl,
    mid,
    high: mid + COOPER.bandMl,
    outsideRange: distanceM < minOk || distanceM > maxOk,
  };
}

/** Pace médio do teste de Cooper (s/km). */
export function cooperAvgPaceSecPerKm(distanceM) {
  return (12 * 60) / (distanceM / 1000);
}
