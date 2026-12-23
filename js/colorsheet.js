// Hoja «Colores» (desde Perfil): colores preparados y una paleta libre para cada uno.
// Se guarda y se ve al momento; los cálculos están en theme.js.
import { showToast, hideToast } from "./toast.js";

const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const NOTICES = [
  ["warn", "Avisos", "Lo que te sienta mal, «Queda poco» y los días por encima"],
  ["error", "Errores y borrar", "Caducado, fallos y botones de eliminar"],
  ["ok", "Todo bien", "Lo que ya tienes para una receta y la fibra"],
];
const clamp = (n) => Math.max(0, Math.min(1, n));

export function openColorSheet({ onDone } = {}) {
  const T = window.Theme;
  let open = null; // qué paleta está abierta
  let hsv = null;  // su posición (se guarda aparte: el negro o el gris no recuerdan el tono)

  const swatches = (key) => T.PRESETS[key].map(([name, h]) =>
    `<button class="sw" data-key="${key}" data-color="${h}"><i style="background:${h}"></i>${name}</button>`).join("");
  const free = (key) => `
    <button class="cs__free" data-free="${key}" aria-expanded="false">
      <i class="cs__wheel"></i><span>Elegir cualquier color</span><code data-code="${key}"></code>
    </button>
    <div data-slot="${key}"></div>`;

  const root = document.createElement("div");
  root.className = "ob sheet sheet--top";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Colores");
  root.innerHTML = `
    <div class="ob__top">
      <button class="ob__icon" data-a="close" aria-label="Cerrar">${ICON_CLOSE}</button>
      <p class="sheet__title">Colores</p>
      <span class="ob__icon" style="visibility:hidden"></span>
    </div>
    <div class="ob__body">
      <div class="ob__step in-right">
        <h1 class="h1">Los colores de tu app</h1>
        <p class="lead">Usa uno preparado o elige el que quieras. Los cambios se ven al momento.</p>

        <div class="card card--glow cs__prev" aria-hidden="true">
          <p class="eyebrow">Así se ve</p>
          <p class="h2" style="margin:0">Tortilla de patatas</p>
          <div class="mbar"><div class="bar"><span></span></div></div>
          <div class="cs__prev-row"><span class="muted">412 kcal · 18 g prot.</span><span class="cs__prev-btn">Añadir</span></div>
        </div>

        <section class="cs__sec">
          <h2 class="h2">Fondo</h2>
          <p class="cs__hint">Las letras y las tarjetas se adaptan solas.</p>
          <div class="cs__sws">${swatches("bg")}</div>
          ${free("bg")}
        </section>

        <section class="cs__sec">
          <h2 class="h2">Color principal</h2>
          <p class="cs__hint">Botones, aros, iconos y detalles.</p>
          <div class="cs__sws">${swatches("accent")}</div>
          ${free("accent")}
        </section>

        <section class="cs__sec cs__list">
          <h2 class="h2">Avisos</h2>
          <p class="cs__hint">Van aparte: no cambian con el color principal.</p>
          ${NOTICES.map(([key, name, desc]) => `
            <button class="cs__free" data-free="${key}" aria-expanded="false">
              <i class="cs__dot" style="background:var(--${key})"></i>
              <span>${name}<small>${desc}</small></span>
            </button>
            <div data-slot="${key}"></div>`).join("")}
        </section>

        <button class="btn btn--text btn--block" style="margin-top:20px" data-a="reset">Volver a negro y cobre</button>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="close">Hecho</button>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const slot = () => $(`[data-slot="${open}"]`);

  // Marca lo elegido y coloca la paleta abierta. "typing": no toca la casilla del código mientras se escribe
  function refresh({ typing = false } = {}) {
    const c = T.get();
    root.querySelectorAll(".sw").forEach((b) => b.setAttribute("aria-pressed", String(c[b.dataset.key] === b.dataset.color)));
    for (const key of ["bg", "accent"]) {
      const own = !T.PRESETS[key].some(([, h]) => h === c[key]);
      $(`[data-free="${key}"]`).classList.toggle("is-own", own);
      $(`[data-code="${key}"]`).textContent = c[key].toUpperCase();
    }
    root.querySelectorAll("[data-free]").forEach((b) => b.setAttribute("aria-expanded", String(b.dataset.free === open)));
    $('[data-a="reset"]').style.display = T.isDefault() ? "none" : "";
    if (!open) return;
    const p = slot();
    p.querySelector(".pal").style.setProperty("--h", Math.round(hsv.h));
    const knob = p.querySelector(".pal__knob"), sv = p.querySelector(".pal__sv"), hue = p.querySelector(".pal__hue");
    knob.style.left = `${hsv.s * 100}%`;
    knob.style.top = `${(1 - hsv.v) * 100}%`;
    knob.style.background = c[open];
    sv.setAttribute("aria-valuetext", `Intensidad ${Math.round(hsv.s * 100)} %, claridad ${Math.round(hsv.v * 100)} %`);
    sv.setAttribute("aria-valuenow", Math.round(hsv.s * 100));
    hue.value = Math.round(hsv.h);
    const code = p.querySelector("input[data-hex]");
    if (!typing) { code.value = c[open].toUpperCase(); code.removeAttribute("aria-invalid"); }
    p.querySelector(".pal__note").textContent = T.note(open);
    const back = p.querySelector('[data-a="one"]');
    if (back) back.style.display = c[open] === T.DEFAULTS[open] ? "none" : "";
  }

  function setColor(key, color, opts) {
    T.set(key, color);
    refresh(opts);
  }
  // Al arrastrar llegan muchos movimientos: se pinta una vez por fotograma
  let frame = 0;
  function fromPalette() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => open && setColor(open, T.fromHsv(hsv)));
  }

  function togglePalette(key) {
    if (open) slot().innerHTML = "";
    open = open === key ? null : key;
    if (open) {
      hsv = T.toHsv(T.get()[key]);
      const notice = NOTICES.some(([k]) => k === key);
      slot().innerHTML = `
        <div class="pal">
          <div class="pal__sv" tabindex="0" role="slider" aria-label="Intensidad y claridad" aria-valuemin="0" aria-valuemax="100"><i class="pal__knob"></i></div>
          <input class="pal__hue" type="range" min="0" max="359" step="1" aria-label="Tono">
          <div class="pal__code">
            <label for="cs-hex">Código del color</label>
            <input id="cs-hex" data-hex maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false">
          </div>
          <p class="pal__note" role="status"></p>
          ${notice ? '<button class="link pal__reset" data-a="one">Volver al de siempre</button>' : ""}
        </div>`;
    }
    refresh();
    if (open) slot().scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  const close = () => {
    cancelAnimationFrame(frame);
    // Si se cierra justo después de arrastrar, que no se pierda el último movimiento
    if (open && hsv && dragging) T.set(open, T.fromHsv(hsv));
    root.remove();
    if (!document.querySelector(".ob")) document.body.classList.remove("ob-open");
    onDone?.();
  };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.color) {
      if (open === t.dataset.key) hsv = T.toHsv(t.dataset.color);
      return setColor(t.dataset.key, t.dataset.color);
    }
    if (t.dataset.free) return togglePalette(t.dataset.free);
    const a = t.dataset.a;
    if (a === "close") return close();
    if (a === "one") {
      hsv = T.toHsv(T.DEFAULTS[open]);
      return setColor(open, T.DEFAULTS[open]);
    }
    if (a === "reset") {
      const before = T.saved();
      const put = (colors) => { T.replace(colors); if (open) hsv = T.toHsv(T.get()[open]); if (root.isConnected) refresh(); };
      put({});
      hideToast();
      showToast("Colores de siempre", { action: "Deshacer", onAction: () => { put(before); if (!root.isConnected) onDone?.(); } });
    }
  });

  // Recuadro de tonos: con el dedo o con las flechas del teclado
  let dragging = false;
  const pointAt = (sv, e) => {
    const r = sv.getBoundingClientRect();
    hsv = { ...hsv, s: clamp((e.clientX - r.left) / r.width), v: clamp(1 - (e.clientY - r.top) / r.height) };
    fromPalette();
  };
  root.addEventListener("pointerdown", (e) => {
    const sv = e.target.closest(".pal__sv");
    if (!sv) return;
    dragging = true;
    try { sv.setPointerCapture(e.pointerId); } catch { /* el dedo ya se ha levantado */ }
    pointAt(sv, e);
  });
  root.addEventListener("pointermove", (e) => {
    const sv = dragging && e.target.closest(".pal__sv");
    if (sv) pointAt(sv, e);
  });
  for (const end of ["pointerup", "pointercancel"]) root.addEventListener(end, () => { dragging = false; });
  root.addEventListener("keydown", (e) => {
    if (!e.target.closest(".pal__sv")) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    hsv = { ...hsv, s: clamp(hsv.s + d[0] * 0.02), v: clamp(hsv.v + d[1] * 0.02) };
    fromPalette();
  });

  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.classList.contains("pal__hue")) {
      hsv = { ...hsv, h: Number(t.value) % 360 };
      return fromPalette();
    }
    if (t.matches("[data-hex]")) {
      const color = codeOf(t.value);
      t.removeAttribute("aria-invalid");
      if (!color) return;
      hsv = T.toHsv(color);
      setColor(open, color, { typing: true });
    }
  });
  // Al salir de la casilla: si el código no vale, vuelve a poner el que hay
  root.addEventListener("focusout", (e) => {
    if (!e.target.matches("[data-hex]") || !open) return;
    if (!codeOf(e.target.value)) showToast("Ese código no vale. Ejemplo: C07A46", { duration: 4000 });
    refresh();
  });
  const codeOf = (text) => {
    const h = text.trim().replace(/^#/, "").toLowerCase();
    return /^[0-9a-f]{6}$/.test(h) ? "#" + h : null;
  };

  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  refresh();
}
