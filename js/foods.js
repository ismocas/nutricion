// Alimentos: carga de la base y buscador.
import { FOOD_DATA } from "./foods-data.js";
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

export const CATEGORIES = FOOD_DATA.map(([cat]) => cat);

export const FOODS = FOOD_DATA.flatMap(([cat, items]) =>
  items.map(([name, kcal, p, c, f, fi, portions, unit]) => ({
    id: slug(name),
    name,
    cat,
    per100: { kcal, p, c, f, fi },
    unit: unit || "g",
    portions: parsePortions(portions),
    _n: norm(name),
  }))
);

const BY_ID = new Map(FOODS.map((f) => [f.id, f]));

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

// Cuánto se parece: 0 = se llama así, 1 = empieza así, 2 = lo lleva en el nombre, 3 = solo letras sueltas
function matchLevel(f, words) {
  const starts = forms(words.join(" "));
  if (starts.includes(f._n.split(" (")[0].trim())) return 0;
  if (starts.some((q) => f._n.startsWith(q))) return 1;
  const tokens = f._n.split(/[\s(/]+/);
  return words.every((w) => forms(w).some((x) => tokens.some((t) => t.startsWith(x)))) ? 2 : 3;
}
export const isCloseMatch = (f, query) => matchLevel(f, wordsOf(query)) < 3;

// Búsqueda: todas las palabras deben aparecer; primero los que más se parecen,
// después los alimentos propios y, a igualdad, el orden de la base (de más a menos habitual)
export function searchFoods(query, { cat } = {}) {
  const words = wordsOf(query);
  const all = [...getCustomFoods(), ...FOODS];
  let list = cat ? all.filter((f) => f.cat === cat) : all;
  if (!words.length) return cat ? list : [];
  list = list.filter((f) => words.every((w) => forms(w).some((x) => f._n.includes(x))));
  return list
    .map((f) => [matchLevel(f, words), f])
    .sort((a, b) => a[0] - b[0] || (b[1].custom ? 1 : 0) - (a[1].custom ? 1 : 0))
    .map(([, f]) => f)
    .slice(0, 60);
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
