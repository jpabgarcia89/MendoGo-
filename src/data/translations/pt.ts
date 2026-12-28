import type { EventStory } from '../stories';
import type { ContentPack } from './types';

const walkingFundacional: EventStory = {
  headline: 'Caminhar pela Mendoza que San Martín conheceu',
  teaser:
    'Um passeio gratuito pelo Distrito Fundacional, entre igrejas, museus e a história da água que tornou a cidade possível.',
  body: [
    'Mendoza tem uma relação muito especial com o General José de San Martín: daqui ele governou a região de Cuyo e preparou o Exército dos Andes antes de atravessar a cordilheira. O Free Walking Tour Sanmartiniano propõe percorrer a pé os lugares que guardam essa história.',
    'O circuito do Distrito Fundacional sai do Museo Casa de San Martín (Corrientes 343) e passa pela Igreja de Nuestra Señora de la Merced, pelo Museo del Área Fundacional e pelo Museo Histórico General San Martín. O encerramento é no Departamento General de Irrigación, com seu Centro de Interpretação da Cultura da Água: uma ótima forma de entender como os canais e as valas de irrigação deram vida à cidade.',
    'A caminhada faz parte do Pasaporte Sanmartiniano da Cidade de Mendoza, uma iniciativa para valorizar esses lugares e incentivar o turismo cultural. Os passeios são às quintas-feiras, às 10h, e são gratuitos.',
    'Para se inscrever ou tirar dúvidas, a publicação do evento leva ao Instagram de Cultura e Turismo da Cidade de Mendoza.',
  ],
};

