// Pantalla "Hoy": resumen del día, franjas con lo comido y balance semanal.
import { getProfile, getTargets, fmt } from "./profile.js";
import {
  getViewingDay, setViewingDay, todayKey, shiftDay, keyToDate,
  getDay, totals, valuesOf, gramsOf, slotsFor, weekOf,
  addEntry, removeEntries, slotLabel, amountText as amountOf,
} from "./diary.js";
import { openFoodSheet, openSaveMealSheet } from "./foodsheet.js";
import { getRecipe } from "./recipes.js";
import { openRecipe, logRecipe } from "./recipesheet.js";
import { getPlan, todayPicks, openToday, daySummary } from "./planner.js";
import { openCalendar } from "./calsheet.js";
import { openPlan, dropToday, THE_SLOT, servings } from "./plansheet.js";
import { joinWords } from "./recommend.js";
import { dishIcon } from "./icons.js";
import { pushRecent } from "./quick.js";
import { showToast } from "./toast.js";
import { reminder, saveBackup, snoozeReminder } from "./backup.js";
import { getFreeDays, isFree } from "./freedays.js";
import { openFreeDays, changeFreeDays } from "./freesheet.js";
import { icons } from "./icons.js";
import { outText } from "./eatout.js";
import { openEatOut } from "./outsheet.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const round10 = (n) => Math.round(n / 10) * 10;
const RING = 465; // circunferencia del anillo (2π · 74)

function greeting() {
  const h = new Date().getHours();
  if (h >= 6 && h < 14) return "Buenos días";
  if (h >= 14 && h < 21) return "Buenas tardes";
  return "Buenas noches";
}

