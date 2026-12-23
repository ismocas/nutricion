// Calendario de Hoy: ver lo apuntado un día pasado y preparar las comidas de los próximos.
import { monthHtml, monthOf, cap } from "./month.js";
import { getPlan, gaps, lastPlannable, pendingPicks } from "./planner.js";
import { openPlan } from "./plansheet.js";
import { openFreeDays } from "./freesheet.js";
import { getFreeDays, daysBetween, rangeText } from "./freedays.js";
import { getDay, totals, todayKey, shiftDay, slotLabel, setViewingDay } from "./diary.js";
import { getRecipe } from "./recipes.js";
import { fmt } from "./profile.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const BACK = 12; // meses hacia atrás
const QUICK = [[3, "3 días"], [7, "7 días"], [15, "15 días"], [30, "1 mes"]];

// onDay: ha elegido ver un día en Hoy · onDone: ha cambiado algo del plan
export function openCalendar({ onDay, onDone } = {}) {
  const today = todayKey(), last = lastPlannable();
  const st = { from: null, to: null, month: 0 };

  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Calendario");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const close = () => { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); };

  const picked = () => (st.from ? daysBetween(st.from, st.to) : []);
  const chosen = (n) => st.from === shiftDay(today, 1) && st.to === shiftDay(today, n);

  // Qué se puede hacer con lo elegido, y qué contar de ello
  function info(plan, free) {
    const days = picked();
    if (!days.length) return { hint: "Toca un día para ver o preparar sus comidas. Para varios seguidos, toca el primero y el último.", btn: "Elige un día" };
    const name = `<b>${cap(rangeText(st.from, st.to))}</b>`;
    const one = days.length === 1, key = days[0];
    if (one && key < today) {
      const { entries } = getDay(key);
      return { hint: `${name}${free.includes(key) ? " · día libre" : ""}<br>${entries.length ? `${fmt(Math.round(totals(entries).kcal))} kcal apuntadas` : "Sin nada apuntado"}`, btn: "Ver este día", act: "view" };
    }
    if (one && key === today) return { hint: `${name}<br>Tu día y tu menú de hoy están en la pantalla principal.`, btn: "Ir a hoy", act: "view" };
    const open = days.filter((k) => !free.includes(k)), nFree = days.length - open.length;
    if (!open.length) return { hint: `${name}<br>${one ? "Es un día libre: no se prepara nada." : "Son días libres: no se prepara nada."}`, btn: one ? "Día libre" : "Días libres" };
    const picks = pendingPicks(plan?.picks || []).filter((x) => open.includes(x.day));
    const holes = gaps(plan, open).length > 0, ready = new Set(picks.map((x) => x.day)).size;
    const notes = one
      ? [picks.length ? picks.map((x) => `${slotLabel(x.slot)}: ${esc(getRecipe(x.rid).name)}`).join("<br>") : "Todavía no hay nada previsto"]
      : [`${days.length} días${nFree ? `, ${nFree} ${nFree === 1 ? "libre" : "libres"}` : ""}${ready ? ` · ${ready} con platos previstos` : ""}`];
    const hint = `${name}<br>${notes[0]}`;
    if (picks.length && (one || !holes)) return { hint, btn: "Ver lo previsto", act: "see", days: open };
    return { hint, btn: one ? "Preparar este día" : `Preparar ${open.length} ${open.length === 1 ? "día" : "días"}`, act: "prepare", days: open, also: picks.length > 0 };
  }

  function render(dir = 0) {
    const plan = getPlan(), free = getFreeDays();
    const planned = new Set(pendingPicks(plan?.picks || []).map((x) => x.day));
    const x = info(plan, free);
    const top = root.querySelector(".ob__body")?.scrollTop || 0;
    root.innerHTML = `
      <div class="ob__top"><button class="ob__icon" data-k="close" aria-label="Cerrar">${ICON_CLOSE}</button><p class="sheet__title">Calendario</p><span class="ob__icon" style="visibility:hidden"></span></div>
      <div class="ob__body"><div class="ob__step ${dir ? "in-right" : ""}">
        ${monthHtml({
          month: st.month, min: -BACK, max: monthOf(last),
          cell(key) {
            const isFree = free.includes(key), has = planned.has(key), done = key <= today && getDay(key).entries.length > 0;
            return {
              cls: `${isFree ? "is-off" : ""} ${has ? "is-plan" : done ? "is-done" : ""}`, on: !!st.from && key >= st.from && key <= st.to, off: key > last,
              label: `${rangeText(key, key)}${isFree ? ", día libre" : ""}${has ? ", con platos previstos" : done ? ", con comidas apuntadas" : ""}`,
            };
          },
        })}
        <p class="cal__legend" aria-hidden="true"><span class="is-done">Apuntado</span><span class="is-plan">Previsto</span><span class="is-off">Día libre</span></p>
        <div class="cal__hint" aria-live="polite">${x.hint}</div>
        <div class="group" style="margin-top:22px">
          <p class="group__label">Recomiéndame un plan para</p>
          <div class="chips">${QUICK.map(([n, label]) => `<button class="chip" data-quick="${n}" aria-pressed="${chosen(n)}">${label}</button>`).join("")}</div>
          <p class="group__hint" style="margin-top:10px">A partir de mañana. Los días libres se saltan.</p>
        </div>
        <button class="link link--soft" data-k="free">¿Fiestas o un viaje? <b>Días libres</b></button>
      </div></div>
      <div class="ob__foot">
        <button class="btn btn--primary btn--block" data-k="go" ${x.act ? "" : "disabled"}>${x.btn}</button>
        ${x.also ? '<button class="btn btn--text btn--block" data-k="see">Ver lo previsto</button>' : ""}
      </div>`;
    root.querySelector(".ob__body").scrollTop = top;
  }

  function pick(key) {
    const one = st.from && st.from === st.to;
    if (one && st.from === key) st.from = st.to = null; // tocar otra vez lo quita
    else if (one && key >= today && st.from >= today) [st.from, st.to] = [st.from, key].sort(); // el otro extremo, en cualquier orden
    else st.from = st.to = key; // los pasados, de uno en uno
    render();
    root.querySelector(`[data-day="${key}"]`)?.focus({ preventScroll: true });
  }

  const changed = () => { onDone?.(); if (root.isConnected) render(); };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.day) return pick(d.day);
    if (d.quick) {
      st.from = shiftDay(today, 1); st.to = shiftDay(today, Number(d.quick));
      st.month = monthOf(st.from);
      render();
      return root.querySelector(`[data-quick="${d.quick}"]`).focus({ preventScroll: true });
    }
    switch (d.k) {
      case "close": return close();
      case "prev": st.month--; return render();
      case "next": st.month++; return render();
      case "free": return openFreeDays({ dayKey: st.from && st.from === st.to ? st.from : undefined, onDone: changed });
      case "go":
      case "see": {
        const x = info(getPlan(), getFreeDays());
        if (x.act === "view") { setViewingDay(st.from); close(); return onDay?.(); }
        return openPlan({ days: x.days, propose: d.k === "go" && x.act === "prepare", onDone: changed });
      }
    }
  });

  render(1);
}
