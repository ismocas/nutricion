// Pantallas de la app.
import { icons } from "./icons.js";
import { getProfile, getTargets, fmt } from "./profile.js";
import { LABELS, weekendOf } from "./nutrition.js";
import { renderToday, handleTodayAction } from "./today.js";
import { shopLabel } from "./shops.js";
import { renderCocina, handleCocinaAction } from "./cocina.js";
import { renderRecetas, handleRecetasAction, handleRecetasInput } from "./recetas.js";
import { renderCompra, handleCompraAction, handleCompraInput, handleCompraEnter } from "./compra.js";
import { openShopSheet } from "./shopsheet.js";
import { openColorSheet } from "./colorsheet.js";
import { openOnboarding } from "./onboarding.js";
import { saveBackup, restoreBackup, lastBackupText } from "./backup.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function greeting() {
  const h = new Date().getHours();
  if (h >= 6 && h < 14) return "Buenos días";
  if (h >= 14 && h < 21) return "Buenas tardes";
  return "Buenas noches";
}

const noProfile = `
  <div class="stack">
    <button class="btn btn--primary btn--block" data-action="onboarding">Calcular mis objetivos</button>
  </div>`;

const row = (label, value) => `<div class="list__row"><span>${label}</span><b>${value}</b></div>`;

export const screens = {
  hoy: {
    title: "Hoy",
    render: renderToday,
    onAction: handleTodayAction,
  },

  cocina: {
    title: "Mi cocina",
    render: renderCocina,
    onAction: handleCocinaAction,
  },

  recetas: {
    title: "Recetas",
    render: renderRecetas,
    onAction: handleRecetasAction,
    onInput: handleRecetasInput,
  },

  compra: {
    title: "Lista de la compra",
    render: renderCompra,
    onAction: handleCompraAction,
    onInput: handleCompraInput,
    onEnter: handleCompraEnter,
  },

  perfil: {
    title: "Perfil",
    render: () => {
      const p = getProfile();
      const t = getTargets();
      if (!t) return `
        <p class="eyebrow">Perfil</p>
        <h1 class="h1">Tu perfil y objetivo</h1>
        <p class="lead">Unas preguntas sobre ti para calcular tus calorías y macros diarios.</p>
        ${noProfile}`;

      const c = t.calc;
      const we = weekendOf(p);
      let goal = LABELS.goal[p.goal];
      if (p.pace) goal += ` · ritmo ${LABELS.pace[p.pace].toLowerCase()}`;
      const training = p.trainDays > 0
        ? `${p.trainDays} días · ${LABELS.trainType[p.trainType]} · ${p.trainMin === 90 ? "90+" : p.trainMin} min`
        : "No entreno";
      const allergies = p.noAllergies || !p.allergies?.length ? "Ninguna" : p.allergies.join(", ");

      const intol = p.intolerances.length ? p.intolerances.join(", ") : p.noIntolerances ? "Nada" : "";

      return `
        <div class="prof-head">
          <div class="avatar">${esc((p.name || "·").charAt(0).toUpperCase())}</div>
          <div>
            <h1 class="h1" style="font-size:24px">${p.name ? esc(p.name) : "Tu perfil"}</h1>
            <p class="muted">${goal}</p>
          </div>
        </div>

        <div class="card card--glow">
          <p class="eyebrow">Objetivo diario${t.manual ? " · ajustado a mano" : ""}</p>
          <p class="h1">${fmt(t.kcal)} <span class="muted" style="font-size:15px">kcal</span></p>
          <div class="macros">
            <div class="macro"><div class="macro__name">Prot</div><div class="macro__val">${fmt(t.protein)} g</div></div>
            <div class="macro"><div class="macro__name">Carb</div><div class="macro__val">${fmt(t.carbs)} g</div></div>
            <div class="macro"><div class="macro__name">Grasa</div><div class="macro__val">${fmt(t.fat)} g</div></div>
          </div>
          <button class="link" data-action="plan">Ver cómo se calcula y ajustar</button>
        </div>

        <div class="card">
          <h2 class="h2">Tus datos</h2>
          <div class="list">
            ${row("Edad", `${c.age} años`)}
            ${row("Altura", `${fmt(p.height)} cm`)}
            ${p.weightEst
              ? `<button class="list__row list__row--btn" data-action="weight"><span>Peso estimado</span><b>≈ ${fmt(p.weight)} kg<em class="list__cta list__cta--sub">Poner el real</em></b></button>`
              : row("Peso", `${fmt(p.weight)} kg`)}
            ${row("% de grasa", c.bf != null ? `${fmt(c.bf)} %` : "—")}
            ${p.targetWeight ? row("Peso objetivo", `${fmt(p.targetWeight)} kg`) : ""}
            ${row("Día a día", LABELS.job[p.job])}
            ${we.job !== p.job ? row("Fin de semana", LABELS.job[we.job]) : ""}
            ${row("Pasos", LABELS.steps[p.steps])}
            ${we.steps !== p.steps ? row("Pasos en finde", LABELS.steps[we.steps]) : ""}
            ${row("Entreno", training)}
          </div>
        </div>

        <div class="card">
          <h2 class="h2">Preferencias</h2>
          <div class="list">
            <button class="list__row list__row--btn" data-action="shops"><span>Supermercados</span><b>${p.shops.length ? esc(p.shops.map(shopLabel).join(", ")) : '<em class="list__cta">Elegir</em>'}</b></button>
            ${row("Comidas al día", p.meals)}
            ${row("Alimentación", LABELS.diet[p.diet])}
            ${row("Alergias", esc(allergies))}
            <button class="list__row list__row--btn" data-action="intol"><span>Me sienta mal</span><b>${intol ? esc(intol) : '<em class="list__cta">Elegir</em>'}</b></button>
            ${row("No quiero", p.dislikes.length ? esc(p.dislikes.join(", ")) : "—")}
            ${row("Quiero ir incluyendo", p.toInclude.length ? esc(p.toInclude.join(", ")) : "—")}
            ${row("Reparto de macros", LABELS.split[p.split])}
          </div>
        </div>

        <div class="stack">
          <button class="btn btn--ghost btn--block" data-action="onboarding">Editar mis respuestas</button>
        </div>

        <div class="card">
          <h2 class="h2">Colores</h2>
          <div class="list">
            <button class="list__row list__row--btn" data-action="colors"><span>Fondo y principal</span><b><i class="dots"><i style="background:var(--bg)"></i><i style="background:var(--copper)"></i></i>${window.Theme.label()}</b></button>
          </div>
        </div>

        <div class="card">
          <h2 class="h2">Copia de seguridad</h2>
          <p class="bk__text">Tus datos solo están en este dispositivo. Guarda una copia de vez en cuando para no perderlos si lo cambias.</p>
          <div class="list">${row("Última copia", lastBackupText())}</div>
          <div class="stack bk__btns">
            <button class="btn btn--ghost btn--block" data-action="backup-save">Guardar una copia</button>
            <button class="btn btn--text btn--block" data-action="backup-restore">Recuperar una copia</button>
          </div>
          <p class="bk__note">El archivo no lleva contraseña e incluye tu peso y tus comidas: guárdalo en un sitio tuyo.</p>
        </div>

        <p class="credits">Datos de productos de supermercado: <a href="https://es.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, bajo licencia ODbL. Los aporta la comunidad y pueden contener errores. Parte de los alimentos básicos: <a href="https://ciqual.anses.fr" target="_blank" rel="noopener">tabla Ciqual 2020</a>, de ANSES, bajo licencia CC BY 4.0.</p>`;
    },
    onAction: (action, el, route) => {
      const keep = () => route({ keepScroll: true });
      if (action === "shops") openShopSheet({ onDone: keep });
      if (action === "colors") openColorSheet({ onDone: keep });
      if (action === "intol") openOnboarding({ steps: ["intol"], onDone: keep });
      if (action === "weight") openOnboarding({ steps: ["body", "build"], onDone: keep });
      if (action === "backup-save") saveBackup().then((ok) => ok && keep());
      if (action === "backup-restore") restoreBackup();
    },
  },
};

// Orden y etiquetas de la barra inferior
export const tabs = [
  { id: "hoy",     label: "Hoy",     icon: icons.today },
  { id: "cocina",  label: "Cocina",  icon: icons.kitchen },
  { id: "recetas", label: "Recetas", icon: icons.recipes },
  { id: "compra",  label: "Compra",  icon: icons.cart },
  { id: "perfil",  label: "Perfil",  icon: icons.profile },
];
