// Recetario propio de la app. TODAS las recetas son para 1 ración.
// need:  utensilios necesarios. Cada elemento es una alternativa: "horno|airfryer" = uno u otro.
//        "fuego" vale para vitro, inducción o gas.
// ing:   "id cantidad" en gramos (o ml), en crudo.
//        Con "*" detrás se muestra en medida casera ("huevo 110*" → 2 uds · 110 g).
//        "id = texto" para lo que no se pesa (sal, especias).
// steps: texto, o { utensilio: texto } cuando el paso cambia según el aparato.
//        En ese caso solo se muestran los que el usuario tiene.
// more:  aviso si se cocina más de 1 ración y algo cambia (tiempos, tandas…).
//
// Cómo escribir los pasos: decir siempre cómo se corta, en qué recipiente, si va tapado,
// a qué fuego, cuánto tiempo y CÓMO SE SABE que está hecho. Sin cantidades de ingredientes,
// porque cambian con las raciones.

// ---------- Pasos que se repiten ----------
const ARROZ = "Pon a hervir abundante agua con una pizca de sal en un cazo. Cuando hierva a borbotones, echa el arroz, baja a fuego medio y cuécelo sin tapar entre 15 y 18 minutos. Está listo cuando pruebas un grano y está tierno por dentro. Escúrrelo en un colador.";
const PASTA = "Pon a hervir abundante agua con una cucharadita de sal en una olla. Cuando hierva a borbotones, echa la pasta y remueve para que no se pegue. Cuécela sin tapar los minutos que indique el paquete y escúrrela en un colador.";
const TOSTAR = {
  tostadora: "Tuesta el pan en la tostadora a potencia media, hasta que esté dorado y crujiente.",
  fuego: "Pon el pan en una sartén sin aceite, a fuego medio, unos 2 minutos por cada lado, hasta que esté dorado.",
  horno: "Pon el pan sobre la rejilla del horno a 200 °C unos 5 minutos, hasta que esté dorado.",
};
export const PRECALENTAR = (h, a) => ({
  horno: `Enciende el horno a ${h} °C, con calor arriba y abajo, y espera unos 10 minutos a que se caliente.`,
  airfryer: `Precalienta la air fryer a ${a} °C durante 3 minutos.`,
});
const PLANCHA_POLLO = "Está hecho cuando, al cortar el trozo más grueso, la carne es blanca y no queda nada rosado.";

