// Hoja "Prepárame la compra": días y comidas → platos propuestos → a la lista.
// Con today, "Tu menú de hoy": lo mismo, solo para las comidas que quedan hoy.
import { makePlan, planToday, todayPicks, openToday, laterToday, shopPlan, alternatives, emptySlots, getPlan, savePlan, pendingPicks, dishesOf, isLogged, mySlots, canStartToday, lastDay, daySummary } from "./planner.js";
import { applyPlan, buyKeys } from "./shopping.js";
import { getRecipe, kitchenReady, myAllergensIn } from "./recipes.js";
import { joinWords, availability, missingText, hasPantry } from "./recommend.js";
import { getKitchen } from "./kitchen.js";
import { openKitchenSetup } from "./kitchensheet.js";
import { showToolsTab } from "./cocina.js";
import { openRecipe } from "./recipesheet.js";
import { slotLabel, todayKey, shiftDay, keyToDate, getDay } from "./diary.js";
import { fmt } from "./profile.js";
import { dishIcon, icons } from "./icons.js";
import { showToast } from "./toast.js";
import { intolerancesIn, intoleranceText } from "./intolerances.js";
import { getFreeDays, daysBetween } from "./freedays.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m5.5 12.5 4 4 9-9"/></svg>';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function dayLabel(key) {
  if (key === todayKey()) return "Hoy";
  if (key === shiftDay(todayKey(), 1)) return "Mañana";
  return cap(keyToDate(key).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(",", ""));
}
export const THE_SLOT = { desayuno: "el desayuno", mediamanana: "la media mañana", comida: "la comida", merienda: "la merienda", cena: "la cena", recena: "antes de dormir" };
export const servings = (n) => (n === 0.5 ? "½ ración" : `${fmt(n)} ${n > 1 ? "raciones" : "ración"}`);
const kcal = (n) => fmt(Math.round(n));

// Guarda el plan y pone la lista de la compra al día. Devuelve cómo deshacerlo
function storePlan(plan) {
  const before = getPlan();
  const undoList = applyPlan(plan ? dishesOf(pendingPicks(plan.picks)) : []);
  savePlan(plan);
  return () => { undoList(); savePlan(before); };
}
// Quita platos del plan; si ya no queda nada por comer, se borra entero
const without = (plan, gone) => {
  const picks = plan.picks.filter((x) => !gone.includes(x));
  return pendingPicks(picks).length ? { ...plan, picks } : null;
};
// "Ya no lo voy a comer", desde Hoy
export function dropToday(slot) {
  const plan = getPlan();
  return storePlan(without(plan, todayPicks(plan).filter((x) => x.slot === slot)));
}

