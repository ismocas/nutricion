// Atajos para apuntar rápido: recientes, favoritos y comidas guardadas.
// Se guardan copias de los datos del alimento para que sigan funcionando
// aunque el alimento no venga de la base (p. ej. alimentos propios en el futuro).
import { storage } from "./storage.js";
import { getFood } from "./foods.js";

const MAX_RECENTS = 20;

// Datos mínimos de un alimento para poder volver a usarlo
export const snapshot = (x) => ({
  foodId: x.foodId ?? x.id,
  name: x.name,
  per100: x.per100,
  unit: x.unit || "g",
});

// Alimento completo (con raciones) a partir de una copia
export function foodFrom(snap) {
  const base = getFood(snap.foodId);
  if (base) return { ...base, portions: [...base.portions] };
  return { id: snap.foodId, name: snap.name, cat: "", per100: snap.per100, unit: snap.unit || "g", portions: [], recipe: String(snap.foodId).startsWith("r-") };
}

// ---------- Recientes ----------
export const getRecents = () => storage.get("recents", []);

export function pushRecent(entry) {
  const item = { ...snapshot(entry), qty: entry.qty, portion: entry.portion || null };
  const list = getRecents().filter((r) => r.foodId !== item.foodId);
  list.unshift(item);
  storage.set("recents", list.slice(0, MAX_RECENTS));
}

export const lastUse = (foodId) => getRecents().find((r) => r.foodId === foodId) || null;

// ---------- Favoritos ----------
export const getFavorites = () => storage.get("favorites", []);
export const isFavorite = (foodId) => getFavorites().some((f) => f.foodId === foodId);

export function toggleFavorite(food) {
  const list = getFavorites();
  const id = food.foodId ?? food.id;
  const next = list.some((f) => f.foodId === id)
    ? list.filter((f) => f.foodId !== id)
    : [snapshot(food), ...list];
  storage.set("favorites", next);
  return next.some((f) => f.foodId === id);
}

// Al borrar un alimento propio, lo quitamos de recientes y favoritos.
// (Los días ya apuntados y las comidas guardadas conservan su copia.)
export function forgetFood(foodId) {
  storage.set("recents", getRecents().filter((r) => r.foodId !== foodId));
  storage.set("favorites", getFavorites().filter((f) => f.foodId !== foodId));
}

// Al editar un alimento propio, actualizamos su copia en recientes y favoritos
export function refreshFoodRefs(food) {
  // En los platos, lo que pesa "1 ración" también cambia
  const upd = (x) => (x.foodId === food.id
    ? { ...x, name: food.name, per100: food.per100, unit: food.unit, ...(food.recipe && x.portion ? { portion: food.portions[0] } : {}) } : x);
  storage.set("recents", getRecents().map(upd));
  storage.set("favorites", getFavorites().map(upd));
}

// ---------- Mis comidas ----------
export const getMeals = () => storage.get("meals", []);
export const getMeal = (id) => getMeals().find((m) => m.id === id);

export function saveMeal(name, entries) {
  const meal = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    items: entries.map((e) => ({ ...snapshot(e), qty: e.qty, portion: e.portion || null, ...(e.mods && { mods: e.mods }) })),
  };
  storage.set("meals", [meal, ...getMeals()]);
  return meal;
}

export function deleteMeal(id) {
  storage.set("meals", getMeals().filter((m) => m.id !== id));
}
