// Cuestionario inicial + pantalla de resultados.
// Se abre a pantalla completa por encima de la app.
import { ageFrom, navyBodyFat, minHealthyWeight, isUnderweight, estimateWeight, needsRealWeight, weekendOf, SAME, LOSS_RATE, GAIN, KCAL_FLOOR, LABELS } from "./nutrition.js";
import { getProfile, saveProfile, patchProfile, getTargets, setManualTargets, clearManualTargets, fmt } from "./profile.js";
import { SHOPS } from "./shops.js";
import { restoreBackup } from "./backup.js";
import { intoleranceOptions } from "./intolerances.js";

// ---------- Estado ----------
let root, d, idx, visible, busy = false, editing = false, lastPct = 0;
let birthParts = {};
let onClose = null;
let fromProfile = false;
let only = null; // si se abre para cambiar un solo dato, los pasos que se enseñan
let manualOpen = false, manualDraft = null;

// ---------- Utilidades ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const pad = (n) => String(n).padStart(2, "0");
const signed = (n) => (n >= 0 ? "+" : "−") + fmt(Math.abs(n));

const ICON_BACK = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

// Tarjetas de opción única
const opts = (key, list, { num: isNum = false } = {}) => `
  <div class="opts">${list.map((o) => `
    <button class="opt" data-opt="${key}" data-value="${o.value}" ${isNum ? "data-num" : ""} aria-pressed="${d[key] === o.value}">
      <span class="opt__text">
        <span class="opt__title">${o.label}</span>
        ${o.desc ? `<span class="opt__desc">${o.desc}</span>` : ""}
      </span>
      <span class="opt__check" aria-hidden="true"></span>
    </button>`).join("")}
  </div>`;

// Listas en las que se puede contestar "ninguna": dónde se guarda esa respuesta
const NONE = { allergies: "noAllergies", intolerances: "noIntolerances" };

// Botones pequeños (opción única o múltiple)
const chips = (key, list, { multi = false, num: isNum = false, grid = false } = {}) => `
  <div class="chips ${grid ? "chips--grid" : ""}">${list.map((o) => {
    const on = multi
      ? (o.value === "__none" ? !!d[NONE[key]] : (d[key] || []).includes(o.value))
      : d[key] === o.value;
    return `<button class="chip" data-${multi ? "multi" : "opt"}="${key}" data-value="${o.value}" ${isNum ? "data-num" : ""} aria-pressed="${on}">${o.label}</button>`;
  }).join("")}
  </div>`;

// Número grande + deslizador
// "start" es donde espera la barra mientras no hay dato: así nadie guarda un valor que no ha puesto
const bignum = ({ key, unit, min, max, step, placeholder, start }) => `
  <div class="bignum">
    <input class="bignum__input" data-bind="${key}" type="text" inputmode="decimal" autocomplete="off"
           value="${d[key] ?? ""}" placeholder="${placeholder ?? ""}" aria-label="${unit}">
    <span class="bignum__unit">${unit}</span>
  </div>
  <input class="range ${start != null && d[key] == null ? "is-empty" : ""}" type="range" data-bind="${key}" min="${min}" max="${max}" step="${step}"
         value="${d[key] ?? start ?? placeholder ?? min}" aria-label="${unit}">`;

// Campo de texto con etiqueta
const field = ({ key, label, hint, unit = "cm", text = false, placeholder = "0" }) => `
  <label class="field">
    <span class="field__label">${label}${hint ? `<span class="field__hint">${hint}</span>` : ""}</span>
    <span class="field__box">
      <input data-bind="${key}" ${text ? "data-text" : 'inputmode="decimal"'} autocomplete="off"
             value="${esc(d[key])}" placeholder="${placeholder}">
      ${unit ? `<span class="field__unit">${unit}</span>` : ""}
    </span>
  </label>`;

// Listas de alimentos: sugerencias + añadir los tuyos.
// Un alimento solo puede estar en una de las dos listas.
const TASTE_DISLIKE = ["Champiñones", "Cebolla", "Pimiento", "Berenjena", "Coliflor", "Brócoli", "Espinacas", "Legumbres", "Pescado azul", "Huevo", "Aguacate", "Queso", "Picante", "Cilantro"];
const TASTE_INCLUDE = ["Verduras", "Fruta", "Legumbres", "Pescado", "Ensaladas", "Brócoli", "Espinacas", "Calabacín", "Coliflor", "Huevo"];
const OTHER_LIST = { dislikes: "toInclude", toInclude: "dislikes" };

const tagField = (key, suggestions) => {
  const items = d[key] || [];
  const custom = items.filter((v) => !suggestions.includes(v));
  return `
    <div class="chips">${[...suggestions, ...custom].map((v) =>
      `<button class="chip" data-tag="${key}" data-value="${esc(v)}" aria-pressed="${items.includes(v)}">${esc(v)}</button>`).join("")}
    </div>
    <div class="tag-add">
      <input data-tag-input="${key}" placeholder="Añadir otro…" maxlength="30" enterkeyhint="done" autocomplete="off">
      <button class="tag-add__btn" data-tag-add="${key}" aria-label="Añadir">+</button>
    </div>`;
};

function toggleTag(key, value, forceOn = false) {
  const list = new Set(d[key] || []);
  const other = new Set(d[OTHER_LIST[key]] || []);
  if (list.has(value) && !forceOn) list.delete(value);
  else { list.add(value); other.delete(value); }
  d[key] = [...list];
  d[OTHER_LIST[key]] = [...other];
  const body = root.querySelector(".ob__body");
  const y = body.scrollTop;
  render(0);
  root.querySelector(".ob__body").scrollTop = y;
}

