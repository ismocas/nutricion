// Ficha de una receta, "Añadir a mi día" y "¿Se te ha acabado algo?".
import { openDishEditor } from "./dishsheet.js";
import { getDish, deleteDish } from "./mydishes.js";
import { storage } from "./storage.js";
import { getRecipe, recipeFood, asDraft, myAllergensIn, amountFor, cleanName, needText, stepsFor, mealLabel, defaultSlot, suggestServings, portionItems, withMods, people, timeText, valuesIn } from "./recipes.js";
import { availability, missingText, hasPantry, joinWords } from "./recommend.js";
import { dishIcon } from "./icons.js";
import { fmt, getProfile, getTargets } from "./profile.js";
import { pluralize } from "./foods.js";
import { isFree } from "./freedays.js";
import { addEntry, updateEntry, removeEntry, getDay, totals, valuesOf, gramsOf, amountText, slotsFor, slotLabel, todayKey } from "./diary.js";
import { pushRecent, forgetFood, isFavorite, toggleFavorite } from "./quick.js";
import { getKitchen, applyCooked } from "./kitchen.js";
import { toBuy, addRecipe, inListFor } from "./shopping.js";
import { showToast } from "./toast.js";
import { intolerancesIn, intoleranceText, feelsBad } from "./intolerances.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg>';
const ICON_STAR = '<svg viewBox="0 0 24 24"><path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6L12 16.6l-5 2.7.9-5.6-4-4 5.6-.8z"/></svg>';
const fmtQ = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
const servingsWord = (n) => (n > 1 ? "raciones" : "ración");
const kcalOf = (n) => fmt(Math.round(n));

// Apunta una receta tal cual, sin abrirla. Devuelve el id, para poder deshacerlo
export function logRecipe(id, { day, slot, qty }) {
  const f = recipeFood("r-" + id);
  const fields = { foodId: f.id, name: f.name, per100: f.per100, unit: f.unit, qty, portion: f.portions[0], slot };
  pushRecent(fields);
  return addEntry(day, fields);
}

