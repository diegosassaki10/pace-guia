// Constantes científicas do Pace Guia. Nenhuma foi escrita de memória:
// cada uma aponta a fonte lida em docs/referencias.md e leva um nível de
// evidência (A = medida/validada, B = modelo publicado, C = convenção de prática).

// Cooper 12 min -> VO2max (mL/kg/min) = perKm * distância(km) - offset.
// fonte: Cooper (1968) JAMA, equação como aplicada por Bandyopadhyay (2015), Biol Sport; nível B
export const COOPER = {
  perKm: 22.351,
  offset: 11.288,
  // Abaixo disto o app não calcula: o resultado cairia perto de zero e não faz sentido.
  // fonte: convenção de apresentação do app; nível C
  floorMeters: 1000,
  // Faixa de distâncias em que a equação foi testada (VO2max de 31 a 59).
  // fonte: citada em escholarship.org/content/qt55r6c88s (ver docs/referencias.md); nível B
  validatedMeters: [1770, 3218],
  // Meia-largura da faixa mostrada ao aluno, em mL/kg/min.
  // Nenhum erro-padrão de estimativa publicado foi obtido para a equação de Cooper.
  // O valor acompanha o desvio-padrão (4,0) do VO2max medido em Bandyopadhyay (2015),
  // que também achou superestimação média de 3,0. Convenção de apresentação; nível C.
  bandMl: 4,
};

// Projeção de tempo entre distâncias: T2 = T1 * (D2/D1) ** exp.
export const PROJECTION = {
  // fonte: Riegel calculadora (fator de fadiga 1,06), descrita em Drake et al. (2024); nível B
  exp: 1.06,
  // Limite lento para 21 e 42 km. Riegel (1981) dá 1,05 a 1,08 para corredores de elite
  // e master; Vickers & Vertosick (2016) acharam a fórmula bem calibrada até a meia, mas
  // maratonas com 10 min ou mais de erro para metade dos recreativos. Nenhum expoente
  // publicado cobre corredor recreativo, então 1,10 é convenção; nível C.
  expLong: 1.10,
};

// Modelo linear distância x tempo da velocidade crítica.
// fonte: Monod & Scherrer (1965), via Eur J Appl Physiol (2021) doi 10.1007/s00421-021-04675-8; nível B
export const CV_MODEL = {
  // Duração de esforço em que o modelo é considerado válido: 2 a 15 min.
  // fonte: Jones et al., citado em Drake et al. (2024); nível B
  minTrialSeconds: 120,
  maxTrialSeconds: 900,
};

// Zonas Z1-Z5 como fração da velocidade de referência (VC, ou 10 km projetado
// quando só há um teste). Convenção de prática; nível C. Não são limiares medidos.
export const ZONES = [
  { id: 'Z1', label: 'Leve (recuperação)', fromPct: 0.60, toPct: 0.78 },
  { id: 'Z2', label: 'Aeróbio (base)', fromPct: 0.78, toPct: 0.88 },
  { id: 'Z3', label: 'Moderado (ritmo firme)', fromPct: 0.88, toPct: 0.97 },
  { id: 'Z4', label: 'Limiar (em torno da VC)', fromPct: 0.97, toPct: 1.03 },
  { id: 'Z5', label: 'Forte (acima da VC)', fromPct: 1.03, toPct: 1.12 },
];

// Limites de pace aceitos como digitação plausível (s/km): de 2:30 a 15:00 por km.
// Existe só para barrar erro de formato; convenção do app; nível C.
export const PACE_LIMITS = { minSecPerKm: 150, maxSecPerKm: 900 };
