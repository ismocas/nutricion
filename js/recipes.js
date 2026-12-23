// Recetas: macros, alérgenos, cantidades y ración propuesta.
import { RECIPE_DATA, ALLERGENS } from "./recipes-data.js";
import { RECIPES_ES } from "./recipes-es.js";
import { RECIPES_MUNDO } from "./recipes-mundo.js";
import { RECIPES_DULCES } from "./recipes-dulces.js";
import { RECIPES_PICOTEO } from "./recipes-picoteo.js";
import { RECIPES_LIGERAS } from "./recipes-ligeras.js";
import { RECIPES_RAPIDAS } from "./recipes-rapidas.js";
import { tagsOf, ALSO_DESSERT } from "./recipe-tags.js";
import { getFood, norm, pluralize } from "./foods.js";
import { ingredient, getKitchen, hasStove } from "./kitchen.js";
import { getProfile, getTargets, fmt } from "./profile.js";
import { fitFor, dietBans } from "./tastes.js";
import { getDishes, getDish, isDishId, dishRecipe, allergensInFood } from "./mydishes.js";
import { getDay, totals, slotsFor, slotForNow, todayKey, SLOT_ORDER } from "./diary.js";
import { isFree } from "./freedays.js";

export const MEALS = [
  { id: "desayuno", label: "Desayuno", plural: "Desayunos" },
  { id: "comida", label: "Comida", plural: "Comidas" },
  { id: "cena", label: "Cena", plural: "Cenas" },
  { id: "snack", label: "Snack", plural: "Snacks" },
  { id: "postre", label: "Postre", plural: "Postres" },
];
export const mealLabel = (id) => MEALS.find((m) => m.id === id)?.label || id;

// "huevo 110*" → { id, grams, home: true } · "k-sal = al gusto" → { id, text }
// "mejillones 120 = 500 g con cáscara" → { id, grams, show }: cuenta los gramos y enseña el texto
function parseIng(str) {
  const [left, text] = str.split(" = ");
  const [id, amount] = left.trim().split(" ");
  if (text) return amount ? { id, grams: parseFloat(amount), show: text.trim() } : { id, text: text.trim() };
  return { id, grams: parseFloat(amount), home: amount.endsWith("*") };
}

const KEYS = ["kcal", "p", "c", "f", "fi"];
let cache = null;

// Se calcula la primera vez que hace falta y se guarda en memoria
export function allRecipes() {
  cache ??= [...RECIPE_DATA, ...RECIPES_ES, ...RECIPES_MUNDO, ...RECIPES_DULCES, ...RECIPES_PICOTEO, ...RECIPES_LIGERAS, ...RECIPES_RAPIDAS].map((data) => {
    const r = { serves: 1, ...data, ...tagsOf(data) }; // si no dice otra cosa, está escrita para 1 persona
    if (ALSO_DESSERT.includes(r.id)) r.meals = [...r.meals, "postre"];
    const ings = r.ing.map(parseIng).map((i) => ({ ...i, name: cleanName(i.id), cat: getFood(i.id)?.cat }));
    const ids = ings.map((i) => i.id);
    return {
      ...r,
      ings,
      ...macros(ings, r.serves),
      allergens: Object.keys(ALLERGENS).filter((a) => ALLERGENS[a].some((id) => ids.includes(id)) || ings.some((i) => allergensInFood(i).includes(a))),
      _n: norm([r.name, ...ings.map((i) => i.name)].join(" ")),
    };
  });
  return cache;
}

function macros(ings, serves) {
  const total = { kcal: 0, p: 0, c: 0, f: 0, fi: 0 };
  let weight = 0;
  for (const it of ings) {
    if (it.text) continue;
    const v = it.item?.per100 || getFood(it.id).per100;
    KEYS.forEach((k) => { total[k] += (v[k] * it.grams) / 100; });
    weight += it.grams;
  }
  return {
    per: Object.fromEntries(KEYS.map((k) => [k, total[k] / serves])),
    per100: Object.fromEntries(KEYS.map((k) => [k, (total[k] / weight) * 100])),
    grams: weight / serves, // peso en crudo de una ración
  };
}

