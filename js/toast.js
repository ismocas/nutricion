// Aviso breve en la parte de abajo, con una acción opcional (p. ej. "Deshacer").
let el, timer;

export function showToast(text, { action, onAction, duration = 4500 } = {}) {
  el?.remove();
  clearTimeout(timer);
  const node = document.createElement("div");
  el = node;
  node.className = "toast";
  node.setAttribute("role", "status");
  node.innerHTML = `<span>${text}</span>${action ? `<button>${action}</button>` : ""}`;
  document.body.appendChild(node);
  requestAnimationFrame(() => node.classList.add("is-in"));
  node.querySelector("button")?.addEventListener("click", () => { hideToast(); onAction?.(); });
  timer = setTimeout(hideToast, duration);
}

export function hideToast() {
  if (!el) return;
  const node = el;
  el = null;
  node.classList.remove("is-in");
  setTimeout(() => node.remove(), 250);
}
