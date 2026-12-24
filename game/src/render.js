import { CONFIG } from './config.js';

export function renderWorld(ctx, worldData, player, vehicles, timeOfDay, camera) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const tileSize = CONFIG.TILE_SIZE;

  // Clear background
  ctx.fillStyle = CONFIG.TILE_COLORS.DEEP_WATER;
  ctx.fillRect(0, 0, w, h);

  // Calculate visible tile range
  const startCol = Math.max(0, Math.floor(camera.x / tileSize));
  const endCol = Math.min(worldData.size, Math.floor((camera.x + w) / tileSize) + 1);
  const startRow = Math.max(0, Math.floor(camera.y / tileSize));
  const endRow = Math.min(worldData.size, Math.floor((camera.y + h) / tileSize) + 1);

  // Draw tiles
  for (let r = startRow; r < endRow; r++) {
    for (let c = startCol; c < endCol; c++) {
      const t = worldData.tiles[r * worldData.size + c];
      const screenX = c * tileSize - camera.x;
      const screenY = r * tileSize - camera.y;

      let color = CONFIG.TILE_COLORS.DEEP_WATER;
      if (t === 1) color = CONFIG.TILE_COLORS.SHALLOW_WATER;
      else if (t === 2) color = CONFIG.TILE_COLORS.SAND;
      else if (t === 3) color = CONFIG.TILE_COLORS.GRASS;
      else if (t === 4) color = CONFIG.TILE_COLORS.FOREST;
      else if (t === 5) color = CONFIG.TILE_COLORS.MOUNTAIN;
      else if (t === 6) color = CONFIG.TILE_COLORS.SNOW;
      else if (t === 7) color = CONFIG.TILE_COLORS.ROAD;
      else if (t === 8) color = CONFIG.TILE_COLORS.PIER;

      ctx.fillStyle = color;
      ctx.fillRect(screenX, screenY, tileSize, tileSize);

      // Add simple procedural texture details for forest / mountain
      if (t === 4) {
        ctx.fillStyle = '#1e5224';
        ctx.fillRect(screenX + 8, screenY + 8, 16, 16);
      } else if (t === 5) {
        ctx.fillStyle = '#5c6363';
        ctx.beginPath();
        ctx.moveTo(screenX + 16, screenY + 4);
        ctx.lineTo(screenX + 28, screenY + 26);
        ctx.lineTo(screenX + 4, screenY + 26);
        ctx.fill();
      }
    }
  }

  // Draw Villages
  for (const v of worldData.villages) {
    const sx = v.x - camera.x;
    const sy = v.y - camera.y;
    if (sx > -100 && sx < w + 100 && sy > -100 && sy < h + 100) {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(sx - 24, sy - 24, 48, 48);
      ctx.fillStyle = '#d2b48c';
      ctx.fillRect(sx - 18, sy - 18, 36, 36);
      ctx.fillStyle = '#a0522d';
      ctx.beginPath();
      ctx.moveTo(sx - 28, sy - 18);
      ctx.lineTo(sx, sy - 38);
      ctx.lineTo(sx + 28, sy - 18);
      ctx.fill();

      // Label
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(v.name, sx, sy - 46);
      ctx.textAlign = 'left';
    }
  }

  // Draw Landmarks
  for (const l of worldData.landmarks) {
    const sx = l.x - camera.x;
    const sy = l.y - camera.y;
    if (sx > -100 && sx < w + 100 && sy > -100 && sy < h + 100) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(l.icon, sx, sy + 8);

      ctx.fillStyle = '#e6c885';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(l.name, sx, sy + 28);
      ctx.textAlign = 'left';
    }
  }

  // Draw Vehicles
  for (const veh of vehicles) {
    if (veh.mounted) continue;
    const sx = veh.x - camera.x;
    const sy = veh.y - camera.y;
    if (sx > -50 && sx < w + 50 && sy > -50 && sy < h + 50) {
      ctx.fillStyle = veh.type === 'boat' ? '#8b4513' : '#a0522d';
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(veh.type === 'boat' ? '⛵ Sailboat' : '🐎 Horse', sx, sy - 18);
      ctx.textAlign = 'left';
    }
  }

  // Draw Player
  const psx = player.x - camera.x;
  const psy = player.y - camera.y;
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.arc(psx, psy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Player Direction indicator
  ctx.fillStyle = '#333';
  ctx.beginPath();
  let dx = 0, dy = 0;
  if (player.dir === 'up') dy = -12;
  if (player.dir === 'down') dy = 12;
  if (player.dir === 'left') dx = -12;
  if (player.dir === 'right') dx = 12;
  ctx.arc(psx + dx, psy + dy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Day / Night Tint
  const cycle = (timeOfDay / CONFIG.DAY_NIGHT_CYCLE_DURATION) % 1;
  let alpha = 0;
  if (cycle > 0.6 && cycle < 0.9) {
    // Dusk to Night
    alpha = (cycle - 0.6) / 0.3 * 0.45;
  } else if (cycle >= 0.9 || cycle < 0.1) {
    // Night
    alpha = 0.45;
  } else if (cycle >= 0.1 && cycle < 0.3) {
    // Dawn
    alpha = (0.3 - cycle) / 0.2 * 0.45;
  }

  if (alpha > 0) {
    ctx.fillStyle = `rgba(10, 20, 50, ${alpha})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export function renderOverworldMap(ctx, worldData, player) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Semi-transparent parchment-style map background
  ctx.fillStyle = 'rgba(245, 230, 200, 0.95)';
  ctx.fillRect(w / 2 - 350, h / 2 - 250, 700, 500);
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 4;
  ctx.strokeRect(w / 2 - 350, h / 2 - 250, 700, 500);

  ctx.fillStyle = '#4a2f13';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🗺️ WINDWARD ISLES — OVERWORLD MAP', w / 2, h / 2 - 210);

  // Map viewport canvas representation
  const mapSizeX = 600;
  const mapSizeY = 360;
  const mapStartX = w / 2 - mapSizeX / 2;
  const mapStartY = h / 2 - 170;

  ctx.fillStyle = '#1e488f';
  ctx.fillRect(mapStartX, mapStartY, mapSizeX, mapSizeY);

  const scaleX = mapSizeX / (worldData.size * CONFIG.TILE_SIZE);
  const scaleY = mapSizeY / (worldData.size * CONFIG.TILE_SIZE);

  // Draw simplified landmass on map
  for (let r = 0; r < worldData.size; r += 2) {
    for (let c = 0; c < worldData.size; c += 2) {
      const t = worldData.tiles[r * worldData.size + c];
      if (t >= 2) {
        let color = '#56ab56';
        if (t === 5 || t === 6) color = '#7c8585';
        else if (t === 2) color = '#e6c885';
        ctx.fillStyle = color;
        ctx.fillRect(mapStartX + c * CONFIG.TILE_SIZE * scaleX, mapStartY + r * CONFIG.TILE_SIZE * scaleY, 3, 3);
      }
    }
  }

  // Draw Landmarks on map
  for (const l of worldData.landmarks) {
    const lx = mapStartX + l.x * scaleX;
    const ly = mapStartY + l.y * scaleY;
    ctx.fillStyle = '#d9534f';
    ctx.beginPath();
    ctx.arc(lx, ly, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  // Draw Player on map
  const px = mapStartX + player.x * scaleX;
  const py = mapStartY + player.y * scaleY;
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4a2f13';
  ctx.font = '13px sans-serif';
  ctx.fillText('Press M or Click to Close Map', w / 2, h / 2 + 225);
  ctx.textAlign = 'left';
}
