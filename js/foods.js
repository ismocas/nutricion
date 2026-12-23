// Alimentos: carga de la base y buscador.
import { FOOD_DATA } from "./foods-data.js";
import { MORE_DATA, SPICES, OTHER_NAMES } from "./foods-more.js";
import { storage } from "./storage.js";
import { getProduct } from "./products.js";
import { recipeFood } from "./recipes.js";

// Quita tildes y pasa a minúsculas para buscar sin preocuparse de escribir bien
export const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function parsePortions(str) {
  if (!str) return [];
  return str.split(";").map((p) => {
    const [label, grams] = p.split(":");
    return { label, grams: Number(grams) };
  });
}

// Categorías que solo están en foods-more.js, y detrás de cuál van
const NEW_CATS = { "Harinas y repostería": "Pan y cereales", "Caldos y sopas": "Salsas y dulces para untar", "Congelados y listos para comer": "Platos preparados" };
const MOVED = { "harina-de-trigo": "Harinas y repostería", "azucar": "Harinas y repostería", "cacao-puro-en-polvo": "Harinas y repostería" };
export const CATEGORIES = FOOD_DATA.flatMap(([cat]) => [cat, ...Object.keys(NEW_CATS).filter((c) => NEW_CATS[c] === cat)]);

const splitNames = (text) => (text ? text.split(", ") : []);
// flags: avisos de alergias e intolerancias (solo los de foods-more.js; ver flagsOf)
const toFood = (cat, rare) => ([name, kcal, p, c, f, fi, portions, unit, flags, names]) => {
  const id = slug(name);
  const others = splitNames(names || OTHER_NAMES[id]);
  return {
    id, name, cat: MOVED[id] || cat,
    per100: { kcal, p, c, f, fi },
    unit: unit || "g",
    portions: parsePortions(portions),
    flags, rare, names: others,
    _n: norm(name), _a: others.map(norm),
  };
};
const listed = [...FOOD_DATA.flatMap(([cat, items]) => items.map(toFood(cat, false))), ...MORE_DATA.flatMap(([cat, items]) => items.map(toFood(cat, true)))];
// Por categorías, y en cada una primero lo más habitual
export const FOODS = CATEGORIES.flatMap((cat) => listed.filter((f) => f.cat === cat));

const BY_ID = new Map(FOODS.map((f) => [f.id, f]));

// Especias y básicos sin calorías que contar (se usan en Mi cocina y en los platos propios)
export const spiceId = (name) => "k-" + slug(name);
export const SPICE_LIST = SPICES.map(([name, flags, names]) => ({ id: spiceId(name), name, flags, names: splitNames(names), rare: true }));
export const otherNames = (id) => splitNames(OTHER_NAMES[id]);

// Avisos de un alimento o especia: letras (G gluten, L leche…). undefined si es de los primeros,
// que tienen los suyos en mydishes.js e intolerances.js. Mayúscula: lo lleva; minúscula: puede llevarlo.
// Q es leche sin apenas lactosa (cuenta para la alergia, no para la intolerancia).
const SPICE_FLAGS = new Map(SPICE_LIST.map((x) => [x.id, x.flags]));
export const flagsOf = (id) => BY_ID.get(id)?.flags ?? SPICE_FLAGS.get(id);

// ---------- Alimentos propios (guardados en el móvil) ----------
export const CUSTOM_CAT = "Mis alimentos";

const withSearchName = (f) => ({ ...f, cat: CUSTOM_CAT, custom: true, _n: norm(`${f.name} ${f.brand || ""}`) });
export const getCustomFoods = () => storage.get("customFoods", []).map(withSearchName);

export function saveCustomFood(food) {
  const list = storage.get("customFoods", []);
  const id = food.id || "c-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const clean = { ...food, id };
  delete clean._n; delete clean.cat; delete clean.custom;
  const i = list.findIndex((f) => f.id === id);
  if (i >= 0) list[i] = clean; else list.unshift(clean);
  storage.set("customFoods", list);
  return id;
}

export function deleteCustomFood(id) {
  storage.set("customFoods", storage.get("customFoods", []).filter((f) => f.id !== id));
}

