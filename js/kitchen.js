// Mi cocina: utensilios y despensa.
// Guardado en "kitchen": { setupDone, tools: [id], pantry: { [foodId]: { status: "have"|"low", exp?: "YYYY-MM-DD", at } },
//   own: { [id]: { name, group, as? } } }
// own: lo que no está en la base. "n-…" es algo apuntado solo con el nombre; "p-…", un producto de súper
// (as: el ingrediente básico al que equivale, para las recetas).
import { storage } from "./storage.js";
import { FOODS, SPICE_LIST, spiceId, otherNames, rankMatches, getCustomFoods, norm } from "./foods.js";
import { todayKey, keyToDate } from "./diary.js";

// ---------- Utensilios ----------
export const TOOLS = [
  { id: "vitro", label: "Vitrocerámica" },
  { id: "induccion", label: "Inducción" },
  { id: "gas", label: "Gas" },
  { id: "horno", label: "Horno" },
  { id: "microondas", label: "Microondas" },
  { id: "airfryer", label: "Air fryer" },
  { id: "batidora", label: "Batidora" },
  { id: "robot", label: "Robot de cocina" },
  { id: "olla-expres", label: "Olla exprés" },
  { id: "sandwichera", label: "Sandwichera" },
  { id: "plancha", label: "Plancha o grill" },
  { id: "wok", label: "Wok" },
  { id: "tostadora", label: "Tostadora" },
  { id: "vaporera", label: "Vaporera" },
  { id: "arrocera", label: "Arrocera" },
  { id: "exprimidor", label: "Exprimidor" },
];

// ---------- Grupos de la despensa (por tipo de alimento) ----------
export const GROUPS = [
  { id: "verduras", label: "Verduras y hortalizas", cats: ["Verduras y hortalizas"] },
  { id: "frutas", label: "Frutas", cats: ["Frutas"] },
  { id: "carnes", label: "Carnes", cats: ["Carnes y aves"] },
  { id: "pescados", label: "Pescados y mariscos", cats: ["Pescados y mariscos"] },
  { id: "embutidos", label: "Embutidos", cats: ["Embutidos"] },
  { id: "lacteos", label: "Huevos y lácteos", cats: ["Huevos", "Lácteos", "Quesos"] },
  { id: "pan", label: "Pan y cereales", cats: ["Pan y cereales"] },
  { id: "harinas", label: "Harinas y repostería", cats: ["Harinas y repostería"] },
  { id: "secos", label: "Pasta, arroz y legumbres", cats: ["Pasta, arroz y patata", "Legumbres y soja"] },
  { id: "frutos", label: "Frutos secos y semillas", cats: ["Frutos secos y semillas"] },
  { id: "salsas", label: "Aceites y salsas", cats: ["Aceites y grasas", "Salsas y dulces para untar"] },
  { id: "caldos", label: "Caldos y sopas", cats: ["Caldos y sopas"] },
  { id: "especias", label: "Especias y condimentos", cats: [] },
  { id: "listos", label: "Congelados y listos para comer", cats: ["Congelados y listos para comer"] },
  { id: "otros", label: "Dulces, snacks y bebidas", cats: ["Dulces y snacks", "Bebidas", "Suplementos"] },
  { id: "mios", label: "Mis alimentos", cats: [] },
];

// Especias y básicos sin calorías que no están en la base de alimentos
const EXTRAS = [
  "Sal", "Pimienta negra", "Pimentón dulce", "Pimentón picante", "Orégano", "Comino", "Curry",
  "Canela", "Ajo en polvo", "Perejil", "Albahaca", "Tomillo", "Romero", "Laurel", "Nuez moscada",
  "Cúrcuma", "Jengibre", "Guindilla", "Caldo de pollo", "Caldo de verduras", "Levadura química", "Mostaza",
];
// Las que se buscan mejor en otro grupo
const EXTRA_GROUP = {
  caldos: ["k-caldo-de-pollo", "k-caldo-de-verduras"],
  harinas: ["k-levadura-quimica", "k-bicarbonato", "k-gasificante", "k-cremor-tartaro", "k-goma-xantana", "k-colorante-para-reposteria", "k-aroma-de-vainilla", "k-vainilla"],
  otros: ["k-hielo"],
};
const groupOfExtra = (id) => Object.keys(EXTRA_GROUP).find((g) => EXTRA_GROUP[g].includes(id)) || "especias";
// Función y no constante: este archivo puede cargarse antes que foods.js (se importan en círculo)
const extras = () => [
  ...EXTRAS.map((name) => ({ id: spiceId(name), name, names: otherNames(spiceId(name)) })),
  ...SPICE_LIST,
].map((x) => ({ id: x.id, name: x.name, names: x.names, rare: x.rare, group: groupOfExtra(x.id) }));

