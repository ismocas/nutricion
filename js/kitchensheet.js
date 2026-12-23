// Hojas de Mi cocina: configuración guiada, añadir ingredientes y editar uno.
import {
  TOOLS, STOVES, GROUPS, BASICS, COMMON, ingredient, searchCatalog, getKitchen,
  finishSetup, setHave, updateItem, applyCooked, expText,
} from "./kitchen.js";
import { todayKey, shiftDay } from "./diary.js";
import { showToast } from "./toast.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="m5.5 12.5 4 4 9-9"/></svg>';

function mount(className = "") {
  const root = document.createElement("div");
  root.className = "ob sheet " + className;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  return root;
}
function unmount(root) { root.remove(); document.body.classList.remove("ob-open"); }

const top = (left, title) => `
  <div class="ob__top">${left}<p class="sheet__title">${title}</p><span class="ob__icon" style="visibility:hidden"></span></div>`;
const chip = (attr, label, on) => `<button class="chip" ${attr} aria-pressed="${on}">${esc(label)}</button>`;

// =========================================================
// Configuración guiada (3 pantallas)
// =========================================================
export function openKitchenSetup({ onDone } = {}) {
  const k = getKitchen();
  const st = {
    step: 0,
    tools: new Set(k.tools.length ? k.tools : ["microondas"]),
    basics: new Set(BASICS),
    fresh: new Set(Object.keys(k.pantry).filter((id) => !BASICS.includes(id))),
  };
  const root = mount();
  const STEPS = [
    {
      title: "¿Qué utensilios tienes?",
      sub: "Las recetas solo usarán lo que tengas.",
      body: () => `
        <div class="group">
          <p class="group__label">Fuegos</p>
          <div class="chips">${TOOLS.filter((t) => STOVES.includes(t.id)).map((t) => chip(`data-tool="${t.id}"`, t.label, st.tools.has(t.id))).join("")}</div>
        </div>
        <div class="group">
          <p class="group__label">Aparatos y utensilios</p>
          <div class="chips">${TOOLS.filter((t) => !STOVES.includes(t.id)).map((t) => chip(`data-tool="${t.id}"`, t.label, st.tools.has(t.id))).join("")}</div>
        </div>`,
    },
    {
      title: "Básicos de despensa",
      sub: "Casi todo el mundo los tiene. Quita los que no tengas.",
      body: () => `<div class="chips">${BASICS.map((id) => chip(`data-basic="${id}"`, ingredient(id).name, st.basics.has(id))).join("")}</div>`,
    },
    {
      title: "¿Qué tienes ahora?",
      sub: "Marca lo que hay en tu nevera, congelador y armarios. Podrás añadir más cuando quieras.",
      skip: true,
      body: () => Object.entries(COMMON).map(([g, ids]) => `
        <div class="group">
          <p class="group__label">${GROUPS.find((x) => x.id === g).label}</p>
          <div class="chips">${ids.map((id) => chip(`data-fresh="${id}"`, ingredient(id).name, st.fresh.has(id))).join("")}</div>
        </div>`).join(""),
    },
  ];

  const render = (dir = 1) => {
    const s = STEPS[st.step];
    root.innerHTML = `
      <div class="ob__top">
        <button class="ob__icon" data-k="back" aria-label="${st.step ? "Atrás" : "Cerrar"}">${st.step ? ICON_BACK : ICON_CLOSE}</button>
        <div class="ob__progress"><span style="width:${((st.step + 1) / STEPS.length) * 100}%"></span></div>
        <span class="ob__icon" style="visibility:hidden"></span>
      </div>
      <div class="ob__body">
        <div class="ob__step ${dir > 0 ? "in-right" : "in-left"}">
          <p class="eyebrow">Paso ${st.step + 1} de ${STEPS.length}</p>
          <h1 class="h1">${s.title}</h1>
          <p class="lead">${s.sub}</p>
          <div style="margin-top:24px">${s.body()}</div>
        </div>
      </div>
      <div class="ob__foot">
        <button class="btn btn--primary btn--block" data-k="next">${st.step === STEPS.length - 1 ? "Terminar" : "Continuar"}</button>
        ${s.skip ? '<button class="btn btn--text btn--block" data-k="skip">Ahora no</button>' : ""}
      </div>`;
  };

  const finish = (withFresh) => {
    finishSetup({ tools: [...st.tools], have: [...st.basics, ...(withFresh ? st.fresh : [])] });
    unmount(root);
    showToast("Tu cocina está lista", { duration: 2200 });
    onDone?.();
  };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    const flip = (set, id) => { set.has(id) ? set.delete(id) : set.add(id); t.setAttribute("aria-pressed", String(set.has(id))); };
    if (d.tool) return flip(st.tools, d.tool);
    if (d.basic) return flip(st.basics, d.basic);
    if (d.fresh) return flip(st.fresh, d.fresh);
    if (d.k === "back") { if (!st.step) return unmount(root); st.step--; return render(-1); }
    if (d.k === "skip") return finish(false);
    if (d.k === "next") { if (st.step === STEPS.length - 1) return finish(true); st.step++; return render(1); }
  });
  render(1);
}