function addCustomTag(key) {
  const input = root.querySelector(`[data-tag-input="${key}"]`);
  const raw = input.value.trim().replace(/\s+/g, " ");
  if (!raw) return;
  const value = raw.charAt(0).toUpperCase() + raw.slice(1);
  // Si ya existe con otras mayúsculas, usa la versión existente
  const known = [...TASTE_DISLIKE, ...TASTE_INCLUDE, ...(d.dislikes || []), ...(d.toInclude || [])]
    .find((v) => v.toLowerCase() === value.toLowerCase());
  toggleTag(key, known || value, true);
  root.querySelector(`[data-tag-input="${key}"]`)?.focus();
}

const group = (label, html) => `<div class="group"><p class="group__label">${label}</p>${html}</div>`;

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- Fecha de nacimiento ----------
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

function splitBirth(b) {
  if (!b) return {};
  const [y, m, dd] = b.split("-").map(Number);
  return { y, m, d: dd };
}
function joinBirth({ y, m, d: dd }) {
  if (!y || !m || !dd) return null;
  const dt = new Date(+y, +m - 1, +dd);
  if (dt.getMonth() !== +m - 1) return null; // p. ej. 31 de febrero
  return `${y}-${pad(m)}-${pad(dd)}`;
}
const select = (part, label, options) => `
  <label class="select">
    <span class="field__label">${label}</span>
    <select data-birth="${part}">
      <option value="" ${!birthParts[part] ? "selected" : ""} disabled>—</option>
      ${options.map((o) => `<option value="${o.value}" ${String(birthParts[part]) === String(o.value) ? "selected" : ""}>${o.label}</option>`).join("")}
    </select>
  </label>`;

