// Intolerancias: cosas que puede comer pero le sientan mal.
// Al contrario que las alergias, no ocultan nada: se avisa, y la app no las propone por su cuenta.
// Se guardan en el perfil: intolerances: [etiqueta], noIntolerances: true si marcó "Nada".
import { getProfile } from "./profile.js";
import { flagsOf, norm } from "./foods.js";
import { allergensInFood } from "./mydishes.js";
import { getRecipe } from "./recipes.js";

// Alergia que ya cubre lo mismo: si está marcada, la intolerancia sobra
const ALLERGY = { Lactosa: "Leche", Gluten: "Gluten", Huevo: "Huevo", "Frutos secos": "Frutos secos", Marisco: "Marisco", Soja: "Soja" };
const LABELS = ["Lactosa", "Gluten", "Huevo", "Frutos secos", "Marisco", "Soja", "Legumbres", "Cebolla y ajo", "Picante", "Café"];
export const intoleranceOptions = (allergies = []) => LABELS.filter((l) => !allergies.includes(ALLERGY[l]));

const TEXT = { "Cebolla y ajo": "cebolla o ajo" };
const textOf = (label) => TEXT[label] || label.toLowerCase();

const mine = () => {
  const p = getProfile();
  return p?.intolerances?.length ? intoleranceOptions(p.allergies).filter((l) => p.intolerances.includes(l)) : [];
};
export const hasIntolerances = () => mine().length > 0;

// ---------- Alimentos básicos, especias y recetas ----------
// Los que salen de los alérgenos (ver mydishes.js) y no hacen falta aquí:
const NOT = {
  // La leche sin lactosa sí lleva leche; los quesos curados casi no tienen lactosa
  Lactosa: ["leche-sin-lactosa-semidesnatada", "queso-curado", "queso-semicurado", "queso-parmesano"],
};
// Solo "puede llevar": depende de la marca o de cómo esté hecho
const MAYBE = {
  Lactosa: ["jamon-cocido-york", "pechuga-de-pavo-en-lonchas", "mortadela", "salchichas-frescas-de-cerdo", "salchichas-de-pollo-o-pavo", "margarina", "croissant", "magdalena", "galletas-de-chocolate-cookies", "donut-glaseado", "barrita-proteica", "barrita-de-cereales", "hamburguesa-completa", "pasta-fresca-rellena", "queso-rallado", "pure-de-patatas", "crema-de-verduras", "pesto"],
  Gluten: ["copos-de-avena", "bebida-de-avena", "hamburguesa-de-ternera", "hamburguesa-de-pollo", "salchichas-frescas-de-cerdo", "salchichas-de-pollo-o-pavo", "surimi-palitos-de-cangrejo", "sushi-maki", "barrita-de-cereales", "cereales-tipo-corn-flakes", "cereales-de-chocolate"],
  Huevo: ["noquis", "croissant", "pasta-fresca-rellena", "helado-de-vainilla", "galletas-de-chocolate-cookies", "donut-glaseado", "salmorejo", "empanadilla-de-atun", "croquetas", "surimi-palitos-de-cangrejo"],
  "Frutos secos": ["granola", "muesli", "barrita-de-cereales", "barrita-proteica", "chocolate-negro-70", "chocolate-con-leche", "galletas-de-chocolate-cookies"],
  Marisco: ["surimi-palitos-de-cangrejo", "sushi-maki"],
  Soja: ["sushi-maki", "proteina-vegetal", "barrita-proteica"],
  Legumbres: ["ensaladilla-rusa", "paella-de-marisco", "proteina-vegetal"],
  "Cebolla y ajo": ["tomate-frito", "ketchup", "tortilla-de-patatas", "ensalada-mixta", "empanadilla-de-atun", "croquetas", "k-caldo-de-pollo", "k-caldo-de-verduras", "k-curry", "hamburguesa-de-ternera", "hamburguesa-de-pollo", "salchichas-frescas-de-cerdo", "salchichas-de-pollo-o-pavo", "salchichon", "fuet", "lomo-embuchado", "crema-de-verduras", "macarrones-con-tomate", "hamburguesa-completa", "ensaladilla-rusa", "filete-empanado"],
  Picante: ["k-curry", "chorizo", "guacamole", "salsa-barbacoa"],
};
// Seguros, para lo que no es un alérgeno
const SURE = {
  Legumbres: /^(garbanzos|lentejas|alubias|guisantes|edamame|soja-texturizada|tempeh|hummus)/,
  "Cebolla y ajo": /^(cebolla|ajo|k-ajo-en-polvo|pisto|hummus|guacamole|pesto|chorizo|salsa-barbacoa|gazpacho|salmorejo|lentejas-guisadas|espaguetis-a-la-bolonesa|paella-de-marisco)$/,
  Picante: /^k-(guindilla|pimenton-picante)$/,
  "Café": /^cafe-/,
};

