// Filtrar recetas: qué se puede elegir, qué recetas cumplen y la pantalla para elegirlo.
// Un filtro es { [grupo]: [opciones] }. Dentro de un grupo vale cualquiera de las elegidas
// (pasta o arroz); entre grupos se tienen que cumplir todos (pasta y rápida).
import { MEALS, needsOf, fitsDiet } from "./recipes.js";
import { CUISINES, TYPES, LEVELS } from "./recipe-tags.js";
import { availability, hasPantry } from "./recommend.js";
import { hasNone } from "./intolerances.js";

const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const ICON_FILTER = '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M7.5 12h9M10.5 17h3"/></svg>';

const bucket = (n, limits) => (n == null ? [] : [String(limits.find((l) => n <= l) ?? "mas")]);
const isMain = (r) => r.meals.some((m) => m === "comida" || m === "cena");

// Se calcula con los valores de 1 ración
function stylesOf(r) {
  if (r.treat) return ["capricho"];
  const { kcal, p, f } = r.per, out = [], main = isMain(r);
  if (!kcal) return out;
  const prot = (p * 4) / kcal, fat = (f * 9) / kcal;
  if (kcal <= (main ? 400 : 200)) out.push("ligera");
  if (prot >= 0.25 && p >= (main ? 25 : 12)) out.push("proteina");
  const sweet = r.types?.some((t) => t === "bolleria" || t === "crema");
  if (!sweet && prot >= (main ? 0.15 : 0.12) && fat <= 0.4 && kcal >= (main ? 350 : 100) && kcal <= 700) out.push("equilibrada");
  return out;
}

const dietsOf = (r) => [
  fitsDiet(r, "vegetariana") && "vegetariana", fitsDiet(r, "vegana") && "vegana",
  !r.unchecked && !r.allergens.includes("Gluten") && hasNone(r, "Gluten") && "gluten",
  // Ni siquiera quesos curados: casi no tienen lactosa, pero no es lo mismo que "sin"
  !r.unchecked && !r.allergens.includes("Leche") && hasNone(r, "Lactosa") && "lactosa",
].filter(Boolean);

const GROUPS = [
  { id: "meal", label: "Momento", opts: MEALS.map((m) => [m.id, m.label]), of: (r) => r.meals },
  { id: "time", label: "Tiempo total", opts: [["15", "Hasta 15 min"], ["30", "15 a 30 min"], ["60", "30 min a 1 hora"], ["mas", "Más de 1 hora"]], of: (r) => bucket(r.min, [15, 30, 60]) },
  { id: "taste", label: "Sabor", opts: [["salado", "Salado"], ["dulce", "Dulce"]], of: (r) => [r.taste] },
  { id: "type", label: "Tipo de plato", opts: Object.entries(TYPES), of: (r) => r.types || [] },
  { id: "cuisine", label: "Cocina", opts: Object.entries(CUISINES), of: (r) => [r.cuisine] },
  { id: "style", label: "Estilo", opts: [["ligera", "Ligera"], ["equilibrada", "Equilibrada"], ["proteina", "Alta en proteína"], ["capricho", "Capricho"]], of: stylesOf },
  { id: "kcal", label: "Calorías de 1 ración", opts: [["300", "Hasta 300"], ["500", "300 a 500"], ["700", "500 a 700"], ["mas", "Más de 700"]], of: (r) => bucket(Math.round(r.per.kcal), [300, 500, 700]) },
  { id: "diet", label: "Que sea", all: true, hint: "Según sus ingredientes. Si eres celíaco o tienes alergia, revisa siempre las etiquetas.", opts: [["vegetariana", "Vegetariana"], ["vegana", "Vegana"], ["gluten", "Sin gluten"], ["lactosa", "Sin lactosa"]], of: dietsOf },
  { id: "people", label: "La receta es para", opts: [["1", "1 persona"], ["varias", "Varias personas"]], of: (r) => [r.serves > 1 ? "varias" : "1"] },
  { id: "level", label: "Dificultad", opts: Object.entries(LEVELS), of: (r) => [String(r.level)] },
  { id: "tool", label: "Se hace con", opts: [["nada", "Sin cocinar"], ["fuego", "Sartén u olla"], ["horno", "Horno"], ["microondas", "Microondas"], ["airfryer", "Air fryer"], ["batidora", "Batidora"], ["robot", "Robot de cocina"], ["tostadora", "Tostadora"]], of: needsOf },
  { id: "home", label: "En tu cocina", opts: [["todo", "Lo tengo todo en casa"]], of: (r) => (hasPantry() && availability(r).tier === 0 ? ["todo"] : []) },
];

// Lo que cumple cada receta, para no calcularlo en cada toque
const facts = (r) => Object.fromEntries(GROUPS.map((g) => [g.id, g.of(r)]));
const passes = (g, has, sel) => !sel?.length || (g.all ? sel.every((x) => has.includes(x)) : sel.some((x) => has.includes(x)));
const fits = (x, f) => GROUPS.every((g) => !f[g.id]?.length || passes(g, x[g.id], f[g.id]));

