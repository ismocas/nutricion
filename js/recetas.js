// Pantalla Recetas: buscador, filtros y lista por tipo de comida.
// Solo muestra lo que se puede cocinar con los utensilios marcados y sin las alergias del perfil.
import { MEALS, searchRecipes, kitchenReady, hiddenCount, cardLines } from "./recipes.js";
import { applyFilter, countActive, filterButton, activeHtml, removeFilter, openFilters, isNoCook, toggleNoCook } from "./filters.js";
import { getKitchen } from "./kitchen.js";
import { openKitchenSetup } from "./kitchensheet.js";
import { showToolsTab, showPantryTab } from "./cocina.js";
import { forToday, availability, missingText, hasPantry, joinWords } from "./recommend.js";
import { dishIcon, icons } from "./icons.js";
import { openRecipe } from "./recipesheet.js";
import { openDishEditor } from "./dishsheet.js";
import { getDishes } from "./mydishes.js";
import { intolerancesIn, intoleranceText } from "./intolerances.js";

const ICON_PLUS = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_SEARCH = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';

// Se conserva al cambiar de pestaña
const st = { query: "", mine: false, filter: {} };

// reason: motivo de la recomendación · extra: qué falta
const card = (r, { reason = "", extra = "" } = {}, warn = intoleranceText(intolerancesIn(r))) => `
  <button class="rc${reason ? " rc--pick" : ""}" data-action="rc-open" data-id="${r.id}">
    <span class="rc__icon">${dishIcon(r.icon)}</span>
    <span class="rc__text">
      ${reason ? `<span class="rc__why">${esc(reason)}</span>` : ""}
      <span class="rc__name">${esc(r.name)}${r.mine ? '<span class="tag">Tuyo</span>' : ""}${r.treat ? '<span class="tag">Capricho</span>' : ""}</span>
      ${cardLines(r).map((l) => `<span class="rc__meta">${esc(l)}</span>`).join("")}
      ${extra ? `<span class="rc__meta">${esc(extra)}</span>` : ""}
      ${warn ? `<span class="rc__note">${esc(warn)}</span>` : ""}
      ${r.without.length ? `<span class="rc__note">Hazla sin ${esc(joinWords(r.without))}</span>` : ""}
    </span>
  </button>`;

// Las 3 recomendadas para la próxima comida
function forTodayHtml() {
  const t = forToday();
  if (!t.picks.length) return "";
  const pantryOn = hasPantry();
  return `
    <section class="rc-today">
      <p class="eyebrow">${t.title}</p>
      <h2 class="h2">${t.sub}</h2>
      <div class="rc-list">${t.picks.map(({ r, a, reason }) => {
        const extra = pantryOn ? missingText(a) : "";
        return card(r, { reason, extra: extra === reason ? "" : extra });
      }).join("")}</div>
      ${pantryOn ? "" : `<p class="rc-hidden" style="margin-top:12px">Apunta lo que tienes en casa y te propondremos recetas que puedas hacer ya.</p>
      <button class="link" style="margin-top:6px" data-action="rc-pantry">Añadir ingredientes</button>`}
    </section>`;
}

// Todo el recetario, primero lo que puede hacer ya
const TIERS = ["Puedes hacerlas ya", "Te faltan 1 o 2 cosas", "Te faltan más cosas"];
function tiersHtml(list) {
  const rows = list.map((r) => ({ r, a: availability(r) }));
  return TIERS.map((title, i) => {
    const own = rows.filter((x) => x.a.tier === i).sort((x, y) => x.a.missing.length - y.a.missing.length);
    return own.length ? `<h2 class="res-head">${title}</h2><div class="rc-list">${own.map(({ r, a }) => card(r, { extra: i ? missingText(a) : "" })).join("")}</div>` : "";
  }).join("");
}

// Explica qué falta, para que nadie piense que el recetario es más pequeño
function hiddenHtml() {
  const h = hiddenCount();
  const n = (k) => `${k} ${k === 1 ? "receta" : "recetas"}`;
  const parts = [];
  if (h.tools) parts.push(`${n(h.tools)} por utensilios que no tienes`);
  if (h.allergies) parts.push(`${n(h.allergies)} por tus alergias`);
  if (h.diet) parts.push(`${n(h.diet)} por tu tipo de alimentación`);
  if (h.taste) parts.push(`${n(h.taste)} por alimentos que no quieres`);
  if (!parts.length) return "";
  return `
    <p class="rc-hidden">Hemos ocultado ${joinWords(parts)}.</p>
    ${h.tools ? '<button class="link" style="margin-top:6px" data-action="rc-tools">Revisar mis utensilios</button>' : ""}`;
}

