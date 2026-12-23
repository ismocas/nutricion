// Mi cocina: utensilios y despensa.
// Guardado en "kitchen": { setupDone, tools: [id], pantry: { [foodId]: { status: "have"|"low", exp?: "YYYY-MM-DD", at } } }
import { storage } from "./storage.js";
import { FOODS, getCustomFoods, norm } from "./foods.js";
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
  { id: "secos", label: "Pasta, arroz y legumbres", cats: ["Pasta, arroz y patata", "Legumbres y soja"] },
  { id: "frutos", label: "Frutos secos y semillas", cats: ["Frutos secos y semillas"] },
  { id: "salsas", label: "Aceites y salsas", cats: ["Aceites y grasas", "Salsas y dulces para untar"] },
  { id: "especias", label: "Especias y condimentos", cats: [] },
  { id: "otros", label: "Dulces, snacks y bebidas", cats: ["Dulces y snacks", "Bebidas", "Suplementos"] },
  { id: "mios", label: "Mis alimentos", cats: [] },
];

// Especias y básicos sin calorías que no están en la base de alimentos
const EXTRAS = [
  "Sal", "Pimienta negra", "Pimentón dulce", "Pimentón picante", "Orégano", "Comino", "Curry",
  "Canela", "Ajo en polvo", "Perejil", "Albahaca", "Tomillo", "Romero", "Laurel", "Nuez moscada",
  "Cúrcuma", "Jengibre", "Guindilla", "Caldo de pollo", "Caldo de verduras", "Levadura química", "Mostaza",
];
// Función y no constante: este archivo puede cargarse antes que foods.js (se importan en círculo)
const extras = () => EXTRAS.map((name) => ({ id: "k-" + norm(name).replace(/[^a-z0-9]+/g, "-"), name, group: "especias" }));

// Lo que no tiene sentido en una despensa (versiones ya cocinadas o partes)
const NOT_PANTRY = new Set([
  "pechuga-de-pollo-a-la-plancha", "pollo-asado-con-piel", "arroz-blanco-cocido", "arroz-integral-cocido",
  "pasta-cocida", "pasta-integral-cocida", "cuscus-cocido", "quinoa-cocida", "patata-cocida",
  "clara-de-huevo", "yema-de-huevo", "cafe-con-leche", "patatas-fritas",
]);

const groupOfCat = new Map(GROUPS.flatMap((g) => g.cats.map((c) => [c, g.id])));

let catalogCache = null;
// Ingredientes que se pueden tener en casa: básicos de la base + especias + tus alimentos
export function catalog() {
  if (!catalogCache) {
    catalogCache = [
      ...FOODS.filter((f) => groupOfCat.has(f.cat) && !NOT_PANTRY.has(f.id))
        .map((f) => ({ id: f.id, name: f.name, group: groupOfCat.get(f.cat) })),
      ...extras(),
    ].map((x) => ({ ...x, _n: norm(x.name) }));
  }
  const mine = getCustomFoods().map((f) => ({ id: f.id, name: f.name, group: "mios", _n: f._n }));
  return [...catalogCache, ...mine];
}

export const ingredient = (id) => catalog().find((x) => x.id === id);

export function searchCatalog(query, { group } = {}) {
  const words = norm(query).trim().split(/\s+/).filter(Boolean);
  let list = catalog();
  if (group) list = list.filter((x) => x.group === group);
  if (!words.length) return list;
  list = list.filter((x) => words.every((w) => x._n.includes(w)));
  const q = words.join(" ");
  return list.sort((a, b) => (a._n.startsWith(q) ? 0 : 1) - (b._n.startsWith(q) ? 0 : 1) || a.name.length - b.name.length).slice(0, 60);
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
const blank = () => ({ setupDone: false, tools: [], pantry: {}, out: {} });
export function getKitchen() {
  const k = { ...blank(), ...storage.get("kitchen", {}) };
  // Versión anterior: un único "fuegos" sin tipo. Se quita para que elijas el tuyo.
  k.tools = k.tools.filter((t) => t !== "fuegos");
  return k;
}

// Para las recetas: cualquier tipo de fuego sirve para cocinar en sartén u olla
export const STOVES = ["vitro", "induccion", "gas"];
export const hasStove = (tools) => tools.some((t) => STOVES.includes(t));
const save = (k) => storage.set("kitchen", k);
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

export function setHave(id, on) {
  const k = getKitchen();
  if (on) { k.pantry[id] ??= { status: "have", at: Date.now() }; delete k.out[id]; }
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