export const pt: ContentPack = {
  places: {
    'Ciudad de Mendoza': 'Cidade de Mendoza',
    'Luján de Cuyo': 'Luján de Cuyo',
    Maipú: 'Maipú',
  },
  events: {
    'semana-cocina-italiana': {
      title: '11ª Semana da Cozinha Italiana',
      subtitle: '22 restaurantes da Cidade de Mendoza',
      category: 'Cozinha italiana',
      venue: 'Restaurantes participantes',
      description:
        'Durante uma semana, 22 restaurantes da Cidade de Mendoza incluem pratos e menus de cozinha italiana, com opções para todos os bolsos.',
    },
    brindemos: {
      subtitle: 'Visita guiada e brinde na Sala del Vino',
      category: 'Vinho',
      description:
        'Passeio guiado de uma hora pela Terraza Jardín Mirador Arq. Gerardo Andía que termina com um brinde na Sala del Vino. De quarta a sexta, até 18 de dezembro. Para maiores de 18 anos.',
      priceNote: 'Moradores de Mendoza ARS 6.500 · Argentinos ARS 8.450 · Estrangeiros ARS 9.750',
    },
    'walking-tour-sanmartiniano-03-12': {
      subtitle: 'Circuito Distrito Fundacional',
      category: 'Visita guiada',
      description:
        'Passeio guiado e gratuito pelos lugares mais importantes ligados ao General San Martín, parte do Pasaporte Sanmartiniano da cidade. Saída do Museo Casa de San Martín.',
    },
    'walking-tour-sanmartiniano-10-12': {
      subtitle: 'Circuito Cidade Nova',
      category: 'Visita guiada',
      description:
        'Passeio guiado e gratuito pelos lugares sanmartinianos da Cidade Nova, parte do Pasaporte Sanmartiniano. O tour é gratuito; a entrada nos museus Pasado Cuyano e Histórico General San Martín é paga à parte.',
    },
    'walking-tour-sanmartiniano-17-12': {
      subtitle: 'Circuito Distrito Fundacional',
      category: 'Visita guiada',
      description:
        'Passeio guiado e gratuito pelos lugares mais importantes ligados ao General San Martín, parte do Pasaporte Sanmartiniano da cidade. Saída do Museo Casa de San Martín.',
    },
    'pop-pez-de-montana': {
      subtitle: 'Encontro gastronômico no Vale de Uco',
      category: 'Gastronomia',
      neighborhood: 'Tunuyán, Vale de Uco',
      description: 'Duas marcas se unem para um dia gastronômico com várias opções para provar em Tunuyán.',
    },
    'luciano-bertoldi-ramal': {
      title: 'Luciano Bertoldi no Ramal',
      subtitle: 'DJ set e happy hour',
      category: 'DJ set',
      description: 'DJ set de Luciano Bertoldi no Ramal, com gastronomia e happy hour em drinks selecionados até as 21h.',
    },
    'collage-vino': {
      title: 'Colagem & Vinho',
      subtitle: 'Oficina de vision board no El Rumano',
      category: 'Oficina',
      description:
        'Oficina de colagem para montar o seu vision board do próximo ano com recortes, imagens e palavras, com DJ ao vivo. Das 19h30 às 22h. Vagas limitadas.',
      priceNote: 'Inclui materiais e uma taça de vinho',
    },
    'puesta-coral': {
      title: 'Apresentação coral',
      subtitle: 'UNCuyo e Escuelas Artísticas Vocacionales',
      category: 'Coral',
      description:
        'Arranjos da Oficina de Versões Corais da Faculdade de Artes e Design (UNCuyo) com quatro corais de escolas públicas e piano, em homenagem a uma obra emblemática da música argentina.',
    },
    'doppel-gangs-oye-bar': {
      subtitle: 'Simón Saieg no Oye Bar',
      category: 'Listening bar',
      description:
        'O primeiro listening bar de Mendoza recebe Simón Saieg com Doppel Gangs, seu novo projeto entre música, produção e arte.',
    },
    'abel-pintos-arena-maipu': {
      subtitle: 'Buenaventura Tour 2026',
      category: 'Show',
      description:
        'Abel Pintos chega a Mendoza com a Buenaventura Tour 2026: um show novo, com canções recentes e clássicos que ele não tocava ao vivo havia tempo.',
    },
    'casa-matons-muchachito-vicente': {
      subtitle: 'Despedida do ano na Sexta Sección',
      category: 'Gastronomia e música',
      neighborhood: 'Sexta Sección, Cidade de Mendoza',
      description:
        'Último encontro do ano de muchachito Vicente em Mendoza: sanduichinhos, bar de mocktails e coquetéis com refrigerantes naturais, cerâmica de Micaela Santos e música ao vivo.',
    },
    'ale-castro-el-atico': {
      subtitle: 'Noite eletrônica no El Ático',
      category: 'Eletrônica',
      description: 'Ale Castro se apresenta no El Ático Club com um set enérgico e próximo da pista, feito para dançar a noite toda.',
      priceNote: 'Para maiores de 21 anos',
    },
    'juan-elvadin-el-atico': {
      subtitle: 'Noite eletrônica no El Ático',
      category: 'Eletrônica',
      description: 'Juan Elvadin leva ao El Ático um set de música eletrônica para uma noite de dança.',
      priceNote: 'Para maiores de 21 anos',
    },
    'victor-ruiz-el-atico': {
      subtitle: 'Natal no El Ático',
      category: 'Eletrônica',
      description: 'Um Natal para dançar em comunidade no El Ático Club, com Victor Ruiz e Tao Andra.',
    },
  },
  stories: {
    'semana-cocina-italiana': {
      headline: 'Uma semana para comer à italiana na cidade',
      teaser:
        'Massas caseiras, pizzas, risotos e nhoques em 22 restaurantes: assim é a 11ª edição, até domingo.',
      body: [
        'Até domingo, 6 de dezembro, a Cidade de Mendoza veste o avental. A 11ª Semana da Cozinha Italiana reúne 22 restaurantes participantes, que incluem pratos e menus pensados para a ocasião.',
        'A proposta vai do clássico ao caseiro: massas feitas no dia, pizzas, risotos e nhoques, com opções para diferentes gostos e bolsos. Segundo a publicação, os preços começam em ARS 7.000.',
        'Mais do que um festival gastronômico, a semana celebra uma tradição que se tornou parte da identidade mendocina: a cozinha italiana que chegou com a imigração e hoje está na mesa de muitas famílias.',
        'Para saber quais restaurantes participam, a publicação do evento remete ao Instagram de Cultura e Turismo da Cidade de Mendoza.',
      ],
    },
    brindemos: {
      headline: 'Um brinde com história no coração da cidade',
      teaser: 'Um passeio guiado pelas origens do vinho mendocino que termina, como deve ser, com uma taça na mão.',
      body: [
        'Brindemos (“Vamos brindar”) é uma proposta da Cidade de Mendoza para turistas e moradores em torno do que melhor representa a província: a cultura do vinho.',
        'O ponto de partida é a Terraza Jardín Mirador Arq. Gerardo Andía, um mirante de onde se lê a história da cidade e os primeiros passos da vitivinicultura na região. O percurso passa pelo lugar onde funcionaram a antiga quinta agronômica e a primeira Bodega Escola da província, hoje conhecida como La Enoteca.',
        'O final é na Sala del Vino (9 de Julio 500), um espaço criado como homenagem ao vinho, onde a visita termina com um brinde.',
        'Há saídas de quarta a sexta ao meio-dia, até 18 de dezembro. A visita dura uma hora, é para maiores de 18 anos e os ingressos são reservados pela Entradaweb, com valores diferentes para moradores de Mendoza, visitantes argentinos e estrangeiros.',
      ],
    },
    'walking-tour-sanmartiniano-03-12': walkingFundacional,
    'walking-tour-sanmartiniano-17-12': walkingFundacional,
    'walking-tour-sanmartiniano-10-12': {
      headline: 'Da Alameda à bandeira dos Andes',
      teaser:
        'O circuito Cidade Nova percorre a pé os lugares sanmartinianos e termina diante da bandeira do Exército dos Andes.',
      body: [
        'Mendoza foi a base de onde San Martín organizou o Exército dos Andes, e boa parte dessa história ainda pode ser percorrida a pé. Essa é a ideia do Free Walking Tour Sanmartiniano.',
        'O circuito Cidade Nova começa no Museo Casa de San Martín e segue pelo Paseo Alameda, pela Plaza San Martín, pelo museu Pasado Cuyano e pela Legislatura de Mendoza. O encerramento é no Memorial da Bandeira do Exército dos Andes.',
        'O passeio é gratuito e faz parte do Pasaporte Sanmartiniano da cidade. A entrada nos museus Pasado Cuyano e Histórico General San Martín é paga à parte.',
        'Para se inscrever ou tirar dúvidas, a publicação do evento leva ao Instagram de Cultura e Turismo da Cidade de Mendoza.',
      ],
    },
    'pop-pez-de-montana': {
      headline: 'Duas cozinhas se encontram no Vale de Uco',
      teaser: 'Pez de Montaña e Auténtico montam um pop-up gastronômico em Tunuyán com várias opções para provar.',
      body: [
        'Em Tunuyán, no coração do Vale de Uco, duas marcas gastronômicas se unem por um dia: o Pez de Montaña recebe o Auténtico num pop-up com várias opções para provar.',
        'O encontro é no Pez de Montaña, na esquina da San Martín com a Aristóbulo del Valle, a partir do meio-dia.',
        'O cardápio e os preços não foram publicados: para reservar ou perguntar, a publicação do evento leva ao Instagram do Pez de Montaña.',
      ],
    },
    'luciano-bertoldi-ramal': {
      headline: 'Happy hour com DJ set no Ramal',
      teaser: 'Luciano Bertoldi comanda a música e tem happy hour em drinks selecionados até as 21h.',
      body: [
        'O Ramal Club preenche o seu dezembro com música e gastronomia, e uma das datas é de Luciano Bertoldi, que se apresenta com um DJ set a partir das 19h.',
        'O programa inclui happy hour em drinks selecionados até as 21h: uma boa desculpa para dar uma pausa na semana mais cedo, no centro.',
        'Os preços e a forma de entrada não foram publicados; para perguntar, a publicação do evento leva ao Instagram do Ramal Club.',
      ],
    },
    'collage-vino': {
      headline: 'Recortar, colar e sonhar o próximo ano',
      teaser: 'Uma oficina de colagem para montar o seu vision board, com uma taça de vinho e DJ de tropical house ao fundo.',
      body: [
        'Fim de ano é hora de balanço, mas também de pensar no que queremos para o que vem. Colagem & Vinho propõe fazer isso com as mãos: uma tarde para montar um vision board com recortes, imagens, palavras e ideias.',
        'É uma nova edição do Desenchufate en Rumano. Os materiais estão incluídos e a entrada vem com uma taça de vinho tinto ou branco, à escolha, enquanto um DJ toca tropical house ao vivo.',
        'É no El Rumano Café (Arístides Villanueva 521), das 19h30 às 22h. Custa ARS 12.000 por pessoa e as vagas são limitadas: a inscrição é pelo Instagram do Desenchufate.',
      ],
    },
    'puesta-coral': {
      headline: '“Mujeres argentinas” nas vozes das escolas públicas',
      teaser:
        'A UNCuyo e quatro corais de escolas artísticas homenageiam a obra de Ariel Ramírez e Félix Luna, com entrada gratuita.',
      body: [
        '“Mujeres argentinas”, a obra de Ariel Ramírez e Félix Luna que retrata mulheres da história do país e que Mercedes Sosa tornou inesquecível, volta a soar em Mendoza em versão coral e com piano.',
        'Os arranjos são originais da Oficina de Versões Corais da Faculdade de Artes e Design da UNCuyo. No palco estarão o Coral Camino del Inca, o Coral Tribu Huenta, o Ensemble Vocal Tupungato e o Coral Ana María Caroli, das Escuelas Artísticas Vocacionales, junto com professores de música e convidados.',
        'Além da música, a apresentação valoriza as escolas artísticas públicas e gratuitas como espaços de formação, criação coletiva e integração.',
        'É às 21h na Sala Elina Alba (España e Gutiérrez, centro) e a entrada é gratuita.',
      ],
    },
    'doppel-gangs-oye-bar': {
      headline: 'Mendoza estreia o seu primeiro listening bar',
      teaser:
        'O Oye Bar abre em Chacras de Coria com Doppel Gangs, o novo projeto de Simón Saieg entre música, produção e arte.',
      body: [
        'Os listening bars nasceram como bares pensados para ouvir música com atenção, com bom som e discos na vitrola. O Oye Bar, em Chacras de Coria, se apresenta como o primeiro de Mendoza e abre as portas nesta semana.',
        'Para a ocasião recebe Simón Saieg com Doppel Gangs, uma nova fase em que ele cruza música, produção e arte, depois de projetos como Perras On The Beach e Simón Poxyran. A noite promete DJ sets e ritmos variados.',
        'É às 21h30 na Viamonte 5224, Chacras de Coria, com entrada gratuita. Em caso de dúvidas, a publicação do evento leva ao Instagram do Oye Bar.',
      ],
    },
    'abel-pintos-arena-maipu': {
      headline: 'Abel Pintos volta a Mendoza com um show novo',
      teaser: 'Com a Buenaventura Tour 2026 ele mistura suas canções mais recentes com clássicos que não tocava ao vivo havia tempo.',
      body: [
        'Depois da turnê com que celebrou seus 30 anos de carreira, Abel Pintos volta à estrada com algo diferente: a Buenaventura Tour 2026, um show montado do zero.',
        'O repertório combina seus lançamentos mais recentes com canções muito conhecidas que ele não interpretava ao vivo havia tempo, então há espaço tanto para o novo quanto para cantar junto.',
        'A data em Mendoza é na Arena Maipú, às 22h. Os ingressos são vendidos pela Ticketek.',
      ],
    },
    'casa-matons-muchachito-vicente': {
      headline: 'Uma despedida de ano com sanduichinhos e música',
      teaser:
        'muchachito Vicente encerra o ano em Mendoza na Casa Matons, com bar de coquetéis, cerâmica e música ao vivo.',
      body: [
        'A Casa Matons, no bairro Sexta Sección, é o lugar escolhido por muchachito Vicente para o seu último encontro do ano em Mendoza: um domingo para comer, tomar algo e se despedir do ano entre amigos.',
        'Vicente prepara sanduichinhos e há um bar de mocktails e coquetéis feitos com refrigerantes naturais de gengibre e limão. Também participam as peças de cerâmica de Micaela Santos e a música ao vivo de MOXOXOXOXO.',
        'É no domingo, 6 de dezembro, às 19h, na Cayetano Silva 2431. Para perguntar ou reservar, a publicação do evento leva ao Instagram da Casa Matons.',
      ],
    },
    'ale-castro-el-atico': {
      headline: 'Uma noite para não sair da pista',
      teaser: 'Ale Castro chega ao El Ático Club com um set cheio de energia e muito próximo do público.',
      body: [
        'O El Ático Club, em Luján de Cuyo, soma mais uma noite de música eletrônica ao seu dezembro, desta vez com Ale Castro.',
        'A proposta é um set com muita energia e uma conexão direta com a pista: daquelas noites feitas para dançar do começo ao fim.',
        'É no sábado, 12 de dezembro, para maiores de 21 anos. Os ingressos estão na Venti.',
      ],
    },
    'juan-elvadin-el-atico': {
      headline: 'Eletrônica intensa em Luján de Cuyo',
      teaser: 'Juan Elvadin se apresenta no El Ático Club com um set intenso, feito para dançar.',
      body: [
        'Dezembro continua no El Ático Club com Juan Elvadin, que traz um set intenso de música eletrônica.',
        'É uma sessão pensada para dançar, no clube do Cerro Aconcagua, em Luján de Cuyo.',
        'É na sexta-feira, 18 de dezembro, para maiores de 21 anos. Os ingressos são vendidos pela Venti.',
      ],
    },
    'victor-ruiz-el-atico': {
      headline: 'Um Natal para dançar',
      teaser: 'O El Ático Club propõe passar a noite do dia 24 na pista, com Victor Ruiz, Tao Andra e um brinde em comunidade.',
      body: [
        'Para quem prefere comemorar o Natal dançando, o El Ático Club prepara uma noite especial com Victor Ruiz e Tao Andra.',
        'A ideia é simples: brindar em comunidade e continuar a celebração na pista.',
        'É na quinta-feira, 24 de dezembro, no El Ático Club, em Luján de Cuyo. Os ingressos estão na Venti.',
      ],
    },
  },
};
