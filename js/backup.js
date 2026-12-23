// Copia de seguridad: guardar todos los datos en un archivo y recuperarlos.
// El archivo es texto sin cifrar (.txt para que cualquier móvil deje compartirlo).
import { storage } from "./storage.js";
import { dayKey } from "./diary.js";
import { showToast, hideToast } from "./toast.js";

const APP = "nutricion";
const FORMAT = 1;
const DAY = 86400000;
const EVERY = 30 * DAY; // recordatorio como mucho una vez al mes
const RESTORED = "nutricion:recuperada"; // aviso que se enseña tras recargar

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

// ---------- Cuándo se hizo la última ----------
// "backup" { lastAt, snoozedAt } es de este móvil: no viaja dentro de la copia.
const meta = () => storage.get("backup", {});
const markSaved = () => storage.set("backup", { lastAt: Date.now() });
export const snoozeReminder = () => storage.set("backup", { ...meta(), snoozedAt: Date.now() });

export function lastBackupText() {
  const at = meta().lastAt;
  if (!at) return "Todavía ninguna";
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / DAY);
  return days <= 0 ? "Hoy" : days === 1 ? "Ayer" : `Hace ${days} días`;
}

// Texto del recordatorio, o null si no toca
export function reminder() {
  const { lastAt = 0, snoozedAt = 0 } = meta();
  const first = Object.keys(storage.exportAll()).filter((k) => k.startsWith("diary:")).sort()[0];
  if (!first) return null;
  const from = Math.max(lastAt, snoozedAt, new Date(first.slice(6) + "T00:00").getTime());
  if (Date.now() - from < EVERY) return null;
  return lastAt ? "Hace más de un mes que no guardas una copia de tus datos." : "Aún no has guardado ninguna copia de tus datos.";
}

// ---------- Guardar ----------
function buildFile() {
  const data = storage.exportAll();
  delete data.backup;
  const text = JSON.stringify({ app: APP, format: FORMAT, createdAt: new Date().toISOString(), data });
  return new File([text], `nutricion-copia-${dayKey()}.txt`, { type: "text/plain" });
}

function download(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Devuelve true si se ha guardado (false si se cancela)
export async function saveBackup() {
  const file = buildFile();
  // En el móvil: menú de compartir, para elegir Archivos, Drive, WhatsApp…
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      markSaved();
      showToast("Copia guardada", { duration: 2500 });
      return true;
    } catch (e) {
      if (e.name === "AbortError") return false;
      // Si este móvil no deja compartir el archivo, se descarga
    }
  }
  download(file);
  markSaved();
  showToast("Copia guardada en tus descargas", { duration: 3500 });
  return true;
}

