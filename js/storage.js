// Salva o último resultado no aparelho. Nunca lança: sem armazenamento, o app segue funcionando.

const PREFIX = 'paceGuia:';

function defaultStore() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Guarda `value` para 'cooper' | 't3' | 't5'. Devolve false se não foi possível. */
export function saveResult(key, value, store = defaultStore()) {
  if (!store) return false;
  try {
    store.setItem(PREFIX + key, value);
    return true;
  } catch {
    return false;
  }
}

/** Lê o valor salvo, ou null. */
export function loadResult(key, store = defaultStore()) {
  if (!store) return null;
  try {
    return store.getItem(PREFIX + key);
  } catch {
    return null;
  }
}
