// Supermercados con catálogo. El orden importa: coincide con los bits de "tiendas"
// de cada producto en data/products/*.json.
export const SHOPS = [
  { id: "mercadona", label: "Mercadona" },
  { id: "lidl", label: "Lidl" },
  { id: "dia", label: "Dia" },
  { id: "aldi", label: "Aldi" },
  { id: "carrefour", label: "Carrefour" },
  { id: "alcampo", label: "Alcampo" },
  { id: "consum", label: "Consum" },
];

export const shopLabel = (id) => SHOPS.find((s) => s.id === id)?.label ?? id;
