// Hoja para preparar comidas: proponer platos, cambiarlos y guardarlos en el plan.
// Con days, las de esos días ("Tu menú de hoy" y el calendario). Sin days, "Prepárame la compra".
// Lo que ya está previsto nunca se pisa: solo se completan los huecos.
import { gaps, redoable, fillPlan, without, buyPicks, listedUntil, todayPicks, shopPlan, alternatives, emptySlots, getPlan, savePlan, pendingPicks, dishesOf, isLogged, mySlots, daySummary } from "./planner.js";
import { applyPlan, buyKeys } from "./shopping.js";
import { getRecipe, kitchenReady, myAllergensIn } from "./recipes.js";
import { joinWords, availability, missingText, hasPantry } from "./recommend.js";
import { getKitchen } from "./kitchen.js";
import { openKitchenSetup } from "./kitchensheet.js";
import { showToolsTab } from "./cocina.js";
import { openRecipe } from "./recipesheet.js";
import { slotLabel, todayKey, shiftDay, keyToDate, getDay, SLOT_ORDER } from "./diary.js";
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
  const other = key.slice(0, 7) !== todayKey().slice(0, 7); // de otro mes: se dice cuál
  return cap(keyToDate(key).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", ...(other && { month: "short" }) }).replace(/[,.]/g, ""));
}
export const THE_SLOT = { desayuno: "el desayuno", mediamanana: "la media mañana", comida: "la comida", merienda: "la merienda", cena: "la cena", recena: "antes de dormir" };
export const servings = (n) => (n === 0.5 ? "½ ración" : `${fmt(n)} ${n > 1 ? "raciones" : "ración"}`);
const kcal = (n) => fmt(Math.round(n));

// Guarda el plan y pone la lista de la compra al día. Devuelve cómo deshacerlo
function storePlan(next) {
  const before = getPlan(), plan = next && without(next);
  const undoList = applyPlan(dishesOf(buyPicks(plan)));
  savePlan(plan);
  return () => { undoList(); savePlan(before); };
}
// "Ya no lo voy a comer", desde Hoy
export function dropToday(slot) {
  const plan = getPlan();
  return storePlan(without(plan, todayPicks(plan).filter((x) => x.slot === slot)));
}

