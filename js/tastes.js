// Dieta y gustos: qué recetas se ocultan, cuáles se pueden hacer "sin" algo
// y cuáles llevan un alimento que el usuario quiere ir incluyendo.
// Los ingredientes llegan ya con { id, name, cat } (los prepara recipes.js).
import { REMOVABLE, KEY_INGS } from "./recipes-data.js";
import { flagsOf, norm } from "./foods.js";
import { allergensInFood } from "./mydishes.js";
import { getProfile } from "./profile.js";

// ---------- Reconocer un alimento escrito por el usuario ----------
// "Tomates" y "tomate", "nuez" y "nueces" se reducen a lo mismo
const stem = (w) => w.replace(/z$/, "c").replace(/s$/, "").replace(/e$/, "");
const SKIP = new Set(["de", "del", "la", "el", "los", "las", "con", "en", "y", "al", "a"]);
const stems = (text) => norm(text).split(/[^a-z0-9ñ]+/).filter((w) => w && !SKIP.has(w)).map(stem);

const VEG = "Verduras y hortalizas";
const NOT_VEG = /^(cebolla|ajo|aceitunas|tomate)/; // nadie los cuenta como "comer verdura"
const MEAT = ["Carnes y aves", "Embutidos"];
const DAIRY = ["Lácteos", "Quesos"];
const isFish = (i) => i.cat === "Pescados y mariscos";
const SHELLFISH = /^(gambas|mejillones|calamares|pulpo|sepia)/;
const isShellfish = (i) => SHELLFISH.test(i.id) || (isFish(i) && /M/.test(flagsOf(i.id) || ""));

// Palabras que nombran un grupo entero y no un ingrediente
const GROUPS = [
  ["verdura", (i) => i.cat === VEG && !NOT_VEG.test(i.id)],
  ["hortaliza", (i) => i.cat === VEG && !NOT_VEG.test(i.id)],
  ["fruta", (i) => i.cat === "Frutas" && i.id !== "limon"],
  ["legumbre", (i) => /^(garbanzos|lentejas|alubias|judiones|habas|habitas|frijoles|guisantes-secos)/.test(i.id)],
  ["pescado azul", (i) => /^(salmon|atun|bonito|ventresca|sardinas|caballa|melva|jurel|boquerones|anchoas)/.test(i.id)],
  ["pescado blanco", (i) => /^(merluza|bacalao|dorada|lubina|lenguado|rape)/.test(i.id)],
  ["pescado", (i) => isFish(i) && !isShellfish(i)],
  ["marisco", isShellfish],
  ["carne", (i) => MEAT.includes(i.cat)],
  ["carne roja", (i) => /ternera|cordero/.test(i.id)],
  ["cerdo", (i) => /cerdo|jamon|chorizo|bacon|lomo-|panceta|tocino|lacon|morcilla|sobrasada|salchich|longaniza|fuet|iberic/.test(i.id)],
  ["embutido", (i) => i.cat === "Embutidos"],
  ["queso", (i) => i.cat === "Quesos" || i.id.startsWith("queso")],
  ["lacteo", (i) => DAIRY.includes(i.cat)],
  ["fruto seco", (i) => i.cat === "Frutos secos y semillas" && !i.id.startsWith("semillas")],
  ["seta", (i) => /^(champinones|seta|portobello|shiitake|boletus|niscalos)/.test(i.id)],
  ["picante", (i) => /guindilla|picante|cayena|chile|jalapeno|tabasco|sriracha|gochujang|kimchi|pasta-de-curry/.test(i.id)],
];

// { ids: ingredientes de la receta que coinciden, named: si el plato va justo de eso }
export function matchTag(r, tag) {
  const words = stems(tag);
  if (!words.length) return { ids: [], named: false };
  const inName = stems(r.name);
  const group = GROUPS.find(([name]) => stems(name).join(" ") === words.join(" "));
  const ids = r.ings
    .filter((i) => (group ? group[1](i) : words.every((w) => stems(i.name).includes(w))))
    .map((i) => i.id);
  const named = words.every((w) => inName.includes(w)) || (words[0] === "ensalada" && r.icon === "salad");
  return { ids, named };
}

// ---------- Dieta ----------
export function dietBans(diet, i) {
  if (!diet || diet === "omnivora") return false;
  if (MEAT.includes(i.cat) || /caldo-de-(pollo|carne|jamon)|manteca-|gelatina-neutra/.test(i.id)) return true;
  if (diet === "pescetariana") return false;
  if (isFish(i) || /caldo-de-pescado|salsa-de-(pescado|ostras)|salsa-perrins|kimchi/.test(i.id)) return true;
  if (diet === "vegetariana") return false;
  // Vegana
  return i.cat === "Huevos" || DAIRY.includes(i.cat) || i.id === "miel" || i.id === "pesto" || i.id === "noquis" || allergensInFood(i).some((a) => a === "Leche" || a === "Huevo");
}

// ---------- Resultado para una receta ----------
// Casi siempre secundarios; el resto de casos está en REMOVABLE, receta a receta
const MINOR = new Set(["cebolla", "ajo", "limon", "miel"]);
function canRemove(r, id, named) {
  if (REMOVABLE[r.id]?.includes(id) || r.drop?.includes(id)) return true;
  if (named || KEY_INGS[r.id]?.includes(id) || r.key?.includes(id)) return false;
  return MINOR.has(id) || id.startsWith("k-");
}

const MAX_REMOVED = 2; // quitar más ya sería otro plato

// { hide: null | "diet" | "taste", without: [ids] }
export function fitFor(r) {
  const p = getProfile();
  const without = new Set();
  for (const i of r.ings) {
    if (!dietBans(p?.diet, i)) continue;
    if (!canRemove(r, i.id, false)) return { hide: "diet", without: [] };
    without.add(i.id);
  }
  for (const tag of p?.dislikes || []) {
    const { ids, named } = matchTag(r, tag);
    if ((named && !ids.length) || !ids.every((id) => canRemove(r, id, named))) return { hide: "taste", without: [] };
    ids.forEach((id) => without.add(id));
  }
  return without.size > MAX_REMOVED ? { hide: "taste", without: [] } : { hide: null, without: [...without] };
}

// Alimentos de "quiero ir incluyéndolos" que lleva la receta: [{ tag, name }]
export function includesIn(r) {
  return (getProfile()?.toInclude || []).flatMap((tag) => {
    const { ids, named } = matchTag(r, tag);
    if (!ids.length && !named) return [];
    const ings = r.ings.filter((i) => ids.includes(i.id));
    // "Verduras" en general: solo cuenta si hay una cantidad que se note (una ensalada, siempre)
    if (stems(tag).join(" ") === "verdura" && r.icon !== "salad" &&ings.reduce((a, i) => a + (i.grams || 0), 0) < 75) return [];
    // Se nombra el ingrediente que más pesa: "calabacín" dice más que "verduras"
    const top = ings.sort((a, b) => (b.grams || 0) - (a.grams || 0))[0];
    return [{ tag, name: (top?.name || tag).toLowerCase() }];
  });
}
