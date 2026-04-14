import { createNoise2D } from 'simplex-noise';

// Create a SINGLE seeded instance so Terrain, Grass, and Trees all match exactly.
// Simulating a seeded PRNG for consistent noise across reloads
function seededRandom() {
  let x = Math.sin(123456) * 10000;
  return x - Math.floor(x);
}

export const noise2D = createNoise2D(seededRandom);

export function getHeight(x, z) {
  // Broad, rolling, smooth hills (x/40) combined with very slight natural variance (x/10)
  return noise2D(x / 40, z / 40) * 4.0 + noise2D(x / 10, z / 10) * 0.5;
}