function listHtml() {
  const list = applyFilter(searchRecipes(st), st.filter);
  const filtered = countActive(st.filter) > 0;
  if (!list.length) {
    const what = st.query.trim() ? `con «${esc(st.query.trim())}»` : filtered || st.mine ? "con esos filtros" : "que puedas hacer";
    return `<p class="sheet__hint">No hay recetas ${what}.</p>${hiddenHtml()}`;
  }
  const count = `<p class="kc-sum">${list.length} ${list.length === 1 ? "receta" : "recetas"}</p>`;
  const plain = !filtered && !st.mine && !st.query.trim();
  // En "Mis platos" no tiene sentido hablar de las recetas de la app que se ocultan
  if (st.mine) return `${count}<div class="rc-list">${list.map((r) => card(r, { extra: hasPantry() ? missingText(availability(r)) : "" })).join("")}</div>`;
  const top = plain ? forTodayHtml() + '<h2 class="h2 rc-all">Todas las recetas</h2>' : "";
  if (hasPantry()) return top + count + tiersHtml(list) + hiddenHtml();
  if (st.filter.meal?.length || st.query.trim()) return `${count}<div class="rc-list">${list.map((r) => card(r)).join("")}</div>${hiddenHtml()}`;
  // Sin despensa apuntada: por secciones, cada receta en su comida principal
  return top + count + MEALS.map((m) => {
    const own = list.filter((r) => r.meals[0] === m.id);
    return own.length ? `<h2 class="res-head">${m.plural}</h2><div class="rc-list">${own.map((r) => card(r)).join("")}</div>` : "";
  }).join("") + hiddenHtml();
}

// Sin utensilios configurados no se muestra ninguna receta
function gateHtml() {
  const done = getKitchen().setupDone;
  const v = done
    ? { title: "Marca tus utensilios", text: "No has marcado ninguno. Dinos cuáles tienes y te mostraremos solo las recetas que puedes hacer.", action: "rc-tools", btn: "Elegir utensilios", note: "" }
    : { title: "Configura tu cocina", text: "Para ver recetas, primero dinos qué utensilios tienes. Así solo te mostraremos las que puedes hacer en casa.", action: "rc-setup", btn: "Configurar mi cocina", note: "Son 3 pantallas, menos de un minuto." };
  return `
    <section class="empty">
      <div class="empty__icon">${icons.kitchen}</div>
      <p class="eyebrow">Antes de empezar</p>
      <h1 class="h1">${v.title}</h1>
      <p class="lead">${v.text}</p>
    </section>
    <div class="stack"><button class="btn btn--primary btn--block" data-action="${v.action}">${v.btn}</button></div>
    ${v.note ? `<p class="muted" style="text-align:center;margin-top:12px">${v.note}</p>` : ""}`;
}

// Filtrar y los atajos más usados
function barHtml() {
  const chip = (attr, label, on) => `<button class="chip" ${attr} aria-pressed="${on}">${label}</button>`;
  const meals = st.filter.meal || [];
  return `
    ${filterButton(st.filter, 'data-action="rc-filter"')}
    ${getDishes().length ? chip('data-action="rc-mine"', "Mis platos", st.mine) : ""}
    ${chip('data-action="rc-nocook"', "Sin cocinar", isNoCook(st.filter))}
    ${MEALS.map((m) => chip(`data-action="rc-meal" data-meal="${m.id}"`, m.plural, meals.includes(m.id))).join("")}`;
}

export function renderRecetas() {
  if (!kitchenReady()) return gateHtml();
  const hasMine = getDishes().length > 0;
  if (!hasMine) st.mine = false;
  return `
    <label class="search">${ICON_SEARCH}
      <input data-rc-search type="search" placeholder="Busca una receta o ingrediente" value="${esc(st.query)}" autocomplete="off" enterkeyhint="search">
    </label>
    <div class="catbar" data-rc-bar>${barHtml()}</div>
    <div data-rc-active>${activeHtml(st.filter, 'data-action="rc-unfilter" data-key')}</div>
    <button class="create-row rc-create" data-action="rc-create">
      <span class="food__add" aria-hidden="true">${ICON_PLUS}</span><span>Crear mi plato</span>
    </button>
    <div data-rc-list>${listHtml()}</div>`;
}

const refresh = () => { document.querySelector("[data-rc-list]").innerHTML = listHtml(); };
function setFilter(f) {
  st.filter = f;
  const bar = document.querySelector("[data-rc-bar]"), x = bar.scrollLeft;
  bar.innerHTML = barHtml();
  bar.scrollLeft = x;
  document.querySelector("[data-rc-active]").innerHTML = activeHtml(f, 'data-action="rc-unfilter" data-key');
  refresh();
}

// Al escribir solo se cambia la lista, para no perder el teclado
export function handleRecetasInput(el) {
  if (!el.matches("[data-rc-search]")) return;
  st.query = el.value;
  refresh();
}

export function handleRecetasAction(action, el, route) {
  switch (action) {
    case "rc-open": return openRecipe(el.dataset.id, { onDone: () => route({ keepScroll: true }) });
    case "rc-setup": return openKitchenSetup({ onDone: () => route() });
    case "rc-pantry": showPantryTab(); location.hash = "#/cocina"; return;
    case "rc-tools": showToolsTab(); location.hash = "#/cocina"; return;
    case "rc-filter": return openFilters({ filter: st.filter, list: searchRecipes(st), onApply: (f) => { setFilter(f); window.scrollTo(0, 0); } });
    case "rc-unfilter": return setFilter(removeFilter(st.filter, el.dataset.key));
    case "rc-nocook": return setFilter(toggleNoCook(st.filter));
    // Atajo: deja solo esa comida, o la quita si ya estaba
    case "rc-meal": {
      const { meal } = el.dataset, now = st.filter.meal || [];
      return setFilter({ ...st.filter, meal: now.length === 1 && now[0] === meal ? [] : [meal] });
    }
    case "rc-create": {
      const onDone = () => route({ keepScroll: true });
      return openDishEditor({ onSaved: (id) => { route(); openRecipe(id, { onDone }); } });
    }
    case "rc-mine":
      st.mine = !st.mine;
      el.setAttribute("aria-pressed", String(st.mine));
      return refresh();
  }
}
