import { deckPalette } from '../theme';
import type { Concept, DeckDefinition, RegionCode, ResolvedCard, ResolvedDeck, SeenCards } from '../types';

const regionalWords: Concept[] = [
  {
    id: 'popcorn',
    defaultTerm: 'palomitas',
    terms: { PE: 'canchita', MX: 'palomitas', AR: 'pochoclo', CO: 'crispetas', CL: 'cabritas', VE: 'cotufas', ES: 'palomitas' },
  },
  {
    id: 'avocado',
    defaultTerm: 'aguacate',
    terms: { PE: 'palta', MX: 'aguacate', AR: 'palta', CO: 'aguacate', CL: 'palta', VE: 'aguacate', ES: 'aguacate' },
  },
  {
    id: 'straw',
    defaultTerm: 'pajita',
    terms: { PE: 'cañita', MX: 'popote', AR: 'sorbete', CO: 'pitillo', CL: 'bombilla', VE: 'pitillo', ES: 'pajita' },
  },
  {
    id: 'beans',
    defaultTerm: 'frijoles',
    terms: { PE: 'frejoles', MX: 'frijoles', AR: 'porotos', CO: 'fríjoles', CL: 'porotos', VE: 'caraotas', ES: 'alubias' },
  },
  {
    id: 'fridge',
    defaultTerm: 'refrigerador',
    terms: { PE: 'refrigeradora', MX: 'refrigerador', AR: 'heladera', CO: 'nevera', CL: 'refrigerador', VE: 'nevera', ES: 'nevera' },
  },
  {
    id: 'tshirt',
    defaultTerm: 'camiseta',
    terms: { PE: 'polo', MX: 'playera', AR: 'remera', CO: 'camiseta', CL: 'polera', VE: 'franela', ES: 'camiseta' },
  },
  {
    id: 'pen',
    defaultTerm: 'bolígrafo',
    terms: { PE: 'lapicero', MX: 'pluma', AR: 'birome', CO: 'esfero', CL: 'lápiz pasta', VE: 'bolígrafo', ES: 'bolígrafo' },
  },
  {
    id: 'corn',
    defaultTerm: 'maíz',
    terms: { PE: 'choclo', MX: 'elote', AR: 'choclo', CO: 'mazorca', CL: 'choclo', VE: 'jojoto', ES: 'maíz' },
  },
  {
    id: 'peanuts',
    defaultTerm: 'cacahuetes',
    terms: { PE: 'maní', MX: 'cacahuates', AR: 'maní', CO: 'maní', CL: 'maní', VE: 'maní', ES: 'cacahuetes' },
  },
  {
    id: 'peach',
    defaultTerm: 'melocotón',
    terms: { PE: 'durazno', MX: 'durazno', AR: 'durazno', CO: 'durazno', CL: 'durazno', VE: 'durazno', ES: 'melocotón' },
  },
  {
    id: 'cake',
    defaultTerm: 'pastel',
    terms: { PE: 'torta', MX: 'pastel', AR: 'torta', CO: 'torta', CL: 'torta', VE: 'torta', ES: 'tarta' },
  },
  {
    id: 'car',
    defaultTerm: 'coche',
    terms: { PE: 'carro', MX: 'coche', AR: 'auto', CO: 'carro', CL: 'auto', VE: 'carro', ES: 'coche' },
  },
  {
    id: 'apartment',
    defaultTerm: 'apartamento',
    terms: { PE: 'departamento', MX: 'departamento', AR: 'departamento', CO: 'apartamento', CL: 'departamento', VE: 'apartamento', ES: 'piso' },
  },
  {
    id: 'pool',
    defaultTerm: 'piscina',
    terms: { PE: 'piscina', MX: 'alberca', AR: 'pileta', CO: 'piscina', CL: 'piscina', VE: 'piscina', ES: 'piscina' },
  },
  {
    id: 'mop',
    defaultTerm: 'fregona',
    terms: { PE: 'trapeador', MX: 'trapeador', AR: 'trapo de piso', CO: 'trapero', CL: 'trapero', VE: 'coleto', ES: 'fregona' },
  },
  {
    id: 'baby-bottle',
    defaultTerm: 'biberón',
    terms: { PE: 'biberón', MX: 'mamila', AR: 'mamadera', CO: 'tetero', CL: 'mamadera', VE: 'tetero', ES: 'biberón' },
  },
  {
    id: 'juice',
    defaultTerm: 'jugo',
    terms: { PE: 'jugo', MX: 'jugo', AR: 'jugo', CO: 'jugo', CL: 'jugo', VE: 'jugo', ES: 'zumo' },
  },
  {
    id: 'sneakers',
    defaultTerm: 'zapatillas',
    terms: { PE: 'zapatillas', MX: 'tenis', AR: 'zapatillas', CO: 'tenis', CL: 'zapatillas', VE: 'zapatos deportivos', ES: 'zapatillas' },
  },
  {
    id: 'bus',
    defaultTerm: 'autobús',
    terms: { PE: 'micro', MX: 'camión', AR: 'colectivo', CO: 'bus', CL: 'micro', VE: 'autobús', ES: 'autobús' },
  },
  {
    id: 'banana',
    defaultTerm: 'plátano',
    terms: { PE: 'plátano', MX: 'plátano', AR: 'banana', CO: 'banano', CL: 'plátano', VE: 'cambur', ES: 'plátano' },
  },
  {
    id: 'strawberry',
    defaultTerm: 'fresa',
    terms: { PE: 'fresa', MX: 'fresa', AR: 'frutilla', CO: 'fresa', CL: 'frutilla', VE: 'fresa', ES: 'fresa' },
  },
  {
    id: 'kite',
    defaultTerm: 'cometa',
    terms: { PE: 'cometa', MX: 'papalote', AR: 'barrilete', CO: 'cometa', CL: 'volantín', VE: 'papagayo', ES: 'cometa' },
  },
  {
    id: 'glasses',
    defaultTerm: 'lentes',
    terms: { PE: 'lentes', MX: 'lentes', AR: 'anteojos', CO: 'gafas', CL: 'lentes', VE: 'lentes', ES: 'gafas' },
  },
  {
    id: 'computer',
    defaultTerm: 'computadora',
    terms: { PE: 'computadora', MX: 'computadora', AR: 'computadora', CO: 'computador', CL: 'computador', VE: 'computadora', ES: 'ordenador' },
  },
  {
    id: 'jacket',
    defaultTerm: 'chaqueta',
    terms: { PE: 'casaca', MX: 'chamarra', AR: 'campera', CO: 'chaqueta', CL: 'chaqueta', VE: 'chaqueta', ES: 'cazadora' },
  },
  {
    id: 'socks',
    defaultTerm: 'calcetines',
    terms: { PE: 'medias', MX: 'calcetines', AR: 'medias', CO: 'medias', CL: 'calcetines', VE: 'medias', ES: 'calcetines' },
  },
  {
    id: 'hot-dog',
    defaultTerm: 'perro caliente',
    terms: { PE: 'hot dog', MX: 'hot dog', AR: 'pancho', CO: 'perro caliente', CL: 'completo', VE: 'perro caliente', ES: 'perrito caliente' },
  },
  {
    id: 'swimsuit',
    defaultTerm: 'traje de baño',
    terms: { PE: 'ropa de baño', MX: 'traje de baño', AR: 'malla', CO: 'vestido de baño', CL: 'traje de baño', VE: 'traje de baño', ES: 'bañador' },
  },
  {
    id: 'blanket',
    defaultTerm: 'manta',
    terms: { PE: 'frazada', MX: 'cobija', AR: 'frazada', CO: 'cobija', CL: 'frazada', VE: 'cobija', ES: 'manta' },
  },
  {
    id: 'traffic-jam',
    defaultTerm: 'embotellamiento',
    terms: { PE: 'tráfico', MX: 'tráfico', AR: 'embotellamiento', CO: 'trancón', CL: 'taco', VE: 'tranca', ES: 'atasco' },
  },
  {
    id: 'work',
    defaultTerm: 'trabajo',
    terms: { PE: 'chamba', MX: 'chamba', AR: 'laburo', CO: 'camello', CL: 'pega', VE: 'chamba', ES: 'curro' },
  },
  {
    id: 'money',
    defaultTerm: 'dinero',
    terms: { PE: 'plata', MX: 'lana', AR: 'guita', CO: 'plata', CL: 'plata', VE: 'real', ES: 'pasta' },
  },
  {
    id: 'sidewalk',
    defaultTerm: 'acera',
    terms: { PE: 'vereda', MX: 'banqueta', AR: 'vereda', CO: 'andén', CL: 'vereda', VE: 'acera', ES: 'acera' },
  },
  {
    id: 'pumpkin',
    defaultTerm: 'calabaza',
    terms: { PE: 'zapallo', MX: 'calabaza', AR: 'zapallo', CO: 'ahuyama', CL: 'zapallo', VE: 'auyama', ES: 'calabaza' },
  },
  {
    id: 'green-beans',
    defaultTerm: 'judías verdes',
    terms: { PE: 'vainitas', MX: 'ejotes', AR: 'chauchas', CO: 'habichuelas', CL: 'porotos verdes', VE: 'vainitas', ES: 'judías verdes' },
  },
  {
    id: 'barbecue',
    defaultTerm: 'parrillada',
    terms: { PE: 'parrillada', MX: 'carne asada', AR: 'asado', CO: 'asado', CL: 'asado', VE: 'parrilla', ES: 'barbacoa' },
  },
  {
    id: 'lollipop',
    defaultTerm: 'paleta',
    terms: { PE: 'chupetín', MX: 'paleta', AR: 'chupetín', CO: 'colombina', CL: 'chupete', VE: 'chupeta', ES: 'piruleta' },
  },
  {
    id: 'faucet',
    defaultTerm: 'grifo',
    terms: { PE: 'caño', MX: 'llave del agua', AR: 'canilla', CO: 'llave del agua', CL: 'llave del agua', VE: 'chorro', ES: 'grifo' },
  },
  {
    id: 'stapler',
    defaultTerm: 'grapadora',
    terms: { PE: 'engrapador', MX: 'engrapadora', AR: 'abrochadora', CO: 'cosedora', CL: 'corchetera', VE: 'engrapadora', ES: 'grapadora' },
  },
  {
    id: 'earrings',
    defaultTerm: 'aretes',
    terms: { PE: 'aretes', MX: 'aretes', AR: 'aros', CO: 'aretes', CL: 'aros', VE: 'zarcillos', ES: 'pendientes' },
  },
  {
    id: 'waiter',
    defaultTerm: 'mesero',
    terms: { PE: 'mozo', MX: 'mesero', AR: 'mozo', CO: 'mesero', CL: 'garzón', VE: 'mesonero', ES: 'camarero' },
  },
  {
    id: 'gas-station',
    defaultTerm: 'gasolinera',
    terms: { PE: 'grifo', MX: 'gasolinera', AR: 'estación de servicio', CO: 'bomba de gasolina', CL: 'bencinera', VE: 'bomba de gasolina', ES: 'gasolinera' },
  },
];

