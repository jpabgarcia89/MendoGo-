import { currentLanguage } from '../i18n';
import type { EventItem } from './events';
import { localizedStory } from './localize';

/**
 * Notas de Tendencia: cuentan el evento (qué es, de dónde viene, qué se va a vivir), a diferencia
 * de la ficha del evento, que se enfoca en los datos para ir (fecha, lugar, entradas).
 * Escritas a partir de la publicación de cada evento en la agenda de inMendoza (sin copiar texto)
 * y de contexto general conocido. No inventar precios, horarios ni datos que no estén publicados.
 */
export type EventStory = {
  /** Título de la nota (más narrativo que el nombre del evento). */
  headline: string;
  /** Bajada corta que invita a leer: se muestra en la card de Tendencia. */
  teaser: string;
  /** Cuerpo de la nota, un párrafo por elemento. */
  body: string[];
};

const walkingFundacional: EventStory = {
  headline: 'Caminar la Mendoza que conoció San Martín',
  teaser:
    'Un recorrido gratuito por el Distrito Fundacional, entre templos, museos y la historia del agua que hizo posible la ciudad.',
  body: [
    'Mendoza tiene una relación muy especial con el General José de San Martín: desde acá gobernó Cuyo y preparó el Ejército de los Andes antes del cruce de la cordillera. El Free Walking Tour Sanmartiniano propone recorrer a pie los lugares que guardan esa historia.',
    'El circuito del Distrito Fundacional sale del Museo Casa de San Martín (Corrientes 343) y pasa por el Templo Nuestra Señora de la Merced, el Museo del Área Fundacional y el Museo Histórico General San Martín. El cierre es en el Departamento General de Irrigación, con su Centro de Interpretación de la Cultura del Agua: una buena forma de entender cómo los canales y acequias le dieron vida a la ciudad.',
    'La caminata es parte del Pasaporte Sanmartiniano de la Ciudad de Mendoza, una propuesta que busca poner en valor estos sitios y sumar turismo cultural. Los recorridos son los jueves a las 10 y el tour es gratuito.',
    'Para anotarte o consultar, la publicación del evento lleva al Instagram de Cultura y Turismo de la Ciudad de Mendoza.',
  ],
};

