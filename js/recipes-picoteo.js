// Recetario, 4.ª tanda: caprichos y picoteo. Mismo formato que recipes-es.js.
import { PRECALENTAR } from "./recipes-data.js";

const FREIR = "Para saber si el aceite está listo, echa una miga de pan: tiene que burbujear enseguida y dorarse en unos 30 segundos. Si humea, está demasiado caliente: aparta la sartén un momento.";
const PAPEL = "Pásalo a un plato con papel de cocina, para que suelte el aceite que sobra.";
const POLLO = "Está hecho cuando, al cortar el trozo más grueso, la carne es blanca y no queda nada rosado.";
const PICADA = "Al ser carne picada, tiene que quedar hecha también por dentro.";
const HORNO = (t) => `Enciende el horno a ${t} °C, con calor arriba y abajo.`;
const HORNO_PIZZA = "Enciende el horno a 250 °C, o al máximo que llegue, con calor arriba y abajo y la bandeja dentro. Espera unos 15 minutos: tiene que estar muy caliente.";
const PIZZA_HECHA = "Está hecha cuando el borde está dorado, el queso burbujea y, al levantarla con una espátula, la base también tiene color.";

export const RECIPES_PICOTEO = [
  // ==================== Hamburguesas, perritos y sándwiches ====================
  {
    id: "hamburguesa-clasica", name: "Hamburguesa clásica con queso", icon: "meat",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "us|carne pan|salado|1|capricho", drop: ["pepinillos-en-vinagre", "cebolla", "tomate"],
    ing: ["pan-de-hamburguesa-brioche 70*", "carne-picada-de-ternera 150", "cheddar 20*", "lechuga 20", "tomate 40", "cebolla 25", "pepinillos-en-vinagre 15*", "ketchup 15*", "mostaza-salsa 7*", "aceite-de-oliva 4*", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Forma con la carne una hamburguesa algo más ancha que el pan, porque encoge, y de unos 2 cm de grosor. Hunde un poco el centro con el dedo para que no se abombe. No la amases mucho.",
      "Lava la lechuga y el tomate. Corta el tomate y la cebolla en rodajas finas.",
      "Tuesta el pan abierto en una sartén a fuego medio, 1 minuto por la parte de dentro, y resérvalo.",
      `Echa el aceite y sube a fuego fuerte. Pon sal y pimienta a la carne justo antes de cocinarla, y hazla unos 4 minutos por cada lado, sin aplastarla. ${PICADA}`,
      "En el último minuto, pon el queso encima y tapa la sartén para que se funda.",
      "Monta la hamburguesa: base del pan, lechuga, tomate, la carne con el queso, cebolla, pepinillos, las salsas y la tapa.",
    ],
  },
  {
    id: "smash-burger", name: "Smash burger doble", icon: "meat",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "us|carne pan|salado|2|capricho", drop: ["pepinillos-en-vinagre"],
    ing: ["pan-de-hamburguesa-brioche 70*", "carne-picada-de-ternera-20-grasa 160", "queso-fundido-en-lonchas-tranchetes 40*", "cebolla 30", "pepinillos-en-vinagre 15*", "salsa-para-hamburguesa 15*", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Divide la carne en dos bolas, sin apretarlas. Déjalas en la nevera hasta el momento de usarlas. Corta la cebolla en tiras lo más finas que puedas.",
      "Tuesta el pan abierto en una sartén a fuego medio, 1 minuto por la parte de dentro, y resérvalo.",
      "Calienta la misma sartén, sin aceite, a fuego muy fuerte durante 2 minutos. Pon una bola, cúbrela con un trozo de papel de horno y aplástala con el fondo de un cazo hasta que quede muy fina. Quita el papel enseguida.",
      "Pon encima un poco de cebolla, sal y pimienta. Déjala 2 minutos sin moverla, hasta que los bordes estén tostados.",
      "Ráscala bien con una espátula para darle la vuelta sin perder la costra. Pon el queso y espera 1 minuto, hasta que no quede nada rosado. Repite con la otra bola.",
      "Unta la salsa en el pan y monta las dos carnes, una sobre otra, con los pepinillos.",
    ],
    tip: "Abre la ventana o pon el extractor al máximo: hace bastante humo.",
  },
  {
    id: "hamburguesa-pollo-crujiente", name: "Hamburguesa de pollo crujiente", icon: "meat",
    meals: ["comida", "cena"], min: 30, need: ["fuego|airfryer|horno"], tag: "us|carne pan|salado|2|capricho", drop: ["pepinillos-en-vinagre"],
    ing: ["pan-de-hamburguesa-brioche 70*", "pechuga-de-pollo 130", "yogur-natural 30", "harina-de-trigo 15", "cereales-tipo-corn-flakes 25", "lechuga 25", "mayonesa 15*", "pepinillos-en-vinagre 15*", "aceite-de-oliva 10* = 1 cucharada", "k-pimenton-dulce = ½ cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Aplana la pechuga con un vaso o un mazo hasta que tenga 1,5 cm de grosor en todas partes: así se hace por igual. Ponle sal.",
      "Mezcla en un plato hondo el yogur, la harina, el pimentón y el ajo. En otro plato, machaca los cereales con la mano hasta que queden migas gruesas.",
      "Pasa el pollo por la mezcla de yogur y después por los cereales, apretando para que se peguen.",
      {
        fuego: `Calienta el aceite en una sartén antiadherente a fuego medio. Haz el pollo unos 5 minutos por cada lado, hasta que esté dorado. Si se tuesta muy rápido, baja el fuego. ${POLLO}`,
        airfryer: `Echa el aceite en hilo por encima y ponlo en la cesta a 190 °C unos 14 minutos, dándole la vuelta a la mitad. ${POLLO}`,
        horno: `Ponlo en una bandeja con papel de horno, echa el aceite en hilo por encima y hornéalo a 210 °C, con el horno ya caliente, unos 20 minutos, dándole la vuelta a la mitad. ${POLLO}`,
      },
      "Tuesta el pan. Unta la mayonesa y móntalo con la lechuga lavada, el pollo y los pepinillos.",
    ],
  },
  {
    id: "hamburguesa-garbanzos", name: "Hamburguesa vegetal de garbanzos", icon: "meat", serves: 2,
    meals: ["comida", "cena"], min: 35, need: ["fuego|horno|airfryer"], tag: "casa|legumbre pan|salado|2", drop: ["aguacate"], key: ["k-comino"], gentle: true,
    ing: ["garbanzos-de-bote-escurridos 250", "pan-de-hamburguesa 120*", "zanahoria 70*", "cebolla 55*", "ajo 5*", "huevo 55*", "pan-rallado 30*", "aguacate 70*", "tomate 60*", "lechuga 40", "aceite-de-oliva 16*", "k-comino = 1 cucharadita", "k-pimenton-dulce = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      "Aclara los garbanzos y sécalos muy bien con un paño. Aplástalos con un tenedor en un bol, dejando algunos trozos.",
      "Pela y ralla la zanahoria. Pela la cebolla y el ajo, y pícalos muy finos.",
      "Mézclalo todo con el huevo, el pan rallado, el comino, el pimentón y la sal. Tiene que poder moldearse: si se pega mucho, añade un poco más de pan rallado. Déjalo 10 minutos en la nevera.",
      "Forma 2 hamburguesas de unos 2 cm de grosor, apretándolas bien.",
      {
        fuego: "Calienta el aceite en una sartén antiadherente a fuego medio y hazlas unos 5 minutos por cada lado, hasta que estén doradas. Dales la vuelta una sola vez, con cuidado.",
        horno: "Ponlas en una bandeja con papel de horno, píntalas con el aceite y hornéalas a 200 °C, con el horno ya caliente, unos 25 minutos, dándoles la vuelta a la mitad.",
        airfryer: "Píntalas con el aceite y ponlas en la cesta, sobre papel de horno, a 190 °C unos 15 minutos, dándoles la vuelta a la mitad.",
      },
      "Tuesta el pan y móntalas con la lechuga, el tomate en rodajas y el aguacate aplastado.",
    ],
    tip: "Se pueden congelar ya formadas, en crudo, separadas con papel de horno.",
  },
  {
    id: "perrito-caliente", name: "Perrito caliente con cebolla", icon: "meat",
    meals: ["comida", "cena", "snack"], min: 25, need: ["fuego"], tag: "us|carne pan|salado|1|capricho", drop: ["cebolla", "cebolla-frita-crujiente"],
    ing: ["pan-de-perrito 55*", "salchichas-tipo-frankfurt 80*", "cebolla 60", "cebolla-frita-crujiente 7*", "ketchup 15*", "mostaza-salsa 7*", "aceite-de-oliva 4*", "k-sal = 1 pizca"],
    steps: [
      "Pela la cebolla y córtala en tiras finas. Ponla en una sartén con el aceite y la sal, a fuego medio-bajo, unos 15 minutos, removiendo a menudo, hasta que esté blanda y dorada. Resérvala.",
      "Haz las salchichas en la misma sartén a fuego medio unos 5 minutos, girándolas, hasta que estén doradas por todos los lados.",
      "Abre el pan sin llegar a separarlo y caliéntalo 1 minuto en la sartén.",
      "Pon la cebolla en el fondo, encima las salchichas, y termina con las salsas y la cebolla crujiente.",
    ],
  },
  {
    id: "sandwich-club", name: "Sándwich club de pollo", icon: "toast",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "us|pan carne huevo|salado|1|capricho", drop: ["tomate", "bacon"],
    ing: ["pan-de-molde-blanco 81*", "pechuga-de-pollo 80", "bacon 30*", "huevo 55*", "lechuga 25", "tomate 60*", "mayonesa 15*", "aceite-de-oliva 4*", "k-sal = al gusto"],
    steps: [
      "Haz el bacon en una sartén sin aceite, a fuego medio, unos 3 minutos por cada lado, hasta que esté crujiente. Resérvalo sobre papel de cocina.",
      `Corta el pollo en filetes finos, ponles sal y hazlos en la misma sartén 2 o 3 minutos por cada lado. ${POLLO}`,
      "Echa el aceite y haz el huevo a fuego medio, 2 minutos por un lado y 1 por el otro, para que la yema quede cuajada y no chorree.",
      "Tuesta las rebanadas de pan. Lava la lechuga y el tomate, y corta el tomate en rodajas finas.",
      "Unta la mayonesa en el pan. Monta una rebanada, lechuga, tomate y pollo; otra rebanada, bacon y huevo; y la última.",
      "Pínchalo con 2 palillos y córtalo en dos triángulos con un cuchillo de sierra.",
    ],
  },
  {
    id: "sandwich-atun-fundido", name: "Sándwich de atún y queso fundido", icon: "toast",
    meals: ["comida", "cena", "snack"], min: 15, need: ["fuego"], tag: "us|pan pescado|salado|1", drop: ["cebolleta", "maiz-dulce-lata"],
    ing: ["pan-de-molde-integral 60*", "atun-en-lata-al-natural-escurrido 52*", "cheddar 20*", "yogur-natural 30", "maiz-dulce-lata 25", "cebolleta 15", "mostaza-de-dijon 7*", "aceite-de-oliva 4*", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre bien el atún y el maíz. Pica la cebolleta muy fina.",
      "Mezcla en un bol el atún, el maíz, la cebolleta, el yogur, la mostaza y pimienta.",
      "Reparte la mezcla en una rebanada, pon el queso encima y cierra con la otra.",
      "Pinta el pan por fuera con el aceite. Ponlo en una sartén a fuego medio-bajo unos 3 minutos por cada lado, apretándolo con la espátula, hasta que esté dorado y el queso se haya fundido.",
    ],
  },
  {
    id: "bocadillo-lomo-queso", name: "Bocadillo de lomo con queso", icon: "toast",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "es|carne pan|salado|1|capricho", drop: ["pimientos-asados-conserva"],
    ing: ["baguette 100", "lomo-de-cerdo 120*", "queso-semicurado 30*", "pimientos-asados-conserva 40", "ajo 5*", "aceite-de-oliva 8*", "k-sal = al gusto"],
    steps: [
      "Corta el lomo en filetes finos, si no lo está ya, y ponles sal. Pela el ajo y aplástalo con la hoja del cuchillo.",
      "Calienta el aceite con el ajo en una sartén a fuego medio-fuerte. Haz los filetes unos 2 minutos por cada lado, hasta que estén dorados y no quede nada rosado por dentro.",
      "Pon el queso en lonchas encima de la carne y tapa 1 minuto, para que se funda. Quita el ajo.",
      "Abre el pan y pásalo por la sartén, con la miga hacia abajo, para que coja el jugo.",
      "Rellénalo con el lomo y los pimientos escurridos.",
    ],
  },

  // ==================== Pizzas y masas ====================
  {
    id: "pizza-margarita", name: "Pizza margarita casera", icon: "pancake", serves: 4,
    meals: ["comida", "cena"], min: 50, need: ["horno"], tag: "it|masa|salado|2", rest: "La masa sube durante 1 hora y media", key: ["levadura-seca-de-panaderia", "mozzarella"], drop: ["k-albahaca"],
    ing: ["harina-de-fuerza 400", "agua = 1 vaso", "levadura-seca-de-panaderia 6*", "aceite-de-oliva 20*", "tomate-triturado 200", "mozzarella 250*", "k-oregano = 1 cucharadita", "k-albahaca = 10 hojas", "k-sal = 2 cucharaditas"],
    steps: [
      "Mezcla en un bol la harina con la levadura y dos tercios de la sal. Añade el agua templada y la mitad del aceite, y remueve hasta que no quede harina seca.",
      "Amasa sobre la mesa unos 8 minutos, estirando la masa y doblándola, hasta que esté lisa y elástica. Al principio se pega: es normal, no añadas mucha más harina.",
      "Ponla en un bol con unas gotas de aceite, tápala con un paño húmedo y déjala en un sitio templado 1 hora y media, hasta que doble su tamaño.",
      HORNO_PIZZA,
      "Escurre la mozzarella, rómpela en trozos y sécala con papel de cocina, para que no moje la masa. Mezcla el tomate con el orégano y el resto de la sal.",
      "Divide la masa en 2 bolas. Estírala con las manos sobre papel de horno, del centro hacia fuera, dejando el borde más grueso.",
      `Extiende una capa fina de tomate, sin llegar al borde, y reparte la mozzarella. Pásala con su papel a la bandeja caliente y hornéala unos 10 minutos. ${PIZZA_HECHA} Repite con la otra.`,
      "Pon la albahaca y el resto del aceite al sacarla.",
    ],
    tip: "Salen 2 pizzas y una ración es media. Si te sobra masa, congélala en bolas.",
  },
  {
    id: "pizza-cuatro-quesos-casera", name: "Pizza cuatro quesos", icon: "pancake", serves: 2,
    meals: ["comida", "cena"], min: 30, need: ["horno"], tag: "it|masa|salado|1|capricho",
    ing: ["masa-de-pizza 200 = 1 base", "salsa-para-pizza 40*", "mozzarella-rallada 60*", "gorgonzola 30", "queso-de-cabra-rulo 30*", "queso-parmesano 12*", "k-oregano = ½ cucharadita"],
    steps: [
      HORNO_PIZZA,
      "Extiende la masa sobre papel de horno, dejando el borde un poco más grueso.",
      "Reparte una capa fina de salsa, sin llegar al borde. Pon primero la mozzarella y después el gorgonzola y el de cabra en trocitos, separados.",
      `Pásala con su papel a la bandeja caliente y hornéala unos 10 minutos. ${PIZZA_HECHA}`,
      "Echa el parmesano y el orégano al sacarla. Espera 2 minutos antes de cortarla.",
    ],
    more: "Hornea las pizzas de una en una, para que la base quede crujiente.",
  },
  {
    id: "pizza-barbacoa-casera", name: "Pizza barbacoa", icon: "pancake", serves: 2,
    meals: ["comida", "cena"], min: 35, need: ["horno", "fuego"], tag: "us|masa carne|salado|1|capricho", drop: ["taquitos-de-bacon", "cebolla"],
    ing: ["masa-de-pizza 200 = 1 base", "carne-picada-de-ternera 120", "taquitos-de-bacon 30*", "salsa-barbacoa 45*", "tomate-frito 30*", "mozzarella-rallada 60*", "cebolla 40", "k-oregano = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      HORNO_PIZZA,
      "Pela la cebolla y córtala en tiras finas. Haz el bacon en una sartén sin aceite, a fuego medio, 2 minutos. Añade la carne con una pizca de sal y cocínala 5 minutos, separándola con la cuchara, hasta que no quede nada rosado. Escurre la grasa.",
      "Mezcla la carne con la mitad de la salsa barbacoa.",
      "Extiende la masa sobre papel de horno. Ponle el tomate frito, la mozzarella, la carne y la cebolla.",
      `Pásala con su papel a la bandeja caliente y hornéala unos 10 minutos. ${PIZZA_HECHA}`,
      "Echa por encima el orégano y el resto de la salsa barbacoa en hilo.",
    ],
    more: "Hornea las pizzas de una en una, para que la base quede crujiente.",
  },
  {
    id: "pizza-jamon-champinones", name: "Pizza de jamón y champiñones", icon: "pancake", serves: 2,
    meals: ["comida", "cena"], min: 30, need: ["horno"], tag: "it|masa carne verdura|salado|1", drop: ["aceitunas-negras"],
    ing: ["masa-de-pizza 200 = 1 base", "salsa-para-pizza 60*", "mozzarella-rallada 60*", "jamon-cocido-york 60*", "champinones 100", "aceitunas-negras 24*", "k-oregano = ½ cucharadita"],
    steps: [
      HORNO_PIZZA,
      "Limpia los champiñones con un paño húmedo y córtalos en láminas muy finas: si son gruesas, sueltan agua. Corta el jamón en tiras.",
      "Extiende la masa sobre papel de horno. Ponle la salsa, sin llegar al borde, la mozzarella, los champiñones, el jamón y las aceitunas.",
      `Pásala con su papel a la bandeja caliente y hornéala unos 11 minutos. ${PIZZA_HECHA}`,
      "Echa el orégano y espera 2 minutos antes de cortarla.",
    ],
    more: "Hornea las pizzas de una en una, para que la base quede crujiente.",
  },
  {
    id: "calzone", name: "Calzone de jamón y queso", icon: "pancake", serves: 2,
    meals: ["comida", "cena"], min: 35, need: ["horno"], tag: "it|masa carne|salado|2|capricho", drop: ["champinones"],
    ing: ["masa-de-pizza 200 = 1 base", "ricotta 60*", "mozzarella-rallada 60*", "jamon-cocido-york 60*", "champinones 60", "tomate-frito 45*", "huevo 55*", "k-oregano = ½ cucharadita"],
    steps: [
      `${HORNO(220)} Espera unos 10 minutos a que se caliente.`,
      "Limpia los champiñones y córtalos en láminas finas. Corta el jamón en tiras.",
      "Extiende la masa sobre papel de horno. En una mitad, y dejando 2 cm libres en el borde, pon la ricotta, el jamón, los champiñones, la mozzarella, el tomate y el orégano.",
      "Bate el huevo y moja con él el borde. Dobla la masa por encima y ciérrala bien, enrollando el borde y apretándolo con un tenedor, para que no se salga.",
      "Píntalo con más huevo y haz 2 cortes pequeños arriba, para que salga el vapor. No usarás todo el huevo.",
      "Hornéalo a media altura unos 18 minutos, hasta que esté bien dorado por arriba y por debajo. Espera 5 minutos: el relleno quema mucho.",
    ],
  },
  {
    id: "pizza-pita-verduras", name: "Pizza de pita con verduras", icon: "pancake",
    meals: ["cena", "comida", "snack"], min: 20, need: ["horno|airfryer"], tag: "casa|masa verdura|salado|1", drop: ["pimiento-rojo", "rucula"], gentle: true,
    ing: ["pan-de-pita 60*", "tomate-triturado 50", "mozzarella-rallada 30*", "calabacin 60", "pimiento-rojo 40", "rucula 15", "aceite-de-oliva 4*", "k-oregano = ½ cucharadita", "k-sal = 1 pizca"],
    steps: [
      PRECALENTAR(210, 180),
      "Lava la verdura. Corta el calabacín en rodajas muy finas y el pimiento en tiras. Mézclalos con el aceite y la sal.",
      "Mezcla el tomate con el orégano y extiéndelo sobre la pita, sin abrirla. Pon la mozzarella y encima la verdura.",
      {
        horno: "Hornéala sobre la rejilla, a media altura, unos 10 minutos, hasta que el borde esté crujiente y el queso fundido.",
        airfryer: "Ponla en la cesta a 180 °C unos 7 minutos, hasta que el borde esté crujiente y el queso fundido.",
      },
      "Añade la rúcula al sacarla.",
    ],
  },
  {
    id: "pan-ajo-queso", name: "Pan de ajo con queso", icon: "toast", serves: 4,
    meals: ["snack", "cena"], min: 20, need: ["horno|airfryer"], tag: "us|pan picar|salado|1|capricho", key: ["ajo"],
    ing: ["baguette 250 = 1 barra", "mantequilla 50", "ajo 15*", "mozzarella-rallada 60*", "k-perejil = 1 puñado", "k-sal = 1 pizca"],
    steps: [
      PRECALENTAR(200, 180),
      "Saca la mantequilla antes, para que esté blanda. Pela los ajos y pícalos muy finos. Lava y pica el perejil.",
      "Mezcla la mantequilla con el ajo, el perejil y la sal.",
      "Haz cortes en el pan cada 2 cm, sin llegar abajo, y reparte dentro la mantequilla y el queso.",
      {
        horno: "Envuélvelo en papel de aluminio y hornéalo 8 minutos. Ábrelo y déjalo 5 minutos más, hasta que esté dorado.",
        airfryer: "Corta la barra en 2 o 3 trozos para que quepa y ponla en la cesta a 180 °C unos 7 minutos, hasta que esté dorada.",
      },
    ],
  },
  {
    id: "focaccia-tomate", name: "Focaccia de tomate y romero", icon: "toast", serves: 6,
    meals: ["snack", "cena"], min: 45, need: ["horno"], tag: "it|pan masa picar|salado|2", rest: "La masa sube durante 2 horas y media", key: ["levadura-seca-de-panaderia"], drop: ["aceitunas-negras"],
    ing: ["harina-de-fuerza 330", "agua = 1 vaso", "levadura-seca-de-panaderia 6*", "aceite-de-oliva 50*", "tomate-cherry 150*", "aceitunas-negras 40*", "k-romero = 1 rama", "k-sal = 1 cucharadita", "k-sal-gorda = 1 pizca"],
    steps: [
      "Mezcla en un bol grande la harina, la levadura y la sal fina. Añade el agua templada y remueve con una cuchara 2 minutos. Queda muy pegajosa y no hace falta amasarla.",
      "Echa un chorrito del aceite por encima, tápala y espera 1 hora y media, hasta que doble su tamaño y tenga burbujas.",
      "Pon la mitad del aceite que queda en una fuente de unos 20 × 30 cm. Vuelca la masa, estírala un poco con los dedos aceitados y déjala 1 hora más, tapada.",
      `${HORNO(220)} Lava los tomates y pártelos por la mitad.`,
      "Hunde los dedos en la masa hasta el fondo, para hacer hoyos. Mete en ellos los tomates y las aceitunas, y reparte el romero, la sal gorda y el resto del aceite.",
      "Hornéala a media altura unos 25 minutos, hasta que esté dorada por arriba y por debajo. Pásala a una rejilla para que la base no se ablande.",
    ],
  },
  {
    id: "empanadillas-atun", name: "Empanadillas de atún y tomate", icon: "cookie", serves: 4,
    meals: ["cena", "snack", "comida"], min: 45, need: ["horno|airfryer|fuego", "fuego|microondas"], tag: "es|masa pescado picar|salado|2", drop: ["aceitunas"],
    ing: ["obleas-para-empanadillas 256*", "atun-en-lata-al-natural-escurrido 156*", "huevo 165*", "tomate-frito 90*", "aceitunas 40*", "aceite-de-oliva 20*", "k-pimienta-negra = al gusto"],
    steps: [
      {
        fuego: "Reserva uno de los huevos. Pon el resto en un cazo con agua fría que los cubra. Cuando hierva, cuenta 10 minutos, pásalos a agua fría y pélalos.",
        microondas: "Reserva uno de los huevos. Bate el resto en un bol apto para microondas y cuájalos 1 minuto y medio a máxima potencia, removiendo cada 30 segundos. No los metas enteros con cáscara: explotan.",
      },
      "Pica esos huevos y las aceitunas. Mézclalos con el atún bien escurrido, el tomate frito y pimienta. Tiene que quedar poco jugoso.",
      "Pon una cucharada de relleno en el centro de cada oblea. Dóblala por la mitad y cierra el borde apretando con un tenedor.",
      {
        horno: "Ponlas en una bandeja con papel de horno. Píntalas con el huevo batido y el aceite, y hornéalas a 200 °C, con el horno ya caliente, unos 15 minutos, hasta que estén doradas.",
        airfryer: "Píntalas con el huevo batido y el aceite. Ponlas en la cesta sin que se toquen, a 190 °C unos 9 minutos, dándoles la vuelta a la mitad. Hazlas en varias tandas.",
        fuego: "Sella el borde con un poco del huevo batido. Calienta en una sartén a fuego medio-alto un dedo de aceite (más del indicado, porque casi todo se queda en la sartén). Fríelas de 4 en 4, 1 minuto por cada lado, y pásalas a un plato con papel de cocina.",
      },
    ],
    tip: "Una ración son 4 empanadillas. Se pueden congelar ya cerradas, en crudo.",
  },

  // ==================== Fritos y comida rápida ====================
  {
    id: "nuggets-caseros", name: "Nuggets de pollo caseros", icon: "meat",
    meals: ["comida", "cena"], min: 30, need: ["horno|airfryer|fuego"], tag: "us|carne|salado|1",
    ing: ["pechuga-de-pollo 150", "huevo 28 = ½ unidad", "pan-rallado 25", "queso-parmesano 6*", "aceite-de-oliva 8*", "k-ajo-en-polvo = ½ cucharadita", "k-pimenton-dulce = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Corta el pollo en trozos de unos 3 cm, todos parecidos, y ponles sal.",
      "Bate el huevo en un plato hondo. En otro, mezcla el pan rallado, el parmesano, el ajo y el pimentón.",
      "Pasa cada trozo por el huevo, deja que escurra y rebózalo en el pan, apretando un poco.",
      {
        horno: `Ponlos separados en una bandeja con papel de horno y echa el aceite en hilo por encima. Hornéalos a 210 °C, con el horno ya caliente, unos 16 minutos, dándoles la vuelta a la mitad. ${POLLO}`,
        airfryer: `Rocíalos con el aceite y ponlos en la cesta, sin amontonar, a 200 °C unos 10 minutos, dándoles la vuelta a la mitad. ${POLLO}`,
        fuego: `Calienta el aceite en una sartén antiadherente a fuego medio y hazlos unos 4 minutos por cada lado, hasta que estén dorados. ${POLLO}`,
      },
    ],
    tip: "Se pueden congelar ya rebozados: hazlos sin descongelar, con unos 5 minutos más.",
  },
  {
    id: "alitas-barbacoa", name: "Alitas de pollo a la barbacoa", icon: "meat", serves: 2,
    meals: ["cena", "snack", "comida"], min: 50, need: ["horno|airfryer"], tag: "us|carne picar|salado|1|capricho",
    ing: ["alitas-de-pollo 480 = 12 alitas ; {g} sin hueso", "salsa-barbacoa 60*", "miel 14*", "aceite-de-oliva 4*", "k-pimenton-dulce = 1 cucharadita", "k-ajo-en-polvo = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(210, 190),
      "Seca muy bien las alitas con papel de cocina: es lo que hace que la piel quede crujiente. Mézclalas con el aceite, el pimentón, el ajo y sal.",
      {
        horno: "Ponlas separadas sobre la rejilla, con una bandeja debajo para recoger la grasa. Ásalas unos 35 minutos, dándoles la vuelta a la mitad, hasta que la piel esté dorada.",
        airfryer: "Ponlas en la cesta en una sola capa, a 190 °C unos 22 minutos, dándoles la vuelta a la mitad, hasta que la piel esté dorada.",
      },
      "Mezcla la salsa barbacoa con la miel. Pinta las alitas y hazlas 5 minutos más, hasta que la salsa esté brillante y pegajosa.",
      "Están hechas cuando la carne se separa del hueso con facilidad y no queda nada rosado.",
    ],
    tip: "Las calorías cuentan solo lo que se come, sin el hueso. Al comprarlas, con hueso, cada alita pesa unos 80 g.",
  },
  {
    id: "pollo-frito-americano", name: "Pollo frito americano", icon: "meat", serves: 4,
    meals: ["comida", "cena"], min: 50, need: ["fuego"], tag: "us|carne|salado|3|capricho", rest: "El pollo pasa 2 horas en la nevera",
    ing: ["contramuslo-de-pollo-sin-piel 600*", "yogur-natural 250*", "harina-de-trigo 160", "maicena 40*", "aceite-de-girasol 80 = para freír, 1 litro", "k-pimenton-dulce = 2 cucharaditas", "k-ajo-en-polvo = 2 cucharaditas", "k-oregano = 1 cucharadita", "k-pimienta-negra = 1 cucharadita", "k-sal = 2 cucharaditas"],
    steps: [
      "Corta cada contramuslo en 2 trozos. Mézclalos en un bol con el yogur y la mitad de la sal, tápalo y déjalo en la nevera al menos 2 horas: queda mucho más tierno.",
      "Mezcla en una bolsa o en una fuente la harina, la maicena, las especias y el resto de la sal. Añade un par de cucharadas del yogur y frótalo con los dedos, para que se formen grumos: serán las partes crujientes.",
      "Escurre el pollo y rebózalo de uno en uno, apretando fuerte la harina. Déjalo 10 minutos sobre una rejilla.",
      `Calienta el aceite en una olla honda, sin llenarla más de la mitad, a fuego medio. ${FREIR}`,
      `Fríe los trozos de 3 en 3 unos 8 minutos, girándolos, hasta que estén bien dorados. Si se oscurecen antes, baja el fuego. ${POLLO}`,
      "Déjalos 5 minutos sobre una rejilla o papel de cocina, para que sigan crujientes.",
    ],
    tip: "No dejes el aceite solo en el fuego. Si se prendiera, tapa la olla y apaga: nunca le eches agua.",
  },
  {
    id: "patatas-fritas-caseras", name: "Patatas fritas caseras", icon: "bowl",
    meals: ["comida", "cena", "snack"], min: 40, need: ["airfryer|horno|fuego"], tag: "eu|patata|salado|1|capricho", key: ["patata"],
    ing: ["patata 250", "aceite-de-oliva 10* = 1 cucharada", "k-sal = al gusto"],
    steps: [
      "Pela la patata y córtala en bastones de 1 cm. Ponlos 15 minutos en un bol con agua fría: sueltan almidón y quedan más crujientes. Escúrrelos y sécalos muy bien con un paño.",
      {
        airfryer: "Mézclalas con el aceite y ponlas en la cesta a 190 °C unos 22 minutos, agitando la cesta cada 7, hasta que estén doradas.",
        horno: "Mézclalas con el aceite y extiéndelas en una bandeja con papel de horno, sin que se amontonen. Hornéalas a 220 °C, con el horno ya caliente, unos 30 minutos, dándoles la vuelta a la mitad.",
        fuego: "Calienta tres dedos de aceite en una sartén honda a fuego medio (más del indicado, porque casi todo se queda en la sartén). Fríelas 7 minutos, hasta que estén blandas, y sácalas. Sube a fuego fuerte y fríelas otros 2 minutos, hasta que se doren. Pásalas a un plato con papel de cocina.",
      },
      "Pon la sal al final, justo al sacarlas.",
    ],
    more: "Hazlas en varias tandas: amontonadas se cuecen y no quedan crujientes.",
    tip: "Las calorías están contadas con una cucharada de aceite. Fritas en la sartén absorben algo más.",
  },
  {
    id: "patatas-bacon-queso", name: "Patatas con bacon y queso", icon: "bowl", serves: 2,
    meals: ["cena", "snack"], min: 40, need: ["horno|airfryer"], tag: "us|patata carne picar|salado|1|capricho", drop: ["cebolleta"],
    ing: ["patatas-fritas-congeladas-crudas 400", "taquitos-de-bacon 60*", "cheddar 60*", "nata-agria 40*", "cebolleta 25*", "k-pimenton-dulce = ½ cucharadita"],
    steps: [
      PRECALENTAR(220, 200),
      {
        horno: "Extiende las patatas sin descongelar en una bandeja con papel de horno y hornéalas unos 22 minutos, removiéndolas a la mitad, hasta que estén doradas.",
        airfryer: "Pon las patatas sin descongelar en la cesta, a 200 °C unos 18 minutos, agitándola dos veces, hasta que estén doradas.",
      },
      "Júntalas en una fuente que pueda ir al calor. Reparte por encima el bacon y el queso troceado.",
      {
        horno: "Vuelve a meterlas unos 6 minutos, hasta que el queso burbujee y el bacon esté hecho.",
        airfryer: "Pon la fuente en la cesta, si cabe, o las patatas sobre papel de horno, a 180 °C unos 5 minutos, hasta que el queso se funda y el bacon esté hecho.",
      },
      "Echa el pimentón, la cebolleta picada y la nata agria en cucharaditas.",
    ],
  },
  {
    id: "patatas-gajo", name: "Patatas gajo especiadas", icon: "bowl",
    meals: ["snack"], min: 45, need: ["horno|airfryer"], tag: "us|patata|salado|1", key: ["patata"],
    ing: ["patata 250", "aceite-de-oliva 8*", "yogur-natural 40", "k-pimenton-dulce = ½ cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-oregano = ½ cucharadita", "k-cebollino = al gusto", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(210, 190),
      "Lava y frota bien la patata, porque se come con piel. Córtala por la mitad a lo largo y cada mitad en 3 o 4 gajos.",
      "Sécalos y mézclalos en un bol con el aceite, el pimentón, el ajo, el orégano y sal.",
      {
        horno: "Ponlos en una bandeja con papel de horno, con la piel hacia abajo y sin que se toquen. Hornéalos unos 35 minutos, hasta que estén dorados y se pinchen sin esfuerzo.",
        airfryer: "Ponlos en la cesta a 190 °C unos 22 minutos, agitándola a la mitad, hasta que estén dorados y se pinchen sin esfuerzo.",
      },
      "Mezcla el yogur con el cebollino picado y una pizca de sal, para mojar.",
    ],
  },
  {
    id: "aros-cebolla-caseros", name: "Aros de cebolla", icon: "cookie", serves: 2,
    meals: ["snack", "cena"], min: 30, need: ["fuego"], tag: "us|verdura picar|salado|2|capricho", key: ["cebolla"],
    ing: ["cebolla 220*", "harina-de-trigo 80", "maicena 24*", "cerveza 130", "aceite-de-girasol 40 = para freír, 3 vasos", "k-levadura-quimica = ½ cucharadita", "k-sal = ½ cucharadita"],
    steps: [
      "Pela las cebollas y córtalas en rodajas de 1 cm. Separa los aros y sécalos con papel de cocina.",
      "Pasa los aros por una cucharada de la harina: así se pega la masa.",
      "Mezcla en un bol el resto de la harina, la maicena, la levadura y la sal. Añade la cerveza muy fría y remueve lo justo. Tiene que quedar como una crema: si está líquida, añade una cucharada de harina.",
      `Calienta el aceite en una sartén honda a fuego medio-alto: tiene que haber unos dos dedos. ${FREIR}`,
      `Moja los aros en la masa, deja que escurran y fríelos de 5 en 5, 1 o 2 minutos por cada lado, hasta que estén dorados. ${PAPEL}`,
    ],
    tip: "El agua con gas muy fría sirve igual que la cerveza, y así no llevan alcohol.",
  },
  {
    id: "tequenos-caseros", name: "Tequeños", icon: "cookie", serves: 4,
    meals: ["snack", "cena"], min: 45, need: ["fuego|airfryer|horno"], tag: "la|masa picar|salado|2|capricho",
    ing: ["masa-para-empanada 240", "queso-tierno 200", "huevo 55*", "aceite-de-girasol 25 = para freír o pintar", "k-sal = 1 pizca"],
    steps: [
      "Corta el queso en 16 bastones de 1 cm de grosor y 6 cm de largo. Tiene que ser un queso firme, que no suelte agua. Déjalos en la nevera.",
      "Estira la masa muy fina y córtala en 16 tiras de unos 2 cm de ancho.",
      "Enrolla una tira en cada bastón, en espiral y montando un poco los bordes. Cierra bien las puntas: si queda un hueco, el queso se sale. Sella el final con huevo batido.",
      "Mételos 15 minutos en el congelador, para que el queso no se salga al cocinarlos.",
      {
        fuego: `Calienta dos dedos de aceite en una sartén honda a fuego medio-alto. ${FREIR} Fríelos de 4 en 4 unos 3 minutos, girándolos, hasta que estén dorados. ${PAPEL}`,
        airfryer: "Píntalos con huevo y con una cucharada de aceite. Ponlos en la cesta separados, a 190 °C unos 10 minutos, dándoles la vuelta a la mitad.",
        horno: "Ponlos en una bandeja con papel de horno. Píntalos con huevo y con una cucharada de aceite, y hornéalos a 200 °C, con el horno ya caliente, unos 16 minutos, hasta que estén dorados.",
      },
    ],
    tip: "Una ración son 4 tequeños. Se congelan muy bien antes de cocinarlos.",
  },
  {
    id: "palitos-mozzarella-caseros", name: "Palitos de mozzarella", icon: "cookie", serves: 3,
    meals: ["snack", "cena"], min: 30, need: ["fuego|airfryer"], tag: "us|masa picar|salado|2|capricho", rest: "Pasan 1 hora en el congelador",
    ing: ["mozzarella 250*", "huevo 110*", "harina-de-trigo 30*", "pan-rallado 70*", "tomate-frito 60*", "aceite-de-oliva 25 = para freír o pintar", "k-oregano = 1 cucharadita"],
    steps: [
      "Escurre la mozzarella y córtala en 12 bastones de 1,5 cm de grosor. Sécalos muy bien con papel de cocina.",
      "Pon en tres platos la harina, los huevos batidos y el pan rallado con el orégano.",
      "Pasa cada bastón por harina, huevo y pan. Después, otra vez por huevo y pan: el doble rebozado evita que se salga el queso.",
      "Mételos en el congelador al menos 1 hora. No te saltes este paso.",
      {
        fuego: `Calienta dos dedos de aceite en una sartén honda a fuego medio-alto. ${FREIR} Fríelos de 4 en 4, 1 minuto y medio en total, girándolos, hasta que estén dorados. ${PAPEL}`,
        airfryer: "Rocíalos con una cucharada de aceite y ponlos en la cesta, separados, a 200 °C unos 7 minutos. Sácalos en cuanto estén dorados, antes de que se salga el queso.",
      },
      "Sírvelos enseguida con el tomate frito caliente, para mojar.",
    ],
    tip: "Una ración son 4 palitos.",
  },
  {
    id: "fish-and-chips", name: "Fish and chips", icon: "fish", serves: 2,
    meals: ["comida", "cena"], min: 50, need: ["fuego", "horno|airfryer"], tag: "eu|pescado patata|salado|3|capricho", drop: ["guisantes"],
    ing: ["bacalao-desalado 300*", "patata 450", "harina-de-trigo 100", "cerveza 150", "guisantes 100", "salsa-tartara 45*", "limon 50*", "aceite-de-oliva 10* = 1 cucharada", "aceite-de-girasol 30 = para freír, 3 vasos", "k-levadura-quimica = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      "Pela las patatas y córtalas en bastones gruesos. Sécalas y mézclalas con el aceite de oliva y sal.",
      {
        horno: "Extiéndelas en una bandeja con papel de horno y hornéalas a 220 °C, con el horno ya caliente, unos 35 minutos, dándoles la vuelta a la mitad.",
        airfryer: "Ponlas en la cesta a 190 °C unos 24 minutos, agitándola cada 8.",
      },
      "Cuece los guisantes 5 minutos en un cazo con agua hirviendo y escúrrelos.",
      "Seca muy bien el pescado y quítale las espinas que veas. Pásalo por una cucharada de harina.",
      "Mezcla el resto de la harina con la levadura y una pizca de sal. Añade la cerveza muy fría y remueve lo justo, hasta que quede como una crema espesa.",
      `Calienta el aceite de girasol en una sartén honda a fuego medio-alto: tiene que haber unos tres dedos. ${FREIR}`,
      `Moja el pescado en la masa y fríelo unos 4 minutos por cada lado, hasta que esté dorado y la carne se separe en láminas. ${PAPEL}`,
      "Sírvelo con las patatas, los guisantes, la salsa tártara y el limón.",
    ],
    tip: "El agua con gas muy fría sirve igual que la cerveza.",
  },
  {
    id: "san-jacobos", name: "San Jacobos caseros", icon: "meat",
    meals: ["comida", "cena"], min: 20, need: ["fuego|airfryer"], tag: "es|carne|salado|1|capricho",
    ing: ["jamon-cocido-york 80*", "queso-en-lonchas 40*", "huevo 55*", "harina-de-trigo 10*", "pan-rallado 25", "aceite-de-oliva 15 = para freír o pintar", "lechuga 40", "tomate 60*"],
    steps: [
      "Haz 2 paquetes: una loncha de jamón, una de queso y otra de jamón. El queso tiene que quedar 1 cm por dentro del borde, para que no se salga.",
      "Pásalos por harina, por huevo batido y por pan rallado, apretando bien los bordes.",
      {
        fuego: `Calienta un dedo de aceite en una sartén a fuego medio-alto. ${FREIR} Fríelos 1 o 2 minutos por cada lado, hasta que estén dorados. ${PAPEL}`,
        airfryer: "Píntalos con el aceite y ponlos en la cesta a 190 °C unos 9 minutos, dándoles la vuelta a la mitad, hasta que estén dorados.",
      },
      "Sírvelos con la lechuga y el tomate, lavados y cortados.",
    ],
  },

  // ==================== Para compartir ====================
  {
    id: "nachos-completos", name: "Nachos con carne y queso", icon: "bowl", serves: 4,
    meals: ["cena", "snack"], min: 30, need: ["horno", "fuego"], tag: "mx|carne legumbre picar|salado|1|capricho", drop: ["jalapenos-en-vinagre", "alubias-negras-cocidas", "nata-agria"],
    ing: ["nachos 200", "carne-picada-de-ternera 200", "alubias-negras-cocidas 150", "cheddar 100*", "tomate 120*", "aguacate 140*", "cebolla 55*", "tomate-frito 60*", "nata-agria 60*", "jalapenos-en-vinagre 15*", "aceite-de-oliva 4*", "k-comino = 1 cucharadita", "k-pimenton-dulce = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      HORNO(200),
      "Pela y pica la cebolla. Sofríela con el aceite en una sartén a fuego medio, 5 minutos. Añade la carne, el comino, el pimentón y sal, y cocínala 6 minutos, separándola con la cuchara, hasta que no quede nada rosado.",
      "Añade el tomate frito y las alubias escurridas, y cocínalo 3 minutos más, hasta que quede espeso. Si está líquido, los nachos se ablandan.",
      "Extiende la mitad de los nachos en una fuente de horno. Pon la mitad de la carne y del queso troceado, y repite otra capa.",
      "Hornéalo unos 7 minutos, solo hasta que el queso se funda.",
      "Corta el tomate y el aguacate en dados. Repártelos por encima con la nata agria y los jalapeños. Se come enseguida.",
    ],
  },
  {
    id: "quesadilla-queso", name: "Quesadilla de queso y champiñones", icon: "wrap",
    meals: ["cena", "snack"], min: 15, need: ["fuego"], tag: "mx|masa verdura|salado|1", drop: ["champinones", "salsa-mexicana"],
    ing: ["tortilla-de-trigo-wrap 60*", "cheddar 20*", "mozzarella-rallada 15*", "champinones 80", "salsa-mexicana 30*", "aceite-de-oliva 4*", "k-comino = 1 pizca", "k-sal = 1 pizca"],
    steps: [
      "Limpia los champiñones y córtalos en láminas. Hazlos en una sartén con el aceite, el comino y la sal, a fuego fuerte, 5 minutos, hasta que pierdan el agua y se doren. Resérvalos.",
      "Pon la tortilla en la sartén limpia, a fuego medio-bajo. Cubre una mitad con los quesos y los champiñones, y dóblala.",
      "Hazla unos 2 minutos por cada lado, apretándola con la espátula, hasta que esté dorada y el queso fundido.",
      "Córtala en 3 triángulos y sírvela con la salsa.",
    ],
  },
  {
    id: "dip-espinacas-queso", name: "Dip caliente de espinacas y queso", icon: "bowl", serves: 6,
    meals: ["snack", "cena"], min: 40, need: ["horno", "fuego|microondas"], tag: "us|verdura pan picar|salado|1|capricho", gentle: true,
    ing: ["espinacas-congeladas 300", "queso-crema-tipo-philadelphia 200", "yogur-griego 125*", "mozzarella-rallada 60*", "queso-parmesano 30*", "ajo 5*", "baguette 200", "k-nuez-moscada = 1 pizca", "k-pimienta-negra = al gusto"],
    steps: [
      HORNO(190),
      {
        fuego: "Pon las espinacas congeladas en una sartén a fuego medio, unos 8 minutos, hasta que se descongelen y pierdan el agua.",
        microondas: "Pon las espinacas en un bol y caliéntalas en el microondas unos 6 minutos a máxima potencia, removiendo a la mitad.",
      },
      "Déjalas templar y escúrrelas apretándolas fuerte con las manos o en un paño: si llevan agua, la salsa queda líquida. Pícalas.",
      "Pela y pica el ajo muy fino. Mézclalo en un bol con las espinacas, el queso crema, el yogur, la mitad de la mozzarella, el parmesano, la nuez moscada y pimienta.",
      "Pásalo a una fuente pequeña, cúbrelo con el resto de la mozzarella y hornéalo unos 20 minutos, hasta que burbujee y esté dorado.",
      "Corta el pan en rebanadas finas y mételas en el horno los últimos 5 minutos. Sírvelo caliente, para mojar.",
    ],
  },
  {
    id: "provolone-horno", name: "Provolone al horno con tomate", icon: "bowl", serves: 3,
    meals: ["snack", "cena"], min: 20, need: ["horno|airfryer"], tag: "it|pan picar|salado|1|capricho", key: ["provolone"],
    ing: ["provolone 180", "tomate-frito 60*", "tomate-cherry 60*", "baguette 120", "aceite-de-oliva 4*", "k-oregano = 1 cucharadita"],
    steps: [
      PRECALENTAR(210, 190),
      "Pon el tomate frito en el fondo de una cazuelita de barro o una fuente pequeña. Coloca encima el queso, en rodajas gruesas.",
      "Lava los tomates, pártelos por la mitad y ponlos alrededor. Echa el aceite y el orégano.",
      {
        horno: "Hornéalo unos 12 minutos, hasta que el queso esté fundido y burbujee por los bordes.",
        airfryer: "Pon la cazuelita en la cesta, a 190 °C unos 9 minutos, hasta que el queso esté fundido y burbujee por los bordes.",
      },
      "Tuesta el pan en rebanadas. Cómelo enseguida: al enfriarse, el queso se endurece. La cazuela quema mucho.",
    ],
  },
  {
    id: "camembert-horno", name: "Camembert al horno con miel y nueces", icon: "bowl", serves: 4,
    meals: ["snack", "cena"], min: 25, need: ["horno|airfryer"], tag: "fr|pan picar|salado|1|capricho", key: ["camembert"], drop: ["nueces"],
    ing: ["camembert 250 = 1 queso", "miel 14*", "nueces 30", "baguette 160", "k-romero = 1 rama"],
    steps: [
      PRECALENTAR(180, 160),
      "Quita el envoltorio del queso. Ponlo en una fuente pequeña en la que quepa justo y haz cortes en cuadrícula en la parte de arriba, sin llegar al fondo.",
      "Mete trocitos de romero en los cortes y echa la mitad de la miel.",
      {
        horno: "Hornéalo unos 15 minutos, hasta que el centro se note blando al apretarlo con una cuchara.",
        airfryer: "Pon la fuente en la cesta, a 160 °C unos 10 minutos, hasta que el centro se note blando al apretarlo con una cuchara.",
      },
      "Añade las nueces troceadas y el resto de la miel. Tuesta el pan en rebanadas y mójalo en el queso.",
    ],
    tip: "Las embarazadas deberían elegir un camembert de leche pasteurizada y tomarlo bien caliente.",
  },
  {
    id: "baba-ganoush-casero", name: "Baba ganoush con pan de pita", icon: "bowl", serves: 4,
    meals: ["snack", "cena"], min: 55, need: ["horno|airfryer"], tag: "ar|verdura pan picar|salado|1", key: ["berenjena", "limon"], gentle: true,
    ing: ["berenjena 600*", "semillas-de-sesamo 30*", "limon 50*", "ajo 5*", "aceite-de-oliva 20*", "pan-de-pita 180*", "k-comino = ½ cucharadita", "k-pimenton-dulce = 1 pizca", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(220, 200),
      "Lava las berenjenas y pínchalas varias veces con un tenedor: si no, pueden reventar.",
      {
        horno: "Ásalas enteras en una bandeja unos 40 minutos, dándoles la vuelta a la mitad, hasta que la piel esté arrugada y se hundan al apretarlas.",
        airfryer: "Ásalas enteras en la cesta a 200 °C unos 28 minutos, dándoles la vuelta a la mitad, hasta que la piel esté arrugada y se hundan al apretarlas.",
      },
      "Déjalas templar, ábrelas y saca la carne con una cuchara. Ponla 10 minutos en un colador para que suelte el agua.",
      "Machaca el sésamo en un mortero o con un rodillo hasta que quede como arena.",
      "Aplasta la berenjena con un tenedor y mézclala con el sésamo, el zumo del limón, el ajo muy picado, el comino, sal y casi todo el aceite, hasta que quede cremosa.",
      "Sírvela con el resto del aceite, el pimentón y el pan caliente en triángulos.",
    ],
    tip: "Aguanta 3 días en la nevera, tapada.",
  },
  {
    id: "huevos-rellenos", name: "Huevos rellenos de atún", icon: "egg", serves: 4,
    meals: ["cena", "snack", "comida"], min: 30, need: ["fuego"], tag: "es|huevo pescado picar|salado|1", drop: ["aceitunas"],
    ing: ["huevo 330*", "atun-en-lata-al-natural-escurrido 104*", "mayonesa 45*", "tomate-frito 30*", "aceitunas 24*", "lechuga 60", "k-sal = al gusto"],
    steps: [
      "Pon los huevos en un cazo y cúbrelos con agua fría. Cuando hierva, cuenta 10 minutos.",
      "Pásalos a un bol con agua muy fría 5 minutos. Pélalos y córtalos por la mitad a lo largo.",
      "Saca las yemas. Reserva una y aplasta el resto con un tenedor, junto con el atún escurrido, el tomate frito y la mitad de la mayonesa. Prueba de sal.",
      "Rellena las claras con la mezcla, formando un montoncito.",
      "Colócalos sobre la lechuga lavada y cortada en tiras. Cúbrelos con el resto de la mayonesa, ralla la yema reservada por encima y pon las aceitunas troceadas.",
    ],
    tip: "Una ración son 3 mitades. Guárdalos siempre en la nevera y cómelos en 1 día.",
  },
  {
    id: "tzatziki-verduras", name: "Tzatziki con palitos de verdura", icon: "salad", serves: 2,
    meals: ["snack", "cena"], min: 20, need: [], tag: "gr|verdura picar|salado|1", key: ["pepino", "yogur-griego"], drop: ["apio", "k-menta"],
    ing: ["yogur-griego 250*", "pepino 200*", "zanahoria 140*", "apio 80*", "ajo 5*", "limon 25*", "aceite-de-oliva 8*", "k-menta = 5 hojas", "k-sal = al gusto"],
    steps: [
      "Lava la verdura. Ralla la mitad del pepino con la parte gruesa del rallador, échale una pizca de sal y déjalo 10 minutos en un colador.",
      "Apriétalo con las manos hasta que no suelte más agua: es lo que evita que la salsa quede líquida.",
      "Mézclalo con el yogur, el ajo muy picado, el zumo del limón, la menta picada y el aceite.",
      "Pela la zanahoria. Córtala en bastones, igual que el apio y el resto del pepino, y mójalos en la salsa.",
    ],
    tip: "Está más rico después de 1 hora en la nevera. Aguanta 2 días.",
  },
  {
    id: "tabla-picoteo", name: "Tabla de picoteo", icon: "cookie", serves: 4,
    meals: ["cena", "snack"], min: 15, need: [], tag: "es|carne pan fruta picar|salado|1|capricho", drop: ["fuet", "aceitunas", "queso-de-cabra-rulo"],
    ing: ["jamon-serrano 90*", "queso-manchego-semicurado 90*", "queso-de-cabra-rulo 60*", "fuet 40*", "uvas 200", "almendras 40", "aceitunas 60*", "picos 60*", "mermelada 30*"],
    steps: [
      "Saca los quesos y los embutidos de la nevera 30 minutos antes: fríos casi no saben a nada.",
      "Lava las uvas y sécalas. Corta el manchego en triángulos finos, el de cabra en rodajas y el fuet en rodajas finas.",
      "Pon en una tabla grande dos cuencos pequeños, uno con las aceitunas y otro con la mermelada. Coloca los quesos separados.",
      "Rellena los huecos con el jamón, el fuet, las uvas, las almendras y los picos.",
    ],
    tip: "Para niños menores de 5 años, corta las uvas a lo largo y no pongas las almendras enteras: pueden atragantarse.",
  },
  {
    id: "mejillones-vermut", name: "Aperitivo de mejillones y patatas", icon: "fish",
    meals: ["snack"], min: 5, need: [], tag: "es|pescado patata picar|salado|1|capricho", drop: ["aceitunas"],
    ing: ["mejillones-en-escabeche 70*", "patatas-fritas-de-bolsa 25", "aceitunas 20*", "limon 25*", "k-pimenton-dulce = 1 pizca"],
    steps: [
      "Pon las patatas en un plato y reparte encima los mejillones, con un poco de su escabeche.",
      "Añade las aceitunas, unas gotas de limón y el pimentón.",
      "Cómelo enseguida, antes de que las patatas se ablanden.",
    ],
  },

  // ==================== Picoteo ligero ====================
  {
    id: "garbanzos-crujientes", name: "Garbanzos crujientes especiados", icon: "bowl", serves: 3,
    meals: ["snack"], min: 40, need: ["horno|airfryer"], tag: "ar|legumbre picar|salado|1",
    ing: ["garbanzos-de-bote-escurridos 400*", "aceite-de-oliva 12", "k-pimenton-dulce = 1 cucharadita", "k-comino = 1 cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(200, 190),
      "Aclara los garbanzos y sécalos muy bien, frotándolos con un paño. Quita las pieles que se suelten. Cuanto más secos, más crujientes.",
      "Mézclalos con el aceite y sal.",
      {
        horno: "Extiéndelos en una bandeja, en una sola capa, y hornéalos unos 32 minutos, moviendo la bandeja cada 10, hasta que estén dorados y suenen al moverla.",
        airfryer: "Ponlos en la cesta a 190 °C unos 16 minutos, agitándola cada 5, hasta que estén dorados y suenen al moverla.",
      },
      "Échales las especias recién sacados: si se ponen antes, se queman. Déjalos enfriar 10 minutos, para que terminen de ponerse crujientes.",
    ],
    tip: "Están mejor el mismo día. Guárdalos en un bote abierto: cerrado se ablandan.",
  },
  {
    id: "palomitas-caseras", name: "Palomitas caseras", icon: "bowl",
    meals: ["snack"], min: 8, need: ["fuego"], tag: "us|picar|salado|1",
    ing: ["maiz-para-palomitas-crudo 30", "aceite-de-girasol 5", "k-sal = 1 pizca"],
    steps: [
      "Pon el aceite y 3 granos de maíz en una olla con tapa, a fuego medio-alto, y tápala.",
      "Cuando exploten los 3, el aceite está listo. Echa el resto del maíz en una sola capa y vuelve a tapar.",
      "Mueve la olla cada pocos segundos, sujetando la tapa con un paño. Cuando pasen 2 segundos entre un estallido y otro, apaga el fuego y espera 1 minuto sin destapar.",
      "Pásalas a un bol grande y échales la sal. No comas los granos sin abrir.",
    ],
    more: "Usa una olla más grande o hazlas en dos tandas: el maíz tiene que quedar en una sola capa.",
    tip: "No son para niños menores de 5 años: pueden atragantarse.",
  },
  {
    id: "chips-boniato", name: "Chips de boniato", icon: "cookie",
    meals: ["snack"], min: 35, need: ["horno|airfryer"], tag: "casa|verdura patata picar|salado|1", key: ["boniato"],
    ing: ["boniato 150", "aceite-de-oliva 6", "k-pimenton-dulce = 1 pizca", "k-sal = 1 pizca"],
    steps: [
      PRECALENTAR(170, 160),
      "Lava bien el boniato y córtalo en rodajas muy finas, de 1 o 2 mm, mejor con una mandolina. Cuanto más iguales, mejor: las gruesas quedan blandas.",
      "Sécalas con un paño y mézclalas con el aceite, usando las manos.",
      {
        horno: "Extiéndelas en una bandeja con papel de horno, sin que se monten. Hornéalas unos 22 minutos, dándoles la vuelta a la mitad. Vigílalas al final, porque se queman rápido.",
        airfryer: "Ponlas en la cesta, en dos tandas si hace falta, a 160 °C unos 14 minutos, agitándola cada 4. Vigílalas al final, porque se queman rápido.",
      },
      "Sácalas cuando los bordes estén tostados. Échales la sal y el pimentón, y espera 5 minutos: se ponen crujientes al enfriarse.",
    ],
  },
  {
    id: "edamame-sal-limon", name: "Edamame con sal y limón", icon: "bowl",
    meals: ["snack"], min: 10, need: ["fuego|microondas"], tag: "jp|legumbre picar|salado|1",
    ing: ["edamame 120", "limon 25*", "aceite-de-sesamo 3", "k-sal-gorda = 1 pizca"],
    steps: [
      {
        fuego: "Pon a hervir agua en un cazo. Echa el edamame sin descongelar y cuécelo unos 5 minutos, hasta que esté tierno. Escúrrelo bien.",
        microondas: "Pon el edamame sin descongelar en un bol con dos cucharadas de agua. Tápalo con una tapa de microondas y caliéntalo unos 4 minutos a máxima potencia. Escúrrelo.",
      },
      "Mézclalo con el aceite de sésamo, la sal y unas gotas de limón.",
      "Si lo has comprado con vaina, saca las habas con los dientes y tira la vaina: no se come.",
    ],
    tip: "El peso es sin vaina. Con vaina, compra más o menos el doble.",
  },
  {
    id: "rollitos-pavo-queso", name: "Rollitos de pavo, queso y pepino", icon: "wrap",
    meals: ["snack"], min: 10, need: [], tag: "casa|carne verdura picar|salado|1",
    ing: ["pechuga-de-pavo-en-lonchas 60*", "queso-crema-light 40*", "pepino 60", "k-eneldo = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava el pepino y córtalo en bastones finos, del ancho de las lonchas.",
      "Mezcla el queso crema con el eneldo y pimienta, y extiéndelo sobre las lonchas de pavo.",
      "Pon un bastón de pepino en un extremo de cada loncha y enróllala. Si se abren, sujétalas con un palillo.",
    ],
  },
  {
    id: "bolitas-datil-cacao", name: "Bolitas de dátil, nueces y cacao", icon: "cookie", serves: 6,
    meals: ["snack", "postre"], min: 15, need: ["robot|batidora"], tag: "casa|fruta picar|dulce|1", key: ["datiles"], drop: ["coco-rallado"], rest: "Déjalas 30 minutos en la nevera",
    ing: ["datiles 160*", "nueces 80", "cacao-puro-en-polvo 15*", "coco-rallado 16*", "k-sal = 1 pizca"],
    steps: [
      "Quita el hueso a los dátiles. Si están secos, ponlos 10 minutos en agua caliente y escúrrelos bien.",
      "Tritura las nueces con el robot o la picadora de la batidora hasta que queden como arena gruesa. No tritures de más, o soltarán aceite.",
      "Añade los dátiles, el cacao y la sal, y tritura hasta que se forme una masa pegajosa.",
      "Haz 12 bolitas con las manos húmedas y pásalas por el coco. Déjalas 30 minutos en la nevera, para que se endurezcan.",
    ],
    tip: "Una ración son 2 bolitas. Aguantan 2 semanas en la nevera.",
  },
  {
    id: "brochetas-caprese", name: "Brochetas de tomate y mozzarella", icon: "salad",
    meals: ["snack"], min: 10, need: [], tag: "it|ensalada picar|salado|1", key: ["mozzarella", "tomate-cherry"],
    ing: ["tomate-cherry 120*", "mozzarella 60", "aceite-de-oliva 4*", "crema-de-vinagre-balsamico 5", "k-albahaca = 8 hojas", "k-sal = 1 pizca"],
    steps: [
      "Lava y seca los tomates y la albahaca. Corta la mozzarella en dados del tamaño de los tomates.",
      "Pincha en palillos largos un tomate, una hoja de albahaca y un dado de mozzarella, y repite.",
      "Echa por encima el aceite, la sal y la crema de vinagre justo antes de comerlas.",
    ],
  },
  {
    id: "barcas-pepino-atun", name: "Barquitas de pepino y atún", icon: "fish",
    meals: ["snack"], min: 10, need: [], tag: "casa|verdura pescado picar|salado|1", key: ["pepino"],
    ing: ["pepino 200*", "atun-en-lata-al-natural-escurrido 52*", "queso-crema-light 30", "maiz-dulce-lata 20", "limon 25*", "k-cebollino = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava el pepino, córtalo por la mitad a lo largo y saca las semillas con una cucharilla, para dejar un hueco.",
      "Mezcla el atún escurrido con el queso crema, el maíz, unas gotas de limón y pimienta.",
      "Rellena el pepino, espolvorea el cebollino picado y córtalo en trozos de 4 cm.",
    ],
  },
  {
    id: "manzana-crema-cacahuete", name: "Manzana con crema de cacahuete", icon: "fruit",
    meals: ["snack", "desayuno"], min: 5, need: [], tag: "us|fruta picar|dulce|1", key: ["manzana", "crema-de-cacahuete"], drop: ["k-canela"],
    ing: ["manzana 180*", "crema-de-cacahuete 16*", "k-canela = 1 pizca"],
    steps: [
      "Lava la manzana, córtala en 8 gajos y quítales el corazón.",
      "Unta los gajos con la crema de cacahuete y echa la canela por encima.",
    ],
  },
  {
    id: "frutos-secos-especiados", name: "Frutos secos tostados con especias", icon: "bowl", serves: 8,
    meals: ["snack"], min: 20, need: ["horno|fuego"], tag: "casa|picar|salado|1", key: ["almendras"],
    ing: ["almendras 100", "nueces 60", "anacardos 60", "miel 7*", "aceite-de-oliva 4*", "k-pimenton-dulce = 1 cucharadita", "k-romero = 1 rama", "k-sal = ½ cucharadita"],
    steps: [
      "Pica las hojas del romero. Mezcla en un bol los frutos secos crudos con el aceite, la miel, el pimentón, el romero y la sal.",
      {
        horno: "Extiéndelos en una bandeja con papel de horno y tuéstalos a 160 °C, con el horno ya caliente, unos 12 minutos, removiéndolos a la mitad.",
        fuego: "Ponlos en una sartén amplia a fuego medio-bajo unos 8 minutos, sin dejar de remover, porque la miel se quema con facilidad.",
      },
      "Sácalos cuando huelan a tostado y tengan un poco de color. Déjalos enfriar del todo sobre papel de horno: se ponen crujientes después.",
    ],
    tip: "Una ración es un puñado pequeño, unos 28 g. En un bote cerrado aguantan 2 semanas. No son para niños menores de 5 años.",
  },
  {
    id: "barritas-avena", name: "Barritas de avena y pasas", icon: "cookie", serves: 10,
    meals: ["snack", "desayuno"], min: 45, need: ["horno"], tag: "casa|avena picar|dulce|1", key: ["copos-de-avena"], drop: ["pasas", "semillas-de-calabaza"],
    ing: ["copos-de-avena 200", "platano 240*", "crema-de-cacahuete 80*", "miel 42*", "pasas 60*", "semillas-de-calabaza 25*", "k-canela = 1 cucharadita", "k-sal = 1 pizca"],
    steps: [
      `${HORNO(180)} Forra con papel de horno un molde de unos 20 cm de lado.`,
      "Pela los plátanos, que estén maduros, y aplástalos en un bol con un tenedor. Mézclalos con la crema de cacahuete y la miel, hasta que quede una pasta.",
      "Añade la avena, las pasas, las semillas, la canela y la sal, y mézclalo bien.",
      "Échalo en el molde y apriétalo muy fuerte con el dorso de una cuchara mojada: si queda suelto, las barritas se rompen.",
      "Hornéalo unos 25 minutos, hasta que los bordes estén dorados. Déjalo enfriar del todo en el molde y córtalo en 10 barritas.",
    ],
    tip: "Una ración es una barrita. Aguantan 5 días en la nevera y se pueden congelar.",
  },
];
