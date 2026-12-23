// Etiquetas de las recetas: cocina, tipo de plato, sabor, dificultad y si es un capricho.
// Formato: "cocina|tipos de plato|dulce o salado|dificultad 1-3|capricho"
// El resto de filtros (tiempo, calorías, estilo, dieta…) se calcula solo (ver filters.js).

export const CUISINES = {
  es: "Española", it: "Italiana", fr: "Francesa", gr: "Griega", ar: "Árabe y turca", mx: "Mexicana", la: "Latinoamericana",
  us: "Estadounidense", cn: "China", jp: "Japonesa", in: "India", sea: "Tailandesa y vietnamita", kr: "Coreana", eu: "Otras de Europa", casa: "Casera de siempre",
};
export const TYPES = {
  ensalada: "Ensaladas", sopa: "Sopas, cremas y guisos", verdura: "Verduras", legumbre: "Legumbres", arroz: "Arroz y cereales", pasta: "Pasta", patata: "Patata",
  huevo: "Huevos", carne: "Carne", pescado: "Pescado y marisco", tofu: "Tofu", pan: "Tostadas y bocadillos", masa: "Pizzas, empanadas y wraps", picar: "Para picar",
  avena: "Avena, yogur y batidos", fruta: "Con fruta", crema: "Postres de cuchara", bolleria: "Bizcochos, tartas y masas dulces",
};
export const LEVELS = { 1: "Fácil", 2: "Media", 3: "Elaborada" };

// Las 43 primeras (recipes-data.js). Las nuevas llevan su "tag" en la propia receta.
const FIRST = {
  "tostada-aguacate-huevo": "casa|pan huevo|salado|1",
  "porridge-platano": "casa|avena fruta|dulce|1",
  "avena-nocturna": "casa|avena fruta|dulce|1",
  "tortitas-avena": "us|avena fruta|dulce|1",
  "skyr-fresas-granola": "casa|avena fruta|dulce|1",
  "tostada-tomate-jamon": "es|pan carne|salado|1",
  "revuelto-espinacas": "casa|huevo verdura|salado|1",
  "tostada-requeson-fresas": "casa|pan fruta|dulce|1",
  "batido-platano-cacahuete": "casa|avena fruta|dulce|1",
  "pollo-curry-arroz": "in|arroz carne|salado|1",
  "lentejas-rapidas": "es|legumbre sopa verdura|salado|1",
  "pasta-atun-tomate": "it|pasta pescado|salado|1",
  "ensalada-garbanzos": "es|ensalada legumbre pescado|salado|1",
  "bowl-salmon": "jp|arroz pescado|salado|1",
  "espaguetis-bolonesa": "it|pasta carne|salado|1",
  "wok-pollo-verduras": "cn|carne verdura arroz|salado|1",
  "quinoa-feta": "gr|arroz verdura|salado|1",
  "cuscus-pollo": "ar|arroz carne verdura|salado|1",
  "arroz-tres-delicias": "cn|arroz huevo|salado|1",
  "ternera-pimientos": "casa|carne patata verdura|salado|1",
  "alubias-espinacas-huevo": "es|legumbre verdura huevo|salado|1",
  "ensalada-pasta": "it|ensalada pasta|salado|1",
  "noquis-pesto-pollo": "it|pasta carne|salado|1",
  "merluza-horno-patata": "es|pescado patata|salado|1",
  "salmon-brocoli": "casa|pescado verdura|salado|1",
  "tortilla-calabacin": "es|huevo verdura|salado|1",
  "crema-calabacin": "casa|sopa verdura|salado|1",
  "fajitas-pollo": "mx|masa carne|salado|1",
  "pavo-champinones": "casa|carne verdura|salado|1",
  "gambas-esparragos": "es|pescado verdura|salado|1",
  "revuelto-champinones-jamon": "es|huevo verdura|salado|1",
  "ensalada-pollo-yogur": "casa|ensalada carne|salado|1",
  "hamburguesa-boniato": "us|carne pan patata|salado|2",
  "pizza-wrap": "it|masa|salado|1",
  "tofu-verduras": "cn|tofu arroz verdura|salado|1",
  "calabacines-atun": "casa|verdura pescado|salado|1",
  "crema-calabaza": "casa|sopa verdura|salado|1",
  "hummus-zanahoria": "ar|legumbre verdura picar|salado|1",
  "queso-batido-cacao": "casa|crema fruta|dulce|1",
  "bolitas-avena": "casa|avena picar|dulce|1",
  "manzana-canela": "casa|fruta crema|dulce|1",
  "bizcocho-taza": "casa|bolleria|dulce|1",
  "tortitas-arroz-cacahuete": "casa|pan fruta|dulce|1",
};
// De las primeras, las que también valen como postre
export const ALSO_DESSERT = ["queso-batido-cacao", "manzana-canela", "bizcocho-taza", "skyr-fresas-granola"];

export function tagsOf(r) {
  const [cuisine, types, taste, level, treat] = (r.tag || FIRST[r.id] || "||||").split("|");
  return { cuisine: cuisine || null, types: types ? types.split(" ") : [], taste: taste || null, level: Number(level) || null, treat: treat === "capricho" };
}
