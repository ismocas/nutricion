// Hoja a pantalla completa para apuntar comida:
//  - buscar (con pestañas Recetas · Recientes · Favoritos · Mis comidas)
//  - ficha de un alimento (cantidad, ración, franja, favorito)
//  - añadir una comida guardada ajustando cada ingrediente
//  - guardar una franja como comida
import { searchFoods, isCloseMatch, aliasFor, CATEGORIES, pluralize, getFood, saveCustomFood, deleteCustomFood, norm } from "./foods.js";
import { getDishes } from "./mydishes.js";
import { nameOnly, searchCatalog, namedItem, getKitchen } from "./kitchen.js";
import { replaceItem } from "./shopping.js";
import { addEntry, updateEntry, removeEntry, removeEntries, getDay, slotsFor, slotLabel, valuesOf, totals, amountText } from "./diary.js";
import { getProfile, fmt } from "./profile.js";
import { getRecents, pushRecent, lastUse, getFavorites, isFavorite, toggleFavorite, getMeals, getMeal, saveMeal, deleteMeal, foodFrom, forgetFood, refreshFoodRefs } from "./quick.js";
import { showToast } from "./toast.js";
import { myShops, productsReady, loadMyProducts, productsWaitText, searchProducts, shopOf, searchOnline, rememberWebFood } from "./products.js";
import { shopLabel } from "./shops.js";
import { openShopSheet } from "./shopsheet.js";
import { intolerancesIn, intolerancesInFood, intoleranceText, feelsBad, hasIntolerances } from "./intolerances.js";
import { getRecipe, searchRecipes, kitchenReady, mealLabel, cardLines } from "./recipes.js";
import { applyFilter, countActive, filterButton, activeHtml, removeFilter, openFilters, isNoCook, toggleNoCook } from "./filters.js";
import { availability, missingText, hasPantry, joinWords, SLOT_MEAL } from "./recommend.js";
import { openRecipe } from "./recipesheet.js";
import { openEatOut } from "./outsheet.js";
import { icons } from "./icons.js";
import { openDishEditor } from "./dishsheet.js";
import { openKitchenSetup } from "./kitchensheet.js";
import { showToolsTab } from "./cocina.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const r1 = (n) => Math.round(n * 10) / 10;

const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';
const ICON_STAR = '<svg viewBox="0 0 24 24"><path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6L12 16.6l-5 2.7.9-5.6-4-4 5.6-.8z"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m5.5 12.5 4 4 9-9"/></svg>';

const TABS = [
  { id: "recipes", label: "Recetas" },
  { id: "recent", label: "Recientes" },
  { id: "fav", label: "Favoritos" },
  { id: "meals", label: "Mis comidas" },
];

let root, s;

// ---------- Abrir / cerrar ----------
function mount() {
  root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
}

function close(changed) {
  const { prev, onDone } = s;
  root.remove();
  if (!document.querySelector(".ob")) document.body.classList.remove("ob-open");
  // Si debajo había otra hoja de comida (al crear un alimento para un plato), se sigue con ella
  if (prev?.root?.isConnected) ({ root, s } = prev);
  if (changed) onDone?.();
}

// Solo el formulario de alimento nuevo, encima de otra hoja (p. ej. al crear un plato)
// ownId: si viene de algo apuntado en Mi cocina solo con el nombre
export function openCreateFood({ name = "", ownId, onSaved }) {
  s = { view: "search", query: name, onSaved, prev: { root, s } };
  mount();
  openForm(null, { name, id: ownId });
}

export function openFoodSheet({ dayKey, slot, entryId, onDone }) {
  s = { dayKey, slot, view: "search", tab: "recipes", query: "", cat: null, shop: null, web: null, food: null, qty: 0, portionIdx: -1, editing: null, confirmDelete: false, onDone };
  // Los catálogos de tus súper se cargan en segundo plano (la primera vez tardan un poco)
  if (!productsReady()) loadMyProducts().then(() => { if (root?.isConnected && s.view === "search" && s.query.trim()) refreshResults(); });

  if (entryId) {
    const e = getDay(dayKey).entries.find((x) => x.id === entryId);
    if (!e) return;
    s.editing = e;
    s.slot = e.slot;
    setFood(foodFrom(e), { qty: e.qty, portion: e.portion });
    s.view = "detail";
  }
  mount();
  render(1);
}

export function openSaveMealSheet({ dayKey, slot, onDone }) {
  const entries = getDay(dayKey).entries.filter((e) => e.slot === slot && !e.out); // lo de fuera no se repite
  s = { dayKey, slot, view: "saveMeal", entries, mealName: "", onDone };
  mount();
  render(1);
}

// ---------- Vistas ----------
function render(dir = 0) {
  ({ search: renderSearch, detail: renderDetail, meal: renderMeal, saveMeal: renderSaveMeal, form: renderForm })[s.view](dir);
}

const top = (left, title, right = '<span class="ob__icon" style="visibility:hidden"></span>') => `
  <div class="ob__top">${left}<p class="sheet__title">${title}</p>${right}</div>`;
const btnClose = `<button class="ob__icon" data-a="close" aria-label="Cerrar">${ICON_CLOSE}</button>`;
const btnBack = `<button class="ob__icon" data-a="back" aria-label="Atrás">${ICON_BACK}</button>`;