const foodVariants: Concept[] = [
  { id: 'fries', defaultTerm: 'papas fritas', terms: { ES: 'patatas fritas' } },
  { id: 'butter', defaultTerm: 'mantequilla', terms: { AR: 'manteca' } },
  { id: 'pineapple', defaultTerm: 'piña', terms: { AR: 'ananá' } },
  { id: 'bacon', defaultTerm: 'tocino', terms: { AR: 'panceta', CO: 'tocineta', VE: 'tocineta', ES: 'beicon' } },
  { id: 'pancakes', defaultTerm: 'panqueques', terms: { MX: 'hot cakes', VE: 'panquecas', ES: 'tortitas' } },
];

const concepts = (...terms: string[]): Concept[] =>
  terms.map((term) => ({
    id: term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
    defaultTerm: term,
  }));

const conceptsFor = (region: RegionCode, ...terms: string[]): Concept[] =>
  concepts(...terms).map((concept) => ({ ...concept, regions: [region] }));

const regionReferences: Concept[] = [
  { id: 'ceviche', defaultTerm: 'ceviche', regions: ['PE'] },
  { id: 'mistura', defaultTerm: 'anticuchos', regions: ['PE'] },
  { id: 'machu-picchu', defaultTerm: 'Machu Picchu', regions: ['PE'] },
  { id: 'chavo', defaultTerm: 'El Chavo del 8', regions: ['MX'] },
  { id: 'tacos-al-pastor', defaultTerm: 'tacos al pastor', regions: ['MX'] },
  { id: 'lucha-libre', defaultTerm: 'lucha libre', regions: ['MX'] },
  { id: 'mate', defaultTerm: 'mate', regions: ['AR'] },
  { id: 'obelisco', defaultTerm: 'el Obelisco', regions: ['AR'] },
  { id: 'alfajor', defaultTerm: 'alfajor', regions: ['AR'] },
  { id: 'arepa', defaultTerm: 'arepa', regions: ['CO', 'VE'] },
  { id: 'sombrero-vueltiao', defaultTerm: 'sombrero vueltiao', regions: ['CO'] },
  { id: 'cumbia', defaultTerm: 'cumbia', regions: ['CO'] },
  { id: 'moai', defaultTerm: 'moái', regions: ['CL'] },
  { id: 'cueca', defaultTerm: 'cueca', regions: ['CL'] },
  { id: 'hallaca', defaultTerm: 'hallaca', regions: ['VE'] },
  { id: 'salto-angel', defaultTerm: 'Salto Ángel', regions: ['VE'] },
  { id: 'cuatro-venezolano', defaultTerm: 'cuatro venezolano', regions: ['VE'] },
  { id: 'paella', defaultTerm: 'paella', regions: ['ES'] },
  { id: 'flamenco', defaultTerm: 'flamenco', regions: ['ES'] },
  { id: 'churros', defaultTerm: 'churros', regions: ['ES'] },
  ...conceptsFor('PE', 'lomo saltado', 'Inca Kola', 'marinera', 'cajón peruano', 'cuy', 'líneas de Nazca', 'ají de gallina', 'llama'),
  ...conceptsFor('MX', 'mariachi', 'piñata', 'Día de Muertos', 'la Catrina', 'pirámide de Teotihuacán', 'guacamole', 'alebrije', 'el Santo'),
  ...conceptsFor('AR', 'tango', 'gaucho', 'dulce de leche', 'choripán', 'la Bombonera', 'cataratas del Iguazú', 'milanesa', 'Mafalda'),
  ...conceptsFor('CO', 'vallenato', 'bandeja paisa', 'ajiaco', 'Carnaval de Barranquilla', 'Monserrate', 'tejo', 'buñuelo', 'Shakira'),
  ...conceptsFor('CL', 'pastel de choclo', 'Torres del Paine', 'huaso', 'sopaipilla', 'empanada de pino', 'desierto de Atacama', 'Condorito', 'mote con huesillo'),
  ...conceptsFor('VE', 'tequeño', 'cachapa', 'joropo', 'pabellón criollo', 'el Ávila', 'chigüire', 'papelón con limón', 'gaita zuliana'),
  ...conceptsFor('ES', 'tortilla de patatas', 'la Sagrada Familia', 'gazpacho', 'croquetas', 'Camino de Santiago', 'castañuelas', 'jamón serrano', 'la Tomatina'),
];

