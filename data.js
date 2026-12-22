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
{id:'girasoles',dest:'keen',type:'food',name:'Los Girasoles',addr:'Julio A. Roca',price:48000,status:'estimated',menu:'unknown',drink:'unknown',discount:'unknown',child:0.5,note:'Día de campo con granja, huerta y pileta. Modalidad de comida y bebidas a confirmar.',source:'https://www.tripadvisor.com.ar/Restaurant_Review-g2312144-d6376591-Reviews-Los_Girasoles-Carlos_Keen_Province_of_Buenos_Aires_Central_Argentina.html',phone:'5491136608020'},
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
