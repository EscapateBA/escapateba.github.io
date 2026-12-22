const destinations=[
{id:'jofre',name:'Tomás Jofré',tag:'Parrillas y tradición',km:82,lat:-34.698,lng:-59.318,icon:'🍽',desc:'Un pueblo gastronómico con viejos almacenes de campo y parrillas.'},
{id:'keen',name:'Carlos Keen',tag:'Historia y naturaleza',km:100,lat:-34.487,lng:-59.22,icon:'🌻',desc:'Estación histórica, feria y almuerzos de campo.'},
{id:'navarro',name:'Navarro',tag:'Laguna y campo',km:33,lat:-34.997,lng:-59.277,icon:'🌿',desc:'Días de campo y paseos junto a la laguna.'},
{id:'uribe',name:'Uribelarrea',tag:'Sabores rurales',km:48,lat:-35.116,lng:-58.894,icon:'🏡',desc:'Arquitectura rural, gastronomía y tranquilidad.'},
{id:'areco',name:'San Antonio de Areco',tag:'Tradición criolla',km:148,lat:-34.25,lng:-59.47,icon:'🐎',desc:'Pulperías, artesanos, estancias y el río Areco.'},
{id:'mercedes',name:'Mercedes',tag:'Paseos y naturaleza',km:79,lat:-34.65,lng:-59.43,icon:'🌳',desc:'Parques, casco histórico y alojamientos rurales.'},
{id:'monte',name:'San Miguel del Monte',tag:'Laguna y descanso',km:47,lat:-35.44,lng:-58.81,icon:'🌊',desc:'Escapadas junto al agua y paseos al aire libre.'},
{id:'giles',name:'San Andrés de Giles',tag:'Pueblos y campo',km:123,lat:-34.44,lng:-59.45,icon:'🌾',desc:'Caminos rurales y pequeñas localidades.'},
{id:'azcuenaga',name:'Azcuénaga',tag:'Patrimonio rural',km:135,lat:-34.36,lng:-59.36,icon:'🚂',desc:'Un pequeño pueblo ferroviario para desconectar.'},
{id:'ruiz',name:'Villa Ruiz',tag:'Escapada rural',km:110,lat:-34.44,lng:-59.28,icon:'☀',desc:'Tranquilidad de pueblo y campo abierto.'}
];
const catalog=[
{id:'fronteras',dest:'jofre',type:'food',name:'Fronteras',addr:'Frente a la estación',price:55000,status:'estimated',menu:'yes',drink:'yes',discount:'unknown',child:0.5,note:'Parrilla libre tradicional o servicio a la carta. Consultar tarifas y condiciones.',source:'https://datoposta.com/destinomercedes/tomas-jofre/fronteras/',website:'https://lamejorparrillaentomasjofre.com.ar/',phone:'5492324693150'},
{id:'santa',dest:'jofre',type:'food',name:'Santa Victoria',addr:'Frente a la vieja estación',price:50000,status:'estimated',menu:'yes',drink:'yes',discount:'unknown',child:0.5,note:'Menú fijo libre; consultar tarifa y horario.',source:'https://santavictoriadejofre.com/',phone:'5492324522091'},
{id:'guarida',dest:'jofre',type:'stay',name:'La Guarida',addr:'Calles 808 y 803',price:120000,status:'estimated',pool:'unknown',capacity:null,note:'Cabañas en el pueblo. Capacidad y noches mínimas a verificar.',source:'https://disconformes.com.ar/ficha/la-guarida-tomas-jofre/',phone:'5492324640397'},
{id:'altos',dest:'jofre',type:'stay',name:'Altos de Jofré Glamping',addr:'Tomás Jofré',price:170000,status:'estimated',pool:'yes',capacity:null,note:'Piscina, canchas, juegos y Wi-Fi publicados. Consultar estadía mínima.',source:'https://nw.mercedes.gob.ar/turismo/alojamientos'},
{id:'girasoles',dest:'keen',type:'food',name:'Los Girasoles',addr:'Julio A. Roca',price:48000,status:'estimated',menu:'unknown',drink:'unknown',discount:'unknown',child:0.5,note:'Día de campo. Experiencia de septiembre de 2026: $48.000, menú libre y bebida limitada; confirmar vigencia.',source:'https://www.tripadvisor.com.ar/Restaurant_Review-g2312144-d6376591-Reviews-Los_Girasoles-Carlos_Keen_Province_of_Buenos_Aires_Central_Argentina.html',phone:'5491136608020'},
{id:'keentaqui',dest:'keen',type:'stay',name:'KeenTaqui',addr:'San Carlos 782',price:120000,status:'estimated',pool:'yes',capacity:4,note:'Cabañas equipadas para hasta cuatro personas. Pileta y desayuno publicados.',source:'https://www.cabanias.com.ar/lujan/cabanas/keentaqui',phone:'5491168710101'},
{id:'lechuza',dest:'navarro',type:'food',name:'La Lechuza',addr:'Camino rural y paraje Lecap',price:40000,status:'published',menu:'yes',drink:'yes',discount:'yes',childFixed:15000,child:0.375,note:'Tarifa en efectivo, bebida libre durante el almuerzo. 6–12 años $15.000; menores de 6 sin cargo.',source:'https://www.lalechuzanavarro.com/web2/',phone:'5492227411397'},
{id:'sauce',dest:'navarro',type:'stay',name:'Sauce y Flor',addr:'J. J. Almeyra, a 38 km de Navarro',price:200000,status:'published',pool:'yes',capacity:4,note:'Precio publicado del paquete de fin de semana para 4, no tarifa por noche. Fuera del casco de Navarro.',source:'https://www.cabanias.com.ar/navarro/cabanas/sauceyflor',package:true},
{id:'comofood',dest:'uribe',type:'food',name:'Como Entonces Restaurante',addr:'Uribelarrea',price:42000,status:'estimated',menu:'unknown',drink:'unknown',discount:'unknown',child:0.5,note:'Cocina tradicional de campo; consultar modalidad y tarifas.',source:'https://comoentoncesposada.com.ar/'},
{id:'comostay',dest:'uribe',type:'stay',name:'Como Entonces Posada',addr:'Uribelarrea',price:140000,status:'estimated',pool:'yes',capacity:null,note:'Posada con jardín y piscina; consultar habitación familiar.',source:'https://comoentoncesposada.com.ar/'},
{id:'santaelena',dest:'areco',type:'food',name:'Estancia Santa Elena',addr:'Zona rural de Areco',price:70000,status:'estimated',menu:'unknown',drink:'unknown',discount:'unknown',child:0.5,note:'Día de campo con asado, recorrido y merienda; consultar bebidas.',source:'https://es-santaelenaareco.com.ar/'},
{id:'rincon',dest:'areco',type:'stay',name:'El Rinconcito',addr:'A 5,4 km de la plaza principal',price:150000,status:'estimated',pool:'yes',capacity:null,note:'Cabaña con pileta, estacionamiento y Wi-Fi; consultar capacidad.',source:'https://www.sanantoniodeareco.com/el-rinconcito'},
{id:'fratelli',dest:'mercedes',type:'stay',name:'Cabañas La Fratelli',addr:'Mercedes',price:135000,status:'estimated',pool:'yes',capacity:4,note:'Unidades de cuatro personas, pileta y parque según turismo municipal.',source:'https://nw.mercedes.gob.ar/turismo/alojamientos'}
,
{"id":"caballeria","dest":"keen","type":"food","name":"La Caballería de Keen","addr":"A 100 m de la antigua estación","price":50000,"status":"estimated","menu":"unknown","drink":"unknown","discount":"unknown","child":0.5,"note":"Día de campo con parrillada por persona, desayuno y merienda. Consultar si incluye bebida y reposición.","source":"https://lacaballeriadekeen.com.ar/"},
{"id":"florinda","dest":"jofre","type":"food","name":"La Florinda de Jofré","addr":"Calle 806 entre 807 y Boulevard A","price":50000,"status":"estimated","menu":"unknown","drink":"unknown","discount":"unknown","child":0.5,"note":"Datos de un directorio; confirmar que sigue ofreciendo este menú y tarifas antes de viajar.","source":"https://www.findglocal.com/AR/Tom%C3%A1s-Jofr%C3%A9/146515508742928/La-Florinda-de-Jofr%C3%A9"},
{"id":"donquico","dest":"jofre","type":"food","name":"Don Quico","addr":"Calle 807 esquina 808","price":50000,"status":"estimated","menu":"unknown","drink":"unknown","discount":"unknown","child":0.5,"note":"Parrilla y pastas; oferta informada en 2025, confirmar vigencia.","source":"https://noticiasmercedinas.com/site/2025/06/14/don-quico-el-restaurante-de-tomas-jofre-que-renacio-de-las-cenizas-y-cumple-un-ano-en-su-nuevo-espacio/amp/"},
{"id":"ombu","dest":"areco","type":"food","name":"Estancia El Ombú de Areco","addr":"Zona rural de San Antonio de Areco","price":70000,"status":"estimated","menu":"unknown","drink":"unknown","discount":"unknown","child":0.5,"note":"Día de campo con reserva previa; tarifa estimada, no cotización. Fuera del centro.","source":"https://www.sanantoniodeareco.com/el-ombu-de-areco","website":"https://www.estanciaelombu.com/es/dias-de-campo/"}
];
// Evidencia individual; fecha de consulta, no garantía de vigencia.
const restaurantEvidence={
  "fronteras": {
    "url": "https://lamejorparrillaentomasjofre.com.ar/",
    "fields": {
      "menu": [
        "yes",
        "En la modalidad tradicional; también hay carta."
      ],
      "drink": [
        "yes",
        "Incluida en el menú tradicional."
      ],
      "drinkFree": [
        "yes",
        "Bebidas libres en el menú tradicional."
      ],
      "alcohol": [
        "yes",
        "Vino de la casa; también aguas minerales y saborizadas."
      ],
      "dessert": [
        "yes",
        "Postre y café autoservicio."
      ],
      "parking": [
        "yes",
        "Estacionamiento gratuito."
      ],
      "payment": [
        "info",
        "Efectivo, transferencia y Mercado Pago."
      ]
    }
  },
  "santa": {
    "url": "https://santavictoriadejofre.com/",
    "fields": {
      "menu": [
        "yes",
        "Menú fijo libre; entre semana consultar modalidad de pastas."
      ],
      "drink": [
        "yes",
        "Salvo los vinos de carta, que se abonan aparte."
      ],
      "parking": [
        "yes",
        "Estacionamiento."
      ],
      "kidsPlay": [
        "yes",
        "Juegos infantiles y espacio al aire libre."
      ],
      "payment": [
        "info",
        "Efectivo, débito, crédito y Mercado Pago."
      ],
      "card": [
        "yes",
        "Acepta tarjetas de débito y crédito."
      ]
    }
  },
  "lechuza": {
    "url": "https://www.lalechuzanavarro.com/web2/index.php",
    "fields": {
      "menu": [
        "yes",
        "Menú fijo libre durante el almuerzo."
      ],
      "drink": [
        "yes",
        "Incluida durante el almuerzo."
      ],
      "drinkFree": [
        "yes",
        "Bebida libre durante el almuerzo."
      ],
      "alcohol": [
        "yes",
        "Vino de la casa y cerveza; también gaseosas y soda."
      ],
      "discount": [
        "yes",
        "6 a 12 años: $15.000; menores de 6: sin cargo. Tarifa publicada en efectivo."
      ],
      "dessert": [
        "yes",
        "Flan; también merienda con infusiones y panificados."
      ],
      "parking": [
        "yes",
        "Estacionamiento."
      ],
      "kidsPlay": [
        "yes",
        "Juegos y espacios al aire libre."
      ],
      "payment": [
        "info",
        "Tarifas en efectivo; también se menciona transferencia. Consultar condiciones."
      ]
    }
  },
  "caballeria": {
    "url": "https://lacaballeriadekeen.com.ar/",
    "fields": {
      "dessert": [
        "yes",
        "Un postre a elección en el menú de campo."
      ],
      "parking": [
        "yes",
        "Estacionamiento propio."
      ],
      "kidsPlay": [
        "yes",
        "Inflables, metegol, juegos de plaza y animales de granja."
      ]
    }
  },
  "florinda": {
    "url": "https://www.findglocal.com/AR/Tom%C3%A1s-Jofr%C3%A9/146515508742928/La-Florinda-de-Jofr%C3%A9",
    "status": "reported",
    "label": "Directorio comercial (sin fecha de publicación)",
    "fields": {
      "menu": [
        "yes",
        "Entrada, pastas y parrilla libre."
      ],
      "drink": [
        "yes",
        "Un litro cada dos personas."
      ],
      "drinkFree": [
        "no",
        "El menú informado limita la bebida a un litro cada dos personas."
      ],
      "alcohol": [
        "yes",
        "Vino, soda, agua mineral y gaseosas."
      ],
      "discount": [
        "yes",
        "5 a 10 años: 50%; menores de 4, sin cargo; otras edades, consultar."
      ],
      "dessert": [
        "yes",
        "Flan, budín de pan o helado."
      ]
    }
  },
  "donquico": {
    "url": "https://noticiasmercedinas.com/site/2025/06/14/don-quico-el-restaurante-de-tomas-jofre-que-renacio-de-las-cenizas-y-cumple-un-ano-en-su-nuevo-espacio/amp/",
    "status": "reported",
    "label": "Noticias Mercedinas · nota del 14/06/2025",
    "fields": {
      "menu": [
        "yes",
        "Menú fijo libre de parrilla y pastas; también carta."
      ],
      "drink": [
        "yes",
        "Bebida incluida en el menú fijo según la nota de 2025. Consultar vigencia."
      ]
    }
  },
  "ombu": {
    "url": "https://www.sanantoniodeareco.com/el-ombu-de-areco",
    "status": "reported",
    "label": "Portal turístico de Areco",
    "fields": {
      "drink": [
        "yes",
        "Día de campo: media botella de vino por persona y bebidas sin alcohol."
      ],
      "alcohol": [
        "yes",
        "Media botella de vino por persona incluida."
      ],
      "dessert": [
        "yes",
        "Postre en el almuerzo del día de campo."
      ],
      "parking": [
        "yes",
        "Estacionamiento."
      ]
    },
    "extra": {
      "kidsPlay": {
        "value": "yes",
        "detail": "Juegos al aire libre y actividades familiares.",
        "source": "https://www.estanciaelombu.com/es/dias-de-campo/",
        "status": "published",
        "label": "Web del establecimiento",
        "checkedAt": "2026-12-22"
      }
    }
  }
};

