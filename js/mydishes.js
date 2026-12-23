// Platos caseros del usuario ("Tuyo").
// Guardado en "myDishes": [{ id: "m-…", name, icon, meals: [], serves, min, steps: [texto], items: [ingrediente] }]
// Cada ingrediente guarda una copia de sus valores, con la cantidad para el plato ENTERO:
//   { foodId, name, per100, unit, qty, portion }  o  { foodId, name, text: "al gusto" } si no se pesa.
import { storage } from "./storage.js";
import { getFood, flagsOf, norm } from "./foods.js";
import { valuesOf, gramsOf } from "./diary.js";
import { ALLERGENS } from "./recipes-data.js";

export const getDishes = () => storage.get("myDishes", []);
export const getDish = (id) => getDishes().find((d) => d.id === id);
export const isDishId = (id) => String(id).startsWith("m-");

export function saveDish(dish) {
  const list = getDishes();
  const id = dish.id || "m-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const clean = { ...dish, id, icon: iconFor(dish) };
  const i = list.findIndex((d) => d.id === id);
  if (i >= 0) list[i] = clean; else list.unshift(clean);
  storage.set("myDishes", list);
  return id;
}

// Devuelve cómo deshacerlo
export function deleteDish(id) {
  const before = getDishes();
  storage.set("myDishes", before.filter((d) => d.id !== id));
  return () => storage.set("myDishes", before);
}

// ---------- Icono, según el nombre ----------
const ICON_WORDS = [
  ["salad", /ensalad/], ["pasta", /pasta|macarron|espagueti|tallarin|lasan|noqui|raviol|fideo/],
  ["pot", /sopa|crema|pure|lenteja|garbanzo|alubia|judia|cocido|guiso|potaje|estofad|caldo|fabada/],
  ["egg", /huevo|revuelto|tortilla/], ["pancake", /tortitas|crepe/], ["toast", /tostad|pan |bocadillo|sandwich/],
  ["wrap", /wrap|fajita|burrito|taco|pizza/], ["glass", /batido|smoothie|zumo/],
  ["fish", /pescado|salmon|merluza|atun|bacalao|gamba|lubina|dorada/],
  ["meat", /hamburguesa|filete|albondiga|costilla|solomillo|lomo|asado/],
  ["cookie", /galleta|bizcocho|magdalena|brownie|bolita|tarta/], ["pan", /pollo|ternera|cerdo|pavo|salteado|wok|arroz|paella/],
  ["fruit", /fruta|manzana|macedonia/],
];
const iconFor = (d) => ICON_WORDS.find(([, re]) => re.test(norm(d.name) + " "))?.[0] || d.icon || "bowl";