// ---------- Productos de súper y alimentos propios: por el nombre ----------
// Siempre es "puede llevar". Lo que va detrás de "sin" no cuenta ("tortilla sin cebolla").
const NAMES = {
  Lactosa: /\b(leche|lacteos?|yogur\w*|quesos?|quesitos?|nata|natillas|flan(es)?|helados?|mantequilla|batidos?|kefir|cuajada|mozzarella|mascarpone|ricotta|requeson|skyr|bechamel|cheddar|havarti|feta|brie|camembert|gouda|edam|emmental|burrata|carbonara|lasana|croquetas?|pizzas?|tiramisu|capuch?ino|cappuccino|latte|whey)\b/,
  Gluten: /\b(pan|panes|panecillos?|baguettes?|hogaza|pasta|macarron(es)?|espaguetis?|spaghetti|fideos?|fideua|tallarin(es)?|noodles?|lasana|ravioli(s)?|tortellini(s)?|canelones|noquis|gnocchi|galletas?|bizcochos?|sobaos?|magdalenas?|croissants?|cruasan(es)?|donuts?|napolitanas?|palmeras?|hojaldre|harina|trigo|cebada|centeno|espelta|semola|cuscus|couscous|seitan|pizzas?|empanad\w*|croquetas?|rebozad\w*|nuggets|cereales|muesli|granola|avena|cervezas?|tostad(as?|itos?)|biscotes?|picos|reganas|colines|sandwich|bocadillos?|wraps?|gazpacho manchego|salsa de soja)\b/,
  Huevo: /\b(huevos?|claras|yemas?(?! de esparrago)|tortilla (de patatas?|francesa|espanola)|mayonesa|mahonesa|alioli|carbonara|bizcochos?|sobaos?|magdalenas?|flan(es)?|merengues?|ensaladilla|natillas|tiramisu)\b/,
  "Frutos secos": /\b(almendras?|nuez(?! moscada)|nueces|avellanas?|pistachos?|anacardos?|pinones|frutos secos|turron|mazapan|praline|pesto|muesli|granola)\b/,
  Marisco: /\b(gambas?|gambon(es)?|langostinos?|mejillon(es)?|calamar(es)?|pulpos?|pulpitos|sepias?|chipiron(es)?|chopitos?|almejas?|berberechos?|navajas|vieiras?|zamburinas?|cangrejos?|bogavante|langostas?|cigalas?|mariscos?|marinera|surimi|paella)\b/,
  Soja: /\b(soja|soy|tofu|edamame|tempeh|miso|teriyaki)\b/,
  Legumbres: /\b(garbanzos?|lentejas?|alubias?|judion(es)?|judias? (blancas?|pintas?|rojas?|negras?)|habas?|habitas|guisantes?|hummus|cocido (madrileno|montanes)|fabada|fabes|potaje|frijol(es)?|legumbres?|altramuces|edamame|tempeh|soja texturizada|falafel)\b/,
  "Cebolla y ajo": /\b(cebollas?|cebollitas?|cebolletas?|encebollad\w*|ajos?|ajetes?|ajillo|alioli|all i oli|sofrito|pisto|hummus|guacamole|pesto|gazpacho|salmorejo|barbacoa)\b/,
  Picante: /\b(picantes?|guindillas?|jalapenos?|chilis?|chiles?|cayena|tabasco|sriracha|wasabi|kimchi|habanero|arrabb?iata|bravas?|vindaloo)\b/,
  "Café": /\b(cafes?|capuch?ino|cappuccino|latte|espresso|expresso|tiramisu)\b/,
};
// Nombres que engañan: lo que coincide aquí no cuenta para esa intolerancia
const NAMES_NOT = {
  Lactosa: /\b(sin lactosa|0 ?% lactosa|vegan[oa]s?|vegetal(es)?|(leche|bebida|yogur|nata) de (soja|avena|almendras?|coco|arroz|avellanas?)|(mantequilla|manteca) de (cacahuete|cacao|almendras?|cerdo))\b|^(queso .*\b(curado|semicurado|anejo|viejo|parmesano|manchego)|(queso )?(parmesano|parmigiano|grana padano))\b/,
  Gluten: /\b(sin gluten|gluten free)\b|\b(fideos|noodles|tallarin(es)?|harina|pasta) de (arroz|maiz|garbanzos?|lentejas?|konjac|almendras?|coco)\b/,
};