// Lo que no tiene sentido en una despensa (versiones ya cocinadas o partes)
const NOT_PANTRY = new Set([
  "pechuga-de-pollo-a-la-plancha", "pollo-asado-con-piel", "arroz-blanco-cocido", "arroz-integral-cocido",
  "pasta-cocida", "pasta-integral-cocida", "cuscus-cocido", "quinoa-cocida", "patata-cocida",
  "clara-de-huevo", "yema-de-huevo", "cafe-con-leche", "patatas-fritas",
  "huevo-frito", "patata-asada", "boniato-asado", "cafe-cortado", "cafe-capuchino", "cafe-con-hielo", "cafe-bombon",
  "chocolate-caliente", "gin-tonic", "cubata", "mojito",
  // Ya están entre los básicos sin calorías
  "mostaza-salsa", "caldo-de-pollo-brik", "caldo-de-verduras-brik",
]);

const groupOfCat = new Map(GROUPS.flatMap((g) => g.cats.map((c) => [c, g.id])));

let base = null; // básicos de la base + especias
let baseById;
function basics() {
  if (!base) {
    base = [
      ...FOODS.filter((f) => groupOfCat.has(f.cat) && !NOT_PANTRY.has(f.id))
        .map((f) => ({ id: f.id, name: f.name, group: groupOfCat.get(f.cat), names: f.names, rare: f.rare })),
      ...extras(),
    ].map((x) => ({ ...x, _n: norm(x.name), _a: x.names.map(norm) }));
    baseById = new Map(base.map((x) => [x.id, x]));
  }
  return base;
}
const customItem = (f) => ({ id: f.id, name: f.name, group: "mios", mine: true, _n: f._n });
// Lo apuntado solo con el nombre: sin calorías hasta que lo registre en una comida
export const nameOnly = () => Object.entries(getKitchen().own).filter(([id]) => id.startsWith("n-"))
  .map(([id, x]) => ({ id, ...x, mine: true, _n: norm(x.name) }));

// Ingredientes que se pueden tener en casa: los tuyos y los básicos
// (los productos de súper se buscan aparte, en products.js)
export const catalog = () => [...nameOnly(), ...getCustomFoods().map(customItem), ...basics()];

export function ingredient(id) {
  const k = String(id);
  if (/^[np]-/.test(k)) { const x = getKitchen().own[k]; return x && { id: k, ...x }; }
  if (k.startsWith("c-")) { const f = getCustomFoods().find((x) => x.id === k); return f && customItem(f); }
  basics();
  return baseById.get(k);
}

export function searchCatalog(query, { group } = {}) {
  let list = catalog();
  if (group) list = list.filter((x) => x.group === group || (group === "mios" && x.mine));
  return query.trim() ? rankMatches(list, query).slice(0, 60) : list;
}

