import { createNoise2D } from 'simplex-noise';

// Create a SINGLE seeded instance so Terrain, Grass, and Trees all match exactly.
// Simulating a seeded PRNG for consistent noise across reloads
function seededRandom() {
  let x = Math.sin(123456) * 10000;
  return x - Math.floor(x);
}

export const noise2D = createNoise2D(seededRandom);