// ---------- Pasos del cuestionario ----------
const STEPS = [
  {
    id: "welcome",
    title: "Calculemos tus objetivos",
    sub: "Unas preguntas rápidas para saber cuánto y cómo debes comer. Son unos 2 minutos.",
    cta: "Empezar",
    render: () => `
      <ol class="intro">
        <li><span>1</span><div><b>Sobre ti</b><small>Edad, altura, peso y composición</small></div></li>
        <li><span>2</span><div><b>Tu actividad</b><small>Día a día, pasos y entrenamiento</small></div></li>
        <li><span>3</span><div><b>Tu objetivo</b><small>Ritmo y preferencias de comida</small></div></li>
      </ol>
      ${field({ key: "name", label: "¿Cómo te llamas?", hint: "Opcional", unit: "", text: true, placeholder: "Tu nombre" })}`,
  },
  {
    id: "sex", block: "Sobre ti",
    title: "Sexo biológico",
    sub: "Lo necesitan las fórmulas para estimar tu metabolismo.",
    valid: () => !!d.sex,
    render: () => opts("sex", [{ value: "h", label: "Hombre" }, { value: "m", label: "Mujer" }]),
  },
  {
    id: "birth", block: "Sobre ti",
    title: "¿Cuándo naciste?",
    sub: "Así tu edad se actualiza sola cada año.",
    valid: () => { const a = ageFrom(d.birth); return a >= 16 && a <= 100; },
    render: () => {
      const y = new Date().getFullYear();
      return `<div class="birth">
        ${select("d", "Día", range(1, 31).map((n) => ({ value: n, label: n })))}
        ${select("m", "Mes", MONTHS.map((l, i) => ({ value: i + 1, label: l })))}
        ${select("y", "Año", range(y - 100, y - 14).reverse().map((n) => ({ value: n, label: n })))}
      </div>`;
    },
    live: () => {
      if (birthParts.y && birthParts.m && birthParts.d && !d.birth) return '<span class="warn">Esa fecha no existe.</span>';
      const a = ageFrom(d.birth);
      if (a == null) return "";
      if (a < 16) return '<span class="warn">La app está pensada para mayores de 16 años.</span>';
      return `Tienes <b>${a} años</b>`;
    },
  },
  {
    id: "body", block: "Sobre ti",
    title: "Tu altura y peso",
    sub: "Escríbelos o mueve la barra. Si puedes, pésate por la mañana y en ayunas.",
    valid: () => d.height >= 120 && d.height <= 230 && (d.weightEst || (d.weight >= 35 && d.weight <= 250)),
    render: () => `
      <div class="measure"><p class="group__label">Altura</p>${bignum({ key: "height", unit: "cm", min: 140, max: 210, step: 1, placeholder: "0", start: d.sex === "m" ? 163 : 176 })}</div>
      <div class="measure"><p class="group__label">Peso</p>${d.weightEst
        ? `<p class="measure__est">Lo calcularemos por ti en la siguiente pantalla.</p>
           <button class="btn btn--text btn--block" data-act="weight-known">Sí sé mi peso</button>`
        : `${bignum({ key: "weight", unit: "kg", min: 40, max: 160, step: 0.5, placeholder: "0", start: d.sex === "m" ? 62 : 75 })}
           <button class="btn btn--text btn--block measure__alt" data-act="weight-est">No sé mi peso</button>`}</div>`,
  },
  {
    id: "build", block: "Sobre ti", when: () => d.weightEst,
    title: "¿Cómo es tu complexión?",
    sub: "Elige la que más se te parezca. El peso es aproximado y puede fallar por varios kilos: cuando te peses, podrás poner el real.",
    init: () => { if (d.build) d.weight = estimateWeight(d); },
    valid: () => !!d.build,
    render: () => opts("build", [
      { value: "delgada", label: "Delgada", desc: "Poco volumen" },
      { value: "media", label: "Media", desc: "Ni delgada ni con kilos de más" },
      { value: "fuerte", label: "Fuerte", desc: "Con bastante músculo" },
      { value: "algo", label: "Con algo de sobrepeso", desc: "Unos kilos de más" },
      { value: "bastante", label: "Con bastante sobrepeso", desc: "Bastantes kilos de más" },
    ].map((o) => ({ ...o, desc: `${o.desc} · ≈&nbsp;${fmt(estimateWeight({ ...d, build: o.value }))}&nbsp;kg` }))),
  },
  {
    id: "bfMode", block: "Composición corporal",
    title: "¿Conoces tu % de grasa?",
    sub: "Es opcional, pero hace el cálculo más preciso.",
    valid: () => !!d.bfMode,
    render: () => opts("bfMode", [
      { value: "known", label: "Sí, lo sé", desc: "Por báscula de bioimpedancia, plicómetro, DEXA…" },
      { value: "tape", label: "Puedo medirme", desc: "Con una cinta métrica, en un minuto" },
      { value: "skip", label: "No, sáltalo", desc: "Usaremos una fórmula estándar" },
    ]),
  },
  {
    id: "bodyFat", block: "Composición corporal", when: () => d.bfMode === "known",
    title: "Tu % de grasa corporal",
    sub: "El dato más reciente que tengas.",
    init: () => { d.bodyFat ??= d.sex === "m" ? 28 : 18; },
    valid: () => d.bodyFat >= 3 && d.bodyFat <= 60,
    render: () => bignum({ key: "bodyFat", unit: "%", min: 5, max: 50, step: 0.5 }),
  },
  {
    id: "tape", block: "Composición corporal", when: () => d.bfMode === "tape",
    title: "Tus medidas",
    sub: "En centímetros, con la cinta recta y sin apretar.",
    valid: () => { const b = navyBodyFat(d); return b != null && b >= 3 && b <= 60; },
    render: () => `
      ${field({ key: "waist", label: "Cintura", hint: d.sex === "m" ? "En la parte más estrecha" : "A la altura del ombligo" })}
      ${field({ key: "neck", label: "Cuello", hint: "Justo por debajo de la nuez" })}
      ${d.sex === "m" ? field({ key: "hip", label: "Cadera", hint: "En la parte más ancha" }) : ""}`,
    live: () => {
      const b = navyBodyFat(d);
      if (b == null) return "Introduce tus medidas para ver el resultado.";
      if (b < 3 || b > 60) return '<span class="warn">Revisa las medidas: el resultado no parece correcto.</span>';
      return `% de grasa estimado: <b>${fmt(b)} %</b>`;
    },
  },
  {
    id: "job", block: "Actividad",
    title: "¿Cómo es tu día a día entre semana?",
    sub: "De lunes a viernes, sin contar el entrenamiento.",
    valid: () => !!d.job,
    render: () => opts("job", [
      { value: "sentado", label: LABELS.job.sentado, desc: "Oficina, estudios, teletrabajo" },
      { value: "mixto", label: LABELS.job.mixto, desc: "Alternas estar sentado y de pie" },
      { value: "depie", label: LABELS.job.depie, desc: "Hostelería, comercio, sanidad" },
      { value: "fisico", label: LABELS.job.fisico, desc: "Construcción, almacén, campo" },
    ]),
  },
  {
    id: "jobWe", block: "Actividad",
    title: "¿Y el fin de semana?",
    sub: "Tu sábado y domingo normales, sin contar el entrenamiento.",
    valid: () => !!d.jobWe,
    render: () => opts("jobWe", [
      { value: SAME, label: "Igual que entre semana", desc: LABELS.job[d.job] },
      { value: "sentado", label: LABELS.job.sentado, desc: "Sofá, series, descanso" },
      { value: "mixto", label: LABELS.job.mixto, desc: "Recados y planes tranquilos" },
      { value: "depie", label: LABELS.job.depie, desc: "Todo el día fuera de casa" },
      { value: "fisico", label: LABELS.job.fisico, desc: "Obras, campo, monte" },
    ]),
  },
  {
    id: "steps", block: "Actividad",
    title: "¿Cuántos pasos das al día entre semana?",
    sub: "Una media aproximada. Tu móvil seguramente los cuenta.",
    valid: () => !!d.steps,
    render: () => opts("steps", Object.entries(LABELS.steps).map(([value, label]) => ({ value, label }))),
  },
  {
    id: "stepsWe", block: "Actividad",
    title: "¿Y cuántos pasos el fin de semana?",
    sub: "Una media aproximada de cada día.",
    valid: () => !!d.stepsWe,
    render: () => opts("stepsWe", [
      { value: SAME, label: "Igual que entre semana", desc: LABELS.steps[d.steps] },
      ...Object.entries(LABELS.steps).map(([value, label]) => ({ value, label })),
    ]),
  },
  {
    id: "trainDays", block: "Actividad",
    title: "¿Cuántos días entrenas a la semana?",
    sub: "Gimnasio, correr, deporte… Si no entrenas, elige 0.",
    valid: () => d.trainDays != null,
    render: () => chips("trainDays", range(0, 7).map((n) => ({ value: n, label: n })), { num: true, grid: true }),
  },
  {
    id: "training", block: "Actividad", when: () => d.trainDays > 0,
    title: "Tu entrenamiento",
    sub: "Piensa en una sesión típica.",
    valid: () => d.trainType && d.trainMin && d.trainIntensity,
    render: () => `
      ${group("Tipo", chips("trainType", Object.entries(LABELS.trainType).map(([value, label]) => ({ value, label }))))}
      ${group("Duración", chips("trainMin", [30, 45, 60, 75, 90].map((n) => ({ value: n, label: n === 90 ? "90+ min" : `${n} min` })), { num: true }))}
      ${group("Intensidad", chips("trainIntensity", Object.entries(LABELS.trainIntensity).map(([value, label]) => ({ value, label }))))}`,
  },
  {
    id: "goal", block: "Objetivo",
    title: "¿Cuál es tu objetivo?",
    valid: () => !!d.goal && !(d.goal === "perder" && (isUnderweight(d) || needsRealWeight(d))),
    render: () => opts("goal", [
      { value: "perder", label: "Perder grasa", desc: "Comer algo por debajo de tu gasto, cuidando el músculo" },
      { value: "mantener", label: "Mantener mi peso", desc: "Comer lo que gastas" },
      { value: "ganar", label: "Ganar músculo", desc: "Un pequeño superávit para construir músculo" },
    ]),
    live: () => (d.goal === "perder" && needsRealWeight(d)
      ? '<span class="warn">Si eres de complexión delgada, necesitamos tu peso real antes de proponerte perder: puede que no te convenga. Pésate o elige otro objetivo.</span>'
      : d.goal === "perder" && isUnderweight(d)
      ? `<span class="warn">Con tu altura, ${fmt(d.weight)} kg ya está por debajo de lo saludable, así que perder más no te conviene. Elige mantener o ganar y, si te preocupa tu peso, habla con un profesional de la salud.</span>`
      : ""),
  },
  {
    id: "pace", block: "Objetivo", when: () => d.goal === "perder",
    title: "¿A qué ritmo quieres perder?",
    valid: () => d.pace in LOSS_RATE,
    render: () => {
      const kgw = (r) => fmt(Math.round(d.weight * r * 20) / 20);
      return opts("pace", [
        { value: "suave", label: "Suave", desc: `≈ ${kgw(LOSS_RATE.suave)} kg/semana · más fácil de mantener` },
        { value: "moderado", label: "Moderado", desc: `≈ ${kgw(LOSS_RATE.moderado)} kg/semana · el equilibrio recomendado` },
        { value: "agresivo", label: "Agresivo", desc: `≈ ${kgw(LOSS_RATE.agresivo)} kg/semana · más exigente` },
      ]);
    },
  },
  {
    id: "gain", block: "Objetivo", when: () => d.goal === "ganar", rerender: true,
    title: "Tu experiencia y ritmo",
    sub: "Cuanta menos experiencia entrenando fuerza, más rápido se gana músculo.",
    valid: () => d.experience && (d.pace === "suave" || d.pace === "moderado"),
    render: () => {
      const g = GAIN[d.experience];
      const kgm = (k) => (g ? ` · ≈ ${fmt(Math.round(d.weight * g[k].month * 10) / 10)} kg/mes` : "");
      return `
        ${group("Experiencia", chips("experience", [
          { value: "principiante", label: "Menos de 1 año" },
          { value: "intermedio", label: "1 – 3 años" },
          { value: "avanzado", label: "Más de 3 años" },
        ]))}
        ${group("Ritmo", opts("pace", [
          { value: "suave", label: "Suave", desc: `Menos grasa ganada${kgm("suave")}` },
          { value: "moderado", label: "Moderado", desc: `Progreso más rápido${kgm("moderado")}` },
        ]))}`;
    },
  },
  {
    id: "target", block: "Objetivo", when: () => d.goal !== "mantener" && !d.weightEst, // sin peso real, la fecha no significaría nada
    title: "¿Tienes un peso objetivo?",
    sub: "Opcional. Te daremos una fecha aproximada.",
    skip: "No tengo uno",
    onSkip: () => { d.targetWeight = null; },
    valid: () => d.targetWeight == null || (d.goal === "perder"
      ? d.targetWeight < d.weight && d.targetWeight >= minHealthyWeight(d.height)
      : d.targetWeight > d.weight && d.targetWeight <= 250),
    render: () => bignum({ key: "targetWeight", unit: "kg", min: 40, max: 160, step: 0.5, placeholder: d.weight }),
    live: () => {
      if (d.targetWeight == null) return "";
      const diff = d.targetWeight - d.weight;
      if (d.goal === "perder" && diff >= 0) return '<span class="warn">Para perder grasa, el objetivo debe ser menor que tu peso actual.</span>';
      if (d.goal === "perder" && d.targetWeight < minHealthyWeight(d.height)) return `<span class="warn">Para tu altura, por debajo de ${fmt(minHealthyWeight(d.height))} kg no es un peso saludable. Elige uno más alto.</span>`;
      if (d.goal === "ganar" && diff <= 0) return '<span class="warn">Para ganar músculo, el objetivo debe ser mayor que tu peso actual.</span>';
      return `${signed(Math.round(diff * 10) / 10)} kg desde tu peso actual`;
    },
  },
  {
    id: "meals", block: "Preferencias",
    title: "¿Cuántas comidas haces al día?",
    valid: () => !!d.meals,
    render: () => chips("meals", range(3, 6).map((n) => ({ value: n, label: n })), { num: true, grid: true }),
  },
  {
    id: "shops", block: "Preferencias",
    title: "¿Dónde sueles comprar?",
    sub: "Puedes elegir varios. Al buscar un alimento, verás también sus productos.",
    valid: () => d.shops.length > 0,
    render: () => chips("shops", SHOPS.map((s) => ({ value: s.id, label: s.label })), { multi: true }),
  },
  {
    id: "diet", block: "Preferencias",
    title: "¿Qué tipo de alimentación sigues?",
    valid: () => !!d.diet,
    render: () => opts("diet", [
      { value: "omnivora", label: "Omnívora", desc: "Como de todo" },
      { value: "vegetariana", label: "Vegetariana", desc: "Sin carne ni pescado" },
      { value: "vegana", label: "Vegana", desc: "Sin ningún producto animal" },
      { value: "pescetariana", label: "Pescetariana", desc: "Sin carne, con pescado" },
    ]),
  },
  {
    id: "avoid", block: "Preferencias",
    title: "¿Tienes alguna alergia?",
    sub: "Nunca aparecerán en tus recetas ni en la compra. Si tienes celiaquía, marca aquí el gluten.",
    valid: () => d.noAllergies || d.allergies.length > 0,
    render: () => chips("allergies", [
      { value: "__none", label: "Ninguna" },
      ...["Gluten", "Leche", "Huevo", "Frutos secos", "Cacahuete", "Marisco", "Pescado", "Soja", "Sésamo"].map((v) => ({ value: v, label: v })),
    ], { multi: true }),
  },
  {
    id: "intol", block: "Preferencias",
    title: "¿Hay algo que te siente mal?",
    sub: "Cosas que puedes comer, pero no te caen bien. Te avisaremos cuando algo las lleve y no te las propondremos.",
    // Lo que ya está marcado como alergia no se vuelve a preguntar
    init: () => { d.intolerances = intoleranceOptions(d.allergies).filter((v) => d.intolerances.includes(v)); },
    valid: () => d.noIntolerances || d.intolerances.length > 0,
    render: () => chips("intolerances", [
      { value: "__none", label: "Nada" },
      ...intoleranceOptions(d.allergies).map((v) => ({ value: v, label: v })),
    ], { multi: true }),
  },
  {
    id: "tastes", block: "Preferencias",
    title: "Tus gustos",
    sub: "Opcional. Así las recetas se adaptan a ti.",
    render: () => `
      ${group("No quiero que aparezcan", tagField("dislikes", TASTE_DISLIKE))}
      ${group("Me cuestan, pero quiero ir incluyéndolos", `
        <p class="group__hint">Te los propondremos poco a poco y bien integrados: en cremas, salsas, tortillas, al horno…</p>
        ${tagField("toInclude", TASTE_INCLUDE)}`)}`,
  },
  {
    id: "split", block: "Preferencias",
    title: "¿Cómo prefieres repartir tus macros?",
    sub: "Puedes cambiarlo cuando quieras.",
    valid: () => !!d.split,
    render: () => opts("split", [
      { value: "equilibrado", label: "Equilibrado", desc: "Recomendado para la mayoría" },
      { value: "bajo", label: "Más bajo en carbohidratos", desc: "Más grasas, menos hidratos" },
      { value: "alto", label: "Más alto en carbohidratos", desc: "Si haces mucho cardio o deporte" },
    ]),
  },
];

