// El plan de comidas: lo comparten el calendario, "Tu menú de hoy" y "Prepárame la compra".
// Guardado en "plan": { start: "YYYY-MM-DD", days, slots: [id], picks: [{ day, slot, rid, qty }], listed }
// listed: último día cuyos platos ya han pasado a la lista de la compra
import { storage } from "./storage.js";
import { visibleRecipes, getRecipe, myAllergensIn, proposable, SLOT_WEIGHT } from "./recipes.js";
import { availability, hasPantry, history, daily, SLOT_MEAL, AFTER_GENTLE } from "./recommend.js";
import { GENTLE } from "./recipes-data.js";
import { includesIn } from "./tastes.js";
import { getProfile, getTargets } from "./profile.js";
import { getDay, totals, slotsFor, slotForNow, todayKey, shiftDay, SLOT_ORDER } from "./diary.js";
import { buyKeys, rollList } from "./shopping.js";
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

export const isLogged = (x) => x.day <= todayKey() && getDay(x.day).entries.some((e) => e.slot === x.slot && e.foodId === "r-" + x.rid);

// Lo que aún está por cocinar: es lo que cuenta para la compra
export const pendingPicks = (picks) => picks.filter((x) => x.day >= todayKey() && !isLogged(x));

// Los de hoy que faltan por comer, en el orden del día
const inOrder = (picks) => [...picks].sort((a, b) => a.day.localeCompare(b.day) || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
export const todayPicks = (plan = getPlan()) => inOrder((plan?.picks || []).filter((x) => x.day === todayKey() && !isLogged(x)));

// Se puede planificar hasta un mes
export const lastPlannable = () => shiftDay(todayKey(), 30);

// ---------- Lo que va a la lista de la compra ----------
// Solo los próximos 7 días: comprar para un mes de golpe haría que se estropeara. El resto entra según se acerca
const nearDay = () => shiftDay(todayKey(), 7);
export const listedUntil = (plan) => [nearDay(), plan ? plan.listed || lastDay(plan) : ""].sort().pop();
export const buyPicks = (plan) => { const end = listedUntil(plan); return pendingPicks(plan?.picks || []).filter((x) => x.day <= end); };
// Al cambiar de día, pasa a la lista lo de los días que ya están cerca
export function rollPlan() {
  const plan = getPlan(), end = nearDay();
  if (!plan?.listed || plan.listed >= end) return;
  const near = pendingPicks(plan.picks).filter((x) => x.day <= end);
  rollList(dishesOf(near), new Set(near.filter((x) => x.day > plan.listed).map((x) => x.rid)));
  storage.set("plan", { ...storage.get("plan"), listed: end });
}

// El plan, si tiene platos para los próximos días. Con solo el menú de hoy, la compra aún está por preparar
export function shopPlan() {
  const p = getPlan();
  return p && buyPicks(p).some((x) => x.day > todayKey()) ? p : null;
}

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
// Comidas sin plato de esos días: [{ day, slots }]
export function gaps(plan, days, slots = mySlots().map((s) => s.id)) {
  const has = new Set(pendingPicks(plan?.picks || []).map((x) => x.day + x.slot));
  return days.map((day) => ({ day, slots: openSlots(day, slots).filter((id) => !has.has(day + id)) })).filter((h) => h.slots.length);
}
export const openToday = (plan = getPlan()) => gaps(plan, [todayKey()])[0]?.slots || [];
// Los platos previstos que aún se pueden volver a proponer, en el mismo formato
export function redoable(plan, days) {
  return days.map((day) => {
    const own = pendingPicks(plan?.picks || []).filter((x) => x.day === day).map((x) => x.slot);
    return { day, slots: openSlots(day, own) };
  }).filter((h) => h.slots.length);
}

// ---------- Proponer ----------
// Platos propios con algo de sus alergias, o cualquiera con algo que le sienta mal
const notForMe = (r) => myAllergensIn(r).length > 0 || intolerancesIn(r).length > 0;
// Lo que no cambia mientras se arma el plan se calcula una sola vez
function context(avoid = new Set()) {
  const all = visibleRecipes();
  const replaced = new Set(all.filter((r) => r.mine && r.from).map((r) => r.from));
  const recipes = all.filter((r) => !replaced.has(r.id)).map((r) => ({
    r, keys: buyKeys(r), soon: availability(r).soon, inc: includesIn(r).length > 0,
    gentle: r.mine || r.gentle || GENTLE.includes(r.id),
    main: r.ings.filter((i) => ["Carnes y aves", "Pescados y mariscos"].includes(i.cat)).map((i) => i.id),
    unsafe: notForMe(r), // no se proponen, pero se pueden elegir
  }));
  return { avoid, home: hasPantry(), targets: getTargets(), past: history(), recipes, byId: new Map(recipes.map((x) => [x.r.id, x])) };
}

const dayGap = (a, b) => Math.abs(Math.round((new Date(a) - new Date(b)) / 86400000));

// ---------- Macros del día ----------
export const MACROS = ["kcal", "p", "c", "f"];
const zero = () => ({ kcal: 0, p: 0, c: 0, f: 0 });
const add = (sum, v, k = 1) => { for (const m of MACROS) sum[m] += v[m] * k; return sum; };
const sumOf = (picks) => picks.reduce((a, x) => add(a, getRecipe(x.rid).per, x.qty), zero());
const weigh = (ids) => ids.reduce((a, id) => a + SLOT_WEIGHT[id], 0);

// Comidas de ese día que aún no están ni apuntadas ni pasadas
function pendingSlots(day) {
  const { entries } = getDay(day), used = new Set(entries.map((e) => e.slot));
  // Con el día empezado, lo pasado y vacío se da por saltado. Si no hay nada apuntado, no lo sabemos
  const from = entries.length && day === todayKey() ? SLOT_ORDER.indexOf(slotForNow(getProfile()?.meals)) : 0;
  return mySlots().map((s) => s.id).filter((id) => !used.has(id) && SLOT_ORDER.indexOf(id) >= from);
}

// Lo que deben sumar entre todas las comidas que se planifican ese día.
// Si no se planifican todas, solo su parte: el resto queda para las demás.
// fixed: platos de ese día ya decididos, que se cuentan como si se fueran a comer
function goalFor(day, slots, t = getTargets(), fixed = []) {
  if (!t || !slots.length) return null;
  const full = { kcal: t.kcal, p: t.protein, c: t.carbs, f: t.fat };
  const { entries } = getDay(day), eaten = add(sumOf(fixed), totals(entries));
  const taken = new Set(fixed.map((x) => x.slot));
  const usual = weigh(slots) / weigh([...new Set([...mySlots().map((s) => s.id), ...slots])]);
  const share = weigh(slots) / weigh([...new Set([...pendingSlots(day).filter((id) => !taken.has(id)), ...slots])]);
  const goal = {};
  for (const m of MACROS) {
    const normal = full[m] * usual;
    // Ya ha comido algo: se ajusta a lo que queda, pero sin compensar de golpe
    goal[m] = entries.length || fixed.length ? Math.min(normal * 1.3, Math.max(normal * 0.5, (full[m] - eaten[m]) * share)) : normal;
  }
  return goal;
}

// Hasta el margen apenas cuenta; a partir de ahí, mucho
const beyond = (x, margin) => (x <= margin ? x * 0.25 : margin * 0.25 + x - margin);
// Cuánto se aleja del objetivo. Quedarse corto de proteína es peor que pasarse
const missBy = (sum, goal) => missOf(sum.kcal, sum.p, sum.c, sum.f, goal);
function missOf(kcal, p, c, f, goal) { // con números sueltos: se llama miles de veces
  if (!goal) return 0;
  const dp = (p - goal.p) / Math.max(goal.p, 1);
  return beyond(Math.abs(kcal - goal.kcal) / Math.max(goal.kcal, 1), 0.05) * 3 + (dp < 0 ? beyond(-dp, 0.05) * 3 : beyond(dp, 0.15))
    + beyond(Math.abs(c - goal.c) / Math.max(goal.c, goal.kcal * 0.04), 0.1) * 1.2 + beyond(Math.abs(f - goal.f) / Math.max(goal.f, goal.kcal * 0.02), 0.1) * 1.2;
}
const offTarget = (sum, goal) => !!goal && (Math.abs(sum.kcal / goal.kcal - 1) > 0.12 || sum.p < goal.p * 0.88);

// ---------- Elegir ----------
const MACRO_POINTS = 800; // los macros mandan sobre lo demás
const QTYS = [0.5, 1, 1.5, 2];

// Lo que vale cada plato en ese hueco sin mirar los macros: variedad, compra, lo que caduca…
function optionsFor(ctx, picks, day, slot, days, goalKcal, all) {
  const meal = SLOT_MEAL[slot];
  const chosen = picks.map((x) => ({ ...x, info: ctx.byId.get(x.rid) })).filter((x) => x.info);
  // Lo que se compra para días cercanos: con lo de dentro de dos semanas no se puede contar
  const buying = new Set(chosen.filter((x) => dayGap(day, x.day) <= 6).flatMap((x) => x.info.keys));
  // Hoy se va a cocinar ya, así que pesa más lo que tiene en casa
  const perItem = ctx.home && day === todayKey() ? 16 : 6;
  const usedSoon = new Set(chosen.flatMap((x) => x.info.soon.map((s) => s.id)));
  const near = chosen.filter((x) => dayGap(day, x.day) <= 1);
  const incCount = chosen.filter((x) => x.info.inc).length;
  // Repetir un desayuno se lleva bien; una comida o una cena, mucho menos
  const small = meal === "desayuno" || meal === "snack";

  const list = ctx.recipes.filter((x) => x.r.meals.includes(meal) && (all || (!x.unsafe && proposable(x.r)))).map((x) => {
    const { r } = x;
    let base = daily(r.id, day + slot) * 14;
    if (ctx.avoid.has(r.id)) base -= 90; // ya se lo hemos propuesto y ha pedido otros
    // Mejor lo que ya tiene en casa o se compra para otro plato del plan
    const fresh = x.keys.filter((k) => !buying.has(k));
    base -= perItem * Math.min(6, fresh.length);
    // Lo que caduca, en los primeros días
    const soon = x.soon.filter((s) => !usedSoon.has(s.id) && dayGap(day, todayKey()) <= Math.max(0, s.d)).map((s) => s.id);
    if (soon.length) base += 26;
    // Variedad respecto a los otros días
    for (const o of chosen) if (o.rid === r.id) {
      const gap = dayGap(day, o.day);
      base -= small ? (gap <= 1 ? 110 : 30) : gap <= 1 ? 600 : gap <= 2 ? 160 : gap <= 7 ? 80 : 30;
    }
    if (x.main.length) for (const o of near) if (o.rid !== r.id && x.main.some((m) => o.info.main.includes(m))) base -= 10;
    const ago = ctx.past.last[r.id];
    if (ago != null) base -= ago <= 2 ? 25 : ago <= 5 ? 10 : 0;
    // Lo que le cuesta: poco a poco (una vez cada dos días) y empezando por donde se nota menos
    if (x.inc) base += incCount < Math.ceil(days / 2) && (x.gentle || ctx.past.included >= AFTER_GENTLE) ? 6 : -90;
    if (x.unsafe) base -= 1000;
    return { x, base, fresh, soon };
  });

  const out = [];
  for (const o of list) for (const qty of o.x.r.meals[0] === "postre" ? [1] : QTYS) {
    const { per } = o.x.r, kcal = per.kcal * qty;
    let s = o.base - Math.abs(qty - 1) * 8;
    // Que cada comida tenga un tamaño normal: ni una cena enorme ni un desayuno de nada
    if (goalKcal) s -= 60 * Math.max(0, Math.abs(kcal / goalKcal - 1) - 0.3);
    out.push({ ...o, slot, rid: o.x.r.id, qty, s, kcal, p: per.p * qty, c: per.c * qty, f: per.f * qty });
  }
  return out;
}

// Dos platos del mismo día: que no se parezcan
function clash(a, b) {
  if (a.rid === b.rid) return -900;
  let s = a.x.r.icon === b.x.r.icon ? -12 : 0;
  if (a.x.main.some((m) => b.x.main.includes(m))) s -= 12;
  if (a.x.inc && b.x.inc) s -= 60;
  if (a.soon.some((id) => b.soon.includes(id))) s -= 26;
  return s;
}

function scoreDay(set, goal) {
  let s = 0;
  const sum = zero(), buy = new Set();
  let apart = 0;
  set.forEach((o, i) => {
    s += o.s; add(sum, o);
    for (let j = 0; j < i; j++) s += clash(o, set[j]);
    o.fresh.forEach((k) => buy.add(k)); apart += Math.min(6, o.fresh.length);
  });
  return s + 6 * Math.max(0, apart - buy.size) - MACRO_POINTS * missBy(sum, goal);
}

// Elige a la vez todas las comidas del día. Parte de varias combinaciones y cambia
// los platos uno a uno mientras el día mejore; se queda con la mejor.
const STARTS = 14;
function chooseDay(ctx, picks, day, slots, days, fixed = []) {
  if (!slots.length) return [];
  const goal = goalFor(day, slots, ctx.targets, fixed);
  const pools = slots.map((id) => optionsFor(ctx, picks, day, id, days, goal && (goal.kcal * SLOT_WEIGHT[id]) / weigh(slots)))
    .filter((l) => l.length).map((l) => l.sort((a, b) => b.s - a.s)); // de más a menos puntos, para poder parar antes
  if (!pools.length) return [];
  let best = null, bestScore = -Infinity;
  for (let n = 0; n < STARTS; n++) {
    const set = pools.map((list) => (n ? list[Math.floor(daily(day + list[0].slot, "inicio" + n + ctx.avoid.size) * list.length)] : list[0]));
    for (let round = 0; round < 8; round++) {
      let moved = false;
      for (let i = 0; i < pools.length; i++) {
        const rest = set.filter((_, j) => j !== i), others = rest.reduce((a, o) => add(a, o), zero());
        // Todo lo que se suma a "s" resta: en cuanto un plato no puede ganar al mejor, se deja de mirar
        const val = (o, min) => {
          let s = o.s - MACRO_POINTS * missOf(others.kcal + o.kcal, others.p + o.p, others.c + o.c, others.f + o.f, goal);
          for (const r of rest) { if (s <= min) return s; s += clash(o, r); }
          return s;
        };
        let top = set[i], topVal = val(top, -Infinity);
        for (const o of pools[i]) {
          if (o.s <= topVal) break;
          const v = val(o, topVal);
          if (v > topVal + 1e-6) { top = o; topVal = v; }
        }
        if (top !== set[i]) { set[i] = top; moved = true; }
      }
      if (!moved) break;
    }
    const score = scoreDay(set, goal);
    if (score > bestScore) { bestScore = score; best = set; }
  }
  return best.map((o) => ({ day, slot: o.slot, rid: o.rid, qty: o.qty }));
}

// Ordena el plan y ajusta sus fechas. Lo de días pasados ya está en el diario
const tidy = (plan) => {
  const today = todayKey(), picks = inOrder(plan.picks.filter((x) => x.day >= today));
  return { ...plan, start: today, days: dayGap(today, picks.at(-1)?.day || today) + 1, picks };
};
// Quita platos. Si ya no queda nada por comer, no queda plan
export function without(plan, gone = []) {
  const p = tidy({ ...plan, listed: listedUntil(plan), picks: plan.picks.filter((x) => !gone.includes(x)) });
  return pendingPicks(p.picks).length ? p : null;
}

// Elige platos para esos huecos ([{ day, slots }]) y deja igual el resto del plan.
// avoid: platos ya propuestos, para "Proponme otros platos" · slots: comidas elegidas, para recordarlas
export function fillPlan(plan, holes, { avoid, slots } = {}) {
  const hole = new Set(holes.flatMap((h) => h.slots.map((id) => h.day + id)));
  const picks = (plan?.picks || []).filter((x) => !hole.has(x.day + x.slot) || isLogged(x));
  const ctx = context(avoid);
  const span = new Set([...picks, ...holes].map((x) => x.day)).size;
  for (const h of holes) {
    const fixed = picks.filter((x) => x.day === h.day && !isLogged(x));
    picks.push(...chooseDay(ctx, picks, h.day, SLOT_ORDER.filter((id) => h.slots.includes(id)), span, fixed));
  }
  return tidy({ ...plan, listed: listedUntil(plan), slots: slots || plan?.slots, picks });
}

// Comidas elegidas para las que no hay ningún plato que le encaje (dietas, alergias o intolerancias muy restrictivas)
export function emptySlots(slots) {
  const all = visibleRecipes().filter((r) => !notForMe(r) && proposable(r));
  return slots.filter((id) => !all.some((r) => r.meals.includes(SLOT_MEAL[id])));
}

// Para cambiar un plato: el resto de opciones para ese hueco, contando con los demás platos del día.
// far: con ese plato el día se alejaría de sus macros; van al final
export function alternatives(plan, pick) {
  const ctx = context();
  const others = plan.picks.filter((x) => x !== pick && !(x.day === pick.day && x.slot === pick.slot));
  const same = others.filter((x) => x.day === pick.day && !isLogged(x));
  const slots = [...same.map((x) => x.slot), pick.slot];
  const goal = goalFor(pick.day, slots, ctx.targets);
  const rest = sumOf(same);
  const total = (o) => add({ ...rest }, o);
  const mates = same.map((x) => ({ rid: x.rid, x: ctx.byId.get(x.rid), soon: [] })).filter((o) => o.x);
  const now = offTarget(add({ ...rest }, getRecipe(pick.rid).per, pick.qty), goal);
  const best = new Map(); // de cada plato, la ración que mejor encaja
  for (const o of optionsFor(ctx, others, pick.day, pick.slot, plan.days, goal && (goal.kcal * SLOT_WEIGHT[pick.slot]) / weigh(slots), true)) {
    if (o.rid === pick.rid) continue;
    const sum = total(o);
    const score = o.s + mates.reduce((a, m) => a + clash(o, m), 0) - MACRO_POINTS * missBy(sum, goal);
    if (!best.has(o.rid) || score > best.get(o.rid).score) best.set(o.rid, { rid: o.rid, qty: o.qty, score, far: !now && offTarget(sum, goal) });
  }
  return [...best.values()].sort((a, b) => a.far - b.far || b.score - a.score).map(({ rid, qty, far }) => ({ rid, qty, far }));
}

// Totales de un día del plan, con lo que ya haya apuntado, para enseñarlos.
// left: lo que queda para las comidas que no se planifican (rest). short: se queda corto de proteína
// missed: hoy ya han pasado comidas sin apuntar, así que el total no está completo
export function daySummary(plan, day) {
  const t = getTargets();
  const own = plan.picks.filter((x) => x.day === day), picks = own.filter((x) => !isLogged(x));
  if (!t || !own.length) return null;
  const sum = add(sumOf(picks), totals(getDay(day).entries));
  const planned = new Set(picks.map((x) => x.slot));
  const now = day === todayKey() ? SLOT_ORDER.indexOf(slotForNow(getProfile()?.meals)) : 0;
  const open = pendingSlots(day).filter((id) => !planned.has(id));
  const rest = open.filter((id) => SLOT_ORDER.indexOf(id) >= now);
  const goal = goalFor(day, [...planned], t);
  return {
    sum, target: { kcal: t.kcal, p: t.protein, c: t.carbs, f: t.fat }, rest, missed: open.length > rest.length,
    left: { kcal: t.kcal - sum.kcal, p: t.protein - sum.p },
    short: !!goal && sumOf(picks).p < goal.p * 0.88,
  };
}
