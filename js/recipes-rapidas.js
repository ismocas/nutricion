// Recetario, 6.ª tanda: desayunos y meriendas sin cocinar, para cuando hay hambre y poco tiempo.
// Mismo formato que recipes-es.js. Ninguna necesita fuego, horno ni aparatos, y se hacen en 7 minutos o menos.

const TUPPER = "Para llevar: envuélvelo bien apretado en papel de aluminio o de horno. Aguanta la mañana en la nevera, o 2 o 3 horas en una bolsa fría.";

export const RECIPES_RAPIDAS = [
  // ==================== Sándwiches y pan, sin tostar ====================
  {
    id: "sandwich-pavo-queso-fresco", name: "Sándwich frío de pavo y queso fresco", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "casa|pan carne|salado|1", drop: ["tomate", "lechuga"],
    ing: ["pan-de-molde-integral 60*", "pechuga-de-pavo-en-lonchas 60*", "queso-fresco-tipo-burgos 40", "tomate 60*", "lechuga 10", "k-oregano = al gusto"],
    steps: [
      "Lava el tomate y la lechuga, y sécalos con papel de cocina para que el pan no se moje. Corta el tomate y el queso en láminas finas.",
      "Pon sobre una rebanada la lechuga, el queso, el pavo y el tomate. Añade el orégano, tapa con la otra y córtalo por la mitad.",
    ],
    tip: TUPPER,
  },
  {
    id: "sandwich-atun-yogur", name: "Sándwich de atún con salsa de yogur", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "casa|pan pescado|salado|1", drop: ["maiz-dulce-lata", "lechuga"],
    ing: ["pan-de-molde-integral 60*", "atun-en-lata-al-natural-escurrido 52*", "yogur-natural 30", "maiz-dulce-lata 20", "lechuga 15", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre bien el atún y el maíz. Mézclalos en un bol con el yogur y la pimienta, aplastando un poco el atún con el tenedor.",
      "Lava y seca la lechuga. Ponla sobre una rebanada, reparte el atún encima y tapa con la otra.",
    ],
    tip: "Con yogur en vez de mayonesa queda igual de jugoso y mucho más ligero.",
  },
  {
    id: "sandwich-york-aguacate", name: "Sándwich de jamón cocido y aguacate", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "casa|pan carne|salado|1", key: ["aguacate"],
    ing: ["pan-de-molde-integral 60*", "jamon-cocido-york 60*", "aguacate 45", "limon 10 = unas gotas", "k-pimienta-negra = al gusto"],
    steps: [
      "Abre el aguacate, saca la carne con una cuchara y aplástala con un tenedor junto con el limón y la pimienta.",
      "Unta el aguacate en las dos rebanadas, pon el jamón en medio y cierra el sándwich.",
    ],
    tip: "Guarda el aguacate que sobre con el hueso y tapado con film pegado a la carne: aguanta 1 día en la nevera.",
  },
  {
    id: "sandwich-hummus-verduras", name: "Sándwich de hummus y verduras crujientes", icon: "toast",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "casa|pan legumbre verdura|salado|1", drop: ["pepino", "zanahoria-rallada"],
    ing: ["pan-de-molde-integral 60*", "hummus 45", "zanahoria-rallada 30", "pepino 40", "espinacas-baby 10"],
    steps: [
      "Lava el pepino y las espinacas, y sécalos bien. Corta el pepino en rodajas finas.",
      "Unta el hummus en las dos rebanadas. Pon encima las espinacas, el pepino y la zanahoria, y cierra apretando un poco.",
    ],
    tip: TUPPER,
  },
  {
    id: "sandwich-cacahuete-fresas", name: "Sándwich de crema de cacahuete y fresas", icon: "toast",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "us|pan fruta|dulce|1", key: ["crema-de-cacahuete"],
    ing: ["pan-de-molde-integral 60*", "crema-de-cacahuete 16*", "fresas 60"],
    steps: [
      "Lava las fresas, quítales el rabito y córtalas en láminas finas.",
      "Unta la crema de cacahuete en las dos rebanadas, reparte las fresas y cierra el sándwich.",
    ],
  },
  {
    id: "pan-queso-fresco-nueces", name: "Pan con queso fresco, nueces y miel", icon: "toast",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "es|pan|dulce|1", drop: ["nueces"],
    ing: ["pan-de-pueblo 60", "queso-fresco-tipo-burgos 60*", "nueces 8", "miel 7*"],
    steps: [
      "Corta el queso en láminas y ponlas sobre el pan.",
      "Rompe las nueces con las manos, repártelas por encima y termina con la miel en hilo.",
    ],
  },
  {
    id: "pan-sardinas-tomate", name: "Pan con sardinas y tomate", icon: "toast",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "es|pan pescado|salado|1",
    ing: ["pan-de-pueblo 50", "sardinas-en-lata-en-aceite 60*", "tomate-rallado 60*", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre las sardinas y ábrelas por la mitad. La espina se puede comer: es blanda y tiene mucho calcio.",
      "Reparte el tomate rallado sobre el pan, coloca las sardinas encima y pon pimienta. No hace falta sal ni aceite.",
    ],
  },
  {
    id: "pita-atun-tomate", name: "Pita fría de atún y tomate", icon: "wrap",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "gr|pan pescado|salado|1", drop: ["lechuga"],
    ing: ["pan-de-pita 60*", "atun-en-lata-al-natural-escurrido 52*", "queso-crema-light 20*", "tomate 60*", "lechuga 15", "k-oregano = al gusto"],
    steps: [
      "Corta la pita por la mitad y ábrela con cuidado: queda un bolsillo en cada mitad. Úntalos por dentro con el queso.",
      "Lava y seca el tomate y la lechuga, y córtalos pequeños. Mézclalos con el atún escurrido y el orégano.",
      "Rellena la pita y cómela al momento.",
    ],
  },
  // ==================== Wraps ====================
  {
    id: "wrap-pavo-zanahoria", name: "Wrap frío de pavo, zanahoria y queso crema", icon: "wrap",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "casa|masa carne|salado|1", drop: ["zanahoria-rallada", "rucula"],
    ing: ["tortilla-de-trigo-wrap 60*", "pechuga-de-pavo-en-lonchas 60*", "queso-crema-light 20*", "zanahoria-rallada 30", "rucula 10"],
    steps: [
      "Unta el queso por toda la tortilla. Si está rígida, déjala 5 minutos fuera de la nevera para que no se rompa.",
      "Pon encima el pavo, la zanahoria y la rúcula lavada y seca, dejando libres 2 cm en un lado.",
      "Enróllala apretando, empezando por el lado lleno, y córtala por la mitad.",
    ],
    tip: TUPPER,
  },
  {
    id: "wrap-salmon-pepino", name: "Wrap de salmón ahumado y pepino", icon: "wrap",
    meals: ["desayuno", "snack"], min: 5, need: [], tag: "eu|masa pescado|salado|1", drop: ["pepino"],
    ing: ["tortilla-de-trigo-wrap 60*", "salmon-ahumado 60*", "queso-crema-light 20*", "pepino 50*", "k-eneldo = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava el pepino, córtalo en láminas finas a lo largo y sécalas con papel de cocina.",
      "Unta el queso por toda la tortilla y espolvorea eneldo y pimienta. Pon encima el salmón y el pepino, y enróllala apretando.",
    ],
    tip: TUPPER,
  },
  {
    id: "wrap-platano-cacahuete", name: "Rollo de plátano y crema de cacahuete", icon: "wrap",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "us|masa fruta|dulce|1", key: ["platano"],
    ing: ["tortilla-de-trigo-wrap 60*", "crema-de-cacahuete 16*", "platano 120*", "k-canela = al gusto"],
    steps: [
      "Unta la crema de cacahuete por toda la tortilla y espolvorea la canela.",
      "Pela el plátano, ponlo entero en un lado y enrolla. Córtalo en rodajas gruesas o cómelo tal cual, de camino.",
    ],
  },
  // ==================== Biscotes y tortitas ====================
  {
    id: "biscotes-requeson-mermelada", name: "Biscotes con requesón y mermelada", icon: "toast",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "es|pan|dulce|1",
    ing: ["pan-tostado-integral 30*", "requeson 100", "mermelada-sin-azucar 30*"],
    steps: [
      "Reparte el requesón sobre los biscotes con una cuchara, sin apretar, para que no se rompan.",
      "Pon la mermelada encima y cómelos al momento, para que sigan crujientes.",
    ],
  },
  {
    id: "biscotes-aguacate-pavo", name: "Biscotes con aguacate y pavo", icon: "toast",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "casa|pan carne|salado|1",
    ing: ["pan-tostado-integral 30*", "aguacate 50", "pechuga-de-pavo-en-lonchas 60*", "limon 10 = unas gotas", "k-pimienta-negra = al gusto"],
    steps: [
      "Aplasta el aguacate con un tenedor junto con el limón y la pimienta.",
      "Úntalo en los biscotes y pon encima el pavo doblado.",
    ],
  },
  {
    id: "tortitas-maiz-york-queso", name: "Tortitas de maíz con jamón cocido y queso", icon: "toast",
    meals: ["desayuno", "snack"], min: 2, need: [], tag: "casa|pan carne|salado|1",
    ing: ["tortitas-de-maiz 24*", "jamon-cocido-york 60*", "queso-en-lonchas-light 20*"],
    steps: [
      "Reparte el queso y el jamón sobre las tortitas. Ya está: cómelas al momento, porque si esperan se ablandan.",
    ],
    tip: "Para llevar, guarda las tortitas aparte y móntalas cuando te las vayas a comer.",
  },
  {
    id: "tortitas-maiz-aguacate-tomate", name: "Tortitas de maíz con aguacate y tomate", icon: "toast",
    meals: ["snack", "desayuno"], min: 4, need: [], tag: "casa|pan verdura|salado|1",
    ing: ["tortitas-de-maiz 24*", "aguacate 60", "tomate-cherry 60*", "semillas-de-sesamo 3", "k-sal = al gusto"],
    steps: [
      "Aplasta el aguacate con un tenedor y una pizca de sal, y úntalo en las tortitas.",
      "Lava los tomates, córtalos por la mitad y ponlos encima. Termina con el sésamo.",
    ],
  },
  // ==================== Boles y vasos ====================
  {
    id: "cereales-yogur-platano", name: "Cereales integrales con yogur y plátano", icon: "bowl",
    meals: ["desayuno"], min: 3, need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["cereales-integrales-tipo-fitness 40", "yogur-natural 250*", "platano 60*"],
    steps: [
      "Pon el yogur en un bol. Pela el plátano y córtalo en rodajas.",
      "Echa los cereales y el plátano por encima, justo antes de comer, para que no se ablanden.",
    ],
  },
  {
    id: "cereales-leche-fresas", name: "Cereales con leche, fresas y almendras", icon: "bowl",
    meals: ["desayuno"], min: 3, need: [], tag: "casa|avena fruta|dulce|1", drop: ["almendras"],
    ing: ["cereales-integrales-tipo-fitness 40", "leche-semidesnatada 250*", "fresas 80", "almendras 10"],
    steps: [
      "Lava las fresas, quítales el rabito y córtalas en cuartos.",
      "Pon los cereales en un bol, añade la leche fría y termina con las fresas y las almendras.",
    ],
  },
  {
    id: "muesli-kefir-arandanos", name: "Muesli con kéfir y arándanos", icon: "bowl",
    meals: ["desayuno"], min: 2, need: [], tag: "eu|avena fruta|dulce|1",
    ing: ["muesli 45", "kefir 250", "arandanos 50*"],
    steps: [
      "Pon el muesli en un bol y vierte el kéfir por encima. Si te gusta más blando, espera 2 minutos.",
      "Lava los arándanos y repártelos por encima.",
    ],
  },
  {
    id: "avena-leche-pera", name: "Avena exprés con leche fría y pera", icon: "bowl",
    meals: ["desayuno"], min: 6, need: [], tag: "casa|avena fruta|dulce|1", drop: ["nueces"],
    ing: ["copos-de-avena 40*", "leche-semidesnatada 200", "pera 85*", "nueces 8", "k-canela = ½ cucharadita"],
    steps: [
      "Pon la avena, la leche y la canela en un bol, y remueve. Mejor copos finos: se ablandan antes.",
      "Déjalo 4 minutos mientras lavas la pera y la cortas en dados con su piel.",
      "Remueve otra vez y añade la pera y las nueces rotas con las manos.",
    ],
  },
  {
    id: "yogur-soja-avena-platano", name: "Yogur de soja con avena y plátano", icon: "bowl",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["yogur-de-soja 250*", "copos-de-avena 25", "platano 60*", "semillas-de-calabaza 10", "k-canela = al gusto"],
    steps: [
      "Mezcla el yogur con la avena y la canela en un bol.",
      "Pela el plátano, córtalo en rodajas y ponlo encima con las semillas.",
    ],
  },
  {
    id: "vaso-yogur-granola-mandarina", name: "Vaso de yogur, granola y mandarina", icon: "glass",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["yogur-natural 190", "granola 30", "mandarina 70*"],
    steps: [
      "Pela la mandarina y separa los gajos.",
      "En un vaso, pon una capa de yogur, otra de granola y otra de mandarina, y repite hasta acabar.",
    ],
    tip: "Para llevar, móntalo en un tarro con tapa y pon la granola la última: así llega crujiente.",
  },
  {
    id: "skyr-platano-cacahuete", name: "Skyr con plátano y crema de cacahuete", icon: "bowl",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["skyr 200", "platano 60*", "crema-de-cacahuete 12", "cacao-puro-en-polvo 3"],
    steps: [
      "Pon el skyr en un bol. Pela el plátano, córtalo en rodajas y ponlo encima.",
      "Añade la crema de cacahuete a cucharaditas y espolvorea el cacao.",
    ],
  },
  {
    id: "skyr-kiwi-semillas", name: "Skyr con kiwi y semillas de calabaza", icon: "bowl",
    meals: ["desayuno", "snack"], min: 3, need: [], tag: "casa|avena fruta|dulce|1",
    ing: ["skyr 200", "kiwi 75*", "semillas-de-calabaza 12"],
    steps: [
      "Pela el kiwi y córtalo en dados.",
      "Pon el skyr en un bol y reparte por encima el kiwi y las semillas.",
    ],
  },
  {
    id: "requeson-pera-nueces", name: "Requesón con pera y nueces", icon: "bowl",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "it|fruta crema|dulce|1", drop: ["nueces"],
    ing: ["requeson 170", "pera 85*", "nueces 8", "miel 7*", "k-canela = al gusto"],
    steps: [
      "Lava la pera y córtala en láminas finas con su piel.",
      "Pon el requesón en un plato, reparte la pera y las nueces rotas, y termina con la miel y la canela.",
    ],
  },
  {
    id: "cottage-aguacate-tomate", name: "Bol de cottage, aguacate y tomate", icon: "bowl",
    meals: ["desayuno", "snack"], min: 4, need: [], tag: "casa|verdura|salado|1", drop: ["tomate-cherry"],
    ing: ["queso-cottage 170", "aguacate 45", "tomate-cherry 75*", "semillas-de-sesamo 3", "k-pimienta-negra = al gusto"],
    steps: [
      "Lava los tomates y córtalos por la mitad. Corta el aguacate en dados.",
      "Pon el cottage en un bol, el tomate y el aguacate encima, y termina con el sésamo y la pimienta.",
    ],
  },
  // ==================== Meriendas dulces ====================
  {
    id: "yogur-platano-chocolate", name: "Yogur con plátano y chocolate negro", icon: "bowl",
    meals: ["snack", "postre"], min: 3, need: [], tag: "casa|fruta crema|dulce|1",
    ing: ["yogur-natural 125*", "platano 60*", "chocolate-negro-70 10*"],
    steps: [
      "Pela el plátano y córtalo en rodajas. Ponlo en un bol con el yogur.",
      "Pica el chocolate en trozos pequeños con un cuchillo y échalo por encima.",
    ],
  },
  {
    id: "yogur-pera-almendras", name: "Yogur con pera, almendras y canela", icon: "bowl",
    meals: ["snack", "postre"], min: 3, need: [], tag: "casa|fruta avena|dulce|1", drop: ["almendras"],
    ing: ["yogur-natural 125*", "pera 85*", "almendras 10", "k-canela = al gusto"],
    steps: [
      "Lava la pera y córtala en dados con su piel.",
      "Mézclala con el yogur y la canela, y pon las almendras por encima.",
    ],
  },
  {
    id: "kefir-mango-coco", name: "Kéfir con mango y coco", icon: "glass",
    meals: ["snack", "postre"], min: 4, need: [], tag: "sea|fruta avena|dulce|1",
    ing: ["kefir 200*", "mango 80", "coco-rallado 5"],
    steps: [
      "Pela el mango y córtalo en dados pequeños.",
      "Pon el kéfir en un vaso, añade el mango y espolvorea el coco. Cómelo con cuchara.",
    ],
  },
  {
    id: "requeson-cacao-fresas", name: "Requesón con cacao y fresas", icon: "bowl",
    meals: ["snack", "postre"], min: 4, need: [], tag: "it|crema fruta|dulce|1",
    ing: ["requeson 120", "cacao-puro-en-polvo 5*", "miel 7*", "fresas 60"],
    steps: [
      "Mezcla el requesón con el cacao y la miel, removiendo hasta que coja un color uniforme.",
      "Lava las fresas, quítales el rabito, córtalas y ponlas encima.",
    ],
  },
  {
    id: "queso-batido-granada", name: "Queso batido con granada y pistachos", icon: "bowl",
    meals: ["snack", "postre"], min: 6, need: [], tag: "ar|crema fruta|dulce|1", drop: ["pistachos"],
    ing: ["queso-fresco-batido-0 200", "granada 60", "pistachos 10"],
    steps: [
      "Corta la granada por la mitad, ponla boca abajo sobre un bol y golpéala con una cuchara: los granos caen solos. Quita la piel blanca, que amarga.",
      "Pon el queso batido en un bol y reparte encima la granada y los pistachos pelados.",
    ],
    tip: "Vienen granos de granada ya pelados en la zona de fruta cortada, si tienes prisa.",
  },
  {
    id: "datiles-cacahuete", name: "Dátiles rellenos de crema de cacahuete", icon: "cookie",
    meals: ["snack"], min: 4, need: [], tag: "ar|fruta picar|dulce|1",
    ing: ["datiles 32*", "crema-de-cacahuete 12"],
    steps: [
      "Abre los dátiles a lo largo con un cuchillo, sin separarlos del todo, y quítales el hueso.",
      "Rellena cada uno con un poco de crema de cacahuete y ciérralo. Si los metes 10 minutos en el congelador, parecen un caramelo.",
    ],
  },
  {
    id: "mandarinas-almendras", name: "Mandarinas con almendras", icon: "fruit",
    meals: ["snack"], min: 2, need: [], tag: "casa|fruta picar|dulce|1",
    ing: ["mandarina 140*", "almendras 20"],
    steps: ["Pela las mandarinas y cómelas con las almendras. La fruta quita el hambre de golpe y las almendras hacen que tarde en volver."],
    tip: "Es la merienda más fácil de llevar encima: ni nevera ni cubiertos.",
  },
  {
    id: "mezcla-frutos-secos-chocolate", name: "Mezcla de frutos secos, pasas y chocolate", icon: "cookie",
    meals: ["snack"], min: 2, need: [], tag: "us|picar fruta|dulce|1",
    ing: ["almendras 10", "nueces 8", "pasas 10", "chocolate-negro-70 10*"],
    steps: ["Pica el chocolate en trozos del tamaño de una avellana y mézclalo con las almendras, las nueces y las pasas en un bol pequeño o una bolsita."],
    tip: "Prepara 5 bolsitas el domingo y tienes la semana hecha. Mejor en raciones: del paquete grande se come sin darse cuenta.",
  },
  {
    id: "naranja-chocolate-canela", name: "Naranja con canela y virutas de chocolate", icon: "fruit",
    meals: ["snack", "postre"], min: 5, need: [], tag: "es|fruta|dulce|1",
    ing: ["naranja 150*", "chocolate-negro-70 10*", "k-canela = al gusto"],
    steps: [
      "Pela la naranja con un cuchillo, quitando también la piel blanca, y córtala en rodajas.",
      "Ponlas en un plato, espolvorea la canela y saca virutas del chocolate con un pelador por encima.",
    ],
  },
  // ==================== Meriendas saladas ====================
  {
    id: "manzana-queso", name: "Manzana con queso semicurado", icon: "fruit",
    meals: ["snack"], min: 3, need: [], tag: "es|fruta picar|salado|1",
    ing: ["manzana 180*", "queso-semicurado 30*"],
    steps: ["Lava la manzana y córtala en gajos con su piel, quitando el corazón. Corta el queso en láminas y come un trozo de cada a la vez."],
  },
  {
    id: "uvas-queso-nueces", name: "Uvas con queso y nueces", icon: "fruit",
    meals: ["snack"], min: 3, need: [], tag: "es|fruta picar|salado|1", drop: ["nueces"],
    ing: ["uvas 100", "queso-tierno 30*", "nueces 8"],
    steps: ["Lava las uvas. Corta el queso en dados y sírvelo todo junto con las nueces."],
  },
  {
    id: "melon-jamon", name: "Melón con jamón", icon: "fruit",
    meals: ["snack", "cena"], min: 4, need: [], tag: "es|fruta carne picar|salado|1",
    ing: ["melon 200*", "jamon-serrano 45*"],
    steps: [
      "Quita las semillas del melón, separa la carne de la piel y córtala en trozos de un bocado.",
      "Pon encima el jamón en tiras. Está mejor con el melón frío y el jamón a temperatura ambiente.",
    ],
  },
  {
    id: "sandia-feta", name: "Sandía con feta y hierbabuena", icon: "salad",
    meals: ["snack", "cena"], min: 5, need: [], tag: "gr|fruta ensalada|salado|1",
    ing: ["sandia 250*", "queso-feta 40*", "limon 10 = unas gotas", "k-hierbabuena = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Quita la cáscara de la sandía y córtala en dados de 2 cm.",
      "Desmenuza el feta por encima, añade el limón, la hierbabuena picada y pimienta. Cómela fría.",
    ],
  },
  {
    id: "tomate-queso-fresco-oregano", name: "Tomate con queso fresco y orégano", icon: "salad",
    meals: ["snack", "cena"], min: 4, need: [], tag: "es|verdura ensalada|salado|1",
    ing: ["tomate 120*", "queso-fresco-tipo-burgos 75", "aceite-de-oliva 4*", "k-oregano = al gusto", "k-sal = al gusto"],
    steps: [
      "Lava el tomate. Córtalo en rodajas, igual que el queso, y ve alternándolos en un plato.",
      "Aliña con el aceite, el orégano y una pizca de sal.",
    ],
  },
  {
    id: "crackers-atun-queso", name: "Crackers con atún y queso crema", icon: "fish",
    meals: ["snack"], min: 4, need: [], tag: "casa|pan pescado picar|salado|1",
    ing: ["crackers-integrales 20*", "atun-en-lata-al-natural-escurrido 52*", "queso-crema-light 20*", "limon 10 = unas gotas", "k-pimienta-negra = al gusto"],
    steps: [
      "Escurre el atún y aplástalo con el queso, el limón y la pimienta hasta que se pueda untar.",
      "Repártelo sobre los crackers y cómelos al momento.",
    ],
  },
  {
    id: "lomo-picos-tomate", name: "Lomo embuchado con picos y tomate", icon: "meat",
    meals: ["snack"], min: 3, need: [], tag: "es|carne pan picar|salado|1",
    ing: ["lomo-embuchado 32*", "picos 20*", "tomate-cherry 75*"],
    steps: ["Lava los tomates. Sirve el lomo en un plato con los tomates y los picos, y ve combinando."],
  },
  {
    id: "verduras-hummus-bote", name: "Palitos de verdura con hummus de tarrina", icon: "bowl",
    meals: ["snack"], min: 5, need: [], tag: "ar|legumbre verdura picar|salado|1", key: ["hummus"],
    ing: ["hummus 60*", "zanahoria 70*", "pepino 100*"],
    steps: [
      "Lava el pepino y pela la zanahoria. Córtalos en bastones del grosor de un dedo.",
      "Pon el hummus en un bol pequeño y moja los palitos.",
    ],
    tip: "Corta verdura para 3 días y guárdala en la nevera, en un táper con un poco de agua: se mantiene crujiente.",
  },
  {
    id: "apio-cacahuete-pasas", name: "Apio con crema de cacahuete y pasas", icon: "bowl",
    meals: ["snack"], min: 4, need: [], tag: "us|verdura picar|dulce|1", key: ["apio"], drop: ["pasas"],
    ing: ["apio 80*", "crema-de-cacahuete 20", "pasas 8"],
    steps: [
      "Lava las ramas de apio, quítales los hilos más gruesos tirando de ellos y córtalas en trozos de 6 cm.",
      "Rellena el hueco con la crema de cacahuete y pon las pasas encima.",
    ],
  },
  {
    id: "zanahoria-guacamole", name: "Palitos de zanahoria con guacamole", icon: "bowl",
    meals: ["snack"], min: 4, need: [], tag: "mx|verdura picar|salado|1", key: ["guacamole"],
    ing: ["guacamole 60*", "zanahoria 140*", "lima 10 = unas gotas"],
    steps: [
      "Pela las zanahorias y córtalas en bastones.",
      "Pon el guacamole en un bol, échale la lima para que no se ponga oscuro y úsalo para mojar.",
    ],
  },
  {
    id: "pepino-salmon-queso", name: "Bocados de pepino con salmón ahumado", icon: "fish",
    meals: ["snack", "cena"], min: 6, need: [], tag: "eu|pescado verdura picar|salado|1", key: ["pepino"],
    ing: ["pepino 100*", "salmon-ahumado 60*", "queso-crema-light 30", "k-eneldo = al gusto"],
    steps: [
      "Lava el pepino, córtalo en rodajas de medio centímetro y sécalas con papel de cocina.",
      "Pon un poco de queso en cada rodaja, un trozo de salmón encima y espolvorea el eneldo.",
    ],
  },
  {
    id: "surimi-yogur-limon", name: "Palitos de cangrejo con salsa de yogur", icon: "fish",
    meals: ["snack"], min: 4, need: [], tag: "casa|pescado picar|salado|1", key: ["surimi-palitos-de-cangrejo"],
    ing: ["surimi-palitos-de-cangrejo 100", "yogur-natural 50", "limon 10 = unas gotas", "k-cebollino = al gusto", "k-pimienta-negra = al gusto"],
    steps: [
      "Mezcla el yogur con el limón, el cebollino picado y la pimienta.",
      "Corta los palitos en tres trozos y mójalos en la salsa. Vienen ya cocidos: no hay que hacerles nada.",
    ],
  },
  {
    id: "tortitas-maiz-mejillones", name: "Tortitas de maíz con mejillones en escabeche", icon: "fish",
    meals: ["snack"], min: 3, need: [], tag: "es|pan pescado picar|salado|1", key: ["mejillones-en-escabeche"],
    ing: ["tortitas-de-maiz 16*", "queso-crema-light 20*", "mejillones-en-escabeche 70*"],
    steps: ["Escurre los mejillones. Unta el queso en las tortitas, reparte los mejillones por encima y cómelas al momento."],
  },
  {
    id: "garbanzos-alinados", name: "Vasito de garbanzos aliñados", icon: "salad",
    meals: ["snack"], min: 6, need: [], tag: "es|legumbre ensalada|salado|1", drop: ["tomate", "cebolleta"],
    ing: ["garbanzos-cocidos 120", "tomate 60*", "cebolleta 15", "aceite-de-oliva 4*", "limon 25*", "k-comino = 1 pizca", "k-sal = al gusto"],
    steps: [
      "Enjuaga los garbanzos en un colador bajo el grifo y escúrrelos bien.",
      "Lava el tomate y pícalo pequeño, igual que la cebolleta. Mézclalo todo con el aceite, el zumo del limón, el comino y sal.",
    ],
    tip: "Usa garbanzos de bote. El resto aguanta 3 días en la nevera, en un táper.",
  },
];
