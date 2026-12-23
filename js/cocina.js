// Pantalla "Mi cocina": despensa (lo tengo / queda poco / caducidad) y utensilios.
import { TOOLS, STOVES, GROUPS, getKitchen, pantryList, toggleTool, updateItem, daysLeft, expText, SOON_DAYS } from "./kitchen.js";
import { openKitchenSetup, openAddIngredients, openIngredient } from "./kitchensheet.js";
import { icons } from "./icons.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let tab = "pantry";
export const showToolsTab = () => { tab = "tools"; };
export const showPantryTab = () => { tab = "pantry"; };

const expClass = (exp) => {
  const d = daysLeft(exp);
  if (d == null) return "";
  return d < 0 ? "is-expired" : d <= SOON_DAYS ? "is-soon" : "";
};

function itemRow(x) {
  const low = x.status === "low";
  return `
    <div class="pan ${low ? "is-low" : ""}">
      <button class="pan__main" data-action="kc-item" data-id="${x.id}">
        <span class="pan__name">${esc(x.info.name)}</span>
        ${x.exp ? `<span class="pan__exp ${expClass(x.exp)}">${expText(x.exp)}</span>` : ""}
      </button>
      <button class="pan__low" data-action="kc-low" data-id="${x.id}" aria-pressed="${low}">Queda poco</button>
    </div>`;
}

function pantryHtml() {
  const list = pantryList();
  const add = `<button class="btn btn--ghost btn--block" data-action="kc-add">+ Añadir ingredientes</button>`;
  if (!list.length) {
    return `
      <div class="card kc-empty">
        <p class="lead" style="margin:0 0 16px">Tu despensa está vacía. Añade lo que tengas en casa para que las recetas se adapten a ti.</p>
        ${add}
      </div>`;
  }
  const lows = list.filter((x) => x.status === "low").length;
  const soon = list.filter((x) => x.exp && daysLeft(x.exp) <= SOON_DAYS)
    .sort((a, b) => daysLeft(a.exp) - daysLeft(b.exp));

  const groups = GROUPS.map((g) => {
    const items = list.filter((x) => x.info.group === g.id);
    if (!items.length) return "";
    return `
      <section class="card pan-group">
        <h2 class="pan-group__title">${g.label}<span>${items.length}</span></h2>
        ${items.map(itemRow).join("")}
      </section>`;
  }).join("");

  return `
    <p class="kc-sum">${list.length} ${list.length === 1 ? "ingrediente" : "ingredientes"}${lows ? ` · <b>${lows} ${lows === 1 ? "queda" : "quedan"} poco</b>` : ""}</p>
    ${soon.length ? `
      <section class="card kc-soon">
        <p class="eyebrow">Úsalo pronto</p>
        ${soon.map((x) => `
          <button class="kc-soon__row" data-action="kc-item" data-id="${x.id}">
            <span>${esc(x.info.name)}</span><span class="pan__exp ${expClass(x.exp)}">${expText(x.exp)}</span>
          </button>`).join("")}
      </section>` : ""}
    ${add}
    ${groups}`;
}

function toolsHtml() {
  const k = getKitchen();
  const chips = (list) => list.map((t) => `<button class="chip" data-action="kc-tool" data-id="${t.id}" aria-pressed="${k.tools.includes(t.id)}">${t.label}</button>`).join("");
  return `
    <section class="card">
      <p class="muted" style="margin:0 0 18px">Marca lo que tienes. Las recetas solo usarán estos utensilios.</p>
      <div class="group">
        <p class="group__label">Fuegos</p>
        <div class="chips">${chips(TOOLS.filter((t) => STOVES.includes(t.id)))}</div>
      </div>
      <div class="group" style="margin-bottom:4px">
        <p class="group__label">Aparatos y utensilios</p>
        <div class="chips">${chips(TOOLS.filter((t) => !STOVES.includes(t.id)))}</div>
      </div>
    </section>`;
}

export function renderCocina() {
  const k = getKitchen();
  if (!k.setupDone) {
    return `
      <section class="empty">
        <div class="empty__icon">${icons.kitchen}</div>
        <p class="eyebrow">Mi cocina</p>
        <h1 class="h1">Tu despensa y utensilios</h1>
        <p class="lead">Apunta lo que tienes en casa y tus electrodomésticos. Así las recetas se adaptan a ti y la lista de la compra se hace sola.</p>
      </section>
      <div class="stack"><button class="btn btn--primary btn--block" data-action="kc-setup">Configurar mi cocina</button></div>
      <p class="muted" style="text-align:center;margin-top:12px">Son 3 pantallas, menos de un minuto.</p>`;
  }
  return `
    <div class="seg seg--2 kc-tabs" role="tablist">
      <button class="seg__btn" data-action="kc-tab" data-tab="pantry" aria-selected="${tab === "pantry"}">Despensa</button>
      <button class="seg__btn" data-action="kc-tab" data-tab="tools" aria-selected="${tab === "tools"}">Utensilios · ${k.tools.length}</button>
    </div>
    ${tab === "pantry" ? pantryHtml() : toolsHtml()}`;
}

export function handleCocinaAction(action, el, route) {
  const keep = () => route({ keepScroll: true });
  switch (action) {
    case "kc-setup": return openKitchenSetup({ onDone: () => route() });
    case "kc-tab": tab = el.dataset.tab; return keep();
    case "kc-add": return openAddIngredients({ onDone: keep });
    case "kc-item": return openIngredient(el.dataset.id, { onDone: keep });
    case "kc-low": {
      const on = el.getAttribute("aria-pressed") !== "true";
      updateItem(el.dataset.id, { status: on ? "low" : "have" });
      return keep();
    }
    case "kc-tool": {
      toggleTool(el.dataset.id);
      el.setAttribute("aria-pressed", String(el.getAttribute("aria-pressed") !== "true"));
      const tabBtn = document.querySelector('[data-tab="tools"]');
      if (tabBtn) tabBtn.textContent = `Utensilios · ${getKitchen().tools.length}`;
      return;
    }
  }
}
