// Hoja para elegir supermercados (desde Perfil o desde el buscador).
import { SHOPS } from "./shops.js";
import { getProfile, setShops } from "./profile.js";
import { showToast } from "./toast.js";

const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';

export function openShopSheet({ onDone } = {}) {
  let picked = (getProfile()?.shops || []).filter((id) => SHOPS.some((s) => s.id === id));
  const root = document.createElement("div");
  root.className = "ob sheet sheet--top";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.innerHTML = `
    <div class="ob__top">
      <button class="ob__icon" data-a="close" aria-label="Cerrar">${ICON_CLOSE}</button>
      <p class="sheet__title">Supermercados</p>
      <span class="ob__icon" style="visibility:hidden"></span>
    </div>
    <div class="ob__body">
      <div class="ob__step in-right">
        <p class="eyebrow">Preferencias</p>
        <h1 class="h1">¿Dónde sueles comprar?</h1>
        <p class="lead">Puedes elegir varios. Al buscar un alimento, verás también sus productos.</p>
        <div class="chips" style="margin-top:24px">
          ${SHOPS.map((s) => [s.id, s.label]).map(([id, label]) =>
            `<button class="chip" data-shop="${id}" aria-pressed="${picked.includes(id)}">${label}</button>`).join("")}
        </div>
      </div>
    </div>
    <div class="ob__foot">
      <button class="btn btn--primary btn--block" data-a="save">Guardar</button>
    </div>`;

  const close = () => { root.remove(); if (!document.querySelector(".ob")) document.body.classList.remove("ob-open"); };
  const refresh = () => { root.querySelector('[data-a="save"]').disabled = !picked.length; };

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.shop) {
      const id = t.dataset.shop;
      picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
      t.setAttribute("aria-pressed", String(picked.includes(id)));
      return refresh();
    }
    if (t.dataset.a === "close") return close();
    if (t.dataset.a === "save" && picked.length) {
      setShops(picked);
      close();
      showToast("Supermercados guardados", { duration: 2000 });
      onDone?.();
    }
  });

  document.body.appendChild(root);
  document.body.classList.add("ob-open");
  refresh();
}
