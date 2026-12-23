// Recomendaciones: qué tiene en casa para cada receta y las 3 de "Para ti hoy".
import { visibleRecipes, suggestServings, getRecipe } from "./recipes.js";
import { GENTLE } from "./recipes-data.js";
import { includesIn } from "./tastes.js";
import { getKitchen, ingredient, daysLeft, expText, SOON_DAYS } from "./kitchen.js";
import { getPlan } from "./planner.js";
import { intolerancesIn } from "./intolerances.js";
import { getProfile, getTargets } from "./profile.js";
import { getDay, totals, slotsFor, slotForNow, slotLabel, todayKey, shiftDay, SLOT_ORDER } from "./diary.js";
import { isFree } from "./freedays.js";

// ---------- Despensa ----------
// Si la receta pide uno y tienes otro del mismo grupo, vale igual (mismos pasos y tiempos).
const SAME = [
  ["leche-semidesnatada", "leche-entera", "leche-desnatada", "leche-sin-lactosa-semidesnatada", "leche-sin-lactosa-entera", "leche-sin-lactosa-desnatada"],
  ["yogur-natural", "yogur-natural-desnatado", "yogur-griego", "yogur-griego-ligero", "yogur-natural-sin-lactosa", "bifidus-natural"],
  ["pan-integral", "pan-blanco-barra", "pan-de-molde-integral", "pan-de-molde-blanco", "pan-de-centeno", "baguette", "chapata", "pan-de-pueblo", "pan-de-cereales", "pan-de-espelta", "pan-de-molde-con-semillas", "pan-de-molde-sin-corteza", "pan-sin-gluten", "pan-proteico"],
  ["pan-de-hamburguesa", "pan-de-hamburguesa-brioche"],
  ["tortilla-de-trigo-wrap", "tortilla-de-trigo-integral"],
  ["pasta-cruda", "pasta-integral-cruda", "pasta-cocida", "pasta-integral-cocida", "pasta-al-huevo-cruda", "pasta-sin-gluten-cruda", "pasta-de-espelta-cruda"],
  // Versiones ya cocinadas (pueden estar en un plato propio, pero no en la despensa)
  ["arroz-blanco-cocido", "arroz-blanco-crudo", "arroz-basmati-crudo", "arroz-jazmin-crudo", "arroz-vaporizado-crudo", "arroz-bomba-crudo"], ["arroz-integral-cocido", "arroz-integral-crudo"],
  ["cuscus-cocido", "cuscus-crudo"], ["quinoa-cocida", "quinoa-cruda"], ["patata-cocida", "patata", "patata-asada"], ["boniato-asado", "boniato"], ["huevo-frito", "huevo"],
  ["clara-de-huevo", "huevo"], ["yema-de-huevo", "huevo"], ["pechuga-de-pollo-a-la-plancha", "pechuga-de-pollo"],
  ["atun-en-lata-al-natural-escurrido", "atun-en-lata-en-aceite-escurrido", "bonito-en-aceite-escurrido", "ventresca-de-atun-en-aceite"],
  ["bonito-del-norte", "atun-fresco"], ["dorada", "lubina"], ["sepia", "calamares", "pota", "chipirones"],
  ["jamon-serrano", "jamon-iberico", "paleta-serrana", "paleta-iberica", "tacos-de-jamon-serrano"],
  ["chorizo", "chorizo-para-cocinar", "chorizo-iberico"], ["morcilla-de-cebolla", "morcilla-de-arroz"], ["panceta-curada", "panceta-de-cerdo", "tocino", "bacon"],
  ["lentejas-pardinas-secas", "lentejas-secas"], ["alubias-secas", "judiones"], ["guisantes", "guisantes-en-conserva"],
  ["queso-semicurado", "queso-tierno", "queso-manchego-semicurado", "gouda", "edam", "havarti", "queso-en-lonchas"],
  ["morcillo-de-ternera", "carne-de-ternera-para-guisar", "aguja-de-ternera", "espaldilla-de-ternera"], ["escalope-de-ternera", "ternera-magra-filete"],
  ["caldo-de-pescado-brik", "pastilla-de-caldo-de-pescado"], ["vino-blanco", "k-vino-blanco-para-cocinar"],
  ["aceitunas", "aceitunas-negras", "aceitunas-rellenas-de-anchoa", "aceitunas-alinadas"],
  ["queso-fresco-tipo-burgos", "queso-fresco-light", "queso-fresco-de-cabra"],
  ["queso-parmesano", "queso-rallado", "mozzarella-rallada", "grana-padano", "pecorino"],
  ["mozzarella", "mozzarella-de-bufala"],
  ["queso-crema-tipo-philadelphia", "queso-crema-light"],
  ["tomate-cherry", "tomate"],
  ["tomate-triturado", "tomate-entero-pelado-lata", "tomate-rallado"],
  ["tomate-frito", "tomate-frito-sin-azucar", "tomate-frito-casero"],
  ["pimiento-rojo", "pimiento-verde", "pimiento-amarillo", "tricolor-de-pimientos-congelado"],
  ["cebolla", "cebolla-morada", "cebolla-congelada-picada", "cebolleta", "chalota"],
  ["ajo", "ajo-picado-congelado"],
  ["espinacas", "espinacas-baby"],
  ["brocoli", "brocoli-congelado"], ["coliflor", "coliflor-congelada"],
  ["judias-verdes", "judias-verdes-congeladas", "judia-verde-plana"],
  ["champinones", "champinones-en-lata", "portobello", "setas-variadas"],
  ["garbanzos-cocidos", "garbanzos-de-bote-escurridos"], ["lentejas-cocidas", "lentejas-de-bote-escurridas"],
  ["alubias-blancas-cocidas", "alubias-rojas-cocidas", "alubias-negras-cocidas", "alubias-de-bote-escurridas"],
  ["lechuga", "mezcla-de-ensalada", "lechuga-romana", "lechuga-iceberg", "cogollos-de-lechuga"],
  ["rucula", "canonigos", "mezcla-de-ensalada"],
  ["emmental", "gruyere"], ["nata-agria", "yogur-griego"], ["mayonesa", "mayonesa-ligera"], ["cheddar", "queso-en-lonchas"],
  ["pan-de-pita", "pan-naan"], ["tortilla-de-maiz", "conchas-para-tacos"], ["lima", "zumo-de-lima"], ["limon", "zumo-de-limon"],
  ["leche-de-coco-ligera", "leche-de-coco-para-cocinar"], ["masa-quebrada", "masa-de-hojaldre"], ["setas-variadas", "shiitake"],
  ["fideos-chinos-al-huevo-crudos", "fideos-udon", "fideos-soba-crudos", "noodles-instantaneos"], ["patata", "patatas-baby"], ["vinagre", "vinagre-de-manzana", "vinagre-de-arroz"],
  ["cadera-de-ternera", "babilla-de-ternera", "tapa-de-ternera", "ternera-magra-filete", "lomo-bajo-de-ternera", "solomillo-de-ternera", "entrecot-de-ternera"],
  ["bacon", "taquitos-de-bacon"], ["corvina", "lubina", "dorada"], ["col-china", "col-repollo"], ["pina-en-su-jugo-escurrida", "pina", "pina-en-almibar-escurrida"],
  ["pechuga-de-pollo", "pechuga-de-pavo", "solomillos-de-pollo"],
  ["muslo-de-pollo-sin-piel", "contramuslo-de-pollo-sin-piel"],
  ["carne-picada-de-ternera", "carne-picada-de-ternera-5-grasa", "carne-picada-de-ternera-20-grasa", "carne-picada-mixta-cerdo-y-ternera"],
  ["merluza", "merluza-de-namibia", "pescadilla"], ["bacalao", "bacalao-desalado"],
  ["gambas-y-langostinos", "gambas-peladas-congeladas", "gambon"],
  ["nueces", "almendras", "avellanas", "anacardos", "mezcla-de-frutos-secos", "almendra-laminada", "nueces-pecanas", "nueces-de-macadamia"],
  ["aceite-de-oliva", "aceite-de-oliva-virgen-extra", "aceite-de-girasol", "aceite-de-semillas"],
  ["harina-de-trigo", "harina-de-reposteria", "harina-de-fuerza"],
  ["azucar", "azucar-moreno"], ["cacao-puro-en-polvo", "cacao-en-polvo-desgrasado"],
  ["salsa-de-soja", "salsa-de-soja-baja-en-sal"],
  ["k-mostaza", "mostaza-salsa", "mostaza-de-dijon", "mostaza-a-la-antigua"],
  ["k-caldo-de-pollo", "k-caldo-de-verduras", "caldo-de-pollo-brik", "caldo-de-verduras-brik", "caldo-de-carne-brik", "pastilla-de-caldo-de-pollo", "pastilla-de-caldo-de-verduras", "pastilla-de-caldo-de-carne"],
];