// ---------- Reconocer un nombre cualquiera por el básico al que se parece ----------
// "Tomates" y "tomate", "nuez" y "nueces" se reducen a lo mismo
const stem = (w) => (w.length > 3 ? w.replace(/z$/, "c").replace(/s$/, "").replace(/e$/, "") : w);
const wordsIn = (text) => norm(text).replace(/\(.*?\)/g, " ").split(/[^a-z0-9%]+/).filter(Boolean);
const keyOf = (words) => words.map(stem).join(" ");
let byName, byFirst;
function likeIndex() {
  if (byName) return;
  byName = new Map(); byFirst = new Map();
  const add = (map, key, x) => { if (key && !map.has(key)) map.set(key, x); };
  for (const x of basics()) add(byName, keyOf(wordsIn(x.name)), x);
  for (const x of basics()) x.names.forEach((n) => add(byName, keyOf(wordsIn(n)), x));
  // Primera palabra → el grupo donde más se repite ("chocolate": dulces, y no repostería)
  const count = {};
  for (const x of basics()) {
    const c = (count[keyOf(wordsIn(x.name).slice(0, 1))] ??= {});
    c[x.group] = (c[x.group] || 0) + 1;
  }
  for (const [word, c] of Object.entries(count)) byFirst.set(word, Object.keys(c).reduce((a, b) => (c[b] > c[a] ? b : a)));
}
// { item: básico cuyo nombre es el principio más largo del texto, rest: las palabras que sobran }
function startsLike(words) {
  likeIndex();
  for (let n = words.length; n; n--) {
    const item = byName.get(keyOf(words.slice(0, n)));
    if (item) return { item, rest: words.slice(n) };
  }
  return { rest: words };
}
// Grupo de algo que no está en la base, o undefined si no se parece a nada
export function groupLike(text) {
  const words = wordsIn(text);
  const { item } = startsLike(words);
  if (item) return item.group;
  const first = byFirst.get(keyOf(words.slice(0, 1)));
  if (first) return first;
  // "Filetes de merluza": por lo que nombra después
  for (let i = 1; i < words.length; i++) { const x = startsLike(words.slice(i)).item; if (x) return x.group; }
}

// Producto de súper para la despensa. Solo se da por equivalente a un básico
// si se llama igual y lo demás es la marca o una palabra que no cambia lo que es.
const SAME_THING = /^(de|del|la|el|en|bio|eco|ecologic[oa]s?|organic[oa]s?|extra|clasic[oa]s?|tradicional(es)?|original|fresc[oa]s?|premium|gourmet|seleccion|calidad|espana|brik|pack|bolsa|bandeja|x?[lms]|kg|g|ml|cl|\d+\w*)$/;
export function productItem(f) {
  const brand = (f.brand || "").split(",")[0].trim();
  const { item, rest } = startsLike(wordsIn(f.name));
  const brands = new Set(wordsIn(f.brand || ""));
  const plain = (w) => SAME_THING.test(w) || brands.has(w) || (w.startsWith("natural") && /^(yogur|kefir|skyr)/.test(item.id));
  return {
    name: brand && !norm(f.name).includes(norm(brand)) ? `${f.name} ${brand}` : f.name,
    group: groupLike(f.name) || "mios",
    ...(item && !item.id.startsWith("k-") && rest.every(plain) && { as: item.id }),
  };
}

// Algo nuevo, solo con el nombre: { id, info }
export function namedItem(text) {
  const clean = text.trim().replace(/\s+/g, " ").slice(0, 60);
  const slug = norm(clean).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || Date.now().toString(36);
  return { id: "n-" + slug, info: { name: clean.charAt(0).toUpperCase() + clean.slice(1), group: groupLike(clean) || "mios" } };
}

// Básicos que casi todo el mundo tiene (configuración guiada, paso 2)
export const BASICS = [
  "k-sal", "aceite-de-oliva", "k-pimienta-negra", "ajo", "cebolla", "arroz-blanco-crudo", "pasta-cruda",
  "huevo", "leche-semidesnatada", "harina-de-trigo", "azucar", "vinagre", "tomate-triturado",
  "k-pimenton-dulce", "k-oregano", "patata",
];

// Lo más habitual de cada grupo (configuración guiada, paso 3, y atajos al añadir)
export const COMMON = {
  verduras: ["tomate", "lechuga", "pimiento-rojo", "calabacin", "zanahoria", "brocoli", "espinacas", "champinones", "pepino", "aguacate"],
  frutas: ["platano", "manzana", "naranja", "fresas", "kiwi", "mandarina", "pera", "uvas"],
  carnes: ["pechuga-de-pollo", "muslo-de-pollo-sin-piel", "carne-picada-de-ternera", "lomo-de-cerdo", "pechuga-de-pavo", "hamburguesa-de-ternera"],
  pescados: ["salmon", "merluza", "atun-en-lata-al-natural-escurrido", "gambas-y-langostinos", "bacalao", "sardinas-en-lata-en-aceite"],
  lacteos: ["yogur-natural", "yogur-griego", "queso-fresco-tipo-burgos", "queso-rallado", "mozzarella", "queso-semicurado", "nata-para-cocinar"],
  embutidos: ["jamon-serrano", "jamon-cocido-york", "pechuga-de-pavo-en-lonchas", "chorizo", "bacon"],
  pan: ["pan-de-molde-integral", "pan-integral", "copos-de-avena", "tortilla-de-trigo-wrap", "pan-rallado"],
};