// ---------- Abrir / cerrar ----------
export function openOnboarding({ results = false, steps = null, onDone } = {}) {
  const saved = getProfile();
  editing = !!saved;
  only = steps;
  onClose = onDone;
  loadDraft();

  root = document.createElement("div");
  root.className = "ob";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onInput);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset.tagInput) { e.preventDefault(); addCustomTag(e.target.dataset.tagInput); }
  });

  if (results) { fromProfile = true; renderResults(true); }
  else { fromProfile = !!only; idx = 0; lastPct = 0; render(1); }
}

function loadDraft() {
  const saved = getProfile();
  d = saved ? JSON.parse(JSON.stringify(saved)) : {};
  d.allergies ??= [];
  d.intolerances ??= [];
  // Perfiles de antes de separar el fin de semana: era igual todos los días
  if (saved) { d.jobWe ??= SAME; d.stepsWe ??= SAME; }
  d.dislikes = Array.isArray(d.dislikes) ? d.dislikes : [];
  d.toInclude ??= [];
  d.shops = (d.shops || []).filter((id) => SHOPS.some((s) => s.id === id));
  birthParts = splitBirth(d.birth);
  manualOpen = false;
}

function close() {
  root.remove();
  document.body.classList.remove("ob-open");
  onClose?.();
}