// Sal, aceite y especias no cuentan como "te falta". Estos sí, aunque estén en ese grupo.
const NOT_BASIC = new Set(["k-caldo-de-pollo", "k-caldo-de-verduras", "k-levadura-quimica", "k-mostaza"]);
const isBasic = (id) => id.startsWith("aceite-de-oliva") || id === "agua" || (id.startsWith("k-") && !NOT_BASIC.has(id));

export const hasPantry = () => Object.keys(getKitchen().pantry).length > 0;

const lower = (id) => {
  const name = (ingredient(id)?.name || id).replace(/\s*\(.*?\)/g, "");
  return id.startsWith("p-") ? name : name.toLowerCase(); // en los productos va la marca
};

// Estado de cada ingrediente de la receta:
// have (lo tienes) · same (tienes uno equivalente) · expired · basic (básico sin apuntar) · missing
export function availability(r) {
  const { pantry, own } = getKitchen();
  const usable = (id) => pantry[id] && !(daysLeft(pantry[id].exp) < 0);
  // Los productos de súper que ha apuntado y equivalen a un básico: { [básico]: producto }
  const products = {};
  for (const [id, x] of Object.entries(own)) if (x.as && usable(id)) products[x.as] ??= id;
  const fresh = (id) => (usable(id) ? id : products[id]);
  const items = {}, missing = [], basics = [], unsure = [], soon = [];
  for (const { id, name } of r.ings) {
    const group = SAME.find((g) => g.includes(id)) || [id];
    const via = fresh(id) || group.map(fresh).find(Boolean);
    if (via) {
      items[id] = { state: via === id ? "have" : "same", via, viaName: lower(via) };
      const d = daysLeft(pantry[via].exp);
      if (d != null && d <= SOON_DAYS && !soon.some((s) => s.id === via)) soon.push({ id: via, name: lower(via), d, exp: pantry[via].exp });
    } else if (id.startsWith("p-") && !pantry[id]) {
      // Puede tenerlo aunque no lo haya apuntado en su cocina: se le pide que lo compruebe
      items[id] = { state: "basic" };
      unsure.push(name.toLowerCase());
    } else if (isBasic(id)) {
      items[id] = { state: "basic" };
      if (id !== "agua") basics.push(name.toLowerCase());
    } else {
      items[id] = { state: pantry[id] ? "expired" : "missing" };
      missing.push(name.toLowerCase());
    }
  }
  soon.sort((a, b) => a.d - b.d);
  return { items, missing, basics: [...unsure, ...basics], unsure, soon, tier: !missing.length && !unsure.length ? 0 : missing.length <= 2 ? 1 : 2 };
}