// propose: con days, ir directamente a preparar lo que falte
export function openPlan({ onDone, days, propose: asked = false } = {}) {
  const now = todayKey();
  const shop = !days, today = days?.length === 1 && days[0] === now, one = days?.length === 1;
  const before = getPlan(); // lo que había al abrir
  const slots = mySlots().map((s) => s.id);
  const usual = slots.filter((id) => ["comida", "cena"].includes(id));
  const st = {
    view: null,
    days: 3, // solo la compra
    slots: new Set(before?.slots ? before.slots.filter((id) => slots.includes(id)) : usual),
    start: null, // solo la compra. null: lo decide la app según la hora
    seen: new Set(), // platos ya propuestos
    holes: [], // comidas para las que se están proponiendo platos: [{ day, slots }]
    plan: before,
    from: null, // de dónde viene la propuesta, para volver: "setup" o "saved"
    viaSaved: false, // ha llegado a elegir comidas desde el plan guardado
    changed: false, // hay cambios sin guardar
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

  const NAME = today ? "Tu menú de hoy" : shop ? "Prepárame la compra" : one ? dayLabel(days[0]) : "Tu plan";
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
  const chosen = () => slots.filter((id) => st.slots.has(id));
  const canToday = () => gaps(null, [now], chosen()).length > 0;
  const startsToday = () => st.start !== "tomorrow" && canToday();
  const range = (n = st.days) => (shop ? Array.from({ length: n }, (_, i) => shiftDay(now, i + (startsToday() ? 0 : 1))) : days);
  // Al ampliar la compra, los primeros días que tengan algo sin preparar
  const freshDays = () => { st.days = [3, 4, 5, 6, 7].find((n) => gaps(before, range(n), chosen()).length) || 7; };

  function renderSetup(dir) {
    const all = range(), free = getFreeDays().filter((k) => all.includes(k));
    const allFree = free.length === all.length;
    const holes = gaps(before, all, chosen());
    const some = pendingPicks(before?.picks || []).some((x) => all.includes(x.day));
    const hint = allFree ? "Todos esos días son libres: elige más días o quítalos en Hoy."
      : st.slots.size && !holes.length ? "Todo eso ya lo tienes previsto. Elige otras comidas o más días."
      : some ? "Lo que ya tienes previsto se queda como está." : "";
    page({
      dir, back: st.viaSaved, title: NAME,
      body: `
        <h1 class="h1">${shop ? "¿Para cuántos días compras?" : "¿Qué comidas preparamos?"}</h1>
        <p class="lead">Te propondremos platos pensados para cumplir tus macros de cada día${shop ? ", y añadiremos a tu lista solo lo que no tengas" : ""}.</p>
        ${shop ? `<div class="chips chips--days" style="margin-top:24px">${[1, 2, 3, 4, 5, 6, 7].map((n) => chip(`data-days="${n}"`, n, st.days === n)).join("")}</div>` : ""}
        <div class="group" style="margin-top:${shop ? 30 : 24}px">
          ${shop ? '<p class="group__label">¿Qué comidas preparamos?</p>' : ""}
          <div class="chips">${slots.map((id) => chip(`data-slot="${id}"`, slotLabel(id), st.slots.has(id))).join("")}</div>
        </div>
        ${shop && st.slots.size ? `<div class="group">
          <p class="group__label">Empezamos</p>
          <div class="chips">${canToday() ? chip('data-start="today"', "Hoy", startsToday()) : ""}${chip('data-start="tomorrow"', "Mañana", !startsToday())}</div>
        </div>` : ""}
        ${hint ? `<p class="group__hint" style="margin-top:14px">${hint}</p>` : ""}
        ${free.length && !allFree ? `<p class="group__hint" style="margin-top:4px">Sin platos en tus días libres: ${esc(joinWords(free.map((k) => dayLabel(k).toLowerCase())))}.</p>` : ""}`,
      foot: `<button class="btn btn--primary btn--block" data-k="propose" ${holes.length ? "" : "disabled"}>Continuar</button>`,
    });
  }

  // Propone platos para esas comidas. from: a dónde se vuelve si no convencen
  function propose(holes, from = st.from) {
    st.holes = holes; st.from = from;
    st.plan = fillPlan(st.plan, holes, { avoid: st.seen, slots: from === "setup" ? chosen() : undefined });
    st.changed = true;
  }

  // Con muchos días, el móvil tarda un momento: se avisa antes de ponerse a ello
  function proposeAndShow(btn, holes, from) {
    const run = () => { if (!root.isConnected) return; propose(holes, from); go("plan"); };
    if (holes.length < 5) return run();
    root.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    btn.textContent = "Preparando tu plan…";
    setTimeout(run, 60);
  }

  // ---------- 2. Los platos ----------
  const keysOf = (picks) => new Set(dishesOf(picks).flatMap((d) => buyKeys(d.r)));
  const toBuyCount = () => {
    const had = keysOf(buyPicks(before)); // ya está contado en la lista
    return [...keysOf(buyPicks(st.plan))].filter((k) => !had.has(k)).length;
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
            <span class="rc__meta">${servings(x.qty)} · ${kcal(r.per.kcal * x.qty)}&nbsp;kcal${r.min ? ` · ${r.min}&nbsp;min` : ""}</span>
            ${one && !logged && hasPantry() ? `<span class="rc__meta">${esc(missingText(availability(r)))}</span>` : ""}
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

  // Los días que se enseñan. En la compra, los que van a la lista: el resto se ve en el calendario
  const shown = () => {
    const end = listedUntil(st.plan), own = new Set((st.plan?.picks || []).map((x) => x.day));
    return (days || [...own].filter((k) => k <= end)).filter((k) => k >= now && own.has(k)).sort();
  };
  const slotNames = (holes) => joinWords(SLOT_ORDER.filter((id) => holes.some((h) => h.slots.includes(id))).map((id) => THE_SLOT[id]));

  function renderPlan(dir) {
    const isSaved = !st.changed, list = shown();
    const picks = (st.plan?.picks || []).map((x, i) => ({ x, i }));
    const n = toBuyCount();
    const none = isSaved ? [] : emptySlots([...new Set(st.holes.flatMap((h) => h.slots))]);
    const missing = isSaved && !shop ? gaps(st.plan, days).map((h) => ({ ...h, slots: h.slots.filter((id) => !emptySlots([id]).length) })).filter((h) => h.slots.length) : [];
    const canRetry = isSaved ? redoable(st.plan, list).length : st.holes.length && !st.edited;
    const pend = pendingPicks(st.plan?.picks || []).some((x) => list.includes(x.day));
    const lead = !list.length ? (st.removed ? "Has quitado los platos que había." : "No hemos encontrado platos para esas comidas. Puedes crear los tuyos en Recetas.")
      : today ? `Elegido para acercarte a tus macros${getDay(now).entries.length ? ", contando lo que ya has apuntado" : ""}. Toca un plato para ver la receta o cámbialo si no te apetece.`
      : `Los platos de cada día se eligen juntos para acercarse a tus macros. Toca uno para ver la receta o cámbialo si no te apetece.`;
    const later = list.some((k) => k > listedUntil(st.plan)), more = shop && lastPick() > listedUntil(st.plan);
    const saveText = n ? `Guardar y añadir ${things(n)} a mi lista` : st.edited ? "Guardar los cambios" : today ? "Guardar mi menú" : "Guardar el plan";
    page({
      dir, back: st.changed && !!st.from, title: shop && isSaved ? "Tu plan" : NAME,
      body: `
        <h1 class="h1">${!isSaved ? "¿Qué te parece?" : today ? "Lo que te queda hoy" : "Lo que vas a comer"}</h1>
        <p class="lead">${lead}</p>
        ${list.length && none.length ? `<div class="notice"><p>Aún no tenemos platos que te encajen para ${esc(joinWords(none.map((id) => THE_SLOT[id])))}. Si creas los tuyos en Recetas, los tendremos en cuenta.</p></div>` : ""}
        ${later ? '<div class="notice"><p>A tu lista de la compra va lo de los próximos 7 días, para que no se estropee. Lo demás se irá añadiendo según se acerque.</p></div>' : ""}
        ${list.map((day) => {
          const s = daySummary(st.plan, day);
          return `
            <section class="card pan-group">
              <h2 class="pan-group__title">${today ? "Con lo previsto" : dayLabel(day)}<span>${s ? `${kcal(s.sum.kcal)}&nbsp;de&nbsp;${kcal(s.target.kcal)}&nbsp;kcal` : ""}</span></h2>
              ${macrosHtml(s)}
              ${picks.filter(({ x }) => x.day === day).map(({ x, i }) => pickRow(x, i)).join("")}
            </section>`;
        }).join("")}
        ${list.length ? `<p class="group__hint" style="margin-top:14px">${more ? "Los días siguientes los tienes en el calendario de Hoy. " : ""}Un plato previsto no suma nada hasta que lo apuntas.</p>` : ""}
        ${missing.length ? `<button class="link" data-k="fill">${one ? `Proponme también ${esc(slotNames(missing))}` : "Preparar más comidas"}</button>` : ""}
        ${canRetry ? '<button class="link" data-k="again">Proponme otros platos</button>' : ""}
        ${isSaved && pend ? `<button class="btn btn--text btn--block" style="margin-top:18px" data-k="delete">${st.askDelete ? "Toca otra vez para quitarlos" : DELETE}</button>` : ""}`,
      foot: !isSaved ? `<button class="btn btn--primary btn--block" data-k="save" ${list.length || st.edited ? "" : "disabled"}>${saveText}</button>`
        : shop ? '<button class="btn btn--ghost btn--block" data-k="new">Preparar más días</button>'
        : '<button class="btn btn--ghost btn--block" data-k="close">Cerrar</button>',
    });
  }
  const DELETE = today ? "Quitar los platos de hoy" : one ? "Quitar los platos de este día" : "Quitar estos platos";
  const lastPick = () => (st.plan?.picks || []).map((x) => x.day).sort().pop() || "";

  // ---------- 3. Cambiar un plato ----------
  function renderSwap(dir) {
    const x = st.plan.picks[st.pick];
    const have = new Set(dishesOf(buyPicks(st.plan).filter((p) => p !== x)).flatMap((d) => buyKeys(d.r)));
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
        return openKitchenSetup({ onDone: () => { document.body.classList.add("ob-open"); onDone?.(); if (!kitchenReady()) return go("gate"); start(); render(); } });
      case "back":
        if (st.view === "swap") return go("plan", -1);
        st.plan = before; st.changed = st.edited = false;
        // Desde elegir comidas se vuelve al plan guardado; con una propuesta sin guardar, a donde se pidió
        return go(st.view === "setup" || st.from === "saved" ? "plan" : "setup", -1);
      case "propose": st.seen.clear(); st.plan = before; return proposeAndShow(t, gaps(before, range(), chosen()), "setup");
      case "fill":
        if (!one) { st.viaSaved = true; return go("setup"); }
        st.seen.clear(); propose(gaps(st.plan, days), "saved"); return go("plan");
      case "again": {
        const holes = st.changed ? st.holes : redoable(st.plan, shown());
        const has = new Set(holes.flatMap((h) => h.slots.map((id) => h.day + id)));
        st.plan.picks.forEach((x) => { if (has.has(x.day + x.slot)) st.seen.add(x.rid); });
        return proposeAndShow(t, holes, st.changed ? st.from : "saved");
      }
      case "new": st.start = null; st.viaSaved = true; freshDays(); return go("setup");
      case "use":
      case "skip": {
        const picks = [...st.plan.picks], old = picks[st.pick];
        if (d.k === "skip") {
          st.holes = st.holes.map((h) => (h.day === old.day ? { ...h, slots: h.slots.filter((id) => id !== old.slot) } : h)).filter((h) => h.slots.length);
          st.removed = true; picks.splice(st.pick, 1);
        } else picks[st.pick] = { ...old, rid: st.choice, qty: st.options.find((o) => o.rid === st.choice).qty };
        if (!st.changed) { st.edited = true; st.from = "saved"; } // retoque del plan guardado
        st.plan = { ...st.plan, picks };
        st.changed = true;
        return go("plan", -1);
      }
      case "save": return finish(st.plan, today ? "Menú de hoy guardado" : shop ? "Plan guardado y lista al día" : "Plan guardado");
      case "delete": {
        if (!st.askDelete) { st.askDelete = true; t.textContent = "Toca otra vez para quitarlos"; return; }
        const list = shown();
        return finish(without(st.plan, pendingPicks(st.plan.picks).filter((x) => list.includes(x.day))), today ? "Menú de hoy quitado" : "Platos quitados");
      }
    }
  });

  function start() {
    st.view = !kitchenReady() ? "gate" : shop ? (shopPlan() ? "plan" : "setup") : asked && !today ? "setup" : "plan";
    if (st.view === "plan" && asked) propose(gaps(before, days), null);
    if (st.view === "setup" && shop) freshDays();
  }
  start();
  render(0);
}
