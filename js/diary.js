// Diario de comidas: un registro por día, guardado en el móvil.
// Cada entrada guarda una copia de los valores por 100 g del alimento,
// para que el historial no cambie si algún día se corrige la base de datos.
import { storage } from "./storage.js";
import { pluralize } from "./foods.js";
import { fmt } from "./profile.js";

const pad = (n) => String(n).padStart(2, "0");
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const keyToDate = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
export const todayKey = () => dayKey();
export function shiftDay(key, delta) {
  const d = keyToDate(key);
  d.setDate(d.getDate() + delta);
  return dayKey(d);
}

// Día que se está viendo en "Hoy" (se reinicia a hoy al abrir la app)
let viewing = todayKey();
export const getViewingDay = () => viewing;
export const setViewingDay = (k) => { viewing = k > todayKey() ? todayKey() : k; };

// ---------- Franjas ----------
const SLOT_LABELS = {
  desayuno: "Desayuno",
  mediamanana: "Media mañana",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena",
  recena: "Antes de dormir",
};
const SLOTS_BY_MEALS = {
  3: ["desayuno", "comida", "cena"],
  4: ["desayuno", "comida", "merienda", "cena"],
  5: ["desayuno", "mediamanana", "comida", "merienda", "cena"],
  6: ["desayuno", "mediamanana", "comida", "merienda", "cena", "recena"],
};
export const SLOT_ORDER = Object.keys(SLOT_LABELS);
export const slotLabel = (id) => SLOT_LABELS[id] || id;

// Franjas que se muestran: las del perfil + cualquiera que ya tenga comida apuntada
export function slotsFor(meals, entries = []) {
  const ids = new Set(SLOTS_BY_MEALS[meals] || SLOTS_BY_MEALS[3]);
  entries.forEach((e) => ids.add(e.slot));
  return SLOT_ORDER.filter((id) => ids.has(id)).map((id) => ({ id, label: SLOT_LABELS[id] }));
}

// Franja sugerida según la hora
export function slotForNow(meals) {
  const ids = SLOTS_BY_MEALS[meals] || SLOTS_BY_MEALS[3];
  const h = new Date().getHours();
  const guess = h < 11 ? "desayuno" : h < 13 ? "mediamanana" : h < 16.5 ? "comida" : h < 20 ? "merienda" : h < 23 ? "cena" : "recena";
  return ids.includes(guess) ? guess : ids.reduce((best, id) =>
    Math.abs(SLOT_ORDER.indexOf(id) - SLOT_ORDER.indexOf(guess)) < Math.abs(SLOT_ORDER.indexOf(best) - SLOT_ORDER.indexOf(guess)) ? id : best);
}

// ---------- Lectura y escritura ----------
export const getDay = (key) => storage.get("diary:" + key, { entries: [] });
const saveDay = (key, day) => {
  if (day.entries.length) storage.set("diary:" + key, day);
  else storage.remove("diary:" + key);
};

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Devuelve el id de la entrada nueva (sirve para "Deshacer")
export function addEntry(key, entry) {
  const day = getDay(key);
  const id = newId();
  day.entries.push({ ...entry, id, at: new Date().toISOString() });
  saveDay(key, day);
  return id;
}

export function removeEntries(key, ids) {
  const day = getDay(key);
  day.entries = day.entries.filter((e) => !ids.includes(e.id));
  saveDay(key, day);
}
export function updateEntry(key, id, changes) {
  const day = getDay(key);
  day.entries = day.entries.map((e) => (e.id === id ? { ...e, ...changes } : e));
  saveDay(key, day);
}
export function removeEntry(key, id) {
  const day = getDay(key);
  day.entries = day.entries.filter((e) => e.id !== id);
  saveDay(key, day);
}

// ---------- Cálculos ----------
export const gramsOf = (e) => (e.portion ? e.qty * e.portion.grams : e.qty);

// "2 huevos" o "150 g"
export function amountText(e) {
  if (e.portion && e.qty === 0.5) return `½ ${e.portion.label}`;
  if (e.portion) return `${fmt(e.qty)} ${pluralize(e.portion.label, e.qty)}`;
  return `${fmt(e.qty)} ${e.unit || "g"}`;
}

export function valuesOf(e) {
  const k = gramsOf(e) / 100;
  const v = e.per100;
  return { kcal: v.kcal * k, p: v.p * k, c: v.c * k, f: v.f * k, fi: v.fi * k };
}

export function totals(entries) {
  return entries.reduce((t, e) => {
    const v = valuesOf(e);
    t.kcal += v.kcal; t.p += v.p; t.c += v.c; t.f += v.f; t.fi += v.fi;
    return t;
  }, { kcal: 0, p: 0, c: 0, f: 0, fi: 0 });
}

// Semana (lunes a domingo) del día indicado
export function weekOf(key) {
  const d = keyToDate(key);
  const monday = shiftDay(key, -((d.getDay() + 6) % 7));
  const today = todayKey();
  return Array.from({ length: 7 }, (_, i) => {
    const k = shiftDay(monday, i);
    const entries = k <= today ? getDay(k).entries : [];
    return { key: k, kcal: entries.length ? totals(entries).kcal : null, isToday: k === today, isFuture: k > today };
  });
}