function dayTitle(key) {
  const s = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(keyToDate(key));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function dayEyebrow(key, name) {
  const today = todayKey();
  if (key === today) return `${greeting()}${name ? `, ${esc(name)}` : ""}`;
  if (key === shiftDay(today, -1)) return "Ayer";
  const days = Math.round((keyToDate(today) - keyToDate(key)) / 86400000);
  return `Hace ${days} días`;
}

const amountText = (e) => esc(e.out ? outText(e) : amountOf(e));
const approx = (list) => (list.some((e) => e.out) ? "≈ " : ""); // lleva algo de «Comida fuera»
const repeatable = (list, slot) => list.filter((e) => e.slot === slot && !e.out); // comer fuera no se repite de un día a otro

const bar = (label, value, target, unit = "g", extra = "") => {
  const pct = target ? Math.min(value / target, 1) * 100 : 0;
  const over = value > target * 1.05;
  return `
    <div class="mbar ${over ? "is-over" : ""} ${extra}">
      <div class="mbar__head"><span>${label}</span><span><b>${fmt(Math.round(value))}</b> / ${fmt(target)} ${unit}</span></div>
      <div class="bar"><span style="width:${pct}%"></span></div>
    </div>`;
};

// ---------- Tu menú de hoy ----------
// Entrada: proponer platos para lo que queda del día o ver los que ya hay
function menuCard(plan, picks) {
  const open = openToday(plan);
  if (!picks.length && !open.length) return "";
  const names = (ids) => joinWords(ids.map((id) => THE_SLOT[id]));
  let text = `Te proponemos platos para ${names(open)}, según tus macros`;
  if (picks.length) {
    const s = daySummary(plan, todayKey());
    // Si falta por saber lo que come en alguna comida, el total del día no diría la verdad
    text = s && !s.rest.length && !s.missed
      ? `Con lo previsto: ${fmt(Math.round(s.sum.kcal))} de ${fmt(s.target.kcal)} kcal y ${fmt(Math.round(s.sum.p))} de ${fmt(s.target.p)} g de proteína`
      : `Previsto para ${names(picks.map((x) => x.slot))} · ver o cambiar`;
  }
  return `
    <button class="rc rc--pick menu-card" data-action="${picks.length ? "menu-open" : "menu-new"}">
      <span class="rc__icon">${dishIcon("bowl")}</span>
      <span class="rc__text"><span class="rc__name">Tu menú de hoy</span><span class="rc__meta">${text}</span></span>
      <span class="sl-plan__go" aria-hidden="true">›</span>
    </button>
    ${picks.length && open.length ? `<button class="link link--soft" data-action="menu-new">Proponme también <b>${names(open)}</b></button>` : ""}`;
}

// Un plato previsto en su comida: no suma hasta que se apunta
function planRow(x, hasFood) {
  const r = getRecipe(x.rid);
  return `
    <div class="plan-row">
      <button class="entry" data-action="plan-open" data-slot="${x.slot}">
        <span class="entry__text">
          <span class="plan-row__tag">Previsto</span>
          <span class="entry__name">${esc(r.name)}</span>
          <span class="entry__amt">${servings(x.qty)} · ${fmt(Math.round(r.per.kcal * x.qty))} kcal</span>
        </span>
      </button>
      <button class="plan-row__log" data-action="plan-log" data-slot="${x.slot}" aria-label="Apuntar ${esc(r.name)}">Apuntar</button>
    </div>
    ${hasFood ? `<button class="plan-row__drop" data-action="plan-drop" data-slot="${x.slot}">¿Has comido otra cosa? <b>Quitar lo previsto</b></button>` : ""}`;
}

// ---------- Balance semanal ----------
function weekCard(key, target) {
  const freeDays = getFreeDays();
  const week = weekOf(key).map((d) => ({ ...d, free: freeDays.includes(d.key) }));
  const today = todayKey();
  const nFree = week.filter((d) => d.free).length;
  const closed = week.filter((d) => d.kcal != null && d.key < today && !d.free); // los libres no cuentan
  const LETTERS = ["L", "M", "X", "J", "V", "S", "D"];
  const MAX = 1.3;

  const bars = week.map((d, i) => {
    const h = d.kcal != null ? (Math.min(d.kcal / target, MAX) / MAX) * 100 : 0;
    const over = d.kcal != null && d.kcal > target * 1.05;
    const mark = d.free ? `<span class="wk__free">${icons.free}</span>`
      : d.kcal != null ? `<span class="wk__bar ${over ? "is-over" : ""}" style="height:${h}%"></span>` : '<span class="wk__dot"></span>';
    return `
      <button class="wk__day ${d.key === key ? "is-sel" : ""} ${d.isFuture ? "is-future" : ""}" data-action="goto-day" data-key="${d.key}" ${d.isFuture ? "disabled" : ""}
              aria-label="${dayTitle(d.key)}${d.free ? ": día libre" : d.kcal != null ? `: ${fmt(Math.round(d.kcal))} kcal` : ""}">
        <span class="wk__col">${mark}</span>
        <span class="wk__lbl">${LETTERS[i]}</span>
      </button>`;
  }).join("");

  let avgHtml = "";
  let msg;
  if (!closed.length) {
    msg = !week.some((d) => !d.free) ? "Semana libre: no hay nada que contar. Disfrútala."
      : nFree && !week.some((d) => d.key >= today && !d.free) ? `${week[6].key < today ? "Esa" : "Esta"} semana no hay días con los que calcular la media.`
      : "Cuando cierres tu primer día de la semana verás aquí tu balance.";
  } else {
    const sum = closed.reduce((a, d) => a + d.kcal, 0);
    const avg = sum / closed.length;
    const diff = avg - target;
    avgHtml = `<span class="wk__avg">Media <b>${fmt(round10(avg))}</b> kcal/día</span>`;
    const isCurrentWeek = week.some((d) => d.key === today);
    const daysLeft = isCurrentWeek ? week.filter((d) => d.key >= today && !d.free).length : 0;
    if (Math.abs(diff) <= target * 0.05) {
      msg = "Vas en línea con tu objetivo esta semana.";
    } else if (diff > 0) {
      const excess = sum - target * closed.length;
      if (daysLeft > 0) {
        const perDay = round10(Math.min(excess / daysLeft, target * 0.1));
        msg = `De media vas ${fmt(round10(diff))} kcal/día por encima. Para equilibrar la semana bastaría con unas ${fmt(perDay)} kcal menos al día en los días que quedan, sin compensarlo de golpe.`;
      } else if (isCurrentWeek) {
        msg = `De media vas ${fmt(round10(diff))} kcal/día por encima. Sin problema: cada semana es una nueva oportunidad.`;
      } else {
        msg = `Esa semana quedaste de media ${fmt(round10(diff))} kcal/día por encima. Sin problema: cada semana es una nueva oportunidad.`;
      }
    } else if (diff < -target * 0.1) {
      msg = "Vas bastante por debajo de tu objetivo. Comer demasiado poco dificulta mantener el músculo y la energía: intenta acercarte a tu objetivo.";
    } else {
      msg = "Vas algo por debajo de tu objetivo esta semana.";
    }
  }

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const sub = !nFree ? "" : closed.length
    ? `Media de ${plural(closed.length, "día", "días")} · ${plural(nFree, "libre", "libres")}`
    : plural(nFree, "día libre", "días libres");

  return `
    <div class="card wk">
      <div class="wk__head"><h2 class="h2">Tu semana</h2>${avgHtml}</div>
      ${sub ? `<p class="wk__sub">${sub}</p>` : ""}
      <div class="wk__chart">
        <span class="wk__target" style="bottom:${22 + 84 / MAX}px"></span>
        ${bars}
      </div>
      <p class="wk__msg">${msg}</p>
      ${nFree ? "" : '<p class="wk__note">Lo importante es tu media semanal: si un día te pasas, se compensa con los demás.</p>'}
    </div>`;
}

// ---------- Render ----------
export function renderToday() {
  const p = getProfile();
  const t = getTargets();
  if (!t) return `
    <p class="eyebrow">Tu día</p>
    <h1 class="h1">${greeting()}</h1>
    <p class="lead">Calcula tus objetivos para empezar.</p>
    <div class="stack"><button class="btn btn--primary btn--block" data-action="onboarding">Calcular mis objetivos</button></div>`;

  const key = getViewingDay();
  const today = todayKey();
  const isToday = key === today;
  const free = isFree(key);
  const day = getDay(key);
  const tot = totals(day.entries);
  const remaining = t.kcal - tot.kcal;
  const over = remaining < -t.kcal * 0.02;
  const prog = Math.min(tot.kcal / t.kcal, 1);

  const prevEntries = getDay(shiftDay(key, -1)).entries;
  const remind = isToday ? reminder() : null;

  const plan = isToday && !free ? getPlan() : null;
  const planned = plan ? todayPicks(plan) : [];

  const meals = slotsFor(p.meals, [...day.entries, ...planned]).map((slot) => {
    const items = day.entries.filter((e) => e.slot === slot.id);
    const kcal = totals(items).kcal;
    const dish = planned.find((x) => x.slot === slot.id);
    const prev = items.length || dish ? [] : repeatable(prevEntries, slot.id);
    const repeat = prev.length ? `
      <button class="repeat" data-action="repeat" data-slot="${slot.id}">
        <span class="repeat__icon" aria-hidden="true">↻</span>
        <span class="repeat__text">
          <b>Repetir lo ${key === today ? "de ayer" : "del día anterior"}</b>
          <small>${prev.length} ${prev.length === 1 ? "alimento" : "alimentos"} · ${fmt(Math.round(totals(prev).kcal))} kcal</small>
        </span>
      </button>` : "";
    return `
      <section class="meal">
        <header class="meal__head">
          <h2>${slot.label}</h2>
          ${items.length ? `<span>${approx(items)}${fmt(Math.round(kcal))} kcal</span>` : ""}
        </header>
        ${items.map((e) => `
          <button class="entry" data-action="edit-entry" data-id="${e.id}">
            <span class="entry__text">
              <span class="entry__name">${esc(e.name)}</span>
              <span class="entry__amt">${amountText(e)}${e.portion && !String(e.foodId).startsWith("r-") ?` · ${fmt(Math.round(gramsOf(e)))} ${e.unit || "g"}` : ""}${e.mods ? " · cantidades cambiadas" : ""}</span>
            </span>
            <span class="entry__kcal">${approx([e])}${fmt(Math.round(valuesOf(e).kcal))}</span>
          </button>`).join("")}
        ${dish ? planRow(dish, items.length > 0) : ""}
        ${repeat}
        <div class="meal__foot">
          <button class="meal__add" data-action="add" data-slot="${slot.id}">
            <span aria-hidden="true">+</span> Añadir
          </button>
          ${items.filter((e) => !e.out).length >= 2 ? `<button class="meal__save" data-action="save-meal" data-slot="${slot.id}">Guardar como comida</button>` : ""}
        </div>
      </section>`;
  }).join("");

  return `
    <div class="daynav">
      <button class="daynav__btn" data-action="day-prev" aria-label="Día anterior">
        <svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>
      </button>
      <button class="daynav__mid" data-action="calendar" aria-label="${dayTitle(key)}. Abrir el calendario">
        <span class="eyebrow">${dayEyebrow(key, p.name)}</span>
        <span class="daynav__date" role="heading" aria-level="1">${dayTitle(key)}</span>
        <span class="daynav__cal"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="6" width="15" height="13.5" rx="2.5"/><path d="M4.5 10.5h15M8.5 4v3.5M15.5 4v3.5"/></svg>Calendario</span>
      </button>
      <button class="daynav__btn" data-action="day-next" aria-label="Día siguiente" ${isToday ? "disabled" : ""}>
        <svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>
      </button>
    </div>
    ${isToday ? "" : '<button class="link" style="margin-top:4px" data-action="day-today">Volver a hoy</button>'}

    ${free ? `
    <div class="card card--glow free">
      <span class="free__icon">${icons.free}</span>
      <h2 class="free__title">Día libre</h2>
      <p class="free__text">${isToday ? "Disfrútalo. Hoy no cuenta" : "Este día no cuenta"} en tu media semanal.</p>
      ${day.entries.length ? `<p class="free__text">Lo que has apuntado se guarda: ${approx(day.entries)}${fmt(Math.round(tot.kcal))} kcal.</p>` : ""}
      <div class="free__actions">
        <button class="btn btn--ghost" data-action="free-edit">Ver días libres</button>
        <button class="btn btn--text" data-action="free-remove">Quitar</button>
      </div>
    </div>` : `
    <div class="card card--glow sum ${over ? "is-over" : ""}">
      <div class="ring">
        <svg viewBox="0 0 168 168">
          <defs>
            <linearGradient id="copper-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style="stop-color:var(--copper-1)"/>
              <stop offset="100%" style="stop-color:var(--copper-2)"/>
            </linearGradient>
          </defs>
          <circle class="ring__track" cx="84" cy="84" r="74" fill="none" stroke-width="10"/>
          <circle class="ring__value" cx="84" cy="84" r="74" fill="none" stroke-width="10"
                  stroke-dasharray="${RING}" stroke-dashoffset="${RING * (1 - prog)}"/>
        </svg>
        <div class="ring__label">
          <div class="ring__num">${fmt(Math.abs(Math.round(remaining)))}</div>
          <div class="ring__unit">${over ? "kcal por encima" : "kcal restantes"}</div>
        </div>
      </div>
      <p class="sum__line"><b>${approx(day.entries)}${fmt(Math.round(tot.kcal))}</b> de ${fmt(t.kcal)} kcal</p>
      ${over ? '<p class="sum__note">Un día por encima no pasa nada: lo que cuenta es tu media semanal.</p>' : ""}
      <div class="sum__bars">
        ${bar("Proteína", tot.p, t.protein)}
        ${bar("Carbohidratos", tot.c, t.carbs)}
        ${bar("Grasas", tot.f, t.fat)}
        ${bar("Fibra", tot.fi, t.fiber, "g", "mbar--soft")}
      </div>
    </div>
    <button class="link link--soft" data-action="free-edit">${isToday ? "¿Hoy es imposible contar?" : "¿No pudiste contar este día?"} <b>Día libre</b></button>`}

    ${remind ? `
    <div class="bk-remind">
      <p>${remind} <button data-action="backup-save">Guardar copia</button></p>
      <button class="bk-remind__x" data-action="backup-snooze" aria-label="Recordármelo el mes que viene">
        <svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>
      </button>
    </div>` : ""}

    ${isToday && !free ? menuCard(plan, planned) : ""}

    <div class="meals">${meals}</div>

    ${weekCard(key, t.kcal)}`;
}

export function handleTodayAction(action, el, rerender) {
  const key = getViewingDay();
  const keep = () => rerender({ keepScroll: true });
  switch (action) {
    case "day-prev": setViewingDay(shiftDay(key, -1)); return rerender();
    case "day-next": setViewingDay(shiftDay(key, 1)); return rerender();
    case "day-today": setViewingDay(todayKey()); return rerender();
    case "goto-day": setViewingDay(el.dataset.key); return rerender();
    case "backup-save": return saveBackup().then((ok) => ok && keep());
    case "backup-snooze": snoozeReminder(); return keep();
    case "free-edit": return openFreeDays({ dayKey: key, onDone: keep });
    case "free-remove": {
      const { undo } = changeFreeDays(getFreeDays().filter((k) => k !== key));
      keep();
      return showToast("Este día vuelve a contar", { action: "Deshacer", onAction: () => { undo(); keep(); } });
    }
    case "calendar": return openCalendar({ onDay: rerender, onDone: keep });
    case "menu-new": return openPlan({ days: [todayKey()], propose: true, onDone: keep });
    case "menu-open": return openPlan({ days: [todayKey()], onDone: keep });
    case "plan-open": {
      const x = todayPicks().find((v) => v.slot === el.dataset.slot);
      return x && openRecipe(x.rid, { slot: x.slot, qty: x.qty, onDone: keep });
    }
    case "plan-log": {
      const x = todayPicks().find((v) => v.slot === el.dataset.slot);
      if (!x) return;
      const id = logRecipe(x.rid, x);
      keep();
      return showToast(`Apuntado en ${THE_SLOT[x.slot]}`.replace("en antes", "antes"), { action: "Deshacer", onAction: () => { removeEntries(x.day, [id]); keep(); } });
    }
    case "plan-drop": {
      const undo = dropToday(el.dataset.slot);
      keep();
      return showToast("Plato quitado del menú", { action: "Deshacer", onAction: () => { undo(); keep(); } });
    }
    case "add": return openFoodSheet({ dayKey: key, slot: el.dataset.slot, onDone: keep });
    case "edit-entry": {
      // Una receta apuntada se abre como receta: cómo se hace, ingredientes y, abajo, cambiarla o eliminarla
      const e = getDay(key).entries.find((x) => x.id === el.dataset.id), id = String(e?.foodId);
      if (id.startsWith("r-") && getRecipe(id.slice(2))) return openRecipe(id.slice(2), { dayKey: key, entryId: e.id, onDone: keep });
      if (e?.out) return openEatOut({ dayKey: key, entryId: e.id, onDone: keep });
      return openFoodSheet({ dayKey: key, entryId: el.dataset.id, onDone: keep });
    }
    case "save-meal": return openSaveMealSheet({ dayKey: key, slot: el.dataset.slot, onDone: keep });
    case "repeat": {
      const slot = el.dataset.slot;
      const prev = repeatable(getDay(shiftDay(key, -1)).entries, slot);
      const ids = prev.map(({ id, at, ...rest }) => {
        pushRecent(rest);
        return addEntry(key, rest);
      });
      keep();
      showToast(`Repetido lo ${key === todayKey() ? "de ayer" : "del día anterior"} en ${slotLabel(slot).toLowerCase()}`, {
        action: "Deshacer",
        onAction: () => { removeEntries(key, ids); keep(); },
      });
      return;
    }
  }
}
