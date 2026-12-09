import type { Costume } from './types';

const createdAt = '2026-12-01T12:00:00.000Z';
const details = ['Disfraz inflable', 'Talle adulto único', 'Incluye ventilador'];

function costume(
  input: Pick<Costume, 'id' | 'name' | 'description' | 'category' | 'art' | 'rentalPrice'> &
    Partial<Pick<Costume, 'featured'>>,
): Costume {
  return {
    units: 1,
    active: true,
    image: '',
    salePrice: ({
      tiburon: 249000,
      unicornio: 249000,
      gallina: 199000,
      trex: 289000,
      alien: 229000,
      flamenco: 199000,
      sumo: 189000,
      astronauta: 249000,
    } as Record<string, number>)[input.id] || 0,
    createdAt,
    details,
    featured: false,
    ...input,
  };
}

export function seedCostumes(): Costume[] {
  return [
    costume({
      id: 'tiburon',
      name: 'Tiburón',
      category: 'Animales',
      art: 'shark',
      rentalPrice: 34900,
      featured: true,
      description:
        'Un clásico para la previa. Entra por la cabeza, deja los brazos libres y se entiende en cuanto aparecés en la foto.',
    }),
    costume({
      id: 'unicornio',
      name: 'Unicornio',
      category: 'Fantasía',
      art: 'unicorn',
      rentalPrice: 34900,
      featured: true,
      description:
        'Cuerno, crin y bastante presencia. Sirve para un cumpleaños, una despedida o cualquier noche que pida un invitado imposible de ignorar.',
    }),
    costume({
      id: 'gallina',
      name: 'Gallina',
      category: 'Animales',
      art: 'chicken',
      rentalPrice: 29900,
      description:
        'Redonda, cómoda y clara de lejos. Funciona muy bien en grupo: no hace falta explicar el chiste.',
    }),
    costume({
      id: 'trex',
      name: 'T-Rex',
      category: 'Dinosaurios',
      art: 'trex',
      rentalPrice: 42900,
      featured: true,
      description:
        'Cabeza grande, brazos cortos y un andar que hace reír apenas cruzás la puerta. Para quien quiera ocupar el centro de la pista.',
    }),
    costume({
      id: 'alien',
      name: 'Alien',
      category: 'Espacio',
      art: 'alien',
      rentalPrice: 32900,
      description:
        'Verde, cabezón y con cara de pocos amigos. Es simple de poner y queda nítido en las fotos.',
    }),
    costume({
      id: 'flamenco',
      name: 'Flamenco',
      category: 'Animales',
      art: 'flamingo',
      rentalPrice: 29900,
      description:
        'Rosa, de cuello largo y con las patas asomando. Queda elegante y un poco ridículo al mismo tiempo, que es la idea.',
    }),
    costume({
      id: 'sumo',
      name: 'Sumo',
      category: 'Clásicos',
      art: 'sumo',
      rentalPrice: 27900,
      description:
        'Volumen de verdad, sin el peso del traje. Agranda a cualquiera y deja moverse para el brindis.',
    }),
    costume({
      id: 'astronauta',
      name: 'Astronauta',
      category: 'Espacio',
      art: 'astronaut',
      rentalPrice: 35900,
      description:
        'Casco, traje y un paseo corto por la fiesta. Se lee al instante y no depende de un personaje con licencia.',
    }),
  ];
}