export const RECIPE_DATA = [
  // ==================== Desayunos ====================
  {
    id: "tostada-aguacate-huevo", name: "Tostada de aguacate y huevo", icon: "toast",
    meals: ["desayuno", "cena"], min: 10, need: ["fuego"],
    ing: ["pan-integral 80*", "aguacate 70*", "huevo 110*", "aceite-de-oliva 4*", "k-sal = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      { tostadora: TOSTAR.tostadora, fuego: TOSTAR.fuego },
      "Abre el aguacate por la mitad, quita el hueso y saca la pulpa con una cuchara. Machácala en un plato con un tenedor, con una pizca de sal y pimienta, y úntala en las tostadas.",
      "Calienta el aceite en una sartén antiadherente a fuego medio, un minuto. Casca los huevos dentro, con cuidado de no romper la yema.",
      "Tapa la sartén y espera unos 3 minutos. Están listos cuando la clara está blanca del todo y la yema todavía brilla. Si prefieres la yema cuajada, déjalos 2 minutos más.",
      "Pasa los huevos a las tostadas con una espátula y añade una pizca de sal.",
    ],
  },
  {
    id: "porridge-platano", name: "Porridge de avena y plátano", icon: "bowl",
    meals: ["desayuno"], min: 8, need: ["fuego|microondas"],
    ing: ["copos-de-avena 50", "leche-semidesnatada 250*", "platano 120*", "nueces 15*", "k-canela = 1 pizca"],
    steps: [
      {
        fuego: "Pon la avena, la leche y la canela en un cazo, a fuego medio. Remueve con una cuchara sin parar unos 5 minutos. Está listo cuando espesa y queda como una crema.",
        microondas: "Mezcla la avena, la leche y la canela en un bol grande apto para microondas, lleno como mucho hasta la mitad para que no rebose. Caliéntalo sin tapar 2 minutos a 800 W, remueve y caliéntalo 1 minuto más.",
      },
      "Déjalo reposar 1 minuto: al enfriarse un poco termina de espesar. Si queda demasiado espeso, añade un chorrito de leche y remueve.",
      "Pela el plátano, córtalo en rodajas y ponlo por encima. Trocea las nueces con las manos y añádelas.",
    ],
    more: "En el microondas, prepara cada bol por separado.",
  },
  {
    id: "avena-nocturna", name: "Avena nocturna con fresas", icon: "bowl",
    meals: ["desayuno"], min: 5, need: [], rest: "Déjala en la nevera toda la noche",
    ing: ["copos-de-avena 50", "yogur-natural 125*", "leche-semidesnatada 120", "semillas-de-chia 12*", "fresas 100"],
    steps: [
      "La noche anterior, pon en un tarro o un bol la avena, el yogur, la leche y la chía. Remueve bien, hasta el fondo, para que la chía no haga grumos.",
      "Tápalo con su tapa, con papel film o con un plato, y déjalo en la nevera toda la noche (mínimo 4 horas). No hay que cocinar nada: la avena se ablanda sola.",
      "Por la mañana, remueve. Si está muy espesa, añade un chorrito de leche.",
      "Lava las fresas, quítales las hojas, trocéalas y ponlas por encima. Se come fría.",
    ],
  },
  {
    id: "tortitas-avena", name: "Tortitas de avena y plátano", icon: "pancake",
    meals: ["desayuno", "snack"], min: 15, need: ["fuego", "batidora|robot"],
    ing: ["copos-de-avena 50", "huevo 110*", "platano 120*", "aceite-de-oliva 4*", "k-canela = 1 pizca"],
    steps: [
      "Pela el plátano y ponlo en el vaso de la batidora o del robot con los huevos, la avena y la canela. Tritura alrededor de 1 minuto, hasta que quede una masa lisa, sin copos enteros.",
      "Deja reposar la masa 2 minutos para que espese.",
      "Echa el aceite en una sartén antiadherente y repártelo con papel de cocina, para que quede una capa muy fina. Caliéntala a fuego medio-bajo 1 minuto.",
      "Echa la masa en montones de unas 2 cucharadas, separados entre sí. Déjalos quietos unos 2 minutos, hasta que salgan burbujitas en la superficie y los bordes se vean secos.",
      "Dales la vuelta con una espátula y cocínalos 1 minuto más, hasta que estén dorados. Repite con el resto de la masa.",
    ],
  },
  {
    id: "skyr-fresas-granola", name: "Skyr con fresas y granola", icon: "bowl",
    meals: ["desayuno", "snack"], min: 3, need: [],
    ing: ["skyr 150*", "fresas 150", "granola 30", "miel 7*"],
    steps: [
      "Lava las fresas, quítales las hojas y córtalas en cuartos.",
      "Pon el skyr en un bol y coloca las fresas encima.",
      "Añade la granola justo antes de comer, para que siga crujiente, y termina con la miel.",
    ],
  },
  {
    id: "tostada-tomate-jamon", name: "Tostada con tomate y jamón", icon: "toast",
    meals: ["desayuno"], min: 5, need: ["tostadora|fuego|horno"],
    ing: ["pan-integral 80*", "tomate 120*", "jamon-serrano 45*", "aceite-de-oliva 10*"],
    steps: [
      TOSTAR,
      "Lava el tomate, córtalo por la mitad y rállalo con un rallador sobre un plato, por la parte de la pulpa, hasta quedarte con la piel en la mano. Tira la piel.",
      "Reparte el tomate sobre las tostadas y echa el aceite por encima.",
      "Coloca el jamón. No hace falta añadir sal, porque el jamón ya lleva.",
    ],
  },
  {
    id: "revuelto-espinacas", name: "Revuelto de espinacas y queso fresco", icon: "egg",
    meals: ["desayuno", "cena"], min: 10, need: ["fuego"],
    ing: ["huevo 110*", "espinacas 100", "queso-fresco-tipo-burgos 60*", "pan-integral 40*", "aceite-de-oliva 5*", "k-sal = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava las espinacas y escúrrelas. Corta el queso en dados pequeños. Bate los huevos en un bol con un tenedor, con una pizca de sal y pimienta.",
      { tostadora: TOSTAR.tostadora, fuego: "Tuesta el pan en una sartén antiadherente sin aceite, a fuego medio, 2 minutos por cada lado. Sácalo y usa la misma sartén para lo demás." },
      "Calienta el aceite en la sartén a fuego medio. Echa las espinacas y remuévelas unos 2 minutos. Al principio ocupan mucho, pero enseguida se quedan en nada. Si sueltan agua, espera a que se evapore.",
      "Baja el fuego al mínimo y echa el huevo. Remueve despacio con una espátula, arrastrando desde los bordes hacia el centro, 1 o 2 minutos.",
      "Cuando el huevo esté cuajado pero aún jugoso, añade el queso, remueve una vez y retira la sartén del fuego. Sírvelo con el pan.",
    ],
  },
  {
    id: "tostada-requeson-fresas", name: "Tostada de requesón, fresas y miel", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: ["tostadora|fuego|horno"],
    ing: ["pan-de-centeno 60*", "requeson 100", "fresas 80", "miel 7*", "nueces 10"],
    steps: [
      TOSTAR,
      "Lava las fresas, quítales las hojas y córtalas en láminas.",
      "Unta el requesón en las tostadas y coloca las fresas encima.",
      "Trocea las nueces con las manos, repártelas y termina con la miel.",
    ],
  },
  {
    id: "batido-platano-cacahuete", name: "Batido de plátano, avena y cacahuete", icon: "glass",
    meals: ["desayuno", "snack"], min: 5, need: ["batidora|robot"],
    ing: ["platano 120*", "leche-semidesnatada 250*", "copos-de-avena 30", "crema-de-cacahuete 16*"],
    steps: [
      "Pela el plátano, trocéalo y ponlo en el vaso de la batidora o del robot. Añade la leche fría, la avena y la crema de cacahuete.",
      "Tritura alrededor de 1 minuto, hasta que no se noten trozos de avena. Si lo quieres más ligero, añade un chorrito de agua y tritura otra vez.",
      "Tómalo al momento, porque la avena lo va espesando.",
    ],
  },

  // ==================== Comidas ====================
  {
    id: "pollo-curry-arroz", name: "Pollo al curry con arroz", icon: "pan",
    meals: ["comida", "cena"], min: 25, need: ["fuego"],
    ing: ["pechuga-de-pollo 150", "arroz-blanco-crudo 70", "cebolla 55*", "ajo 5*", "tomate-triturado 50", "yogur-natural 62.5*", "aceite-de-oliva 5*", "k-curry = 1 cucharadita", "k-sal = al gusto"],
    steps: [
      ARROZ,
      "Mientras se hace el arroz, pela la cebolla y el ajo y pícalos en trozos muy pequeños. Corta el pollo en dados de unos 2 cm y échale una pizca de sal. Lava bien la tabla y el cuchillo después de tocar el pollo crudo.",
      "Calienta el aceite en una sartén a fuego medio. Echa la cebolla y el ajo y remueve de vez en cuando unos 5 minutos, hasta que la cebolla esté blanda y transparente.",
      "Sube un poco el fuego y añade el pollo. Cocínalo unos 5 minutos, dándole la vuelta, hasta que esté dorado por todos los lados.",
      `Baja a fuego medio, echa el curry y el tomate, remueve y cocina 5 minutos más. ${PLANCHA_POLLO}`,
      "Apaga el fuego y espera 1 minuto. Añade el yogur y mézclalo: si lo echas con la sartén muy caliente, se corta y hace grumos. Sírvelo con el arroz.",
    ],
  },
  {
    id: "lentejas-rapidas", name: "Lentejas rápidas con verduras", icon: "pot",
    meals: ["comida"], min: 25, need: ["fuego"],
    ing: ["lentejas-cocidas 200", "cebolla 55*", "zanahoria 70*", "pimiento-verde 37.5*", "tomate-triturado 50", "aceite-de-oliva 8*", "k-pimenton-dulce = ½ cucharadita", "k-laurel = 1 hoja", "k-caldo-de-verduras = ½ vaso", "k-sal = al gusto"],
    steps: [
      "Pela la cebolla y la zanahoria, y quita el tallo y las semillas al pimiento. Córtalo todo en dados muy pequeños, de medio centímetro: así se hacen rápido.",
      "Calienta el aceite en una olla a fuego medio. Echa las verduras con una pizca de sal y cocínalas unos 10 minutos, removiendo a menudo, hasta que la zanahoria esté tierna al pincharla.",
      "Pon las lentejas de bote en un colador, enjuágalas bajo el grifo y deja que escurran.",
      "Echa el pimentón en la olla, remueve 10 segundos y añade enseguida el tomate, porque el pimentón se quema muy rápido y amarga. Cocina 2 minutos.",
      "Añade las lentejas, el laurel y el caldo. Cuando empiece a hervir, baja el fuego y déjalo 10 minutos sin tapar, removiendo con cuidado para no romperlas.",
      "Quita la hoja de laurel, que no se come. Prueba y añade sal si hace falta.",
    ],
  },
  {
    id: "pasta-atun-tomate", name: "Pasta con atún y tomate", icon: "pasta",
    meals: ["comida"], min: 20, need: ["fuego"],
    ing: ["pasta-cruda 80", "atun-en-lata-al-natural-escurrido 52*", "tomate-triturado 125", "cebolla 55*", "ajo 2.5*", "aceite-de-oliva 5*", "k-oregano = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      PASTA,
      "Mientras tanto, pela la cebolla y el ajo y pícalos muy finos. Calienta el aceite en una sartén a fuego medio y cocínalos 4 minutos, removiendo, hasta que la cebolla esté blanda.",
      "Añade el tomate, el orégano y una pizca de sal. Cocina a fuego medio unos 8 minutos, removiendo de vez en cuando, hasta que la salsa espese y ya no se vea aguada.",
      "Abre la lata de atún, escurre todo el líquido y desmenúzalo sobre la salsa. Remueve 1 minuto.",
      "Echa la pasta escurrida en la sartén, mezcla bien y sirve.",
    ],
  },
  {
    id: "ensalada-garbanzos", name: "Ensalada de garbanzos y atún", icon: "salad",
    meals: ["comida", "cena"], min: 10, need: [],
    ing: ["garbanzos-cocidos 200", "atun-en-lata-al-natural-escurrido 52*", "tomate 120*", "pepino 50*", "cebolla 27.5*", "aceite-de-oliva 10*", "vinagre 7.5*", "k-sal = al gusto"],
    steps: [
      "Pon los garbanzos de bote en un colador, enjuágalos bajo el grifo hasta que no salga espuma y deja que escurran.",
      "Lava el tomate y el pepino, y pela la cebolla. Corta el tomate y el pepino en dados de 1 cm y la cebolla en trozos muy pequeños.",
      "Abre la lata de atún y escurre todo el líquido.",
      "Ponlo todo en un bol grande. Añade el aceite, el vinagre y una pizca de sal, y mezcla bien. Si puedes, déjala 5 minutos en la nevera: queda más sabrosa.",
    ],
  },
  {
    id: "bowl-salmon", name: "Bowl de salmón, arroz y aguacate", icon: "bowl",
    meals: ["comida", "cena"], min: 25, need: ["fuego"],
    ing: ["salmon 125*", "arroz-blanco-crudo 60", "aguacate 70*", "pepino 50*", "zanahoria 35*", "salsa-de-soja 15*", "aceite-de-oliva 2*"],
    steps: [
      ARROZ,
      "Mientras tanto, lava el pepino y córtalo en rodajas finas. Pela la zanahoria y rállala. Saca la pulpa del aguacate con una cuchara y córtala en láminas.",
      "Seca el salmón con papel de cocina para que no salpique. Calienta el aceite en una sartén antiadherente a fuego medio-alto y pon el salmón con la piel hacia abajo.",
      "Déjalo 4 minutos sin moverlo. Dale la vuelta con una espátula y cocínalo 2 o 3 minutos más. Está hecho cuando se separa en láminas al apretarlo con un tenedor y el centro ya no está transparente.",
      "Pon el arroz en un bol. Coloca encima el salmón, sin la piel si no te gusta, el aguacate, el pepino y la zanahoria. Echa la salsa de soja por encima. No necesita sal.",
    ],
  },
  {
    id: "espaguetis-bolonesa", name: "Espaguetis a la boloñesa ligera", icon: "pasta",
    meals: ["comida"], min: 30, need: ["fuego"],
    ing: ["pasta-cruda 75", "carne-picada-de-ternera 100", "tomate-triturado 150", "cebolla 55*", "zanahoria 35*", "ajo 2.5*", "aceite-de-oliva 2*", "queso-parmesano 6*", "k-oregano = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Pela la cebolla, la zanahoria y el ajo. Pícalos muy finos, o ralla la zanahoria con un rallador, que es más rápido.",
      "Calienta el aceite en una sartén a fuego medio y cocina las verduras unos 6 minutos, removiendo, hasta que estén blandas.",
      "Sube un poco el fuego y añade la carne. Ve aplastándola y separándola con una cuchara de madera unos 5 minutos, hasta que esté suelta y no quede nada rosado.",
      "Añade el tomate, el orégano y una pizca de sal. Baja a fuego suave y déjalo unos 12 minutos sin tapar, removiendo de vez en cuando, hasta que la salsa espese.",
      `Mientras se hace la salsa, prepara la pasta. ${PASTA}`,
      "Mezcla la pasta con la salsa en la sartén, sírvela y pon el queso por encima.",
    ],
  },
  {
    id: "wok-pollo-verduras", name: "Salteado de pollo y verduras", icon: "pan",
    meals: ["comida", "cena"], min: 25, need: ["fuego"],
    ing: ["pechuga-de-pollo 150", "arroz-blanco-crudo 60", "brocoli 100", "pimiento-rojo 75*", "zanahoria 35*", "salsa-de-soja 15*", "miel 3.5*", "aceite-de-oliva 5*", "k-jengibre = 1 pizca"],
    steps: [
      ARROZ,
      "Mientras tanto, lava el brócoli y sepáralo en ramitos del tamaño de un bocado. Quita el tallo y las semillas al pimiento y córtalo en tiras. Pela la zanahoria y córtala en rodajas muy finas. Corta el pollo en tiras de 1 cm, en una tabla aparte o al final.",
      `Calienta la mitad del aceite en una sartén grande o un wok a fuego fuerte. Echa el pollo y cocínalo unos 5 minutos, removiendo. ${PLANCHA_POLLO} Pásalo a un plato limpio.`,
      "En la misma sartén, echa el resto del aceite, el brócoli, la zanahoria, el pimiento y 2 cucharadas de agua. Cocina a fuego fuerte unos 6 minutos, removiendo a menudo. La verdura debe quedar hecha pero un poco crujiente.",
      "Vuelve a echar el pollo. Añade la salsa de soja, la miel y el jengibre, y remueve 1 minuto, hasta que todo brille. No necesita sal: la soja ya lleva. Sírvelo con el arroz.",
    ],
    more: "Haz el pollo en dos tandas: si llenas mucho la sartén, se cuece en lugar de dorarse.",
  },
  {
    id: "quinoa-feta", name: "Quinoa con calabacín y feta", icon: "bowl",
    meals: ["comida", "cena"], min: 25, need: ["fuego"],
    ing: ["quinoa-cruda 70", "calabacin 125*", "tomate-cherry 75*", "queso-feta 40*", "limon 25*", "aceite-de-oliva 8*", "k-oregano = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Pon la quinoa en un colador fino y lávala bajo el grifo medio minuto, frotándola con la mano: así no amarga.",
      "Ponla en un cazo con el doble de agua que de quinoa (mídelo con el mismo vaso) y una pizca de sal. Cuando hierva, baja el fuego, tápala y déjala 15 minutos. Está lista cuando ha absorbido el agua y al grano se le ve un hilito blanco. Déjala reposar 5 minutos tapada.",
      "Mientras tanto, lava el calabacín y córtalo en dados de 1 cm, sin pelarlo. Calienta la mitad del aceite en una sartén a fuego medio-alto y cocínalo unos 6 minutos, hasta que esté dorado y tierno.",
      "Lava los tomates y pártelos por la mitad. Desmenuza el feta con los dedos.",
      "Mezcla en un bol la quinoa, el calabacín, los tomates y el feta. Añade el resto del aceite, el zumo del limón y el orégano. Pruébala antes de echar sal, porque el feta ya es salado.",
    ],
  },
  {
    id: "cuscus-pollo", name: "Cuscús con pollo y verduras", icon: "bowl",
    meals: ["comida"], min: 20, need: ["fuego"],
    ing: ["cuscus-crudo 65", "pechuga-de-pollo 125", "calabacin 62.5*", "pimiento-rojo 37.5*", "pasas 15*", "aceite-de-oliva 8*", "k-comino = ½ cucharadita", "k-caldo-de-pollo = ½ vaso", "k-sal = al gusto"],
    steps: [
      "Lava el calabacín y el pimiento, y quita el tallo y las semillas al pimiento. Córtalos en dados de 1 cm. Corta el pollo en dados de 2 cm y échale una pizca de sal y el comino.",
      "Calienta el aceite en una sartén a fuego medio-alto y cocina las verduras 5 minutos, removiendo.",
      `Añade el pollo y cocínalo unos 7 minutos, dándole la vuelta. ${PLANCHA_POLLO}`,
      "Pon el cuscús y las pasas en un bol. Calienta el caldo en un cazo hasta que hierva y échalo encima: tiene que quedar justo cubierto; si falta, añade un poco de agua hirviendo. Tapa el bol con un plato y espera 5 minutos sin tocarlo. No hay que cocerlo.",
      "Destapa y remueve el cuscús con un tenedor para separar los granos. Mézclalo con el pollo y las verduras.",
    ],
  },
  {
    id: "arroz-tres-delicias", name: "Arroz tres delicias casero", icon: "pan",
    meals: ["comida", "cena"], min: 30, need: ["fuego"],
    ing: ["arroz-blanco-crudo 70", "huevo 55*", "guisantes 50", "zanahoria 35*", "jamon-cocido-york 40*", "aceite-de-oliva 5*", "salsa-de-soja 7.5*"],
    steps: [
      `${ARROZ} Pásalo un momento por agua fría para que quede suelto y deja que escurra bien.`,
      "Mientras tanto, pela la zanahoria y córtala en daditos muy pequeños. Corta el jamón en cuadraditos. Bate el huevo en un vaso con un tenedor.",
      "Calienta unas gotas del aceite en una sartén antiadherente a fuego medio. Echa el huevo, mueve la sartén para que cubra el fondo y espera 1 minuto. Cuando esté cuajado, dale la vuelta, déjalo unos segundos, sácalo y córtalo en tiras.",
      "En la misma sartén, echa el resto del aceite, la zanahoria y los guisantes. Si son congelados, no hace falta descongelarlos. Cocina 6 minutos, removiendo, hasta que la zanahoria esté tierna.",
      "Sube el fuego, añade el arroz, el jamón y el huevo, y echa la salsa de soja. Remueve 2 minutos y sirve.",
    ],
  },
  {
    id: "ternera-pimientos", name: "Ternera salteada con pimientos y patata", icon: "pan",
    meals: ["comida", "cena"], min: 25, need: ["fuego", "microondas"],
    ing: ["ternera-magra-filete 150*", "patata 170*", "pimiento-rojo 75*", "pimiento-verde 37.5*", "cebolla 55*", "aceite-de-oliva 8*", "k-sal = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava bien la patata, frotándola, porque se cocina entera y con piel. Sécala y pínchala con un tenedor 6 u 8 veces por todos los lados: así sale el vapor y no revienta.",
      "Ponla sobre un plato apto para microondas, sin tapar y sin papel film. Caliéntala 4 minutos a 800 W, dale la vuelta con cuidado y caliéntala 3 minutos más. Está hecha cuando un cuchillo entra hasta el centro sin esfuerzo. Si aún está dura, añade minutos de uno en uno. Déjala reposar 2 minutos: quema mucho.",
      "Mientras tanto, quita el tallo y las semillas a los pimientos, pela la cebolla y córtalo todo en tiras finas. Calienta la mitad del aceite en una sartén a fuego medio-alto y cocina las verduras con una pizca de sal unos 10 minutos, removiendo, hasta que estén blandas y algo doradas. Pásalas a un plato.",
      "Corta la ternera en tiras de 1 cm y sécala con papel de cocina. Pon la sartén a fuego fuerte con el resto del aceite. Cuando esté muy caliente, echa la carne y cocínala 2 o 3 minutos, removiendo, hasta que esté dorada por fuera. Si la dejas más, se pone dura.",
      "Apaga el fuego, añade las verduras, sal y pimienta, y mezcla. Corta la patata en rodajas gruesas, con piel o sin ella, y sírvela al lado.",
    ],
    more: "Las patatas tardan más juntas: con 2, unos 10 minutos en total; con 3 o 4, entre 12 y 15. Dales la vuelta a la mitad y haz la carne en tandas.",
  },
  {
    id: "alubias-espinacas-huevo", name: "Alubias con espinacas y huevo", icon: "pot",
    meals: ["comida", "cena"], min: 20, need: ["fuego"],
    ing: ["alubias-blancas-cocidas 200", "espinacas 100", "tomate-triturado 75", "huevo 55*", "ajo 5*", "aceite-de-oliva 8*", "k-pimenton-dulce = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Pon las alubias de bote en un colador, enjuágalas bajo el grifo y deja que escurran. Lava las espinacas. Pela el ajo y córtalo en láminas finas.",
      "Calienta el aceite en una sartén a fuego medio y echa el ajo. En cuanto empiece a dorarse, más o menos 1 minuto, añade las espinacas y remuévelas 2 minutos, hasta que se queden en nada.",
      "Echa el pimentón, remueve 10 segundos y añade enseguida el tomate, para que el pimentón no se queme. Cocina 4 minutos.",
      "Añade las alubias y una pizca de sal, mezcla con cuidado y calienta 3 minutos.",
      "Haz un hueco en el centro con una cuchara y casca el huevo dentro. Tapa la sartén, baja a fuego suave y espera unos 4 minutos, hasta que la clara esté blanca del todo. Sírvelo directamente.",
    ],
    more: "Haz un hueco para cada huevo, separados entre sí.",
  },
  {
    id: "ensalada-pasta", name: "Ensalada de pasta mediterránea", icon: "salad",
    meals: ["comida"], min: 20, need: ["fuego"],
    ing: ["pasta-integral-cruda 70", "mozzarella 62.5*", "tomate-cherry 75*", "rucula 30*", "aceitunas 20*", "aceite-de-oliva 5*", "vinagre 7.5*", "k-albahaca = al gusto", "k-sal = al gusto"],
    steps: [
      `${PASTA} Pásala por agua fría hasta que se enfríe y deja que escurra bien.`,
      "Lava los tomates y pártelos por la mitad. Escurre la mozzarella y córtala en dados. Lava la rúcula y sécala con papel de cocina. Si las aceitunas tienen hueso, quítaselo.",
      "Mezcla en un vaso el aceite, el vinagre, la albahaca y una pizca de sal, y remueve con un tenedor.",
      "Pon todo en un bol grande menos la rúcula, echa el aliño y mezcla. Añade la rúcula al final, justo antes de comer, para que no se ablande.",
    ],
  },
  {
    id: "noquis-pesto-pollo", name: "Ñoquis con pesto y pollo", icon: "pasta",
    meals: ["comida", "cena"], min: 20, need: ["fuego"],
    ing: ["noquis 200", "pechuga-de-pollo 100", "pesto 22.5*", "tomate-cherry 75*", "aceite-de-oliva 2*", "k-sal = al gusto"],
    steps: [
      "Pon a hervir agua con una pizca de sal en una olla. Mientras, corta el pollo en dados de 2 cm y échale una pizca de sal. Lava los tomates y pártelos por la mitad.",
      `Calienta el aceite en una sartén a fuego medio-alto y cocina el pollo unos 6 minutos, dándole la vuelta. ${PLANCHA_POLLO}`,
      "Añade los tomates a la sartén y cocina 2 minutos, hasta que empiecen a ablandarse. Apaga el fuego.",
      "Cuando el agua hierva, echa los ñoquis. En 2 o 3 minutos subirán solos a la superficie: eso significa que están hechos. Sácalos con una espumadera o escúrrelos en un colador.",
      "Echa los ñoquis en la sartén, con el fuego apagado, y mezcla con el pesto. El pesto no se cocina, solo se calienta con lo demás.",
    ],
  },

  // ==================== Cenas ====================
  {
    id: "merluza-horno-patata", name: "Merluza al horno con patata", icon: "fish",
    meals: ["comida", "cena"], min: 50, need: ["horno"],
    ing: ["merluza 150*", "patata 170*", "cebolla 55*", "tomate 60*", "limon 25*", "aceite-de-oliva 10*", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(200, 200),
      "Pela la patata y la cebolla, y lava el tomate. Corta la patata en rodajas muy finas, de unos 3 mm (el grosor de una moneda de 2 euros o algo más): si son gruesas, quedarán duras. Corta la cebolla y el tomate en rodajas finas.",
      "Forra una bandeja o una fuente de horno con papel de horno. Extiende la patata, la cebolla y el tomate casi sin amontonar. Añade la mitad del aceite y una pizca de sal, y mezcla con las manos.",
      "Métela en el horno a media altura, sin tapar, unos 25 minutos. Sigue cuando la patata se pueda pinchar fácilmente con un tenedor; si no, dale 5 minutos más.",
      "Seca la merluza con papel de cocina y ponla sobre las patatas, con la piel hacia abajo. Echa el resto del aceite, el zumo del limón y una pizca de sal.",
      "Hornea entre 10 y 12 minutos más, sin tapar. Está hecha cuando la carne es blanca y se separa en láminas al tocarla con un tenedor. Echa el perejil por encima.",
    ],
    more: "Usa una bandeja grande, para que la patata quede en una sola capa.",
  },
  {
    id: "salmon-brocoli", name: "Salmón con brócoli al horno", icon: "fish",
    meals: ["cena"], min: 30, need: ["horno|airfryer"],
    ing: ["salmon 125*", "brocoli 150", "limon 25*", "aceite-de-oliva 5*", "k-ajo-en-polvo = 1 pizca", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(200, 190),
      "Lava el brócoli, sepáralo en ramitos pequeños, del tamaño de un bocado, y sécalo bien. Mézclalo en un bol con el aceite, el ajo en polvo y una pizca de sal.",
      "Seca el salmón con papel de cocina y échale una pizca de sal.",
      {
        horno: "Pon papel de horno en la bandeja y coloca el salmón con la piel hacia abajo y el brócoli alrededor, sin amontonar. Hornea a media altura, sin tapar, entre 12 y 15 minutos.",
        airfryer: "Coloca en la cesta el salmón con la piel hacia abajo y el brócoli alrededor, sin amontonar. Cocina a 190 °C entre 9 y 11 minutos. A la mitad, remueve el brócoli, pero no muevas el salmón.",
      },
      "El salmón está hecho cuando se separa en láminas al apretarlo con un tenedor, y el brócoli, cuando se pincha bien y tiene las puntas tostadas. Exprime el limón por encima y sirve.",
    ],
    more: "En la air fryer, hazlo por tandas si no cabe en una sola capa.",
  },
  {
    id: "tortilla-calabacin", name: "Tortilla de calabacín", icon: "egg",
    meals: ["cena"], min: 25, need: ["fuego"],
    ing: ["huevo 110*", "calabacin 125*", "cebolla 55*", "pan-integral 40*", "aceite-de-oliva 8*", "k-sal = al gusto"],
    steps: [
      "Lava el calabacín, sin pelarlo, y pela la cebolla. Corta el calabacín en rodajas de unos 3 mm y la cebolla en tiras finas.",
      "Calienta casi todo el aceite en una sartén antiadherente pequeña (de unos 18 o 20 cm) a fuego medio. Echa la cebolla y el calabacín con una pizca de sal y cocínalos unos 10 minutos, removiendo, hasta que estén blandos. Si sueltan agua, espera a que se evapore.",
      "Bate los huevos en un bol con una pizca de sal. Añade la verdura, mezcla y déjalo reposar 1 minuto.",
      "Echa el resto del aceite en la sartén, a fuego medio-bajo, y vierte la mezcla. Espera unos 3 minutos, hasta que los bordes estén cuajados y se despeguen al mover la sartén.",
      "Pon un plato más grande que la sartén encima, sujétalo con la mano y dale la vuelta de golpe, sobre el fregadero. Desliza la tortilla otra vez a la sartén y cocínala 2 minutos más. Sírvela con el pan.",
    ],
    more: "Usa una sartén más grande y deja la tortilla un par de minutos más por cada lado.",
  },
  {
    id: "crema-calabacin", name: "Crema de calabacín", icon: "pot",
    meals: ["cena"], min: 30, need: ["fuego", "batidora|robot"],
    ing: ["calabacin 250*", "patata 85*", "puerro 45*", "queso-crema-tipo-philadelphia 20*", "aceite-de-oliva 5*", "k-caldo-de-verduras = 1 vaso", "k-sal = al gusto"],
    steps: [
      "Usa la parte blanca del puerro: quita la raíz y la primera capa, lávalo bien por dentro, que suele tener tierra, y córtalo en rodajas. Lava el calabacín, sin pelarlo, y córtalo en rodajas. Pela la patata y córtala en dados de 1 cm.",
      "Calienta el aceite en una olla a fuego medio y cocina el puerro 4 minutos, removiendo, hasta que esté blando pero sin dorarse.",
      "Añade el calabacín, la patata y el caldo. El líquido debe llegar casi a cubrir la verdura; si falta, añade un poco de agua. Cuando hierva, baja el fuego, tapa la olla y déjalo 15 minutos.",
      "Pincha un trozo de patata: si se deshace, está listo. Si no, dale 5 minutos más.",
      "Retira la olla del fuego y espera 5 minutos para no quemarte. Añade el queso y tritura alrededor de 1 minuto, hasta que quede fina. Si está muy espesa, añade un chorrito de agua. Prueba y añade sal si hace falta.",
    ],
  },
  {
    id: "fajitas-pollo", name: "Fajitas de pollo", icon: "wrap",
    meals: ["comida", "cena"], min: 25, need: ["fuego"],
    ing: ["tortilla-de-trigo-wrap 120*", "pechuga-de-pollo 125", "pimiento-rojo 75*", "pimiento-verde 37.5*", "cebolla 55*", "aceite-de-oliva 5*", "k-comino = ½ cucharadita", "k-pimenton-dulce = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Lava los pimientos y quítales el tallo y las semillas. Pela la cebolla. Córtalo todo en tiras finas. Corta el pollo en tiras de 1 cm y mézclalo en un plato con el comino, el pimentón y una pizca de sal.",
      "Calienta la mitad del aceite en una sartén a fuego fuerte y cocina las verduras unos 7 minutos, removiendo a menudo, hasta que estén blandas y algo tostadas por los bordes. Pásalas a un plato limpio.",
      `Echa el resto del aceite y el pollo en la misma sartén, a fuego medio-alto, y cocínalo unos 6 minutos, removiendo. ${PLANCHA_POLLO} Vuelve a echar las verduras y mezcla.`,
      "Calienta las tortillas en otra sartén sin aceite, unos 20 segundos por cada lado: así se doblan sin romperse.",
      "Pon el relleno en el centro de cada tortilla, dobla la parte de abajo hacia arriba para que no se salga y enrolla los lados.",
    ],
  },
  {
    id: "pavo-champinones", name: "Pavo a la plancha con champiñones", icon: "meat",
    meals: ["cena"], min: 20, need: ["fuego"],
    ing: ["pechuga-de-pavo 150", "champinones 150", "ajo 5*", "limon 25*", "pan-integral 40*", "aceite-de-oliva 8*", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Limpia los champiñones con papel de cocina húmedo, sin ponerlos en remojo, porque absorben agua. Córtalos en láminas. Pela el ajo y pícalo muy fino.",
      "Calienta la mitad del aceite en una sartén a fuego fuerte y echa los champiñones. Primero soltarán agua: sigue removiendo unos 6 minutos, hasta que se evapore y se doren.",
      "Añade el ajo, el perejil y una pizca de sal. Remueve 1 minuto y pásalo a un plato.",
      "Seca el pavo con papel de cocina y échale una pizca de sal. Pon la sartén a fuego medio-alto con el resto del aceite y cocina los filetes unos 3 minutos por cada lado, sin moverlos. Están hechos cuando, al cortar por la parte más gruesa, la carne es blanca y no queda nada rosado.",
      "Exprime el limón sobre el pavo y sírvelo con los champiñones y el pan.",
    ],
  },
  {
    id: "gambas-esparragos", name: "Gambas al ajillo con espárragos", icon: "fish",
    meals: ["cena"], min: 15, need: ["fuego"],
    ing: ["gambas-y-langostinos 150", "esparragos-verdes 125", "ajo 10*", "pan-integral 40*", "aceite-de-oliva 10*", "k-guindilla = al gusto", "k-perejil = al gusto", "k-sal = al gusto"],
    steps: [
      "Si las gambas son congeladas, descongélalas en la nevera desde la noche anterior, o 10 minutos en un bol con agua fría. Quítales la cabeza y la cáscara si las tienen, y sécalas bien con papel de cocina.",
      "Lava los espárragos y dobla cada uno por la parte de abajo: se partirá solo por donde está duro. Tira ese trozo y corta el resto en 3 o 4 partes. Pela el ajo y córtalo en láminas.",
      "Calienta la mitad del aceite en una sartén a fuego medio-alto y cocina los espárragos con una pizca de sal unos 6 minutos, removiendo, hasta que se pinchen bien. Pásalos a un plato.",
      "Baja a fuego medio y echa el resto del aceite, el ajo y la guindilla. En cuanto el ajo empiece a dorarse, más o menos 1 minuto, sigue con el paso siguiente: si se pone marrón, amarga.",
      "Sube el fuego y añade las gambas con una pizca de sal. Cocínalas 1 minuto y medio por cada lado, hasta que estén rosadas y opacas. Añade los espárragos y el perejil, mezcla y sirve con el pan.",
    ],
  },
  {
    id: "revuelto-champinones-jamon", name: "Revuelto de champiñones y jamón", icon: "egg",
    meals: ["cena"], min: 15, need: ["fuego"],
    ing: ["huevo 110*", "champinones 100", "jamon-serrano 30*", "ajo 2.5*", "pan-integral 40*", "aceite-de-oliva 5*", "k-pimienta-negra = al gusto"],
    steps: [
      "Limpia los champiñones con papel de cocina húmedo y córtalos en láminas. Pela el ajo y pícalo muy fino. Corta el jamón en tiras. Bate los huevos en un bol con un poco de pimienta, sin sal: el jamón ya lleva.",
      "Calienta el aceite en una sartén antiadherente a fuego medio-alto. Echa los champiñones y el ajo y cocínalos unos 6 minutos, removiendo, hasta que suelten el agua, se evapore y empiecen a dorarse.",
      "Añade el jamón y remueve unos segundos.",
      "Baja el fuego al mínimo y echa el huevo. Remueve despacio con una espátula, arrastrando desde los bordes hacia el centro, 1 o 2 minutos.",
      "Retira la sartén cuando el huevo esté cuajado pero aún jugoso: seguirá haciéndose con el calor. Sírvelo con el pan.",
    ],
  },
  {
    id: "ensalada-pollo-yogur", name: "Ensalada de pollo con salsa de yogur", icon: "salad",
    meals: ["comida", "cena"], min: 20, need: ["fuego"],
    ing: ["pechuga-de-pollo 125", "lechuga 80*", "manzana 90*", "pan-integral 40*", "queso-parmesano 6*", "yogur-natural 62.5*", "limon 25*", "aceite-de-oliva 5*", "k-mostaza = ½ cucharadita", "k-sal = al gusto"],
    steps: [
      "Corta el pan en dados de 1 cm. Ponlos en una sartén sin aceite, a fuego medio, y remuévelos unos 4 minutos, hasta que estén dorados y crujientes. Pásalos a un plato.",
      "Si la pechuga es gruesa, ábrela por la mitad a lo largo para que se haga por igual. Échale una pizca de sal.",
      `Calienta la mitad del aceite en la sartén a fuego medio-alto y cocina el pollo unos 4 minutos por cada lado, sin moverlo. ${PLANCHA_POLLO} Déjalo reposar 2 minutos y córtalo en tiras.`,
      "Mezcla en un vaso el yogur, la mostaza, el zumo del limón, el resto del aceite y una pizca de sal.",
      "Lava la lechuga, sécala bien y trocéala con las manos. Lava la manzana, quítale el corazón y córtala en láminas finas, con piel.",
      "Pon la lechuga en un plato hondo, con la manzana, el pollo y el pan encima. Echa la salsa y el queso justo antes de comer.",
    ],
  },
  {
    id: "hamburguesa-boniato", name: "Hamburguesa casera con boniato", icon: "meat",
    meals: ["comida", "cena"], min: 45, need: ["fuego", "horno|airfryer"],
    ing: ["carne-picada-de-ternera 125", "pan-de-hamburguesa 60*", "boniato 150", "tomate 60*", "lechuga 20", "aceite-de-oliva 5*", "k-pimenton-dulce = 1 pizca", "k-sal = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      PRECALENTAR(200, 190),
      "Pela el boniato y córtalo en bastones de 1 cm de grosor, como patatas fritas, todos parecidos para que se hagan a la vez. Sécalos con papel de cocina y mézclalos en un bol con el aceite, el pimentón y una pizca de sal.",
      {
        horno: "Extiende los bastones en la bandeja, sobre papel de horno, en una sola capa y separados entre sí. Hornea sin tapar unos 25 minutos y dales la vuelta a la mitad. Están listos cuando se doran por los bordes y se pinchan bien.",
        airfryer: "Pon los bastones en la cesta, sin amontonarlos demasiado. Cocina a 190 °C unos 15 minutos y agita la cesta a la mitad. Están listos cuando se doran por los bordes y se pinchan bien.",
      },
      "Mientras tanto, mezcla la carne con sal y pimienta sin amasarla mucho. Forma una hamburguesa algo más ancha que el pan, de 1,5 cm de grosor, y húndele un poco el centro con el dedo para que no se abombe.",
      "Calienta una sartén antiadherente sin aceite a fuego medio-alto. Cocina la hamburguesa unos 4 minutos por cada lado, sin aplastarla. Al ser carne picada tiene que quedar bien hecha: córtala por el centro y comprueba que no está rosada.",
      "Abre el pan y tuéstalo 1 minuto en la sartén, con la miga hacia abajo. Monta la hamburguesa con la lechuga y el tomate en rodajas, y sírvela con el boniato.",
    ],
    more: "El boniato tiene que quedar en una sola capa: usa una bandeja más grande o hazlo por tandas.",
  },
  {
    id: "pizza-wrap", name: "Pizza rápida de tortilla", icon: "wrap",
    meals: ["cena"], min: 20, need: ["horno|airfryer"],
    ing: ["tortilla-de-trigo-wrap 60*", "tomate-frito 30*", "mozzarella 60", "jamon-cocido-york 40*", "champinones 50", "k-oregano = al gusto"],
    steps: [
      PRECALENTAR(200, 180),
      "Limpia los champiñones con papel de cocina húmedo y córtalos en láminas muy finas, para que se hagan a la vez que lo demás. Trocea el jamón. Escurre la mozzarella, sécala con papel de cocina y desmenúzala.",
      "Extiende el tomate sobre la tortilla con una cuchara, en una capa fina y dejando 1 cm libre en el borde. Reparte el jamón y los champiñones, y pon la mozzarella encima de todo: así sujeta el resto.",
      {
        horno: "Ponla sobre papel de horno en la bandeja y hornea a media altura unos 8 minutos, hasta que el queso se funda y el borde esté dorado y crujiente.",
        airfryer: "Ponla en la cesta, plana. Cocina a 180 °C unos 5 minutos, hasta que el queso se funda y el borde esté crujiente. Vigílala, porque el borde se tuesta rápido.",
      },
      "Espolvorea el orégano, espera 1 minuto y córtala con tijeras o con un cuchillo.",
    ],
    more: "En la air fryer solo cabe una cada vez.",
  },
  {
    id: "tofu-verduras", name: "Tofu salteado con verduras y arroz", icon: "pan",
    meals: ["comida", "cena"], min: 30, need: ["fuego"],
    ing: ["tofu 150", "arroz-blanco-crudo 60", "brocoli 100", "pimiento-rojo 75*", "salsa-de-soja 15*", "aceite-de-oliva 5*", "k-jengibre = 1 pizca", "k-ajo-en-polvo = 1 pizca"],
    steps: [
      "Saca el tofu del envase y tira el agua. Envuélvelo en papel de cocina, pon un plato con algo de peso encima y déjalo 5 minutos: cuanto más seco, más crujiente. Córtalo en dados de 2 cm.",
      ARROZ,
      "Mientras tanto, lava las verduras. Separa el brócoli en ramitos del tamaño de un bocado, y quita el tallo y las semillas al pimiento y córtalo en tiras.",
      "Calienta la mitad del aceite en una sartén antiadherente a fuego medio-alto. Echa el tofu en una sola capa y no lo muevas durante 2 minutos. Ve dándole la vuelta, unos 7 minutos en total, hasta que esté dorado por casi todos los lados. Pásalo a un plato.",
      "Echa el resto del aceite, las verduras y 2 cucharadas de agua. Cocina a fuego fuerte unos 6 minutos, removiendo a menudo. Deben quedar hechas, pero un poco crujientes.",
      "Vuelve a echar el tofu con la salsa de soja, el jengibre y el ajo en polvo. Remueve 1 minuto y sírvelo con el arroz. No necesita sal: la soja ya lleva.",
    ],
  },
  {
    id: "calabacines-atun", name: "Calabacín relleno de atún", icon: "pot",
    meals: ["cena"], min: 45, need: ["fuego", "horno|airfryer"],
    ing: ["calabacin 250*", "atun-en-lata-al-natural-escurrido 104*", "tomate-frito 30*", "cebolla 55*", "queso-rallado 20*", "aceite-de-oliva 5*", "k-sal = al gusto"],
    steps: [
      PRECALENTAR(200, 180),
      "Lava el calabacín, corta las puntas y pártelo por la mitad a lo largo, sin pelarlo. Vacía el centro con una cucharilla, dejando 1 cm de carne pegada a la piel para que no se rompa. Guarda lo que saques.",
      {
        horno: "Pon las dos mitades en la bandeja, sobre papel de horno, con el hueco hacia arriba y una pizca de sal. Hornea sin tapar unos 15 minutos, hasta que la carne empiece a ablandarse.",
        airfryer: "Pon las dos mitades en la cesta con el hueco hacia arriba y una pizca de sal. Si no caben, córtalas en dos. Cocina a 180 °C unos 10 minutos, hasta que la carne empiece a ablandarse.",
      },
      "Mientras tanto, pela la cebolla y pícala fina junto con la pulpa del calabacín. Calienta el aceite en una sartén a fuego medio y cocínalas unos 8 minutos, removiendo, hasta que estén blandas y sin agua.",
      "Escurre bien el atún, añádelo a la sartén con el tomate frito y remueve 1 minuto. Prueba antes de echar sal.",
      {
        horno: "Rellena las mitades con una cuchara, cubre con el queso y hornea otros 8 minutos, hasta que el queso esté fundido y dorado.",
        airfryer: "Rellena las mitades con una cuchara, cubre con el queso y cocina otros 5 minutos a 180 °C, hasta que el queso esté fundido y dorado.",
      },
    ],
  },
  {
    id: "crema-calabaza", name: "Crema de calabaza y zanahoria", icon: "pot",
    meals: ["cena"], min: 30, need: ["fuego", "batidora|robot"],
    ing: ["calabaza 250", "zanahoria 70*", "cebolla 55*", "aceite-de-oliva 8*", "semillas-de-calabaza 12.5*", "k-caldo-de-verduras = 1 vaso", "k-sal = al gusto"],
    steps: [
      "Quita la piel y las semillas a la calabaza y córtala en dados de 2 cm. También la venden ya pelada y cortada. Pela la zanahoria y córtala en rodajas finas, porque es lo que más tarda. Pela la cebolla y pícala.",
      "Calienta el aceite en una olla a fuego medio y cocina la cebolla 4 minutos, removiendo, hasta que esté blanda.",
      "Añade la calabaza, la zanahoria y el caldo. El líquido debe llegar casi a cubrir la verdura; si falta, añade un poco de agua. Cuando hierva, baja el fuego, tapa la olla y déjalo unos 15 minutos.",
      "Pincha un trozo de zanahoria: si entra el tenedor sin esfuerzo, está lista. Si no, dale 5 minutos más.",
      "Retira la olla del fuego y espera 5 minutos para no quemarte. Tritura alrededor de 1 minuto, hasta que quede fina. Prueba, añade sal si hace falta y pon las semillas por encima.",
    ],
  },

  // ==================== Snacks ====================
  {
    id: "hummus-zanahoria", name: "Hummus rápido con zanahoria", icon: "bowl",
    meals: ["snack"], min: 10, need: ["batidora|robot"],
    ing: ["garbanzos-cocidos 100", "zanahoria 105*", "limon 25*", "aceite-de-oliva 8*", "ajo 2.5*", "k-comino = 1 pizca", "k-sal = al gusto"],
    steps: [
      "Pon los garbanzos de bote en un colador, enjuágalos bajo el grifo y deja que escurran. Pela el ajo.",
      "Pon en el vaso de la batidora o del robot los garbanzos, el zumo del limón, el aceite, el ajo, el comino, una pizca de sal y 2 cucharadas de agua.",
      "Tritura 1 o 2 minutos, hasta que quede una crema. Si está muy espeso o se atasca, añade agua de cucharada en cucharada y vuelve a triturar.",
      "Pela la zanahoria, córtala en bastones y úsala para mojar. Se come cruda.",
    ],
  },
  {
    id: "queso-batido-cacao", name: "Crema de queso batido, cacao y plátano", icon: "bowl",
    meals: ["snack", "desayuno"], min: 3, need: [],
    ing: ["queso-fresco-batido-0 250*", "cacao-puro-en-polvo 10*", "platano 120*", "miel 7*"],
    steps: [
      "Pon en un bol el cacao, la miel y un par de cucharadas del queso batido. Remueve hasta que no queden grumos.",
      "Añade el resto del queso y mezcla hasta que tenga un color uniforme.",
      "Pela el plátano, córtalo en rodajas y ponlo por encima.",
    ],
  },
  {
    id: "bolitas-avena", name: "Bolitas de avena y cacahuete", icon: "cookie",
    meals: ["snack"], min: 10, need: [], rest: "Déjalas 30 minutos en la nevera",
    ing: ["copos-de-avena 25", "crema-de-cacahuete 16*", "miel 10.5*", "cacao-puro-en-polvo 2.5*", "leche-semidesnatada 7.5"],
    steps: [
      "Pon todos los ingredientes en un bol y mézclalos con una cuchara, aplastando, hasta que la masa se quede unida al apretarla. Si se desmigaja, añade unas gotas de leche; si se pega mucho, un poco más de avena.",
      "Mójate un poco las manos, coge porciones del tamaño de una nuez y hazlas rodar entre las palmas. Salen 3 bolitas por ración.",
      "Ponlas en un plato, sin que se toquen, y déjalas 30 minutos en la nevera para que se endurezcan. No se cocinan.",
    ],
    more: "Aguantan hasta 5 días en la nevera, en un recipiente cerrado. Es buena idea hacer varias raciones de una vez.",
  },
  {
    id: "manzana-canela", name: "Manzana caliente con canela y yogur", icon: "fruit",
    meals: ["snack"], min: 8, need: ["microondas"],
    ing: ["manzana 180*", "yogur-natural 125*", "nueces 15*", "k-canela = al gusto"],
    steps: [
      "Lava la manzana, quítale el corazón y córtala en dados de 2 cm. Puedes dejar la piel.",
      "Ponla en un bol apto para microondas con la canela y 1 cucharada de agua, y remueve. Tapa el bol con un plato apto para microondas o con una tapa, dejando una rendija para que salga el vapor. No hace falta papel film.",
      "Caliéntala 3 minutos a 800 W. Está lista cuando se aplasta con un tenedor. Si sigue dura, dale 1 minuto más.",
      "Destápala con cuidado, porque el vapor quema, y espera 2 minutos. Pon el yogur y las nueces troceadas por encima.",
    ],
    more: "Con más manzana, añade unos 2 minutos por ración y remueve a la mitad.",
  },
  {
    id: "bizcocho-taza", name: "Bizcocho de cacao en taza", icon: "cookie",
    meals: ["snack", "desayuno"], min: 8, need: ["microondas"],
    ing: ["huevo 55*", "platano 60*", "copos-de-avena 30", "cacao-puro-en-polvo 10*", "k-levadura-quimica = ½ cucharadita"],
    steps: [
      "Elige una taza grande apta para microondas, de unos 350 ml y sin adornos metálicos. Aplasta el plátano dentro con un tenedor, hasta que quede como un puré.",
      "Añade el huevo y bátelo con el plátano. Echa la avena, el cacao y la levadura, y mezcla bien, rascando el fondo. La taza debe quedar llena como mucho hasta la mitad, porque el bizcocho sube.",
      "Caliéntalo sin tapar 1 minuto y medio a 800 W. Pincha el centro con un cuchillo: si sale limpio, está hecho. Si sale con masa líquida, dale tandas de 20 segundos.",
      "Espera 2 o 3 minutos antes de comerlo: por dentro sale muy caliente. Puedes comerlo en la misma taza.",
    ],
    more: "Haz una taza cada vez.",
  },
  {
    id: "tortitas-arroz-cacahuete", name: "Tortitas de arroz con cacahuete y plátano", icon: "cookie",
    meals: ["snack"], min: 3, need: [],
    ing: ["tortitas-de-arroz 24*", "crema-de-cacahuete 16*", "platano 60*", "k-canela = al gusto"],
    steps: [
      "Unta la crema de cacahuete en las tortitas, con cuidado porque se rompen. Si está dura, remuévela antes en el bote.",
      "Pela el plátano, córtalo en rodajas y repártelas encima. Espolvorea la canela y cómelas al momento, para que sigan crujientes.",
    ],
  },
];

