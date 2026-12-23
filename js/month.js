// Un mes en cuadrícula. Lo usan "Días libres" y el calendario de Hoy.
import { todayKey, keyToDate, dayKey } from "./diary.js";

const ICON_PREV = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Meses que hay desde el de hoy hasta el de esa fecha
export function monthOf(key) {
  const d = keyToDate(key), first = keyToDate(todayKey());
  return (d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth();
}

// month: meses desde hoy · min y max: hasta dónde se puede ir
// cell(key) → { cls, label, on, off }: aspecto, texto para lectores de pantalla, elegido y apagado
export function monthHtml({ month, min, max, cell }) {
  const today = todayKey(), first = keyToDate(today);
  const start = new Date(first.getFullYear(), first.getMonth() + month, 1);
  const count = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const gap = (start.getDay() + 6) % 7; // huecos antes del día 1: la semana empieza en lunes
  const cells = Array.from({ length: count }, (_, i) => {
    const key = dayKey(new Date(start.getFullYear(), start.getMonth(), i + 1));
    const c = cell(key);
    return `<button class="cal__day ${c.cls || ""} ${key === today ? "is-today" : ""}" data-day="${key}" aria-pressed="${!!c.on}" ${c.off ? "disabled" : ""}
      aria-label="${c.label}"${i ? "" : ` style="grid-column:${gap + 1}"`}>${i + 1}</button>`;
  }).join("");
  return `
    <div class="cal">
      <div class="cal__head">
        <button class="daynav__btn" data-k="prev" aria-label="Mes anterior" ${month <= min ? "disabled" : ""}>${ICON_PREV}</button>
        <p class="cal__title">${cap(start.toLocaleDateString("es-ES", { month: "long" }))} ${start.getFullYear()}</p>
        <button class="daynav__btn" data-k="next" aria-label="Mes siguiente" ${month >= max ? "disabled" : ""}>${ICON_NEXT}</button>
      </div>
      <div class="cal__grid cal__week" aria-hidden="true">${["L", "M", "X", "J", "V", "S", "D"].map((l) => `<span>${l}</span>`).join("")}</div>
      <div class="cal__grid">${cells}</div>
    </div>`;
}