// ---------- Estado ----------
// out: lo que se acabó { [id]: fecha }. Ya no está en la despensa,
// pero sale en la lista de la compra.
const blank = () => ({ setupDone: false, tools: [], pantry: {}, out: {}, own: {} });
export function getKitchen() {
  const k = { ...blank(), ...storage.get("kitchen", {}) };
  // Versión anterior: un único "fuegos" sin tipo. Se quita para que elijas el tuyo.
  k.tools = k.tools.filter((t) => t !== "fuegos");
  return k;
}

// Para las recetas: cualquier tipo de fuego sirve para cocinar en sartén u olla
export const STOVES = ["vitro", "induccion", "gas"];
export const hasStove = (tools) => tools.some((t) => STOVES.includes(t));
// De "own" solo se guarda lo que sigue en la despensa o pendiente de comprar
const save = (k) => {
  for (const id of Object.keys(k.own)) if (!k.pantry[id] && !(id in k.out)) delete k.own[id];
  storage.set("kitchen", k);
};
export const setKitchen = save;

export function finishSetup({ tools, have }) {
  const k = getKitchen();
  k.tools = tools;
  const at = Date.now();
  for (const id of have) { k.pantry[id] ??= { status: "have", at }; delete k.out[id]; }
  k.setupDone = true;
  save(k);
}

export function toggleTool(id) {
  const k = getKitchen();
  k.tools = k.tools.includes(id) ? k.tools.filter((t) => t !== id) : [...k.tools, id];
  save(k);
}

// info: { name, group, as? } si no está en la base (ver own)
export function setHave(id, on, info) {
  const k = getKitchen();
  if (on) { k.pantry[id] ??= { status: "have", at: Date.now() }; delete k.out[id]; if (info) k.own[id] = info; }
  else delete k.pantry[id];
  save(k);
}

// Tras cocinar: marks = { [id]: "low" | "out" }. Devuelve cómo deshacerlo.
export function applyCooked(marks) {
  const before = getKitchen();
  const k = getKitchen();
  for (const [id, mark] of Object.entries(marks)) {
    if (!k.pantry[id]) continue;
    if (mark === "low") { k.pantry[id].status = "low"; k.pantry[id].lowAt = Date.now(); }
    else { delete k.pantry[id]; k.out[id] = Date.now(); }
  }
  save(k);
  return () => save(before);
}

export function updateItem(id, patch) {
  const k = getKitchen();
  if (!k.pantry[id]) return;
  // lowAt: cuándo empezó a quedar poco, para que la lista de la compra sepa si es un aviso nuevo
  if (patch.status === "low" && k.pantry[id].status !== "low") patch = { ...patch, lowAt: Date.now() };
  k.pantry[id] = { ...k.pantry[id], ...patch };
  if (!k.pantry[id].exp) delete k.pantry[id].exp;
  save(k);
}

// Lista de la despensa ya resuelta, agrupada y ordenada
export function pantryList() {
  const k = getKitchen();
  return Object.entries(k.pantry)
    .map(([id, v]) => ({ ...v, id, info: ingredient(id) }))
    .filter((x) => x.info)
    .sort((a, b) => a.info.name.localeCompare(b.info.name, "es"));
}

// ---------- Caducidad ----------
export function daysLeft(exp) {
  if (!exp) return null;
  return Math.round((keyToDate(exp) - keyToDate(todayKey())) / 86400000);
}

export function expText(exp) {
  const d = daysLeft(exp);
  if (d == null) return "";
  if (d < -1) return `Caducó hace ${-d} días`;
  if (d === -1) return "Caducó ayer";
  if (d === 0) return "Caduca hoy";
  if (d === 1) return "Caduca mañana";
  if (d <= 6) return `Caduca en ${d} días`;
  return "Caduca el " + keyToDate(exp).toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", "");
}

export const SOON_DAYS = 2;
