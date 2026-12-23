// Ficha de una receta, "Añadir a mi día" y "¿Se te ha acabado algo?".
import { openDishEditor } from "./dishsheet.js";
import { getDish, deleteDish } from "./mydishes.js";
import { storage } from "./storage.js";
import { getRecipe, recipeFood, asDraft, myAllergensIn, amountFor, cleanName, needText, stepsFor, mealLabel, defaultSlot, suggestServings } from "./recipes.js";
import { availability, missingText, hasPantry, joinWords } from "./recommend.js";
import { dishIcon } from "./icons.js";
import { fmt, getProfile, getTargets } from "./profile.js";
import { addEntry, removeEntry, getDay, totals, slotsFor, slotLabel, todayKey } from "./diary.js";
import { pushRecent, forgetFood } from "./quick.js";
import { getKitchen, applyCooked } from "./kitchen.js";
import { toBuy, addRecipe, inListFor } from "./shopping.js";
import { showToast } from "./toast.js";
import { intolerancesIn, intoleranceText, feelsBad } from "./intolerances.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg>';
const servingsWord =(n) => (n > 1 ? "raciones" : "ración");
const kcalOf = (n) => fmt(Math.round(n));

export function openRecipe(id, { onDone } = {}) {
  const r = getRecipe(id);
  if (!r) return;
  const st = { view: "detail", cook: 1, askDelete: false, slot: null, qty: 1, touched: false, marks: {}, entryId: null, day: null };

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");

  const top = (icon, act, label, title) => `
    <div class="ob__top"><button class="ob__icon" data-k="${act}" aria-label="${label}">${icon}</button><p class="sheet__title">${title}</p><span class="ob__icon" style="visibility:hidden"></span></div>`;

  const nutri = (n) => `
    <div class="nutri__kcal"><span>${kcalOf(r.per.kcal * n)}</span> kcal</div>
    <div class="nutri__grid">
      <div><b>${fmt(Math.round(r.per.p * n))} g</b><small>Proteína</small></div>
      <div><b>${fmt(Math.round(r.per.c * n))} g</b><small>Carbohidratos</small></div>
      <div><b>${fmt(Math.round(r.per.f * n))} g</b><small>Grasas</small></div>
      <div><b>${fmt(Math.round(r.per.fi * n))} g</b><small>Fibra</small></div>
    </div>`;

  // ---------- Ficha ----------
  // Qué tiene y qué le falta (solo si ha apuntado algo en su despensa)
  const have = hasPantry() ? availability(r) : null;
  const STATE = {
    have: () => ({ cls: "is-have", icon: ICON_CHECK, note: "" }),
    same: (x) => ({ cls: "is-have", icon: ICON_CHECK, note: `Tienes ${x.viaName}` }),
    basic: () => ({ cls: "", icon: "", note: "" }),
    expired: () => ({ cls: "is-missing", icon: "", note: "Lo tienes caducado" }),
    missing: () => ({ cls: "is-missing", icon: "", note: "Te falta" }),
  };
  const ingState = (id) => {
    if (!have) return { cls: "", mark: "", note: "" };
    const s = STATE[have.items[id].state](have.items[id]);
    return { cls: s.cls, mark: `<span class="ri__mark">${s.icon}</span>`, note: s.note ? `<small class="ri__note">${esc(s.note)}</small>` : "" };
  };
  const basicsHtml = have?.basics.length
    ? `<p class="group__hint" style="margin-top:12px">Comprueba que te queda ${esc(joinWords(have.basics))}: no lo tienes apuntado en tu cocina.</p>` : "";

  const ingsHtml = () => r.ings.map((it) => {
    const a = amountFor(r, it, st.cook);
    const s = ingState(it.id);
    return `<li class="ri ${s.cls}"><span class="ri__name">${s.mark}<span>${esc(it.name)}${s.note}</span></span><span class="ri__amt"><b>${esc(a.main)}</b>${a.sub ? `<small>${a.sub}</small>` : ""}</span></li>`;
  }).join("");

  // Lo que falta, a la lista de la compra (con las raciones que se estén viendo)
  const buyHtml = () => {
    if (!toBuy(r).length) return "";
    const { n, plan } = inListFor(r);
    if (plan || n === st.cook) return '<button class="btn btn--ghost btn--block" disabled>Ya está en tu lista de la compra</button>';
    return `<button class="btn btn--ghost btn--block" data-k="buy">${n ? `Cambiar la lista a ${st.cook} ${servingsWord(st.cook)}` : have ? "Añadir lo que me falta a la compra" : "Añadir ingredientes a la compra"}</button>`;
  };
  function buy() {
    const { count, undo } = addRecipe(r, st.cook);
    const paint = () => { const box = root.querySelector("[data-buy]"); if (box) box.innerHTML = buyHtml(); };
    paint();
    showToast(`${count} ${count === 1 ? "ingrediente" : "ingredientes"} en tu lista`, { action: "Deshacer", onAction: () => { undo(); paint(); } });
  }

  // Los platos propios no se ocultan por alergias: se avisa
  const mineAllergens = r.mine ? myAllergensIn(r) : [];

  // Lo que le sienta mal no se oculta: se dice qué es y en qué ingrediente está
  const bad = intolerancesIn(r);
  const badNames = [...new Set(bad.flatMap((x) => x.names))];
  const badHtml = bad.length
    ? `<div class="notice"><p><b>${esc(intoleranceText(bad))}.</b> Nos dijiste que ${feelsBad(bad)}. Está en: ${esc(joinWords(badNames))}.</p></div>` : "";

  // Editor encima de la ficha: si se cancela, se vuelve aquí; si se guarda, se abre el resultado
  const editor = (draft) => openDishEditor({ draft, onSaved: (newId) => { close(); onDone?.(); openRecipe(newId, { onDone }); } });

  function removeDish(btn) {
    if (!st.askDelete) { st.askDelete = true; btn.textContent = "Toca otra vez para borrar"; return; }
    const undo = deleteDish(r.id);
    const quick = [storage.get("recents", []), storage.get("favorites", [])];
    forgetFood("r-" + r.id);
    close();
    onDone?.();
    showToast("Plato borrado", {
      action: "Deshacer",
      onAction: () => { undo(); storage.set("recents", quick[0]); storage.set("favorites", quick[1]); onDone?.(); },
    });
  }

  const setCook = (n) => {
    st.cook = Math.min(maxCook, Math.max(1, n));
    root.querySelector("[data-cook-n]").textContent = `${st.cook} ${servingsWord(st.cook)}`;
    root.querySelector('[data-cook="-1"]').disabled = st.cook <= 1;
    root.querySelector('[data-cook="1"]').disabled = st.cook >= maxCook;
    root.querySelector("[data-ings]").innerHTML = ingsHtml();
    root.querySelector("[data-more]").innerHTML = moreHtml();
    root.querySelector("[data-buy]").innerHTML = buyHtml();
  };
  const maxCook = Math.max(8, r.serves);

  // Los tiempos son para 1 ración: al subirlas, avisa de lo que cambia
  const moreHtml = () => (r.mine || st.cook <= r.serves ? "" : `
    <p><b>Para ${st.cook} raciones:</b> ${r.more ? esc(r.more.charAt(0).toLowerCase() + r.more.slice(1)) : "los tiempos de los pasos son para una. Usa un recipiente más grande y, si hace falta, cocina unos minutos más, hasta que quede como indica cada paso."}</p>`);

  function renderDetail(dir) {
    root.innerHTML = `
      ${top(ICON_CLOSE, "close", "Cerrar", "Receta")}
      <div class="ob__body">
        <div class="ob__step ${dir < 0 ? "in-left" : "in-right"}">
          <div class="rd__icon">${dishIcon(r.icon)}</div>
          <p class="eyebrow">${r.mine ? '<span class="tag tag--solo" style="margin-right:8px">Tuyo</span>' : ""}${r.meals.map(mealLabel).join(" · ")}</p>
          <h1 class="h1">${esc(r.name)}</h1>
          ${r.min ? `<p class="lead">${[`${r.min} min`, ...r.need.map(needText)].join(" · ")}</p>` : ""}
          <div class="rd__acts">${r.mine
            ? `<button data-k="edit">Editar</button><button data-k="copy">Duplicar</button><button data-k="delete" class="is-danger">Borrar</button>`
            : `<button data-k="version">Hacer mi versión</button>`}</div>
          ${mineAllergens.length ? `<div class="notice"><p><b>Ojo:</b> lleva o puede llevar ${esc(joinWords(mineAllergens).toLowerCase())}, y lo tienes marcado en tus alergias.</p></div>` : ""}
          ${badHtml}
          ${r.rest ? `<p class="muted" style="margin-top:4px">${esc(r.rest)}</p>` : ""}

          ${r.without.length ? `<div class="notice"><p><b>Hazla sin ${esc(joinWords(r.without))}.</b> Ya no cuenta en los ingredientes ni en las calorías. Cuando aparezca en los pasos, sáltatelo.</p></div>` : ""}

          <div class="card nutri">
            <p class="res-head rd__per">Por ración</p>
            ${nutri(1)}
          </div>

          <div class="rd__head">
            <h2 class="h2">Ingredientes</h2>
            <div class="mini-step">
              <button data-cook="-1" aria-label="Menos raciones" ${st.cook <= 1 ? "disabled" : ""}>−</button>
              <span data-cook-n>${st.cook} ${servingsWord(st.cook)}</span>
              <button data-cook="1" aria-label="Más raciones" ${st.cook >= 8 ? "disabled" : ""}>+</button>
            </div>
          </div>
          ${have ? `<p class="ri-sum">${esc(missingText(have))}</p>` : ""}
          <ul class="ri-list" data-ings>${ingsHtml()}</ul>
          ${basicsHtml}
          <div class="rd__buy" data-buy>${buyHtml()}</div>

          ${r.serves > 1 ? `<button class="link link--left" data-k="whole">Ver las cantidades para ${r.serves} raciones</button>` : ""}

          ${r.steps.length ? '<h2 class="h2 rd__title">Preparación</h2>' : ""}
          <ol class="rs-list">${stepsFor(r).map((alts) => `<li>${alts.map((a) => `<p>${a.label ? `<b>${a.label}:</b> ` : ""}${esc(a.text)}</p>`).join("")}</li>`).join("")}</ol>
          <div class="rd__more" data-more>${moreHtml()}</div>

          <p class="disclaimer">${r.allergens.length ? `Contiene: ${esc(r.allergens.join(", ").toLowerCase())}. ` : ""}Valores aproximados, calculados con ${r.mine ? "las cantidades que has puesto" : "los ingredientes en crudo"}. ${r.unchecked ? "No podemos comprobar los alérgenos de los productos de súper ni de los alimentos que has creado. " : ""}Si tienes alergias, revisa siempre las etiquetas.</p>
        </div>
      </div>
      <div class="ob__foot"><button class="btn btn--primary btn--block" data-k="to-add">Añadir a mi día</button></div>`;
  }

  // ---------- Añadir a mi día ----------
  const suggestion = () => suggestServings(r, st.slot, st.day);

  function startAdd() {
    st.day = todayKey();
    st.slot = defaultSlot(r, st.day);
    st.touched = false;
    st.qty = suggestion()?.qty ?? 1;
    st.view = "add";
    renderAdd(1);
  }

  function hintHtml() {
    const s = suggestion();
    if (!s) return "";
    const amount = s.qty === 0.5 ? "media ración" : `${fmt(s.qty)} ${servingsWord(s.qty)}`;
    if (s.left <= 0) {
      return `Ya has llegado a tu objetivo de hoy, así que te proponemos <b>${amount}</b>. Si comes más no pasa nada: lo que cuenta es tu media semanal.`;
    }
    const rest = s.pending.length ? `, contando con ${listWords(s.pending.map((id) => slotLabel(id).toLowerCase()))}` : "";
    return `Te proponemos <b>${amount}</b>: hoy te quedan ${kcalOf(s.left)} kcal${rest}.`;
  }
  const listWords = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}`);

  function afterHtml() {
    const t = getTargets();
    if (!t || !(st.qty > 0)) return "";
    const left = t.kcal - totals(getDay(st.day).entries).kcal - r.per.kcal * st.qty;
    return left >= 0 ? `Después te quedarán ${kcalOf(left)} kcal para hoy` : `Hoy quedarías ${kcalOf(-left)} kcal por encima`;
  }

  function renderAdd(dir = 0) {
    const slots = slotsFor(getProfile()?.meals, getDay(st.day).entries);
    root.innerHTML = `
      ${top(ICON_BACK, "back", "Atrás", "Añadir a mi día")}
      <div class="ob__body">
        <div class="ob__step ${dir > 0 ? "in-right" : ""}">
          <p class="eyebrow">${esc(r.name)}</p>
          <h1 class="h1">¿Cuánto vas a comer?</h1>

          <div class="group" style="margin-top:24px">
            <p class="group__label">Franja</p>
            <div class="chips">${slots.map((s) => `<button class="chip" data-slot="${s.id}" aria-pressed="${st.slot === s.id}">${s.label}</button>`).join("")}</div>
          </div>

          <div class="amount">
            <button class="amount__step" data-step="-0.5" aria-label="Menos">−</button>
            <div class="amount__val">
              <input data-qty inputmode="decimal" value="${fmt(st.qty)}" aria-label="Raciones">
              <span data-unit>${servingsWord(st.qty)}</span>
            </div>
            <button class="amount__step" data-step="0.5" aria-label="Más">+</button>
          </div>
          <p class="rd__hint" data-hint>${hintHtml()}</p>

          <div class="card nutri" data-nutri>${nutri(st.qty)}</div>
          <p class="nutri__extra" data-after>${afterHtml()}</p>
        </div>
      </div>
      <div class="ob__foot"><button class="btn btn--primary btn--block" data-k="add" ${st.qty > 0 ? "" : "disabled"}>Añadir a ${slotLabel(st.slot).toLowerCase()}</button></div>`;
  }

  // Solo los números, para no cerrar el teclado
  function refreshAdd() {
    root.querySelector("[data-unit]").textContent = servingsWord(st.qty);
    root.querySelector("[data-nutri]").innerHTML = nutri(st.qty);
    root.querySelector("[data-after]").textContent = afterHtml();
    root.querySelector('[data-k="add"]').disabled = !(st.qty > 0);
  }

  function add() {
    const f = recipeFood("r-" + r.id);
    const entry = { foodId: f.id, name: f.name, per100: f.per100, unit: f.unit, qty: st.qty, portion: f.portions[0], slot: st.slot };
    pushRecent(entry);
    st.entryId = addEntry(st.day, entry);
    // Solo preguntamos por lo que consta en su despensa
    const { pantry } = getKitchen();
    // (contando los equivalentes: si pedía yogur natural y tienes griego, pregunta por el griego)
    const { items } = availability(r);
    st.used = [...new Set(r.ings.map((it) => items[it.id].via || it.id))].filter((id) => pantry[id]);
    if (!st.used.length) return finish();
    st.view = "pantry";
    renderPantry();
  }

  // ---------- ¿Se te ha acabado algo? ----------
  function renderPantry() {
    const { pantry } = getKitchen();
    root.innerHTML = `
      ${top(ICON_CLOSE, "finish", "Cerrar", "Mi cocina")}
      <div class="ob__body">
        <div class="ob__step in-right">
          <p class="eyebrow">Añadido a ${slotLabel(st.slot).toLowerCase()}</p>
          <h1 class="h1">¿Se te ha acabado algo?</h1>
          <p class="lead">Marca solo lo que haya cambiado y tu despensa se pone al día.</p>
          <div class="card pan-group" style="margin-top:22px">
            ${st.used.map((id) => `
              <div class="pan">
                <span class="pan__main"><span class="pan__name">${esc(cleanName(id))}</span>${pantry[id].status === "low" ? '<span class="pan__exp">Ya quedaba poco</span>' : ""}</span>
                ${pantry[id].status === "low" ? "" : `<button class="pan__low" data-mark="low" data-id="${id}" aria-pressed="false">Queda poco</button>`}
                <button class="pan__low pan__low--out" data-mark="out" data-id="${id}" aria-pressed="false">Se acabó</button>
              </div>`).join("")}
          </div>
          <p class="group__hint" style="margin-top:14px">Lo que marques irá a tu lista de la compra. Lo que se acabe, además, saldrá de tu despensa.</p>
        </div>
      </div>
      <div class="ob__foot"><button class="btn btn--primary btn--block" data-k="finish-save">No, nada</button></div>`;
  }

  function mark(id, kind) {
    if (st.marks[id] === kind) delete st.marks[id]; else st.marks[id] = kind;
    root.querySelectorAll(`[data-mark][data-id="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", String(st.marks[id] === b.dataset.mark)));
    root.querySelector('[data-k="finish-save"]').textContent = Object.keys(st.marks).length ? "Guardar" : "No, nada";
  }

  // ---------- Cerrar ----------
  function close() { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); }

  function finish(save = false) {
    const undoKitchen = save && Object.keys(st.marks).length ? applyCooked(st.marks) : null;
    close();
    onDone?.();
    showToast(`Añadido a ${slotLabel(st.slot).toLowerCase()}`, {
      action: "Deshacer",
      onAction: () => { removeEntry(st.day, st.entryId); undoKitchen?.(); onDone?.(); },
    });
  }

  root.addEventListener("input", (e) => {
    if (!e.target.matches("[data-qty]")) return;
    st.qty = num(e.target.value);
    st.touched = true;
    refreshAdd();
  });

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.cook) return setCook(st.cook + Number(d.cook));
    if (d.slot) {
      st.slot = d.slot;
      // Si no has tocado la cantidad, se recalcula para la nueva franja
      if (!st.touched) st.qty = suggestion()?.qty ?? 1;
      return renderAdd();
    }
    if (d.step) {
      st.qty = Math.max(0.5, Math.round((st.qty + Number(d.step)) * 2) / 2);
      st.touched = true;
      root.querySelector("[data-qty]").value = fmt(st.qty);
      return refreshAdd();
    }
    if (d.mark) return mark(d.id, d.mark);
    switch (d.k) {
      case "close": return close();
      case "buy": return buy();
      case "whole": return setCook(r.serves);
      case "version": return editor(asDraft(r));
      case "edit": return editor(getDish(r.id));
      case "copy": return editor({ ...getDish(r.id), id: undefined, name: `${r.name} (copia)`.slice(0, 60) });
      case "delete": return removeDish(t);
      case "to-add": return startAdd();
      case "back": st.view = "detail"; return renderDetail(-1);
      case "add": return st.qty > 0 ? add() : undefined;
      case "finish": return finish(false);
      case "finish-save": return finish(true);
    }
  });

  renderDetail(1);
}
