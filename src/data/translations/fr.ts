import type { EventStory } from '../stories';
import type { ContentPack } from './types';

const balladeFondation: EventStory = {
  headline: 'Marcher dans la Mendoza qu’a connue San Martín',
  teaser:
    'Une visite à pied gratuite du Quartier de la fondation, entre églises, musées et l’histoire de l’eau qui a rendu la ville possible.',
  body: [
    'Mendoza entretient un lien très particulier avec le général José de San Martín : c’est d’ici qu’il a gouverné la région de Cuyo et préparé l’Armée des Andes avant de traverser la cordillère. Le Free Walking Tour Sanmartiniano propose de découvrir à pied les lieux qui gardent cette histoire.',
    'Le circuit du Quartier de la fondation part du Museo Casa de San Martín (Corrientes 343) et passe par l’église Nuestra Señora de la Merced, le Museo del Área Fundacional et le Museo Histórico General San Martín. Il se termine au Departamento General de Irrigación et à son Centre d’interprétation de la culture de l’eau : une belle façon de comprendre comment les canaux et les rigoles d’irrigation ont donné vie à la ville.',
    'La balade fait partie du Pasaporte Sanmartiniano de la Ville de Mendoza, une initiative qui met en valeur ces lieux et encourage le tourisme culturel. Les visites ont lieu le jeudi à 10 h et sont gratuites.',
    'Pour s’inscrire ou poser des questions, la publication de l’événement renvoie au compte Instagram de la Culture et du Tourisme de la Ville de Mendoza.',
  ],
};

