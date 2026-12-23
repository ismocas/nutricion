// Lista de la compra.
// Lo que queda poco o se acabó sale directamente de "kitchen" (no se copia aquí).
// Guardado en "shopping": {
//   items: { [key]: { name, group, uses: [{ rid, name, n, plan?, g, unit, per } | { rid, name, n, plan?, text }], manual?, at } },
//          lo añadido a mano (manual), desde una receta o por el plan (plan)
//   notes: { [key]: "2 paquetes" }, done: { [key]: fecha en que se tachó }, skip: { [key]: aviso de "queda poco" descartado },
// }
// key: id del ingrediente ("cebolla"), del producto ("p-…") o "x-papel-de-cocina" si es texto libre.
import { storage } from "./storage.js";
import { norm, getFood } from "./foods.js";
import { GROUPS, getKitchen, setKitchen, ingredient, searchCatalog, groupLike } from "./kitchen.js";
import { availability } from "./recommend.js";
import { cleanName, useFor, buyAmount } from "./recipes.js";

// Las secciones del súper: las de la cocina y dos más
export const sections = () => [
  ...GROUPS.filter((g) => g.id !== "mios"),
  { id: "hogar", label: "Limpieza y hogar" },
  { id: "varios", label: "Varios" },
];

const blank = () => ({ items: {}, notes: {}, done: {}, skip: {} });
const load = () => ({ ...blank(), ...storage.get("shopping", {}) });
const save = (s) => storage.set("shopping", s);

// Foto de lista y cocina, para poder deshacer cualquier cambio
function snapshot() {
  const s = load(), k = getKitchen();
  return () => { save(s); setKitchen(k); };
}

// ---------- Leer ----------
function sectionOf(key, fallback) {
  return [ingredient(key)?.group, fallback].find((g) => g && g !== "mios") || "varios";
}

export function getList() {
  const s = load();
  const { pantry, out } = getKitchen();
  const rows = new Map();
  const put = (key, extra) => rows.set(key, { key, uses: [], at: 0, ...rows.get(key), ...extra });

  for (const [key, it] of Object.entries(s.items)) {
    if (pantry[key]?.at > it.at) continue; // ya lo ha apuntado en su cocina después
    put(key, { name: it.name, section: sectionOf(key, it.group), uses: it.uses || [], at: it.at });
  }
  const auto = (key, why, at) => {
    if (!ingredient(key)) return;
    put(key, { name: cleanName(key), section: sectionOf(key), why, at: Math.max(at, rows.get(key)?.at || 0) });
  };
  for (const [key, at] of Object.entries(out)) if (!pantry[key]) auto(key, "Se acabó", at);
  for (const [key, p] of Object.entries(pantry)) {
    if (p.status !== "low") continue;
    if (key in s.skip && s.skip[key] === (p.lowAt || 0) && !rows.has(key)) continue;
    auto(key, "Queda poco", p.lowAt || 0);
  }

  return [...rows.values()].map((r) => ({
    ...r,
    amount: buyAmount(r.name, r.uses),
    note: s.notes[r.key] || "",
    // Si se vuelve a pedir después de tacharlo, aparece otra vez sin tachar
    done: s.done[r.key] >= r.at,
  })).sort((a, b) => a.name.localeCompare(b.name, "es"));
}

// ---------- Añadir ----------
const HOME = /\b(papel|servilletas?|bolsas?|bayetas?|estropajos?|fregona|escoba|guantes|lejia|detergente|suavizante|lavavajillas|friegasuelos|limpia\w*|amoniaco|ambientador|insecticida|velas?|pilas|bombillas?|aluminio|film|champu|gel|jabon|desodorante|colonia|crema de manos|pasta de dientes|dentifrico|cepillos? de dientes|enjuague|hilo dental|compresas|tampones|panales|toallitas|panuelos|cuchillas|maquinillas|algodon|bastoncillos|tiritas|pienso|arena)\b/;

// Sección de un texto libre: por palabras del hogar o por parecerse a un ingrediente ("leche")
function guessSection(text) {
  return HOME.test(norm(text)) ? "hogar" : groupLike(text) || "varios";
}

export const exactIngredient = (text) => {
  const t = norm(text).trim();
  return searchCatalog(t).find((x) => norm(x.name) === t || norm(cleanName(x.id)) === t);
};

