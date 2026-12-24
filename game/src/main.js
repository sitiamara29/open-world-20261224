import { CONFIG } from './config.js';
import { generateWorld } from './worldgen.js';
import { Player } from './player.js';
import { VehicleManager } from './vehicle.js';
import { QuestManager } from './quest.js';
import { HUD } from './hud.js';
import { renderWorld, renderOverworldMap } from './render.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Initialize World & Game Systems
  const worldData = generateWorld();
  const player = new Player(worldData.villages[0].x, worldData.villages[0].y - 30);
  const vehicleManager = new VehicleManager(worldData.vehiclesData);
  const questManager = new QuestManager();
  const hud = new HUD();

  let timeOfDay = 45; // Start in morning
  const keys = {};
  let showMap = false;

  // Input Listeners
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'KeyM') {
      showMap = !showMap;
    }
    if (e.code === 'KeyT') {
      hud.showTaskLog = !hud.showTaskLog;
    }
    if (e.code === 'KeyE') {
      // Mount / Dismount nearest vehicle or interact
      if (player.riding) {
        const msg = player.mountVehicle(vehicleManager.vehicles);
        hud.showBanner(msg, 3);
      } else {
        const nearest = vehicleManager.getNearestVehicle(player.x, player.y, 60);
        if (nearest) {
          const msg = player.mountVehicle(nearest);
          hud.showBanner(msg, 3);
        } else {
          // Check landmarks or villages for interaction
          let interacted = false;
          for (const l of worldData.landmarks) {
            if (Math.hypot(l.x - player.x, l.y - player.y) < 50) {
              if (!player.discoveredLandmarks.has(l.id)) {
                player.discoveredLandmarks.add(l.id);
                hud.showBanner(`Discovered Landmark: ${l.name} - ${l.desc}`, 5);
              } else {
                hud.showBanner(`${l.name}: ${l.desc}`, 4);
              }
              interacted = true;
              break;
            }
          }
          if (!interacted) {
            hud.showBanner('Nothing nearby to interact with. Press E near vehicles or landmarks.', 3);
          }
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('click', (e) => {
    if (showMap) {
      showMap = false;
    }
  });

  // Load saved game from localStorage if available
  try {
    const saved = localStorage.getItem('windward_isles_save');
    if (saved) {
      const data = JSON.parse(saved);
      player.x = data.x;
      player.y = data.y;
      player.riding = data.riding;
      player.inventory = data.inventory;
      player.discoveredLandmarks = new Set(data.discoveredLandmarks);
      questManager.currentQuestIndex = data.questIndex;
      hud.showBanner('Loaded saved game from Windward Isles!', 4);
    }
  } catch (err) {
    console.error('Failed to load save', err);
  }

  // Auto save every 30 seconds
  setInterval(() => {
    try {
      const data = {
        x: player.x,
        y: player.y,
        riding: player.riding,
        inventory: player.inventory,
        discoveredLandmarks: Array.from(player.discoveredLandmarks),
        questIndex: questManager.currentQuestIndex
      };
      localStorage.setItem('windward_isles_save', JSON.stringify(data));
    } catch (e) {
      console.error('Auto save failed', e);
    }
  }, 30000);

  // Check landmark auto-discovery on movement
  function checkLandmarkProximity() {
    for (const l of worldData.landmarks) {
      const dist = Math.hypot(l.x - player.x, l.y - player.y);
      if (dist < 70 && !player.discoveredLandmarks.has(l.id)) {
        player.discoveredLandmarks.add(l.id);
        hud.showBanner(`🌟 Discovered Landmark: ${l.name}!\n${l.desc}`, 5);
      }
    }
  }

  let lastTime = performance.now();

  function gameLoop(currentTime) {
    const dt = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    // Update
    if (!showMap) {
      timeOfDay += dt;
      player.update(dt, keys, worldData, vehicleManager.vehicles);
      checkLandmarkProximity();
      
      const qMsg = questManager.update(player, worldData);
      if (qMsg) {
        hud.showBanner(qMsg, 5);
      }
    }
    hud.update(dt);

    // Camera follow player
    const camera = {
      x: player.x - canvas.width / 2,
      y: player.y - canvas.height / 2
    };

    // Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderWorld(ctx, worldData, player, vehicleManager.vehicles, timeOfDay, camera);
    hud.draw(ctx, player, questManager, worldData, timeOfDay);

    if (showMap) {
      renderOverworldMap(ctx, worldData, player);
    }

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
