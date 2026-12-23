// Guardado local en el propio móvil (localStorage).
// Cada persona que use la app tiene sus datos en su dispositivo.
// Todas las claves llevan prefijo y hay una versión de esquema para
// poder migrar datos sin perderlos cuando la app evolucione.

const PREFIX = "minutri:";
const SCHEMA_VERSION = 1;

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  // Todos los datos de la app, para la copia de seguridad
  exportAll() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(PREFIX)) data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
    }
    return data;
  },

  // Sustituye todos los datos. Si algo falla (p. ej. falta de espacio), deja lo que había.
  replaceAll(data) {
    const before = this.exportAll();
    const write = (d) => {
      Object.keys(this.exportAll()).forEach((k) => this.remove(k));
      Object.entries(d).forEach(([k, v]) => this.set(k, v));
    };
    try { write(data); } catch (e) { write(before); throw e; }
  },
};

export function initStorage() {
  const v = storage.get("schemaVersion", 0);
  if (v < SCHEMA_VERSION) {
    // Aquí irán las migraciones entre versiones cuando hagan falta.
    storage.set("schemaVersion", SCHEMA_VERSION);
  }
  // Pide al navegador que no borre los datos automáticamente si hay poco espacio.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
}
