import { CONFIG } from './config.js';

// Simple seeded PRNG (mulberry32)
function createRNG(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function generateWorld() {
  const size = CONFIG.WORLD_SIZE;
  const rng = createRNG(CONFIG.SEED);
  
  // Simple value noise generator for elevation & biomes
  const noiseGrid = new Float32Array(size * size);
  // Fill with low frequency noise
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Center island bias + radial gradient
      const cx = (x - size / 2) / (size / 2);
      const cy = (y - size / 2) / (size / 2);
      const dist = Math.sqrt(cx*cx + cy*cy);
      
      // Multi-octave pseudo noise
      let n = Math.sin(x * 0.05 + rng() * 0.1) * Math.cos(y * 0.05 + rng() * 0.1) * 0.5
            + Math.sin(x * 0.02) * Math.cos(y * 0.02) * 0.5
            + Math.sin(x * 0.12 + y * 0.12) * 0.2;
            
      // Island shape: high in center, drops near edges
      let elevation = (1 - dist * 0.8) + n * 0.4;
      
      // Archipelago tweaks (create secondary islands)
      const secDist1 = Math.sqrt(Math.pow((x - size * 0.75) / (size * 0.2), 2) + Math.pow((y - size * 0.25) / (size * 0.2), 2));
      const secDist2 = Math.sqrt(Math.pow((x - size * 0.3) / (size * 0.2), 2) + Math.pow((y - size * 0.75) / (size * 0.2), 2));
      const secDist3 = Math.sqrt(Math.pow((x - size * 0.7) / (size * 0.18), 2) + Math.pow((y - size * 0.75) / (size * 0.18), 2)); // volcano
      
      if (secDist1 < 1.0) elevation = Math.max(elevation, (1 - secDist1) * 0.9 + 0.1);
      if (secDist2 < 1.0) elevation = Math.max(elevation, (1 - secDist2) * 0.8 + 0.1);
      if (secDist3 < 1.0) elevation = Math.max(elevation, (1 - secDist3) * 1.2 + 0.2); // high volcano

      noiseGrid[y * size + x] = elevation;
    }
  }

  const tiles = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const e = noiseGrid[y * size + x];
      let t = 0; // deep water
      if (e < 0.28) t = 0; // deep water
      else if (e < 0.35) t = 1; // shallow water
      else if (e < 0.40) t = 2; // sand
      else if (e < 0.65) t = 3; // grass
      else if (e < 0.80) t = 4; // forest
      else if (e < 0.95) t = 5; // mountain
      else t = 6; // snow
      
      tiles[y * size + x] = t;
    }
  }

  // Define Villages and Landmarks
  const villages = [
    { id: 'oakhaven', name: 'Oakhaven Village', x: Math.floor(size * 0.52 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.50 * CONFIG.TILE_SIZE), desc: 'The bustling central trading hub of Windward Isles.' },
    { id: 'port_meridien', name: 'Port Meridien', x: Math.floor(size * 0.72 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.30 * CONFIG.TILE_SIZE), desc: 'A coastal fishing village with active trade docks.' }
  ];

  const landmarks = [
    { id: 'lighthouse', name: 'Northern Lighthouse', x: Math.floor(size * 0.75 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.12 * CONFIG.TILE_SIZE), icon: '🗼', desc: 'Guiding ships through the treacherous northern straits.' },
    { id: 'ruins', name: 'Ancient Forest Ruins', x: Math.floor(size * 0.30 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.35 * CONFIG.TILE_SIZE), icon: '🏛️', desc: 'Mysterious stone pillars from a forgotten civilization.' },
    { id: 'market', name: 'Oakhaven Market', x: villages[0].x, y: villages[0].y + 40, icon: '🛒', desc: 'The heart of commerce and quest board center.' },
    { id: 'watchtower', name: 'West Ridge Watchtower', x: Math.floor(size * 0.25 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.65 * CONFIG.TILE_SIZE), icon: '🏰', desc: 'Perched high above the western cliffs for spotting vessels.' },
    { id: 'volcano', name: 'Mount Ember Peak', x: Math.floor(size * 0.70 * CONFIG.TILE_SIZE), y: Math.floor(size * 0.75 * CONFIG.TILE_SIZE), icon: '🌋', desc: 'A dormant volcano pulsing with geothermal heat.' }
  ];

  // Spawn points for vehicles
  const vehiclesData = [
    { type: 'horse', x: villages[0].x + 80, y: villages[0].y - 40, name: 'Reliable Steed' },
    { type: 'boat', x: villages[0].x - 120, y: villages[0].y + 100, name: 'Windward Sailboat' },
    { type: 'boat2', x: villages[1].x - 60, y: villages[1].y + 60, name: 'Skiff' }
  ];

  return {
    size,
    tiles,
    noiseGrid,
    villages,
    landmarks,
    vehiclesData
  };
}

export function isWalkable(worldX, worldY, worldData) {
  const tileX = Math.floor(worldX / CONFIG.TILE_SIZE);
  const tileY = Math.floor(worldY / CONFIG.TILE_SIZE);
  if (tileX < 0 || tileX >= worldData.size || tileY < 0 || tileY >= worldData.size) return false;
  const t = worldData.tiles[tileY * worldData.size + tileX];
  // Can walk on sand (2), grass (3), forest (4), road (7), pier (8)
  return t >= 2 && t <= 5 || t === 7 || t === 8;
}

export function isSailable(worldX, worldY, worldData) {
  const tileX = Math.floor(worldX / CONFIG.TILE_SIZE);
  const tileY = Math.floor(worldY / CONFIG.TILE_SIZE);
  if (tileX < 0 || tileX >= worldData.size || tileY < 0 || tileY >= worldData.size) return false;
  const t = worldData.tiles[tileY * worldData.size + tileX];
  // Can sail on deep water (0), shallow water (1)
  return t === 0 || t === 1;
}
