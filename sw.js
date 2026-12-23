// Service worker: guarda los archivos de la app para que funcione sin conexión.
// Al publicar una versión nueva, sube el número de CACHE para que los móviles se actualicen.
const CACHE = "minutri-v43";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./js/theme.js",
  "./js/app.js",
  "./js/screens.js",
  "./js/icons.js",
  "./js/storage.js",
  "./js/nutrition.js",
  "./js/profile.js",
  "./js/onboarding.js",
  "./js/foods-data.js",
  "./js/foods-more.js",
  "./js/foods.js",
  "./js/diary.js",
  "./js/freedays.js",
  "./js/freesheet.js",
  "./js/month.js",
  "./js/calsheet.js",
  "./js/eatout.js",
  "./js/outsheet.js",
  "./js/foodsheet.js",
  "./js/today.js",
  "./js/quick.js",
  "./js/toast.js",
  "./js/backup.js",
  "./js/shops.js",
  "./js/shopsheet.js",
  "./js/colorsheet.js",
  "./js/products.js",
  "./js/kitchen.js",
  "./js/kitchensheet.js",
  "./js/cocina.js",
  "./js/recipes-data.js",
  "./js/recipes-es.js",
  "./js/recipes-mundo.js",
  "./js/recipes-dulces.js",
  "./js/recipes-picoteo.js",
  "./js/recipes-ligeras.js",
  "./js/recipes-rapidas.js",
  "./js/recipe-tags.js",
  "./js/filters.js",
  "./js/recipes.js",
  "./js/tastes.js",
  "./js/recommend.js",
  "./js/mydishes.js",
  "./js/intolerances.js",
  "./js/shopping.js",
  "./js/compra.js",
  "./js/planner.js",
  "./js/plansheet.js",
  "./js/dishsheet.js",
  "./js/recetas.js",
  "./js/recipesheet.js",
  "./icons/icon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

// "reload": pide los archivos al servidor, no a la memoria del navegador, para no mezclar versiones
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Borra las versiones viejas, pero conserva los catálogos de súper ya descargados
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const now = await caches.open(CACHE);
    for (const key of await caches.keys()) {
      // Solo las de esta app: en la misma dirección puede haber otras apps con las suyas
      if (key === CACHE || !key.startsWith("minutri-")) continue;
      const old = await caches.open(key);
      for (const req of await old.keys()) {
        if (new URL(req.url).pathname.includes("/data/products/") && !(await now.match(req))) await now.put(req, await old.match(req));
      }
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Con mala cobertura no se espera más de 3 s; y tras una espera así, durante medio minuto
// se usa directamente la copia guardada (los archivos llegan por tandas y sumarían esperas).
const SLOW = 3000;
const SLOW_REST = 30000;
let slowUntil = 0;

async function respond(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const key = request.url.split(/[?#]/)[0]; // sin lo que añaden algunos enlaces compartidos (?fbclid=…)
  const saved = await cache.match(key);
  // Siempre pregunta al servidor si hay algo nuevo
  const network = fetch(request, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await cache.put(key, res.clone());
    // Un fallo puntual del servidor no debe sustituir a una copia buena
    return res.ok || !saved ? res : saved;
  });
  if (!saved) return network;
  event.waitUntil(network.catch(() => {}));
  if (Date.now() < slowUntil) return saved;
  let timer;
  const slow = new Promise((resolve) => { timer = setTimeout(() => { slowUntil = Date.now() + SLOW_REST; resolve(saved); }, SLOW); });
  return Promise.race([network.catch(() => saved).finally(() => clearTimeout(timer)), slow]);
}

// Primero la red (para recibir cambios); si no hay conexión o va muy lenta, la copia guardada.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Solo los archivos de la app (los catálogos de súper se guardan al usarlos por primera vez)
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(respond(event));
});