const DECKS: DeckDefinition[] = [
  {
    id: 'mix',
    title: 'De todo un poco',
    description: 'Objetos, lugares y cosas que todos conocen.',
    ...deckPalette.tomato,
    concepts: [
      ...concepts(
        'paraguas', 'aeropuerto', 'cepillo de dientes', 'montaña rusa', 'control remoto', 'semáforo',
        'fotógrafo', 'supermercado', 'ascensor', 'cumpleaños', 'biblioteca', 'guitarra', 'maleta',
        'bombero', 'espejo', 'wifi', 'volcán', 'taxi', 'pirata', 'robot', 'playa', 'hospital',
        'teléfono', 'reloj', 'castillo', 'dinosaurio', 'astronauta', 'elefante', 'jirafa', 'pingüino',
        'tiburón', 'mariposa', 'cocodrilo', 'canguro', 'araña', 'serpiente', 'dragón', 'fantasma', 'vampiro',
        'zombi', 'sirena', 'payaso', 'mago', 'superhéroe', 'dentista', 'policía', 'peluquero', 'bailarina',
        'futbolista', 'avión', 'helicóptero', 'barco', 'tren', 'cohete', 'ambulancia', 'puente', 'isla',
        'cueva', 'cascada', 'arcoíris', 'luna', 'escalera', 'almohada', 'tijeras', 'martillo', 'linterna',
        'candado', 'vela', 'globo', 'cámara', 'piano', 'trompeta', 'micrófono', 'circo', 'zoológico', 'museo',
        'estadio', 'gimnasio',
      ),
      ...regionalWords.slice(0, 6),
    ],
  },
  {
    id: 'food',
    title: 'Con hambre',
    description: 'Comidas, antojos y palabras de tu región.',
    ...deckPalette.marigold,
    concepts: [
      ...regionalWords.filter((item) => ['popcorn', 'avocado', 'straw', 'beans', 'corn', 'peanuts', 'peach', 'cake', 'juice', 'banana', 'strawberry', 'hot-dog', 'pumpkin', 'green-beans', 'barbecue', 'lollipop', 'waiter'].includes(item.id)),
      ...foodVariants,
      ...concepts(
        'hamburguesa', 'espaguetis', 'helado', 'limonada', 'desayuno', 'microondas', 'sandía', 'sopa',
        'chocolate', 'galletas', 'queso', 'cebolla', 'café', 'picante', 'pizza', 'sushi', 'tacos', 'ensalada',
        'huevo frito', 'arroz', 'pan', 'zanahoria', 'tomate', 'limón', 'uvas', 'manzana', 'coco', 'mango',
        'ajo', 'azúcar', 'miel', 'leche', 'hielo', 'sartén', 'tenedor', 'cuchara', 'horno', 'restaurante',
        'chef', 'propina', 'pollo frito', 'pescado', 'pulpo', 'cangrejo', 'mermelada', 'cereal', 'yogur',
        'sándwich', 'lasaña', 'albóndigas', 'brócoli', 'flan', 'gelatina', 'chicle', 'lavar los platos',
        'comer con palillos', 'quemarse la lengua', 'llorar cortando cebolla',
      ),
    ],
  },
  {
    id: 'actions',
    title: 'Puro movimiento',
    description: 'Actúen la palabra. Aquí nadie habla.',
    ...deckPalette.mime,
    silent: true,
    concepts: concepts(
      'bailar salsa', 'saltar la cuerda', 'lavarse el pelo', 'tocar batería', 'pasear al perro',
      'hacer una videollamada', 'quedarse dormido', 'abrir un regalo', 'tomarse una selfie',
      'cocinar', 'andar en bicicleta', 'nadar', 'cantar en karaoke', 'buscar las llaves',
      'estornudar', 'hacer yoga', 'tomar el sol', 'apagar una vela', 'planchar ropa',
      'perder el autobús', 'armar un mueble', 'cambiar un pañal', 'pedir la cuenta', 'ver una película',
      'cepillarse los dientes', 'afeitarse', 'maquillarse', 'atarse los zapatos', 'lavar los platos',
      'barrer', 'hacer la cama', 'sacar la basura', 'regar las plantas', 'pintar una pared', 'remar',
      'pescar', 'surfear', 'esquiar', 'patinar', 'boxear', 'levantar pesas', 'jugar tenis', 'meter un gol',
      'saltar en paracaídas', 'escalar una montaña', 'montar a caballo', 'ordeñar una vaca',
      'tocar el piano', 'dirigir una orquesta', 'bailar ballet', 'silbar', 'bostezar', 'roncar',
      'llorar de risa', 'temblar de frío', 'caminar en la luna', 'romper una piñata', 'inflar un globo',
      'hacer un truco de magia', 'hacer fila', 'leer el periódico', 'mandar un audio',
      'sacar dinero del cajero', 'probarse ropa', 'esconderse', 'proponer matrimonio', 'brindar',
      'mecer a un bebé', 'matar un mosquito', 'resbalarse', 'marearse en un barco', 'batir huevos',
      'amasar pan', 'comer espaguetis',
    ),
  },
  {
    id: 'regional',
    title: 'Habla como tú',
    description: 'Palabras familiares y guiños de tu país.',
    ...deckPalette.cobalt,
    concepts: [...regionalWords, ...regionReferences],
  },
];