// =========================================================
// Añadir ingredientes
// =========================================================
export function openAddIngredients({ onDone } = {}) {
  const st = { query: "", group: null, changed: false };
  const root = mount();
  const have = () => getKitchen().pantry;

  const row = (x, pantry) => {
    const on = !!pantry[x.id];
    return `
      <button class="food ing" data-ing="${x.id}" aria-pressed="${on}">
        <span class="food__text"><span class="food__name">${esc(x.name)}</span></span>
        <span class="ing__check" aria-hidden="true">${ICON_CHECK}</span>
      </button>`;
  };

  const results = () => {
    const pantry = have();
    const q = st.query.trim();
    if (!q && !st.group) {
      return `<p class="res-head">Lo más habitual</p>`
        + Object.values(COMMON).flat().map((id) => row(ingredient(id), pantry)).join("");
    }
    const list = searchCatalog(q, { group: st.group });
    if (!list.length) {
      return `<p class="sheet__hint">${st.group === "mios" && !q
        ? "Aquí aparecerán los alimentos que crees tú desde el buscador de comidas."
        : `No encontramos "${esc(q)}". Prueba con otra palabra.`}</p>`;
    }
    return list.map((x) => row(x, pantry)).join("");
  };

  root.innerHTML = `
    ${top(`<button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button>`, "Añadir a mi cocina")}
    <div class="sheet__search">
      <label class="search">${ICON_SEARCH}
        <input data-q type="search" placeholder="Busca un ingrediente" autocomplete="off" enterkeyhint="search">
      </label>
      <div class="catbar">
        ${chip('data-group=""', "Todo", true)}
        ${GROUPS.map((g) => chip(`data-group="${g.id}"`, g.label, false)).join("")}
      </div>
    </div>
    <div class="ob__body sheet__results" data-res>${results()}</div>
    <div class="ob__foot"><button class="btn btn--primary btn--block" data-k="done">Hecho</button></div>`;

  const refresh = () => { const box = root.querySelector("[data-res]"); box.innerHTML = results(); };
  const close = () => { unmount(root); if (st.changed) onDone?.(); };

  root.addEventListener("input", (e) => { if (e.target.matches("[data-q]")) { st.query = e.target.value; refresh(); } });
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.ing) {
      const on = t.getAttribute("aria-pressed") !== "true";
      setHave(d.ing, on);
      st.changed = true;
      root.querySelectorAll(`[data-ing="${d.ing}"]`).forEach((b) => b.setAttribute("aria-pressed", String(on)));
      return;
    }
    if (d.group !== undefined) {
      st.group = d.group || null;
      root.querySelectorAll("[data-group]").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      refresh();
      t.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      return;
    }
    if (d.k === "close" || d.k === "done") return close();
  });
}

// =========================================================
// Editar un ingrediente: estado, caducidad, quitar
// =========================================================
export function openIngredient(id, { onDone } = {}) {
  const item = getKitchen().pantry[id];
  const info = ingredient(id);
  if (!item || !info) return;
  const st = { status: item.status, exp: item.exp || "", confirm: false };
  const root = mount();
  const inDays = (n) => shiftDay(todayKey(), n);
  const QUICK = [["Sin fecha", ""], ["Mañana", inDays(1)], ["En 3 días", inDays(3)], ["En 1 semana", inDays(7)]];

  const render = () => {
    root.innerHTML = `
      ${top(`<button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button>`, "Mi cocina")}
      <div class="ob__body">
        <div class="ob__step">
          <p class="eyebrow">${esc(GROUPS.find((g) => g.id === info.group)?.label || "")}</p>
          <h1 class="h1">${esc(info.name)}</h1>

          <div class="group" style="margin-top:28px">
            <p class="group__label">¿Cuánto queda?</p>
            <div class="seg">
              <button class="seg__btn" data-status="have" aria-selected="${st.status === "have"}">Lo tengo</button>
              <button class="seg__btn" data-status="low" aria-selected="${st.status === "low"}">Queda poco</button>
              <button class="seg__btn" data-status="out" aria-selected="${st.status === "out"}">Se acabó</button>
            </div>
            <p class="group__hint">${st.status === "low" ? "Irá a tu lista de la compra." : st.status === "out" ? "Saldrá de tu cocina e irá a tu lista de la compra." : "&nbsp;"}</p>
          </div>

          <div class="group" ${st.status === "out" ? "hidden" : ""}>
            <p class="group__label">Caducidad <span class="field__hint">Opcional</span></p>
            <div class="chips">${QUICK.map(([l, v]) => chip(`data-exp="${v}"`, l, st.exp === v)).join("")}</div>
            <label class="field" style="margin-top:14px">
              <span class="field__label">O elige el día</span>
              <span class="field__box"><input type="date" data-date value="${st.exp}" min="${inDays(-30)}"></span>
            </label>
            ${st.exp ? `<p class="group__hint exp-note">${expText(st.exp)}</p>` : ""}
          </div>
        </div>
      </div>
      <div class="ob__foot">
        <button class="btn btn--primary btn--block" data-k="save">Guardar</button>
        <button class="btn btn--text btn--block btn--danger" data-k="remove">${st.confirm ? "Toca otra vez para quitarlo" : "Quitar de mi cocina"}</button>
      </div>`;
  };

  root.addEventListener("input", (e) => { if (e.target.matches("[data-date]")) { st.exp = e.target.value; render(); } });
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.status) { st.status = d.status; return render(); }
    if (d.exp !== undefined) { st.exp = d.exp; return render(); }
    if (d.k === "close") return unmount(root);
    if (d.k === "save" && st.status === "out") {
      const undo = applyCooked({ [id]: "out" });
      unmount(root);
      showToast("Añadido a tu lista de la compra", { action: "Deshacer", onAction: () => { undo(); onDone?.(); } });
      return onDone?.();
    }
    if (d.k === "save") { updateItem(id, { status: st.status, exp: st.exp }); unmount(root); return onDone?.(); }
    if (d.k === "remove") {
      if (!st.confirm) { st.confirm = true; return render(); }
      setHave(id, false);
      unmount(root);
      showToast(`${info.name} quitado de tu cocina`, { duration: 2200 });
      return onDone?.();
    }
  });
  render();
}
