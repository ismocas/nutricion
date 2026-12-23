// Pantalla "Lista de la compra": añadir a mano, tachar, notas, compartir y pasar lo comprado a la cocina.
import {
  getList, sections, addIngredient, addText, exactIngredient, toggleDone, setNote, removeKeys, finishShopping, shareText,
} from "./shopping.js";
import { searchCatalog } from "./kitchen.js";
import { aliasFor } from "./foods.js";
import { cleanName } from "./recipes.js";
import { shopPlan, lastDay, listedUntil } from "./planner.js";
import { openPlan, dayLabel } from "./plansheet.js";
import { icons } from "./icons.js";
import { showToast } from "./toast.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_PLUS = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m5.5 12.5 4 4 9-9"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_MORE = '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/></svg>';

const st = { query: "", askEmpty: false };

// "150 g · para Pollo al curry" · "Queda poco" · y la nota, si la hay
function metaText(x) {
  const names = [...new Set(x.uses.map((u) => u.name))];
  const uses = !names.length ? "" : `para ${names.length < 3 ? names.join(" y ") : `${names[0]} y ${names.length - 1} recetas más`}`;
  return [x.note, x.amount, uses || x.why].filter(Boolean).join(" · ");
}

function row(x) {
  const meta = metaText(x);
  return `
    <div class="sl ${x.done ? "is-done" : ""}">
      <button class="sl__main" data-action="sl-tick" data-key="${esc(x.key)}" aria-pressed="${x.done}">
        <span class="ing__check" aria-hidden="true">${ICON_CHECK}</span>
        <span class="sl__text"><span class="sl__name">${esc(x.name)}</span>${meta ? `<span class="sl__meta">${esc(meta)}</span>` : ""}</span>
      </button>
      <button class="sl__more" data-action="sl-item" data-key="${esc(x.key)}" aria-label="Nota o quitar: ${esc(x.name)}">${ICON_MORE}</button>
    </div>`;
}

function listHtml() {
  const list = getList();
  if (!list.length) {
    return `
      <section class="empty sl-empty">
        <div class="empty__icon">${icons.cart}</div>
        <h1 class="h1">No te falta nada</h1>
        <p class="lead">Lo que marques en tu cocina como «Queda poco» o «Se acabó» vendrá aquí directamente. También puedes añadir lo que te falte desde una receta.</p>
      </section>`;
  }
  const done = list.filter((x) => x.done).length;
  return `
    <div class="sl-head">
      <p class="kc-sum">${list.length} ${list.length === 1 ? "cosa" : "cosas"}${done ? ` · ${done} en el carro` : ""}</p>
      ${done < list.length ? '<button class="sl-share" data-action="sl-share">Compartir</button>' : ""}
    </div>
    ${sections().map((sec) => {
      const rows = list.filter((x) => x.section === sec.id);
      return rows.length ? `<section class="card pan-group"><h2 class="pan-group__title">${sec.label}</h2>${rows.map(row).join("")}</section>` : "";
    }).join("")}
    <button class="btn btn--text btn--block sl-clear" data-action="sl-empty">${st.askEmpty ? "Toca otra vez para vaciarla" : "Vaciar la lista"}</button>
    ${done ? '<div class="sl-foot"><button class="btn btn--primary btn--block" data-action="sl-finish">He terminado de comprar</button></div>' : ""}`;
}

function suggestHtml() {
  const q = st.query.trim();
  if (!q) return "";
  const inList = new Set(getList().filter((x) => !x.done).map((x) => x.key));
  const found = searchCatalog(q).slice(0, 5);
  const line = (attr, label, already, meta) => `
    <button class="food sl-sug__row" ${attr}>
      <span class="food__text"><span class="food__name">${label}</span>${meta ? `<span class="food__meta">${esc(meta)}</span>` : ""}</span>
      ${already ? '<span class="food__meta">Ya está</span>' : `<span class="food__add" aria-hidden="true">${ICON_PLUS}</span>`}
    </button>`;
  return `<div class="card sl-sug">
    ${found.map((x) => line(`data-action="sl-add" data-id="${esc(x.id)}"`, esc(cleanName(x.id)), inList.has(x.id), aliasFor(x, q))).join("")}
    ${exactIngredient(q) ? "" : line('data-action="sl-add-text"', `Añadir «${esc(q)}»`)}
  </div>`;
}

export function renderCompra() {
  st.query = "";
  st.askEmpty = false;
  return `
    <label class="search">
      <svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>
      <input data-sl-q type="text" placeholder="Añade lo que necesites" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Añadir a la lista">
    </label>
    <div data-sl-sug></div>
    <div data-sl-plan>${planHtml()}</div>
    <div data-sl-list>${listHtml()}</div>`;
}

