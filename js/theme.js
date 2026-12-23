// Colores de la app. La persona elige fondo, color principal y avisos; todo lo demás
// (texto, tarjetas, líneas, degradados) se calcula aquí para que siempre se lea bien.
// No es un módulo: index.html lo carga antes de pintar nada, para que no se vea
// un instante la app con los colores de siempre. El resto usa window.Theme.
(() => {
  const KEY = "minutri:colors";
  const DEFAULTS = { bg: "#0b0b0c", accent: "#c07a46", warn: "#d9b36c", error: "#d97a6c", ok: "#8fb996" };
  const PRESETS = {
    bg: [["Negro", "#0b0b0c"], ["Gris", "#1d1e21"], ["Azul noche", "#0c1524"], ["Bosque", "#0c1811"], ["Crema", "#f5eee3"], ["Blanco", "#ffffff"]],
    accent: [["Cobre", "#c07a46"], ["Dorado", "#c9a24b"], ["Rojo", "#cc4b42"], ["Rosa", "#d66b91"], ["Morado", "#8f6cc8"], ["Azul", "#4a86c9"], ["Turquesa", "#3aa297"], ["Verde", "#5c9f58"]],
  };
  const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
  const root = document.documentElement;

  // ---------- Cuentas con colores ----------
  const isHex = (h) => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lum = (c) => {
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  function toHsv([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  }
  function fromHsv({ h, s, v }) {
    const f = (n) => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); };
    return [f(5), f(3), f(1)];
  }
  // Cambia la claridad (0 a 1) sin cambiar el tono
  function lightness(c) { return (Math.max(...c) + Math.min(...c)) / 510; }
  function withLightness(c, l) {
    const { h } = toHsv(c), l0 = lightness(c), d = (Math.max(...c) - Math.min(...c)) / 255;
    const s = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
    const a = Math.min(1, s) * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  }

  // ---------- De los colores elegidos a todos los de la app ----------
  function base(bg) {
    const L = [242, 239, 234], D = [28, 25, 22];
    const dark = contrast(L, bg) >= contrast(D, bg); // fondo oscuro: letras claras
    let text = dark ? L : D;
    const strong = contrast(text, bg) >= 7;
    if (!strong) text = dark ? WHITE : BLACK;
    // Las tarjetas se separan del fondo hacia el lado de las letras; en fondos de tono medio, hacia el contrario
    const pole = dark === strong ? WHITE : BLACK;
    const step = (k) => mix(bg, pole, k);
    const surface2 = step(dark ? 0.063 : 0.07);
    // Donde peor se lee: lo que se lea ahí, se lee en cualquier parte
    const worst = contrast(text, bg) < contrast(text, surface2) ? bg : surface2;
    return { bg, dark, text, step, surface2, worst };
  }
  // El mismo color, aclarado u oscurecido solo lo justo para leerse
  function readable(c, b, min = 4.5) {
    let l = lightness(c), out = c;
    while (contrast(out, b.worst) < min && (b.dark ? l < 1 : l > 0)) {
      l = Math.max(0, Math.min(1, l + (b.dark ? 0.015 : -0.015)));
      out = withLightness(c, l);
    }
    return out;
  }
  // Un gris de texto: apagado hacia el fondo, pero nunca tanto que no se lea
  function faded(b, t, min) {
    let out = mix(b.text, b.bg, t);
    while (t > 0 && contrast(out, b.worst) < min) { t -= 0.03; out = mix(b.text, b.bg, Math.max(0, t)); }
    return out;
  }

  function vars(c) {
    const v = {}, b = base(rgb(c.bg)), changed = (k) => c[k] !== DEFAULTS[k];
    const put = (name, color) => { v["--" + name] = hex(color); };
    const triplet = (name, color) => { v[`--${name}-rgb`] = color.map(Math.round).join(","); };
    const newBg = changed("bg");

    if (newBg) {
      put("bg", b.bg); triplet("bg", b.bg);
      put("surface", b.step(b.dark ? 0.034 : 0.035));
      put("surface-2", b.surface2);
      put("line", b.step(b.dark ? 0.11 : 0.15));
      put("line-soft", b.step(b.dark ? 0.08 : 0.09));
      put("toast", b.step(b.dark ? 0.095 : 0.05));
      put("text", b.text);
      put("text-2", faded(b, 0.32, 5.5));
      put("text-3", faded(b, 0.56, 3.6));
      v["--scheme"] = b.dark ? "dark" : "light";
    }
    if (newBg || changed("accent")) {
      const a = rgb(c.accent), l = lightness(a);
      const hi = readable(b.dark ? withLightness(a, Math.max(l, Math.min(0.86, l + 0.15))) : a, b);
      const lo = mix(a, b.bg, 0.35), soft = mix(b.text, b.bg, 0.32);
      put("copper", a); triplet("copper", a);
      put("copper-ink", readable(a, b));
      put("copper-hi", hi);
      put("copper-lo", lo);
      v["--copper-glow"] = `rgba(${a.map(Math.round).join(",")}, 0.18)`;
      // Letras sobre el color: claras u oscuras, y el degradado se suaviza si hace falta para que se lean
      const ink = [26, 15, 8], on = contrast(ink, a) >= contrast(WHITE, a) ? ink : WHITE;
      const end = (pole, t) => { while (t > 0 && contrast(on, mix(a, pole, t)) < 3) t -= 0.03; return mix(a, pole, Math.max(0, t)); };
      const g1 = end(WHITE, 0.42), g2 = end(BLACK, 0.28);
      put("on-copper", on);
      put("copper-1", g1); put("copper-2", g2);
      v["--copper-grad"] = `linear-gradient(135deg, ${hex(g1)} 0%, ${hex(a)} 45%, ${hex(g2)} 100%)`;
      put("bar-c", mix(hi, soft, 0.45)); put("bar-c-lo", mix(lo, b.bg, 0.2));
      put("bar-f", mix(mix(hi, soft, 0.6), b.bg, 0.25)); put("bar-f-lo", mix(lo, b.bg, 0.4));
    }
    for (const k of ["warn", "error", "ok"]) {
      if (!newBg && !changed(k)) continue;
      const x = readable(rgb(c[k]), b);
      put(k, x); triplet(k, x);
      put(k + "-lo", mix(x, b.bg, 0.45));
    }
    return { v, b };
  }

  // ---------- Guardar y aplicar ----------
  // Solo se guarda lo que se aparta de los colores de siempre
  function saved() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { /* sin colores guardados */ }
    const out = {};
    for (const k of Object.keys(DEFAULTS)) {
      if (isHex(raw?.[k]) && raw[k].toLowerCase() !== DEFAULTS[k]) out[k] = raw[k].toLowerCase();
    }
    return out;
  }
  const get = () => ({ ...DEFAULTS, ...saved() });

  let applied = [];
  function apply() {
    const { v, b } = vars(get());
    applied.filter((n) => !(n in v)).forEach((n) => root.style.removeProperty(n));
    Object.entries(v).forEach(([n, x]) => root.style.setProperty(n, x));
    applied = Object.keys(v);
    root.dataset.tone = b.dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", hex(b.bg));
  }

  // Sustituye los colores guardados ({} = los de siempre)
  function replace(colors) {
    const own = Object.fromEntries(Object.entries(colors).filter(([k, x]) => k in DEFAULTS && isHex(x) && x.toLowerCase() !== DEFAULTS[k]));
    try {
      if (Object.keys(own).length) localStorage.setItem(KEY, JSON.stringify(own));
      else localStorage.removeItem(KEY);
    } catch { /* sin espacio: se queda como estaba */ }
    apply();
  }

  // Qué contar bajo la paleta cuando la app ha tenido que retocar algo ("" = nada)
  function note(key) {
    const c = get(), b = base(rgb(c.bg)), verb = b.dark ? "aclaramos" : "oscurecemos";
    if (key === "bg") return contrast(rgb(c.accent), b.bg) < 1.6 ? "Tu color principal casi no se distingue de este fondo." : "";
    const x = rgb(c[key]);
    if (key !== "accent") return contrast(x, b.worst) < 4.5 ? `Lo ${verb} un poco para que se lea bien sobre tu fondo.` : "";
    if (contrast(x, b.bg) < 1.6) return "Casi no se distingue de tu fondo: los botones y los aros se verán poco.";
    return contrast(x, b.worst) < 4.5 ? `En las letras lo ${verb} un poco para que se lean bien.` : "";
  }

  // "Negro y cobre", "Crema y azul"… o "A tu gusto" si alguno es libre
  function label() {
    const c = get(), name = (k) => PRESETS[k].find(([, h]) => h === c[k])?.[0];
    return name("bg") && name("accent") ? `${name("bg")} y ${name("accent").toLowerCase()}` : "A tu gusto";
  }

  window.Theme = {
    DEFAULTS, PRESETS, get, saved, replace, note, label, isHex,
    set: (key, color) => replace({ ...saved(), [key]: color }),
    isDefault: () => !Object.keys(saved()).length,
    toHsv: (h) => toHsv(rgb(h)),
    fromHsv: (x) => hex(fromHsv(x)),
  };
  apply();
})();