// ---------- Alérgenos ----------
// Los del recetario más el resto de alimentos básicos. Ante la duda, se avisa.
const SHELLFISH = ["gambas-y-langostinos", "mejillones", "calamares", "pulpo", "sepia"];
const MORE = {
  Gluten: ["pan-blanco-barra", "pan-de-molde-blanco", "pan-de-molde-integral", "biscotes-pan-tostado", "muesli", "cereales-tipo-corn-flakes", "cereales-de-chocolate", "harina-de-trigo", "pan-rallado", "croissant", "magdalena", "galletas-tipo-maria", "galletas-digestive", "pasta-cocida", "pasta-integral-cocida", "pasta-fresca-rellena", "cuscus-cocido", "bebida-de-avena", "surimi-palitos-de-cangrejo", "hamburguesa-de-ternera", "hamburguesa-de-pollo", "salchichas-frescas-de-cerdo", "salchichas-de-pollo-o-pavo", "donut-glaseado", "tarta-de-queso", "galletas-de-chocolate-cookies", "barrita-de-cereales", "cerveza", "cerveza-sin-alcohol", "macarrones-con-tomate", "espaguetis-a-la-bolonesa", "salmorejo", "filete-empanado", "croquetas", "empanadilla-de-atun", "sandwich-mixto", "pizza-margarita", "hamburguesa-completa", "sushi-maki"],
  Leche: ["crema-de-verduras", "barrita-de-cereales", "mantequilla", "margarina", "crema-de-cacao-con-avellanas", "chocolate-con-leche", "helado-de-vainilla", "donut-glaseado", "tarta-de-queso", "galletas-de-chocolate-cookies", "croissant", "magdalena", "batido-de-chocolate", "cafe-con-leche", "proteina-whey", "barrita-proteica", "pizza-margarita", "croquetas", "sandwich-mixto", "hamburguesa-completa", "pure-de-patatas", "pasta-fresca-rellena", "pechuga-de-pavo-en-lonchas", "mortadela", "salchichas-de-pollo-o-pavo", "salchichas-frescas-de-cerdo"],
  Huevo: ["mayonesa", "mayonesa-ligera", "magdalena", "croissant", "tortilla-de-patatas", "tortilla-francesa", "huevos-revueltos", "ensaladilla-rusa", "filete-empanado", "croquetas", "donut-glaseado", "tarta-de-queso", "helado-de-vainilla", "galletas-de-chocolate-cookies", "salmorejo", "pasta-fresca-rellena", "surimi-palitos-de-cangrejo", "empanadilla-de-atun"],
  "Frutos secos": ["muesli", "crema-de-cacao-con-avellanas", "bebida-de-almendras", "barrita-de-cereales", "barrita-proteica", "chocolate-negro-70", "chocolate-con-leche", "galletas-de-chocolate-cookies"],
  Cacahuete: ["cacahuetes", "mezcla-de-frutos-secos", "barrita-de-cereales", "barrita-proteica"],
  Marisco: [...SHELLFISH, "surimi-palitos-de-cangrejo", "paella-de-marisco", "sushi-maki"],
  Pescado: ["paella-de-marisco", "ensaladilla-rusa", "empanadilla-de-atun", "sushi-maki"],
  Soja: ["bebida-de-soja", "edamame", "soja-texturizada", "tempeh", "sushi-maki", "proteina-vegetal", "barrita-proteica"],
  "Sésamo": ["hummus", "hamburguesa-completa"],
};
// La leche sin lactosa sí cuenta: quien tiene alergia a la leche no puede tomarla
const NO_MILK = ["bebida-de-soja", "bebida-de-avena", "bebida-de-almendras"];
const BY_CAT = {
  Leche: (i) => ["Lácteos", "Quesos"].includes(i.cat) && !NO_MILK.includes(i.id),
  Huevo: (i) => i.cat === "Huevos",
  "Frutos secos": (i) => i.cat === "Frutos secos y semillas" && !/^(semillas|cacahuetes|crema-de-cacahuete|coco)/.test(i.id),
  Pescado: (i) => i.cat === "Pescados y mariscos" && !SHELLFISH.includes(i.id),
};
// Letras de los avisos (ver flagsOf)
const FLAGS = { Gluten: "G", Leche: "LQ", Huevo: "H", "Frutos secos": "N", Cacahuete: "C", Marisco: "M", Pescado: "P", Soja: "S", "Sésamo": "A" };
// Alérgenos de un alimento básico: { id, cat }
export function allergensInFood(i) {
  const flags = flagsOf(i.id)?.toUpperCase();
  return Object.keys(ALLERGENS).filter((a) => (flags !== undefined ? [...FLAGS[a]].some((x) => flags.includes(x))
    : ALLERGENS[a].includes(i.id) || MORE[a]?.includes(i.id) || BY_CAT[a]?.(i)));
}
const allergensOf = (ings) => {
  const found = new Set(ings.flatMap(allergensInFood));
  return Object.keys(ALLERGENS).filter((a) => found.has(a));
};

// ---------- El plato con la misma forma que una receta de la app ----------
const KEYS = ["kcal", "p", "c", "f", "fi"];
const div = (o, n) => Object.fromEntries(KEYS.map((k) => [k, n ? o[k] / n : 0]));

export function dishTotals(items) {
  const total = { kcal: 0, p: 0, c: 0, f: 0, fi: 0 };
  let weight = 0;
  for (const it of items) {
    if (it.text || !(it.qty > 0)) continue;
    const v = valuesOf(it);
    KEYS.forEach((k) => { total[k] += v[k]; });
    weight += gramsOf(it);
  }
  return { total, weight };
}

export function dishRecipe(d) {
  const { total, weight } = dishTotals(d.items);
  const ings = d.items.map((it) => ({
    id: it.foodId, name: it.name.replace(/\s*\(.*?\)/g, ""), cat: getFood(it.foodId)?.cat,
    ...(it.text ? { text: it.text } : { grams: gramsOf(it), item: it }),
  }));
  return {
    id: d.id, from: d.from, name: d.name, icon: d.icon, meals: d.meals, serves: d.serves, min: d.min || null,
    need: [], steps: d.steps || [], ings, without: [], mine: true,
    per: div(total, d.serves), per100: div(total, weight / 100), grams: weight / d.serves,
    allergens: allergensOf(ings),
    // De los productos de súper y los alimentos propios no sabemos los alérgenos
    unchecked: ings.some((i) => /^[pc]-/.test(i.id)),
    _n: norm([d.name, ...ings.map((i) => i.name)].join(" ")),
  };
}
