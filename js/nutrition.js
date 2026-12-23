// Cálculo de calorías y macros a partir del perfil.
// Todas las cifras están en kg, cm, kcal y gramos.

export const KCAL_PER_KG_FAT = 7700;

// ---------- Etiquetas (las usan cuestionario y perfil) ----------
export const LABELS = {
  sex: { h: "Hombre", m: "Mujer" },
  job: {
    sentado: "Sentado casi todo el día",
    mixto: "De pie a ratos",
    depie: "De pie casi todo el día",
    fisico: "Trabajo físico",
  },
  steps: { lt5: "Menos de 5.000", "5-8": "5.000 – 8.000", "8-12": "8.000 – 12.000", gt12: "Más de 12.000" },
  trainType: { fuerza: "Fuerza", cardio: "Cardio", mixto: "Mixto", deporte: "Deporte" },
  trainIntensity: { suave: "Suave", moderada: "Moderada", alta: "Alta" },
  goal: { perder: "Perder grasa", mantener: "Mantener peso", ganar: "Ganar músculo" },
  pace: { suave: "Suave", moderado: "Moderado", agresivo: "Agresivo" },
  experience: { principiante: "Principiante", intermedio: "Intermedio", avanzado: "Avanzado" },
  diet: { omnivora: "Omnívora", vegetariana: "Vegetariana", vegana: "Vegana", pescetariana: "Pescetariana" },
  split: { equilibrado: "Equilibrado", bajo: "Más bajo en carbohidratos", alto: "Más alto en carbohidratos" },
};

// ---------- Tablas ----------
// Factor de actividad diaria (sin entreno ni pasos extra)
const JOB_FACTOR = { sentado: 1.2, mixto: 1.3, depie: 1.4, fisico: 1.55 };
// Pasos medios de cada rango
const STEPS_AVG = { lt5: 3500, "5-8": 6500, "8-12": 10000, gt12: 14000 };
// kcal netas por paso y kg de peso (≈ 0,5 kcal/kg/km, ~1.300 pasos/km)
const KCAL_PER_STEP_KG = 0.0004;
// Pasos que ya van incluidos en el factor "sedentario"
const STEPS_BASELINE = 3000;
// Intensidad del entreno en METs
const MET = {
  fuerza:  { suave: 3.5, moderada: 5.0, alta: 6.0 },
  cardio:  { suave: 5.0, moderada: 7.0, alta: 9.5 },
  mixto:   { suave: 4.5, moderada: 6.0, alta: 8.0 },
  deporte: { suave: 5.0, moderada: 7.0, alta: 9.0 },
};
// Pérdida semanal (% del peso corporal)
export const LOSS_RATE = { suave: 0.005, moderado: 0.0075, agresivo: 0.01 };
// Ganancia: superávit (% del gasto) y ganancia esperada (% del peso al mes)
export const GAIN = {
  principiante: { suave: { surplus: 0.10, month: 0.010 }, moderado: { surplus: 0.15, month: 0.015 } },
  intermedio:   { suave: { surplus: 0.07, month: 0.005 }, moderado: { surplus: 0.10, month: 0.0075 } },
  avanzado:     { suave: { surplus: 0.05, month: 0.0025 }, moderado: { surplus: 0.07, month: 0.004 } },
};
// Proteína en g por kg de peso de referencia
const PROTEIN_PER_KG = { perder: 2.2, mantener: 1.8, ganar: 2.0 };
// % de calorías que vienen de la grasa
const FAT_SHARE = { equilibrado: 0.28, bajo: 0.40, alto: 0.20 };
const FAT_MIN_PER_KG = 0.7;
const MAX_DEFICIT = 0.30;            // nunca más del 30 % por debajo del gasto
export const KCAL_FLOOR = { h: 1500, m: 1200 };
const HEALTHY_BMI_MIN = 18.5;        // por debajo no se propone perder peso

// ---------- Utilidades ----------
export function ageFrom(birth, today = new Date()) {
  if (!birth) return null;
  const b = new Date(birth + "T00:00:00");
  let age = today.getFullYear() - b.getFullYear();
  const m = today.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < b.getDate())) age--;
  return age;
}