function resolveTerm(concept: Concept, region: RegionCode) {
  return concept.terms?.[region] ?? concept.defaultTerm;
}

export function getDecks(region: RegionCode): ResolvedDeck[] {
  return DECKS.map(({ concepts: deckConcepts, ...deck }) => ({
    ...deck,
    cards: deckConcepts
      .filter((concept) => !concept.regions || concept.regions.includes(region))
      .map((concept) => ({ id: concept.id, term: resolveTerm(concept, region) })),
  }));
}

const EXAMPLE_CONCEPTS = ['popcorn', 'avocado', 'tshirt'];

/** Three everyday words that change from country to country, as that region says them. */
export function regionExamples(region: RegionCode): string[] {
  return EXAMPLE_CONCEPTS.map((id) => {
    const concept = regionalWords.find((item) => item.id === id)!;
    return resolveTerm(concept, region);
  });
}

/** The word on the first screen's options: the one everybody argues about. */
export function popcornWord(region: RegionCode): string {
  return resolveTerm(regionalWords.find((item) => item.id === 'popcorn')!, region);
}

export function shuffleCards<T>(cards: T[]): T[] {
  const copy = [...cards];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex]!, copy[index]!];
  }
  return copy;
}

/**
 * Random order, but cards nobody has seen go first and repeats start with the
 * ones shown longest ago. The next player only gets a recent word once the rest
 * of the deck has been used.
 */
export function dealCards(cards: ResolvedCard[], seenCards: SeenCards): ResolvedCard[] {
  return shuffleCards(cards).sort((a, b) => (seenCards[a.id] ?? 0) - (seenCards[b.id] ?? 0));
}
