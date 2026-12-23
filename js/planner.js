// "Prepárame la compra": propone platos para varios días.
// Guardado en "plan": { start: "YYYY-MM-DD", days, slots: [id], picks: [{ day, slot, rid, qty }] }
import { storage } from "./storage.js";
import { visibleRecipes, getRecipe, suggestServings, servingsFor, myAllergensIn, proposable } from "./recipes.js";
import { availability, history, daily, SLOT_MEAL, AFTER_GENTLE } from "./recommend.js";
import { GENTLE } from "./recipes-data.js";
import { includesIn } from "./tastes.js";
import { getProfile, getTargets } from "./profile.js";
import { getDay, slotsFor, slotForNow, todayKey, shiftDay, SLOT_ORDER } from "./diary.js";
import { buyKeys } from "./shopping.js";
import { intolerancesIn } from "./intolerances.js";
import { getFreeDays, isFree } from "./freedays.js";

// ---------- Guardar ----------
export const savePlan = (p) => (p ? storage.set("plan", p) : storage.remove("plan"));
export const lastDay = (p) => shiftDay(p.start, p.days - 1);

// El plan en marcha. Cuando pasa su último día deja de mostrarse.
export function getPlan() {
  const p = storage.get("plan");
  if (!p || lastDay(p) < todayKey()) return null;
  // Un plato propio puede haberse borrado después, haber cambiado las alergias del perfil o ser ya un día libre
  const free = getFreeDays();
  return { ...p, picks: p.picks.filter((x) => { if (free.includes(x.day)) return false; const r = getRecipe(x.rid); return r && (r.mine || !myAllergensIn(r).length); }) };
}

export const isLogged = (x) => getDay(x.day).entries.some((e) => e.slot === x.slot && e.foodId === "r-" + x.rid);

// Lo que aún está por cocinar: es lo que cuenta para la compra
export const pendingPicks = (picks) => picks.filter((x) => x.day >= todayKey() && !isLogged(x));

// Raciones totales de cada receta. Las de la app para varias personas se compran enteras
export function dishesOf(picks) {
  const n = new Map();
  for (const x of picks) n.set(x.rid, (n.get(x.rid) || 0) + x.qty);
  return [...n].map(([rid, servings]) => ({ r: getRecipe(rid), servings })).filter((d) => d.r)
    .map((d) => (d.r.mine ? d : { ...d, servings: d.r.serves > 1 ? Math.max(d.servings, d.r.serves) : d.servings }));
}

// ---------- Huecos ----------
export const mySlots = () => slotsFor(getProfile()?.meals);

// Hoy solo cuentan las comidas que quedan por hacer. En los días libres no se prepara nada
function openSlots(day, slots) {
  if (isFree(day)) return [];
  const own = SLOT_ORDER.filter((id) => slots.includes(id));
  if (day !== todayKey()) return own;
  const used = new Set(getDay(day).entries.map((e) => e.slot));
  const now = SLOT_ORDER.indexOf(slotForNow(getProfile()?.meals));
  return own.filter((id) => SLOT_ORDER.indexOf(id) >= now && !used.has(id));
}
export const canStartToday = (slots) => openSlots(todayKey(), slots).length > 0;

// ---------- Proponer ----------
// Platos propios con algo de sus alergias, o cualquiera con algo que le sienta mal
const notForMe = (r) => myAllergensIn(r).length > 0 || intolerancesIn(r).length > 0;
// Lo que no cambia mientras se arma el plan se calcula una sola vez
function context(avoid = new Set()) {
  const all = visibleRecipes();
  const replaced = new Set(all.filter((r) => r.mine && r.from).map((r) => r.from));
  const targets = getTargets();
  return {
    avoid, targets, budgets: {},
    past: history(),
    need: targets ? targets.protein / targets.kcal : 0,
    recipes: all.filter((r) => !replaced.has(r.id)).map((r) => ({
      r, keys: buyKeys(r), soon: availability(r).soon, inc: includesIn(r).length > 0,
      gentle: r.mine || r.gentle || GENTLE.includes(r.id),
      main: r.ings.filter((i) => ["Carnes y aves", "Pescados y mariscos"].includes(i.cat)).map((i) => i.id),
      unsafe: notForMe(r), // no se proponen, pero se pueden elegir
    })),
  };
}

