// "Crear mi plato": 1) nombre y tipo  2) ingredientes  3) raciones y preparación.
// También edita y duplica platos propios y parte de una receta de la app ("Hacer mi versión").
import { MEALS } from "./recipes.js";
import { saveDish, dishTotals } from "./mydishes.js";
import { getFood, searchFoods, aliasFor, pluralize } from "./foods.js";
import { searchProducts, productsReady, loadMyProducts, shopOf } from "./products.js";
import { shopLabel } from "./shops.js";
import { searchCatalog, ingredient, nameOnly } from "./kitchen.js";
import { valuesOf } from "./diary.js";
import { refreshFoodRefs } from "./quick.js";
import { openCreateFood } from "./foodsheet.js";
import { fmt } from "./profile.js";
import { showToast } from "./toast.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const fq = (n) => String(r2(n)).replace(".", ","); // cantidades: 0,25 no debe verse como 0,3
const kc = (n) => fmt(Math.round(n));

const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';

const STEPS = ["basics", "ings", "yield"];
const MAX_SERVES = 20;

// draft: plato con el que empezar (con id si se está editando). onSaved(id)
export function openDishEditor({ draft, onSaved } = {}) {
  const d = {
    id: draft?.id, from: draft?.from, name: draft?.name || "", icon: draft?.icon, meals: [...(draft?.meals || [])],
    serves: draft?.serves || 1, min: draft?.min ? String(draft.min) : "", steps: (draft?.steps || []).join("\n\n"),
    items: (draft?.items || []).map((i) => ({ ...i })),
  };
  const st = { view: "basics", query: "", pick: null, dirty: false, askClose: false };
  const verb = d.id ? "Editar plato" : draft?.items?.length ? "Mi versión" : "Crear mi plato";

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const $ = (q) => root.querySelector(q);

  if (!productsReady()) loadMyProducts().then(() => { if (root.isConnected && st.view === "search") refreshResults(); });

  function close() {
    root.remove();
    if (!document.querySelector(".ob")) document.body.classList.remove("ob-open");
  }

  // ---------- Piezas ----------
  const top = (first) => `
    <div class="ob__top">
      <button class="ob__icon" data-k="${first ? "close" : "back"}" aria-label="${first ? "Cerrar" : "Atrás"}">${first ? ICON_CLOSE : ICON_BACK}</button>
      ${STEPS.includes(st.view)
        ? `<div class="ob__progress"><span style="width:${((STEPS.indexOf(st.view) + 1) / STEPS.length) * 100}%"></span></div>`
        : `<p class="sheet__title">Añadir ingrediente</p>`}
      ${first ? '<span class="ob__icon" style="visibility:hidden"></span>' : `<button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button>`}
    </div>`;
  const page = (dir, body, foot) => `
    ${top(st.view === "basics")}
    <div class="ob__body"><div class="ob__step ${dir < 0 ? "in-left" : dir > 0 ? "in-right" : ""}">${body}</div></div>
    ${foot ? `<div class="ob__foot">${foot}</div>` : ""}`;
  const next = (label, ok) => `<button class="btn btn--primary btn--block" data-k="next" ${ok ? "" : "disabled"}>${label}</button>`;

  const valid = {
    basics: () => d.name.trim() && d.meals.length > 0,
    ings: () => dishTotals(d.items).total.kcal > 0,
    yield: () => d.serves >= 1,
  };

  function go(view, dir = 1) {
    st.view = view;
    ({ basics: renderBasics, ings: renderIngs, yield: renderYield, search: renderSearch, amount: renderAmount })[view](dir);
  }

  // ---------- 1. Nombre y tipo ----------
  function renderBasics(dir) {
    root.innerHTML = page(dir, `
      <p class="eyebrow">${verb}</p>
      <h1 class="h1">¿Qué plato es?</h1>
      <label class="field" style="margin-top:24px">
        <span class="field__label">Nombre</span>
        <span class="field__box"><input data-f="name" value="${esc(d.name)}" placeholder="p. ej. Lentejas de casa" maxlength="60" autocomplete="off"></span>
      </label>
      <div class="group">
        <p class="group__label">¿Cuándo lo sueles comer?</p>
        <p class="group__hint">Puedes elegir más de uno.</p>
        <div class="chips">${MEALS.map((m) => `<button class="chip" data-meal="${m.id}" aria-pressed="${d.meals.includes(m.id)}">${m.label}</button>`).join("")}</div>
      </div>`, next("Continuar", valid.basics()));
  }

  // ---------- 2. Ingredientes ----------
  const totalHtml = () => `
    <div class="nutri__kcal"><span>${kc(dishTotals(d.items).total.kcal)}</span> kcal</div>
    <p class="meal-sum">El plato entero, con todos los ingredientes</p>`;
  const itemUnit = (it) => (it.portion ? pluralize(it.portion.label, it.qty) : it.unit);

  function renderIngs(dir) {
    root.innerHTML = page(dir, `
      <p class="eyebrow">${esc(d.name.trim())}</p>
      <h1 class="h1">¿Qué lleva?</h1>
      <p class="lead">Pon todo lo que echas en la olla o la sartén, no solo lo de tu plato. Si pesas algo, mejor en crudo.</p>
      ${d.items.length ? `
        <div class="card nutri" data-total>${totalHtml()}</div>
        <div class="mi-list" style="margin-top:16px">
          ${d.items.map((it, i) => `
            <div class="mi">
              <button class="mi__text mi__text--btn" data-edit="${i}" aria-label="Cambiar ${esc(it.name)}">
                <span class="mi__name">${esc(it.name)}</span>
                <span class="mi__kcal" data-kcal="${i}">${it.text ? "Sin calorías que contar" : `${kc(valuesOf(it).kcal)} kcal`}</span>
              </button>
              ${it.text ? `<span class="mi__free">${esc(it.text)}</span>` : `
                <label class="mi__qty">
                  <input data-qty-of="${i}" inputmode="decimal" value="${fq(it.qty)}" aria-label="Cantidad de ${esc(it.name)}">
                  <span data-unit-of="${i}">${esc(itemUnit(it))}</span>
                </label>`}
              <button class="mi__del" data-del="${i}" aria-label="Quitar ${esc(it.name)}">${ICON_CLOSE}</button>
            </div>`).join("")}
        </div>` : ""}
      <button class="create-row" data-k="search">
        <span class="food__add" aria-hidden="true">${ICON_PLUS}</span><span>Añadir ingrediente</span>
      </button>`, next("Continuar", valid.ings()));
  }

  function refreshIngs() {
    $("[data-total]").innerHTML = totalHtml();
    d.items.forEach((it, i) => {
      if (it.text) return;
      $(`[data-kcal="${i}"]`).textContent = `${kc(valuesOf(it).kcal)} kcal`;
      $(`[data-unit-of="${i}"]`).textContent = itemUnit(it);
    });
    $('[data-k="next"]').disabled = !valid.ings();
  }

  // ----- Buscar ingrediente -----
  function renderSearch(dir) {
    root.innerHTML = `
      ${top(false)}
      <div class="sheet__search ${dir < 0 ? "in-left" : ""}">
        <label class="search">${ICON_SEARCH}<input data-search type="search" placeholder="Busca un ingrediente" value="${esc(st.query)}" autocomplete="off" enterkeyhint="search"></label>
      </div>
      <div class="ob__body sheet__results" data-results>${resultsHtml()}</div>`;
    setTimeout(() => $("[data-search]")?.focus(), 300);
  }

  const row = (f, meta, tag = "") => `
    <button class="food" data-food="${esc(f.id)}">
      <span class="food__text">
        <span class="food__name">${esc(f.name)}${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</span>
        <span class="food__meta">${meta}</span>
      </span>
      <span class="food__add" aria-hidden="true">${ICON_PLUS}</span>
    </button>`;
  const also = (x) => { const a = aliasFor(x, st.query); return a ? `${esc(a)} · ` : ""; };
  const foodMeta = (f) => `${also(f)}${f.brand ? `${esc(f.brand)} · ` : ""}${fmt(f.per100.kcal)} kcal <em>por 100 ${f.unit}</em>`;
  const head = (t) => `<p class="res-head">${t}</p>`;

  function resultsHtml() {
    const q = st.query.trim();
    if (!q) return '<p class="sheet__hint">Busca entre alimentos básicos, tus alimentos y los productos de tu súper.</p>';
    const foods = searchFoods(q);
    // Si hay un alimento que se llama igual ("Mostaza"), basta con ese, que sí tiene calorías
    const named = new Set(foods.map((f) => f.name.replace(/\s*\(.*?\)/g, "").toLowerCase()));
    const spices = searchCatalog(q).filter((x) => x.id.startsWith("k-") && !named.has(x.name.toLowerCase()));
    const own = searchCatalog(q).filter((x) => x.id.startsWith("n-"));
    const prods = searchProducts(q, { limit: 15 });
    const create = `
      <button class="create-row create-row--plain" data-k="create">
        <span class="food__add" aria-hidden="true">${ICON_PLUS}</span><span>¿No lo encuentras? Crear «${esc(q)}»</span>
      </button>`;
    if (!foods.length && !spices.length && !prods.length && !own.length) return `<p class="sheet__hint">No encontramos «${esc(q)}». Prueba con otra palabra o créalo tú.</p>${create}`;
    return own.map((x) => row(x, "Está en tu cocina, sin calorías todavía", "Tuyo")).join("")
      + foods.map((f) => row(f, foodMeta(f), f.custom ? "Tuyo" : "")).join("")
      + spices.map((x) => row(x, `${also(x)}Al gusto, sin calorías que contar`)).join("")
      + (prods.length ? head("En tus supermercados") + prods.map((f) => row(f, foodMeta(f), shopOf(f) ? shopLabel(shopOf(f)) : "")).join("") : "")
      + create;
  }
  function refreshResults() { const b = $("[data-results]"); b.innerHTML = resultsHtml(); b.scrollTop = 0; }

  function pickFood(id) {
    if (id.startsWith("n-")) {
      return openCreateFood({ name: nameOnly().find((x) => x.id === id).name, ownId: id, onSaved: (food) => pickFood(food.id) });
    }
    st.dirty = true;
    if (id.startsWith("k-")) {
      if (!d.items.some((i) => i.foodId === id)) {
        d.items.push({ foodId: id, name: ingredient(id).name, text: "al gusto" });
      }
      st.query = "";
      return go("ings", -1);
    }
    const f = getFood(id);
    const portions = f.portions.map((p) => ({ ...p }));
    // Los productos, en gramos: su "ración" es la de la etiqueta y para cocinar confunde
    const portion = f.product ? null : portions[0] || null;
    st.pick = { index: -1, portions, item: { foodId: f.id, name: f.name, per100: f.per100, unit: f.unit, portion, qty: portion ? 1 : 100 } };
    go("amount");
  }

  // ----- Cantidad de un ingrediente -----
  const pickKcal = () => `${kc(valuesOf(st.pick.item).kcal)}`;
  const pickGrams = () => { const { item: it } = st.pick; return it.portion ? `${fmt(r1(it.qty * it.portion.grams))} ${it.unit}` : "&nbsp;"; };

  function renderAmount(dir) {
    const { item: it, portions, index } = st.pick;
    const same = (p) => it.portion && it.portion.label === p.label && it.portion.grams === p.grams;
    root.innerHTML = page(dir, `
      <h1 class="h1">${esc(it.name)}</h1>
      <p class="lead">¿Cuánto echas en total, para el plato entero?</p>
      <div class="amount">
        <button class="amount__step" data-step="-1" aria-label="Menos">−</button>
        <div class="amount__val">
          <input data-amount inputmode="decimal" value="${fq(it.qty)}" aria-label="Cantidad">
          <span data-unit-label>${esc(itemUnit(it))}</span>
        </div>
        <button class="amount__step" data-step="1" aria-label="Más">+</button>
      </div>
      <p class="amount__grams" data-grams>${pickGrams()}</p>
      <div class="chips chips--center">
        <button class="chip" data-unit="-1" aria-pressed="${!it.portion}">${it.unit}</button>
        ${portions.map((p, i) => `<button class="chip" data-unit="${i}" aria-pressed="${!!same(p)}">${esc(p.label)} · ${fmt(p.grams)} ${it.unit}</button>`).join("")}
      </div>
      <div class="card nutri" style="margin-top:24px"><div class="nutri__kcal"><span data-pick-kcal>${pickKcal()}</span> kcal</div></div>`,
      `<button class="btn btn--primary btn--block" data-k="put" ${it.qty > 0 ? "" : "disabled"}>${index < 0 ? "Añadir al plato" : "Guardar cantidad"}</button>`);
  }
  function refreshAmount() {
    $("[data-pick-kcal]").textContent = pickKcal();
    $("[data-grams]").innerHTML = pickGrams();
    $("[data-unit-label]").textContent = itemUnit(st.pick.item);
    $('[data-k="put"]').disabled = !(st.pick.item.qty > 0);
  }

  // ---------- 3. Raciones y preparación ----------
  function perHtml() {
    const { total } = dishTotals(d.items);
    const v = (k) => kc(total[k] / d.serves);
    return `
      <p class="res-head rd__per">Cada ración</p>
      <div class="nutri__kcal"><span>${v("kcal")}</span> kcal</div>
      <div class="nutri__grid">
        <div><b>${v("p")} g</b><small>Proteína</small></div>
        <div><b>${v("c")} g</b><small>Carbohidratos</small></div>
        <div><b>${v("f")} g</b><small>Grasas</small></div>
        <div><b>${v("fi")} g</b><small>Fibra</small></div>
      </div>`;
  }
  const servesWord = () => (d.serves === 1 ? "ración" : "raciones");

  function renderYield(dir) {
    root.innerHTML = page(dir, `
      <p class="eyebrow">${esc(d.name.trim())}</p>
      <h1 class="h1">¿Cuántos platos salen?</h1>
      <p class="lead">Con todos esos ingredientes, ¿cuántas raciones te salen, más o menos?</p>
      <div class="amount">
        <button class="amount__step" data-serves="-1" aria-label="Menos raciones" ${d.serves <= 1 ? "disabled" : ""}>−</button>
        <div class="amount__val"><b class="amount__num" data-serves-n>${d.serves}</b><span data-serves-w>${servesWord()}</span></div>
        <button class="amount__step" data-serves="1" aria-label="Más raciones" ${d.serves >= MAX_SERVES ? "disabled" : ""}>+</button>
      </div>
      <div class="card nutri" style="margin-top:24px" data-per>${perHtml()}</div>

      <label class="field" style="margin-top:28px">
        <span class="field__label">Tiempo <span class="field__hint">Opcional</span></span>
        <span class="field__box"><input data-f="min" inputmode="numeric" value="${esc(d.min)}" placeholder="p. ej. 30" maxlength="3" autocomplete="off"><span class="field__unit">min</span></span>
      </label>
      <label class="field">
        <span class="field__label">Cómo se prepara <span class="field__hint">Opcional</span></span>
        <textarea class="area" data-f="steps" rows="6" placeholder="Escribe cada paso en una línea">${esc(d.steps)}</textarea>
      </label>`, `<button class="btn btn--primary btn--block" data-k="save">${d.id ? "Guardar cambios" : "Guardar plato"}</button>`);
  }

  function save() {
    const id = saveDish({
      id: d.id, from: d.from, name: d.name.trim().replace(/^./, (c) => c.toUpperCase()), icon: d.icon, meals: MEALS.map((m) => m.id).filter((m) => d.meals.includes(m)),
      serves: d.serves, min: Math.round(num(d.min)) || null,
      steps: d.steps.split(/\n+/).map((x) => x.trim()).filter(Boolean),
      items: d.items.filter((i) => i.text || i.qty > 0),
    });
    // Recientes y favoritos pasan a la versión nueva; los días ya apuntados no cambian
    if (d.id) refreshFoodRefs(getFood("r-" + id));
    close();
    showToast(d.id ? "Plato actualizado" : "Plato guardado", { duration: 2000 });
    onSaved?.(id);
  }

  // ---------- Eventos ----------
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-search]")) { st.query = t.value; return refreshResults(); }
    st.dirty = true;
    if (t.dataset.f) {
      d[t.dataset.f] = t.value;
      if (st.view === "basics") $('[data-k="next"]').disabled = !valid.basics();
      return;
    }
    if (t.dataset.qtyOf !== undefined) { d.items[Number(t.dataset.qtyOf)].qty = Math.max(0, num(t.value)); return refreshIngs(); }
    if (t.matches("[data-amount]")) { st.pick.item.qty = Math.max(0, num(t.value)); return refreshAmount(); }
  });

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const x = t.dataset;
    if (x.k !== "close") st.askClose = false;

    if (x.meal) {
      st.dirty = true;
      d.meals = d.meals.includes(x.meal) ? d.meals.filter((m) => m !== x.meal) : [...d.meals, x.meal];
      t.setAttribute("aria-pressed", String(d.meals.includes(x.meal)));
      $('[data-k="next"]').disabled = !valid.basics();
      return;
    }
    if (x.food) return pickFood(x.food);
    if (x.del !== undefined) {
      st.dirty = true;
      d.items.splice(Number(x.del), 1);
      const y = $(".ob__body").scrollTop;
      renderIngs(0);
      $(".ob__body").scrollTop = y;
      return;
    }
    if (x.edit !== undefined) {
      const index = Number(x.edit), it = d.items[index];
      if (it.text) return;
      const portions = (getFood(it.foodId)?.portions || []).map((p) => ({ ...p }));
      if (it.portion && !portions.some((p) => p.label === it.portion.label && p.grams === it.portion.grams)) portions.unshift(it.portion);
      st.pick = { index, portions, item: { ...it } };
      return go("amount");
    }
    if (x.unit !== undefined) {
      const { item: it, portions } = st.pick;
      const grams = it.portion ? it.qty * it.portion.grams : it.qty;
      it.portion = portions[Number(x.unit)] || null;
      it.qty = it.portion ? Math.max(0.5, Math.round((grams / it.portion.grams) * 2) / 2) : Math.round(grams);
      return renderAmount(0);
    }
    if (x.step) {
      const { item: it } = st.pick;
      it.qty = Math.max(0, r2(it.qty + Number(x.step) * (it.portion ? 0.5 : it.unit === "ml" ? 25 : 10)));
      $("[data-amount]").value = fq(it.qty);
      return refreshAmount();
    }
    if (x.serves) {
      st.dirty = true;
      d.serves = Math.min(MAX_SERVES, Math.max(1, d.serves + Number(x.serves)));
      $("[data-serves-n]").textContent = d.serves;
      $("[data-serves-w]").textContent = servesWord();
      $('[data-serves="-1"]').disabled = d.serves <= 1;
      $('[data-serves="1"]').disabled = d.serves >= MAX_SERVES;
      $("[data-per]").innerHTML = perHtml();
      return;
    }

    switch (x.k) {
      case "close":
        if (st.dirty && !st.askClose) {
          st.askClose = true;
          return showToast("Aún no has guardado el plato. Toca otra vez la X para salir.", { duration: 3000 });
        }
        return close();
      case "back":
        if (st.view === "amount") return st.pick.index < 0 ? go("search", -1) : go("ings", -1);
        if (st.view === "search") { st.query = ""; return go("ings", -1); }
        return go(STEPS[STEPS.indexOf(st.view) - 1], -1);
      case "next": return valid[st.view]() ? go(STEPS[STEPS.indexOf(st.view) + 1]) : undefined;
      case "search": return go("search");
      case "create": return openCreateFood({ name: st.query, onSaved: (food) => pickFood(food.id) });
      case "put": {
        const { index, item } = st.pick;
        st.dirty = true;
        if (index < 0) d.items.push(item); else d.items[index] = item;
        st.query = "";
        return go("ings", -1);
      }
      case "save": return save();
    }
  });

  go("basics");
}