// ---------- Cuestionario ----------
const visibleSteps = () => STEPS.filter((s) => (!only || only.includes(s.id)) && (!s.when || s.when()));
const current = () => visible[idx];

function render(dir) {
  visible = visibleSteps();
  const s = current();
  s.init?.();
  const pct = Math.round((idx / visible.length) * 100);
  const canBack = idx > 0 || editing;
  const isLast = idx === visible.length - 1;

  root.innerHTML = `
    <div class="ob__top">
      <button class="ob__icon" data-act="back" aria-label="${idx > 0 ? "Atrás" : "Cerrar"}" ${canBack ? "" : 'style="visibility:hidden"'}>${idx > 0 ? ICON_BACK : ICON_CLOSE}</button>
      <div class="ob__progress"><span style="width:${lastPct}%"></span></div>
      <span class="ob__icon" style="visibility:hidden"></span>
    </div>
    <div class="ob__body">
      <div class="ob__step ${dir > 0 ? "in-right" : dir < 0 ? "in-left" : ""}">
        ${s.block ? `<p class="eyebrow">${s.block}</p>` : ""}
        <h1 class="h1">${s.title}</h1>
        ${s.sub ? `<p class="lead">${s.sub}</p>` : ""}
        <div class="ob__content">${s.render()}</div>
        ${s.live ? '<p class="ob__live" data-live></p>' : ""}
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-act="next">${s.cta || (isLast ? (only ? "Guardar" : "Ver mis resultados") : "Continuar")}</button>
      ${s.skip ? `<button class="btn btn--text btn--block" data-act="skip">${s.skip}</button>` : ""}
      ${s.id === "welcome" && !editing ? '<button class="btn btn--text btn--block" data-act="restore">Ya tengo una copia</button>' : ""}
    </div>`;

  const bar = root.querySelector(".ob__progress span");
  void bar.offsetWidth;
  bar.style.width = pct + "%";
  lastPct = pct;
  root.querySelectorAll(".range").forEach(paintRange);
  root.querySelectorAll(".bignum__input").forEach(fitBignum);
  refresh();
}