export const joinWords = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);

export function missingText(a) {
  const n = a.missing.length;
  if (!n) return a.unsure.length === 1 ? `Comprueba que tienes: ${a.unsure[0]}` : a.unsure.length ? "Comprueba los productos de súper" : "Lo tienes todo";
  return n <= 2 ? `Te ${n > 1 ? "faltan" : "falta"}: ${joinWords(a.missing)}` : `Te faltan ${n} ingredientes`;
}

// ---------- Para ti hoy ----------
export const SLOT_MEAL = { desayuno: "desayuno", mediamanana: "snack", comida: "comida", merienda: "snack", cena: "cena", recena: "snack" };
const SLOT_TEXT = { desayuno: "el desayuno", comida: "la comida", merienda: "la merienda", cena: "la cena" };

// La próxima comida sin apuntar. Si ya están todas, el desayuno de mañana.
function nextMeal() {
  const meals = getProfile()?.meals, today = todayKey();
  const { entries } = getDay(today);
  const used = new Set(entries.map((e) => e.slot));
  const now = SLOT_ORDER.indexOf(slotForNow(meals));
  const next = slotsFor(meals).map((s) => s.id).find((id) => SLOT_ORDER.indexOf(id) >= now && !used.has(id));
  return next ? { slot: next, day: today } : { slot: "desayuno", day: shiftDay(today, 1) };
}

// Recetas apuntadas hace poco: { id: días } y cuántas veces llevaban algo "para ir incluyendo"
export function history() {
  const last = {}; let included = 0;
  for (let i = 0; i < 30; i++) {
    for (const e of getDay(shiftDay(todayKey(), -i)).entries) {
      if (!String(e.foodId).startsWith("r-")) continue;
      const id = e.foodId.slice(2);
      last[id] ??= i;
      const r = getRecipe(id);
      if (r && includesIn(r).length) included++;
    }
  }
  return { last, included };
}

