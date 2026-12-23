// Hoja "Comida fuera": cuánto comiste, si hubo alcohol y, si quieres, un nombre.
import { SIZES, OUT_NAME, DRINKS_KCAL, outKcal, outEntry } from "./eatout.js";
import { addEntry, updateEntry, removeEntry, getDay, slotLabel } from "./diary.js";
import { isFree } from "./freedays.js";
import { fmt } from "./profile.js";
import { showToast } from "./toast.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

// entryId: para cambiar una ya apuntada. onAdded: cierra la hoja de "Añadir" que hay debajo
export function openEatOut({ dayKey, slot, entryId, onAdded, onDone }) {
  const entry = entryId ? getDay(dayKey).entries.find((e) => e.id === entryId) : null;
  if (entryId && !entry?.out) return;
  if (entry) slot = entry.slot;
  const st = { size: entry?.out.size || null, drinks: !!entry?.out.drinks, name: entry && entry.name !== OUT_NAME ? entry.name : "", askDelete: false };
  // Si no cambia lo que comió, se conservan las calorías que se apuntaron
  const same = () => entry && st.size === entry.out.size && st.drinks === !!entry.out.drinks;
  const kcalOf = (id) => (entry && id === entry.out.size ? entry.per100.kcal - (entry.out.drinks ? DRINKS_KCAL : 0) : outKcal(id, slot));

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", OUT_NAME);
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const close = () => { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); };

  const where = slotLabel(slot).toLowerCase();
  root.innerHTML = `
    <div class="ob__top"><button class="ob__icon" data-k="close" aria-label="${entry ? "Cerrar" : "Atrás"}">${entry ? ICON_CLOSE : ICON_BACK}</button><p class="sheet__title">${entry ? "Cambiar lo apuntado" : `Añadir a <b>${slotLabel(slot)}</b>`}</p><span class="ob__icon" style="visibility:hidden"></span></div>
    <div class="ob__body"><div class="ob__step in-right">
      <p class="eyebrow">${OUT_NAME}</p>
      <h1 class="h1">¿Cuánto comiste?</h1>
      <p class="lead">Elige lo que más se parezca. Las calorías son aproximadas, según lo que gastas al día.</p>
      <div class="opts out-opts">
        ${SIZES.map((x) => `
          <button class="opt" data-size="${x.id}" aria-pressed="${st.size === x.id}">
            <span class="opt__text"><span class="opt__title">${x.label}</span><span class="opt__desc">${x.desc}</span></span>
            <span class="out-opts__kcal">≈ ${fmt(kcalOf(x.id))} kcal</span>
            <span class="opt__check" aria-hidden="true"></span>
          </button>`).join("")}
      </div>
      <div class="opts out-opts" style="margin-top:22px">
        <button class="opt" data-k="drinks" aria-pressed="${st.drinks}">
          <span class="opt__text"><span class="opt__title">Con alcohol</span><span class="opt__desc">Vino, cerveza, copas… Opcional</span></span>
          <span class="out-opts__kcal">+ ${DRINKS_KCAL} kcal</span>
          <span class="opt__check" aria-hidden="true"></span>
        </button>
      </div>
      <label class="field" style="margin-top:22px">
        <span class="field__label">Nombre <span class="field__hint">Opcional</span></span>
        <span class="field__box"><input data-name maxlength="40" value="${esc(st.name)}" placeholder="p. ej. Cumple de Ana" autocomplete="off"></span>
      </label>
      ${isFree(dayKey) ? '<p class="nutri__extra">Es un día libre: se guarda, pero no cuenta en tu media</p>' : ""}
    </div></div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-k="save"></button>
      ${entry ? `<button class="btn btn--text btn--block btn--danger" data-k="remove">Eliminar de ${where}</button>` : ""}
    </div>`;

  function paint() {
    root.querySelectorAll("[data-size]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === st.size)));
    root.querySelector('[data-k="drinks"]').setAttribute("aria-pressed", String(st.drinks));
    const btn = root.querySelector('[data-k="save"]');
    btn.disabled = !st.size;
    btn.textContent = `${entry ? "Guardar" : `Añadir a ${where}`}${st.size ? ` · ≈ ${fmt(kcalOf(st.size) + (st.drinks ? DRINKS_KCAL : 0))} kcal` : ""}`;
  }
  paint();

  root.addEventListener("input", (e) => { if (e.target.matches("[data-name]")) st.name = e.target.value; });
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.size) { st.size = t.dataset.size; return paint(); }
    switch (t.dataset.k) {
      case "close": return close();
      case "drinks": st.drinks = !st.drinks; return paint();
      case "remove":
        if (!st.askDelete) { st.askDelete = true; t.textContent = "Toca otra vez para eliminar"; return; }
        removeEntry(dayKey, entry.id);
        close();
        return onDone?.();
      case "save": {
        const made = outEntry({ ...st, slot });
        if (entry) {
          if (entry.out.size === st.size && !same()) made.per100.kcal = kcalOf(st.size) + (st.drinks ? DRINKS_KCAL : 0);
          updateEntry(dayKey, entry.id, same() ? { name: made.name } : made);
          close();
          return onDone?.();
        }
        const id = addEntry(dayKey, made);
        close();
        onAdded?.();
        onDone?.();
        showToast(`Añadido a ${where}`, { action: "Deshacer", onAction: () => { removeEntry(dayKey, id); onDone?.(); } });
      }
    }
  });
}