// Ingredientes que se pueden quitar sin estropear el plato. Si a alguien no le gustan,
// la receta se muestra con "Hazla sin…" en lugar de ocultarse.
// Cebolla, ajo, limón, miel y especias ya cuentan como secundarios en todas.
export const REMOVABLE = {
  "porridge-platano": ["nueces"],
  "avena-nocturna": ["semillas-de-chia"],
  "revuelto-espinacas": ["pan-integral"],
  "tostada-requeson-fresas": ["nueces"],
  "lentejas-rapidas": ["pimiento-verde", "zanahoria"],
  "ensalada-garbanzos": ["pepino", "tomate"],
  "bowl-salmon": ["pepino", "zanahoria"],
  "espaguetis-bolonesa": ["zanahoria", "queso-parmesano"],
  "wok-pollo-verduras": ["brocoli", "pimiento-rojo", "zanahoria"],
  "quinoa-feta": ["tomate-cherry"],
  "cuscus-pollo": ["calabacin", "pimiento-rojo", "pasas"],
  "arroz-tres-delicias": ["guisantes", "zanahoria", "jamon-cocido-york"],
  "ensalada-pasta": ["aceitunas", "rucula", "tomate-cherry"],
  "noquis-pesto-pollo": ["tomate-cherry"],
  "merluza-horno-patata": ["tomate"],
  "tortilla-calabacin": ["pan-integral"],
  "crema-calabacin": ["queso-crema-tipo-philadelphia", "puerro"],
  "pavo-champinones": ["pan-integral"],
  "gambas-esparragos": ["pan-integral"],
  "revuelto-champinones-jamon": ["pan-integral"],
  "ensalada-pollo-yogur": ["manzana", "queso-parmesano", "pan-integral"],
  "hamburguesa-boniato": ["tomate", "lechuga"],
  "pizza-wrap": ["champinones", "jamon-cocido-york"],
  "tofu-verduras": ["brocoli", "pimiento-rojo"],
  "calabacines-atun": ["queso-rallado"],
  "crema-calabaza": ["semillas-de-calabaza"],
  "bolitas-avena": ["cacao-puro-en-polvo"],
  "manzana-canela": ["nueces"],
};
// Excepciones: aquí ese ingrediente "secundario" es la gracia del plato
export const KEY_INGS = {
  "gambas-esparragos": ["ajo"],
  "pollo-curry-arroz": ["k-curry"],
  "manzana-canela": ["k-canela"],
  "bizcocho-taza": ["k-levadura-quimica"],
  "bolitas-avena": ["miel"],
};

