// Cálculos do Pace Guia. Módulo puro: sem DOM, sem armazenamento.
import { COOPER, PROJECTION, ZONES } from './constants.js';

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

/** Projeção de Riegel: tempo (s) em toM a partir de timeS em fromM. */
export function projectTime(timeS, fromM, toM, exp = PROJECTION.exp) {
  return timeS * (toM / fromM) ** exp;
}

/**
 * Tempos projetados (s) a partir de um teste de 3 ou 5 km.
 * 21 e 42 km saem como faixa: fast usa o expoente padrão, slow o conservador.
 */
export function projectRaces(timeS, fromM) {
  const at = (toM, exp) => (toM === fromM ? timeS : projectTime(timeS, fromM, toM, exp));
  return {
    k5: at(5000, PROJECTION.exp),
    k10: at(10000, PROJECTION.exp),
    half: { fast: at(21097.5, PROJECTION.exp), slow: at(21097.5, PROJECTION.expLong) },
    full: { fast: at(42195, PROJECTION.exp), slow: at(42195, PROJECTION.expLong) },
  };
}

/** Zonas em pace (s/km) a partir do pace de referência. Convenção de prática, nível C. */
export function zonesFromPace(refPaceSecPerKm) {
  return ZONES.map(z => ({
    id: z.id,
    label: z.label,
    fastSecPerKm: refPaceSecPerKm / z.toPct,
    slowSecPerKm: refPaceSecPerKm / z.fromPct,
  }));
}