// Pequeña variación de un día a otro, estable durante el día
export function daily(id, day) {
  let h = 7;
  for (const ch of id + day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000;
}

const COUNT = 3;
export const AFTER_GENTLE = 3; // tras 3 veces, ya propone también platos donde se nota más

export function forToday() {
  const { slot, day } = nextMeal();
  const isToday = day === todayKey();
  const targets = getTargets();
  const eaten = totals(getDay(day).entries);
  const { last, included } = history();
  const pantryOn = hasPantry();

  const all = visibleRecipes();
  // Si hizo su versión de una receta, se propone la suya y no la original
  const replaced = new Set(all.filter((r) => r.mine && r.from).map((r) => r.from));
  // Lo que le sienta mal puede verlo y elegirlo, pero no se lo proponemos
  const scored = all.filter((r) => r.meals.includes(SLOT_MEAL[slot]) && !replaced.has(r.id) && !r.treat && !intolerancesIn(r).length).map((r) => {
    const a = availability(r);
    const inc = includesIn(r);
    let score = daily(r.id, day) * 8;
    if (!r.mine) score -= r.serves > 1 ? 12 : 0; // para hoy, mejor lo que se hace para uno
    if (!r.mine && r.min > 60) score -= 10;
    if (pantryOn) score += a.tier === 0 ? 25 : -9 * Math.min(6, a.missing.length);
    if (a.soon.length) score += 24 + 4 * (a.soon.length - 1);

    // Calorías: que una ración razonable encaje en lo que toca en esta comida
    let protein = false;
    const s = targets && suggestServings(r, slot, day);
    if (s) {
      score -= s.budget > 0
        ? Math.min(1, Math.abs(r.per.kcal * s.qty - s.budget) / s.budget) * 20 + Math.abs(s.qty - 1) * 6
        : r.per.kcal / 40; // objetivo cumplido: primero lo más ligero
      // Proteína: comparada con la que hace falta por caloría en lo que queda de día
      const need = Math.max(0, targets.protein - eaten.p) / Math.max(1, targets.kcal - eaten.kcal);
      const has = r.per.p / r.per.kcal;
      if (s.left > 0 && need > 0) {
        score += Math.max(-10, Math.min(12, (has / need - 1) * 14));
        protein = has >= need * 1.2 && r.per.p >= (SLOT_MEAL[slot] === "snack" ? 12 : 20);
      }
    }
    if (r.id in last) score -= last[r.id] <= 1 ? 40 : last[r.id] <= 4 ? 15 : 0;
    return { r, a, inc, protein, score, light: !!s && s.left <= 0 };
  }).sort((x, y) => y.score - x.score);

  // Como mucho una con algo que le cuesta, y empezando por donde se nota poco
  const plain = scored.filter((x) => !x.inc.length);
  const extra = scored.find((x) => x.inc.length && (included >= AFTER_GENTLE || x.r.mine || x.r.gentle || GENTLE.includes(x.r.id)));
  const picks = [];
  const room = extra ? COUNT - 1 : COUNT;
  while (picks.length < room && plain.length) {
    // Que no salgan tres platos del mismo tipo ni con lo mismo a punto de caducar
    const val = (x) => x.score - 14 * picks.filter((p) => p.r.icon === x.r.icon).length
      - (x.a.soon.length && picks.some((p) => p.a.soon.some((s) => s.id === x.a.soon[0].id)) ? 24 : 0);
    const best = plain.reduce((b, x) => (val(x) > val(b) ? x : b));
    picks.push(best);
    plain.splice(plain.indexOf(best), 1);
  }
  if (extra) picks.push(extra);
  // El motivo de la proteína, solo en una: en las tres no ayudaría a elegir
  let said = false;
  for (const x of picks) {
    if (!x.protein || x.a.soon.length || x.inc.length) continue;
    x.protein = !said;
    said = true;
  }

  return {
    title: isToday ? "Para ti hoy" : "Para ti mañana",
    sub: `Para ${SLOT_TEXT[slot] || slotLabel(slot).toLowerCase()}`,
    picks: withPlan(picks.map((x) => ({ r: x.r, a: x.a, reason: isFree(day) && !x.a.soon.length && !x.inc.length && !(pantryOn && x.a.tier < 2) ? "Una idea para tu día libre" : reasonFor(x, pantryOn) })), day, slot),
  };
}

// Si esa comida está en su plan, ese plato va primero
function withPlan(picks, day, slot) {
  const planned = getPlan()?.picks.find((x) => x.day === day && x.slot === slot);
  if (!planned) return picks;
  const r = getRecipe(planned.rid);
  return [{ r, a: availability(r), reason: "Está en tu plan" }, ...picks.filter((p) => p.r.id !== r.id)].slice(0, COUNT);
}

// Un solo motivo por receta: el que más ayuda a decidir
function reasonFor({ a, inc, protein, light }, pantryOn) {
  if (a.soon.length) {
    const s = a.soon[0];
    const when = expText(s.exp).toLowerCase();
    return `Aprovecha: ${s.name}, ${/s$/.test(s.name.split(" ")[0]) ? when.replace("caduca", "caducan") : when}`;
  }
  if (inc.length) return `Para ir incluyendo: ${inc[0].name}`;
  if (protein) return "Te ayuda a llegar a la proteína";
  if (pantryOn && a.tier < 2) return missingText(a);
  return light ? "Una opción ligera" : "Encaja con tus calorías";
}
