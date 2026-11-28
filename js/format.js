// Leitura e formatação de tempos, paces e distâncias digitados pelo aluno.

const TIME_RE = /^(\d{1,3}):([0-5]\d)$/;

/** "25:10" -> 1510 segundos. Devolve null se inválido ou zero. */
export function parseTime(text) {
  const m = TIME_RE.exec(String(text ?? '').trim());
  if (!m) return null;
  const total = Number(m[1]) * 60 + Number(m[2]);
  return total > 0 ? total : null;
}

/** 1510 -> "25:10" */
export function formatTime(seconds) {
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** 290 s/km -> "4:50" */
export function formatPace(secPerKm) {
  return formatTime(secPerKm);
}

/** 3725 -> "1:02:05"; abaixo de 1 hora igual a formatTime. */
export function formatDuration(seconds) {
  const total = Math.round(seconds);
  if (total < 3600) return formatTime(total);
  const h = Math.floor(total / 3600);
  const rest = total % 3600;
  const m = Math.floor(rest / 60);
  const s = rest % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** "2400" -> 2400; "2,4" -> 2400 (valor de 1 a 10 vale como km). Inválido -> null. */
export function parseDistanceMeters(text) {
  const raw = String(text ?? '').trim().replace(',', '.');
  if (raw === '' || !/^\d+(\.\d+)?$/.test(raw)) return null;
  const v = Number(raw);
  if (!(v > 0)) return null;
  return v <= 10 ? Math.round(v * 1000) : v;
}

/** Máscara de digitação: "2510" -> "25:10". Até 5 dígitos; com 2 ou menos fica como veio. */
export function maskTime(text) {
  const digits = String(text ?? '').replace(/\D/g, '').slice(0, 5);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, -2)}:${digits.slice(-2)}`;
}