export const getFood = (id) =>
  String(id).startsWith("c-") ? getCustomFoods().find((f) => f.id === id)
  : String(id).startsWith("p-") ? getProduct(id)
  : String(id).startsWith("r-") ? recipeFood(id)
  : BY_ID.get(id);

// "huevos" también encuentra "Huevo", y "limones", "Limón"
const forms = (w) => {
  const out = [w];
  if (w.length >= 5 && w.endsWith("s")) out.push(w.slice(0, -1));
  if (w.length >= 6 && w.endsWith("es")) out.push(w.slice(0, -2));
  return out;
};
const wordsOf = (query) => norm(query).trim().split(/\s+/).filter(Boolean);

const squash = (t) => t.replace(/[^a-z0-9]/g, ""); // "cola cao" y "Coca-Cola" se encuentran igual

// Cuánto se parece un nombre: 0 = se llama así, 1 = empieza así, 2 = lo lleva, 3 = solo letras sueltas, 9 = nada
function levelOf(name, words) {
  if (!words.every((w) => forms(w).some((x) => name.includes(x)))) return 9;
  const q = words.join(" "), starts = forms(q), clean = name.split(" (")[0].trim();
  if (starts.includes(clean) || squash(clean) === squash(q)) return 0;
  if (starts.some((x) => name.startsWith(x))) return starts.some((x) => name.startsWith(x + " ")) ? 1 : 1.7; // "pan": antes "Pan de molde" que "Panceta"
  const tokens = name.split(/[\s(/-]+/);
  return words.every((w) => forms(w).some((x) => tokens.some((t) => t.startsWith(x)))) ? 2 : 3;
}

// Lo mismo contando sus otros nombres ("Avecrem"). alias: el que ha servido para encontrarlo.
function matchOf(f, words) {
  const own = levelOf(f._n, words);
  if (!f._a?.length || !own) return { level: own };
  let best = 9, at = -1;
  f._a.forEach((a, i) => { const l = levelOf(a, words); if (l < best) { best = l; at = i; } });
  if (best <= 2 && best + 0.5 < own) return { level: best + 0.5, alias: f.names[at] };
  if (own < 9) return { level: own };
  // Entre los dos: "avecrem pollo" es "Pastilla de caldo de pollo" (Avecrem)
  const has = (t, w) => t.split(/[\s(/-]+/).some((x) => forms(w).some((y) => x.startsWith(y)));
  const i = f._a.findIndex((a) => words.some((w) => has(a, w)) && words.every((w) => has(a, w) || has(f._n, w)));
  return i < 0 ? { level: 9 } : { level: 2.5, alias: f.names[i] };
}
export const isCloseMatch = (f, query) => matchOf(f, wordsOf(query)).level < 3;
export const aliasFor = (f, query) => { const w = wordsOf(query); return w.length ? matchOf(f, w).alias : undefined; };

// Los menos habituales (foods-more.js) van detrás, salvo que se llamen justo así:
// al buscar "pollo" importa más la pechuga que el pollo en pepitoria
const RARE = 1.1;
// Los que coinciden, primero los que más se parecen; a igualdad, se respeta el orden de la lista
export function rankMatches(list, query) {
  const words = wordsOf(query);
  return list.map((f) => [matchOf(f, words).level, f]).filter(([l]) => l < 9)
    .map(([l, f]) => [l + (f.rare && l >= 1 ? RARE : 0), f])
    .sort((a, b) => a[0] - b[0]).map(([, f]) => f);
}

// Búsqueda: primero los que más se parecen; a igualdad, los alimentos propios
// y después el orden de la base (de más a menos habitual)
export function searchFoods(query, { cat } = {}) {
  const all = [...getCustomFoods(), ...FOODS];
  const list = cat ? all.filter((f) => f.cat === cat) : all;
  if (!wordsOf(query).length) return cat ? list : [];
  return rankMatches(list, query).slice(0, 60);
}

// Plural sencillo en español: "huevo" → "huevos", "unidad mediana" → "unidades medianas"
export function pluralize(label, n) {
  if (n === 1) return label;
  return label.split(" ").map((w) => {
    if (/ón$/.test(w)) return w.replace(/ón$/, "ones");
    if (/z$/.test(w)) return w.replace(/z$/, "ces");
    if (/[aeiouáéó]$/i.test(w)) return w + "s";
    return w + "es";
  }).join(" ");
}