export const fr: ContentPack = {
  places: {
    'Ciudad de Mendoza': 'Ville de Mendoza',
    'Luján de Cuyo': 'Luján de Cuyo',
    Maipú: 'Maipú',
  },
  events: {
    'semana-cocina-italiana': {
      title: '11e Semaine de la cuisine italienne',
      subtitle: '22 restaurants de la Ville de Mendoza',
      category: 'Cuisine italienne',
      venue: 'Restaurants participants',
      description:
        'Pendant une semaine, 22 restaurants de la Ville de Mendoza ajoutent à leur carte des plats et des menus italiens, pour tous les budgets.',
    },
    brindemos: {
      subtitle: 'Visite guidée et toast à la Sala del Vino',
      category: 'Vin',
      description:
        'Visite guidée d’une heure de la Terraza Jardín Mirador Arq. Gerardo Andía, qui se termine par un toast à la Sala del Vino. Du mercredi au vendredi, jusqu’au 18 décembre. Réservé aux plus de 18 ans.',
      priceNote: 'Habitants de Mendoza 6 500 ARS · Argentins 8 450 ARS · Étrangers 9 750 ARS',
    },
    'walking-tour-sanmartiniano-03-12': {
      subtitle: 'Circuit du Quartier de la fondation',
      category: 'Visite guidée',
      description:
        'Visite guidée et gratuite des principaux lieux liés au général San Martín, dans le cadre du Pasaporte Sanmartiniano de la ville. Départ du Museo Casa de San Martín.',
    },
    'walking-tour-sanmartiniano-10-12': {
      subtitle: 'Circuit de la Ville nouvelle',
      category: 'Visite guidée',
      description:
        'Visite guidée et gratuite des lieux sanmartiniens de la Ville nouvelle, dans le cadre du Pasaporte Sanmartiniano. La visite est gratuite ; l’entrée des musées Pasado Cuyano et Histórico General San Martín est payante.',
    },
    'walking-tour-sanmartiniano-17-12': {
      subtitle: 'Circuit du Quartier de la fondation',
      category: 'Visite guidée',
      description:
        'Visite guidée et gratuite des principaux lieux liés au général San Martín, dans le cadre du Pasaporte Sanmartiniano de la ville. Départ du Museo Casa de San Martín.',
    },
    'pop-pez-de-montana': {
      subtitle: 'Rencontre gastronomique dans la vallée de l’Uco',
      category: 'Gastronomie',
      neighborhood: 'Tunuyán, vallée de l’Uco',
      description: 'Deux enseignes s’associent pour une journée gourmande avec plusieurs propositions à goûter à Tunuyán.',
    },
    'luciano-bertoldi-ramal': {
      title: 'Luciano Bertoldi au Ramal',
      subtitle: 'DJ set et happy hour',
      category: 'DJ set',
      description: 'DJ set de Luciano Bertoldi au Ramal, avec de quoi manger et un happy hour sur une sélection de cocktails jusqu’à 21 h.',
    },
    'collage-vino': {
      title: 'Collage & Vin',
      subtitle: 'Atelier vision board à El Rumano',
      category: 'Atelier',
      description:
        'Atelier de collage pour créer votre vision board de l’année prochaine avec des découpages, des images et des mots, avec DJ en live. De 19 h 30 à 22 h. Places limitées.',
      priceNote: 'Matériel et un verre de vin inclus',
    },
    'puesta-coral': {
      title: 'Spectacle choral',
      subtitle: 'UNCuyo et Escuelas Artísticas Vocacionales',
      category: 'Chorale',
      description:
        'Arrangements de l’Atelier de versions chorales de la Faculté des arts et du design (UNCuyo), interprétés par quatre chorales d’écoles publiques avec piano, en hommage à une œuvre emblématique de la musique argentine.',
    },
    'doppel-gangs-oye-bar': {
      subtitle: 'Simón Saieg au Oye Bar',
      category: 'Listening bar',
      description:
        'Le premier listening bar de Mendoza accueille Simón Saieg avec Doppel Gangs, son nouveau projet entre musique, production et art.',
    },
    'abel-pintos-arena-maipu': {
      subtitle: 'Buenaventura Tour 2026',
      category: 'Concert',
      description:
        'Abel Pintos arrive à Mendoza avec le Buenaventura Tour 2026 : un tout nouveau spectacle, avec des chansons récentes et des classiques qu’il ne jouait plus en live depuis longtemps.',
    },
    'casa-matons-muchachito-vicente': {
      subtitle: 'Fête de fin d’année dans la Sexta Sección',
      category: 'Gastronomie et musique',
      neighborhood: 'Sexta Sección, Ville de Mendoza',
      description:
        'Dernier rendez-vous de l’année de muchachito Vicente à Mendoza : petits sandwichs, bar à mocktails et cocktails aux sodas naturels, céramiques de Micaela Santos et musique live.',
    },
    'ale-castro-el-atico': {
      subtitle: 'Soirée électro à El Ático',
      category: 'Électro',
      description: 'Ale Castro se produit à El Ático Club avec un set énergique, au plus près du public, pour danser toute la nuit.',
      priceNote: 'Réservé aux plus de 21 ans',
    },
    'juan-elvadin-el-atico': {
      subtitle: 'Soirée électro à El Ático',
      category: 'Électro',
      description: 'Juan Elvadin apporte à El Ático un set de musique électronique pour une nuit de danse.',
      priceNote: 'Réservé aux plus de 21 ans',
    },
    'victor-ruiz-el-atico': {
      subtitle: 'Noël à El Ático',
      category: 'Électro',
      description: 'Un Noël pour danser ensemble à El Ático Club, avec Victor Ruiz et Tao Andra.',
    },
  },
  stories: {
    'semana-cocina-italiana': {
      headline: 'Une semaine pour manger à l’italienne en ville',
      teaser:
        'Pâtes maison, pizzas, risottos et gnocchis dans 22 restaurants : voici comment se vit la onzième édition, jusqu’à dimanche.',
      body: [
        'Jusqu’au dimanche 6 décembre, la Ville de Mendoza enfile son tablier. La 11e Semaine de la cuisine italienne réunit 22 restaurants participants qui ajoutent à leur carte des plats et des menus conçus pour l’occasion.',
        'L’offre va du classique au fait maison : pâtes fraîches du jour, pizzas, risottos et gnocchis, avec des options pour tous les goûts et tous les budgets. D’après la publication, les prix commencent à 7 000 ARS.',
        'Plus qu’un festival gastronomique, la semaine célèbre une tradition devenue partie intégrante de l’identité mendocine : la cuisine italienne arrivée avec l’immigration et aujourd’hui présente sur la table de nombreuses familles.',
        'Pour savoir quels restaurants participent, la publication de l’événement renvoie au compte Instagram de la Culture et du Tourisme de la Ville de Mendoza.',
      ],
    },
    brindemos: {
      headline: 'Un toast chargé d’histoire au cœur de la ville',
      teaser: 'Une visite guidée sur les origines du vin de Mendoza qui se termine, comme il se doit, un verre à la main.',
      body: [
        'Brindemos (« Trinquons ») est une proposition de la Ville de Mendoza pour les visiteurs comme pour les habitants, autour de ce qui représente le mieux la province : la culture du vin.',
        'Le point de départ est la Terraza Jardín Mirador Arq. Gerardo Andía, un belvédère d’où l’on lit l’histoire de la ville et les premiers pas de la viticulture dans la région. Le parcours passe par l’emplacement de l’ancienne ferme agronomique et de la première école de vinification de la province, aujourd’hui connue sous le nom de La Enoteca.',
        'Il se termine à la Sala del Vino (9 de Julio 500), un espace conçu comme un hommage au vin, où la visite s’achève par un toast.',
        'Départs du mercredi au vendredi à midi, jusqu’au 18 décembre. La visite dure une heure, est réservée aux plus de 18 ans et se réserve sur Entradaweb, avec des tarifs différents pour les habitants de Mendoza, les visiteurs argentins et les visiteurs étrangers.',
      ],
    },
    'walking-tour-sanmartiniano-03-12': balladeFondation,
    'walking-tour-sanmartiniano-17-12': balladeFondation,
    'walking-tour-sanmartiniano-10-12': {
      headline: 'De l’Alameda au drapeau des Andes',
      teaser:
        'Le circuit de la Ville nouvelle parcourt à pied les lieux sanmartiniens et se termine devant le drapeau de l’Armée des Andes.',
      body: [
        'Mendoza fut la base d’où San Martín organisa l’Armée des Andes, et une grande partie de cette histoire peut encore se découvrir à pied. C’est l’idée du Free Walking Tour Sanmartiniano.',
        'Le circuit de la Ville nouvelle commence au Museo Casa de San Martín et continue par le Paseo Alameda, la Plaza San Martín, le musée Pasado Cuyano et le Parlement de Mendoza. Il se termine au Mémorial du drapeau de l’Armée des Andes.',
        'La visite est gratuite et fait partie du Pasaporte Sanmartiniano de la ville. L’entrée des musées Pasado Cuyano et Histórico General San Martín est payante.',
        'Pour s’inscrire ou poser des questions, la publication de l’événement renvoie au compte Instagram de la Culture et du Tourisme de la Ville de Mendoza.',
      ],
    },
    'pop-pez-de-montana': {
      headline: 'Deux cuisines se retrouvent dans la vallée de l’Uco',
      teaser: 'Pez de Montaña et Auténtico organisent un pop-up gastronomique à Tunuyán avec plusieurs propositions à goûter.',
      body: [
        'À Tunuyán, au cœur de la vallée de l’Uco, deux enseignes gastronomiques s’associent le temps d’une journée : Pez de Montaña accueille Auténtico pour un pop-up avec plusieurs propositions à goûter.',
        'Rendez-vous chez Pez de Montaña, à l’angle des rues San Martín et Aristóbulo del Valle, à partir de midi.',
        'Le menu et les prix n’ont pas été publiés : pour réserver ou se renseigner, la publication de l’événement renvoie au compte Instagram de Pez de Montaña.',
      ],
    },
    'luciano-bertoldi-ramal': {
      headline: 'Afterwork en DJ set au Ramal',
      teaser: 'Luciano Bertoldi aux platines et un happy hour sur une sélection de cocktails jusqu’à 21 h.',
      body: [
        'Le Ramal Club remplit son mois de décembre de musique et de gastronomie, et l’une des dates revient à Luciano Bertoldi, qui joue un DJ set à partir de 19 h.',
        'Au programme également, un happy hour sur une sélection de cocktails jusqu’à 21 h : une bonne excuse pour couper la semaine de bonne heure en centre-ville.',
        'Les prix et les modalités d’entrée n’ont pas été publiés ; pour se renseigner, la publication de l’événement renvoie au compte Instagram du Ramal Club.',
      ],
    },
    'collage-vino': {
      headline: 'Découper, coller et rêver l’année prochaine',
      teaser: 'Un atelier de collage pour créer votre vision board, avec un verre de vin et un DJ tropical house en fond sonore.',
      body: [
        'La fin de l’année est le moment des bilans, mais aussi celui de penser à ce que l’on veut pour la suite. Collage & Vin propose de le faire avec les mains : une soirée pour créer un vision board avec des découpages, des images, des mots et des idées.',
        'C’est une nouvelle édition de Desenchufate en Rumano. Le matériel est fourni et l’entrée comprend un verre de vin rouge ou blanc, au choix, pendant qu’un DJ joue de la tropical house en live.',
        'Ça se passe à El Rumano Café (Arístides Villanueva 521), de 19 h 30 à 22 h. Le tarif est de 12 000 ARS par personne et les places sont limitées : inscription via le compte Instagram de Desenchufate.',
      ],
    },
    'puesta-coral': {
      headline: '« Mujeres argentinas », portée par les voix des écoles publiques',
      teaser:
        'L’UNCuyo et quatre chorales d’écoles artistiques rendent hommage à l’œuvre d’Ariel Ramírez et Félix Luna. Entrée libre.',
      body: [
        '« Mujeres argentinas », l’œuvre d’Ariel Ramírez et Félix Luna qui fait le portrait de femmes de l’histoire argentine et que Mercedes Sosa a rendue inoubliable, résonne de nouveau à Mendoza dans une version chorale avec piano.',
        'Les arrangements sont des créations originales de l’Atelier de versions chorales de la Faculté des arts et du design de l’UNCuyo. Sur scène : la chorale Camino del Inca, la chorale Tribu Huenta, l’Ensemble vocal Tupungato et la chorale Ana María Caroli, des Escuelas Artísticas Vocacionales, accompagnées de professeurs de musique et d’invités.',
        'Au-delà de la musique, le spectacle met en valeur les écoles artistiques publiques et gratuites comme lieux de formation, de création collective et d’intégration.',
        'Rendez-vous à 21 h à la Sala Elina Alba (angle España et Gutiérrez, centre-ville), entrée libre.',
      ],
    },
    'doppel-gangs-oye-bar': {
      headline: 'Mendoza inaugure son premier listening bar',
      teaser:
        'Le Oye Bar ouvre à Chacras de Coria avec Doppel Gangs, le nouveau projet de Simón Saieg entre musique, production et art.',
      body: [
        'Les listening bars sont nés comme des bars pensés pour écouter la musique avec attention, avec un bon son et des vinyles sur la platine. Le Oye Bar, à Chacras de Coria, se présente comme le premier de Mendoza et ouvre ses portes cette semaine.',
        'Pour l’occasion, il accueille Simón Saieg avec Doppel Gangs, une nouvelle étape où il mêle musique, production et art, après des projets comme Perras On The Beach et Simón Poxyran. La soirée promet des DJ sets et des rythmes variés.',
        'Rendez-vous à 21 h 30 au Viamonte 5224, Chacras de Coria, entrée libre. Pour toute question, la publication de l’événement renvoie au compte Instagram du Oye Bar.',
      ],
    },
    'abel-pintos-arena-maipu': {
      headline: 'Abel Pintos revient à Mendoza avec un nouveau spectacle',
      teaser: 'Avec le Buenaventura Tour 2026, il mêle ses chansons les plus récentes à des classiques qu’il ne jouait plus en live depuis un moment.',
      body: [
        'Après la tournée qui a célébré ses 30 ans de carrière, Abel Pintos reprend la route avec quelque chose de différent : le Buenaventura Tour 2026, un spectacle construit de zéro.',
        'La setlist associe ses dernières sorties à des chansons très connues qu’il n’avait plus interprétées en live depuis longtemps : il y a donc de la place pour la nouveauté comme pour chanter en chœur.',
        'La date mendocine a lieu à l’Arena Maipú, à 22 h. Les billets sont en vente sur Ticketek.',
      ],
    },
    'casa-matons-muchachito-vicente': {
      headline: 'Un adieu à l’année avec sandwichs et musique',
      teaser:
        'muchachito Vicente termine son année à Mendoza à la Casa Matons, avec bar à cocktails, céramiques et musique live.',
      body: [
        'La Casa Matons, dans le quartier de la Sexta Sección, est le lieu choisi par muchachito Vicente pour son dernier rendez-vous de l’année à Mendoza : un dimanche pour manger, boire un verre et dire au revoir à l’année entre amis.',
        'Vicente prépare des petits sandwichs et un bar propose des mocktails et des cocktails à base de sodas naturels au gingembre et au citron. Il y aura aussi les céramiques de Micaela Santos et la musique live de MOXOXOXOXO.',
        'C’est le dimanche 6 décembre à 19 h, au Cayetano Silva 2431. Pour se renseigner ou réserver, la publication de l’événement renvoie au compte Instagram de la Casa Matons.',
      ],
    },
    'ale-castro-el-atico': {
      headline: 'Une nuit à ne pas quitter la piste',
      teaser: 'Ale Castro arrive à El Ático Club avec un set plein d’énergie, au plus près du public.',
      body: [
        'El Ático Club, à Luján de Cuyo, ajoute une nouvelle soirée de musique électronique à son mois de décembre, cette fois avec Ale Castro.',
        'Au programme, un set plein d’énergie et une connexion directe avec la piste : une de ces nuits faites pour danser du début à la fin.',
        'C’est le samedi 12 décembre, réservé aux plus de 21 ans. Les billets sont disponibles sur Venti.',
      ],
    },
    'juan-elvadin-el-atico': {
      headline: 'Électro intense à Luján de Cuyo',
      teaser: 'Juan Elvadin se produit à El Ático Club avec un set intense, fait pour danser.',
      body: [
        'Décembre continue à El Ático Club avec Juan Elvadin, qui propose un set intense de musique électronique.',
        'Une session pensée pour danser, dans le club du Cerro Aconcagua, à Luján de Cuyo.',
        'C’est le vendredi 18 décembre, réservé aux plus de 21 ans. Les billets sont en vente sur Venti.',
      ],
    },
    'victor-ruiz-el-atico': {
      headline: 'Un Noël pour danser',
      teaser: 'El Ático Club propose de passer la nuit du 24 sur la piste, avec Victor Ruiz, Tao Andra et un toast partagé.',
      body: [
        'Pour celles et ceux qui préfèrent fêter Noël en dansant, El Ático Club organise une soirée spéciale avec Victor Ruiz et Tao Andra.',
        'L’idée est simple : trinquer ensemble et prolonger la fête sur la piste.',
        'C’est le jeudi 24 décembre à El Ático Club, à Luján de Cuyo. Les billets sont disponibles sur Venti.',
      ],
    },
  },
};