export function addIngredient(id) {
  const s = load();
  s.items[id] = { uses: [], ...s.items[id], name: cleanName(id), group: ingredient(id)?.group, manual: true, at: Date.now() };
  save(s);
}

export function addText(text) {
  const clean = text.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!clean) return;
  const same = exactIngredient(clean);
  if (same) return addIngredient(same.id);
  const s = load();
  const key = "x-" + norm(clean).replace(/[^a-z0-9]+/g, "-");
  s.items[key] = { uses: [], ...s.items[key], name: clean.charAt(0).toUpperCase() + clean.slice(1), group: guessSection(clean), manual: true, at: Date.now() };
  save(s);
}

// Un plato propio puede llevar algo ya cocinado: lo que se compra es el ingrediente en crudo
const RAW = {
  "arroz-blanco-cocido": "arroz-blanco-crudo", "arroz-integral-cocido": "arroz-integral-crudo",
  "pasta-cocida": "pasta-cruda", "pasta-integral-cocida": "pasta-integral-cruda",
  "cuscus-cocido": "cuscus-crudo", "quinoa-cocida": "quinoa-cruda", "patata-cocida": "patata",
  "clara-de-huevo": "huevo", "yema-de-huevo": "huevo", "pechuga-de-pollo-a-la-plancha": "pechuga-de-pollo",
  "huevo-frito": "huevo", "patata-asada": "patata", "boniato-asado": "boniato",
  // Con otro nombre en la cocina
  "caldo-de-pollo-brik": "k-caldo-de-pollo", "caldo-de-verduras-brik": "k-caldo-de-verduras", "mostaza-salsa": "k-mostaza",
};

// Lo que hay que comprar para una receta. Sal, aceite y especias no cuentan.
// Los productos de súper sí, salvo que los tenga apuntados en su cocina.
export function toBuy(r) {
  const { items } = availability(r);
  return r.ings.filter((it) => ["missing", "expired"].includes(items[it.id].state) || (it.id.startsWith("p-") && items[it.id].state === "basic"));
}

export const buyKeys = (r) => [...new Set(toBuy(r).map((it) => RAW[it.id] || it.id))];

export function addRecipe(r, servings) {
  const undo = snapshot();
  const s = load();
  const count = putRecipe(s, r, servings);
  save(s);
  return { count, undo };
}

// Los platos del plan. Al cambiarlo se quita lo que pedía antes, sin tocar lo demás.
// dishes: [{ r, servings }]. Devuelve cómo deshacerlo.
export function applyPlan(dishes) {
  const undo = snapshot();
  const s = load(), old = structuredClone(s.items);
  const { pantry } = getKitchen();
  for (const [key, it] of Object.entries(s.items)) {
    if (!it.uses?.some((u) => u.plan)) continue;
    it.uses = it.uses.filter((u) => !u.plan);
    if (!it.uses.length && !it.manual) delete s.items[key];
  }
  for (const d of dishes) putRecipe(s, d.r, d.servings, true);
  // Si hace falta lo mismo que antes, sigue tachado lo que ya estaba tachado
  for (const [key, it] of Object.entries(s.items)) {
    const was = old[key];
    if (was && !(pantry[key]?.at > was.at) && buyAmount(it.name, it.uses) === buyAmount(was.name, was.uses)) it.at = was.at;
  }
  save(s);
  return undo;
}

// Un día más cerca: entra lo de los platos nuevos (fresh) y sale lo de los que ya han pasado.
// Lo demás no se toca, para que no vuelva lo que haya quitado a mano.
export function rollList(dishes, fresh) {
  const s = load(), still = new Set(dishes.map((d) => d.r.id));
  for (const [key, it] of Object.entries(s.items)) {
    if (!it.uses?.some((u) => u.plan && !still.has(u.rid))) continue;
    it.uses = it.uses.filter((u) => !u.plan || still.has(u.rid));
    if (!it.uses.length && !it.manual) delete s.items[key];
  }
  for (const d of dishes) if (fresh.has(d.r.id)) putRecipe(s, d.r, d.servings, true);
  save(s);
}

