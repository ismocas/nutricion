import { screens, tabs } from "./screens.js";
import { initStorage } from "./storage.js";
import { getProfile } from "./profile.js";
import { openOnboarding } from "./onboarding.js";
import { setViewingDay, todayKey } from "./diary.js";
import { loadMyProducts } from "./products.js";
import { announceRestored } from "./backup.js";
import { rollPlan } from "./planner.js";

const $screen = document.getElementById("screen");
const $title = document.getElementById("screen-title");
const $tabbar = document.getElementById("tabbar");
const $date = document.getElementById("today-date");

// Barra inferior
$tabbar.innerHTML = tabs
  .map((t) => `<a class="tab" href="#/${t.id}" data-tab="${t.id}">${t.icon}<span>${t.label}</span></a>`)
  .join("");

// Fecha corta en la cabecera (p. ej. "LUN 21 DIC")
$date.textContent = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" })
  .format(new Date())
  .replace(/[.,]/g, "");

// Navegación por hash: #/hoy, #/cocina, …
const currentId = () => {
  const id = location.hash.replace(/^#\//, "") || "hoy";
  return screens[id] ? id : "hoy";
};

// keepScroll: redibuja sin volver arriba ni animar (p. ej. tras añadir un alimento)
function route(opts) {
  const keepScroll = opts?.keepScroll === true;
  const current = currentId();
  const screen = screens[current];
  rollPlan(); // si ha cambiado el día, pone la compra del plan al día

  $title.textContent = screen.title;
  $screen.innerHTML = screen.render();
  if (!keepScroll) {
    // Reinicia la animación de entrada
    $screen.style.animation = "none";
    void $screen.offsetWidth;
    $screen.style.animation = "";
    window.scrollTo(0, 0);
  }

  $tabbar.querySelectorAll(".tab").forEach((el) => {
    if (el.dataset.tab === current) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
}

initStorage();
window.addEventListener("hashchange", route);
route();

// Botones dentro de las pantallas
$screen.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  if (action === "onboarding") return openOnboarding({ onDone: route });
  if (action === "plan") return openOnboarding({ results: true, onDone: route });
  screens[currentId()].onAction?.(action, el, route);
});

$screen.addEventListener("input", (e) => screens[currentId()].onInput?.(e.target));
$screen.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) screens[currentId()].onEnter?.(e.target);
});

// Tocar "Hoy" estando ya en Hoy vuelve al día de hoy
$tabbar.addEventListener("click", (e) => {
  if (e.target.closest(".tab")?.dataset.tab === "hoy" && currentId() === "hoy") {
    setViewingDay(todayKey());
    route();
  }
});

// Primera vez: lanza el cuestionario
if (!getProfile()) openOnboarding({ onDone: route });
announceRestored();

// Modo offline / instalable
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => console.warn("SW no registrado:", err));
  });
}

// Precarga los catálogos de tus supermercados cuando la app está tranquila
window.addEventListener("load", () => {
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 800));
  idle(() => loadMyProducts());
});