// La receta como la haría este usuario: sin lo secundario que no quiere,
// y con los macros recalculados. "without" son los nombres de lo que se quita.
function personal(r) {
  const out = fitFor(r).without;
  if (!out.length) return { ...r, without: [] };
  const ings = r.ings.filter((i) => !out.includes(i.id));
  return { ...r, ings, ...macros(ings, r.serves), without: r.ings.filter((i) => out.includes(i.id)).map((i) => i.name.toLowerCase()) };
}
export function getRecipe(id) {
  if (isDishId(id)) { const d = getDish(id); return d && dishRecipe(d); }
  const r = allRecipes().find((x) => x.id === id);
  return r && personal(r);
}

// ---------- Cantidades cambiadas solo una vez ----------
// Un plato propio puede llevar dos veces lo mismo: "huevo", "huevo#2"
function withKeys(ings) {
  const n = {};
  return ings.map((it) => { n[it.id] = (n[it.id] || 0) + 1; return { ...it, key: n[it.id] > 1 ? `${it.id}#${n[it.id]}` : it.id }; });
}

// Lo que lleva 1 ración, en la medida en que se ve en la receta ("2 uds", "80 g")
export const portionItems = (r) => withKeys(r.ings).filter((it) => !it.text && it.grams > 0).map((it) => {
  const food = it.item || getFood(it.id);
  const portion = it.item ? it.item.portion || null : it.home ? homePortion(food, it.grams) : null;
  const grams = it.grams / r.serves;
  return { id: it.key, name: it.name, per100: food.per100, unit: food.unit || "g", portion, qty: Math.round((portion ? grams / portion.grams : grams) * 100) / 100 };
});

// mods: { [ingrediente]: gramos por ración } (0 = no lo lleva). Se guarda con lo apuntado, no en la receta.
export function withMods(r, mods) {
  if (!mods || !Object.keys(mods).length) return r;
  const ings = withKeys(r.ings).flatMap((it) => {
    if (it.text || !(it.key in mods)) return [it];
    const k = (mods[it.key] * r.serves) / it.grams;
    return k > 0 ? [{ ...it, grams: it.grams * k, ...(it.item && { item: { ...it.item, qty: it.item.qty * k } }) }] : [];
  });
  if (!ings.some((it) => !it.text)) return r;
  return { ...r, ings, ...macros(ings, r.serves), changed: true };
}

// Receta como "alimento", para apuntarla en el diario por raciones
export function recipeFood(foodId) {
  const r = getRecipe(String(foodId).slice(2));
  return r && {
    id: "r-" + r.id, name: r.name, cat: r.mine ? "Mis platos" : "Recetas", recipe: true, mine: !!r.mine,
    per100: r.per100, unit: "g", portions: [{ label: "ración", grams: r.grams }],
  };
}

// Las que puede hacer y le encajan (utensilios, alergias, dieta y gustos)
// Los platos propios van primero y no se ocultan nunca: los ha creado el usuario.
export const visibleRecipes = () => [
  ...getDishes().map(dishRecipe),
  ...allRecipes().filter((r) => !myAllergensIn(r).length && !fitFor(r).hide && canCook(r)).map(personal),
];

export function searchRecipes({ query = "", meal = null, quick = false, mine = false } = {}) {
  const words = norm(query).trim().split(/\s+/).filter(Boolean);
  return visibleRecipes().filter((r) =>
    (!mine || r.mine) && (!meal || r.meals.includes(meal)) && (!quick || (r.min && r.min <= 15)) && words.every((w) => r._n.includes(w)));
}