// ----- Buscador -----
function renderSearch(dir) {
  root.innerHTML = `
    ${top(btnClose, `Añadir a <b>${slotLabel(s.slot)}</b>`)}
    <div class="sheet__search ${dir < 0 ? "in-left" : ""}">
      <label class="search">
        ${ICON_SEARCH}
        <input data-search type="search" placeholder="Busca una receta o un alimento" value="${esc(s.query)}" autocomplete="off" enterkeyhint="search">
      </label>
      <div class="catbar">
        <button class="chip" data-cat="" aria-pressed="${!s.cat && !s.shop}">Todos</button>
        ${myShops().map((id) => `<button class="chip chip--shop" data-shop-filter="${id}" aria-pressed="${s.shop === id}">${esc(shopLabel(id))}</button>`).join("")}
        ${CATEGORIES.map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${s.cat === c}">${esc(c)}</button>`).join("")}
      </div>
    </div>
    <div class="ob__body sheet__results" data-results>${resultsHtml()}</div>`;
}

// Etiqueta de la fila: "Tuyo" para los propios, el súper para los productos
function tagFor(foodOrId) {
  const f = typeof foodOrId === "string" ? (foodOrId.startsWith("c-") ? { custom: true } : getFood(foodOrId)) : foodOrId;
  if (!f) return "";
  if (f.custom) return "Tuyo";
  if (f.recipe) return f.mine ? "Tuyo" : "Receta";
  if (f.product) {
    const id = s?.shop && f.shops?.includes(s.shop) ? s.shop : shopOf(f);
    return id ? shopLabel(id) : "";
  }
  return "";
}
const foodRow = (attr, name, meta, tag = "") => `
  <button class="food" ${attr}>
    <span class="food__text">
      <span class="food__name">${esc(name)}${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</span>
      <span class="food__meta">${meta}</span>
    </span>
    <span class="food__add" aria-hidden="true">${ICON_PLUS}</span>
  </button>`;

const per100Meta = (f) => {
  const rec = String(f.foodId ?? f.id).startsWith("r-") && getFood(f.foodId ?? f.id);
  if (rec) {
    const v = valuesOf({ per100: rec.per100, qty: 1, portion: rec.portions[0] });
    return `${fmt(Math.round(v.kcal))} kcal · P ${fmt(Math.round(v.p))} · C ${fmt(Math.round(v.c))} · G ${fmt(Math.round(v.f))} <em>por ración</em>`;
  }
  const v = f.per100;
  return `${f.brand ? `${esc(f.brand)} · ` : ""}${fmt(v.kcal)} kcal · P ${fmt(v.p)} · C ${fmt(v.c)} · G ${fmt(v.f)} <em>por 100 ${f.unit || "g"}</em>`;
};

// Fila de una receta: al tocarla se abre (cómo se hace, ingredientes); con + se va directo a las raciones
const recipeRow = (id, name, meta, { tag = "", qty = "", notes = [] } = {}) => `
  <div class="food food--rec">
    <button class="food__open" data-recipe="${esc(id)}">
      <span class="food__text">
        <span class="food__name">${esc(name)}${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</span>
        <span class="food__meta">${meta}</span>
        ${notes.filter(Boolean).map((n) => `<span class="rc__note">${esc(n)}</span>`).join("")}
      </span>
    </button>
    <button class="food__plus" data-recipe-add="${esc(id)}" data-rqty="${qty}" aria-label="Añadir ${esc(name)}"><span class="food__add" aria-hidden="true">${ICON_PLUS}</span></button>
  </div>`;

function recipeCard(r, a) {
  const meta = cardLines(r).map(esc).join("<br>") + (a?.tier ? `<br>${esc(missingText(a))}` : "");
  return recipeRow(r.id, r.name, meta, {
    tag: r.mine ? "Tuyo" : r.treat ? "Capricho" : "",
    notes: [intoleranceText(intolerancesIn(r)), r.without.length ? `Hazla sin ${joinWords(r.without)}` : ""],
  });
}

// Id de la receta de algo apuntado, si aún existe
const recipeIdOf = (foodId) => (String(foodId).startsWith("r-") && getRecipe(foodId.slice(2)) ? foodId.slice(2) : null);

// La receta se abre encima; al añadirla se cierran las dos
function openRecipeFor(id, { direct = false, qty } = {}) {
  const me = root, mine = s;
  openRecipe(id, {
    dayKey: s.dayKey, slot: s.slot, direct, qty,
    onAdded: () => { if (me.isConnected && s === mine) close(false); },
    onDone: () => { mine.onDone?.(); if (me.isConnected && s === mine && s.view === "search") refreshResults(true); },
  });
}

// Restaurante, cumpleaños…: calorías aproximadas sin buscar nada
const eatOutRow = () => `
  <button class="out-row" data-a="eat-out">
    <span class="out-row__icon">${icons.out}</span>
    <span class="out-row__text"><b>Comida fuera</b><small>Calorías aproximadas, sin buscar platos</small></span>
    <span class="sl-plan__go" aria-hidden="true">›</span>
  </button>`;
const OUT_WORDS = ["fuera", "restaurante", "cumpleanos", "cumple", "boda", "banquete", "celebracion", "navidad", "nochebuena", "nochevieja", "comida fuera", "cena fuera"];
const asksOut = (q) => q.length >= 4 && OUT_WORDS.some((w) => w.startsWith(q));

const createRow = (label) => `
  <button class="create-row" data-a="create">
    <span class="food__add" aria-hidden="true">${ICON_PLUS}</span>
    <span>${label}</span>
  </button>`;

const rowOf = (f) => {
  const alias = aliasFor(f, s.query); // "Avecrem": por qué sale esta pastilla de caldo
  return foodRow(`data-food="${f.id}"`, f.name, (alias ? `${esc(alias)} · ` : "") + per100Meta(f), tagFor(f));
};
const sectionHead = (t) => `<p class="res-head">${t}</p>`;

function resultsHtml() {
  const q = s.query.trim();
  if (s.web) return webHtml();
  if (!q && !s.cat && !s.shop) return tabsHtml();

  // Filtro por un súper concreto
  if (s.shop) {
    if (!q) return `<p class="sheet__hint">Escribe para buscar entre los productos de ${esc(shopLabel(s.shop))}.</p>`;
    if (!productsReady()) return `<p class="sheet__hint">${productsWaitText()}</p>`;
    const list = searchProducts(q, { shop: s.shop, limit: 60 });
    return (list.length ? list.map(rowOf).join("")
      : `<p class="sheet__hint">No encontramos "${esc(q)}" en ${esc(shopLabel(s.shop))}.</p>`) + tailHtml(q);
  }

  // Categoría de alimentos básicos
  if (!q) return searchFoods("", { cat: s.cat }).map(rowOf).join("");

  const found = searchFoods(q, { cat: s.cat });
  // Primero las recetas (solo por su nombre) y después lo tuyo
  const words = norm(q).split(/\s+/);
  const recs = s.cat ? [] : recipesNamed(words);
  const mine = found.filter((f) => f.custom);
  // Lo que apuntó en Mi cocina solo con el nombre: al elegirlo se le piden las calorías
  const own = s.cat ? [] : nameOnly().filter((x) => words.every((w) => x._n.includes(w)));
  const basics = found.filter((f) => !f.custom);
  const prods = s.cat ? [] : searchProducts(q);
  const shopsChosen = myShops().length > 0;

  // Los básicos que mejor encajan van antes que los del súper; el resto, al final
  const top = prods.length ? basics.filter((f) => isCloseMatch(f, q)).slice(0, 6) : [];
  const rest = basics.filter((f) => !top.includes(f));

  let html = (!s.cat && asksOut(norm(q)) ? eatOutRow() : "") + recipesFoundHtml(recs) + (recs.length && (mine.length || own.length) ? sectionHead("Tus alimentos") : "") + mine.map(rowOf).join("") + own.map((x) => foodRow(`data-own="${esc(x.id)}"`, x.name, "Está en tu cocina, sin calorías todavía", "Tuyo")).join("") + spiceHint(q, found);
  if (top.length) html += sectionHead("Alimentos básicos") + top.map(rowOf).join("");
  if (prods.length) html += (basics.length ? sectionHead("En tus supermercados") : "") + prods.map(rowOf).join("");
  else if (!s.cat && shopsChosen && !productsReady()) html += `<p class="sheet__hint">${productsWaitText()}</p>`;
  if (rest.length) html += (prods.length || recs.length ? sectionHead(top.length ? "Más alimentos básicos" : "Alimentos básicos") : "") + rest.map(rowOf).join("");
  if (!html) html = `<p class="sheet__hint">No encontramos "${esc(q)}". Prueba con otra palabra más general, búscalo en internet o créalo tú.</p>`;
  if (!s.cat && !shopsChosen) html += `<button class="create-link" data-a="pick-shops">¿Quieres ver productos de tu súper? <b>Elegir supermercados</b></button>`;
  return html + tailHtml(q);
}

// ----- Recetas -----
// Las que se pueden enseñar: hasta configurar los utensilios, solo los platos propios
const recipesShown = (filter = {}) => (kitchenReady() ? searchRecipes(filter) : getDishes().map((d) => getRecipe(d.id)).filter((r) => !filter.meal || r.meals.includes(filter.meal)));

// Al buscar "arroz" solo salen las que lo llevan en el nombre, no todas las que lo usan
function recipesNamed(words) {
  return recipesShown().filter((r) => {
    const n = norm(r.name).split(/[^a-z0-9ñ]+/);
    return words.every((w) => n.some((x) => x.startsWith(w)));
  });
}
const RECIPES_MAX = 3;
function recipesFoundHtml(list) {
  if (!list.length) return "";
  const all = s.moreRecipes || list.length <= RECIPES_MAX + 1;
  return sectionHead("Recetas") + (all ? list : list.slice(0, RECIPES_MAX)).map((r) => recipeCard(r)).join("")
    + (all ? "" : `<button class="create-link" data-a="more-recipes"><b>Ver las ${list.length} recetas</b></button>`);
}

const onlySweets = (f) => f.meal?.length === 1 && f.meal[0] === "postre";

// Pestaña Recetas: las que encajan en esta comida, primero tus platos y lo que puede hacer ya
function recipesTabHtml() {
  const ready = kitchenReady();
  const meal = SLOT_MEAL[s.slot];
  const f = s.filter || {}, filtered = countActive(f) > 0;
  // Si no pide otra cosa, las de esta comida; los postres van aparte, al final
  const every = applyFilter(recipesShown(), f);
  const free = s.allMeals || f.meal?.length > 0;
  const list = free ? every : every.filter((r) => r.meals.includes(meal));
  const sweets = free || meal === "desayuno" ? [] : every.filter((r) => r.meals.includes("postre") && !r.meals.includes(meal));
  const mine = list.filter((r) => r.mine), app = list.filter((r) => !r.mine);
  const pantryOn = hasPantry();
  let html = ready ? `<div class="rec-filter">${filterButton(f, 'data-a="filter"')}<button class="chip" data-a="nocook" aria-pressed="${isNoCook(f)}">Sin cocinar</button>${meal === "desayuno" ? "" : `<button class="chip" data-a="sweets" aria-pressed="${onlySweets(f)}">Postres</button>`}</div>${activeHtml(f, "data-unfilter")}` : "";
  if (list.length || sweets.length) html += `<p class="rec-tip">Toca una receta para ver cómo se hace, o <b>+</b> para añadirla directamente.</p>`;
  if (mine.length) html += sectionHead("Tus platos") + mine.map((r) => recipeCard(r)).join("");
  if (ready && pantryOn) {
    const rows = app.map((r) => ({ r, a: availability(r) }));
    html += ["Puedes hacerlas ya", "Te faltan 1 o 2 cosas", "Te faltan más cosas"].map((title, i) => {
      const own = rows.filter((x) => x.a.tier === i).sort((x, y) => x.a.missing.length - y.a.missing.length);
      return own.length ? sectionHead(title) + own.map((x) => recipeCard(x.r, x.a)).join("") : "";
    }).join("");
  } else if (app.length) html += (mine.length ? sectionHead("Recetas de la app") : "") + app.map((r) => recipeCard(r)).join("");
  if (sweets.length) html += sectionHead("Postres") + sweets.map((r) => recipeCard(r, ready && pantryOn ? availability(r) : null)).join("");
  const create = createRow("¿No está tu plato? Crear mi plato").replace('data-a="create"', 'data-a="create-dish"');
  if (!ready) {
    const setup = getKitchen().setupDone;
    return `${html}<div class="card rec-gate">
      <p>${setup ? "Marca tus utensilios" : "Configura tu cocina"} y verás aquí las recetas de la app que puedes hacer en casa.</p>
      <button class="btn btn--ghost btn--block" data-a="${setup ? "tools" : "setup"}">${setup ? "Elegir utensilios" : "Configurar mi cocina"}</button>
    </div>${create}`;
  }
  if (!list.length && !sweets.length) html += `<p class="sheet__hint">No hay recetas ${filtered ? "con esos filtros" : s.allMeals ? "que puedas hacer" : "para esta comida"}.</p>`;
  const more = s.allMeals ? `Ver solo las de ${mealLabel(meal).toLowerCase()}` : "Ver también las de otras comidas";
  return `${html}${f.meal?.length ? "" : `<button class="create-link" data-a="all-meals"><b>${more}</b></button>`}${create}`;
}

// Las especias no están entre los alimentos: se explica por qué
function spiceHint(q, found) {
  const x = !s.cat && searchCatalog(q).find((i) => i.id.startsWith("k-") && isCloseMatch(i, q));
  // Con alimentos que encajan solo se dice si ha escrito justo esa especia ("sal") y ninguno se llama igual
  const same = (f) => norm(f.name).split(" (")[0] === norm(q);
  if (x && found.some((f) => isCloseMatch(f, q)) && (!same(x) || found.some(same))) return "";
  return x ? `<p class="sheet__hint">${esc(x.name)}: no hace falta apuntarlo. En la cantidad que se usa apenas suma calorías.</p>` : "";
}

const tailHtml = (q) => `
  <button class="create-row" data-a="web">
    <span class="food__add" aria-hidden="true">${ICON_SEARCH}</span>
    <span>Buscar «${esc(q)}» en internet</span>
  </button>
  ${createRow(`¿No lo encuentras? Crear «${esc(q)}»`).replace('class="create-row"', 'class="create-row create-row--plain"')}`;

// Resultados de internet
function webHtml() {
  const w = s.web;
  const back = `<button class="create-link create-link--left" data-a="web-back">‹ <b>Volver a los resultados</b></button>`;
  if (w.status === "loading") return back + '<p class="sheet__hint">Buscando en Open Food Facts…</p>';
  if (w.status === "error") return back + `<p class="sheet__hint">${w.busy
    ? "Open Food Facts está recibiendo muchas búsquedas. Espera un minuto y vuelve a intentarlo."
    : "No se pudo buscar. Comprueba tu conexión e inténtalo de nuevo."}</p>
    <button class="btn btn--ghost btn--block" data-a="web">Reintentar</button>`;
  if (!w.results.length) return back + `<p class="sheet__hint">Tampoco aparece en internet. Puedes crearlo tú con los datos de la etiqueta.</p>${createRow(`Crear «${esc(w.query)}»`)}`;
  return back + sectionHead(`En internet · ${w.results.length} resultados`)
    + w.results.map((f, i) => foodRow(`data-web="${i}"`, f.name, per100Meta(f), f.shops.length ? shopLabel(shopOf(f)) : "")).join("")
    + '<p class="sheet__hint"><small>Datos de Open Food Facts, aportados por la comunidad. Revísalos antes de añadir.</small></p>';
}

async function runWebSearch() {
  const query = s.query.trim();
  if (!query) return;
  s.web = { query, status: "loading", results: [] };
  refreshResults();
  try {
    const results = await searchOnline(query);
    if (s.web?.query !== query) return;
    s.web = { query, status: "done", results };
  } catch (err) {
    if (s.web?.query !== query) return;
    s.web = { query, status: "error", busy: err.message === "busy", results: [] };
  }
  if (root?.isConnected && s.view === "search") refreshResults();
}

function tabsHtml() {
  const tabs = `
    ${eatOutRow()}
    <div class="seg seg--4" role="tablist">
      ${TABS.map((t) => `<button class="seg__btn" role="tab" data-tab="${t.id}" aria-selected="${s.tab === t.id}">${t.label}</button>`).join("")}
    </div>`;

  if (s.tab === "recipes") return tabs + recipesTabHtml();
  let body = "";
  if (s.tab === "recent") {
    const list = getRecents();
    body = list.length
      ? list.map((r, i) => {
          const meta = `Última vez: ${esc(amountText(r))} · ${fmt(Math.round(valuesOf(r).kcal))} kcal`, rec = recipeIdOf(r.foodId);
          return rec ? recipeRow(rec, r.name, meta, { tag: tagFor(r.foodId), qty: r.qty }) : foodRow(`data-recent="${i}"`, r.name, meta, tagFor(r.foodId));
        }).join("")
      : '<p class="sheet__hint">Aquí aparecerán los alimentos que vayas apuntando.</p>';
  } else if (s.tab === "fav") {
    const list = getFavorites();
    body = list.length
      ? list.map((f) => {
          const rec = recipeIdOf(f.foodId);
          return rec ? recipeRow(rec, f.name, per100Meta(f), { tag: tagFor(f.foodId) }) : foodRow(`data-fav="${f.foodId}"`, f.name, per100Meta(f), tagFor(f.foodId));
        }).join("")
      : `<p class="sheet__hint">Toca la estrella en la ficha de un alimento para tenerlo siempre a mano.</p>`;
  } else {
    const list = getMeals();
    body = list.length
      ? list.map((m) => {
          const k = totals(m.items).kcal;
          return foodRow(`data-meal="${m.id}"`, m.name, `${m.items.length} alimentos · ${fmt(Math.round(k))} kcal`);
        }).join("")
      : `<p class="sheet__hint">Guarda una franja completa desde Hoy con «Guardar como comida» y aparecerá aquí para añadirla de un toque.</p>`;
  }
  return tabs + body + `<button class="create-link" data-a="create">¿No encuentras algo? <b>Crear alimento</b></button>`;
}

function refreshResults(keepScroll) {
  const box = root.querySelector("[data-results]"), y = box.scrollTop;
  box.innerHTML = resultsHtml();
  box.scrollTop = keepScroll === true ? y : 0;
}

// ----- Ficha de alimento -----
function setFood(food, preset) {
  s.food = food;
  s.confirmDelete = false;
  if (preset) {
    s.qty = preset.qty;
    if (preset.portion) {
      let idx = food.portions.findIndex((p) => p.label === preset.portion.label && p.grams === preset.portion.grams);
      if (idx < 0) { food.portions.push(preset.portion); idx = food.portions.length - 1; }
      s.portionIdx = idx;
    } else s.portionIdx = -1;
  } else if (food.product) {
    // Productos de súper: la ración si la hay; si no, 100 g (no el paquete entero)
    const idx = food.portions.findIndex((p) => p.label === "ración");
    s.portionIdx = idx; s.qty = idx >= 0 ? 1 : 100;
  } else if (food.portions.length) { s.portionIdx = 0; s.qty = 1; }
  else { s.portionIdx = -1; s.qty = 100; }
}

function openDetail(food, preset) {
  setFood(food, preset ?? lastUse(food.id));
  s.view = "detail";
  render(1);
}

const grams = () => (s.portionIdx >= 0 ? s.qty * s.food.portions[s.portionIdx].grams : s.qty);
const gramsHtml = () => (s.portionIdx >= 0 && !s.food.recipe ? `${fmt(r1(grams()))} ${s.food.unit}` : "&nbsp;");
const unitLabel = () => (s.portionIdx < 0 ? s.food.unit : pluralize(s.food.portions[s.portionIdx].label, s.qty));

function nutritionHtml() {
  const v = valuesOf({ per100: s.food.per100, qty: grams(), portion: null });
  return `
    <div class="nutri__kcal"><span>${fmt(Math.round(v.kcal))}</span> kcal</div>
    <div class="nutri__grid">
      <div><b>${fmt(r1(v.p))} g</b><small>Proteína</small></div>
      <div><b>${fmt(r1(v.c))} g</b><small>Carbohidratos</small></div>
      <div><b>${fmt(r1(v.f))} g</b><small>Grasas</small></div>
      <div><b>${fmt(r1(v.fi))} g</b><small>Fibra</small></div>
    </div>
    ${extraHtml(s.food.extra, grams() / 100)}`;
}

// Azúcares, saturadas y sal (solo informativo, si el alimento los tiene)
const EXTRA_LABELS = { sugar: "Azúcares", sat: "Saturadas", salt: "Sal" };
function extraHtml(extra, k) {
  const parts = Object.entries(extra || {}).filter(([key]) => EXTRA_LABELS[key])
    .map(([key, val]) => `${EXTRA_LABELS[key]} ${fmt(r1(val * k))} g`);
  return parts.length ? `<p class="nutri__extra">${parts.join(" · ")}</p>` : "";
}

// Aviso discreto de lo que le sienta mal. Nunca impide apuntarlo.
function badHtml(f) {
  const list = intolerancesInFood(f), text = intoleranceText(list);
  // De los productos y los alimentos propios solo conocemos el nombre
  const byName = f.product || f.custom;
  if (text) return `<p class="bad-note">${esc(text)}, que ${feelsBad(list)}.${byName ? " Lo deducimos del nombre: míralo en la etiqueta." : ""}</p>`;
  return byName && hasIntolerances() ? '<p class="bad-note bad-note--soft">No conocemos sus ingredientes: si algo te sienta mal, mira la etiqueta.</p>' : "";
}

function renderDetail(dir) {
  const f = s.food;
  const p = getProfile();
  const slots = slotsFor(p?.meals, getDay(s.dayKey).entries);
  const fav = isFavorite(f.id);
  // Las recetas solo se cuentan por raciones (su peso es en crudo y confundiría)
  const unitChips = f.recipe ? "" : [
    `<button class="chip" data-unit="-1" aria-pressed="${s.portionIdx < 0}">${f.unit}</button>`,
    ...f.portions.map((po, i) => `<button class="chip" data-unit="${i}" aria-pressed="${s.portionIdx === i}">${esc(po.label)} · ${fmt(po.grams)} ${f.unit}</button>`),
  ].join("");
  const star = `<button class="ob__icon star ${fav ? "is-on" : ""}" data-a="fav" aria-pressed="${fav}" aria-label="${fav ? "Quitar de favoritos" : "Añadir a favoritos"}">${ICON_STAR}</button>`;

  root.innerHTML = `
    ${top(s.editing ? btnClose : btnBack, s.editing ? "Editar alimento" : `Añadir a <b>${slotLabel(s.slot)}</b>`, star)}
    <div class="ob__body">
      <div class="ob__step ${dir > 0 ? "in-right" : ""}">
        ${f.custom || f.product
          ? `<p class="eyebrow">${tagFor(f) ? `<span class="tag tag--solo">${esc(tagFor(f))}</span>` : ""}${f.brand && f.brand.toLowerCase() !== tagFor(f).toLowerCase() ? ` ${esc(f.brand)}` : ""}</p>`
          : f.cat ? `<p class="eyebrow">${esc(f.cat)}</p>` : ""}
        <h1 class="h1">${esc(f.name)}</h1>
        ${f.custom && !s.editing ? '<button class="link link--left" data-a="edit-food">Editar alimento</button>' : ""}
        ${f.product && !s.editing ? '<button class="link link--left link--soft" data-a="fix-product">¿Algún dato mal? <b>Corregir</b></button>' : ""}
        ${badHtml(f)}

        <div class="amount">
          <button class="amount__step" data-step="-1" aria-label="Menos">−</button>
          <div class="amount__val">
            <input data-qty inputmode="decimal" value="${fmt(s.qty)}" aria-label="Cantidad">
            <span data-unit-label>${esc(unitLabel())}</span>
          </div>
          <button class="amount__step" data-step="1" aria-label="Más">+</button>
        </div>
        <p class="amount__grams" data-grams>${gramsHtml()}</p>
        <div class="chips chips--center">${unitChips}</div>

        <div class="card nutri" data-nutri>${nutritionHtml()}</div>

        <div class="group" style="margin-top:24px">
          <p class="group__label">Franja</p>
          <div class="chips">${slots.map((sl) => `<button class="chip" data-slot="${sl.id}" aria-pressed="${s.slot === sl.id}">${sl.label}</button>`).join("")}</div>
        </div>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="save" ${s.qty > 0 ? "" : "disabled"}>${s.editing ? "Guardar cambios" : `Añadir a ${slotLabel(s.slot).toLowerCase()}`}</button>
      ${s.editing ? `<button class="btn btn--text btn--block btn--danger" data-a="delete">${s.confirmDelete ? "Toca otra vez para eliminar" : "Eliminar de " + slotLabel(s.slot).toLowerCase()}</button>` : ""}
    </div>`;
}

// Actualiza solo los números (sin redibujar, para no cerrar el teclado)
function refreshDetail() {
  root.querySelector("[data-nutri]").innerHTML = nutritionHtml();
  root.querySelector("[data-unit-label]").textContent = unitLabel();
  root.querySelector("[data-grams]").innerHTML = gramsHtml();
  root.querySelector('[data-a="save"]').disabled = !(s.qty > 0);
}

// ----- Comida guardada (ajustable) -----
function openMeal(id) {
  const meal = getMeal(id);
  if (!meal) return;
  s.meal = meal;
  s.mealItems = meal.items.map((it) => ({ ...it, include: true }));
  s.confirmDelete = false;
  s.view = "meal";
  render(1);
}

const itemUnit = (it) => (it.portion ? pluralize(it.portion.label, it.qty) : it.unit || "g");

function mealTotalsHtml() {
  const t = totals(s.mealItems.filter((it) => it.include && it.qty > 0));
  return `
    <div class="nutri__kcal"><span>${fmt(Math.round(t.kcal))}</span> kcal</div>
    <p class="meal-sum">P ${fmt(Math.round(t.p))} g · C ${fmt(Math.round(t.c))} g · G ${fmt(Math.round(t.f))} g</p>`;
}

function mealItemBad(it) {
  const text = intoleranceText(intolerancesInFood({ ...getFood(it.foodId), id: it.foodId, name: it.name }));
  return text ? `<span class="rc__note">${esc(text)}</span>` : "";
}

function renderMeal(dir) {
  const count = s.mealItems.filter((it) => it.include && it.qty > 0).length;
  root.innerHTML = `
    ${top(btnBack, `Añadir a <b>${slotLabel(s.slot)}</b>`)}
    <div class="ob__body">
      <div class="ob__step ${dir > 0 ? "in-right" : ""}">
        <p class="eyebrow">Mis comidas</p>
        <h1 class="h1">${esc(s.meal.name)}</h1>
        <div class="card nutri" data-meal-total>${mealTotalsHtml()}</div>
        <p class="group__hint" style="margin-top:20px">Ajusta las cantidades si hoy no es exactamente igual. Los cambios solo se aplican a hoy.</p>
        <div class="mi-list">
          ${s.mealItems.map((it, i) => `
            <div class="mi ${it.include ? "" : "is-off"}">
              <button class="mi__check" data-mi-toggle="${i}" aria-pressed="${it.include}" aria-label="Incluir ${esc(it.name)}">${ICON_CHECK}</button>
              <div class="mi__text">
                <span class="mi__name">${esc(it.name)}</span>
                <span class="mi__kcal" data-mi-kcal="${i}">${fmt(Math.round(valuesOf(it).kcal))} kcal</span>
                ${mealItemBad(it)}
              </div>
              <label class="mi__qty">
                <input data-mi-qty="${i}" inputmode="decimal" value="${fmt(it.qty)}" ${it.include ? "" : "disabled"} aria-label="Cantidad de ${esc(it.name)}">
                <span data-mi-unit="${i}">${esc(itemUnit(it))}</span>
              </label>
            </div>`).join("")}
        </div>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="add-meal" ${count ? "" : "disabled"}>Añadir ${count} ${count === 1 ? "alimento" : "alimentos"} a ${slotLabel(s.slot).toLowerCase()}</button>
      <button class="btn btn--text btn--block btn--danger" data-a="delete-meal">${s.confirmDelete ? "Toca otra vez para borrar esta comida guardada" : "Borrar de «Mis comidas»"}</button>
    </div>`;
}

function refreshMeal() {
  root.querySelector("[data-meal-total]").innerHTML = mealTotalsHtml();
  s.mealItems.forEach((it, i) => {
    root.querySelector(`[data-mi-kcal="${i}"]`).textContent = `${fmt(Math.round(valuesOf(it).kcal))} kcal`;
    root.querySelector(`[data-mi-unit="${i}"]`).textContent = itemUnit(it);
  });
  const count = s.mealItems.filter((it) => it.include && it.qty > 0).length;
  const btn = root.querySelector('[data-a="add-meal"]');
  btn.disabled = !count;
  btn.textContent = `Añadir ${count} ${count === 1 ? "alimento" : "alimentos"} a ${slotLabel(s.slot).toLowerCase()}`;
}

// ----- Guardar franja como comida -----
function renderSaveMeal(dir) {
  const t = totals(s.entries);
  root.innerHTML = `
    ${top(btnClose, "Guardar comida")}
    <div class="ob__body">
      <div class="ob__step ${dir > 0 ? "in-right" : ""}">
        <p class="eyebrow">${slotLabel(s.slot)}</p>
        <h1 class="h1">Guardar como comida</h1>
        <p class="lead">Podrás volver a añadirla de un toque desde «Mis comidas», ajustando las cantidades si hace falta.</p>
        <label class="field" style="margin-top:24px">
          <span class="field__label">Nombre</span>
          <span class="field__box"><input data-meal-name maxlength="40" placeholder="Mi ${slotLabel(s.slot).toLowerCase()} de siempre" autocomplete="off"></span>
        </label>
        <div class="card" style="margin-top:8px">
          ${s.entries.map((e) => `
            <div class="list__row"><span>${esc(e.name)} · ${esc(amountText(e))}</span><b>${fmt(Math.round(valuesOf(e).kcal))} kcal</b></div>`).join("")}
          <div class="list__row"><span>Total</span><b class="copper">${fmt(Math.round(t.kcal))} kcal</b></div>
        </div>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="save-meal" disabled>Guardar</button>
    </div>`;
  setTimeout(() => root.querySelector("[data-meal-name]")?.focus(), 300);
}

// ----- Crear / editar alimento propio -----
const MACRO_FIELDS = [["kcal", "Kcal", "kcal"], ["p", "Proteína", "g"], ["c", "Carbohidratos", "g"], ["f", "Grasas", "g"], ["fi", "Fibra", "g"]];
const MORE_FIELDS = [["sugar", "Azúcares", "g"], ["sat", "Grasas saturadas", "g"], ["salt", "Sal", "g"]];
const blank = (v) => String(v ?? "").trim() === "";
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const dec = (v) => (v == null || v === "" ? "" : String(v).replace(".", ","));

// own: { name, id } si es algo de Mi cocina que aún no tenía calorías
function openForm(food, own) {
  s.ownId = own?.id || null;
  const F = food?.input
    ? { ...food.input, portions: (food.input.portions || []).map((p) => ({ ...p })) }
    : {
        name: food ? food.name : cap(own?.name || s.query.trim()), brand: food?.brand || "",
        basis: food?.unit === "ml" ? "100ml" : "100g", pLabel: "", pGrams: "", pUnit: "g",
        kcal: dec(food?.per100.kcal), p: dec(food?.per100.p), c: dec(food?.per100.c),
        f: dec(food?.per100.f), fi: dec(food?.per100.fi || ""),
        sugar: dec(food?.extra?.sugar), sat: dec(food?.extra?.sat), salt: dec(food?.extra?.salt),
        portions: food ? food.portions.map((p) => ({ ...p, grams: dec(p.grams) })) : [], showMore: false,
      };
  F.id = food?.id || null;
  F.confirmDelete = false;
  s.form = F;
  s.formFrom = s.view;
  s.view = "form";
  render(1);
}

const autoKcal = (F) => 4 * num(F.p) + 4 * num(F.c) + 9 * num(F.f) + 2 * num(F.fi);
const formValid = (F) => !blank(F.name) && !blank(F.p) && !blank(F.c) && !blank(F.f) && (F.basis !== "portion" || num(F.pGrams) > 0);

function formWarning(F) {
  if (blank(F.kcal) || blank(F.p) || blank(F.c) || blank(F.f)) return "";
  const a = autoKcal(F);
  if (Math.abs(num(F.kcal) - a) <= Math.max(20, a * 0.15)) return "";
  return `Las calorías no cuadran con los macros (deberían rondar las ${fmt(Math.round(a))} kcal). Revisa los números; puedes guardar igualmente.`;
}

function renderForm(dir) {
  const F = s.form;
  const per = perLabel(F);
  const fld = (key, label, unit, ph = "0") => `
    <label class="field">
      <span class="field__label">${label}</span>
      <span class="field__box"><input data-f="${key}" inputmode="decimal" value="${esc(F[key])}" placeholder="${ph}" autocomplete="off"><span class="field__unit">${unit}</span></span>
    </label>`;

  root.innerHTML = `
    ${top(`<button class="ob__icon" data-a="form-back" aria-label="Atrás">${ICON_BACK}</button>`, F.id ? "Editar alimento" : "Nuevo alimento")}
    <div class="ob__body">
      <div class="ob__step ${dir > 0 ? "in-right" : ""}">
        <p class="eyebrow">Mis alimentos</p>
        <h1 class="h1">${F.id ? "Editar alimento" : "Crear alimento"}</h1>
        <p class="lead">Copia los valores de la etiqueta del envase.</p>

        <div class="form-block">
          <label class="field">
            <span class="field__label">Nombre</span>
            <span class="field__box"><input data-f="name" value="${esc(F.name)}" placeholder="p. ej. Yogur proteico de fresa" maxlength="60" autocomplete="off"></span>
          </label>
          <label class="field">
            <span class="field__label">Marca <span class="field__hint">Opcional</span></span>
            <span class="field__box"><input data-f="brand" value="${esc(F.brand)}" placeholder="p. ej. Hacendado" maxlength="40" autocomplete="off"></span>
          </label>
        </div>

        <div class="group">
          <p class="group__label">La etiqueta da los valores por</p>
          <div class="seg">
            <button class="seg__btn" data-basis="100g" aria-selected="${F.basis === "100g"}">100 g</button>
            <button class="seg__btn" data-basis="100ml" aria-selected="${F.basis === "100ml"}">100 ml</button>
            <button class="seg__btn" data-basis="portion" aria-selected="${F.basis === "portion"}">Unidad</button>
          </div>
          ${F.basis === "portion" ? `
            <div class="form-grid">
              <label class="field">
                <span class="field__label">Nombre de la unidad</span>
                <span class="field__box"><input data-f="pLabel" value="${esc(F.pLabel)}" placeholder="barrita" maxlength="20" autocomplete="off"></span>
              </label>
              <label class="field">
                <span class="field__label">Peso
                  <span class="mini-seg">
                    <button data-punit="g" aria-pressed="${F.pUnit === "g"}">g</button><button data-punit="ml" aria-pressed="${F.pUnit === "ml"}">ml</button>
                  </span>
                </span>
                <span class="field__box"><input data-f="pGrams" inputmode="decimal" value="${esc(F.pGrams)}" placeholder="0" autocomplete="off"><span class="field__unit">${F.pUnit}</span></span>
              </label>
            </div>` : ""}
        </div>

        <div class="group">
          <p class="group__label" data-per-label>Valores por ${per}</p>
          <div class="form-grid">
            ${fld("kcal", "Calorías", "kcal", "Automático")}
            ${MACRO_FIELDS.slice(1).map(([k, l, u]) => fld(k, l + (k === "fi" ? ' <span class="field__hint">Opcional</span>' : ""), u)).join("")}
          </div>
          <p class="form-auto" data-kcal-auto></p>
          <p class="form-warn" data-form-warn></p>

          <button class="more-toggle" data-a="toggle-more" aria-expanded="${F.showMore}">
            Más información <span class="field__hint">Opcional</span><span class="more-toggle__chev">${F.showMore ? "−" : "+"}</span>
          </button>
          ${F.showMore ? `<div class="form-grid">${MORE_FIELDS.map(([k, l, u]) => fld(k, l, u)).join("")}</div>` : ""}
        </div>

        <div class="group">
          <p class="group__label">Raciones <span class="field__hint">Opcional</span></p>
          <p class="group__hint">Para apuntar «1 tarrina» o «1 rebanada» sin tener que pesar.</p>
          ${F.portions.map((p, i) => `
            <div class="portion-row">
              <span class="field__box"><input data-fp-label="${i}" value="${esc(p.label)}" placeholder="tarrina" maxlength="20" autocomplete="off"></span>
              <span class="field__box portion-row__g"><input data-fp-grams="${i}" inputmode="decimal" value="${esc(p.grams)}" placeholder="0" autocomplete="off"><span class="field__unit">${F.basis === "100ml" ? "ml" : "g"}</span></span>
              <button class="ob__icon" data-a="rm-portion" data-i="${i}" aria-label="Quitar ración">${ICON_CLOSE}</button>
            </div>`).join("")}
          <button class="create-link create-link--left" data-a="add-portion"><b>+ Añadir ración</b></button>
        </div>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="save-form">Guardar alimento</button>
      ${F.id ? `<button class="btn btn--text btn--block btn--danger" data-a="delete-food">${F.confirmDelete ? "Toca otra vez para borrar este alimento" : "Borrar alimento"}</button>` : ""}
    </div>`;
  refreshForm();
}

function perLabel(F) {
  if (F.basis === "100ml") return "100 ml";
  if (F.basis !== "portion") return "100 g";
  const unit = blank(F.pLabel) ? "unidad" : esc(F.pLabel.trim());
  return num(F.pGrams) > 0 ? `${unit} (${fmt(num(F.pGrams))} ${F.pUnit})` : unit;
}

function refreshForm() {
  const F = s.form;
  root.querySelector("[data-per-label]").innerHTML = `Valores por ${perLabel(F)}`;
  root.querySelector('[data-a="save-form"]').disabled = !formValid(F);
  root.querySelector("[data-form-warn]").textContent = formWarning(F);
  const auto = root.querySelector("[data-kcal-auto]");
  auto.textContent = blank(F.kcal) && !blank(F.p) && !blank(F.c) && !blank(F.f)
    ? `Calorías calculadas: ${fmt(Math.round(autoKcal(F)))} kcal` : "";
}

function saveForm() {
  const F = s.form;
  if (!formValid(F)) return;
  const factor = F.basis === "portion" ? 100 / num(F.pGrams) : 1;
  const r2 = (n) => Math.round(n * 100) / 100;
  const v = (x) => r2(Math.max(0, num(x)) * factor);
  const per100 = {
    kcal: r2((blank(F.kcal) ? autoKcal(F) : Math.max(0, num(F.kcal))) * factor),
    p: v(F.p), c: v(F.c), f: v(F.f), fi: v(F.fi),
  };
  const extra = {};
  MORE_FIELDS.forEach(([k]) => { if (!blank(F[k])) extra[k] = v(F[k]); });
  const unit = F.basis === "100ml" ? "ml" : F.basis === "portion" ? F.pUnit : "g";
  const portions = [];
  if (F.basis === "portion") portions.push({ label: F.pLabel.trim() || "unidad", grams: num(F.pGrams) });
  F.portions.forEach((p) => { if (!blank(p.label) && num(p.grams) > 0) portions.push({ label: p.label.trim(), grams: num(p.grams) }); });

  const { id: _id, confirmDelete: _c, ...input } = F;
  const id = saveCustomFood({
    id: F.id || undefined,
    name: cap(F.name.trim()),
    brand: F.brand.trim(),
    per100, extra, unit, portions, input,
  });
  if (F.id) refreshFoodRefs(getFood(id));
  // Si estaba en Mi cocina solo con el nombre, pasa a ser este alimento
  else replaceItem(s.ownId || namedItem(F.name).id, id);
  showToast(F.id ? "Alimento actualizado" : "Alimento creado", { duration: 2000 });
  if (s.onSaved) { const { onSaved } = s; close(false); return onSaved(getFood(id)); }
  // Al crearlo, la unidad propia queda seleccionada por defecto
  const food = foodFrom({ foodId: id });
  openDetail(food, F.id ? lastUse(id) : (portions.length ? { qty: 1, portion: portions[0] } : { qty: 100, portion: null }));
}

// ---------- Eventos ----------
function onInput(e) {
  const t = e.target;
  if (s.view === "form") {
    if (t.dataset.f) s.form[t.dataset.f] = t.value;
    if (t.dataset.fpLabel !== undefined) s.form.portions[Number(t.dataset.fpLabel)].label = t.value;
    if (t.dataset.fpGrams !== undefined) s.form.portions[Number(t.dataset.fpGrams)].grams = t.value;
    return refreshForm();
  }
  if (t.matches("[data-search]")) { s.query = t.value; s.web = null; s.moreRecipes = false; return refreshResults(); }
  if (t.matches("[data-qty]")) { s.qty = Math.max(0, num(t.value)); return refreshDetail(); }
  if (t.dataset.miQty !== undefined) {
    s.mealItems[Number(t.dataset.miQty)].qty = Math.max(0, num(t.value));
    return refreshMeal();
  }
  if (t.matches("[data-meal-name]")) {
    s.mealName = t.value.trim();
    root.querySelector('[data-a="save-meal"]').disabled = !s.mealName;
  }
}

function onClick(e) {
  const t = e.target.closest("button");
  if (!t || !root.contains(t)) return;
  const d = t.dataset;

  // Formulario de alimento propio
  if (s.view === "form") {
    const F = s.form;
    const rerender = () => { const y = root.querySelector(".ob__body").scrollTop; renderForm(0); root.querySelector(".ob__body").scrollTop = y; };
    if (d.basis) { F.basis = d.basis; return rerender(); }
    if (d.punit) { F.pUnit = d.punit; return rerender(); }
    switch (d.a) {
      case "toggle-more": F.showMore = !F.showMore; return rerender();
      case "add-portion": F.portions.push({ label: "", grams: "" }); rerender(); return root.querySelector(`[data-fp-label="${F.portions.length - 1}"]`)?.focus();
      case "rm-portion": F.portions.splice(Number(d.i), 1); return rerender();
      case "save-form": return saveForm();
      case "delete-food":
        if (!F.confirmDelete) { F.confirmDelete = true; return rerender(); }
        deleteCustomFood(F.id);
        forgetFood(F.id);
        s.view = "search";
        showToast("Alimento borrado", { duration: 2000 });
        return render(-1);
      case "form-back":
        if (s.onSaved) return close(false);
        s.view = s.formFrom === "detail" ? "detail" : "search";
        return render(-1);
    }
    return;
  }

  // Recetas
  if (d.recipe) return openRecipeFor(d.recipe);
  if (d.recipeAdd) return openRecipeFor(d.recipeAdd, { direct: true, qty: Number(d.rqty) || undefined });
  if (d.a === "eat-out") {
    const me = root, mine = s;
    return openEatOut({ dayKey: s.dayKey, slot: s.slot, onDone: s.onDone, onAdded: () => { if (me.isConnected && s === mine) close(false); } });
  }
  if (d.a === "more-recipes") { s.moreRecipes = true; return refreshResults(true); }
  if (d.a === "filter") return openFilters({ filter: s.filter || {}, list: recipesShown(), onApply: (f) => { s.filter = f; refreshResults(); } });
  if (d.a === "nocook") { s.filter = toggleNoCook(s.filter || {}); return refreshResults(); }
  if (d.a === "sweets") { const f = s.filter || {}; s.filter = { ...f, meal: onlySweets(f) ? [] : ["postre"] }; return refreshResults(); }
  if (d.unfilter !== undefined) { s.filter = removeFilter(s.filter, d.unfilter); return refreshResults(); }
  if (d.a === "all-meals") { s.allMeals = !s.allMeals; return refreshResults(); }
  if (d.a === "create-dish") {
    const mine = s;
    return openDishEditor({ draft: { name: "", meals: [SLOT_MEAL[s.slot]], items: [] }, onSaved: (id) => { mine.onDone?.(); refreshResults(); openRecipeFor(id, { direct: true }); } });
  }
  if (d.a === "setup") return openKitchenSetup({ onDone: () => { if (root.isConnected) refreshResults(); } });
  if (d.a === "tools") { close(false); showToolsTab(); location.hash = "#/cocina"; return; }

  // Buscador
  if (d.food) return openDetail(foodFrom({ foodId: d.food }));
  if (d.own) return openForm(null, nameOnly().find((x) => x.id === d.own));
  if (d.a === "create") return openForm(null);
  if (d.a === "edit-food") return openForm(getFood(s.food.id));
  if (d.a === "fix-product") {
    // Copia el producto a "Mis alimentos" para poder corregirlo
    return openForm({ ...s.food, id: null, custom: false });
  }
  if (d.a === "web") return runWebSearch();
  if (d.a === "web-back") { s.web = null; return refreshResults(); }
  if (d.web !== undefined) {
    const f = s.web.results[Number(d.web)];
    rememberWebFood(f);
    return openDetail({ ...f, portions: [...f.portions] });
  }
  if (d.a === "pick-shops") {
    return openShopSheet({ onDone: () => loadMyProducts().then(() => { if (root?.isConnected) render(0); }) });
  }
  if (d.shopFilter) {
    s.shop = s.shop === d.shopFilter ? null : d.shopFilter;
    s.cat = null;
    root.querySelectorAll("[data-cat], [data-shop-filter]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.shopFilter ? b.dataset.shopFilter === s.shop : b.dataset.cat === "" && !s.shop)));
    refreshResults();
    t.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    return;
  }
  if (d.recent !== undefined) {
    const r = getRecents()[Number(d.recent)];
    return openDetail(foodFrom(r), { qty: r.qty, portion: r.portion });
  }
  if (d.fav) return openDetail(foodFrom(getFavorites().find((f) => f.foodId === d.fav)));
  if (d.meal) return openMeal(d.meal);
  if (d.tab) { s.tab = d.tab; return refreshResults(); }
  if (d.cat !== undefined) {
    s.cat = d.cat || null;
    s.shop = null;
    root.querySelectorAll("[data-cat], [data-shop-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
    refreshResults();
    t.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    return;
  }

  // Ficha
  if (d.unit !== undefined) {
    const idx = Number(d.unit);
    if (idx === s.portionIdx) return;
    const g = grams();
    s.portionIdx = idx;
    s.qty = idx < 0 ? Math.round(g) : Math.max(0.5, Math.round((g / s.food.portions[idx].grams) * 2) / 2);
    return renderDetail(0);
  }
  if (d.step) {
    const step = s.portionIdx >= 0 ? 0.5 : (s.food.unit === "ml" ? 25 : 10);
    s.qty = Math.max(0, r1(s.qty + Number(d.step) * step));
    root.querySelector("[data-qty]").value = fmt(s.qty);
    return refreshDetail();
  }
  if (d.slot) { s.slot = d.slot; return renderDetail(0); }

  // Comida guardada
  if (d.miToggle !== undefined) {
    const it = s.mealItems[Number(d.miToggle)];
    it.include = !it.include;
    const y = root.querySelector(".ob__body").scrollTop;
    renderMeal(0);
    root.querySelector(".ob__body").scrollTop = y;
    return;
  }

  switch (d.a) {
    case "close": return close(false);
    case "back":
      s.view = "search";
      return render(-1);
    case "fav": {
      const on = toggleFavorite(s.food);
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-pressed", String(on));
      t.setAttribute("aria-label", on ? "Quitar de favoritos" : "Añadir a favoritos");
      showToast(on ? "Añadido a favoritos" : "Quitado de favoritos", { duration: 2000 });
      return;
    }
    case "save": return saveFood();
    case "delete":
      if (!s.confirmDelete) { s.confirmDelete = true; return renderDetail(0); }
      removeEntry(s.dayKey, s.editing.id);
      return close(true);
    case "add-meal": return addMeal();
    case "delete-meal":
      if (!s.confirmDelete) { s.confirmDelete = true; return renderMeal(0); }
      deleteMeal(s.meal.id);
      s.view = "search";
      s.tab = "meals";
      showToast("Comida borrada de «Mis comidas»", { duration: 2500 });
      return render(-1);
    case "save-meal": {
      if (!s.mealName) return;
      saveMeal(s.mealName, s.entries);
      close(false);
      return showToast(`Guardada en «Mis comidas»`, { duration: 2500 });
    }
  }
}

// ---------- Guardar ----------
function saveFood() {
  if (!(s.qty > 0)) return;
  const f = s.food;
  const entry = {
    foodId: f.id,
    name: f.name,
    per100: f.per100,
    unit: f.unit,
    qty: s.qty,
    portion: s.portionIdx >= 0 ? f.portions[s.portionIdx] : null,
    slot: s.slot,
  };
  pushRecent(entry);
  if (s.editing) {
    updateEntry(s.dayKey, s.editing.id, entry);
    return close(true);
  }
  const id = addEntry(s.dayKey, entry);
  const { dayKey, onDone } = s;
  close(true);
  showToast(`Añadido a ${slotLabel(entry.slot).toLowerCase()}`, {
    action: "Deshacer",
    onAction: () => { removeEntry(dayKey, id); onDone?.(); },
  });
}

function addMeal() {
  const items = s.mealItems.filter((it) => it.include && it.qty > 0);
  if (!items.length) return;
  const ids = items.map((it) => {
    const entry = { foodId: it.foodId, name: it.name, per100: it.per100, unit: it.unit, qty: it.qty, portion: it.portion, slot: s.slot };
    pushRecent(entry);
    return addEntry(s.dayKey, { ...entry, mods: it.mods });
  });
  const { dayKey, onDone, slot } = s;
  close(true);
  showToast(`${ids.length} ${ids.length === 1 ? "alimento añadido" : "alimentos añadidos"} a ${slotLabel(slot).toLowerCase()}`, {
    action: "Deshacer",
    onAction: () => { removeEntries(dayKey, ids); onDone?.(); },
  });
}
