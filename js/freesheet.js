// Hoja "Días libres": calendario para marcar uno o varios días seguidos.
import { getFreeDays, saveFreeDays, daysBetween, freeRanges, rangeText } from "./freedays.js";
import { todayKey, shiftDay, keyToDate, dayKey as keyOf } from "./diary.js";
import { getPlan, pendingPicks, dishesOf } from "./planner.js";
import { applyPlan } from "./shopping.js";
import { icons } from "./icons.js";
import { showToast } from "./toast.js";

const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_PREV = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
const BACK = 2, AHEAD = 12; // meses que se pueden recorrer desde hoy

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const planSize = () => getPlan()?.picks.length ?? 0;

// Guarda los días libres y, si el plan tenía platos esos días, pone la lista de la compra al día.
// Devuelve cómo deshacerlo y si la lista ha cambiado.
export function changeFreeDays(keys) {
  const before = getFreeDays(), had = planSize();
  saveFreeDays(keys);
  const listChanged = planSize() !== had;
  const undoList = listChanged ? applyPlan(dishesOf(pendingPicks(getPlan().picks))) : null;
  return { listChanged, undo: () => { saveFreeDays(before); undoList?.(); } };
}

export function openFreeDays({ dayKey, onDone } = {}) {
  const today = todayKey();
  const first = keyToDate(today);
  const st = { from: null, to: null, month: 0, preset: false }; // preset: el día viene puesto al abrir, no lo ha tocado
  if (dayKey && !getFreeDays().includes(dayKey)) {
    st.from = st.to = dayKey; st.preset = true;
    const d = keyToDate(dayKey);
    st.month = Math.max(-BACK, (d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth());
  }

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Días libres");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const close = () => { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); };

  const picked = () => (st.from ? daysBetween(st.from, st.to) : []);

  function calendar(free) {
    const start = new Date(first.getFullYear(), first.getMonth() + st.month, 1);
    const count = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const gap = (start.getDay() + 6) % 7; // huecos antes del día 1: la semana empieza en lunes
    const cells = Array.from({ length: count }, (_, i) => {
      const key = keyOf(new Date(start.getFullYear(), start.getMonth(), i + 1));
      const on = !!st.from && key >= st.from && key <= st.to;
      const isFree = free.includes(key);
      return `<button class="cal__day ${isFree ? "is-free" : ""} ${key === today ? "is-today" : ""}" data-day="${key}" aria-pressed="${on}"
        aria-label="${rangeText(key, key)}${isFree ? ", día libre" : ""}"${i ? "" : ` style="grid-column:${gap + 1}"`}>${i + 1}</button>`;
    }).join("");
    return `
      <div class="cal">
        <div class="cal__head">
          <button class="daynav__btn" data-k="prev" aria-label="Mes anterior" ${st.month <= -BACK ? "disabled" : ""}>${ICON_PREV}</button>
          <p class="cal__title">${cap(start.toLocaleDateString("es-ES", { month: "long" }))} ${start.getFullYear()}</p>
          <button class="daynav__btn" data-k="next" aria-label="Mes siguiente" ${st.month >= AHEAD ? "disabled" : ""}>${ICON_NEXT}</button>
        </div>
        <div class="cal__grid cal__week" aria-hidden="true">${["L", "M", "X", "J", "V", "S", "D"].map((l) => `<span>${l}</span>`).join("")}</div>
        <div class="cal__grid">${cells}</div>
      </div>`;
  }

  function render(dir = 0) {
    const free = getFreeDays();
    const days = picked();
    const fresh = days.filter((k) => !free.includes(k)).length;
    // Los pasados hace tiempo ya no interesan aquí
    const marked = freeRanges().filter((r) => r.to >= shiftDay(today, -14));
    const hint = !days.length ? "Toca un día. Para marcar varios seguidos, toca el primero y el último."
      : days.length === 1 ? `<b>${cap(rangeText(st.from, st.to))}</b>. ${st.preset ? "Para marcar otros, toca el primero y el último." : "Si son varios seguidos, toca también el otro extremo."}`
      : `<b>${cap(rangeText(st.from, st.to))}</b> · ${days.length} días`;
    const top = root.querySelector(".ob__body")?.scrollTop || 0;
    root.innerHTML = `
      <div class="ob__top"><button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button><p class="sheet__title">Días libres</p><span class="ob__icon" style="visibility:hidden"></span></div>
      <div class="ob__body"><div class="ob__step ${dir ? "in-right" : ""}">
        <h1 class="h1">¿Qué días no vas a contar?</h1>
        <p class="lead">Para fiestas, viajes o celebraciones. No contarán en tu media semanal, ni para bien ni para mal.</p>
        ${calendar(free)}
        <p class="cal__hint" aria-live="polite">${hint}</p>
        ${marked.length ? `
        <div class="group" style="margin-top:26px">
          <p class="group__label">Ya marcados</p>
          <div class="card free-list">
            ${marked.map((r) => `
              <div class="free-list__row">
                <span class="free-list__icon" aria-hidden="true">${icons.free}</span>
                <span class="free-list__text">${cap(rangeText(r.from, r.to))}${r.n > 1 ? `<small>${r.n} días</small>` : ""}</span>
                <button class="pan__low" data-from="${r.from}" data-to="${r.to}" aria-label="Quitar ${rangeText(r.from, r.to)}">Quitar</button>
              </div>`).join("")}
          </div>
        </div>` : ""}
      </div></div>
      <div class="ob__foot"><button class="btn btn--primary btn--block" data-k="save" ${fresh ? "" : "disabled"}>${days.length && !fresh ? "Ya marcado como libre" : days.length > 1 ? `Marcar ${days.length} días libres` : "Marcar como día libre"}</button></div>`;
    root.querySelector(".ob__body").scrollTop = top;
  }

  function pick(key) {
    const one = st.from && st.from === st.to;
    if (one && st.from === key) st.from = st.to = null; // tocar otra vez lo quita
    else if (one && !st.preset) [st.from, st.to] = [st.from, key].sort(); // el otro extremo, en cualquier orden
    else st.from = st.to = key;
    st.preset = false;
    render();
    root.querySelector(`[data-day="${key}"]`)?.focus({ preventScroll: true });
  }

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.day) return pick(d.day);
    if (d.from) {
      const out = new Set(daysBetween(d.from, d.to));
      changeFreeDays(getFreeDays().filter((k) => !out.has(k)));
      onDone?.();
      return render();
    }
    switch (d.k) {
      case "close": return close();
      case "prev": st.month--; return render();
      case "next": st.month++; return render();
      case "save": {
        const n = picked().length;
        const { undo, listChanged } = changeFreeDays([...getFreeDays(), ...picked()]);
        close();
        onDone?.();
        showToast(listChanged ? "Marcado y compra al día" : n > 1 ? `${n} días libres marcados` : "Día libre marcado", { action: "Deshacer", onAction: () => { undo(); onDone?.(); } });
      }
    }
  });

  render(1);
}