// ---------- Recuperar ----------
const LISTS = ["recents", "favorites", "meals", "customFoods", "webFoods", "myDishes", "freeDays"];
const OBJECTS = ["profile", "targetsManual", "kitchen", "shopping", "plan", "colors"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DIARY = /^diary:\d{4}-\d{2}-\d{2}$/;

// Los identificadores se escriben tal cual en la página: no pueden llevar HTML
const SAFE_KEYS = ["id", "foodId", "rid", "slot", "unit"];
function isSafe(v) {
  if (Array.isArray(v)) return v.every(isSafe);
  if (!isObj(v)) return true;
  return Object.entries(v).every(([k, x]) =>
    (SAFE_KEYS.includes(k) && typeof x === "string" ? !/[<>"'&]/.test(x) : isSafe(x)));
}

function parse(text) {
  const wrong = new Error("Ese archivo no es una copia de Nutrición");
  let file;
  try { file = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { throw wrong; }
  if (!isObj(file) || file.app !== APP || !isObj(file.data) || !isObj(file.data.profile)) throw wrong;
  if (file.format > FORMAT) throw new Error("Esa copia es de una versión más nueva. Cierra la app, ábrela otra vez y vuelve a probar");

  const data = {};
  for (const [k, v] of Object.entries(file.data)) {
    const ok = k === "schemaVersion" ? Number.isInteger(v)
      : k === "freeDays" ? Array.isArray(v) && v.every((x) => DATE.test(x))
      : LISTS.includes(k) ? Array.isArray(v)
      : OBJECTS.includes(k) ? isObj(v)
      : DIARY.test(k) ? isObj(v) && Array.isArray(v.entries) && v.entries.every((e) => isObj(e) && isObj(e.per100))
      : null;
    if (ok === null || v === null) continue; // dato que esta versión no conoce
    if (!ok || !isSafe(v)) throw new Error("Esa copia está dañada y no se puede recuperar");
    data[k] = v;
  }
  return { data, createdAt: new Date(file.createdAt) };
}

const daysIn = (data) => Object.keys(data).filter((k) => k.startsWith("diary:")).length;

// Abre el selector de archivos y, si la copia es válida, pide confirmación
export function restoreBackup() {
  const input = document.createElement("input");
  input.type = "file";
  input.hidden = true;
  document.body.appendChild(input);
  input.addEventListener("cancel", () => input.remove());
  input.addEventListener("change", async () => {
    const file = input.files[0];
    input.remove();
    if (!file) return;
    try {
      if (file.size > 20e6) throw new Error("Ese archivo no es una copia de Nutrición");
      openConfirm(parse(await file.text()));
    } catch (e) {
      showToast(e.name === "Error" ? e.message : "No se ha podido leer el archivo", { duration: 5000 });
    }
  });
  input.click();
}

function openConfirm({ data, createdAt }) {
  hideToast(); // p. ej. el error de un intento anterior
  const now = storage.exportAll();
  const date = Number.isNaN(createdAt.getTime()) ? "—"
    : new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" }).format(createdAt);
  const row = (label, value) => `<div class="list__row"><span>${label}</span><b>${value}</b></div>`;
  const pantry = Object.keys(data.kitchen?.pantry || {}).length;
  const currentDays = daysIn(now);

  const root = document.createElement("div");
  root.className = "ob sheet sheet--top";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.innerHTML = `
    <div class="ob__top">
      <button class="ob__icon" data-a="close" aria-label="Cerrar">${ICON_CLOSE}</button>
      <p class="sheet__title">Copia de seguridad</p>
      <span class="ob__icon" style="visibility:hidden"></span>
    </div>
    <div class="ob__body">
      <div class="ob__step in-right">
        <h1 class="h1">¿Recuperar esta copia?</h1>
        <p class="lead">Es del ${date}.</p>
        <div class="card">
          <div class="list">
            ${data.profile.name ? row("Perfil", esc(data.profile.name)) : ""}
            ${row("Días apuntados", daysIn(data))}
            ${row("Ingredientes en tu cocina", pantry)}
            ${row("Platos tuyos", (data.myDishes || []).length)}
          </div>
        </div>
        ${now.profile ? `<div class="notice"><p>Sustituirá todo lo que hay ahora en la app${currentDays ? `, incluidos ${plural(currentDays, "día apuntado", "días apuntados")}` : ""}. No se puede deshacer.</p></div>` : ""}
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="ok">Recuperar esta copia</button>
      <button class="btn btn--text btn--block" data-a="close">Cancelar</button>
    </div>`;

  root.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "close") {
      root.remove();
      // Si debajo sigue el cuestionario, la página continúa bloqueada
      if (!document.querySelector(".ob")) document.body.classList.remove("ob-open");
    }
    if (a === "ok") {
      try {
        storage.replaceAll({ ...data, backup: { lastAt: Date.now() } });
      } catch {
        return showToast("No se ha podido recuperar. Tus datos siguen como estaban", { duration: 5000 });
      }
      // Se recarga para que toda la app parta de los datos nuevos
      sessionStorage.setItem(RESTORED, "1");
      location.hash = "#/hoy";
      location.reload();
    }
  });
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
}

// Al arrancar: confirma que la recuperación ha ido bien
export function announceRestored() {
  if (!sessionStorage.getItem(RESTORED)) return;
  sessionStorage.removeItem(RESTORED);
  showToast("Copia recuperada", { duration: 3000 });
}