function refresh() {
  const s = current();
  if (!s) return;
  const next = root.querySelector('[data-act="next"]');
  if (next) next.disabled = s.valid ? !s.valid() : false;
  const live = root.querySelector("[data-live]");
  if (live && s.live) {
    live.innerHTML = s.live();
    // En pantallas pequeñas el aviso puede quedar fuera de la vista
    if (live.querySelector(".warn")) live.scrollIntoView({ block: "nearest" });
  }
}

function go(delta) {
  if (busy) return;
  const id = current().id;
  visible = visibleSteps();
  idx = visible.findIndex((s) => s.id === id) + delta;
  if (idx < 0) { idx = 0; if (editing) close(); return; }
  if (idx >= visible.length) return finish();
  render(delta);
}

function finish() {
  // Solo lo que le sienta mal: no cambia el cálculo, así que no se toca nada más
  if (only?.join() === "intol") {
    patchProfile({ intolerances: d.intolerances, noIntolerances: !!d.noIntolerances });
    only = null;
    return close();
  }
  // Limpia respuestas que ya no aplican
  if (d.weightEst) delete d.targetWeight; else { delete d.weightEst; delete d.build; }
  if (d.bfMode !== "known") delete d.bodyFat;
  if (d.bfMode !== "tape") { delete d.waist; delete d.neck; delete d.hip; }
  if (d.sex === "h") delete d.hip;
  if (!(d.trainDays > 0)) { delete d.trainType; delete d.trainMin; delete d.trainIntensity; }
  if (d.goal === "mantener") { delete d.pace; delete d.targetWeight; }
  if (d.goal !== "ganar") delete d.experience;
  saveProfile(d);
  editing = true;
  only = null;
  renderResults(true);
}

// El número grande ocupa justo lo que mide, para que la unidad quede pegada
function fitBignum(el) {
  const len = (el.value || el.placeholder || "0").length;
  el.style.width = `${Math.max(1, len) * 0.62 + 0.1}em`;
}

function paintRange(el) {
  const v = num(el.value), min = num(el.min), max = num(el.max);
  el.style.setProperty("--pct", `${((v - min) / (max - min)) * 100}%`);
}

// ---------- Eventos ----------
function onClick(e) {
  const t = e.target.closest("button");
  if (!t || !root.contains(t)) return;

  if (t.dataset.res) return onResultsAction(t.dataset.res);

  const act = t.dataset.act;
  if (act === "back") return go(-1);
  if (act === "next") return t.disabled ? undefined : go(1);
  if (act === "restore") return restoreBackup();
  if (act === "weight-est" || act === "weight-known") {
    d.weightEst = act === "weight-est";
    d.weight = null;
    return render(0);
  }
  if (act === "skip") { current().onSkip?.(); return go(1); }

  if (t.dataset.opt) {
    const key = t.dataset.opt;
    d[key] = t.hasAttribute("data-num") ? Number(t.dataset.value) : t.dataset.value;
    root.querySelectorAll(`[data-opt="${key}"]`).forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
    if (key === "build") d.weight = estimateWeight(d);
    const s = current();
    if (s.rerender) { const y = root.querySelector(".ob__body").scrollTop; render(0); root.querySelector(".ob__body").scrollTop = y; return; }
    refresh();
    return;
  }

  if (t.dataset.tag) return toggleTag(t.dataset.tag, t.dataset.value);
  if (t.dataset.tagAdd) return addCustomTag(t.dataset.tagAdd);

  if (t.dataset.multi) {
    const key = t.dataset.multi, v = t.dataset.value;
    const none = NONE[key];
    if (v === "__none") { d[none] = !d[none]; if (d[none]) d[key] = []; }
    else {
      if (none) d[none] = false;
      const set = new Set(d[key] || []);
      set.has(v) ? set.delete(v) : set.add(v);
      d[key] = [...set];
    }
    root.querySelectorAll(`[data-multi="${key}"]`).forEach((b) => {
      const on = b.dataset.value === "__none" ? !!d[none] : d[key].includes(b.dataset.value);
      b.setAttribute("aria-pressed", String(on));
    });
    refresh();
  }
}