// dayKey y slot: a qué comida se va a añadir (si no, a la que toque hoy)
// direct: va directamente a elegir las raciones · qty: raciones de partida
// entryId: viene de algo ya apuntado en ese día; se enseña tal como se hizo y se puede cambiar o borrar
// onAdded: se ha añadido (para cerrar la hoja desde la que se abrió)
export function openRecipe(id, opts = {}) {
  const { onDone, onAdded, dayKey = todayKey(), slot, direct, qty, entryId } = opts;
  const base = getRecipe(id);
  if (!base) return;
  const entry = entryId ? getDay(dayKey).entries.find((e) => e.id === entryId) : null;
  const r = withMods(base, entry?.mods);
  const st = { view: "detail", cook: base.serves, askDelete: false, slot: null, qty: 1, touched: false, marks: {}, entryId: null, day: dayKey, started: false, direct: !!direct, items: null, showItems: false, open: new Set() };
  const isToday = dayKey === todayKey();

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");

  const top = (icon, act, label, title, right = '<span class="ob__icon" style="visibility:hidden"></span>') => `
    <div class="ob__top"><button class="ob__icon" data-k="${act}" aria-label="${label}">${icon}</button><p class="sheet__title">${title}</p>${right}</div>`;
  const starHtml = () => {
    const on = isFavorite("r-" + r.id);
    return `<button class="ob__icon star ${on ? "is-on" : ""}" data-k="fav" aria-pressed="${on}" aria-label="${on ? "Quitar de favoritos" : "Añadir a favoritos"}">${ICON_STAR}</button>`;
  };

  // En "Añadir" los valores son los de todas las raciones que se van a comer
  const nutriFor = (n) => `<p class="res-head rd__per">${n === 1 ? "Valores de una sola ración" : `Valores de ${fmtQ(n)} ${servingsWord(n)}`}</p>`;
  const nutri = (n, per = r.per) => `
    <div class="nutri__kcal"><span>${kcalOf(per.kcal * n)}</span> kcal</div>
    <div class="nutri__grid">
      <div><b>${fmt(Math.round(per.p * n))} g</b><small>Proteína</small></div>
      <div><b>${fmt(Math.round(per.c * n))} g</b><small>Carbohidratos</small></div>
      <div><b>${fmt(Math.round(per.f * n))} g</b><small>Grasas</small></div>
      <div><b>${fmt(Math.round(per.fi * n))} g</b><small>Fibra</small></div>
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

  // Al tocar un ingrediente: lo que suma a la receta con las cantidades que se ven
  const gr = (n) => `${n >= 10 || n < 0.05 ? fmt(Math.round(n)) : String(Math.round(n * 10) / 10).replace(".", ",")}\u00a0g`;
  const macroLine = (v) => `${gr(v.p)} de proteína · ${gr(v.c)} de carbohidratos · ${gr(v.f)} de grasas`;
  function ingMacros(it) {
    const v = valuesIn(r, it, st.cook);
    if (!v) return "<p>Apenas suma: no lo contamos.</p>";
    const one = valuesIn(r, it, 1);
    return `<p><b>${kcalOf(v.kcal)} kcal</b>${st.cook > 1 ? ` para ${people(st.cook)}` : ""}</p><p>${macroLine(v)}</p>${st.cook > 1 ? `<p class="ri__one">En 1 ración: ${kcalOf(one.kcal)} kcal · ${macroLine(one)}</p>` : ""}`;
  }
  const ingsHtml = () => r.ings.map((it, i) => {
    const a = amountFor(r, it, st.cook);
    const s = ingState(it.id);
    const open = st.open.has(i);
    return `<li class="ri ${s.cls}"><button class="ri__btn" data-ing="${i}" aria-expanded="${open}"><span class="ri__name">${s.mark}<span>${esc(it.name)}${s.note}</span></span><span class="ri__amt"><b>${esc(a.main)}</b>${a.sub ? `<small>${a.sub}</small>` : ""}</span></button>${open ? `<div class="ri__macros">${ingMacros(it)}</div>` : ""}</li>`;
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
  const editor = (draft) => openDishEditor({ draft, onSaved: (newId) => {
    close();
    onDone?.();
    openRecipe(newId, { ...opts, direct: false, qty: undefined, entryId: newId === r.id ? entryId : undefined });
  } });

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
    st.cook = Math.min(maxCook, Math.max(minCook, n));
    root.querySelector("[data-cook-n]").textContent = people(st.cook);
    root.querySelector('[data-cook="-1"]').disabled = st.cook <= minCook;
    root.querySelector('[data-cook="1"]').disabled = st.cook >= maxCook;
    root.querySelector("[data-ings]").innerHTML = ingsHtml();
    root.querySelector("[data-more]").innerHTML = moreHtml();
    root.querySelector("[data-buy]").innerHTML = buyHtml();
  };
  // Una receta de la app para varios no baja de la mitad: un cocido o un bizcocho para uno no salen
  const minCook = r.mine ? 1 : Math.ceil(r.serves / 2);
  const maxCook = Math.max(8, r.serves * 2);

  // Los tiempos son para las personas de la receta: al cambiarlas, avisa de lo que cambia
  const moreHtml = () => {
    if (r.mine || st.cook === r.serves) return "";
    const base = `los tiempos de los pasos son para ${people(r.serves)}.`;
    const text = st.cook < r.serves ? `${base} Usa un recipiente más pequeño y empieza a mirarlo antes: puede tardar algo menos.`
      : r.more ? r.more.charAt(0).toLowerCase() + r.more.slice(1)
      : `${base} Usa un recipiente más grande y, si hace falta, cocina unos minutos más, hasta que quede como indica cada paso.`;
    return `<p><b>Para ${people(st.cook)}:</b> ${esc(text)}</p>`;
  };

  function renderDetail(dir) {
    root.innerHTML = `
      ${top(ICON_CLOSE, "close", "Cerrar", "Receta", starHtml())}
      <div class="ob__body">
        <div class="ob__step ${dir < 0 ? "in-left" : "in-right"}">
          <div class="rd__icon">${dishIcon(r.icon)}</div>
          <p class="eyebrow">${r.mine ? '<span class="tag tag--solo" style="margin-right:8px">Tuyo</span>' : ""}${r.meals.map(mealLabel).join(" · ")}</p>
          <h1 class="h1">${esc(r.name)}</h1>
          ${r.min ? `<p class="lead">${[timeText(r.min), ...r.need.map(needText)].join(" · ")}</p>` : ""}
          <p class="rd__for"><b>Receta para ${people(r.serves)}</b>${r.treat ? '<span class="tag">Capricho</span>' : ""}</p>
          <div class="rd__acts">${r.mine
            ? `<button data-k="edit">Editar</button><button data-k="copy">Duplicar</button><button data-k="delete" class="is-danger">Borrar</button>`
            : `<button data-k="version">Hacer mi versión</button>`}</div>
          ${mineAllergens.length ? `<div class="notice"><p><b>Ojo:</b> lleva o puede llevar ${esc(joinWords(mineAllergens).toLowerCase())}, y lo tienes marcado en tus alergias.</p></div>` : ""}
          ${badHtml}
          ${r.changed ? '<div class="notice"><p>Aquí la ves como la apuntaste, con las cantidades que cambiaste esa vez.</p></div>' : ""}
          ${r.rest ? `<p class="muted" style="margin-top:4px">${esc(r.rest)}</p>` : ""}

          ${r.without.length ? `<div class="notice"><p><b>Hazla sin ${esc(joinWords(r.without))}.</b> Ya no cuenta en los ingredientes ni en las calorías. Cuando aparezca en los pasos, sáltatelo.</p></div>` : ""}

          <div class="card nutri">
            <p class="res-head rd__per">Valores de una sola ración</p>
            ${nutri(1)}
            ${r.serves > 1 ? `<p class="rd__whole">La receta entera, para ${people(r.serves)}, son ${kcalOf(r.per.kcal * r.serves)} kcal.</p>` : ""}
          </div>

          <div class="rd__head">
            <h2 class="h2">Ingredientes</h2>
            <div class="mini-step">
              <button data-cook="-1" aria-label="Para menos personas" ${st.cook <= minCook ? "disabled" : ""}>−</button>
              <span data-cook-n>${people(st.cook)}</span>
              <button data-cook="1" aria-label="Para más personas" ${st.cook >= maxCook ? "disabled" : ""}>+</button>
            </div>
          </div>
          ${have ? `<p class="ri-sum">${esc(missingText(have))}</p>` : ""}
          <p class="ri-tip">Toca un ingrediente para ver sus calorías y macros.</p>
          <ul class="ri-list" data-ings>${ingsHtml()}</ul>
          ${basicsHtml}
          <div class="rd__buy" data-buy>${buyHtml()}</div>

          ${r.steps.length ? '<h2 class="h2 rd__title">Preparación</h2>' : ""}
          <ol class="rs-list">${stepsFor(r).map((alts) => `<li>${alts.map((a) => `<p>${a.label ? `<b>${a.label}:</b> ` : ""}${esc(a.text)}</p>`).join("")}</li>`).join("")}</ol>
          <div class="rd__more" data-more>${moreHtml()}</div>
          ${r.tip ? `<div class="rd__more"><p><b>Consejo:</b> ${esc(r.tip)}</p></div>` : ""}

          <p class="disclaimer">${r.allergens.length ? `Contiene: ${esc(r.allergens.join(", ").toLowerCase())}. ` : ""}Valores aproximados, calculados con ${r.mine ? "las cantidades que has puesto" : "los ingredientes en crudo"}. ${r.unchecked ? "No podemos comprobar los alérgenos de los productos de súper ni de los alimentos que has creado. " : ""}Si tienes alergias, revisa siempre las etiquetas.</p>
        </div>
      </div>
      <div class="ob__foot">${entry
        ? `<p class="rd__logged">${slotLabel(entry.slot)}: ${amountText(entry)} · ${kcalOf(valuesOf(entry).kcal)} kcal</p>
           <button class="btn btn--ghost btn--block" data-k="to-add">Cambiar o eliminar</button>`
        : `<button class="btn btn--primary btn--block" data-k="to-add">Añadir a ${slot ? slotLabel(slot).toLowerCase() : "mi día"}</button>`}</div>`;
  }

  // ---------- Añadir a mi día ----------
  // Lo que ha cambiado esta vez: { [ingrediente]: gramos por ración } o null
  const itemGrams = (it) => (it.include ? gramsOf(it) : 0);
  function mods() {
    const out = {};
    for (const it of st.items || []) if (!it.include || it.qty !== it.qty0) out[it.id] = itemGrams(it);
    return Object.keys(out).length ? out : null;
  }
  const cur = () => withMods(base, mods());
  const canAdd = () => st.qty > 0 && (!st.items || st.items.some((it) => itemGrams(it) > 0));
  const loadItems = (saved) => {
    st.items = portionItems(base).map((it) => {
      const g = saved?.[it.id];
      const qty = g > 0 ? Math.round((it.portion ? g / it.portion.grams : g) * 100) / 100 : it.qty;
      return { ...it, qty0: it.qty, qty, include: g !== 0 };
    });
  };

  const suggestion = () => (isToday ? suggestServings(cur(), st.slot, st.day) : null); // en días pasados se parte de 1

  // Si vuelve de mirar la receta, se conserva lo que ya había puesto
  function startAdd(dir = 1) {
    if (!st.started) {
      st.started = true;
      st.slot = entry?.slot || slot || defaultSlot(r, st.day);
      st.touched = !!(entry || qty);
      st.qty = entry?.qty || qty || (suggestion()?.qty ?? 1);
      if (entry?.mods) { loadItems(entry.mods); st.showItems = true; }
    }
    st.view = "add";
    renderAdd(dir);
  }

  function hintHtml() {
    const s = !entry && suggestion();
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
    if (!t || !canAdd()) return "";
    if (isFree(st.day)) return "Es un día libre: se guarda, pero no cuenta en tu media";
    const others = getDay(st.day).entries.filter((e) => e.id !== entry?.id);
    const left = t.kcal - totals(others).kcal - cur().per.kcal * st.qty;
    if (!isToday) return left >= 0 ? `Ese día te quedarías ${kcalOf(left)} kcal por debajo de tu objetivo` : `Ese día quedarías ${kcalOf(-left)} kcal por encima`;
    return left >= 0 ? `Después te quedarán ${kcalOf(left)} kcal para hoy` : `Hoy quedarías ${kcalOf(-left)} kcal por encima`;
  }

  // ----- Cambiar cantidades, solo por esta vez -----
  const itemUnit = (it) => (it.portion ? pluralize(it.portion.label, it.qty) : it.unit);
  const itemKcal = (it) => `${kcalOf(it.include ? valuesOf(it).kcal : 0)} kcal`;
  function itemsHtml() {
    if (!st.showItems) return '<button class="btn btn--ghost btn--block" style="margin-top:16px" data-k="items">Cambiar cantidades</button>';
    return `
      <div class="group" style="margin-top:28px">
        <p class="group__label">Cantidades para 1 ración</p>
        <p class="group__hint">Cambia solo lo que hayas hecho distinto. La receta no se modifica: vale para esta vez.</p>
        <div class="mi-list">
          ${st.items.map((it, i) => `
            <div class="mi ${it.include ? "" : "is-off"}">
              <button class="mi__check" data-it-toggle="${i}" aria-pressed="${it.include}" aria-label="Lleva ${esc(it.name)}">${ICON_CHECK}</button>
              <div class="mi__text"><span class="mi__name">${esc(it.name)}</span><span class="mi__kcal" data-it-kcal="${i}">${itemKcal(it)}</span></div>
              <label class="mi__qty">
                <input data-it-qty="${i}" inputmode="decimal" value="${fmtQ(it.qty)}" ${it.include ? "" : "disabled"} aria-label="Cantidad de ${esc(it.name)}">
                <span data-it-unit="${i}">${esc(itemUnit(it))}</span>
              </label>
            </div>`).join("")}
        </div>
        <button class="link link--left" data-k="items-reset" ${mods() ? "" : 'style="display:none"'}>Volver a las cantidades de la receta</button>
      </div>`;
  }
  const paintItems = () => { root.querySelector("[data-items]").innerHTML = itemsHtml(); };

  function renderAdd(dir = 0) {
    const slots = slotsFor(getProfile()?.meals, getDay(st.day).entries);
    root.innerHTML = `
      ${st.direct ? top(ICON_CLOSE, "close", "Cerrar", `Añadir a <b>${slotLabel(st.slot)}</b>`, starHtml()) : top(ICON_BACK, "back", "Atrás", entry ? "Cambiar lo apuntado" : slot ? `Añadir a <b>${slotLabel(st.slot)}</b>` : "Añadir a mi día")}
      <div class="ob__body">
        <div class="ob__step ${dir > 0 ? "in-right" : ""}">
          <p class="eyebrow">${esc(r.name)}</p>
          <h1 class="h1">${entry || !isToday ? "¿Cuánto comiste?" : "¿Cuánto vas a comer?"}</h1>
          ${st.direct ? '<button class="link link--left" data-k="see">Ver la receta</button>' : ""}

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

          <div class="card nutri" data-nutri>${nutriFor(st.qty)}${nutri(st.qty, cur().per)}</div>
          <p class="nutri__extra" data-after>${afterHtml()}</p>
          <div data-items>${itemsHtml()}</div>
        </div>
      </div>
      <div class="ob__foot">
        <button class="btn btn--primary btn--block" data-k="add" ${canAdd() ? "" : "disabled"}>${entry ? "Guardar cambios" : `Añadir a ${slotLabel(st.slot).toLowerCase()}`}</button>
        ${entry ? `<button class="btn btn--text btn--block btn--danger" data-k="remove">Eliminar de ${slotLabel(entry.slot).toLowerCase()}</button>` : ""}
      </div>`;
  }

  // Solo los números, para no cerrar el teclado
  function refreshAdd() {
    root.querySelector("[data-unit]").textContent = servingsWord(st.qty);
    root.querySelector("[data-nutri]").innerHTML = nutriFor(st.qty) + nutri(st.qty, cur().per);
    root.querySelector("[data-hint]").innerHTML = hintHtml();
    root.querySelector("[data-after]").textContent = afterHtml();
    root.querySelector('[data-k="add"]').disabled = !canAdd();
    if (!st.showItems) return;
    st.items.forEach((it, i) => {
      root.querySelector(`[data-it-kcal="${i}"]`).textContent = itemKcal(it);
      root.querySelector(`[data-it-unit="${i}"]`).textContent = itemUnit(it);
    });
    root.querySelector('[data-k="items-reset"]').style.display = mods() ? "" : "none";
  }

  function add() {
    const f = recipeFood("r-" + r.id), c = cur();
    const fields = { foodId: f.id, name: f.name, per100: f.per100, unit: f.unit, qty: st.qty, portion: f.portions[0], slot: st.slot };
    pushRecent(fields); // en Recientes, la receta sin los cambios de esta vez
    const made = { ...fields, per100: c.per100, portion: { label: "ración", grams: c.grams }, mods: mods() || undefined };
    if (entry) {
      updateEntry(st.day, entry.id, made);
      close();
      onDone?.();
      return;
    }
    st.entryId = addEntry(st.day, made);
    // Si apunta un día pasado, lo que había entonces en casa ya no dice nada
    if (!isToday) return finish();
    // Solo preguntamos por lo que consta en su despensa
    const { pantry } = getKitchen();
    // (contando los equivalentes: si pedía yogur natural y tienes griego, pregunta por el griego)
    const { items } = availability(c);
    st.used = [...new Set(c.ings.map((it) => items[it.id].via || it.id))].filter((id) => pantry[id]);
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
    onAdded?.();
    onDone?.();
    showToast(`Añadido a ${slotLabel(st.slot).toLowerCase()}`, {
      action: "Deshacer",
      onAction: () => { removeEntry(st.day, st.entryId); undoKitchen?.(); onDone?.(); },
    });
  }

  root.addEventListener("input", (e) => {
    const i = e.target.dataset.itQty;
    if (i !== undefined) {
      st.items[i].qty = Math.max(0, num(e.target.value));
      return refreshAdd();
    }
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
    if (d.ing) {
      const i = Number(d.ing), box = root.querySelector("[data-ings]");
      if (!st.open.delete(i)) st.open.add(i);
      box.innerHTML = ingsHtml();
      return box.querySelector(`[data-ing="${i}"]`).focus({ preventScroll: true });
    }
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
    if (d.itToggle !== undefined) {
      const it = st.items[d.itToggle];
      it.include = !it.include;
      paintItems();
      return refreshAdd();
    }
    switch (d.k) {
      case "close": return close();
      case "buy": return buy();
      case "version": return editor(asDraft(r));
      case "edit": return editor(getDish(r.id));
      case "copy": return editor({ ...getDish(r.id), id: undefined, name: `${r.name} (copia)`.slice(0, 60) });
      case "delete": return removeDish(t);
      case "to-add": return startAdd();
      case "see": st.direct = false; st.view = "detail"; return renderDetail(1);
      case "fav": {
        const on = toggleFavorite(recipeFood("r-" + r.id));
        t.outerHTML = starHtml();
        onDone?.();
        return showToast(on ? "Añadido a favoritos" : "Quitado de favoritos", { duration: 2000 });
      }
      case "items": if (!st.items) loadItems(); st.showItems = true; return paintItems();
      case "items-reset": loadItems(); paintItems(); return refreshAdd();
      case "remove":
        if (!st.askRemove) { st.askRemove = true; t.textContent = "Toca otra vez para eliminar"; return; }
        removeEntry(st.day, entry.id);
        close();
        return onDone?.();
      case "back": st.view = "detail"; return renderDetail(-1);
      case "add": return canAdd() ? add() : undefined;
      case "finish": return finish(false);
      case "finish-save": return finish(true);
    }
  });

  if (st.direct) startAdd(); else renderDetail(1);
}
