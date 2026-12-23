// Recetario, 5.ª tanda: mucha proteína y pocas calorías, pensada para perder peso. Mismo formato que recipes-es.js.
// Referencia al escribirlas: unos 10 g de proteína o más por cada 100 kcal, y pocos hidratos.
import { PRECALENTAR } from "./recipes-data.js";

const POLLO = "Está hecho cuando, al cortar el trozo más grueso, la carne es blanca y no queda nada rosado.";
const PICADA = "Al ser carne picada, tiene que quedar hecha también por dentro, sin nada rosado.";
const PESCADO = "Está hecho cuando se separa en láminas al pincharlo con un tenedor y ya no se ve transparente por dentro.";
const GAMBAS = "Están hechas en cuanto se ponen rosas y se curvan: si te pasas, quedan duras.";
const CLARAS = "Están hechas cuando no queda nada líquido y se ven blancas.";
const DESCONGELAR = "Si son congeladas, déjalas la noche antes en la nevera, dentro de un colador con un plato debajo.";
const SECAR = "Sécalo bien con papel de cocina, para que se dore en vez de cocerse.";

export const RECIPES_LIGERAS = [
  // ==================== Desayunos salados ====================
  {
    id: "tortilla-claras-pavo", name: "Tortilla de claras, pavo y espinacas", icon: "egg",
    meals: ["desayuno", "cena"], min: 10, need: ["fuego"], tag: "casa|huevo verdura carne|salado|1", drop: ["espinacas-baby"], gentle: true,
    ing: ["claras-de-huevo-pasteurizadas 150", "huevo 55*", "pechuga-de-pavo-en-lonchas 45*", "espinacas-baby 30*", "aceite-de-oliva 4*", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Bate el huevo con las claras y una pizca de sal en un bol. Corta el pavo en tiras.",
      "Calienta el aceite en una sartén antiadherente a fuego medio. Echa las espinacas y dales vueltas 1 minuto, hasta que encojan.",
      "Vierte el huevo por encima y reparte el pavo. Baja a fuego medio-bajo y tapa la sartén 3 minutos.",
      "Cuando la parte de arriba ya no esté líquida, dóblala por la mitad con una espátula y déjala 30 segundos más. Pon pimienta al servir.",
    ],
  },
  {
    id: "revuelto-pavo-champinones", name: "Revuelto ligero de pavo y champiñones", icon: "egg",
    meals: ["desayuno", "cena"], min: 12, need: ["fuego"], tag: "casa|huevo verdura carne|salado|1",
    ing: ["claras-de-huevo-pasteurizadas 130", "huevo 55*", "champinones 100", "pechuga-de-pavo-en-lonchas 60*", "aceite-de-oliva 4*", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Limpia los champiñones con un papel húmedo y córtalos en láminas. Corta el pavo en tiras.",
      "Calienta el aceite en una sartén antiadherente a fuego fuerte y saltea los champiñones unos 5 minutos, hasta que se evapore el agua que sueltan y estén dorados.",
      "Añade el pavo y dale vueltas 1 minuto. Bate el huevo con las claras y una pizca de sal.",
      "Baja a fuego medio-bajo, vierte el huevo y remueve despacio con una espátula unos 2 minutos. Apártalo cuando esté cuajado pero aún jugoso, y pon el perejil.",
    ],
  },
  {
    id: "revuelto-claras-salmon", name: "Revuelto de claras y salmón ahumado", icon: "egg",
    meals: ["desayuno", "cena"], min: 8, need: ["fuego"], tag: "eu|huevo pescado|salado|1",
    ing: ["claras-de-huevo-pasteurizadas 150", "huevo 55*", "salmon-ahumado 40*", "queso-fresco-batido-0 30*", "k-cebollino = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Bate el huevo con las claras y el queso batido en un bol. No pongas sal: el salmón ya lleva. Corta el salmón en tiras.",
      "Calienta una sartén antiadherente a fuego medio-bajo, sin aceite, y vierte la mezcla.",
      "Remueve despacio con una espátula, arrastrando desde los bordes al centro, unos 3 minutos. Tiene que quedar cremoso, sin líquido.",
      "Aparta la sartén del fuego, añade el salmón y mézclalo. Sirve con el cebollino picado y pimienta.",
    ],
  },
  {
    id: "wrap-claras-york", name: "Rollo de claras con jamón cocido y queso", icon: "wrap",
    meals: ["desayuno", "cena"], min: 10, need: ["fuego"], tag: "casa|huevo carne|salado|1", drop: ["rucula"],
    ing: ["claras-de-huevo-pasteurizadas 180", "jamon-cocido-york 40*", "queso-crema-light 30", "rucula 15", "tomate 60*", "aceite-de-oliva 4*", "k-oregano = al gusto", "k-sal = al gusto"],
    steps: [
      "Bate las claras con una pizca de sal y orégano, solo hasta que hagan un poco de espuma.",
      "Unta el aceite con papel de cocina por una sartén antiadherente grande y caliéntala a fuego medio. Vierte las claras y mueve la sartén para que cubran todo el fondo.",
      `Tapa y espera unos 3 minutos. ${CLARAS} Despégala con una espátula y pásala a un plato, sin darle la vuelta.`,
      "Lava el tomate y córtalo en rodajas finas. Unta el queso en la tortilla, pon encima el jamón, el tomate y la rúcula, y enróllala apretando un poco.",
    ],
  },
  {
    id: "tostada-cottage-pavo", name: "Tostada de cottage, pavo y tomate", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: ["tostadora|fuego|horno"], tag: "casa|pan carne|salado|1", drop: ["tomate"],
    ing: ["pan-de-centeno 30*", "queso-cottage 120", "pechuga-de-pavo-en-lonchas 60*", "tomate 60*", "k-oregano = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      { tostadora: "Tuesta el pan hasta que esté dorado.", fuego: "Tuesta el pan en una sartén sin aceite, a fuego medio, 2 minutos por cada lado.", horno: "Tuesta el pan bajo el gratinador del horno, 2 minutos por cada lado, sin perderlo de vista." },
      "Lava el tomate y córtalo en rodajas finas.",
      "Reparte el cottage sobre el pan, pon el pavo doblado encima y el tomate. Termina con orégano y pimienta.",
    ],
  },
  {
    id: "tostada-atun-queso-batido", name: "Tostada de atún y tomate ligera", icon: "toast",
    meals: ["desayuno", "snack"], min: 6, need: ["tostadora|fuego|horno"], tag: "casa|pan pescado|salado|1",
    ing: ["pan-integral 40*", "atun-en-lata-al-natural-escurrido 78*", "queso-fresco-batido-0 40", "tomate 60*", "aceite-de-oliva 4*", "k-pimienta-negra = al gusto"],
    steps: [
      { tostadora: "Tuesta el pan hasta que esté dorado.", fuego: "Tuesta el pan en una sartén sin aceite, a fuego medio, 2 minutos por cada lado.", horno: "Tuesta el pan bajo el gratinador del horno, 2 minutos por cada lado, sin perderlo de vista." },
      "Escurre bien el atún, desmígalo con un tenedor y mézclalo con el queso batido y la pimienta.",
      "Lava el tomate y córtalo en rodajas finas. Ponlas sobre el pan, reparte el atún encima y termina con el aceite.",
    ],
  },
  {
    id: "plato-huevo-pavo-cottage", name: "Plato de huevo cocido, pavo y cottage", icon: "egg",
    meals: ["desayuno", "cena"], min: 12, need: ["fuego"], tag: "eu|huevo carne|salado|1", drop: ["pepino", "tomate-cherry"],
    ing: ["huevo 55*", "pechuga-de-pavo-en-lonchas 60*", "queso-cottage 120", "pepino 100*", "tomate-cherry 75*", "k-eneldo = al gusto", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Pon agua a hervir en un cazo. Cuando hierva, mete el huevo con una cuchara y cuécelo 10 minutos. Pásalo a un bol con agua fría y pélalo.",
      "Lava el pepino y los tomates. Corta el pepino en rodajas y los tomates por la mitad, y ponles una pizca de sal.",
      "Sirve el cottage en el centro de un plato, con eneldo y pimienta, y alrededor el huevo en cuartos, el pavo enrollado y la verdura.",
    ],
  },
  {
    id: "huevos-turcos-ligeros", name: "Huevos con yogur especiado", icon: "egg",
    meals: ["desayuno", "cena"], min: 12, need: ["fuego"], tag: "ar|huevo|salado|2",
    ing: ["huevo 110*", "skyr 170", "ajo 2 = ½ diente", "limon 25*", "aceite-de-oliva 4*", "k-pimenton-ahumado = ½ cucharadita", "k-eneldo = al gusto", "k-sal = al gusto"],
    steps: [
      "Saca el skyr de la nevera. Ralla o pica muy fino el ajo y mézclalo con el skyr, unas gotas de limón y una pizca de sal. Extiéndelo en un plato hondo.",
      "Pon a hervir agua en un cazo. Cuando hierva, baja el fuego hasta que solo haga burbujas pequeñas.",
      "Casca cada huevo en una taza y déjalo caer con cuidado en el agua. Espera 3 minutos: la clara tiene que estar blanca y firme, y la yema blanda. Sácalos con una espumadera y escúrrelos sobre papel de cocina.",
      "Calienta el aceite en una sartén pequeña a fuego bajo, apártala y echa el pimentón. Remueve enseguida, para que no se queme.",
      "Pon los huevos sobre el skyr, vierte el aceite por encima y termina con el eneldo.",
    ],
  },
  {
    id: "revuelto-tofu-espinacas", name: "Revuelto de tofu con espinacas", icon: "pan",
    meals: ["desayuno", "cena"], min: 12, need: ["fuego"], tag: "casa|tofu verdura|salado|1",
    ing: ["tofu 200", "espinacas-baby 60*", "tomate-cherry 75*", "salsa-de-soja 10", "k-curcuma = ½ cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre el tofu, sécalo con papel de cocina y desmenúzalo con un tenedor en trozos pequeños, como un revuelto.",
      "Calienta una sartén antiadherente a fuego medio-alto, sin aceite, y echa el tofu. Déjalo 5 minutos, removiendo de vez en cuando, hasta que se seque y empiece a dorarse.",
      "Añade la cúrcuma, el ajo en polvo, la pimienta y la salsa de soja, y mezcla bien hasta que se ponga todo amarillo.",
      "Echa los tomates lavados y cortados por la mitad y las espinacas. Remueve 2 minutos, hasta que las espinacas encojan.",
    ],
  },
  // ==================== Desayunos dulces ====================
  {
    id: "bol-skyr-frutos-rojos", name: "Bol de skyr con frutos rojos y chía", icon: "bowl",
    meals: ["desayuno", "postre"], min: 4, need: [], tag: "casa|avena fruta|dulce|1", drop: ["semillas-de-chia"],
    ing: ["skyr 280", "frutos-rojos-congelados 80", "copos-de-avena 10", "semillas-de-chia 6*", "k-canela = al gusto"],
    steps: [
      "Saca los frutos rojos del congelador la noche antes y déjalos en la nevera, en un vaso: sueltan un zumo que hace de sirope.",
      "Pon el skyr en un bol y echa encima los frutos rojos con su zumo.",
      "Termina con la avena, la chía y la canela.",
    ],
    tip: "¿No los sacaste a tiempo? 1 minuto en el microondas y listos.",
  },
  {
    id: "tortitas-queso-batido", name: "Tortitas proteicas de claras y avena", icon: "pancake",
    meals: ["desayuno"], min: 15, need: ["batidora|robot", "fuego"], tag: "us|avena fruta|dulce|1",
    ing: ["claras-de-huevo-pasteurizadas 180", "copos-de-avena 25", "queso-fresco-batido-0 150", "fresas 80", "aceite-de-oliva 4*", "k-canela = ½ cucharadita", "k-levadura-quimica = ½ cucharadita"],
    steps: [
      "Tritura las claras, la avena, la canela, la levadura y un tercio del queso batido hasta que no queden trozos. Déjalo reposar 5 minutos: espesa un poco.",
      "Unta el aceite con papel de cocina en una sartén antiadherente y caliéntala a fuego medio.",
      "Echa la masa en montones pequeños, de unos 8 cm. Cuando salgan burbujas y el borde esté seco, unos 2 minutos, dales la vuelta y hazlas 1 minuto más.",
      "Lava las fresas y córtalas en láminas. Sirve las tortitas con el resto del queso batido y las fresas encima.",
    ],
    more: "Hazlas en varias tandas: si llenas la sartén, no podrás darles la vuelta.",
  },
  {
    id: "gachas-claras-arandanos", name: "Gachas cremosas de avena y claras", icon: "bowl",
    meals: ["desayuno"], min: 10, need: ["fuego"], tag: "casa|avena fruta|dulce|2",
    ing: ["copos-de-avena 25", "leche-desnatada 150", "claras-de-huevo-pasteurizadas 130", "queso-fresco-batido-0 100", "arandanos 40", "k-canela = ½ cucharadita", "k-vainilla = unas gotas"],
    steps: [
      "Pon la avena, la leche, la canela y la vainilla en un cazo a fuego medio. Cuando hierva, baja el fuego y remueve unos 4 minutos, hasta que espese.",
      "Baja al mínimo y echa las claras en hilo, sin dejar de remover con fuerza. Así no se cuajan en trozos: quedan cremosas.",
      "Sigue removiendo 2 minutos, hasta que vuelva a espesar y no se vea nada transparente.",
      "Sírvelas en un bol con el queso batido por encima y los arándanos lavados.",
    ],
  },
  {
    id: "avena-nocturna-skyr", name: "Avena nocturna con skyr y manzana", icon: "bowl",
    meals: ["desayuno"], min: 5, rest: "Déjala en la nevera toda la noche", need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["skyr 250", "copos-de-avena 25", "leche-desnatada 60", "manzana 60", "k-canela = ½ cucharadita"],
    steps: [
      "Mezcla en un tarro el skyr, la avena, la leche y la canela, hasta que no quede avena seca en el fondo.",
      "Tápalo y déjalo en la nevera toda la noche, o al menos 4 horas.",
      "Por la mañana, remuévelo. Si está muy espeso, añade un chorrito de leche. Lava la manzana, córtala en dados pequeños con piel y ponla encima.",
    ],
    tip: "Aguanta 2 días en la nevera, así que puedes preparar dos tarros. La manzana, siempre al momento.",
  },
  {
    id: "batido-skyr-cafe", name: "Batido de skyr y café", icon: "glass",
    meals: ["desayuno", "snack"], min: 5, need: ["batidora|robot"], tag: "casa|avena|dulce|1", key: ["cafe-solo"],
    ing: ["skyr 200", "leche-desnatada 150", "cafe-solo 60 = 1 café doble", "platano 40", "cacao-puro-en-polvo 5*", "k-canela = al gusto"],
    steps: [
      "Prepara el café y déjalo enfriar unos minutos.",
      "Pon todo en el vaso de la batidora y tritura 1 minuto, hasta que quede espumoso.",
      "Sírvelo recién hecho, con hielo si lo quieres más frío.",
    ],
  },
  {
    id: "batido-queso-fresas", name: "Batido de fresas y queso batido", icon: "glass",
    meals: ["desayuno", "snack"], min: 5, need: ["batidora|robot"], tag: "casa|avena fruta|dulce|1",
    ing: ["queso-fresco-batido-0 300", "fresas 130", "leche-desnatada 60", "k-vainilla = unas gotas"],
    steps: [
      "Lava las fresas y quítales el rabito.",
      "Ponlas en el vaso de la batidora con el queso batido, la leche y la vainilla, y tritura 1 minuto, hasta que no queden trozos.",
      "Bébelo recién hecho. Si las fresas son congeladas, queda como un helado cremoso.",
    ],
  },
  {
    id: "cottage-melocoton", name: "Cottage con melocotón y canela", icon: "fruit",
    meals: ["desayuno", "snack", "postre"], min: 4, need: [], tag: "casa|fruta avena|dulce|1",
    ing: ["queso-cottage 200", "melocoton 100", "k-canela = al gusto"],
    steps: [
      "Lava el melocotón, quítale el hueso y córtalo en gajos finos.",
      "Pon el cottage en un bol, reparte el melocotón por encima y espolvorea la canela.",
    ],
    tip: "Fuera de temporada, sirve melocotón en su jugo, bien escurrido.",
  },
  {
    id: "bizcocho-taza-claras", name: "Bizcocho en taza de claras y cacao", icon: "cookie",
    meals: ["desayuno", "snack", "postre"], min: 6, need: ["microondas"], tag: "casa|bolleria|dulce|1", key: ["k-levadura-quimica"],
    ing: ["claras-de-huevo-pasteurizadas 120", "harina-de-avena 20*", "cacao-puro-en-polvo 5*", "queso-fresco-batido-0 120", "platano 30", "k-levadura-quimica = ½ cucharadita", "k-vainilla = unas gotas"],
    steps: [
      "Aplasta el plátano con un tenedor en una taza grande, de las de desayuno. Añade las claras, la harina de avena, el cacao, la levadura y la vainilla, y bate hasta que no queden grumos.",
      "La mezcla no debe pasar de la mitad de la taza, porque sube mucho. Si pasa, repártela en dos.",
      "Cuécelo en el microondas a máxima potencia 1 minuto y medio. Está hecho cuando, al pinchar el centro con un palillo, sale limpio. Si sale mojado, dale 20 segundos más.",
      "Espera 1 minuto, porque quema, y sírvelo con el queso batido por encima.",
    ],
    more: "Haz las tazas de una en una: juntas no se cuecen igual.",
  },
  // ==================== Pollo ====================
  {
    id: "pollo-limon-judias", name: "Pollo al limón con judías verdes", icon: "meat",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "casa|carne verdura|salado|1", drop: ["ajo"],
    ing: ["pechuga-de-pollo 190", "judias-verdes 200", "limon 50*", "ajo 5*", "aceite-de-oliva 8*", "k-tomillo = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Pon a hervir agua con una cucharadita de sal en una olla. Lava las judías, quítales las puntas y córtalas en trozos de 4 cm. Cuécelas 10 minutos sin tapar, hasta que estén tiernas, y escúrrelas.",
      "Corta la pechuga en filetes de 1 cm de grosor. Sécalos bien con papel de cocina, para que se doren en vez de cocerse. Ponles sal, pimienta y tomillo.",
      `Calienta la mitad del aceite en una sartén a fuego medio-alto y hazlos unos 3 minutos por cada lado. ${POLLO} Sácalos a un plato.`,
      "En la misma sartén, echa el resto del aceite y el ajo picado. A los 30 segundos añade las judías y el zumo del limón, y remueve 2 minutos, rascando lo que quede pegado.",
      "Vuelve a poner el pollo 1 minuto para que coja el sabor, y sirve.",
    ],
  },
  {
    id: "pollo-pimenton-coliflor", name: "Pollo al pimentón con arroz de coliflor", icon: "bowl",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "casa|carne verdura|salado|1", gentle: true,
    ing: ["pechuga-de-pollo 180", "coliflor 220", "cebolla 55*", "ajo 5*", "aceite-de-oliva 10*", "limon 25*", "k-pimenton-dulce = 1 cucharadita", "k-comino = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Lava la coliflor y rállala por el lado grueso del rallador, o pícala muy fina con un cuchillo, hasta que parezca arroz.",
      "Corta el pollo en dados de 2 cm y mézclalos en un bol con el pimentón, el comino y sal.",
      `Calienta la mitad del aceite en una sartén grande a fuego medio-alto y haz el pollo unos 6 minutos, dándole vueltas. ${POLLO} Resérvalo en un plato.`,
      "En la misma sartén, con el resto del aceite, sofríe la cebolla y el ajo picados 5 minutos a fuego medio.",
      "Añade la coliflor y una pizca de sal. Saltéala 5 minutos, sin tapar, hasta que esté tierna pero suelta. Sirve con el pollo encima y unas gotas de limón.",
    ],
  },
  {
    id: "pollo-relleno-espinacas", name: "Pechuga rellena de espinacas y queso", icon: "meat",
    meals: ["comida", "cena"], min: 35, need: ["horno|airfryer"], tag: "casa|carne verdura|salado|2",
    ing: ["pechuga-de-pollo 190", "espinacas-baby 40", "queso-crema-light 40*", "tomate-cherry 120*", "aceite-de-oliva 8*", "k-ajo-en-polvo = ½ cucharadita", "k-pimenton-dulce = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(200, 190),
      "Pica las espinacas y mézclalas con el queso, el ajo en polvo y pimienta.",
      "Pon la pechuga en una tabla y ábrela con un cuchillo por el lado más grueso, como un libro, sin llegar a cortarla del todo. Rellénala, ciérrala y sujétala con 2 palillos.",
      "Úntala con el aceite, el pimentón y sal.",
      {
        horno: `Ponla en una fuente con los tomates alrededor y hornéala unos 25 minutos. ${POLLO}`,
        airfryer: `Ponla en la cesta con los tomates y hazla a 180 °C unos 18 minutos, dándole la vuelta a la mitad. ${POLLO}`,
      },
      "Déjala reposar 3 minutos y quita los palillos antes de cortarla.",
    ],
  },
  {
    id: "brochetas-pollo-calabacin", name: "Brochetas de pollo y calabacín con salsa de yogur", icon: "meat",
    meals: ["comida", "cena"], min: 25, need: ["fuego|horno|airfryer"], tag: "gr|carne verdura|salado|1",
    ing: ["pechuga-de-pollo 180", "calabacin 200", "cebolla-morada 55*", "skyr 80", "limon 25*", "aceite-de-oliva 8*", "k-oregano = 1 cucharadita", "k-menta = al gusto", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Corta el pollo en dados de 3 cm. Lava el calabacín y córtalo en rodajas de 1 cm, y la cebolla en trozos grandes. Mézclalo todo con el aceite, el orégano, sal y pimienta.",
      "Pincha los trozos en las brochetas, alternándolos y sin apretar. Si son de madera, mójalas antes 10 minutos en agua para que no se quemen.",
      {
        fuego: `Calienta una sartén o plancha a fuego medio-alto y hazlas unos 10 minutos, girándolas para que se doren por todos los lados. ${POLLO}`,
        horno: `Hornéalas a 210 °C, con el horno ya caliente, unos 18 minutos, dándoles la vuelta a la mitad. ${POLLO}`,
        airfryer: `Hazlas a 190 °C unos 12 minutos, dándoles la vuelta a la mitad. ${POLLO}`,
      },
      "Mezcla el skyr con unas gotas de limón, la menta picada y una pizca de sal, y sirve la salsa al lado.",
    ],
  },
  {
    id: "pollo-mostaza-champinones", name: "Pollo a la mostaza con champiñones", icon: "pan",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "fr|carne verdura|salado|1", key: ["mostaza-salsa"],
    ing: ["pechuga-de-pollo 190", "champinones 200", "cebolla 55*", "queso-fresco-batido-0 60*", "mostaza-salsa 14*", "caldo-de-pollo-brik 100", "aceite-de-oliva 8*", "k-tomillo = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Limpia los champiñones con un papel húmedo y córtalos en cuartos. Pela la cebolla y pícala. Corta el pollo en tiras de 2 cm y ponles sal y pimienta.",
      "Calienta la mitad del aceite en una sartén a fuego fuerte y dora el pollo 3 minutos, dándole vueltas. Sácalo a un plato: se termina de hacer luego.",
      "Con el resto del aceite, a fuego medio-alto, saltea la cebolla y los champiñones 7 minutos, hasta que se evapore el agua que sueltan.",
      `Añade el caldo, la mostaza y el tomillo, vuelve a poner el pollo y cocínalo 4 minutos a fuego medio. ${POLLO}`,
      "Aparta la sartén del fuego, espera 1 minuto y mezcla el queso batido. Si lo echas hirviendo, se corta.",
    ],
  },
  {
    id: "chop-suey-pollo", name: "Chop suey de pollo", icon: "bowl",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "cn|carne verdura|salado|1", drop: ["zanahoria", "pimiento-rojo"],
    ing: ["pechuga-de-pollo 180", "col-china 120", "brotes-de-soja 80", "pimiento-rojo 75*", "zanahoria 35*", "salsa-de-soja 20", "maicena 4*", "aceite-de-girasol 10*", "k-jengibre-en-polvo = ½ cucharadita", "agua = ½ vaso"],
    steps: [
      "Corta el pollo en tiras finas. Lava la verdura y corta la col, el pimiento y la zanahoria también en tiras finas. Lava y escurre los brotes.",
      "Mezcla en un vaso el agua fría, la salsa de soja, la maicena y el jengibre, hasta que no queden grumos.",
      `Calienta la mitad del aceite en un wok o sartén grande a fuego fuerte y saltea el pollo 4 minutos. ${POLLO} Sácalo a un plato.`,
      "Con el resto del aceite, saltea la zanahoria y el pimiento 3 minutos. Añade la col y los brotes, y saltea 2 minutos más: tienen que quedar crujientes.",
      "Vuelve a poner el pollo, remueve la salsa del vaso y échala. En 1 minuto espesa y brilla: ya está.",
    ],
  },
  {
    id: "sopa-pollo-fideos-ligera", name: "Sopa de pollo, verduras y fideos", icon: "pot",
    meals: ["comida", "cena"], min: 30, need: ["fuego"], tag: "casa|sopa carne verdura|salado|1", drop: ["apio", "puerro"], gentle: true,
    ing: ["pechuga-de-pollo 170", "caldo-de-pollo-brik 500", "zanahoria 70*", "puerro 45*", "apio 40*", "pasta-cruda 20", "aceite-de-oliva 6", "k-laurel = 1 hoja", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava la verdura. Pela la zanahoria y córtala en rodajas finas, y el puerro y el apio en trozos pequeños.",
      "Calienta el aceite en una olla a fuego medio y sofríe la verdura 5 minutos con una pizca de sal.",
      "Añade el caldo, el laurel y la pechuga entera. Cuando hierva, baja a fuego medio-bajo, tapa y cuece 15 minutos.",
      `Saca el pollo a un plato. ${POLLO} Desmenúzalo con dos tenedores.`,
      "Echa la pasta en el caldo (mejor si es de fideo fino) y cuécela los minutos que diga el paquete. Vuelve a poner el pollo, quita el laurel y sirve con el perejil.",
    ],
  },
  {
    id: "ensalada-tailandesa-pollo", name: "Ensalada crujiente de pollo al estilo tailandés", icon: "salad",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "sea|ensalada carne|salado|1", drop: ["lombarda", "zanahoria"],
    ing: ["pechuga-de-pollo 180", "lombarda 100", "zanahoria 70*", "pepino 100*", "cacahuetes 10", "lima 60*", "salsa-de-soja 15*", "aceite-de-sesamo 5", "k-copos-de-chile = al gusto", "k-cilantro = al gusto", "k-sal = al gusto"],
    steps: [
      `Pon sal al pollo y hazlo en una sartén antiadherente sin aceite, a fuego medio, unos 6 minutos por cada lado. ${POLLO} Déjalo reposar 5 minutos y córtalo en tiras finas.`,
      "Lava la lombarda, la zanahoria y el pepino. Corta la lombarda en tiras muy finas, ralla la zanahoria y corta el pepino en bastones.",
      "Mezcla el zumo de la lima con la salsa de soja, el aceite de sésamo y el chile.",
      "Junta la verdura y el pollo en un bol, aliña y remueve bien. Termina con los cacahuetes picados y el cilantro.",
    ],
  },
  {
    id: "pollo-tandoori-raita", name: "Pollo tandoori con ensalada de pepino", icon: "meat",
    meals: ["comida", "cena"], min: 30, rest: "Mejor si reposa 30 minutos en la nevera", need: ["horno|airfryer|fuego"], tag: "in|carne|salado|1", key: ["k-garam-masala"],
    ing: ["pechuga-de-pollo 190", "skyr 100", "pepino 150*", "limon 50*", "aceite-de-oliva 8*", "k-garam-masala = 1 cucharadita", "k-pimenton-dulce = 1 cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-menta = al gusto", "k-sal = al gusto"],
    steps: [
      "Corta el pollo en trozos de 4 cm. Mézclalo en un bol con la mitad del skyr, la mitad del zumo del limón, el garam masala, el pimentón, el ajo y sal. Si puedes, tápalo y déjalo 30 minutos en la nevera.",
      {
        horno: `Ponlo en una bandeja con papel de horno, echa el aceite por encima y hornéalo a 220 °C, con el horno ya caliente, unos 16 minutos. ${POLLO}`,
        airfryer: `Ponlo en la cesta sin amontonar, echa el aceite por encima y hazlo a 200 °C unos 12 minutos, moviéndolo a la mitad. ${POLLO}`,
        fuego: `Calienta el aceite en una sartén antiadherente a fuego medio-alto y hazlo unos 9 minutos, dándole la vuelta cuando se dore. ${POLLO}`,
      },
      "Mientras, lava el pepino y córtalo en dados pequeños. Mézclalo con el resto del skyr y del limón, la menta picada y una pizca de sal.",
      "Sirve el pollo con el pepino al lado.",
    ],
  },
  {
    id: "pollo-verduras-bandeja", name: "Pollo al horno con pimiento, cebolla y calabacín", icon: "meat",
    meals: ["comida", "cena"], min: 40, need: ["horno|airfryer"], tag: "es|carne verdura|salado|1",
    ing: ["pechuga-de-pollo 190", "pimiento-rojo 75*", "calabacin 125*", "cebolla 55*", "aceite-de-oliva 10*", "limon 25*", "k-romero = ½ cucharadita", "k-ajo-en-polvo = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(210, 190),
      "Lava el pimiento y el calabacín. Corta el pimiento, el calabacín y la cebolla en trozos de 2 cm y mézclalos con la mitad del aceite y sal.",
      "Corta el pollo en trozos de 4 cm y mézclalo con el resto del aceite, el romero, el ajo, sal y pimienta.",
      {
        horno: `Extiende la verdura en una bandeja y hornéala 12 minutos. Añade el pollo y hornea 16 minutos más. ${POLLO}`,
        airfryer: `Pon la verdura en la cesta y hazla 8 minutos. Añade el pollo y sigue 12 minutos más, moviendo la cesta a la mitad. ${POLLO}`,
      },
      "Sirve con unas gotas de limón.",
    ],
  },
  {
    id: "lentejas-pollo-templada", name: "Ensalada templada de lentejas y pollo", icon: "salad",
    meals: ["comida"], min: 15, need: ["fuego"], tag: "casa|ensalada legumbre carne|salado|1", drop: ["pimiento-verde", "tomate"],
    ing: ["pechuga-de-pollo 170", "lentejas-cocidas 110", "tomate 60*", "pimiento-verde 40", "cebolleta 25*", "aceite-de-oliva 8*", "vinagre 15*", "k-comino = 1 pizca", "k-sal = al gusto"],
    steps: [
      "Enjuaga las lentejas en un colador bajo el grifo y escúrrelas bien. Lava y pica en dados pequeños el tomate, el pimiento y la cebolleta.",
      `Corta el pollo en dados de 2 cm, ponles sal y comino, y hazlos con la mitad del aceite en una sartén a fuego medio-alto, unos 6 minutos, dándoles vueltas. ${POLLO}`,
      "Baja el fuego, añade las lentejas y remueve 1 minuto, solo para templarlas.",
      "Pásalo a un bol, mezcla la verdura cruda y aliña con el vinagre, el resto del aceite y sal.",
    ],
  },
  // ==================== Pavo ====================
  {
    id: "albondigas-pavo-tomate", name: "Albóndigas de pavo en salsa de tomate", icon: "pot",
    meals: ["comida", "cena"], min: 35, need: ["fuego"], tag: "es|carne|salado|2", drop: ["cebolla"], gentle: true,
    ing: ["pechuga-de-pavo 180", "clara-de-huevo 33*", "pan-rallado 10*", "tomate-triturado 200", "cebolla 55*", "aceite-de-oliva 10*", "k-ajo-en-polvo = ½ cucharadita", "k-oregano = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Pide la pechuga de pavo picada en la carnicería, o pícala tú muy fina con un cuchillo o un robot. Mézclala con la clara, el pan rallado, el ajo, sal y pimienta. Déjala 5 minutos en la nevera.",
      "Mójate las manos y forma bolas del tamaño de una nuez.",
      "Calienta la mitad del aceite en una sartén honda a fuego medio-alto y dóralas unos 4 minutos, girándolas. Sácalas a un plato: aún no están hechas por dentro.",
      "Con el resto del aceite, sofríe la cebolla picada 6 minutos a fuego medio. Añade el tomate, el orégano y una pizca de sal, y cocina 5 minutos.",
      `Vuelve a poner las albóndigas, tapa y cuece 10 minutos a fuego medio-bajo. ${PICADA}`,
    ],
    tip: "Se congelan muy bien con su salsa, hasta 3 meses.",
  },
  {
    id: "hamburguesa-pavo-plato", name: "Hamburguesa de pavo al plato con ensalada", icon: "meat",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "us|carne ensalada|salado|1", drop: ["pepinillos-en-vinagre", "lechuga", "tomate"],
    ing: ["pechuga-de-pavo 180", "clara-de-huevo 33*", "queso-en-lonchas-light 20*", "lechuga 60", "tomate 120*", "pepinillos-en-vinagre 30*", "mostaza-salsa 7*", "aceite-de-oliva 8*", "k-cebolla-en-polvo = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Pide la pechuga de pavo picada en la carnicería, o pícala tú muy fina. Mézclala con la clara, la cebolla en polvo, sal y pimienta, y forma una hamburguesa de 2 cm de grosor.",
      `Calienta la mitad del aceite en una sartén antiadherente a fuego medio y hazla unos 5 minutos por cada lado. ${PICADA}`,
      "En el último minuto, pon el queso encima y tapa la sartén para que se funda.",
      "Lava la lechuga y el tomate, córtalos y alíñalos con el resto del aceite y sal. Sirve la hamburguesa encima, con los pepinillos en rodajas y la mostaza.",
    ],
  },
  {
    id: "pavo-curry-espinacas", name: "Curry ligero de pavo y espinacas", icon: "pot",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "in|carne verdura|salado|1", key: ["k-curry"], gentle: true,
    ing: ["pechuga-de-pavo 190", "espinacas-baby 90*", "tomate-triturado 150", "cebolla 55*", "queso-fresco-batido-0 60*", "aceite-de-oliva 10*", "k-curry = 2 cucharaditas", "k-ajo-en-polvo = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Corta el pavo en dados de 2 cm y ponles sal. Pela y pica la cebolla.",
      "Calienta el aceite en una sartén honda a fuego medio y sofríe la cebolla 6 minutos, hasta que esté blanda.",
      "Sube un poco el fuego, añade el pavo y dale vueltas 3 minutos. Echa el curry y el ajo, y remueve 30 segundos para que suelten el aroma.",
      `Añade el tomate, tapa a medias y cocina 8 minutos a fuego medio. ${POLLO}`,
      "Echa las espinacas lavadas y remueve 1 minuto, hasta que encojan. Aparta del fuego, espera 1 minuto y mezcla el queso batido.",
    ],
  },
  {
    id: "tacos-lechuga-pavo", name: "Tacos de lechuga con pavo especiado", icon: "wrap",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "mx|carne verdura|salado|1", drop: ["pimiento-rojo"],
    ing: ["pechuga-de-pavo 180", "cogollos-de-lechuga 120", "pimiento-rojo 75*", "cebolla-morada 40", "aguacate 35*", "queso-fresco-batido-0 50", "lima 30*", "aceite-de-oliva 6", "k-especias-para-tacos = 2 cucharaditas", "k-sal = al gusto"],
    steps: [
      "Corta el pavo, el pimiento lavado y la cebolla en trozos muy pequeños.",
      "Calienta el aceite en una sartén a fuego medio-alto y sofríe la cebolla y el pimiento 5 minutos.",
      `Añade el pavo, las especias y sal, y cocina 6 minutos, removiendo. ${POLLO}`,
      "Separa las hojas de los cogollos, lávalas y sécalas: son las tortillas. Corta el aguacate en dados.",
      "Mezcla el queso batido con el zumo de la lima. Rellena las hojas con el pavo y termina con el aguacate y la salsa.",
    ],
  },
  {
    id: "lasana-calabacin-pavo", name: "Lasaña de calabacín y pavo", icon: "pan",
    meals: ["comida", "cena"], min: 50, need: ["fuego", "horno"], tag: "it|carne verdura|salado|2", gentle: true,
    ing: ["calabacin 250*", "pechuga-de-pavo 160", "tomate-triturado 150", "cebolla 55*", "requeson 60*", "queso-en-lonchas-light 20*", "aceite-de-oliva 6", "k-oregano = 1 cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava el calabacín y córtalo a lo largo en láminas de medio centímetro. Pide el pavo picado o pícalo tú muy fino.",
      "Haz las láminas en una sartén antiadherente sin aceite, a fuego medio-alto, 2 minutos por cada lado. Así sueltan el agua y la lasaña no queda aguada.",
      "Calienta el aceite en la misma sartén y sofríe la cebolla picada 5 minutos. Añade el pavo con sal y pimienta, y remueve 4 minutos, deshaciendo los grumos. Echa el tomate y el orégano, y cocina 8 minutos, hasta que casi no quede líquido.",
      "Enciende el horno a 200 °C. En una fuente pequeña, pon una capa de calabacín, otra de carne y un poco de requesón, y repite hasta acabar. Termina con calabacín y el queso en trozos.",
      `Hornéala 15 minutos, hasta que el queso esté fundido y dorado. ${PICADA} Espera 5 minutos antes de cortarla.`,
    ],
  },
  {
    id: "pavo-pina-salteado", name: "Pavo salteado con piña y pimiento", icon: "bowl",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "cn|carne verdura fruta|salado|1",
    ing: ["pechuga-de-pavo 200", "pimiento-verde 75*", "cebolla 55*", "pina 70", "salsa-de-soja 20", "maicena 4*", "aceite-de-girasol 12", "k-jengibre-en-polvo = ½ cucharadita", "agua = ¼ de vaso"],
    steps: [
      "Corta el pavo en tiras de 1 cm. Lava el pimiento y córtalo, igual que la cebolla y la piña, en trozos de 2 cm.",
      "Mezcla en un vaso el agua fría, la salsa de soja, la maicena y el jengibre.",
      `Calienta la mitad del aceite en un wok o sartén grande a fuego fuerte y saltea el pavo 4 minutos. ${POLLO} Sácalo a un plato.`,
      "Con el resto del aceite, saltea la cebolla y el pimiento 4 minutos. Añade la piña y dale 1 minuto.",
      "Vuelve a poner el pavo, remueve la salsa del vaso y échala. En 1 minuto espesa: ya está.",
    ],
  },
  // ==================== Ternera, cerdo y conejo ====================
  {
    id: "ternera-tirabeques", name: "Ternera salteada con tirabeques y jengibre", icon: "bowl",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "cn|carne verdura|salado|1", drop: ["champinones"],
    ing: ["tapa-de-ternera 190", "tirabeques 120", "champinones 80", "ajo 5*", "salsa-de-soja 20", "aceite-de-girasol 8*", "aceite-de-sesamo 4*", "k-jengibre-en-polvo = ½ cucharadita", "k-pimienta-negra = al gusto"],
    steps: [
      "Corta la ternera en tiras muy finas, al través de las fibras: así queda tierna. Mézclala con la mitad de la soja, el jengibre y pimienta.",
      "Lava los tirabeques y quítales las puntas. Limpia los champiñones con un papel húmedo y córtalos en láminas. Pica el ajo.",
      "Calienta la mitad del aceite de girasol en un wok o sartén grande a fuego muy fuerte. Saltea la carne solo 2 minutos, hasta que pierda el color rojo, y sácala.",
      "Echa el resto del aceite de girasol, los champiñones y los tirabeques, y saltea 4 minutos. Añade el ajo y remueve 30 segundos.",
      "Vuelve a poner la carne con el resto de la soja y el aceite de sésamo, mezcla y sirve enseguida.",
    ],
  },
  {
    id: "berenjena-rellena-ternera", name: "Berenjena rellena de ternera", icon: "pan",
    meals: ["comida", "cena"], min: 45, need: ["fuego", "horno|airfryer|microondas"], tag: "es|carne verdura|salado|2", gentle: true,
    ing: ["berenjena 300*", "carne-picada-de-ternera-5-grasa 170", "tomate-triturado 120", "cebolla 55*", "queso-en-lonchas-light 20*", "aceite-de-oliva 6", "k-oregano = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava la berenjena, córtala por la mitad a lo largo y haz unos cortes en cruz en la carne, sin llegar a la piel. Ponle sal.",
      {
        horno: "Ásala en una bandeja, con el corte hacia arriba, a 200 °C, con el horno ya caliente, unos 25 minutos, hasta que esté blanda.",
        airfryer: "Hazla en la cesta, con el corte hacia arriba, a 180 °C unos 18 minutos, hasta que esté blanda.",
        microondas: "Ponla en un plato, con el corte hacia abajo, tápala con otro plato y cuécela a máxima potencia unos 8 minutos, hasta que esté blanda.",
      },
      "Mientras, calienta el aceite en una sartén a fuego medio y sofríe la cebolla picada 6 minutos. Añade la carne, sal y pimienta, y remueve 5 minutos, deshaciendo los grumos.",
      `Vacía la berenjena con una cuchara, pica la carne que sacas y échala a la sartén con el tomate y el orégano. Cocina 8 minutos, hasta que casi no quede líquido. ${PICADA}`,
      "Rellena las mitades y pon el queso encima. Dales 3 minutos más de calor, donde las hiciste, para que se funda.",
    ],
  },
  {
    id: "ensalada-ternera-rucula", name: "Tagliata de ternera con rúcula", icon: "salad",
    meals: ["comida", "cena"], min: 12, need: ["fuego"], tag: "it|carne ensalada|salado|1", key: ["rucula"],
    ing: ["cadera-de-ternera 190", "rucula 50", "tomate-cherry 120*", "queso-parmesano 6*", "aceite-de-oliva 6", "limon 25*", "k-romero = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Saca la carne de la nevera 20 minutos antes. Sécala bien con papel de cocina, para que se dore en vez de cocerse, y ponle romero y pimienta.",
      "Calienta una sartén a fuego fuerte, hasta que esté muy caliente, y unta la carne con un tercio del aceite. Hazla 2 minutos por cada lado si te gusta poco hecha, 3 al punto o 4 muy hecha. Ponle sal al final.",
      "Déjala reposar 4 minutos en un plato: así no pierde el jugo. Córtala en tiras de 1 cm.",
      "Lava la rúcula y los tomates, córtalos por la mitad y alíñalos con el resto del aceite, el limón y sal. Pon la carne encima, con su jugo y el parmesano en virutas.",
    ],
  },
  {
    id: "pimientos-rellenos-ternera", name: "Pimientos rellenos de ternera y arroz", icon: "pan",
    meals: ["comida"], min: 50, need: ["fuego", "horno|airfryer"], tag: "es|carne verdura arroz|salado|2",
    ing: ["pimiento-rojo 300*", "carne-picada-de-ternera-5-grasa 170", "arroz-blanco-crudo 20", "tomate-triturado 120", "cebolla 55*", "aceite-de-oliva 6", "k-comino = ½ cucharadita", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Cuece el arroz en un cazo con agua hirviendo y sal unos 15 minutos, hasta que esté casi tierno, y escúrrelo.",
      "Lava los pimientos, córtales la tapa y quítales las semillas.",
      `Calienta el aceite en una sartén a fuego medio y sofríe la cebolla picada 6 minutos. Añade la carne con sal y comino, y remueve 5 minutos. ${PICADA} Echa el tomate, cocina 5 minutos y mezcla el arroz y el perejil.`,
      "Rellena los pimientos y ponles su tapa.",
      {
        horno: "Ponlos de pie en una fuente con un dedo de agua y hornéalos a 200 °C, con el horno ya caliente, unos 25 minutos, hasta que la piel esté arrugada y se pinchen sin esfuerzo.",
        airfryer: "Ponlos de pie en la cesta y hazlos a 175 °C unos 18 minutos, hasta que la piel esté arrugada y se pinchen sin esfuerzo.",
      },
    ],
  },
  {
    id: "chili-ligero-ternera", name: "Chili ligero de ternera y alubias", icon: "pot",
    meals: ["comida", "cena"], min: 30, need: ["fuego"], tag: "mx|carne legumbre sopa|salado|1", drop: ["pimiento-verde"], gentle: true,
    ing: ["carne-picada-de-ternera-5-grasa 170", "alubias-rojas-cocidas 60", "tomate-triturado 150", "pimiento-verde 75*", "cebolla 55*", "aceite-de-oliva 5", "k-comino = ½ cucharadita", "k-pimenton-ahumado = ½ cucharadita", "k-cayena = 1 pizca", "k-sal = al gusto"],
    steps: [
      "Lava el pimiento y pícalo pequeño, igual que la cebolla. Enjuaga las alubias en un colador.",
      "Calienta el aceite en una olla a fuego medio y sofríe la cebolla y el pimiento 7 minutos.",
      "Sube el fuego, añade la carne con sal y deshaz los grumos con una cuchara 4 minutos, hasta que cambie de color. Echa las especias y remueve 30 segundos.",
      `Añade el tomate y las alubias, baja a fuego medio-bajo y cuece 15 minutos, removiendo de vez en cuando, hasta que espese. ${PICADA}`,
    ],
    tip: "Se congela muy bien, hasta 3 meses.",
  },
  {
    id: "solomillo-cerdo-coles", name: "Solomillo de cerdo a la mostaza con brócoli", icon: "meat",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "casa|carne verdura|salado|1", key: ["mostaza-salsa"],
    ing: ["solomillo-de-cerdo 200", "brocoli 200", "mostaza-salsa 14*", "queso-fresco-batido-0 40", "aceite-de-oliva 5", "k-ajo-en-polvo = ½ cucharadita", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava el brócoli y córtalo en ramitos. Cuécelo en agua hirviendo con sal 5 minutos: tiene que pincharse, pero seguir firme. Escúrrelo.",
      "Corta el solomillo en medallones de 2 cm. Sécalos bien con papel de cocina, para que se doren en vez de cocerse. Ponles sal, pimienta y el ajo.",
      "Calienta el aceite en una sartén a fuego medio-alto y hazlos unos 3 minutos por cada lado. Están hechos cuando el jugo que sueltan sale claro y por dentro quedan apenas rosados. Sácalos.",
      "En la misma sartén, dale 1 minuto al brócoli para que coja el sabor.",
      "Fuera del fuego, mezcla el queso batido con la mostaza y sirve la salsa sobre la carne.",
    ],
  },
  {
    id: "conejo-ajillo-verduras", name: "Conejo al ajillo con champiñones", icon: "meat",
    meals: ["comida", "cena"], min: 40, need: ["fuego"], tag: "es|carne verdura|salado|1", key: ["ajo"],
    ing: ["conejo 200 = 280 g con hueso", "champinones 150", "ajo 15*", "vino-blanco 50", "aceite-de-oliva 5", "k-tomillo = ½ cucharadita", "k-perejil = al gusto", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      `Pide el conejo troceado. ${SECAR} Ponle sal, pimienta y tomillo.`,
      "Calienta el aceite en una sartén honda a fuego medio-alto y dora el conejo unos 10 minutos, girándolo, hasta que tenga color por todos los lados.",
      "Pela los ajos y córtalos en láminas. Limpia los champiñones con un papel húmedo y córtalos en cuartos. Añádelos y remueve 3 minutos.",
      "Echa el vino y espera 1 minuto a que deje de oler a alcohol. Tapa, baja a fuego medio-bajo y cocina 18 minutos. Está hecho cuando la carne se separa del hueso con facilidad.",
      "Destapa, sube el fuego 2 minutos para que se reduzca la salsa y sirve con el perejil.",
    ],
  },
  // ==================== Pescado ====================
  {
    id: "merluza-papillote", name: "Merluza en papillote con verduras", icon: "fish",
    meals: ["comida", "cena"], min: 25, need: ["horno|airfryer|microondas"], tag: "fr|pescado verdura|salado|1", drop: ["zanahoria"],
    ing: ["merluza 220", "calabacin 125*", "zanahoria 70*", "puerro 45*", "aceite-de-oliva 10*", "limon 25*", "k-eneldo = al gusto", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava la verdura y córtala en tiras muy finas, para que se haga a la vez que el pescado. Mézclala con la mitad del aceite y sal.",
      "Pon la verdura en el centro de un trozo grande de papel de horno y encima la merluza con sal, pimienta, eneldo, el resto del aceite y una rodaja de limón. Cierra el papel doblando bien los bordes, como un paquete.",
      {
        horno: `Hornéalo a 200 °C, con el horno ya caliente, unos 15 minutos. ${PESCADO}`,
        airfryer: `Ponlo en la cesta a 180 °C unos 12 minutos. ${PESCADO}`,
        microondas: `Ponlo en un plato y cuécelo a máxima potencia 5 minutos. Déjalo reposar cerrado 1 minuto. ${PESCADO}`,
      },
      "Abre el paquete con cuidado: sale vapor muy caliente.",
    ],
  },
  {
    id: "bacalao-pisto", name: "Bacalao con pisto", icon: "fish",
    meals: ["comida", "cena"], min: 35, need: ["fuego"], tag: "es|pescado verdura|salado|1", gentle: true,
    ing: ["bacalao 230", "calabacin 125*", "pimiento-rojo 75*", "cebolla 55*", "tomate-triturado 150", "aceite-de-oliva 12", "k-sal = al gusto"],
    steps: [
      "Lava la verdura y córtala en dados de 1 cm.",
      "Calienta el aceite en una sartén honda a fuego medio y sofríe la cebolla y el pimiento 8 minutos. Añade el calabacín y sigue 6 minutos más.",
      "Echa el tomate y una pizca de sal, y cocina 8 minutos, hasta que la salsa espese.",
      `Pon el bacalao encima, con la piel hacia abajo, tapa y cuece unos 7 minutos a fuego medio-bajo. ${PESCADO}`,
    ],
    tip: "Usa bacalao fresco o ya desalado. Si es desalado, no pongas más sal.",
  },
  {
    id: "lubina-esparragos", name: "Lubina a la plancha con espárragos", icon: "fish",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "es|pescado verdura|salado|1",
    ing: ["lubina 200", "esparragos-verdes 180", "ajo 5*", "limon 25*", "aceite-de-oliva 8*", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava los espárragos y rompe la parte dura del tallo doblándolos: se parten solos por donde toca.",
      "Calienta un tercio del aceite en una sartén grande a fuego medio-alto y hazlos 6 minutos, girándolos, hasta que estén dorados y tiernos. Sácalos con una pizca de sal.",
      `Seca bien el pescado con papel de cocina y ponle sal. En la misma sartén, hazlo con la piel hacia abajo 4 minutos sin moverlo. Dale la vuelta y déjalo 1 minuto más. ${PESCADO}`,
      "En ese último minuto, echa al lado el resto del aceite con el ajo picado y deja que se dore un poco. Riégalo todo con el limón y pon el perejil.",
    ],
  },
  {
    id: "atun-sesamo-pepino", name: "Atún a la plancha con ensalada de pepino", icon: "fish",
    meals: ["comida", "cena"], min: 12, need: ["fuego"], tag: "jp|pescado ensalada|salado|1", drop: ["semillas-de-sesamo"],
    ing: ["atun-fresco 190", "pepino 200*", "cebolleta 25*", "salsa-de-soja 15*", "vinagre-de-arroz 15*", "semillas-de-sesamo 5", "aceite-de-girasol 4*", "k-copos-de-chile = al gusto"],
    steps: [
      "Lava el pepino y córtalo en rodajas muy finas. Mézclalo con el vinagre, la mitad de la soja, la cebolleta picada y el chile.",
      `Pon el resto de la soja por encima del atún y espera 3 minutos. ${SECAR}`,
      "Calienta el aceite en una sartén a fuego fuerte. Haz el atún 1 minuto y medio por cada lado si lo quieres rosado por dentro, o 3 si lo quieres hecho.",
      "Córtalo en lonchas de 1 cm, sírvelo sobre el pepino y espolvorea el sésamo.",
    ],
    tip: "Si lo vas a dejar rosado, el pescado tiene que haber estado congelado antes al menos 5 días, por el anisakis.",
  },
  {
    id: "rape-marinera", name: "Rape a la marinera con almejas", icon: "pot",
    meals: ["comida", "cena"], min: 30, need: ["fuego"], tag: "es|pescado|salado|2", drop: ["guisantes"],
    ing: ["rape 220", "almejas 50 = 200 g con concha", "tomate-triturado 80", "cebolla 55*", "ajo 5*", "vino-blanco 50", "caldo-de-pescado-brik 150", "guisantes 40", "aceite-de-oliva 10*", "k-pimenton-dulce = ½ cucharadita", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Pon las almejas 1 hora en agua fría con sal, para que suelten la arena, y escúrrelas. Tira las que estén rotas o abiertas y no se cierren al tocarlas.",
      "Calienta el aceite en una cazuela a fuego medio y sofríe la cebolla y el ajo picados 6 minutos. Añade el pimentón, remueve y echa enseguida el tomate. Cocina 4 minutos.",
      "Echa el vino y espera 1 minuto. Añade el caldo y los guisantes, y cuece 5 minutos.",
      "Corta el rape en rodajas de 3 cm, ponles sal y mételas en la cazuela. Cuécelas 4 minutos, dales la vuelta y añade las almejas.",
      `Tapa 3 minutos más, hasta que se abran las almejas. Tira las que sigan cerradas. ${PESCADO} Pon el perejil y sirve.`,
    ],
  },
  {
    id: "sopa-pescado-ligera", name: "Sopa de pescado y gambas", icon: "pot",
    meals: ["comida", "cena"], min: 30, need: ["fuego"], tag: "es|sopa pescado|salado|1", drop: ["puerro"], gentle: true,
    ing: ["merluza 150", "gambas-y-langostinos 80", "caldo-de-pescado-brik 450", "tomate-triturado 80", "puerro 45*", "zanahoria 70*", "arroz-blanco-crudo 15", "aceite-de-oliva 8*", "k-pimenton-dulce = ½ cucharadita", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava el puerro y la zanahoria, y pícalos muy pequeños. Quita las espinas a la merluza y córtala en trozos de 3 cm. Pela las gambas.",
      "Calienta el aceite en una olla a fuego medio y sofríe la verdura 7 minutos. Añade el pimentón, remueve y echa enseguida el tomate. Cocina 3 minutos.",
      "Añade el caldo y el arroz. Cuando hierva, baja a fuego medio y cuece 14 minutos.",
      `Echa la merluza y las gambas, y cuece 3 minutos más. ${GAMBAS} Prueba de sal y pon el perejil.`,
    ],
  },
  {
    id: "ensalada-atun-judias-huevo", name: "Ensalada nizarda ligera", icon: "salad",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "fr|ensalada pescado huevo|salado|1", drop: ["aceitunas-negras", "tomate-cherry"],
    ing: ["atun-en-lata-al-natural-escurrido 130", "huevo 55*", "judias-verdes 120", "tomate-cherry 90*", "aceitunas-negras 12*", "lechuga 60", "aceite-de-oliva 5", "mostaza-salsa 7*", "vinagre 15*", "k-sal = al gusto"],
    steps: [
      "Pon a hervir agua con sal en una olla. Lava las judías, quítales las puntas y córtalas por la mitad. Mete el huevo con una cuchara y las judías, y cuece 10 minutos.",
      "Pásalo todo a un bol con agua fría. Escurre las judías y pela el huevo.",
      "Mezcla el aceite con la mostaza, el vinagre y una pizca de sal.",
      "Lava la lechuga y los tomates. Pon la lechuga en un plato, y encima las judías, los tomates por la mitad, el atún escurrido, las aceitunas y el huevo en cuartos. Aliña al servir.",
    ],
  },
  {
    id: "pizza-atun-claras", name: "Pizza con base de atún", icon: "pan",
    meals: ["comida", "cena"], min: 30, need: ["horno|airfryer"], tag: "it|pescado masa|salado|1", drop: ["champinones"],
    ing: ["atun-en-lata-al-natural-escurrido 130", "claras-de-huevo-pasteurizadas 60", "tomate-triturado 50", "mozzarella 40", "champinones 50", "jamon-cocido-york 20*", "k-oregano = 1 cucharadita"],
    steps: [
      PRECALENTAR(210, 190),
      "Escurre muy bien el atún, apretándolo en un colador con una cuchara: si queda agua, la base no se hace. Mézclalo con las claras y la mitad del orégano.",
      "Extiende la mezcla sobre papel de horno en un círculo de medio centímetro de grosor. Para la air fryer, hazlo del tamaño de la cesta.",
      {
        horno: "Hornea la base sola 12 minutos, hasta que esté seca por arriba y dorada por los bordes.",
        airfryer: "Haz la base sola 9 minutos, hasta que esté seca por arriba y dorada por los bordes.",
      },
      "Limpia los champiñones con un papel húmedo y córtalos en láminas finas. Reparte el tomate, la mozzarella en trozos, los champiñones, el jamón y el resto del orégano.",
      { horno: "Hornéala 8 minutos más, hasta que el queso burbujee.", airfryer: "Dale 5 minutos más, hasta que el queso burbujee." },
    ],
  },
  // ==================== Marisco ====================
  {
    id: "espaguetis-calabacin-gambas", name: "Espaguetis de calabacín con gambas", icon: "pasta",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "it|pescado verdura|salado|1", key: ["ajo"],
    ing: ["gambas-y-langostinos 200", "calabacin 250*", "tomate-cherry 90*", "ajo 10*", "aceite-de-oliva 10*", "limon 25*", "k-guindilla = al gusto", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      `Pela las gambas. ${DESCONGELAR} Sécalas con papel de cocina.`,
      "Lava el calabacín y sácale tiras largas con un pelador, girándolo hasta llegar a las semillas. Pica el ajo.",
      `Calienta la mitad del aceite en una sartén grande a fuego fuerte y haz las gambas 1 minuto por cada lado. ${GAMBAS} Sácalas.`,
      "Baja a fuego medio, echa el resto del aceite, el ajo y la guindilla, y a los 30 segundos los tomates por la mitad. Cocina 3 minutos.",
      "Añade el calabacín y una pizca de sal, y remueve solo 2 minutos: si te pasas, suelta mucha agua. Vuelve a poner las gambas, el limón y el perejil, y sirve.",
    ],
  },
  {
    id: "gambas-brocoli-jengibre", name: "Gambas con brócoli y jengibre", icon: "bowl",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "cn|pescado verdura|salado|1",
    ing: ["gambas-y-langostinos 210", "brocoli 200", "ajo 5*", "salsa-de-soja 15*", "maicena 4*", "aceite-de-girasol 8*", "aceite-de-sesamo 4*", "k-jengibre-en-polvo = ½ cucharadita", "agua = ¼ de vaso"],
    steps: [
      `Pela las gambas. ${DESCONGELAR} Sécalas con papel de cocina.`,
      "Lava el brócoli y córtalo en ramitos pequeños. Cuécelo 3 minutos en agua hirviendo y escúrrelo: se termina en la sartén.",
      "Mezcla en un vaso el agua fría, la salsa de soja, la maicena y el jengibre.",
      `Calienta el aceite de girasol en un wok o sartén grande a fuego fuerte y haz las gambas con el ajo picado 2 minutos. ${GAMBAS}`,
      "Añade el brócoli y saltea 1 minuto. Remueve la salsa del vaso, échala y espera 1 minuto a que espese. Termina con el aceite de sésamo.",
    ],
  },
  {
    id: "arroz-coliflor-gambas", name: "Arroz frito de coliflor con gambas y huevo", icon: "bowl",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "cn|verdura pescado huevo|salado|1", drop: ["guisantes"], gentle: true,
    ing: ["coliflor 220", "gambas-y-langostinos 160", "huevo 55*", "guisantes 40", "cebolleta 50*", "salsa-de-soja 15*", "aceite-de-girasol 6", "aceite-de-sesamo 3", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava la coliflor y rállala por el lado grueso del rallador, o pícala muy fina, hasta que parezca arroz. Pela las gambas y córtalas por la mitad.",
      "Calienta un tercio del aceite de girasol en una sartén grande a fuego medio. Echa el huevo batido, remueve hasta que cuaje y sácalo.",
      `Sube a fuego fuerte, echa el resto del aceite de girasol y haz las gambas 2 minutos. ${GAMBAS} Sácalas.`,
      "Echa la cebolleta en rodajas, los guisantes y la coliflor, y saltea 5 minutos sin tapar, hasta que esté tierna y suelta.",
      "Vuelve a poner las gambas y el huevo, añade la soja, el aceite de sésamo y pimienta, mezcla y sirve.",
    ],
  },
  {
    id: "calamares-encebollados", name: "Calamares encebollados", icon: "pan",
    meals: ["comida", "cena"], min: 40, need: ["fuego"], tag: "es|pescado|salado|1", key: ["cebolla"],
    ing: ["calamares 270", "cebolla 110*", "ajo 5*", "vino-blanco 50", "aceite-de-oliva 10*", "k-laurel = 1 hoja", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Pide los calamares limpios, o usa anillas. Córtalos en aros de 1 cm y sécalos bien con papel de cocina.",
      "Pela la cebolla y córtala en tiras finas. Calienta la mitad del aceite en una sartén honda a fuego medio-bajo y cocínala con el laurel y una pizca de sal 15 minutos, removiendo, hasta que esté blanda y dorada. Resérvala.",
      "Sube a fuego fuerte, echa el resto del aceite y saltea los calamares con el ajo picado 2 minutos.",
      "Añade el vino y la cebolla. Baja a fuego medio-bajo y cocina 15 minutos, hasta que los calamares se pinchen sin esfuerzo y casi no quede líquido. Sirve con el perejil.",
    ],
  },
  {
    id: "sepia-guisantes", name: "Sepia con guisantes", icon: "pot",
    meals: ["comida", "cena"], min: 40, need: ["fuego"], tag: "es|pescado verdura|salado|1", key: ["guisantes"],
    ing: ["sepia 260", "guisantes 80", "tomate-triturado 80", "cebolla 55*", "ajo 5*", "vino-blanco 50", "aceite-de-oliva 12", "k-laurel = 1 hoja", "k-sal = al gusto"],
    steps: [
      "Pide la sepia limpia. Córtala en trozos de 2 cm y sécala con papel de cocina.",
      "Calienta el aceite en una cazuela a fuego medio y sofríe la cebolla y el ajo picados 7 minutos. Añade la sepia y remueve 3 minutos.",
      "Echa el vino y espera 1 minuto. Añade el tomate, el laurel, sal y agua hasta que casi la cubra. Tapa y cuece 20 minutos a fuego medio-bajo.",
      "Añade los guisantes y cuece 7 minutos más, sin tapar. Está lista cuando la sepia se pincha sin esfuerzo.",
    ],
  },
  {
    id: "mejillones-tomate-picante", name: "Mejillones en salsa de tomate picante", icon: "pot",
    meals: ["comida", "cena"], min: 25, need: ["fuego"], tag: "it|pescado|salado|1", key: ["mejillones"],
    ing: ["mejillones 280 = 1 kg con concha", "tomate-triturado 150", "ajo 10*", "vino-blanco 50", "aceite-de-oliva 5", "k-guindilla = al gusto", "k-perejil = al gusto"],
    steps: [
      "Limpia los mejillones bajo el grifo: raspa la concha y arranca los hilos. Tira los rotos y los que estén abiertos y no se cierren al tocarlos.",
      "Calienta el aceite en una olla grande a fuego medio y dora el ajo en láminas con la guindilla 1 minuto. Añade el tomate y cocina 8 minutos, hasta que espese.",
      "Echa el vino y los mejillones, tapa y sube el fuego. En unos 5 minutos se abren: mueve la olla de vez en cuando.",
      "Tira los que sigan cerrados, pon el perejil y sírvelos con su salsa. No hace falta sal.",
    ],
  },
  {
    id: "salpicon-marisco", name: "Salpicón de marisco", icon: "salad",
    meals: ["comida", "cena"], min: 15, rest: "Mejor si pasa 1 hora en la nevera", need: [], tag: "es|pescado ensalada|salado|1", drop: ["pimiento-verde", "pimiento-rojo"],
    ing: ["langostinos-cocidos 150*", "pulpo-cocido 80", "tomate 120*", "pimiento-verde 40", "pimiento-rojo 40", "cebolleta 25*", "aceite-de-oliva 10*", "vinagre 15*", "k-sal = al gusto"],
    steps: [
      "Lava el tomate y los pimientos. Pícalos en dados muy pequeños, igual que la cebolleta.",
      "Pela los langostinos y córtalos en tres trozos. Corta el pulpo en rodajas finas.",
      "Mézclalo todo en un bol con el aceite, el vinagre y sal. Si puedes, déjalo 1 hora en la nevera: gana mucho.",
    ],
  },
  {
    id: "revuelto-gambas-ajetes", name: "Revuelto de gambas y ajetes", icon: "egg",
    meals: ["cena"], min: 15, need: ["fuego"], tag: "es|huevo pescado verdura|salado|1", key: ["ajetes"],
    ing: ["gambas-y-langostinos 130", "huevo 55*", "claras-de-huevo-pasteurizadas 120", "ajetes 80", "aceite-de-oliva 8*", "k-pimienta-negra = al gusto", "k-sal = al gusto"],
    steps: [
      `Pela las gambas. ${DESCONGELAR} Sécalas con papel de cocina.`,
      "Lava los ajetes, quítales la raíz y la parte verde más dura, y córtalos en trozos de 3 cm.",
      `Calienta el aceite en una sartén antiadherente a fuego medio y saltea los ajetes 5 minutos. Sube el fuego, añade las gambas y hazlas 2 minutos. ${GAMBAS}`,
      "Bate el huevo con las claras, sal y pimienta. Baja a fuego medio-bajo, viértelo y remueve despacio unos 2 minutos. Apártalo cuando esté cuajado pero aún jugoso.",
    ],
  },
  {
    id: "tortilla-claras-atun", name: "Tortilla de claras con atún y pimiento", icon: "egg",
    meals: ["cena", "desayuno"], min: 15, need: ["fuego"], tag: "es|huevo pescado|salado|1", gentle: true,
    ing: ["claras-de-huevo-pasteurizadas 150", "huevo 55*", "atun-en-lata-al-natural-escurrido 52*", "pimiento-rojo 75*", "cebolla 30", "aceite-de-oliva 6", "k-sal = al gusto"],
    steps: [
      "Lava el pimiento y pícalo pequeño, igual que la cebolla.",
      "Calienta la mitad del aceite en una sartén antiadherente pequeña a fuego medio y sofríelos 7 minutos, hasta que estén blandos.",
      "Bate el huevo con las claras y una pizca de sal. Mezcla el atún escurrido y la verdura.",
      "Echa el resto del aceite en la sartén y vierte la mezcla. Tápala y déjala 4 minutos a fuego medio-bajo. Dale la vuelta con ayuda de un plato y hazla 1 minuto más.",
    ],
  },
  // ==================== Sin carne ni pescado ====================
  {
    id: "seitan-brocoli", name: "Seitán salteado con brócoli", icon: "bowl",
    meals: ["comida", "cena"], min: 20, need: ["fuego"], tag: "cn|verdura|salado|1",
    ing: ["seitan 180", "brocoli 180", "ajo 5*", "salsa-de-soja 15*", "aceite-de-girasol 4*", "semillas-de-sesamo 5", "k-jengibre-en-polvo = ½ cucharadita", "agua = ¼ de vaso"],
    steps: [
      "Lava el brócoli y córtalo en ramitos pequeños. Corta el seitán en tiras de 1 cm y sécalo con papel de cocina.",
      "Calienta el aceite en una sartén grande a fuego medio-alto y dora el seitán 5 minutos, dándole vueltas. Sácalo.",
      "Echa el brócoli y el agua, tapa y cuécelo 4 minutos, hasta que el agua se evapore y se pinche sin esfuerzo.",
      "Añade el ajo picado y el jengibre, remueve 30 segundos y vuelve a poner el seitán con la soja. Mezcla 1 minuto y termina con el sésamo.",
    ],
  },
  {
    id: "tiras-vegetales-fajitas", name: "Tiras vegetales al estilo fajita", icon: "pan",
    meals: ["comida", "cena"], min: 15, need: ["fuego"], tag: "mx|verdura|salado|1",
    ing: ["tiras-vegetales-tipo-heura 200", "pimiento-rojo 75*", "pimiento-verde 75*", "cebolla-morada 55*", "lima 30*", "aceite-de-oliva 4*", "k-especias-para-tacos = 2 cucharaditas", "k-cilantro = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava los pimientos y córtalos en tiras, igual que la cebolla.",
      "Calienta el aceite en una sartén grande a fuego fuerte y saltea la verdura con una pizca de sal 6 minutos, hasta que se dore por los bordes.",
      "Añade las tiras vegetales y las especias, y saltea 4 minutos, hasta que estén doradas.",
      "Riega con el zumo de la lima, pon el cilantro y sirve.",
    ],
  },
  {
    id: "bolonesa-soja-calabacin", name: "Boloñesa de soja con espaguetis de calabacín", icon: "pasta",
    meals: ["comida", "cena"], min: 30, need: ["fuego"], tag: "it|legumbre verdura|salado|1", gentle: true,
    ing: ["soja-texturizada 65", "calabacin 250*", "tomate-triturado 200", "cebolla 55*", "aceite-de-oliva 8*", "salsa-de-soja 10", "k-ajo-en-polvo = ½ cucharadita", "k-oregano = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      "Pon la soja en un bol, cúbrela con agua caliente y déjala 10 minutos. Escúrrela y apriétala con las manos para sacarle el agua.",
      "Calienta el aceite en una sartén a fuego medio y sofríe la cebolla picada 6 minutos. Añade la soja y dórala 4 minutos.",
      "Echa el tomate, la salsa de soja, el ajo y el orégano, y cocina 10 minutos, hasta que espese.",
      "Lava el calabacín y sácale tiras largas con un pelador, girándolo hasta llegar a las semillas. Saltéalas en otra sartén sin aceite, a fuego fuerte, 2 minutos y ponles sal al final. Sirve la salsa encima.",
    ],
  },
  // ==================== Snacks ====================
  {
    id: "skyr-fresas-canela", name: "Skyr con fresas y canela", icon: "fruit",
    meals: ["snack", "postre"], min: 3, need: [], tag: "casa|fruta avena|dulce|1",
    ing: ["skyr 170", "fresas 80", "k-canela = al gusto"],
    steps: [
      "Lava las fresas, quítales el rabito y córtalas en cuartos.",
      "Pon el skyr en un bol, añade las fresas y espolvorea la canela.",
    ],
  },
  {
    id: "crema-queso-limon", name: "Crema de queso batido y limón", icon: "bowl",
    meals: ["snack", "postre"], min: 4, need: [], tag: "casa|crema|dulce|1", key: ["limon"],
    ing: ["queso-fresco-batido-0 220", "limon 25*", "miel 5", "k-ralladura-de-limon = ½ cucharadita"],
    steps: [
      "Lava el limón, ralla solo la parte amarilla de la piel y exprime el zumo.",
      "Bate el queso con la miel y el zumo, poco a poco, hasta que quede cremoso. Sirve con la ralladura por encima.",
    ],
  },
  {
    id: "cottage-tomate-oregano", name: "Cottage con tomate y orégano", icon: "bowl",
    meals: ["snack"], min: 4, need: [], tag: "it|verdura picar|salado|1", key: ["tomate-cherry"],
    ing: ["queso-cottage 150", "tomate-cherry 90*", "k-oregano = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava los tomates y córtalos por la mitad.",
      "Pon el cottage en un bol, reparte los tomates y termina con orégano y pimienta.",
    ],
  },
  {
    id: "helado-skyr-frutos-rojos", name: "Helado rápido de skyr y frutos rojos", icon: "bowl",
    meals: ["snack", "postre"], min: 5, need: ["batidora|robot"], tag: "casa|crema fruta|dulce|1",
    ing: ["skyr 180", "frutos-rojos-congelados 90", "k-vainilla = unas gotas"],
    steps: [
      "Pon los frutos rojos todavía congelados en el vaso de la batidora, con el skyr y la vainilla.",
      "Tritura a golpes cortos, parando para bajar lo que se quede en las paredes, hasta que quede como un helado cremoso. No lo batas de más o se derrite.",
      "Cómelo al momento.",
    ],
  },
  {
    id: "mousse-skyr-cacao", name: "Mousse de skyr y cacao", icon: "bowl",
    meals: ["snack", "postre"], min: 4, need: [], tag: "casa|crema|dulce|1",
    ing: ["skyr 180", "cacao-puro-en-polvo 5*", "platano 30", "k-canela = al gusto"],
    steps: [
      "Aplasta el plátano con un tenedor hasta que sea un puré.",
      "Añade el skyr y el cacao tamizado con un colador, para que no haga grumos, y bate con energía 1 minuto. Termina con la canela.",
    ],
    tip: "Si la dejas 30 minutos en la nevera, queda más firme.",
  },
  {
    id: "langostinos-salsa-rosa", name: "Langostinos con salsa rosa ligera", icon: "fish",
    meals: ["snack", "cena"], min: 8, need: [], tag: "es|pescado picar|salado|1",
    ing: ["langostinos-cocidos 120*", "queso-fresco-batido-0 60*", "ketchup 10", "limon 25*", "k-pimienta-negra = al gusto"],
    steps: [
      "Pela los langostinos.",
      "Mezcla el queso batido con el kétchup, unas gotas de limón y pimienta, hasta que la salsa tenga un color uniforme.",
      "Sirve los langostinos fríos con la salsa para mojar.",
    ],
  },
  {
    id: "berberechos-limon", name: "Berberechos al limón con pimentón", icon: "fish",
    meals: ["snack"], min: 3, need: [], tag: "es|pescado picar|salado|1", key: ["berberechos-al-natural-escurridos"],
    ing: ["berberechos-al-natural-escurridos 120*", "limon 50*", "k-pimenton-picante = 1 pizca", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre los berberechos y enjuágalos un momento bajo el grifo, por si tienen arena.",
      "Ponlos en un plato, riégalos con el zumo del limón y espolvorea el pimentón y la pimienta.",
    ],
  },
  {
    id: "endibias-atun", name: "Endibias rellenas de atún", icon: "fish",
    meals: ["snack", "cena"], min: 8, need: [], tag: "es|pescado verdura picar|salado|1", key: ["endibias"],
    ing: ["endibias 100", "atun-en-lata-al-natural-escurrido 78*", "queso-fresco-batido-0 45", "manzana 30", "mostaza-salsa 7*", "k-pimienta-negra = al gusto"],
    steps: [
      "Corta la base de la endibia y separa las hojas. Lávalas y sécalas.",
      "Lava la manzana y pícala muy pequeña. Mézclala con el atún escurrido, el queso batido, la mostaza y pimienta.",
      "Pon una cucharada de la mezcla en cada hoja.",
    ],
  },
  {
    id: "pate-atun-zanahoria", name: "Paté ligero de atún con zanahoria", icon: "fish",
    meals: ["snack"], min: 8, need: [], tag: "casa|pescado verdura picar|salado|1", key: ["zanahoria"],
    ing: ["atun-en-lata-al-natural-escurrido 78*", "queso-crema-light 20*", "queso-fresco-batido-0 30*", "zanahoria 70*", "limon 25*", "k-ajo-en-polvo = 1 pizca", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre bien el atún y aplástalo con un tenedor junto con el queso crema, el queso batido, el ajo, pimienta y unas gotas de limón, hasta que quede una pasta.",
      "Pela la zanahoria y córtala en bastones. Úsalos para mojar.",
    ],
  },
  {
    id: "rollitos-york-esparragos", name: "Rollitos de jamón cocido y espárragos", icon: "wrap",
    meals: ["snack"], min: 5, need: [], tag: "es|carne verdura picar|salado|1", key: ["esparragos-blancos-conserva"],
    ing: ["jamon-cocido-york 80*", "esparragos-blancos-conserva 80*", "queso-crema-light 20*", "k-cebollino = al gusto"],
    steps: [
      "Escurre los espárragos y sécalos con papel de cocina.",
      "Unta un poco de queso en cada loncha de jamón, pon un espárrago en un extremo y enróllala.",
      "Espolvorea el cebollino picado.",
    ],
  },
  {
    id: "tortitas-arroz-pavo", name: "Tortitas de arroz con pavo y queso fresco", icon: "toast",
    meals: ["snack", "desayuno"], min: 4, need: [], tag: "casa|pan carne|salado|1", drop: ["tomate"],
    ing: ["tortitas-de-arroz 16*", "queso-fresco-light 80", "pechuga-de-pavo-en-lonchas 60*", "tomate 60*", "k-oregano = al gusto"],
    steps: [
      "Lava el tomate y córtalo en rodajas finas. Corta el queso fresco en láminas.",
      "Reparte el queso, el pavo y el tomate sobre las tortitas, y termina con el orégano. Cómelas al momento, para que sigan crujientes.",
    ],
  },
  {
    id: "cecina-rucula-queso", name: "Cecina con rúcula y queso fresco", icon: "meat",
    meals: ["snack", "cena"], min: 4, need: [], tag: "es|carne ensalada picar|salado|1", key: ["cecina"],
    ing: ["cecina 40*", "rucula 20", "queso-fresco-light 60*", "limon 25*", "aceite-de-oliva 2", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava y seca la rúcula. Ponla en un plato y reparte encima la cecina y el queso fresco en dados.",
      "Aliña con el aceite, unas gotas de limón y pimienta. No hace falta sal.",
    ],
  },
  {
    id: "pinchos-pollo-pina", name: "Pinchitos de pollo y piña", icon: "meat",
    meals: ["snack", "cena"], min: 15, need: ["fuego|airfryer"], tag: "casa|carne fruta picar|salado|1",
    ing: ["pechuga-de-pollo 120", "pina 60", "salsa-de-soja 10", "aceite-de-oliva 4*", "k-pimenton-dulce = ½ cucharadita"],
    steps: [
      "Corta el pollo y la piña en dados de 2 cm. Mezcla el pollo con la soja, el aceite y el pimentón.",
      "Pínchalos en palillos largos, alternándolos.",
      {
        fuego: `Hazlos en una sartén antiadherente a fuego medio-alto unos 8 minutos, girándolos. ${POLLO}`,
        airfryer: `Hazlos en la cesta a 190 °C unos 9 minutos, dándoles la vuelta a la mitad. ${POLLO}`,
      },
    ],
  },
  {
    id: "tofu-crujiente-soja", name: "Dados de tofu crujientes", icon: "bowl",
    meals: ["snack", "cena"], min: 20, need: ["airfryer|horno|fuego"], tag: "jp|tofu picar|salado|1",
    ing: ["tofu 150", "salsa-de-soja 15*", "k-ajo-en-polvo = ½ cucharadita", "k-paprika = ½ cucharadita"],
    steps: [
      "Envuelve el tofu en papel de cocina y ponle un peso encima 5 minutos, para que suelte agua. Córtalo en dados de 2 cm.",
      "Mézclalo en un bol con la soja, el ajo y la paprika, hasta que se empape.",
      {
        airfryer: "Hazlo en la cesta, sin amontonar, a 200 °C unos 12 minutos, moviéndolo a la mitad, hasta que esté dorado.",
        horno: "Hornéalo sobre papel de horno a 210 °C unos 20 minutos, dándole la vuelta a la mitad, hasta que esté dorado.",
        fuego: "Dóralo en una sartén antiadherente a fuego medio unos 10 minutos, girándolo para que se tueste por todos los lados.",
      },
    ],
  },
  {
    id: "altramuces-alinados", name: "Altramuces aliñados", icon: "bowl",
    meals: ["snack"], min: 3, need: [], tag: "es|legumbre picar|salado|1", key: ["altramuces"],
    ing: ["altramuces 100", "limon 25*", "k-comino = 1 pizca", "k-pimenton-dulce = 1 pizca"],
    steps: [
      "Escurre los altramuces y enjuágalos bien bajo el grifo, porque la conserva lleva mucha sal.",
      "Alíñalos con el zumo del limón, el comino y el pimentón. Cómelos quitándoles la piel, si la notas dura.",
    ],
  },
];