export const stories: Record<string, EventStory> = {
  'semana-cocina-italiana': {
    headline: 'Una semana para comer a la italiana en la Ciudad',
    teaser:
      'Pastas caseras, pizzas, risottos y ñoquis en 22 restaurantes: así se vive la edición número once, hasta el domingo.',
    body: [
      'Hasta el domingo 6 de diciembre, la Ciudad de Mendoza se pone el delantal. La XI Semana de la Cocina Italiana reúne a 22 restaurantes adheridos que suman a su carta platos y menús pensados para la ocasión.',
      'La propuesta va de lo clásico a lo casero: pastas hechas en el día, pizzas, risottos y ñoquis, con opciones para distintos gustos y bolsillos. Según lo publicado, las propuestas arrancan en $7.000.',
      'Más que un festival gastronómico, la semana celebra una tradición que se volvió parte de la identidad mendocina: la cocina italiana que llegó con la inmigración y hoy está en la mesa de muchas familias.',
      'Para saber qué restaurantes participan, la publicación del evento remite al Instagram de Cultura y Turismo de la Ciudad de Mendoza.',
    ],
  },
  brindemos: {
    headline: 'Un brindis con historia en el corazón de la Ciudad',
    teaser:
      'Un recorrido guiado por los orígenes del vino mendocino que termina, como corresponde, con una copa en la mano.',
    body: [
      'Brindemos es una propuesta de la Ciudad de Mendoza para turistas y mendocinos que gira alrededor de lo que mejor nos representa: la cultura del vino.',
      'El punto de partida es la Terraza Jardín Mirador Arq. Gerardo Andía, desde donde se lee la historia de la ciudad y de los primeros pasos de la vitivinicultura en la región. El recorrido pasa por el lugar donde funcionaron la antigua quinta agronómica y la primera Bodega Escuela de la provincia, que hoy se conoce como La Enoteca.',
      'El final es en la Sala del Vino (9 de Julio 500), un espacio pensado como homenaje al vino, donde la visita se cierra con un brindis.',
      'Hay salidas de miércoles a viernes a las 12, hasta el 18 de diciembre. La visita dura una hora, es para mayores de 18 y las entradas se reservan por Entradaweb, con valores distintos para mendocinos, visitantes nacionales y extranjeros.',
    ],
  },
  'walking-tour-sanmartiniano-03-12': walkingFundacional,
  'walking-tour-sanmartiniano-17-12': walkingFundacional,
  'walking-tour-sanmartiniano-10-12': {
    headline: 'De la Alameda a la bandera de los Andes',
    teaser:
      'El circuito Ciudad Nueva recorre a pie los sitios sanmartinianos y termina frente a la bandera del Ejército de los Andes.',
    body: [
      'Mendoza fue la base desde la que San Martín organizó el Ejército de los Andes, y buena parte de esa historia todavía se puede recorrer caminando. Esa es la idea del Free Walking Tour Sanmartiniano.',
      'El circuito Ciudad Nueva arranca en el Museo Casa de San Martín y sigue por el Paseo Alameda, la Plaza San Martín, el Pasado Cuyano y la Legislatura de Mendoza. El cierre es en el Memorial de la Bandera del Ejército de los Andes.',
      'El recorrido es gratuito y forma parte del Pasaporte Sanmartiniano de la Ciudad. Las entradas a los museos Pasado Cuyano e Histórico General San Martín se pagan aparte.',
      'Para anotarte o consultar, la publicación del evento lleva al Instagram de Cultura y Turismo de la Ciudad de Mendoza.',
    ],
  },
  'pop-pez-de-montana': {
    headline: 'Dos cocinas se juntan en el Valle de Uco',
    teaser: 'Pez de Montaña y Auténtico arman un pop up gastronómico en Tunuyán con varias opciones para probar.',
    body: [
      'En Tunuyán, en pleno Valle de Uco, dos marcas gastronómicas se unen por un día: Pez de Montaña recibe a Auténtico en un pop up con varias opciones para probar.',
      'La cita es en Pez de Montaña, en la esquina de San Martín y Aristóbulo del Valle, a partir de las 12.',
      'El menú y los precios no fueron publicados: para reservar o consultar, la publicación del evento lleva al Instagram de Pez de Montaña.',
    ],
  },
  'luciano-bertoldi-ramal': {
    headline: 'After office con DJ set en Ramal',
    teaser: 'Luciano Bertoldi pone la música y hay happy hour en tragos seleccionados hasta las 21.',
    body: [
      'Ramal Club arma su diciembre con música y gastronomía, y una de las fechas es la de Luciano Bertoldi, que se presenta con un DJ set desde las 19.',
      'El plan suma happy hour en tragos seleccionados hasta las 21: una buena excusa para cortar la semana temprano en la Ciudad.',
      'No se publicaron precios ni modalidad de entrada; para consultar, la publicación del evento lleva al Instagram de Ramal Club.',
    ],
  },
  'collage-vino': {
    headline: 'Recortar, pegar y soñar el año que viene',
    teaser:
      'Un taller de collage para armar tu vision board, con una copa de vino y DJ de tropical house de fondo.',
    body: [
      'Fin de año es momento de balances, pero también de pensar qué queremos para lo que viene. Collage & Vino propone hacerlo con las manos: una tarde para armar un vision board con recortes, imágenes, palabras e ideas.',
      'Es una nueva edición de Desenchufate en Rumano. Los materiales están incluidos y la entrada suma una copa de vino tinto o blanco, a elección, mientras un DJ pasa tropical house en vivo.',
      'Es en El Rumano Café (Arístides Villanueva 521), de 19:30 a 22. Cuesta $12.000 por persona y los cupos son limitados: la inscripción es por el Instagram de Desenchufate.',
    ],
  },
  'puesta-coral': {
    headline: '“Mujeres argentinas”, en las voces de las escuelas públicas',
    teaser:
      'La UNCuyo y cuatro coros de escuelas artísticas homenajean la obra de Ariel Ramírez y Félix Luna, con entrada libre.',
    body: [
      '“Mujeres argentinas”, la obra de Ariel Ramírez y Félix Luna que retrata a mujeres de la historia del país y que Mercedes Sosa hizo inolvidable, vuelve a sonar en Mendoza en versión coral y con piano.',
      'Los arreglos son originales del Taller de Versiones Corales de la Facultad de Artes y Diseño de la UNCuyo. En escena estarán el Coro Camino del Inca, el Coro Tribu Huenta, el Ensamble Vocal Tupungato y el Coro Ana María Caroli, de las Escuelas Artísticas Vocacionales, junto a docentes músicos e invitados.',
      'Además de lo musical, la puesta pone en valor a las escuelas artísticas públicas y gratuitas como espacios de formación, creación colectiva e integración.',
      'Es a las 21 en la Sala Elina Alba (España y Gutiérrez, Ciudad) y la entrada es libre.',
    ],
  },
  'doppel-gangs-oye-bar': {
    headline: 'Mendoza estrena su primer listening bar',
    teaser:
      'Oye Bar abre en Chacras de Coria con Doppel Gangs, el nuevo proyecto de Simón Saieg entre música, producción y arte.',
    body: [
      'Los listening bars nacieron como bares pensados para escuchar música con atención, con buen sonido y discos de por medio. Oye Bar, en Chacras de Coria, se presenta como el primero de Mendoza y abre sus puertas esta semana.',
      'Para la ocasión recibe a Simón Saieg con Doppel Gangs, una nueva etapa en la que cruza música, producción y arte, después de proyectos como Perras On The Beach y Simón Poxyran. La noche anticipa DJ sets y ritmos variados.',
      'Es a las 21:30 en Viamonte 5224, Chacras de Coria, con entrada libre. Ante cualquier duda, la publicación del evento lleva al Instagram de Oye Bar.',
    ],
  },
  'abel-pintos-arena-maipu': {
    headline: 'Abel Pintos vuelve a Mendoza con un show nuevo',
    teaser:
      'Con el Buenaventura Tour 2026 mezcla sus canciones más recientes con clásicos que hacía tiempo no tocaba en vivo.',
    body: [
      'Después de la gira con la que celebró sus 30 años de carrera, Abel Pintos sale a la ruta con algo distinto: el Buenaventura Tour 2026, un show armado desde cero.',
      'La lista combina sus lanzamientos más recientes con canciones muy conocidas que hacía tiempo no interpretaba en vivo, así que hay lugar tanto para lo nuevo como para cantar a coro.',
      'La cita mendocina es en el Arena Maipú, a las 22. Las entradas se venden por Ticketek.',
    ],
  },
  'casa-matons-muchachito-vicente': {
    headline: 'Una despedida de año con sanguchitos y música',
    teaser:
      'muchachito Vicente cierra su año en Mendoza en Casa Matons, con barra de cócteles, cerámica y música en vivo.',
    body: [
      'Casa Matons, en la Sexta Sección, es el lugar elegido por muchachito Vicente para su último encuentro del año en Mendoza: un domingo para comer, tomar algo y despedir el año entre amigos.',
      'Vicente prepara sanguchitos y hay barra de mocktails y cócteles hechos con gaseosas naturales de jengibre y limón. También se suman las piezas de cerámica de Micaela Santos y la música en vivo de MOXOXOXOXO.',
      'Es el domingo 6 de diciembre a las 19, en Cayetano Silva 2431. Para consultar o reservar, la publicación del evento lleva al Instagram de Casa Matons.',
    ],
  },
  'ale-castro-el-atico': {
    headline: 'Una noche para no salir de la pista',
    teaser: 'Ale Castro llega a El Ático Club con un set cargado de energía y muy pegado a la gente.',
    body: [
      'El Ático Club, en Luján de Cuyo, suma otra noche de música electrónica a su diciembre, esta vez con Ale Castro.',
      'La propuesta es un set con mucha energía y una conexión directa con la pista: de esas noches pensadas para bailar de principio a fin.',
      'Es el sábado 12 de diciembre, para mayores de 21 años. Las entradas se consiguen en Venti.',
    ],
  },
  'juan-elvadin-el-atico': {
    headline: 'Electrónica intensa en Luján de Cuyo',
    teaser: 'Juan Elvadin se presenta en El Ático Club con un set intenso, hecho para bailar.',
    body: [
      'Diciembre sigue en El Ático Club con Juan Elvadin, que trae un set intenso de música electrónica.',
      'Es una sesión pensada para bailar, en el club de Cerro Aconcagua, Luján de Cuyo.',
      'Es el viernes 18 de diciembre, para mayores de 21 años. Las entradas se venden por Venti.',
    ],
  },
  'victor-ruiz-el-atico': {
    headline: 'Una Navidad para bailar',
    teaser: 'El Ático Club propone pasar la noche del 24 en la pista, con Victor Ruiz, Tao Andra y la idea de brindar en comunidad.',
    body: [
      'Para quienes prefieren festejar la Navidad bailando, El Ático Club arma una noche especial con Victor Ruiz y Tao Andra.',
      'La idea es simple: brindar en comunidad y seguir la celebración en la pista.',
      'Es el jueves 24 de diciembre en El Ático Club, Luján de Cuyo. Las entradas se consiguen en Venti.',
    ],
  },
};

/**
 * Nota del evento en el idioma activo; si todavía no tiene una escrita, se arma con su descripción.
 * Las traducciones están en translations/en.ts, pt.ts y fr.ts.
 */
export function storyFor(event: Pick<EventItem, 'id' | 'title' | 'subtitle' | 'description'>): EventStory {
  return (
    localizedStory(event.id, currentLanguage()) ?? {
      headline: event.title,
      teaser: event.subtitle,
      body: [event.description],
    }
  );
}