function onInput(e) {
  const el = e.target;

  if (el.dataset.man) {
    manualDraft[el.dataset.man] = Math.max(0, Math.round(num(el.value) ?? 0));
    const k = manualKcal();
    root.querySelector("[data-man-kcal]").textContent = fmt(k);
    root.querySelector("[data-man-warn]").innerHTML = manualWarn();
    root.querySelector('[data-res="save-manual"]').disabled = k < manualMin();
    return;
  }

  if (el.dataset.birth) {
    birthParts[el.dataset.birth] = Number(el.value);
    d.birth = joinBirth(birthParts);
    return refresh();
  }

  const key = el.dataset.bind;
  if (!key) return;
  if (el.hasAttribute("data-text")) { d[key] = el.value.trim() || null; return refresh(); }

  const n = num(el.value);
  d[key] = n;
  root.querySelectorAll(`[data-bind="${key}"]`).forEach((o) => {
    if (o !== el && n != null) o.value = n;
    if (o.classList.contains("range")) { o.classList.toggle("is-empty", n == null); paintRange(o); }
    if (o.classList.contains("bignum__input")) fitBignum(o);
  });
  refresh();
}

// ---------- Resultados ----------
// Ajuste a mano: mismo mínimo que el cálculo automático (o su recomendación, si ya es menor)
const manualKcal = () => manualDraft.protein * 4 + manualDraft.carbs * 4 + manualDraft.fat * 9;
const manualMin = () => { const p = getProfile(); return Math.min(KCAL_FLOOR[p.sex], getTargets().calc.kcal - 15); };
const manualWarn = () => (manualKcal() < manualMin()
  ? `<span class="warn">Por debajo de ${fmt(Math.min(KCAL_FLOOR[getProfile().sex], getTargets().calc.kcal))} kcal al día es difícil cubrir lo que tu cuerpo necesita. Sube un poco las cantidades.</span>` : "");