// Evidencia individual; no se almacenan textos completos de reseñas ni datos de visitantes.
const additionalRestaurants=[
  {
    "id": "tata",
    "home": "jofre",
    "name": "Lo del Tata",
    "addr": "Boulevard A y calle 810",
    "note": "Día de campo con parrilla y pastas.",
    "aliases": [
      "Lo del Tata"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.youtube.com/watch?v=yT37c66ICew"
  },
  {
    "id": "antenor",
    "home": "jofre",
    "name": "Antenor",
    "addr": "Calle 806 esquina 805",
    "note": "Menú de campo; bebida limitada.",
    "aliases": [
      "Antenor"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.tripadvisor.com.ar/FAQ_Answers-g1202606-d13190468-t9705906-Hola_tienen_un_menu_fijo_si_es_asi_cuanto_por.html"
  },
  {
    "id": "tito",
    "home": "jofre",
    "name": "Don Tito",
    "addr": "Tomás Jofré",
    "note": "Experiencia de 2023; confirmar vigencia.",
    "aliases": [
      "Don Tito",
      "Restaurante Don Tito"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.tripadvisor.com.ar/Restaurant_Review-g1202606-d15234507-Reviews-Restaurante_Don_Tito-Tomas_Jofre_Province_of_Buenos_Aires_Central_Argentina.html"
  },
  {
    "id": "estacion",
    "home": "keen",
    "name": "Estación Keen Restaurante",
    "addr": "Carlos Keen",
    "note": "Nota de julio 2026: adulto $40.000 entonces; precio actual estimado.",
    "aliases": [
      "Estación Keen Restaurante",
      "Estación Keen"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.canal26.com/turismo/2026/07/27/el-restaurante-de-campo-bonaerense-con-parrilla-pasta-y-bebida-libre-por-40000-plan-ideal-para-las-vacaciones-de-invierno/"
  },
  {
    "id": "experienciakeen",
    "home": "keen",
    "name": "Experiencia Keen",
    "addr": "Carlos Keen",
    "note": "Tarifa de lista diciembre 2026; bebidas aparte.",
    "aliases": [
      "Experiencia Keen"
    ],
    "type": "food",
    "price": 60000,
    "status": "published",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://experienciakeen.com.ar/",
    "agePrices": [
      {
        "min": 0,
        "max": 1,
        "price": 0
      },
      {
        "min": 2,
        "max": 4,
        "price": 39000
      },
      {
        "min": 5,
        "max": 11,
        "price": 44000
      }
    ],
    "adultAge": 12,
    "priceAsOf": "2026-12"
  },
  {
    "id": "ofelia",
    "home": "keen",
    "name": "Doña Ofelia",
    "addr": "General Paz 371",
    "note": "Agosto 2026: adulto $40.000, 6–11 $20.000 entonces.",
    "aliases": [
      "Doña Ofelia"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.youtube.com/watch?v=Ob48ankW7lU"
  },
  {
    "id": "leones",
    "home": "keen",
    "name": "Complejo Los Leones",
    "addr": "Camino a Carlos Keen km 4,5",
    "note": "Día de campo según ficha de menú.",
    "aliases": [
      "Complejo Los Leones",
      "Los Leones"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.tripadvisor.com.ar/Restaurant_Review-g2312144-d34724820-Reviews-Complejo_los_leones-Carlos_Keen_Province_of_Buenos_Aires_Central_Argentina.html"
  },
  {
    "id": "presumida",
    "home": "uribe",
    "name": "La Presumida",
    "addr": "Uribelarrea",
    "note": "Parrilla libre según operador de turismo.",
    "aliases": [
      "La Presumida",
      "Parrilla La Presumida"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://bomtravel.com/parrilla-libre-la-presumida-1/"
  },
  {
    "id": "arnalda",
    "home": "uribe",
    "name": "La Arnalda",
    "addr": "Domingo Masciotra 321",
    "note": "Parrilla libre, bebidas y postre aparte.",
    "aliases": [
      "La Arnalda"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://guiaoleo.com/uribelarrea/la-arnalda/posts/6254"
  },
  {
    "id": "argentino",
    "home": "uribe",
    "name": "El Argentino",
    "addr": "Av. Crotto, cerca de estación",
    "note": "Reapertura en 2026. Precio orientativo sin bebidas.",
    "aliases": [
      "El Argentino"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.infocanuelas.com/turismo/uribelarrea-reabrio-el-restaurante-el-argentino/amp"
  },
  {
    "id": "ramon",
    "home": "uribe",
    "name": "La Parrilla de Ramón",
    "addr": "Uribelarrea",
    "note": "Nota de 2023; verificar si continúa funcionando.",
    "aliases": [
      "La Parrilla de Ramón",
      "Parrilla de Ramón"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://canuelasnews.com.ar/en-uribelarrea-abrio-la-parrilla-de-ramon/"
  },
  {
    "id": "flores",
    "home": "ruiz",
    "name": "Las Flores",
    "addr": "San Martín y Lorenzo Ruiz",
    "note": "Parrilla libre y menú infantil; descuento infantil no publicado.",
    "aliases": [
      "Las Flores",
      "Las Flores Restaurante Parrilla"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://lasfloresvillaruiz.nicepage.io/"
  },
  {
    "id": "fernanda",
    "home": "navarro",
    "name": "Estancia La Fernanda",
    "addr": "Zona rural de Navarro",
    "note": "Día de campo sin bebidas, pileta con cargo extra; consultar vigencia.",
    "aliases": [
      "Estancia La Fernanda",
      "La Fernanda"
    ],
    "type": "food",
    "price": 47000,
    "status": "published",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://lafernanda.com.ar/",
    "agePrices": [
      {
        "min": 3,
        "max": 10,
        "price": 24000
      }
    ],
    "adultAge": 11,
    "priceAsOf": "sin fecha de vigencia"
  },
  {
    "id": "almacen",
    "home": "azcuenaga",
    "name": "El Almacén",
    "addr": "Av. Pedro Terren s/n",
    "note": "Menú de pasos o carta; nota de 2025.",
    "aliases": [
      "El Almacén"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.cronista.com/clase/gourmet/asado-a-menos-de-20000-esta-parrilla-de-campo-queda-a-menos-de-una-hora-y-media-de-buenos-aires-y-tiene-la-mejor-carne/"
  },
  {
    "id": "alameda",
    "home": "Chascomús",
    "name": "Estancia La Alameda",
    "addr": "Camino de Circunvalación km 12,6",
    "note": "Paquetes distintos; consultar qué incluye el elegido.",
    "aliases": [
      "Estancia La Alameda",
      "La Alameda"
    ],
    "type": "food",
    "price": 85000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.bigbox.com.ar/regalos/estadias/dia-de-campo/estancia-la-alameda-dia-de-campo/"
  },
  {
    "id": "abraham",
    "home": "Río Tala",
    "name": "Los Abraham",
    "addr": "Av. Juan de Garay y Cisi",
    "note": "Nota 2024, verificar condiciones.",
    "aliases": [
      "Los Abraham",
      "Los Abraham Asador Criollo"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.laopinionsemanario.com.ar/noticia/escapada-a-san-pedro-los-abraham-asado-bien-criollo-y-productos-regionales-para-un-dia-de-campo"
  },
  {
    "id": "martin",
    "home": "Tandil",
    "name": "Lo de Martín",
    "addr": "Tandil",
    "note": "Tenedor libre; bebidas y tarifas a confirmar.",
    "aliases": [
      "Lo de Martín",
      "Tenedor Libre Lo de Martín"
    ],
    "type": "food",
    "price": 50000,
    "status": "estimated",
    "child": 0.5,
    "date": "22/12/2026",
    "source": "https://www.lodemartin.com.ar/"
  }
];
const restaurantSourceEvidence={
  "girasoles": [
    {
      "url": "https://disconformes.com.ar/ficha/los-girasoles-carlos-keen/",
      "label": "Disconformes · experiencia de visitante",
      "status": "reported",
      "observedAt": "2026-09",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrilla y pastas a repetición."
        ],
        "drink": [
          "yes",
          "Un litro por cada dos personas."
        ],
        "drinkFree": [
          "no",
          "Cantidad incluida limitada."
        ],
        "dessert": [
          "yes",
          "Postre casero."
        ]
      },
      "group": "disconformes.com.ar"
    }
  ],
  "tata": [
    {
      "url": "https://www.youtube.com/watch?v=yT37c66ICew",
      "label": "Panza Llena · video de visita",
      "status": "reported",
      "observedAt": "2026-09-16",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrilla y pastas a repetición."
        ],
        "drink": [
          "yes",
          "Incluida durante el almuerzo."
        ],
        "drinkFree": [
          "yes",
          "Bebidas sin límite hasta el postre."
        ],
        "alcohol": [
          "yes",
          "Vino y gaseosas."
        ],
        "dessert": [
          "yes",
          "Incluido."
        ]
      },
      "group": "panza-llena"
    },
    {
      "url": "https://www.quecomemosba.com/lugar/lo-del-tata-jofre",
      "label": "Qué Comemos BA · experiencia independiente",
      "status": "reported",
      "observedAt": "2026-04",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "yes",
          "Bebida incluida."
        ],
        "drinkFree": [
          "yes",
          "Refiere bebida libre."
        ],
        "dessert": [
          "yes",
          "Refiere postre incluido."
        ]
      },
      "group": "www.quecomemosba.com"
    }
  ],
  "antenor": [
    {
      "url": "https://www.tripadvisor.com.ar/FAQ_Answers-g1202606-d13190468-t9705906-Hola_tienen_un_menu_fijo_si_es_asi_cuanto_por.html",
      "label": "Representante en Tripadvisor",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Menú libre de campo."
        ],
        "drink": [
          "yes",
          "Un litro por comensal."
        ],
        "drinkFree": [
          "no",
          "Cantidad limitada a un litro por persona."
        ],
        "alcohol": [
          "yes",
          "Vino de la casa y bebidas sin alcohol."
        ],
        "dessert": [
          "yes",
          "Un postre por persona."
        ]
      },
      "group": "tripadvisor"
    },
    {
      "url": "https://www.tripadvisor.com.ar/Restaurant_Review-g1202606-d13190468-Reviews-Antenor-Tomas_Jofre_Province_of_Buenos_Aires_Central_Argentina.html",
      "label": "Tripadvisor · visita de junio 2025",
      "status": "reported",
      "observedAt": "2025-06",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Menú libre de cinco pasos."
        ],
        "drink": [
          "yes",
          "Un litro por persona."
        ],
        "drinkFree": [
          "no",
          "Bebida limitada."
        ],
        "alcohol": [
          "yes",
          "Vino incluido."
        ],
        "dessert": [
          "yes",
          "Postre por persona."
        ]
      },
      "group": "tripadvisor"
    }
  ],
  "tito": [
    {
      "url": "https://www.tripadvisor.com.ar/Restaurant_Review-g1202606-d15234507-Reviews-Restaurante_Don_Tito-Tomas_Jofre_Province_of_Buenos_Aires_Central_Argentina.html",
      "label": "Tripadvisor · experiencia histórica",
      "status": "reported",
      "observedAt": "2023-07",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "yes",
          "La visita indicó bebida incluida."
        ],
        "drinkFree": [
          "yes",
          "Refiere bebida libre."
        ],
        "alcohol": [
          "yes",
          "Vino de la casa."
        ],
        "parking": [
          "yes",
          "Estacionamiento propio."
        ]
      },
      "group": "www.tripadvisor.com.ar"
    }
  ],
  "estacion": [
    {
      "url": "https://www.canal26.com/turismo/2026/07/27/el-restaurante-de-campo-bonaerense-con-parrilla-pasta-y-bebida-libre-por-40000-plan-ideal-para-las-vacaciones-de-invierno/",
      "label": "Canal 26 · nota gastronómica",
      "status": "reported",
      "observedAt": "2026-07-27",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrillada y pastas libres."
        ],
        "drink": [
          "yes",
          "Bebidas incluidas."
        ],
        "drinkFree": [
          "yes",
          "La nota describe bebida libre."
        ],
        "dessert": [
          "yes",
          "Postre incluido."
        ]
      },
      "group": "www.canal26.com"
    },
    {
      "url": "https://elbodegondelnautico.com.ar/bodegon/estacion-keen-restaurante/",
      "label": "Guía de bodegones · experiencias resumidas",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrilla y pastas a repetición."
        ],
        "drink": [
          "yes",
          "Describe bebida incluida."
        ],
        "drinkFree": [
          "yes",
          "Describe bebida libre."
        ]
      },
      "group": "elbodegondelnautico.com.ar"
    }
  ],
  "experienciakeen": [
    {
      "url": "https://experienciakeen.com.ar/",
      "label": "Web del comercio · lista diciembre 2026",
      "status": "published",
      "observedAt": "2026-12",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Principales a repetición."
        ],
        "drink": [
          "no",
          "Se adiciona según consumo."
        ],
        "drinkFree": [
          "no",
          "Bebidas aparte."
        ],
        "discount": [
          "yes",
          "5–11: $44.000; 2–4: $39.000; 0–1: gratis. Desde 12: $60.000."
        ],
        "dessert": [
          "yes",
          "Un postre por persona."
        ],
        "card": [
          "yes",
          "Débito y crédito (recargo del 5%)."
        ],
        "payment": [
          "info",
          "Efectivo con descuentos según día, transferencia, débito y crédito."
        ]
      },
      "group": "experienciakeen.com.ar"
    }
  ],
  "ofelia": [
    {
      "url": "https://www.youtube.com/watch?v=Ob48ankW7lU",
      "label": "Maty Castaño · video gastronómico",
      "status": "reported",
      "observedAt": "2026-08-02",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Menú libre o carta."
        ],
        "drink": [
          "yes",
          "Incluye bebida, cantidad no precisada."
        ],
        "discount": [
          "yes",
          "6–11: $20.000; adultos $40.000 en agosto 2026."
        ],
        "dessert": [
          "yes",
          "Postre a elección."
        ]
      },
      "group": "www.youtube.com"
    }
  ],
  "leones": [
    {
      "url": "https://www.tripadvisor.com.ar/Restaurant_Review-g2312144-d34724820-Reviews-Complejo_los_leones-Carlos_Keen_Province_of_Buenos_Aires_Central_Argentina.html",
      "label": "Tripadvisor · ficha de menú",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Almuerzo campestre libre."
        ],
        "drink": [
          "yes",
          "Una bebida sin alcohol por persona."
        ],
        "drinkFree": [
          "no",
          "Cantidad limitada a una bebida."
        ],
        "dessert": [
          "yes",
          "Un postre por persona."
        ]
      },
      "group": "www.tripadvisor.com.ar"
    }
  ],
  "presumida": [
    {
      "url": "https://bomtravel.com/parrilla-libre-la-presumida-1/",
      "label": "BOM Travel · paquete publicado",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrillada a repetición."
        ],
        "drink": [
          "no",
          "Paquete excluye bebidas."
        ],
        "drinkFree": [
          "no",
          "Bebidas aparte."
        ]
      },
      "group": "bomtravel.com"
    }
  ],
  "arnalda": [
    {
      "url": "https://guiaoleo.com/uribelarrea/la-arnalda/posts/6254",
      "label": "Guía Óleo · publicación del local",
      "status": "reported",
      "observedAt": "2026-09",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrillada libre."
        ],
        "drink": [
          "no",
          "Bebidas aparte."
        ],
        "drinkFree": [
          "no",
          "No incluidas."
        ],
        "dessert": [
          "no",
          "Postre aparte."
        ]
      },
      "group": "guiaoleo.com"
    }
  ],
  "argentino": [
    {
      "url": "https://www.infocanuelas.com/turismo/uribelarrea-reabrio-el-restaurante-el-argentino/amp",
      "label": "InfoCañuelas · reapertura",
      "status": "reported",
      "observedAt": "2026-10",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Menú fijo con parrillada libre."
        ],
        "drink": [
          "no",
          "Bebidas aparte."
        ],
        "drinkFree": [
          "no",
          "No incluidas."
        ],
        "dessert": [
          "yes",
          "Postre a elección."
        ]
      },
      "group": "www.infocanuelas.com"
    }
  ],
  "ramon": [
    {
      "url": "https://canuelasnews.com.ar/en-uribelarrea-abrio-la-parrilla-de-ramon/",
      "label": "CañuelasNews · nota histórica",
      "status": "reported",
      "observedAt": "2023-12-12",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrilla libre."
        ],
        "drink": [
          "no",
          "La nota indica cobro aparte."
        ],
        "drinkFree": [
          "no",
          "Bebida fuera del menú."
        ]
      },
      "group": "canuelasnews.com.ar"
    }
  ],
  "flores": [
    {
      "url": "https://lasfloresvillaruiz.nicepage.io/",
      "label": "Web oficial de Las Flores",
      "status": "published",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrilla libre."
        ],
        "drink": [
          "no",
          "No incluida en la parrillada."
        ],
        "drinkFree": [
          "no",
          "Se paga aparte."
        ],
        "dessert": [
          "yes",
          "Postre y café o té."
        ],
        "kidsPlay": [
          "yes",
          "Juegos para chicos."
        ]
      },
      "group": "lasfloresvillaruiz.nicepage.io"
    }
  ],
  "fernanda": [
    {
      "url": "https://lafernanda.com.ar/",
      "label": "Web de la estancia · día de campo",
      "status": "published",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "no",
          "Tarifa de día de campo sin bebidas; distinta de eventos corporativos."
        ],
        "drinkFree": [
          "no",
          "No incluidas en el pase básico."
        ],
        "discount": [
          "yes",
          "3–10: $24.000; adultos $47.000, según sitio."
        ],
        "card": [
          "no",
          "Día de campo: efectivo, no tarjetas."
        ],
        "payment": [
          "info",
          "Efectivo; consultar transferencia de seña."
        ]
      },
      "group": "lafernanda.com.ar"
    }
  ],
  "almacen": [
    {
      "url": "https://www.cronista.com/clase/gourmet/asado-a-menos-de-20000-esta-parrilla-de-campo-queda-a-menos-de-una-hora-y-media-de-buenos-aires-y-tiene-la-mejor-carne/",
      "label": "El Cronista · nota histórica",
      "status": "reported",
      "observedAt": "2025",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "yes",
          "Menú de pasos incluye una bebida."
        ],
        "drinkFree": [
          "no",
          "Una bebida incluida."
        ],
        "dessert": [
          "yes",
          "Postres en menú de pasos."
        ]
      },
      "group": "www.cronista.com"
    }
  ],
  "alameda": [
    {
      "url": "https://www.bigbox.com.ar/regalos/estadias/dia-de-campo/estancia-la-alameda-dia-de-campo/",
      "label": "Bigbox · paquete comercial",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "yes",
          "Dos bebidas sin alcohol en este paquete."
        ],
        "drinkFree": [
          "no",
          "Dos bebidas, no ilimitadas."
        ],
        "dessert": [
          "yes",
          "Un postre."
        ],
        "kidsPlay": [
          "yes",
          "Juegos de plaza y cama elástica."
        ]
      },
      "group": "www.bigbox.com.ar"
    },
    {
      "url": "https://fanbag.com.ar/regalos/escapadas/dia-de-campo/22332-estancia-la-alameda",
      "label": "Fanbag · otro paquete",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "no",
          "Este paquete excluye bebidas, se consumen a la carta."
        ],
        "drinkFree": [
          "no",
          "No incluidas."
        ],
        "dessert": [
          "yes",
          "Postre del día."
        ]
      },
      "group": "fanbag.com.ar"
    },
    {
      "url": "https://estancialaalameda.com/",
      "label": "Web de la estancia",
      "status": "published",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "parking": [
          "yes",
          "Estacionamiento para huéspedes."
        ]
      },
      "group": "estancialaalameda.com"
    }
  ],
  "abraham": [
    {
      "url": "https://www.laopinionsemanario.com.ar/noticia/escapada-a-san-pedro-los-abraham-asado-bien-criollo-y-productos-regionales-para-un-dia-de-campo",
      "label": "La Opinión Semanario · nota gastronómica",
      "status": "reported",
      "observedAt": "2024-06-01",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Parrillada libre."
        ],
        "drink": [
          "yes",
          "Bebidas incluidas según nota."
        ],
        "dessert": [
          "yes",
          "Postre incluido."
        ]
      },
      "group": "www.laopinionsemanario.com.ar"
    }
  ],
  "martin": [
    {
      "url": "https://www.lodemartin.com.ar/",
      "label": "Web oficial de Lo de Martín",
      "status": "published",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "menu": [
          "yes",
          "Tenedor libre con repetición."
        ]
      },
      "group": "www.lodemartin.com.ar"
    }
  ],
  "santa": [
    {
      "url": "https://www.tripadvisor.com.ar/Restaurant_Review-g1202606-d3530154-Reviews-Santa_Victoria-Tomas_Jofre_Province_of_Buenos_Aires_Central_Argentina.html",
      "label": "Tripadvisor · relato de visitante",
      "status": "reported",
      "observedAt": "",
      "checkedAt": "2026-12-22",
      "fields": {
        "drink": [
          "yes",
          "Bebida incluida según relato."
        ],
        "drinkFree": [
          "yes",
          "Refiere bebida libre, verificar vigencia."
        ],
        "dessert": [
          "yes",
          "Menciona postre."
        ]
      },
      "group": "www.tripadvisor.com.ar"
    }
  ]
};