// Entrada al plan: crear uno o ver el que está en marcha
function planHtml() {
  const p = shopPlan();
  const end = p && dayLabel(lastDay(p));
  const until = end === "Hoy" || end === "Mañana" ? `Hasta ${end.toLowerCase()}` : p && `Hasta el ${end.toLowerCase()}`;
  return `
    <button class="rc rc--pick sl-plan" data-action="sl-plan">
      <span class="rc__icon">${icons.today}</span>
      <span class="rc__text">
        <span class="rc__name">${p ? "Tu plan" : "Prepárame la compra"}</span>
        <span class="rc__meta">${p ? `${until} · ${lastDay(p) > listedUntil(p) ? "en la lista, lo de los próximos 7 días" : "ver platos y recetas"}` : "Dinos cuántos días y te proponemos los platos"}</span>
      </span>
      <span class="sl-plan__go" aria-hidden="true">›</span>
    </button>`;
}

const $ = (sel) => document.querySelector(sel);
// Solo la lista: así no se cierra el teclado mientras añades varias cosas seguidas.
// Puede llamarse desde un "Deshacer" con otra pantalla abierta: entonces no hay nada que pintar.
const refresh = () => { const box = $("[data-sl-list]"); if (box) box.innerHTML = listHtml(); };
const refreshSug = () => { const box = $("[data-sl-sug]"); if (box) box.innerHTML = suggestHtml(); };

function added() {
  st.query = "";
  const input = $("[data-sl-q]");
  input.value = "";
  input.focus({ preventScroll: true });
  refreshSug();
  refresh();
}

export function handleCompraInput(el) {
  if (!el.matches("[data-sl-q]")) return;
  st.query = el.value;
  refreshSug();
}
export function handleCompraEnter(el) {
  if (!el.matches("[data-sl-q]") || !el.value.trim()) return;
  addText(el.value);
  added();
}

const undoable = (text, undo) => showToast(text, { action: "Deshacer", onAction: () => { undo(); refresh(); } });

async function share() {
  const text = shareText();
  if (navigator.share) {
    try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast("Lista copiada. Pégala donde quieras", { duration: 3000 });
  } catch { showToast("No se ha podido compartir", { duration: 3000 }); }
}

export function handleCompraAction(action, el) {
  const { key, id } = el.dataset;
  if (action !== "sl-empty") st.askEmpty = false;
  switch (action) {
    case "sl-add": addIngredient(id); return added();
    case "sl-add-text": addText(st.query); return added();
    case "sl-tick": toggleDone(key, el.getAttribute("aria-pressed") !== "true"); return refresh();
    case "sl-item": return openItem(key);
    case "sl-plan": return openPlan({ onDone: () => { const box = $("[data-sl-plan]"); if (box) box.innerHTML = planHtml(); refresh(); } });
    case "sl-share": return share();
    case "sl-empty": {
      if (!st.askEmpty) { st.askEmpty = true; el.textContent = "Toca otra vez para vaciarla"; return; }
      st.askEmpty = false;
      const undo = removeKeys(getList().map((x) => x.key));
      refresh();
      return undoable("Lista vacía", undo);
    }
    case "sl-finish": {
      const { bought, stored, undo } = finishShopping();
      refresh();
      window.scrollTo({ top: 0 });
      return undoable(stored ? `${stored} ${stored === 1 ? "cosa guardada" : "cosas guardadas"} en tu cocina` : `${bought} ${bought === 1 ? "cosa comprada" : "cosas compradas"}`, undo);
    }
  }
}

// ---------- Nota o quitar ----------
function openItem(key) {
  const x = getList().find((i) => i.key === key);
  if (!x) return;
  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  const why = metaText({ ...x, note: "" });
  root.innerHTML = `
    <div class="ob__top"><button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button><p class="sheet__title">Lista de la compra</p><span class="ob__icon" style="visibility:hidden"></span></div>
    <div class="ob__body"><div class="ob__step">
      <p class="eyebrow">${sections().find((s) => s.id === x.section)?.label || ""}</p>
      <h1 class="h1">${esc(x.name)}</h1>
      ${why ? `<p class="lead">${esc(why)}</p>` : ""}
      <label class="field" style="margin-top:28px">
        <span class="field__label">Nota <span class="field__hint">Opcional</span></span>
        <span class="field__box"><input data-note maxlength="60" value="${esc(x.note)}" placeholder="2 paquetes, la marca de siempre…" autocomplete="off" enterkeyhint="done"></span>
      </label>
    </div></div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-k="save">Guardar</button>
      <button class="btn btn--text btn--block btn--danger" data-k="remove">Quitar de la lista</button>
    </div>`;
  document.body.appendChild(root);
  document.body.classList.add("ob-open");

  const close = () => { root.remove(); document.body.classList.remove("ob-open"); refresh(); };
  const saveNote = () => { setNote(key, root.querySelector("[data-note]").value); close(); };
  root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-note]")) saveNote(); });
  root.addEventListener("click", (e) => {
    const k = e.target.closest("button")?.dataset.k;
    if (k === "close") return close();
    if (k === "save") return saveNote();
    if (k === "remove") {
      const undo = removeKeys([key]);
      close();
      undoable("Quitado de la lista", undo);
    }
  });
}
