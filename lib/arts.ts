export const ARTS = [
  { id: 'shark', label: 'Tiburón' },
  { id: 'unicorn', label: 'Unicornio' },
  { id: 'chicken', label: 'Gallina' },
  { id: 'trex', label: 'T-Rex' },
  { id: 'alien', label: 'Alien' },
  { id: 'flamingo', label: 'Flamenco' },
  { id: 'sumo', label: 'Sumo' },
  { id: 'astronaut', label: 'Astronauta' },
  { id: 'generic', label: 'Genérico' },
] as const;

export const CATEGORIES = ['Animales', 'Fantasía', 'Dinosaurios', 'Espacio', 'Clásicos'];

export function isArt(value: string) {
  return ARTS.some((item) => item.id === value);
}