// today: "Tu menú de hoy" · propose: comidas de hoy para las que proponer platos nada más abrir
export function openPlan({ onDone, today = false, propose: asked } = {}) {
  const before = getPlan(); // lo que había al abrir
  const saved = today ? before : shopPlan(); // con solo el menú de hoy, la compra empieza de cero
  const slots = mySlots().map((s) => s.id);
  const usual = slots.filter((id) => ["comida", "cena"].includes(id));
  const st = {
    view: !kitchenReady() ? "gate" : saved || today ? "plan" : "setup",
    // Los días de la última compra, sin contar el menú de hoy si se añadió aparte
    days: saved && !today ? Math.min(7, daysBetween(saved.picks.find((x) => !x.menu).day, lastDay(saved)).length) : 3,
    slots: new Set(saved ? saved.slots.filter((id) => slots.includes(id)) : usual),
    start: null, // null: lo decide la app según la hora
    seen: new Set(), // platos ya propuestos
    ask: asked || [], // solo hoy: comidas para las que se proponen platos
    plan: saved,
    changed: false, // hay cambios sin pasar a la lista
    edited: false,  // los cambios son retoques del plan guardado, no una propuesta nueva
    pick: null, choice: null, options: [], askDelete: false,
  };

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const close = () => { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); };

  const NAME = today ? "Tu menú de hoy" : "Prepárame la compra";
  const page = ({ back, title, body, foot, dir = 1 }) => {
    root.innerHTML = `
      <div class="ob__top"><button class="ob__icon" data-k="${back ? "back" : "close"}" aria-label="${back ? "Atrás" : "Cerrar"}">${back ? ICON_BACK : ICON_CLOSE}</button><p class="sheet__title">${title}</p><span class="ob__icon" style="visibility:hidden"></span></div>
      <div class="ob__body"><div class="ob__step ${dir > 0 ? "in-right" : dir < 0 ? "in-left" : ""}">${body}</div></div>
      <div class="ob__foot">${foot}</div>`;
  };
  const chip = (attr, label, on) => `<button class="chip" ${attr} aria-pressed="${on}">${label}</button>`;

  // ---------- Sin cocina configurada no se proponen platos ----------
  function renderGate() {
    const done = getKitchen().setupDone;
    page({
      title: NAME, dir: 0,
      body: `
        <section class="empty">
          <div class="empty__icon">${icons.kitchen}</div>
          <p class="eyebrow">Antes de empezar</p>
          <h1 class="h1">${done ? "Marca tus utensilios" : "Configura tu cocina"}</h1>
          <p class="lead">Dinos qué utensilios tienes para proponerte solo platos que puedas hacer en casa.</p>
        </section>`,
      foot: `<button class="btn btn--primary btn--block" data-k="kitchen">${done ? "Elegir utensilios" : "Configurar mi cocina"}</button>`,
    });
  }

  // ---------- 1. Días y comidas ----------
  const startsToday = () => st.start !== "tomorrow" && canStartToday([...st.slots]);
  function renderSetup(dir) {
    const today = canStartToday([...st.slots]);
    const start = startsToday() ? todayKey() : shiftDay(todayKey(), 1);
    const free = getFreeDays().filter((k) => k >= start && k <= shiftDay(start, st.days - 1));
    const allFree = free.length === st.days;
    page({
      dir, back: !!st.plan, title: "Prepárame la compra",
      body: `
        <h1 class="h1">¿Para cuántos días compras?</h1>
        <p class="lead">Te propondremos platos pensados para cumplir tus macros de cada día, y añadiremos a tu lista solo lo que no tengas.</p>
        <div class="chips chips--days" style="margin-top:24px">${[1, 2, 3, 4, 5, 6, 7].map((n) => chip(`data-days="${n}"`, n, st.days === n)).join("")}</div>
        <div class="group" style="margin-top:30px">
          <p class="group__label">¿Qué comidas preparamos?</p>
          <div class="chips">${slots.map((id) => chip(`data-slot="${id}"`, slotLabel(id), st.slots.has(id))).join("")}</div>
        </div>
        ${st.slots.size ? `<div class="group">
          <p class="group__label">Empezamos</p>
          <div class="chips">${today ? chip('data-start="today"', "Hoy", startsToday()) : ""}${chip('data-start="tomorrow"', "Mañana", !startsToday())}</div>
        </div>` : ""}
        ${todayPicks(before).some((x) => x.menu) ? '<p class="group__hint" style="margin-top:4px">Tu menú de hoy se queda como está.</p>' : ""}
        ${free.length ? `<p class="group__hint" style="margin-top:4px">${allFree ? "Todos esos días son libres: elige más días o quítalos en Hoy." : `Sin platos en tus días libres: ${esc(joinWords(free.map((k) => dayLabel(k).toLowerCase())))}.`}</p>` : ""}`,
      foot: `<button class="btn btn--primary btn--block" data-k="propose" ${st.slots.size && !allFree ? "" : "disabled"}>Continuar</button>`,
    });
  }

  function propose() {
    if (today) st.plan = planToday(st.plan, st.ask, st.seen);
    else st.plan = makePlan({ before,
      start: startsToday() ? todayKey() : shiftDay(todayKey(), 1),
      days: st.days, slots: slots.filter((id) => st.slots.has(id)), avoid: st.seen,
    });
    st.changed = true;
  }

  // ---------- 2. Los platos ----------
  const pending = () => pendingPicks(st.plan.picks);
  const keysOf = (picks) => new Set(dishesOf(picks).flatMap((d) => buyKeys(d.r)));
  const toBuyCount = () => {
    if (!today) return keysOf(pending()).size;
    const had = keysOf(before ? pendingPicks(before.picks) : []); // ya se contó al guardar el plan
    return [...keysOf(pending())].filter((k) => !had.has(k)).length;
  };
  const things = (n) => `${n} ${n === 1 ? "cosa" : "cosas"}`;

  const badNote = (r) => {
    const text = intoleranceText(intolerancesIn(r));
    return text ? `<span class="rc__note">${esc(text)}</span>` : "";
  };

  function pickRow(x, i) {
    const r = getRecipe(x.rid);
    const logged = isLogged(x);
    return `
      <div class="pl ${logged ? "is-done" : ""}">
        <button class="pl__main" data-open="${esc(r.id)}" data-pick="${i}">
          <span class="rc__icon">${dishIcon(r.icon)}</span>
          <span class="rc__text">
            <span class="pl__slot">${slotLabel(x.slot)}</span>
            <span class="rc__name">${esc(r.name)}${r.mine ? '<span class="tag">Tuyo</span>' : ""}</span>
            <span class="rc__meta">${servings(x.qty)} · ${kcal(r.per.kcal * x.qty)} kcal${r.min ? ` · ${r.min} min` : ""}</span>
            ${today && !logged && hasPantry() ? `<span class="rc__meta">${esc(missingText(availability(r)))}</span>` : ""}
            ${badNote(r)}
            ${r.without.length ? `<span class="rc__note">Hazla sin ${esc(joinWords(r.without))}</span>` : ""}
          </span>
        </button>
        ${logged ? '<span class="pl__ok">Apuntado</span>' : `<button class="pan__low" data-swap="${i}">Cambiar</button>`}
      </div>`;
  }

  // Lo que suma el día frente a su objetivo, y lo que queda para las comidas que no se planifican
  function macrosHtml(s) {
    if (!s) return "";
    const one = (label, m) => `<span><small>${label}</small><b>${kcal(s.sum[m])}</b> / ${kcal(s.target[m])} g</span>`;
    const rest = joinWords(s.rest.map((id) => THE_SLOT[id]));
    const left = Math.round(s.left.kcal / 10) * 10, p = Math.round(s.left.p);
    const note = s.missed ? "Aquí no están contadas las comidas de hoy que no has apuntado."
      : s.rest.length && left > 0 ? `Te quedan unas ${fmt(left)} kcal${p > 0 ? ` y ${p} g de proteína` : ""} para ${esc(rest)}.`
      : s.short ? "Se queda algo corto de proteína." : "";
    return `<div class="day-sum">${one("Proteína", "p")}${one("Carbohidratos", "c")}${one("Grasas", "f")}</div>${note ? `<p class="day-sum__note">${note}</p>` : ""}`;
  }

  // ---------- Tu menú de hoy ----------
  function renderToday(dir) {
    const isSaved = !st.changed, day = todayKey();
    const picks = st.plan.picks.map((x, i) => ({ x, i })).filter(({ x }) => x.day === day);
    const s = daySummary(st.plan, day);
    const n = toBuyCount();
    const none = isSaved ? [] : emptySlots(st.ask);
    const open = openToday(st.plan);
    const fill = isSaved ? open.filter((id) => !emptySlots([id]).length) : [];
    const canRetry = isSaved ? againSlots().length : st.ask.length && !st.edited;
    page({
      dir, back: st.changed && !asked, title: NAME,
      body: `
        <h1 class="h1">${isSaved ? "Lo que te queda hoy" : "¿Qué te parece?"}</h1>
        <p class="lead">${!picks.length ? (st.removed ? "Has quitado los platos que había." : "No hemos encontrado platos para esas comidas. Puedes crear los tuyos en Recetas.")
          : `Elegido para acercarte a tus macros${getDay(day).entries.length ? ", contando lo que ya has apuntado" : ""}. Toca un plato para ver la receta o cámbialo si no te apetece.`}</p>
        ${picks.length && none.length ? `<div class="notice"><p>Aún no tenemos platos que te encajen para ${esc(joinWords(none.map((id) => THE_SLOT[id])))}. Si creas los tuyos en Recetas, los tendremos en cuenta.</p></div>` : ""}
        ${picks.length ? `
          <section class="card pan-group">
            <h2 class="pan-group__title">Con lo previsto<span>${s ? `${kcal(s.sum.kcal)} de ${kcal(s.target.kcal)} kcal` : ""}</span></h2>
            ${macrosHtml(s)}
            ${picks.map(({ x, i }) => pickRow(x, i)).join("")}
          </section>
          <p class="group__hint" style="margin-top:14px">Un plato previsto no suma nada hasta que lo apuntas.</p>` : ""}
        ${fill.length ? `<button class="link" data-k="fill">Proponme también ${esc(joinWords(fill.map((id) => THE_SLOT[id])))}</button>` : ""}
        ${canRetry ? '<button class="link" data-k="again">Proponme otros platos</button>' : ""}
        ${isSaved && todayPicks(st.plan).length ? `<button class="btn btn--text btn--block" style="margin-top:18px" data-k="delete">${st.askDelete ? "Toca otra vez para quitarlo" : "Quitar el menú de hoy"}</button>` : ""}`,
      foot: isSaved ? '<button class="btn btn--ghost btn--block" data-k="close">Cerrar</button>'
        : `<button class="btn btn--primary btn--block" data-k="save" ${picks.length || st.edited ? "" : "disabled"}>${n ? `Guardar y añadir ${things(n)} a mi lista` : st.edited ? "Guardar los cambios" : "Guardar mi menú"}</button>`,
    });
  }
  // Las que aún se pueden cambiar: ni comidas ni pasadas
  const againSlots = () => { const later = laterToday(); return todayPicks(st.plan).map((x) => x.slot).filter((id) => later.includes(id)); };

  function renderPlan(dir) {
    if (today) return renderToday(dir);
    const isSaved = !st.changed;
    const picks = st.plan.picks.map((x, i) => ({ x, i })).filter(({ x }) => x.day >= todayKey());
    const days = [...new Set(picks.map(({ x }) => x.day))];
    const n = toBuyCount();
    const none = isSaved ? [] : emptySlots(st.plan.slots);
    const freeLeft = daysBetween(todayKey(), lastDay(st.plan)).every((k) => getFreeDays().includes(k));
    page({
      dir, back: st.changed, title: isSaved ? "Tu plan" : "Prepárame la compra",
      body: `
        <h1 class="h1">${isSaved ? "Lo que vas a comer" : "¿Qué te parece?"}</h1>
        <p class="lead">${days.length ? "Los platos de cada día se eligen juntos para acercarse a tus macros. Toca uno para ver la receta o cámbialo si no te apetece." : freeLeft ? "Los días que quedan de este plan son libres." : "No hemos encontrado platos para esas comidas. Prueba con otras o crea los tuyos en Recetas."}</p>
        ${days.length && none.length ? `<div class="notice"><p>Aún no tenemos platos que te encajen para ${esc(joinWords(none.map((id) => slotLabel(id).toLowerCase())))}. Si creas los tuyos en Recetas, los tendremos en cuenta.</p></div>` : ""}
        ${days.map((day) => {
          const own = picks.filter(({ x }) => x.day === day);
          const s = daySummary(st.plan, day);
          return `
            <section class="card pan-group">
              <h2 class="pan-group__title">${dayLabel(day)}<span>${s ? `${kcal(s.sum.kcal)} de ${kcal(s.target.kcal)}` : kcal(own.reduce((a, { x }) => a + getRecipe(x.rid).per.kcal * x.qty, 0))} kcal</span></h2>
              ${macrosHtml(s)}
              ${own.map(({ x, i }) => pickRow(x, i)).join("")}
            </section>`;
        }).join("")}
        ${isSaved
          ? `<button class="btn btn--text btn--block" style="margin-top:18px" data-k="delete">${st.askDelete ? "Toca otra vez para borrarlo" : "Borrar este plan"}</button>`
          : days.length && !st.edited ? '<button class="link" data-k="again">Proponme otros platos</button>' : ""}`,
      foot: isSaved
        ? '<button class="btn btn--ghost btn--block" data-k="new">Hacer otro plan</button>'
        : `<button class="btn btn--primary btn--block" data-k="save" ${days.length || st.edited ? "" : "disabled"}>${st.edited ? "Guardar los cambios" : n ? `Guardar y añadir ${things(n)} a mi lista` : "Guardar: lo tienes todo"}</button>`,
    });
  }

  // ---------- 3. Cambiar un plato ----------
  function renderSwap(dir) {
    const x = st.plan.picks[st.pick];
    const have = new Set(dishesOf(pending().filter((p) => p !== x)).flatMap((d) => buyKeys(d.r)));
    const now = getRecipe(x.rid);
    page({
      dir, back: true, title: `${dayLabel(x.day)} · ${slotLabel(x.slot).toLowerCase()}`,
      body: `
        <h1 class="h1">Elige otro plato</h1>
        <p class="lead">En lugar de ${esc(now.name)}. Primero, los que mejor te encajan.</p>
        <div class="rc-list" style="margin-top:20px">${st.options.map((o, i) => {
          const r = getRecipe(o.rid);
          const head = !st.options.some((x) => x.far) || (i && o.far === st.options[i - 1].far) ? ""
            : `<p class="res-head">${o.far ? "Se alejan de tus macros de ese día" : "Encajan con tus macros"}</p>`;
          const extra = buyKeys(r).filter((k) => !have.has(k)).length;
          const warn = r.mine ? myAllergensIn(r) : [];
          return `${head}
            <button class="rc rc--opt" data-choice="${esc(o.rid)}" aria-pressed="${st.choice === o.rid}">
              <span class="rc__icon">${dishIcon(r.icon)}</span>
              <span class="rc__text">
                <span class="rc__name">${esc(r.name)}${r.mine ? '<span class="tag">Tuyo</span>' : ""}</span>
                <span class="rc__meta">${servings(o.qty)} · ${kcal(r.per.kcal * o.qty)} kcal${r.min ? ` · ${r.min} min` : ""}</span>
                <span class="rc__meta">${extra ? `Comprarías ${things(extra)} más` : "Sin comprar nada más"}</span>
                ${warn.length ? `<span class="rc__note">Lleva o puede llevar ${esc(joinWords(warn).toLowerCase())}</span>` : ""}
                ${badNote(r)}
              </span>
              <span class="ing__check" aria-hidden="true">${ICON_CHECK}</span>
            </button>`;
        }).join("") || '<p class="sheet__hint">No hay más platos para esta comida.</p>'}</div>`,
      foot: `
        <button class="btn btn--primary btn--block" data-k="use" ${st.choice ? "" : "disabled"}>Usar este plato</button>
        <button class="btn btn--text btn--block" data-k="skip">Esta comida no la preparo</button>`,
    });
  }

  // ---------- Guardar ----------
  function finish(plan, text) {
    const undo = storePlan(plan);
    close();
    onDone?.();
    showToast(text, { action: "Deshacer", onAction: () => { undo(); onDone?.(); } });
  }

  function render(dir = 1) {
    ({ gate: renderGate, setup: renderSetup, plan: renderPlan, swap: renderSwap })[st.view](dir);
  }
  const go = (view, dir = 1) => { st.view = view; st.askDelete = false; render(dir); };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.days) { st.days = Number(d.days); return render(0); }
    if (d.slot) { st.slots.has(d.slot) ? st.slots.delete(d.slot) : st.slots.add(d.slot); return render(0); }
    if (d.start) { st.start = d.start; return render(0); }
    // Hoy, la receta se abre ya con la comida y las raciones del plan
    const pick = d.pick && st.plan.picks[Number(d.pick)];
    if (d.open) return openRecipe(d.open, { ...(pick?.day === todayKey() && !isLogged(pick) && { slot: pick.slot, qty: pick.qty }), onDone: () => { if (root.isConnected) { render(0); onDone?.(); } } });
    if (d.swap) {
      st.pick = Number(d.swap); st.choice = null;
      st.options = alternatives(st.plan, st.plan.picks[st.pick]);
      return go("swap");
    }
    if (d.choice) {
      st.choice = d.choice;
      root.querySelectorAll("[data-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      root.querySelector('[data-k="use"]').disabled = false;
      return;
    }
    switch (d.k) {
      case "close": return close();
      case "kitchen":
        if (getKitchen().setupDone) { close(); showToolsTab(); location.hash = "#/cocina"; return; }
        return openKitchenSetup({ onDone: () => { document.body.classList.add("ob-open"); onDone?.(); if (!kitchenReady()) return go("gate"); if (today) propose(); go(today ? "plan" : "setup"); } });
      case "back":
        if (st.view === "swap") return go("plan", -1);
        // Desde "Hacer otro plan" se vuelve al guardado; con una propuesta sin guardar, a los días
        if (st.view === "setup") { st.plan = saved; st.changed = false; return go("plan", -1); }
        if (st.edited || today) { st.plan = saved; st.changed = false; st.edited = false; return go("plan", -1); }
        st.plan = saved;
        return go("setup", -1);
      case "propose": st.edited = false; st.seen.clear(); propose(); return go("plan");
      case "fill": st.ask = openToday(st.plan); propose(); return go("plan");
      case "again": if (today && !st.changed) st.ask = againSlots(); st.plan.picks.forEach((x) => st.seen.add(x.rid)); propose(); return go("plan", 1);
      case "new": st.start = null; return go("setup");
      case "use":
      case "skip": {
        const picks = [...st.plan.picks];
        if (d.k === "skip") { st.ask = st.ask.filter((id) => id !== picks[st.pick].slot); st.removed = true; picks.splice(st.pick, 1); }
        else picks[st.pick] = { ...picks[st.pick], rid: st.choice, qty: st.options.find((o) => o.rid === st.choice).qty };
        if (!st.changed) st.edited = true; // retoque del plan guardado
        st.plan = { ...st.plan, picks };
        st.changed = true;
        return go("plan", -1);
      }
      case "save": return today ? finish(without(st.plan, []), "Menú de hoy guardado") : finish(st.plan, "Plan guardado y lista al día");
      case "delete":
        if (!st.askDelete) { st.askDelete = true; t.textContent = `Toca otra vez para ${today ? "quitarlo" : "borrarlo"}`; return; }
        if (today) return finish(without(st.plan, todayPicks(st.plan)), "Menú de hoy quitado");
        return finish(null, "Plan borrado");
    }
  });

  if (today && asked && st.view === "plan") propose();
  render(0);
}