// Recetas en las que la verdura (o lo que cueste) se nota poco: cremas, tortillas, salsas, horno…
// Son las primeras que se proponen para ir incluyendo alimentos.
export const GENTLE = [
  "crema-calabacin", "crema-calabaza", "tortilla-calabacin", "espaguetis-bolonesa", "lentejas-rapidas",
  "arroz-tres-delicias", "cuscus-pollo", "pizza-wrap", "calabacines-atun", "fajitas-pollo", "hamburguesa-boniato",
  "tortitas-avena", "batido-platano-cacahuete", "bizcocho-taza", "hummus-zanahoria", "pasta-atun-tomate",
  "noquis-pesto-pollo", "merluza-horno-patata", "revuelto-espinacas", "manzana-canela",
];

// Alérgenos de los ingredientes usados arriba (mismos nombres que en el cuestionario).
// Con esto se OCULTAN recetas: ante la duda, incluir el ingrediente.
// Si añades una receta con un ingrediente nuevo que lleve alguno, ponlo también aquí.
export const ALLERGENS = {
  Gluten: ["pan-integral", "pan-de-centeno", "pan-de-hamburguesa", "tortilla-de-trigo-wrap", "copos-de-avena", "granola", "pasta-cruda", "pasta-integral-cruda", "cuscus-crudo", "noquis", "salsa-de-soja"],
  Leche: ["leche-semidesnatada", "yogur-natural", "skyr", "queso-fresco-batido-0", "queso-fresco-tipo-burgos", "requeson", "mozzarella", "queso-feta", "queso-rallado", "queso-parmesano", "queso-crema-tipo-philadelphia", "pesto", "jamon-cocido-york"],
  Huevo: ["huevo", "noquis"],
  "Frutos secos": ["nueces", "granola", "pesto"],
  Cacahuete: ["crema-de-cacahuete"],
  Marisco: ["gambas-y-langostinos"],
  Pescado: ["salmon", "merluza", "atun-en-lata-al-natural-escurrido"],
  Soja: ["salsa-de-soja", "tofu"],
  "Sésamo": ["pan-de-hamburguesa"],
};