const dayGap = (a, b) => Math.abs(Math.round((new Date(a) - new Date(b)) / 86400000));

// Todos los platos posibles para un hueco, del que mejor encaja al que peor
function rank(ctx, picks, day, slot, days) {
  const meal = SLOT_MEAL[slot];
  const others = picks.filter((x) => !(x.day === day && x.slot === slot));
  const byId = new Map(ctx.recipes.map((x) => [x.r.id, x]));
  const chosen = others.map((x) => ({ ...x, info: byId.get(x.rid) })).filter((x) => x.info);
  const buying = new Set(chosen.flatMap((x) => x.info.keys));
  const usedSoon = new Set(chosen.flatMap((x) => x.info.soon.map((s) => s.id)));
  const incCount = chosen.filter((x) => x.info.inc).length;

  return ctx.recipes.filter((x) => x.r.meals.includes(meal)).map((x) => {
    const { r } = x;
    const key = `${day} ${slot}`;
    ctx.budgets[key] ??= ctx.targets ? suggestServings(r, slot, day)?.budget ?? null : null;
    const budget = ctx.budgets[key];
    const qty = budget == null ? 1 : servingsFor(r, budget);

    let score = daily(r.id, day + slot) * 14;
    if (ctx.avoid.has(r.id)) score -= 45; // ya se lo hemos propuesto y ha pedido otros
    // Comprar menos: lo que ya se compra para otro plato del plan no cuenta
    score -= 5 * Math.min(6, x.keys.filter((k) => !buying.has(k)).length);
    // Lo que caduca, en los primeros días
    const soon = x.soon.filter((s) => !usedSoon.has(s.id) && dayGap(day, todayKey()) <= Math.max(0, s.d));
    if (soon.length) score += 26;
    if (budget > 0) score -= Math.min(1, Math.abs(r.per.kcal * qty - budget) / budget) * 30 + Math.abs(qty - 1) * 6;
    if (ctx.need) score += Math.max(-10, Math.min(12, (r.per.p / r.per.kcal / ctx.need - 1) * 14));

    // Variedad
    for (const o of chosen) {
      const gap = dayGap(day, o.day);
      if (o.rid === r.id) score -= gap <= 1 ? 80 : meal === "desayuno" || meal === "snack" ? 22 : 50;
      else if (gap === 0 && o.info.r.icon === r.icon) score -= 12;
      if (o.rid !== r.id && gap <= 1 && x.main.some((m) => o.info.main.includes(m))) score -= 10;
    }
    const ago = ctx.past.last[r.id];
    if (ago != null) score -= ago <= 2 ? 25 : ago <= 5 ? 10 : 0;

    // Lo que le cuesta: poco a poco (una vez cada dos días) y empezando por donde se nota menos
    if (x.inc) score += incCount < Math.ceil(days / 2) && (x.gentle || ctx.past.included >= AFTER_GENTLE) ? 6 : -60;
    if (x.unsafe) score -= 1000;
    return { rid: r.id, qty, score, unsafe: x.unsafe, skip: x.unsafe || !proposable(r) };
  }).sort((a, b) => b.score - a.score);
}

// avoid: platos ya propuestos, para "Proponme otros platos"
export function makePlan({ start, days, slots, avoid }) {
  const ctx = context(avoid);
  const picks = [];
  for (let i = 0; i < days; i++) {
    const day = shiftDay(start, i);
    for (const slot of openSlots(day, slots)) {
      const best = rank(ctx, picks, day, slot, days).find((x) => !x.skip);
      if (best) picks.push({ day, slot, rid: best.rid, qty: best.qty });
    }
  }
  return { start, days, slots, picks };
}

// Comidas elegidas para las que no hay ningún plato que le encaje (dietas, alergias o intolerancias muy restrictivas)
export function emptySlots(slots) {
  const all = visibleRecipes().filter((r) => !notForMe(r) && proposable(r));
  return slots.filter((id) => !all.some((r) => r.meals.includes(SLOT_MEAL[id])));
}

// Para cambiar un plato: el resto de opciones para ese hueco
export function alternatives(plan, pick) {
  return rank(context(), plan.picks, pick.day, pick.slot, plan.days)
    .filter((x) => x.rid !== pick.rid)
    .map((x) => ({ rid: x.rid, qty: x.qty }));
}
