export const CONFIG = {
  WORLD_SIZE: 200, // 200x200 tiles
  TILE_SIZE: 32,   // 32px per tile
  SEED: 42891,
  
  // Speeds (pixels per second)
  PLAYER_SPEED: 140,
  HORSE_SPEED: 260,
  BOAT_SPEED: 200,

  DAY_NIGHT_CYCLE_DURATION: 180, // 3 minutes full day/night cycle

  // Colors & Palettes
  TILE_COLORS: {
    DEEP_WATER: '#1e488f',
    SHALLOW_WATER: '#3888c7',
    SAND: '#e6c885',
    GRASS: '#56ab56',
    FOREST: '#2e7536',
    MOUNTAIN: '#7c8585',
    SNOW: '#e8f0f0',
    ROAD: '#bfa16b',
    PIER: '#8c653f'
  }
};