// % de grasa estimado con medidas (método de la Marina de EE. UU., en cm)
export function navyBodyFat({ sex, height, waist, neck, hip }) {
  if (!height || !waist || !neck) return null;
  let bf;
  if (sex === "h") {
    if (waist - neck <= 0) return null;
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
  } else {
    if (!hip || waist + hip - neck <= 0) return null;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(height)) - 450;
  }
  return Math.round(bf * 10) / 10;
}

export function bodyFatOf(p) {
  if (p.bfMode === "known" && p.bodyFat) return p.bodyFat;
  if (p.bfMode === "tape") return navyBodyFat(p);
  return null;
}

// Fin de semana: lo suyo si es distinto; si no (o en perfiles anteriores), lo de entre semana
export const SAME = "igual";
export const weekendOf = (p) => ({
  job: p.jobWe && p.jobWe !== SAME ? p.jobWe : p.job,
  steps: p.stepsWe && p.stepsWe !== SAME ? p.stepsWe : p.steps,
});
// Media diaria de una semana: 5 días de un tipo y 2 del otro
const weekMean = (weekday, weekend) => (weekday * 5 + weekend * 2) / 7;

const round = (n, step = 1) => Math.round(n / step) * step;

// Peso más bajo que se considera saludable para una altura (al medio kilo)
export const minHealthyWeight = (height) => Math.ceil(HEALTHY_BMI_MIN * (height / 100) ** 2 * 2) / 2;
export const isUnderweight = (p) => p.weight < minHealthyWeight(p.height);

// Peso aproximado para quien no lo sabe: un IMC típico de cada complexión, aplicado a su altura
const BUILD_BMI = {
  h: { delgada: 20, media: 23.5, fuerte: 26.5, algo: 28.5, bastante: 34 },
  m: { delgada: 19.5, media: 22.5, fuerte: 25, algo: 28, bastante: 34 },
};
export function estimateWeight({ sex, height, build }) {
  const bmi = BUILD_BMI[sex]?.[build];
  return bmi && height ? Math.round(bmi * (height / 100) ** 2) : null;
}
// Peso estimado y complexión delgada: podría estar ya por debajo de lo saludable sin que lo sepamos
export const needsRealWeight = (p) => !!p.weightEst && p.build === "delgada";

