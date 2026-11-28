// Cálculos do Pace Guia. Módulo puro: sem DOM, sem armazenamento.
import { COOPER, PROJECTION, ZONES, CV_MODEL, PACE_LIMITS } from './constants.js';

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

/**
 * Velocidade crítica pelo modelo linear distância x tempo, com 3 km e 5 km.
 * D' sai null quando o resultado é fisicamente impossível (teste provavelmente não máximo).
 */
export function criticalSpeed(t3, t5) {
  if (!(t3 > 0) || !(t5 > 0)) return { ok: false, reason: 'Preencha os dois tempos.' };
  if (t5 <= t3) return { ok: false, reason: 'O tempo do 5 km precisa ser maior que o do 3 km.' };
  const cv = 2000 / (t5 - t3);
  const dRaw = 3000 - cv * t3;
  const warnings = [];
  let dPrime = dRaw;
  if (t5 / 5 < t3 / 3 || dRaw <= 0) {
    warnings.push('Seu 5 km saiu mais rápido que o 3 km: um dos testes provavelmente não foi máximo. Refaça antes de confiar na VC.');
    dPrime = null;
  }
  if ([t3, t5].some(t => t < CV_MODEL.minTrialSeconds || t > CV_MODEL.maxTrialSeconds)) {
    warnings.push('O modelo foi validado para esforços de 2 a 15 min. Seu teste passa disso: trate a VC como estimativa.');
  }
  return { ok: true, cv, cvPaceSecPerKm: 1000 / cv, dPrime, warnings };
}

/** Barra ritmo impossível (erro de digitação) antes de qualquer cálculo. */
export function plausiblePace(secPerKm) {
  return secPerKm >= PACE_LIMITS.minSecPerKm && secPerKm <= PACE_LIMITS.maxSecPerKm;
}

/**
 * Escolhe a referência das zonas: velocidade crítica se houver os dois testes coerentes,
 * senão o 10 km projetado do 5 km, senão o do 3 km. Sem testes de tempo: null.
 */
export function pickZoneReference({ t3, t5 } = {}) {
  if (t3 > 0 && t5 > 0) {
    const cv = criticalSpeed(t3, t5);
    if (cv.ok) return { basis: 'cv', refPaceSecPerKm: cv.cvPaceSecPerKm, cv };
  }
  if (t5 > 0) return { basis: 't5', refPaceSecPerKm: projectRaces(t5, 5000).k10 / 10, cv: null };
  if (t3 > 0) return { basis: 't3', refPaceSecPerKm: projectRaces(t3, 3000).k10 / 10, cv: null };
  return null;
}