export function applyFilter(list, f) {
  const used = GROUPS.filter((g) => f[g.id]?.length);
  return used.length ? list.filter((r) => used.every((g) => passes(g, g.of(r), f[g.id]))) : list;
}
// Atajo «Sin cocinar»: lo pone solo o lo quita
export const isNoCook = (f) => f.tool?.length === 1 && f.tool[0] === "nada";
export const toggleNoCook = (f) => ({ ...f, tool: isNoCook(f) ? [] : ["nada"] });
export const countActive = (f) => GROUPS.reduce((n, g) => n + (f[g.id]?.length || 0), 0);

// ---------- Botón y resumen de lo elegido ----------
export function filterButton(f, attr) {
  const n = countActive(f);
  return `<button class="chip chip--filter" ${attr} aria-pressed="${n > 0}">${ICON_FILTER}Filtrar${n ? `<b>${n}</b>` : ""}</button>`;
}
// Cada filtro puesto se quita con un toque
export function activeHtml(f, attr) {
  const on = GROUPS.flatMap((g) => g.opts.filter(([id]) => f[g.id]?.includes(id)).map(([id, label]) => ({ g, id, label })));
  if (!on.length) return "";
  return `<div class="f-active">${on.map((x) => `<button class="f-tag" ${attr}="${x.g.id}:${x.id}" aria-label="Quitar el filtro ${x.label}">${x.label}${x.g.id === "kcal" ? " kcal" : ""}${ICON_CLOSE}</button>`).join("")}
    <button class="f-clear" ${attr}="">Borrar todo</button></div>`;
}
// Quita uno ("grupo:opción") o todos ("")
export function removeFilter(f, key) {
  if (!key) return {};
  const [g, id] = key.split(":");
  return { ...f, [g]: f[g].filter((x) => x !== id) };
}

// ---------- Pantalla ----------
// list: recetas entre las que se filtra · onApply(filtro)
export function openFilters({ filter, list, onApply }) {
  const f = Object.fromEntries(GROUPS.map((g) => [g.id, [...(filter[g.id] || [])]]));
  const rows = list.map(facts);
  const root = document.createElement("div");
  root.className = "ob sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Filtrar recetas");
  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  const close = () => {
    root.remove();
    if (!document.querySelector(".ob")) document.body.classList.remove("ob-open");
  };

  // Solo las opciones que existen entre sus recetas (o que ya están puestas)
  const groups = GROUPS.map((g) => ({ ...g, opts: g.opts.filter(([id]) => f[g.id].includes(id) || rows.some((x) => x[g.id].includes(id))) }))
    .filter((g) => g.opts.length > 1 || (g.id === "home" && g.opts.length));

  root.innerHTML = `
    <div class="ob__top"><button class="ob__icon" data-x="close" aria-label="Cerrar sin cambiar">${ICON_CLOSE}</button><p class="sheet__title"><b>Filtrar</b></p><button class="f-reset" data-x="reset">Borrar</button></div>
    <div class="ob__body"><div class="ob__step in-right">
      ${groups.map((g) => `
        <div class="group">
          <p class="group__label">${g.label}</p>
          ${g.hint ? `<p class="group__hint">${g.hint}</p>` : ""}
          <div class="chips">${g.opts.map(([id, label]) => `<button class="chip" data-g="${g.id}" data-o="${id}">${label}</button>`).join("")}</div>
        </div>`).join("")}
    </div></div>
    <div class="ob__foot"><button class="btn btn--primary btn--block" data-x="apply"></button></div>`;

  // Lo que dejaría 0 recetas se apaga, para no llegar a una lista vacía
  function paint() {
    root.querySelectorAll("[data-g]").forEach((b) => {
      const { g, o } = b.dataset, on = f[g].includes(o);
      const all = GROUPS.find((x) => x.id === g).all;
      const tryF = { ...f, [g]: all ? [...f[g].filter((x) => x !== o), o] : [o] };
      b.setAttribute("aria-pressed", String(on));
      b.disabled = !on && !rows.some((x) => fits(x, tryF));
    });
    const n = rows.filter((x) => fits(x, f)).length;
    const go = root.querySelector('[data-x="apply"]');
    go.textContent = n ? `Ver ${n} ${n === 1 ? "receta" : "recetas"}` : "Ninguna receta cumple todo";
    go.disabled = !n;
    root.querySelector('[data-x="reset"]').style.visibility = countActive(f) ? "" : "hidden";
  }
  paint();

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { g, o, x } = b.dataset;
    if (g) { f[g] = f[g].includes(o) ? f[g].filter((v) => v !== o) : [...f[g], o]; return paint(); }
    if (x === "close") return close();
    if (x === "reset") { GROUPS.forEach((v) => { f[v.id] = []; }); return paint(); }
    if (x === "apply") { close(); onApply(f); }
  });
}