// Letras de los avisos (ver flagsOf en foods.js)
const FLAGS = { Lactosa: "L", Gluten: "G", Huevo: "H", "Frutos secos": "N", Marisco: "M", Soja: "S", Legumbres: "B", "Cebolla y ajo": "K", Picante: "R", "Café": "F" };

// 0: no lleva · 1: puede llevar · 2: lleva
function level(label, food) {
  const id = String(food.id);
  if (/^[pc]-/.test(id)) {
    const name = norm(food.name);
    if (NAMES_NOT[label]?.test(name)) return 0;
    return NAMES[label].test(name.replace(/\bsin [a-z]+( (ni|y|e) [a-z]+)*/g, " ")) ? 1 : 0;
  }
  const flags = flagsOf(id), letter = FLAGS[label];
  if (flags !== undefined) return flags.includes(letter) ? 2 : flags.includes(letter.toLowerCase()) ? 1 : 0;
  if (NOT[label]?.includes(id)) return 0;
  if (MAYBE[label]?.includes(id)) return 1;
  if (SURE[label]) return SURE[label].test(id) ? 2 : 0;
  return allergensInFood(food).includes(ALLERGY[label]) ? 2 : 0;
}

// ---------- Lo que usa el resto de la app ----------
// Lo que le sienta mal de una receta: [{ label, sure, names: ingredientes que lo llevan }]
export function intolerancesIn(r) {
  return mine().map((label) => {
    const hits = r.ings.map((i) => ({ i, n: level(label, i) })).filter((x) => x.n);
    const top = Math.max(0, ...hits.map((x) => x.n));
    // Si algo lo lleva seguro, no hace falta nombrar lo dudoso
    return top && { label, sure: top === 2, names: [...new Set(hits.filter((x) => x.n === top).map((x) => x.i.name.toLowerCase()))] };
  }).filter(Boolean);
}

// ¿Se puede decir que la receta es "sin" eso? Solo si ningún ingrediente lo lleva ni puede llevarlo
export const hasNone = (r, label) => r.ings.every((i) => !level(label, i));

// Lo mismo para un alimento suelto (o una receta apuntada como alimento)
export function intolerancesInFood(food) {
  if (!hasIntolerances()) return [];
  if (String(food.id).startsWith("r-")) {
    const r = getRecipe(food.id.slice(2));
    return r ? intolerancesIn(r) : [];
  }
  return mine().map((label) => ({ label, n: level(label, food) })).filter((x) => x.n)
    .map(({ label, n }) => ({ label, sure: n === 2, names: [] }));
}

const join = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);
const names = (list) => join(list.map((x) => textOf(x.label)));

// "te sienta mal" la lactosa · "te sientan mal" las legumbres
const PLURAL = ["Frutos secos", "Legumbres", "Cebolla y ajo"];
export const feelsBad = (list) => (list.length > 1 || PLURAL.includes(list[0]?.label) ? "te sientan mal" : "te sienta mal");

// "Lleva lactosa y gluten" · "Lleva lactosa y puede llevar gluten"
export function intoleranceText(list) {
  const sure = list.filter((x) => x.sure), maybe = list.filter((x) => !x.sure);
  if (!list.length) return "";
  if (!maybe.length) return `Lleva ${names(sure)}`;
  return sure.length ? `Lleva ${names(sure)} y puede llevar ${names(maybe)}` : `Puede llevar ${names(maybe)}`;
}