// ---------- Cálculo principal ----------
export function calculate(p) {
  const kg = p.weight;
  const h = p.height;
  const age = ageFrom(p.birth);
  const warnings = [];

  // 1. Metabolismo en reposo
  const bf = bodyFatOf(p);
  const lbm = bf != null ? kg * (1 - bf / 100) : null;
  const bmr = lbm != null
    ? 370 + 21.6 * lbm
    : 10 * kg + 6.25 * h - 5 * age + (p.sex === "h" ? 5 : -161);
  const bmrFormula = lbm != null ? "Katch-McArdle" : "Mifflin-St Jeor";

  // 2. Gasto diario (media de la semana)
  const we = weekendOf(p);
  const jobKcal = (job) => bmr * (JOB_FACTOR[job] ?? 1.2) - bmr;
  const stepsKcal = (s) => Math.max(0, (STEPS_AVG[s] ?? STEPS_BASELINE) - STEPS_BASELINE) * KCAL_PER_STEP_KG * kg;
  const daily = weekMean(jobKcal(p.job), jobKcal(we.job));
  const steps = weekMean(stepsKcal(p.steps), stepsKcal(we.steps));
  let training = 0;
  if (p.trainDays > 0 && p.trainType && p.trainIntensity && p.trainMin) {
    const met = MET[p.trainType][p.trainIntensity];
    training = (p.trainDays * (p.trainMin / 60) * (met - 1) * kg) / 7;
  }
  const tdee = bmr + daily + steps + training;

  // 3. Calorías objetivo
  let kcal = tdee;
  let weeklyKg = 0; // cambio de peso esperado por semana (negativo = pérdida)
  if (p.goal === "perder" && isUnderweight(p)) {
    warnings.push("Con tu altura, tu peso ya está por debajo de lo saludable, así que no te proponemos comer menos de lo que gastas. Si te preocupa tu peso, habla con un profesional de la salud.");
  } else if (p.goal === "perder" && needsRealWeight(p)) {
    warnings.push("Sin saber tu peso real y con una complexión delgada, no te proponemos comer menos de lo que gastas. Pésate y ponlo en tu perfil para calcularlo bien.");
  } else if (p.goal === "perder") {
    const wanted = (kg * (LOSS_RATE[p.pace] ?? LOSS_RATE.moderado) * KCAL_PER_KG_FAT) / 7;
    let deficit = wanted;
    if (deficit > tdee * MAX_DEFICIT) {
      deficit = tdee * MAX_DEFICIT;
      warnings.push("El ritmo elegido suponía un déficit demasiado grande para ti, así que lo hemos limitado a un 30 % por debajo de tu gasto.");
    }
    kcal = tdee - deficit;
    const floor = KCAL_FLOOR[p.sex] ?? 1200;
    if (kcal < floor) {
      kcal = Math.min(floor, tdee);
      warnings.push(`No bajamos de ${floor} kcal al día: por debajo es difícil cubrir tus necesidades de nutrientes. Con tu gasto actual, la forma más eficaz de perder grasa es aumentar la actividad (por ejemplo, los pasos diarios).`);
    }
    weeklyKg = -((tdee - kcal) * 7) / KCAL_PER_KG_FAT;
  } else if (p.goal === "ganar") {
    const g = GAIN[p.experience]?.[p.pace] ?? GAIN.principiante.suave;
    kcal = tdee * (1 + g.surplus);
    weeklyKg = (kg * g.month * 12) / 52;
  }
  kcal = round(kcal, 10);

  // 4. Peso de referencia para proteína y grasa
  //    (evita cifras exageradas cuando hay bastante grasa corporal)
  let refWeight = kg;
  const bmi = kg / (h / 100) ** 2;
  if (lbm != null) {
    const healthyBf = p.sex === "h" ? 0.15 : 0.25;
    refWeight = Math.min(kg, lbm / (1 - healthyBf));
  } else if (bmi > 27) {
    const ideal = 24 * (h / 100) ** 2;
    refWeight = ideal + 0.4 * (kg - ideal);
  }

  // 5. Macros
  const proteinPerKg = PROTEIN_PER_KG[p.goal] ?? 1.8;
  const protein = round(refWeight * proteinPerKg);
  let fat = Math.max((kcal * (FAT_SHARE[p.split] ?? 0.28)) / 9, refWeight * FAT_MIN_PER_KG);
  let carbs = (kcal - protein * 4 - fat * 9) / 4;
  if (carbs < 0) {
    fat = Math.max(refWeight * FAT_MIN_PER_KG, (kcal - protein * 4) / 9);
    carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  }
  fat = round(fat);
  carbs = round(carbs);

  // 6. Extras
  const fiber = round((kcal / 1000) * 14);
  const water = round((kg * 35) / 1000, 0.1);
  const waterTraining = p.trainDays > 0 && p.trainMin ? round((p.trainMin / 60) * 0.5, 0.1) : 0;

  // 7. Fecha estimada para el peso objetivo
  let eta = null;
  if (p.targetWeight && Math.abs(weeklyKg) >= 0.05) {
    const diff = p.targetWeight - kg;
    if (Math.sign(diff) === Math.sign(weeklyKg)) {
      const weeks = diff / weeklyKg;
      eta = { date: new Date(Date.now() + weeks * 7 * 86400000), weeks: Math.round(weeks) };
    }
  }

  return {
    age, bf, lbm, bmi,
    bmr: round(bmr), bmrFormula,
    daily: round(daily), steps: round(steps), training: round(training),
    tdee: round(tdee), adjust: round(kcal - tdee),
    kcal, protein, fat, carbs,
    proteinPerKg, refWeight: round(refWeight, 0.1),
    fiber, water, waterTraining,
    weeklyKg, eta, warnings,
  };
}