function putRecipe(s, r, servings, plan = false) {
  const at = Date.now();
  const mine = {};
  for (const it of toBuy(r)) {
    const key = RAW[it.id] || it.id;
    // En crudo pesa distinto: se dice para qué es, sin cantidad
    const use = key === it.id ? useFor(r, it, servings) : {};
    const prev = mine[key]?.use;
    mine[key] = { it, use: !prev ? use : prev.g && use.g ? { ...prev, g: prev.g + use.g, per: prev.per?.label === use.per?.label ? prev.per : null } : {} };
  }
  for (const [key, { it, use }] of Object.entries(mine)) {
    const old = s.items[key];
    const inPlan = plan || !!old?.uses?.some((u) => u.rid === r.id && u.plan);
    s.items[key] = {
      name: ingredient(key) ? cleanName(key) : it.name,
      group: ingredient(key)?.group || GROUPS.find((g) => g.cats.includes(getFood(key)?.cat))?.id || groupLike(it.name) || "varios",
      uses: [...(old?.uses || []).filter((u) => u.rid !== r.id), { rid: r.id, name: r.name, n: servings, ...(inPlan && { plan: true }), ...use }],
      ...(old?.manual && { manual: true }),
      at,
    };
  }
  return Object.keys(mine).length;
}

// Para cuántas raciones está ya esta receta en la lista (0 si falta algo por añadir) y si es por el plan
export function inListFor(r) {
  const list = new Map(getList().map((x) => [x.key, x]));
  const uses = buyKeys(r).map((k) => list.get(k)?.uses.find((u) => u.rid === r.id));
  const all = uses.length > 0 && uses.every((u) => u && u.n === uses[0].n);
  return { n: all ? uses[0].n : 0, plan: all && uses.every((u) => u.plan) };
}

// ---------- Tachar, notas, quitar ----------
export function toggleDone(key, on) {
  const s = load();
  if (on) s.done[key] = Date.now(); else delete s.done[key];
  save(s);
}

export function setNote(key, note) {
  const s = load();
  const t = note.trim().slice(0, 60);
  if (t) s.notes[key] = t; else delete s.notes[key];
  save(s);
}

// Quita de la lista sin tocar lo que tiene en su cocina. Devuelve cómo deshacerlo.
export function removeKeys(keys) {
  const undo = snapshot();
  const s = load(), k = getKitchen();
  for (const key of keys) {
    delete s.items[key]; delete s.done[key]; delete s.notes[key];
    delete k.out[key];
    if (k.pantry[key]?.status === "low") s.skip[key] = k.pantry[key].lowAt || 0;
  }
  save(s); setKitchen(k);
  return undo;
}

// "He terminado de comprar": lo tachado sale de la lista y, si es un ingrediente, entra en la cocina
export function finishShopping() {
  const undo = snapshot();
  const s = load(), k = getKitchen(), at = Date.now();
  let stored = 0;
  const bought = getList().filter((x) => x.done);
  for (const { key, name, section } of bought) {
    delete s.items[key]; delete s.done[key]; delete s.notes[key]; delete s.skip[key];
    if (!ingredient(key)) {
      if (!/^[np]-/.test(key)) continue;
      // Producto de súper: se guarda su nombre para poder enseñarlo en la despensa
      k.own[key] = { name, group: GROUPS.some((g) => g.id === section) ? section : "mios" };
    }
    k.pantry[key] = { status: "have", at }; // recién comprado: la caducidad anterior ya no vale
    delete k.out[key];
    stored++;
  }
  save(s); setKitchen(k);
  return { bought: bought.length, stored, undo };
}

// Lo que se apuntó solo con el nombre ya tiene calorías: pasa a ser ese alimento, en la cocina y en la lista
export function replaceItem(from, to) {
  if (from === to) return;
  const s = load(), k = getKitchen();
  let changed = false;
  for (const box of [s.items, s.done, s.notes, s.skip, k.pantry, k.out]) {
    if (!(from in box)) continue;
    box[to] ??= box[from];
    delete box[from];
    changed = true;
  }
  if (changed) { save(s); setKitchen(k); }
}

// ---------- Compartir ----------
export function shareText() {
  const list = getList().filter((x) => !x.done);
  const blocks = sections().map((sec) => {
    const rows = list.filter((x) => x.section === sec.id);
    if (!rows.length) return "";
    return `${sec.label.toUpperCase()}\n` + rows.map((x) => {
      const more = x.note || x.amount;
      return `- ${x.name}${more ? ` (${more})` : ""}`;
    }).join("\n");
  }).filter(Boolean);
  return `Lista de la compra\n\n${blocks.join("\n\n")}`;
}
