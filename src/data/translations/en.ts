import type { EventStory } from '../stories';
import type { ContentPack } from './types';

const walkingFoundational: EventStory = {
  headline: 'Walk the Mendoza that San Martín knew',
  teaser:
    'A free walking tour of the Foundational District, among churches, museums and the story of the water that made the city possible.',
  body: [
    'Mendoza has a very special bond with General José de San Martín: he governed the Cuyo region from here and prepared the Army of the Andes before crossing the mountains. The Free Walking Tour Sanmartiniano invites you to explore on foot the places that keep that history alive.',
    'The Foundational District route starts at the Museo Casa de San Martín (Corrientes 343) and passes the Church of Nuestra Señora de la Merced, the Museo del Área Fundacional and the Museo Histórico General San Martín. It ends at the Departamento General de Irrigación and its Water Culture Interpretation Centre: a great way to understand how canals and irrigation ditches brought the city to life.',
    'The walk is part of Mendoza City’s Pasaporte Sanmartiniano, an initiative to showcase these sites and promote cultural tourism. Tours run on Thursdays at 10 am and are free of charge.',
    'To sign up or ask questions, the event listing links to the Instagram account of Mendoza City’s Culture and Tourism office.',
  ],
};

export const en: ContentPack = {
  places: {
    'Ciudad de Mendoza': 'Mendoza City',
    'Luján de Cuyo': 'Luján de Cuyo',
    Maipú: 'Maipú',
  },
  events: {
    'semana-cocina-italiana': {
      title: '11th Italian Cuisine Week',
      subtitle: '22 restaurants in Mendoza City',
      category: 'Italian food',
      venue: 'Participating restaurants',
      description:
        'For one week, 22 restaurants in Mendoza City add Italian dishes and set menus, with options for every budget.',
    },
    brindemos: {
      subtitle: 'Guided tour and toast at the Sala del Vino',
      category: 'Wine',
      description:
        'A one-hour guided tour of the Terraza Jardín Mirador Arq. Gerardo Andía that ends with a toast at the Sala del Vino. Wednesday to Friday, until December 18. Over 18s only.',
      priceNote: 'Mendoza residents ARS 6,500 · Argentine residents ARS 8,450 · Foreign visitors ARS 9,750',
    },
    'walking-tour-sanmartiniano-03-12': {
      subtitle: 'Foundational District route',
      category: 'Guided tour',
      description:
        'A free guided walk through the most important sites linked to General San Martín, part of the city’s Pasaporte Sanmartiniano. It departs from the Museo Casa de San Martín.',
    },
    'walking-tour-sanmartiniano-10-12': {
      subtitle: 'New City route',
      category: 'Guided tour',
      description:
        'A free guided walk through the San Martín sites of the New City, part of the Pasaporte Sanmartiniano. The tour is free; admission to the Pasado Cuyano and Histórico General San Martín museums is paid separately.',
    },
    'walking-tour-sanmartiniano-17-12': {
      subtitle: 'Foundational District route',
      category: 'Guided tour',
      description:
        'A free guided walk through the most important sites linked to General San Martín, part of the city’s Pasaporte Sanmartiniano. It departs from the Museo Casa de San Martín.',
    },
    'pop-pez-de-montana': {
      subtitle: 'Food pop-up in the Uco Valley',
      category: 'Food',
      neighborhood: 'Tunuyán, Uco Valley',
      description: 'Two local brands team up for a day of food with plenty of options to try in Tunuyán.',
    },
    'luciano-bertoldi-ramal': {
      title: 'Luciano Bertoldi at Ramal',
      subtitle: 'DJ set and happy hour',
      category: 'DJ set',
      description: 'Luciano Bertoldi plays a DJ set at Ramal, with food and happy hour on selected drinks until 9 pm.',
    },
    'collage-vino': {
      title: 'Collage & Wine',
      subtitle: 'Vision board workshop at El Rumano',
      category: 'Workshop',
      description:
        'A collage workshop to build your vision board for next year with cut-outs, images and words, with a live DJ. From 7:30 pm to 10 pm. Limited places.',
      priceNote: 'Includes materials and a glass of wine',
    },
    'puesta-coral': {
      title: 'Choral performance',
      subtitle: 'UNCuyo and the Escuelas Artísticas Vocacionales',
      category: 'Choir',
      description:
        'Arrangements by the Choral Versions Workshop of UNCuyo’s Faculty of Arts and Design, performed with four public-school choirs and piano, in tribute to a landmark work of Argentine music.',
    },
    'doppel-gangs-oye-bar': {
      subtitle: 'Simón Saieg at Oye Bar',
      category: 'Listening bar',
      description:
        'Mendoza’s first listening bar welcomes Simón Saieg with Doppel Gangs, his new project blending music, production and art.',
    },
    'abel-pintos-arena-maipu': {
      subtitle: 'Buenaventura Tour 2026',
      category: 'Concert',
      description:
        'Abel Pintos brings the Buenaventura Tour 2026 to Mendoza: a brand-new show with recent songs and classics he hadn’t played live in a long time.',
    },
    'casa-matons-muchachito-vicente': {
      subtitle: 'Year-end farewell in the Sexta Sección',
      category: 'Food & music',
      neighborhood: 'Sexta Sección, Mendoza City',
      description:
        'muchachito Vicente’s last get-together of the year in Mendoza: little sandwiches, a mocktail and cocktail bar with natural sodas, ceramics by Micaela Santos and live music.',
    },
    'ale-castro-el-atico': {
      subtitle: 'Electronic night at El Ático',
      category: 'Electronic',
      description: 'Ale Castro plays El Ático Club with an energetic set close to the crowd, made for dancing all night.',
      priceNote: 'Over 21s only',
    },
    'juan-elvadin-el-atico': {
      subtitle: 'Electronic night at El Ático',
      category: 'Electronic',
      description: 'Juan Elvadin brings an electronic music set to El Ático for a night of dancing.',
      priceNote: 'Over 21s only',
    },
    'victor-ruiz-el-atico': {
      subtitle: 'Christmas at El Ático',
      category: 'Electronic',
      description: 'A Christmas for dancing together at El Ático Club, with Victor Ruiz and Tao Andra.',
    },
  },
  stories: {
    'semana-cocina-italiana': {
      headline: 'A week of eating Italian-style in the city',
      teaser:
        'Homemade pasta, pizza, risotto and gnocchi in 22 restaurants: here’s how the eleventh edition unfolds, until Sunday.',
      body: [
        'Until Sunday, December 6, Mendoza City puts on its apron. The 11th Italian Cuisine Week brings together 22 participating restaurants that add special dishes and menus for the occasion.',
        'The offer ranges from the classics to the homemade: fresh pasta made that day, pizza, risotto and gnocchi, with options for different tastes and budgets. According to the listing, prices start at ARS 7,000.',
        'More than a food festival, the week celebrates a tradition that has become part of Mendoza’s identity: the Italian cooking that arrived with immigration and is now on many local families’ tables.',
        'To find out which restaurants take part, the event listing points to the Instagram account of Mendoza City’s Culture and Tourism office.',
      ],
    },
    brindemos: {
      headline: 'A toast with history in the heart of the city',
      teaser: 'A guided walk through the origins of Mendoza wine that ends, as it should, with a glass in hand.',
      body: [
        'Brindemos (“Let’s toast”) is a Mendoza City experience for visitors and locals alike, built around what best represents the province: its wine culture.',
        'It starts at the Terraza Jardín Mirador Arq. Gerardo Andía, a viewpoint from which you can read the city’s history and the first steps of winemaking in the region. The route passes the site of the old agricultural estate and the province’s first school winery, known today as La Enoteca.',
        'It ends at the Sala del Vino (9 de Julio 500), a space created as a tribute to wine, where the visit closes with a toast.',
        'Tours run Wednesday to Friday at noon, until December 18. The visit lasts one hour, is for over 18s, and tickets are booked through Entradaweb, with different prices for Mendoza residents, Argentine visitors and foreign visitors.',
      ],
    },
    'walking-tour-sanmartiniano-03-12': walkingFoundational,
    'walking-tour-sanmartiniano-17-12': walkingFoundational,
    'walking-tour-sanmartiniano-10-12': {
      headline: 'From the Alameda to the flag of the Andes',
      teaser:
        'The New City route covers the San Martín sites on foot and ends in front of the flag of the Army of the Andes.',
      body: [
        'Mendoza was the base from which San Martín organised the Army of the Andes, and much of that history can still be explored on foot. That is the idea behind the Free Walking Tour Sanmartiniano.',
        'The New City route starts at the Museo Casa de San Martín and continues along the Paseo Alameda, Plaza San Martín, the Pasado Cuyano museum and the Mendoza Legislature. It ends at the Memorial of the Flag of the Army of the Andes.',
        'The tour is free and is part of the city’s Pasaporte Sanmartiniano. Admission to the Pasado Cuyano and Histórico General San Martín museums is paid separately.',
        'To sign up or ask questions, the event listing links to the Instagram account of Mendoza City’s Culture and Tourism office.',
      ],
    },
    'pop-pez-de-montana': {
      headline: 'Two kitchens come together in the Uco Valley',
      teaser: 'Pez de Montaña and Auténtico host a food pop-up in Tunuyán with several dishes to try.',
      body: [
        'In Tunuyán, in the heart of the Uco Valley, two food brands join forces for one day: Pez de Montaña welcomes Auténtico for a pop-up with several options to try.',
        'It takes place at Pez de Montaña, on the corner of San Martín and Aristóbulo del Valle, from noon.',
        'The menu and prices have not been published: to book or ask, the event listing links to Pez de Montaña’s Instagram.',
      ],
    },
    'luciano-bertoldi-ramal': {
      headline: 'After-work DJ set at Ramal',
      teaser: 'Luciano Bertoldi is on the decks and there’s happy hour on selected drinks until 9 pm.',
      body: [
        'Ramal Club is filling its December with music and food, and one of the dates belongs to Luciano Bertoldi, who plays a DJ set from 7 pm.',
        'There’s also happy hour on selected drinks until 9 pm: a good excuse to break up the week early in the city centre.',
        'Prices and entry details have not been published; to ask, the event listing links to Ramal Club’s Instagram.',
      ],
    },
    'collage-vino': {
      headline: 'Cut, paste and dream up next year',
      teaser: 'A collage workshop to make your vision board, with a glass of wine and a tropical house DJ in the background.',
      body: [
        'The end of the year is a time for looking back, but also for thinking about what we want next. Collage & Wine suggests doing it by hand: an evening to build a vision board with cut-outs, images, words and ideas.',
        'It’s a new edition of Desenchufate en Rumano. Materials are included and the ticket comes with a glass of red or white wine, your choice, while a DJ plays tropical house live.',
        'It takes place at El Rumano Café (Arístides Villanueva 521), from 7:30 pm to 10 pm. It costs ARS 12,000 per person and places are limited: sign up through Desenchufate’s Instagram.',
      ],
    },
    'puesta-coral': {
      headline: '“Mujeres argentinas”, sung by public-school choirs',
      teaser:
        'UNCuyo and four choirs from public arts schools pay tribute to the work of Ariel Ramírez and Félix Luna. Free entry.',
      body: [
        '“Mujeres argentinas”, the work by Ariel Ramírez and Félix Luna that portrays women from Argentine history and that Mercedes Sosa made unforgettable, returns to Mendoza in a choral version with piano.',
        'The arrangements are original works by the Choral Versions Workshop of UNCuyo’s Faculty of Arts and Design. On stage: the Camino del Inca choir, the Tribu Huenta choir, the Tupungato Vocal Ensemble and the Ana María Caroli choir, from the Escuelas Artísticas Vocacionales, together with music teachers and guests.',
        'Beyond the music, the performance highlights free public arts schools as places for learning, collective creation and inclusion.',
        'It starts at 9 pm at the Sala Elina Alba (España and Gutiérrez, city centre) and entry is free.',
      ],
    },
    'doppel-gangs-oye-bar': {
      headline: 'Mendoza opens its first listening bar',
      teaser:
        'Oye Bar opens in Chacras de Coria with Doppel Gangs, Simón Saieg’s new project spanning music, production and art.',
      body: [
        'Listening bars began as bars designed for listening to music attentively, with great sound and records on the turntable. Oye Bar, in Chacras de Coria, presents itself as the first one in Mendoza and opens its doors this week.',
        'For the occasion it welcomes Simón Saieg with Doppel Gangs, a new chapter that crosses music, production and art, following projects such as Perras On The Beach and Simón Poxyran. The night promises DJ sets and a mix of rhythms.',
        'It starts at 9:30 pm at Viamonte 5224, Chacras de Coria, with free entry. For any questions, the event listing links to Oye Bar’s Instagram.',
      ],
    },
    'abel-pintos-arena-maipu': {
      headline: 'Abel Pintos returns to Mendoza with a new show',
      teaser: 'With the Buenaventura Tour 2026 he mixes his latest songs with classics he hadn’t played live in a while.',
      body: [
        'After the tour celebrating his 30-year career, Abel Pintos hits the road with something different: the Buenaventura Tour 2026, a show built from scratch.',
        'The setlist combines his most recent releases with well-known songs he hadn’t performed live in a long time, so there’s room both for the new material and for singing along.',
        'The Mendoza date is at the Arena Maipú, at 10 pm. Tickets are sold through Ticketek.',
      ],
    },
    'casa-matons-muchachito-vicente': {
      headline: 'A year-end farewell with sandwiches and music',
      teaser:
        'muchachito Vicente wraps up his year in Mendoza at Casa Matons, with a cocktail bar, ceramics and live music.',
      body: [
        'Casa Matons, in the Sexta Sección neighbourhood, is where muchachito Vicente chose to hold his last get-together of the year in Mendoza: a Sunday to eat, have a drink and say goodbye to the year with friends.',
        'Vicente makes little sandwiches, and there’s a bar with mocktails and cocktails made with natural ginger and lemon sodas. There will also be ceramics by Micaela Santos and live music by MOXOXOXOXO.',
        'It’s on Sunday, December 6, at 7 pm, at Cayetano Silva 2431. To ask or book, the event listing links to Casa Matons’ Instagram.',
      ],
    },
    'ale-castro-el-atico': {
      headline: 'A night you won’t want to leave the dance floor',
      teaser: 'Ale Castro comes to El Ático Club with a high-energy set, right in tune with the crowd.',
      body: [
        'El Ático Club, in Luján de Cuyo, adds another night of electronic music to its December, this time with Ale Castro.',
        'Expect a set full of energy and a direct connection with the dance floor: one of those nights made for dancing from start to finish.',
        'It’s on Saturday, December 12, for over 21s. Tickets are available on Venti.',
      ],
    },
    'juan-elvadin-el-atico': {
      headline: 'Intense electronic music in Luján de Cuyo',
      teaser: 'Juan Elvadin plays El Ático Club with an intense set made for dancing.',
      body: [
        'December continues at El Ático Club with Juan Elvadin, who brings an intense set of electronic music.',
        'It’s a session made for dancing, at the club on Cerro Aconcagua, Luján de Cuyo.',
        'It’s on Friday, December 18, for over 21s. Tickets are sold on Venti.',
      ],
    },
    'victor-ruiz-el-atico': {
      headline: 'A Christmas made for dancing',
      teaser: 'El Ático Club invites you to spend Christmas Eve on the dance floor, with Victor Ruiz, Tao Andra and a toast together.',
      body: [
        'For those who’d rather celebrate Christmas dancing, El Ático Club is putting on a special night with Victor Ruiz and Tao Andra.',
        'The idea is simple: raise a glass together and keep the celebration going on the dance floor.',
        'It’s on Thursday, December 24, at El Ático Club, Luján de Cuyo. Tickets are available on Venti.',
      ],
    },
  },
};
