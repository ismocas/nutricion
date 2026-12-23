// Acceso al perfil y a los objetivos diarios.
import { storage } from "./storage.js";
import { calculate } from "./nutrition.js";

export function getProfile() {
  const p = storage.get("profile");
  if (!p) return null;
  // Versión anterior: "dislikes" era un texto libre que la app no podía usar.
  // Ahora son dos listas de alimentos.
  if (!Array.isArray(p.dislikes)) {
    p.dislikes = [];
    storage.set("profile", p);
  }
  // Antes "Lactosa" era una alergia. Ahora la alergia es a la leche y la lactosa, una intolerancia:
  // por seguridad, a quien la tuviera marcada se le siguen ocultando esas recetas.
  if (p.allergies?.includes("Lactosa")) {
    p.allergies = p.allergies.map((a) => (a === "Lactosa" ? "Leche" : a));
    storage.set("profile", p);
  }
  p.intolerances ??= [];
  p.toInclude ??= [];
  p.shops ??= [];
  return p;
}

// Cambia solo algunos datos (no recalcula ni borra ajustes manuales)
export function patchProfile(patch) {
  const p = getProfile();
  if (p) storage.set("profile", { ...p, ...patch });
}
export const setShops = (shops) => patchProfile({ shops });

export function saveProfile(p) {
  storage.set("profile", { ...p, updatedAt: new Date().toISOString() });
  // Un cálculo nuevo sustituye a cualquier ajuste manual anterior
  storage.remove("targetsManual");
}

export const getManualTargets = () => storage.get("targetsManual");
export const setManualTargets = (t) => storage.set("targetsManual", t);
export const clearManualTargets = () => storage.remove("targetsManual");

// Objetivos que usa la app: los ajustados a mano si existen, si no los calculados
export function getTargets() {
  const p = getProfile();
  if (!p) return null;
  const calc = calculate(p);
  const manual = getManualTargets();
  if (manual) {
    return { ...calc, ...manual, kcal: manual.protein * 4 + manual.carbs * 4 + manual.fat * 9, manual: true, calc };
  }
  return { ...calc, manual: false, calc };
}

// Formato de números en español
const nf = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });
export const fmt = (n) => nf.format(n);
