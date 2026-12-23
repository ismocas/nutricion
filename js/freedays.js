// Días libres: días que no cuentan en la media semanal (fiestas, viajes, bodas…).
// Guardado en "freeDays": ["YYYY-MM-DD", …]. Lo que se apunte esos días se conserva.
import { storage } from "./storage.js";
import { shiftDay, keyToDate } from "./diary.js";

const VALID = /^\d{4}-\d{2}-\d{2}$/;
export const getFreeDays = () => {
  const list = storage.get("freeDays", []);
  return Array.isArray(list) ? list.filter((k) => VALID.test(k)).sort() : [];
};
export const isFree = (key) => getFreeDays().includes(key);

export function saveFreeDays(keys) {
  const list = [...new Set(keys)].sort();
  if (list.length) storage.set("freeDays", list);
  else storage.remove("freeDays");
}

// Todos los días entre dos fechas, incluidas las dos
export function daysBetween(from, to) {
  const out = [];
  for (let k = from; k <= to; k = shiftDay(k, 1)) out.push(k);
  return out;
}

// Agrupa los días seguidos: [{ from, to, n }]
export function freeRanges() {
  const out = [];
  for (const k of getFreeDays()) {
    const last = out[out.length - 1];
    if (last && shiftDay(last.to, 1) === k) { last.to = k; last.n++; } else out.push({ from: k, to: k, n: 1 });
  }
  return out;
}

const text = (key, opts) => keyToDate(key).toLocaleDateString("es-ES", opts).replace(",", "");
// "jueves 24 de diciembre" · "del 24 al 26 de diciembre" · "del 24 de diciembre al 6 de enero"
export function rangeText(from, to) {
  if (from === to) return text(from, { weekday: "long", day: "numeric", month: "long" });
  const end = text(to, { day: "numeric", month: "long" });
  return from.slice(0, 7) === to.slice(0, 7) ? `del ${keyToDate(from).getDate()} al ${end}` : `del ${text(from, { day: "numeric", month: "long" })} al ${end}`;
}