function renderResults(animate = false) {
  const p = getProfile();
  const t = getTargets();
  const c = t.calc;

  const pct = (g, k) => Math.round(((g * k) / t.kcal) * 100) || 0;
  const macro = (label, g, k, cls) => `
    <div class="mrow">
      <div class="mrow__head"><span>${label}</span><span><b>${fmt(g)} g</b><span class="mrow__pct">${pct(g, k)} %</span></span></div>
      <div class="bar bar--${cls}"><span style="width:${pct(g, k)}%"></span></div>
    </div>`;

  // Línea del objetivo
  let goalLine = LABELS.goal[p.goal];
  if (p.goal === "perder") goalLine += ` · ritmo ${LABELS.pace[p.pace].toLowerCase()}`;
  if (p.goal === "ganar") goalLine += ` · ${LABELS.experience[p.experience].toLowerCase()}, ritmo ${LABELS.pace[p.pace].toLowerCase()}`;

  // Ritmo y fecha estimada
  let pace = "";
  if (p.goal !== "mantener" && Math.abs(c.weeklyKg) >= 0.005) {
    const rate = p.goal === "perder"
      ? `≈ ${fmt(Math.round(Math.abs(c.weeklyKg) * 100) / 100)} kg menos por semana`
      : `≈ ${fmt(Math.round(((c.weeklyKg * 52) / 12) * 10) / 10)} kg más al mes`;
    const when = c.eta
      ? `<p class="eta__main">Llegarías a <b>${fmt(p.targetWeight)} kg</b> hacia <b>${new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(c.eta.date)}</b></p>
         <p class="muted">Unas ${c.eta.weeks} semanas, si mantienes el plan. Es una estimación: el ritmo real varía.</p>`
      : "";
    pace = `<div class="card eta">${when}<p class="eta__rate ${when ? "" : "eta__rate--solo"}">${rate}</p></div>`;
  }

  const warnings = c.warnings.length
    ? `<div class="notice">${c.warnings.map((w) => `<p>${w}</p>`).join("")}</div>` : "";

  // Hasta 5 kcal es solo el redondeo, no un déficit ni un superávit
  const hasAdjust = Math.abs(c.adjust) > 5;
  const bfNote = c.bf != null ? ` con ${fmt(c.bf)} % de grasa` : "";
  const refNote = c.refWeight < p.weight - 0.5
    ? ` de tu peso de referencia (${fmt(c.refWeight)} kg, ajustado por tu composición corporal)`
    : " de peso corporal";

  const manualPanel = manualOpen ? `
    <div class="card manual">
      <h2 class="h2">Ajustar a mano</h2>
      <p class="muted">Cambia los gramos y las calorías se recalculan solas.</p>
      <div class="manual__grid">
        ${["protein:Proteína", "carbs:Carbohidratos", "fat:Grasas"].map((x) => {
          const [k, l] = x.split(":");
          return `<label class="field"><span class="field__label">${l}</span><span class="field__box"><input data-man="${k}" inputmode="numeric" value="${manualDraft[k]}"><span class="field__unit">g</span></span></label>`;
        }).join("")}
      </div>
      <p class="manual__kcal"><span data-man-kcal>${fmt(manualKcal())}</span> kcal al día</p>
      <p class="ob__live" data-man-warn>${manualWarn()}</p>
      <div class="manual__actions">
        <button class="btn btn--primary" data-res="save-manual" ${manualKcal() < manualMin() ? "disabled" : ""}>Guardar</button>
        <button class="btn btn--ghost" data-res="cancel-manual">Cancelar</button>
      </div>
      ${t.manual ? '<button class="btn btn--text btn--block" data-res="reset-manual">Volver a los valores recomendados</button>' : ""}
    </div>` : "";

  root.innerHTML = `
    <div class="ob__top">
      <button class="ob__icon" data-res="close" aria-label="Cerrar">${ICON_CLOSE}</button>
    </div>
    <div class="ob__body">
      <div class="ob__step ${animate ? "in-right" : ""}">
        <p class="eyebrow">Tu plan diario</p>
        <h1 class="h1">${p.name ? `${esc(p.name)}, este es tu objetivo` : "Este es tu objetivo"}</h1>
        <p class="lead">${goalLine}</p>

        <div class="card card--glow res">
          <div class="res__kcal"><span class="res__num">${fmt(t.kcal)}</span><span class="res__unit">kcal al día</span></div>
          ${t.manual ? '<p class="badge">Ajustado a mano</p>' : ""}
          ${macro("Proteína", t.protein, 4, "p")}
          ${macro("Carbohidratos", t.carbs, 4, "c")}
          ${macro("Grasas", t.fat, 9, "f")}
        </div>

        ${manualPanel}
        ${pace}
        ${warnings}

        <div class="card">
          <h2 class="h2">De dónde sale</h2>
          <div class="calc">
            <div class="calc__row"><span>Metabolismo en reposo<small>${c.bmrFormula}${bfNote}</small></span><b>${fmt(c.bmr)}</b></div>
            <div class="calc__row"><span>Actividad diaria<small>${weekendOf(p).job !== p.job || weekendOf(p).steps !== p.steps ? "Media entre semana y fin de semana" : "Tu día a día y tus pasos"}</small></span><b>${signed(c.daily + c.steps)}</b></div>
            ${c.training ? `<div class="calc__row"><span>Entrenamiento<small>Media diaria de la semana</small></span><b>${signed(c.training)}</b></div>` : ""}
            <div class="calc__row calc__row--total"><span>Gasto total</span><b>${fmt(c.tdee)}</b></div>
            ${hasAdjust ? `<div class="calc__row"><span>Ajuste por tu objetivo<small>${c.adjust < 0 ? "Déficit" : "Superávit"} para ${LABELS.goal[p.goal].toLowerCase()}</small></span><b>${signed(c.adjust)}</b></div>` : ""}
            <div class="calc__row calc__row--total"><span>Tu objetivo${!hasAdjust && c.adjust ? "<small>Redondeado a la decena</small>" : ""}</span><b class="copper">${fmt(c.kcal)} kcal</b></div>
          </div>
          ${p.weightEst ? `<p class="muted calc__est">Calculado con un peso estimado de ${fmt(p.weight)} kg. Cuando te peses, ponlo en tu perfil y se ajustará todo.</p>` : ""}
          <hr class="divider">
          <ul class="explain">
            <li><b>Proteína:</b> ${fmt(c.proteinPerKg)} g por kg${refNote}. Protege el músculo y sacia.</li>
            <li><b>Grasas:</b> en torno al ${Math.round(((c.fat * 9) / c.kcal) * 100)} % de las calorías, nunca por debajo de 0,7 g/kg.</li>
            <li><b>Carbohidratos:</b> el resto de calorías, tu principal fuente de energía.</li>
          </ul>
          ${t.manual ? `<p class="muted" style="margin-top:12px">Tus valores ajustados a mano sustituyen a los recomendados: ${fmt(c.kcal)} kcal · ${fmt(c.protein)} g P · ${fmt(c.carbs)} g C · ${fmt(c.fat)} g G.</p>` : ""}
        </div>

        <div class="card extras">
          <div><span class="muted">Fibra</span><b>${fmt(c.fiber)} g</b><small>al día</small></div>
          <div><span class="muted">Agua</span><b>${fmt(c.water)} L</b><small>${c.waterTraining ? `+${fmt(c.waterTraining)} L si entrenas` : "al día"}</small></div>
        </div>

        <p class="disclaimer">Son estimaciones pensadas para personas sanas. Si estás embarazada, en periodo de lactancia o tienes alguna condición médica, consulta a un profesional.</p>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-res="done">${fromProfile ? "Listo" : "Empezar"}</button>
      <div class="ob__foot-row">
        ${manualOpen ? "" : '<button class="btn btn--text" data-res="manual">Ajustar a mano</button>'}
        <button class="btn btn--text" data-res="edit">Editar respuestas</button>
      </div>
    </div>`;
}

function onResultsAction(a) {
  const t = getTargets();
  switch (a) {
    case "close":
    case "done":
      if (!fromProfile) location.hash = "#/hoy";
      return close();
    case "manual":
      manualDraft = { protein: t.protein, carbs: t.carbs, fat: t.fat };
      manualOpen = true;
      renderResults();
      root.querySelector(".manual")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    case "save-manual":
      setManualTargets(manualDraft);
      manualOpen = false;
      return renderResults();
    case "cancel-manual":
      manualOpen = false;
      return renderResults();
    case "reset-manual":
      clearManualTargets();
      manualOpen = false;
      return renderResults();
    case "edit":
      loadDraft();
      editing = true;
      fromProfile = true;
      idx = 0; lastPct = 0;
      return render(1);
  }
}
