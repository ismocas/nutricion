// Comida fuera: calorías aproximadas de una comida que no se puede contar (restaurante, cumpleaños…).
// En el diario es una entrada más, con out: { size, drinks }. Sus valores ya van calculados,
// así que un cambio en el perfil no toca lo que se apuntó antes.
import { getProfile, getTargets } from "./profile.js";
import { slotsFor } from "./diary.js";
import { SLOT_WEIGHT } from "./recipes.js";

export const OUT_ID = "out";
export const OUT_NAME = "Comida fuera";
export const DRINKS_KCAL = 250; // un par de copas de vino o cañas

// x: respecto a lo que tocaría en esa comida para mantener el peso
export const SIZES = [
  { id: "ligera", label: "Ligera", desc: "Poca cantidad", x: 0.8 },
  { id: "normal", label: "Normal", desc: "Lo de siempre, sin pasarte", x: 1.15 },
  { id: "abundante", label: "Abundante", desc: "Más de lo habitual", x: 1.6 },
  { id: "comilona", label: "Comilona", desc: "De celebración, con de todo", x: 2.2 },
];
const sizeOf = (id) => SIZES.find((s) => s.id === id) || SIZES[1];

// Calorías aproximadas, de 50 en 50: más detalle sería engañoso
export function outKcal(size, slot) {
  // Lo que gasta al día, no su objetivo: el plato del restaurante no es más pequeño por estar perdiendo peso
  const total = getTargets()?.tdee || 2000;
  const ids = new Set([...slotsFor(getProfile()?.meals).map((s) => s.id), slot]);
  const sum = [...ids].reduce((a, id) => a + SLOT_WEIGHT[id], 0);
  return Math.max(50, Math.round((total * (SLOT_WEIGHT[slot] / sum) * sizeOf(size).x) / 50) * 50);
}

// Reparto típico de restaurante: 18 % proteína, 40 % carbohidratos, 42 % grasa.
// El alcohol aporta calorías que no son de ninguno de los tres: solo se cuenta su poco de azúcar.
function outValues(size, drinks, slot) {
  const food = outKcal(size, slot), r = Math.round;
  return {
    kcal: food + (drinks ? DRINKS_KCAL : 0),
    p: r((food * 0.18) / 4), c: r((food * 0.4) / 4) + (drinks ? 10 : 0), f: r((food * 0.42) / 9), fi: r(food * 0.008),
  };
}

export function outEntry({ size, drinks, name, slot }) {
  return {
    foodId: OUT_ID, name: name.trim() || OUT_NAME, slot,
    per100: outValues(size, drinks, slot), portion: null, qty: 100, unit: "g",
    out: { size, drinks: !!drinks },
  };
}

// "Abundante · con alcohol", o "Comida fuera · abundante" si le ha puesto nombre
export function outText(e) {
  const size = sizeOf(e.out.size).label;
  return (e.name === OUT_NAME ? size : `${OUT_NAME} · ${size.toLowerCase()}`) + (e.out.drinks ? " · con alcohol" : "");
}
