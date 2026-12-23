// Catálogo de productos de supermercado (de Open Food Facts, limpiado).
// Cada súper es un archivo data/products/<id>.json que solo se descarga si lo has elegido.
// Formato de cada fila:
// [código, nombre, marca, tiendas(bits), kcal, prot, carb, grasa, fibra, azúcar|null, saturadas|null, sal|null, ml(0/1), "ración:125;envase:500"]
import { SHOPS } from "./shops.js";
import { getProfile } from "./profile.js";
import { storage } from "./storage.js";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const byId = new Map();          // todos los productos cargados
const byShop = new Map();        // id súper → lista de productos
const loading = new Map();       // id súper → promesa

function parsePortions(str) {
  if (!str) return [];
  const list = str.split(";").map((p) => { const [label, g] = p.split(":"); return { label, grams: Number(g) }; });
  // Si el "envase" es varias raciones (p. ej. pack de 4 yogures), no lo ofrecemos
  const racion = list.find((p) => p.label === "ración");
  return racion ? list.filter((p) => p.label !== "envase" || p.grams <= racion.grams * 1.5) : list;
}

// Algunos nombres vienen con códigos de HTML (&quot;Sarita&quot;)
const CODES = { quot: '"', amp: "&", apos: "'", "#39": "'", "#039": "'", lt: "<", gt: ">", nbsp: " " };
const clean = (s) => String(s ?? "").replace(/&(quot|amp|apos|#0?39|lt|gt|nbsp);/g, (_, k) => CODES[k]);

function toFood(r) {
  const [code, rawName, rawBrand, mask, kcal, p, c, f, fi, sugar, sat, salt, ml, portions] = r;
  const name = clean(rawName), brand = clean(rawBrand);
  const extra = {};
  if (sugar != null) extra.sugar = sugar;
  if (sat != null) extra.sat = sat;
  if (salt != null) extra.salt = salt;
  return {
    id: "p-" + code,
    name, brand,
    product: true,
    cat: "Supermercado",
    shops: SHOPS.filter((_, i) => mask & (1 << i)).map((s) => s.id),
    per100: { kcal, p, c, f, fi },
    extra,
    unit: ml ? "ml" : "g",
    portions: parsePortions(portions),
    _n: norm(`${name} ${brand}`),
  };
}

// Supermercados elegidos en el perfil que tienen catálogo
export const myShops = () => (getProfile()?.shops || []).filter((id) => SHOPS.some((s) => s.id === id));

function loadShop(id) {
  if (byShop.has(id)) return Promise.resolve();
  if (!loading.has(id)) {
    loading.set(id, fetch(`./data/products/${id}.json`)
      .then((r) => { if (!r.ok) throw new Error("catálogo no disponible"); return r.json(); })
      .then((rows) => {
        const list = rows.map((r) => {
          const food = byId.get("p-" + r[0]) || toFood(r);
          byId.set(food.id, food);
          return food;
        });
        byShop.set(id, list);
      })
      .catch(() => { loading.delete(id); }));
  }
  return loading.get(id);
}

export const loadMyProducts = () => Promise.all(myShops().map(loadShop));
export const productsReady = () => myShops().every((id) => byShop.has(id));
// Texto mientras no están: cargando, o sin poder cargarse (la primera vez hace falta conexión)
export const productsWaitText = () => (myShops().some((id) => !byShop.has(id) && loading.has(id))
  ? "Cargando productos de tus supermercados…"
  : "No hemos podido cargar los productos de tus supermercados. La primera vez hace falta conexión: vuelve a intentarlo cuando la tengas.");

// Productos vistos desde "Buscar en internet": se guardan para recientes y favoritos
const webFoods = () => storage.get("webFoods", []);
export function rememberWebFood(food) {
  const { _n, ...clean } = food;
  storage.set("webFoods", [clean, ...webFoods().filter((f) => f.id !== food.id)].slice(0, 150));
}

export function getProduct(id) {
  return byId.get(id) || webFoods().find((f) => f.id === id);
}

// Búsqueda en tus súper (o en uno concreto)
export function searchProducts(query, { shop, limit = 25 } = {}) {
  const words = norm(query).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  // Raíz de las palabras largas: "proteico" → "protei" (encuentra "proteínas"), "pechugas" → "pechug"
  const stems = words.map((w) => (w.length >= 6 ? w.slice(0, w.length - 2) : w));
  const shops = shop ? [shop] : myShops();
  const seen = new Set();
  const hits = [];
  for (const id of shops) {
    for (const f of byShop.get(id) || []) {
      if (seen.has(f.id) || !stems.every((w) => f._n.includes(w))) continue;
      seen.add(f.id);
      hits.push(f);
    }
  }
  const q = words.join(" ");
  const exact = (f) => words.every((w) => f._n.includes(w));
  const score = (f) => (f._n.startsWith(q) ? 0 : f._n.split(/[\s(/,+]+/).some((t) => t.startsWith(stems[0])) ? 1 : 2) + (exact(f) ? 0 : 3);
  return hits
    .map((f) => [score(f), f])
    .sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length)
    .slice(0, limit)
    .map(([, f]) => f);
}

// Súper que mostrar en la etiqueta: el primero de los tuyos donde se vende
export function shopOf(food) {
  const mine = myShops();
  return food.shops?.find((s) => mine.includes(s)) || food.shops?.[0];
}

// ---------- Buscar en internet (Open Food Facts) ----------
const num = (v) => (typeof v === "number" ? v : parseFloat(v));
export async function searchOnline(query) {
  // es.openfoodfacts.org ya busca solo productos vendidos en España
  const url = "https://es.openfoodfacts.org/cgi/search.pl?" + new URLSearchParams({
    search_terms: query, json: 1, page_size: 30,
    fields: "code,product_name,product_name_es,brands,nutriments,serving_quantity,quantity,stores_tags",
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status === 503 || res.status === 429 ? "busy" : "error");
  const data = await res.json().catch(() => { throw new Error("error"); });
  const out = [];
  for (const p of data.products || []) {
    const n = p.nutriments || {};
    let kcal = num(n["energy-kcal_100g"]);
    if (!(kcal >= 0) && num(n.energy_100g) >= 0) kcal = num(n.energy_100g) / 4.184;
    const v = { kcal, p: num(n.proteins_100g), c: num(n.carbohydrates_100g), f: num(n.fat_100g), fi: num(n.fiber_100g) || 0 };
    const name = (p.product_name_es || p.product_name || "").trim();
    if (!name || ![v.kcal, v.p, v.c, v.f].every((x) => x >= 0) || v.kcal > 900 || v.p + v.c + v.f > 102) continue;
    const r1 = (x) => Math.round(x * 10) / 10;
    const extra = {};
    if (num(n.sugars_100g) >= 0) extra.sugar = r1(num(n.sugars_100g));
    if (num(n["saturated-fat_100g"]) >= 0) extra.sat = r1(num(n["saturated-fat_100g"]));
    if (num(n.salt_100g) >= 0) extra.salt = r1(num(n.salt_100g));
    const sq = num(p.serving_quantity);
    const brand = (p.brands || "").split(",")[0].trim();
    out.push({
      id: "p-" + p.code, name, brand, product: true, web: true, cat: "Supermercado",
      shops: SHOPS.filter((s) => (p.stores_tags || []).some((t) => t.includes(s.id))).map((s) => s.id),
      per100: { kcal: r1(v.kcal), p: r1(v.p), c: r1(v.c), f: r1(v.f), fi: r1(v.fi) },
      extra,
      unit: /\d\s*(ml|cl|l)\b/i.test(p.quantity || "") ? "ml" : "g",
      portions: sq >= 5 && sq <= 600 ? [{ label: "ración", grams: r1(sq) }] : [],
      _n: norm(`${name} ${brand}`),
    });
  }
  return out;
}