// ---------- Para cuántas personas y qué se enseña en las listas ----------
export const people = (n) => `${n} ${n === 1 ? "persona" : "personas"}`;
// Las calorías son siempre las de 1 ración, y se dice
export const cardLines = (r) => [
  [r.min ? timeText(r.min) : "", `Para ${people(r.serves)}`].filter(Boolean).join(" · "),
  `1 ración: ${fmt(Math.round(r.per.kcal))} kcal · ${fmt(Math.round(r.per.p))} g prot.`,
];
export function timeText(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
// La app no propone por su cuenta caprichos ni platos para varias personas en el plan (los tuyos, sí)
export const proposable = (r) => !r.treat && (r.mine || r.serves === 1);

export const fitsDiet = (r, diet) => !r.unchecked && !r.ings.some((i) => dietBans(diet, i));

// ---------- Alergias ----------
// Alérgenos de la receta que el usuario ha marcado en su perfil
export function myAllergensIn(r) {
  const mine = getProfile()?.allergies || [];
  return r.allergens.filter((a) => mine.includes(a));
}

// ---------- Utensilios ----------
// ¿Ha dicho ya qué utensilios tiene? Hasta entonces no se muestran recetas.
export function kitchenReady() {
  const k = getKitchen();
  return k.setupDone && k.tools.length > 0;
}
const owns = (tool, tools) => (tool === "fuego" ? hasStove(tools) : tools.includes(tool));
export function canCook(r) {
  const { tools } = getKitchen();
  return r.need.every((group) => group.split("|").some((t) => owns(t, tools)));
}

// Con qué se puede hacer, de lo que tiene: ["fuego", "horno"]. "nada" si no hay que cocinar
// (triturar no es cocinar: un batido también cuenta)
export const noCook = (r) => !r.mine && r.need.every((group) => group.includes("batidora"));
export function needsOf(r) {
  if (r.mine) return [];
  const { tools } = getKitchen();
  return [...(noCook(r) ? ["nada"] : []), ...new Set(r.need.flatMap((group) => group.split("|").filter((t) => owns(t, tools))))];
}

// Cuántas recetas quedan ocultas y por qué (para poder explicarlo)
export function hiddenCount() {
  const out = { tools: 0, allergies: 0, diet: 0, taste: 0 };
  for (const r of allRecipes()) {
    const { hide } = fitFor(r);
    if (myAllergensIn(r).length) out.allergies++;
    else if (hide) out[hide]++;
    else if (!canCook(r)) out.tools++;
  }
  return out;
}

// Pasos con solo los aparatos que tiene. Cada paso es una lista de { label, text }
const STEP_LABELS = { fuego: "En el fuego", horno: "En el horno", microondas: "En el microondas", airfryer: "En la air fryer" };
export function stepsFor(r) {
  const { tools } = getKitchen();
  return r.steps.map((s) => {
    if (typeof s === "string") return [{ label: "", text: s }];
    // La air fryer solo se nombra si la receta entera se puede hacer con ella
    const mine = Object.keys(s).filter((t) => owns(t, tools) && (t !== "airfryer" || r.need.some((g) => g.includes(t))));
    // Tostar pan: basta con una forma, la más cómoda (van en orden de preferencia)
    const use = "tostadora" in s ? mine.slice(0, 1) : mine;
    return use.map((t) => ({ label: use.length > 1 ? STEP_LABELS[t] : "", text: s[t] }));
  }).filter((s) => s.length);
}

const TOOL_LABELS = { fuego: "Sartén u olla", horno: "Horno", microondas: "Microondas", airfryer: "Air fryer", batidora: "Batidora", robot: "Robot de cocina", tostadora: "Tostadora" };
// Solo nombra las alternativas que tiene
export const needText = (group) => group.split("|")
  .filter((t) => owns(t, getKitchen().tools))
  .map((t, i) => (i ? TOOL_LABELS[t].toLowerCase() : TOOL_LABELS[t])).join(" o ");

// ---------- Cantidades ----------
export const cleanName = (id) => ((String(id).startsWith("p-") && ingredient(id)?.name) || getFood(id)?.name || ingredient(id)?.name || id).replace(/\s*\(.*?\)/g, "");

const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
function countText(n) {
  const q = Math.max(0.25, Math.round(n * 4) / 4);
  const whole = Math.floor(q);
  return { text: `${whole || ""}${FRACTIONS[q - whole] || ""}`, plural: q > 1 };
}

// Medida casera del ingrediente: la ración que da un número redondo ("2 uds", "1 cucharada")
function homePortion(food, grams) {
  const round = (p) => { const n = (grams / p.grams) * 4; return Math.abs(n - Math.round(n)) < 0.05 && n >= 0.95; };
  return food.portions.find(round) || food.portions[0];
}
function homeLabel(food, label) {
  if (label.startsWith("unidad")) return label.replace("unidad", "ud");
  return norm(food.name).split(" ")[0] === norm(label) ? "ud" : label;
}
const plural = (label, on) => (!on ? label : label.split(" ").map((w) => (w === "ud" ? "uds" : pluralize(w, 2))).join(" "));

const roundGrams = (g) => (g >= 50 ? Math.round(g / 5) * 5 : Math.round(g));

// "2 vasos" → "4 vasos" · "500 g con cáscara" → "1.000 g con cáscara" · "al gusto" no cambia
function scaleText(text, k) {
  const m = text.match(/^(½|\d+) (\S+)(.*)$/);
  if (!m) return text;
  let n = (m[1] === "½" ? 0.5 : Number(m[1])) * k;
  if (m[2] === "g") return `${fmt(roundGrams(n))} g${m[3]}`;
  if (/^(pizca|hoja|rama|trozo|sobre)s?$/.test(m[2])) n = Math.max(1, Math.round(n)); // no hay "1¼ pizcas"
  const c = countText(n);
  const word = m[2].replace(/s$/, ""); // "2 vasos" → vaso
  return `${c.text} ${c.plural ? pluralize(word, 2) : word}${m[3]}`;
}

// Lo que suma un ingrediente en las raciones indicadas. null si no se cuenta (sal, especias…)
export function valuesIn(r, it, servings) {
  if (it.text) return null;
  const v = it.item?.per100 || getFood(it.id).per100, k = (it.grams * servings) / r.serves / 100;
  return Object.fromEntries(KEYS.map((x) => [x, v[x] * k]));
}

// { main: "2 uds", sub: "110 g" } para las raciones indicadas
export function amountFor(r, it, servings) {
  const k = servings / r.serves;
  if (it.text) return { main: scaleText(it.text, k), sub: "" };
  if (it.show) {
    const [main, sub] = it.show.split(" ; ");
    const g = `${fmt(Math.round(it.grams * k))} g`;
    const note = sub || (/^para freír/.test(main) ? "absorbe {g}" : /cáscara|concha/.test(main) ? "{g} limpios" : "{g}");
    return { main: scaleText(main, k), sub: note.replace("{g}", g) };
  }
  // Plato propio: en la medida que eligió el usuario
  if (it.item) {
    const { qty, portion, unit } = it.item;
    if (!portion) return { main: `${fmt(roundGrams(qty * k))} ${unit}`, sub: "" };
    const c = countText(qty * k);
    return { main: `${c.text} ${plural(homeLabel(it, portion.label), c.plural)}`, sub: `${fmt(Math.round(it.grams * k))} ${unit}` };
  }
  const food = getFood(it.id);
  const g = it.grams * k;
  if (!it.home) return { main: `${fmt(roundGrams(g))} ${food.unit}`, sub: "" };
  const weight = `${fmt(Math.round(g))} ${food.unit}`;
  const p = homePortion(food, it.grams);
  const c = countText(g / p.grams);
  return { main: `${c.text} ${plural(homeLabel(food, p.label), c.plural)}`, sub: weight };
}

// Lo mismo, pero para la lista de la compra: datos que se pueden sumar entre recetas
export function useFor(r, it, servings) {
  if (it.text) return { text: amountFor(r, it, servings).main };
  if (it.show && !/^para freír/.test(it.show)) return { text: amountFor(r, it, servings).main };
  const food = it.item ? null : getFood(it.id);
  const per = it.item ? it.item.portion : it.home ? homePortion(food, it.grams) : null;
  return { g: (it.grams * servings) / r.serves, unit: it.item?.unit || food?.unit || "g", per: per && { label: per.label, grams: per.grams } };
}

// Cuánto comprar entre todas las recetas. Las unidades, enteras: no se compra ¼ de cebolla.
export function buyAmount(name, uses) {
  if (!uses.length) return "";
  if (uses.length === 1 && uses[0].text) return uses[0].text === "al gusto" ? "" : uses[0].text;
  if (uses.some((u) => !u.g)) return "";
  const g = uses.reduce((a, u) => a + u.g, 0);
  const { per, unit } = uses[0];
  if (per && uses.every((u) => u.per?.label === per.label)) {
    const n = Math.max(1, Math.ceil(g / per.grams - 0.05));
    return `${n} ${plural(homeLabel({ name }, per.label), n > 1)}`;
  }
  return `${fmt(roundGrams(g))} ${unit}`;
}

// Una receta de la app como punto de partida para "Hacer mi versión"
export function asDraft(r) {
  const items = r.ings.map((it) => {
    const food = getFood(it.id);
    if (it.text) return { foodId: it.id, name: it.name, text: it.text };
    const portion = it.home ? homePortion(food, it.grams) : null;
    return { foodId: it.id, name: food.name, per100: food.per100, unit: food.unit, portion, qty: portion ? Math.round((it.grams / portion.grams) * 100) / 100 : it.grams };
  });
  return {
    from: r.id, name: `${r.name} (mi versión)`, icon: r.icon, meals: [...r.meals], serves: r.serves, min: r.min, items,
    steps: stepsFor(r).map((alts) => alts.map((a) => (a.label ? `${a.label}: ${a.text}` : a.text)).join(" ")),
  };
}

// ---------- Franja y ración propuestas ----------
const MEAL_SLOTS = { desayuno: ["desayuno"], comida: ["comida"], cena: ["cena"], snack: ["mediamanana", "merienda", "recena"], postre: ["comida", "cena"] };

// La franja de ahora si la receta encaja; si no, la siguiente en la que encaje
export function defaultSlot(r, dayKey = todayKey()) {
  const p = getProfile();
  const now = slotForNow(p?.meals);
  const fits = slotsFor(p?.meals, getDay(dayKey).entries).map((s) => s.id)
    .filter((id) => r.meals.some((m) => MEAL_SLOTS[m].includes(id)));
  if (!fits.length || fits.includes(now)) return now;
  return fits.find((id) => SLOT_ORDER.indexOf(id) > SLOT_ORDER.indexOf(now)) || fits[fits.length - 1];
}

// Peso orientativo de cada franja dentro del día
export const SLOT_WEIGHT = { desayuno: 22, mediamanana: 10, comida: 33, merienda: 12, cena: 28, recena: 8 };
const MIN = 0.5, MAX = 2;

// Reparte lo que queda del día entre esta franja y las que faltan por apuntar.
// Devuelve null si aún no hay objetivos calculados o si es un día libre.
export function suggestServings(r, slot, dayKey = todayKey()) {
  const t = getTargets();
  if (!t || isFree(dayKey)) return null;
  const { entries } = getDay(dayKey);
  const left = t.kcal - totals(entries).kcal;
  const inSlot = totals(entries.filter((e) => e.slot === slot)).kcal;
  const used = new Set(entries.map((e) => e.slot));
  const slots = slotsFor(getProfile().meals, entries).map((s) => s.id);

  // Con el día empezado, las franjas pasadas y vacías se dan por saltadas.
  // Si no hay nada apuntado no lo sabemos: se cuenta el día entero.
  const from = entries.length && dayKey === todayKey() ? SLOT_ORDER.indexOf(slotForNow(getProfile().meals)) : 0;
  const pending = slots.filter((id) => id !== slot && !used.has(id) && SLOT_ORDER.indexOf(id) >= from);

  const share = SLOT_WEIGHT[slot] / (SLOT_WEIGHT[slot] + pending.reduce((a, id) => a + SLOT_WEIGHT[id], 0));
  const budget = Math.max(0, (left + inSlot) * share - inSlot);
  return { qty: r.meals[0] === "postre" ? 1 : servingsFor(r, budget), left, budget, pending };
}
export const servingsFor = (r, budget) => Math.min(MAX, Math.max(MIN, Math.round((budget / r.per.kcal) * 2) / 2));
