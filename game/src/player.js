import { CONFIG } from './config.js';
import { isWalkable, isSailable } from './worldgen.js';

export class Player {
  constructor(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.vx = 0;
    this.vy = 0;
    this.dir = 'down'; // up, down, left, right
    this.riding = null; // null, 'horse', 'boat'
    this.inventory = {
      relic: false,
      parcel: true,
      gold: 50
    };
    this.discoveredLandmarks = new Set();
    this.discoveredVillages = new Set();
  }

  update(dt, keys, worldData, vehicles) {
    let speed = CONFIG.PLAYER_SPEED;
    if (this.riding === 'horse') speed = CONFIG.HORSE_SPEED;
    else if (this.riding === 'boat') speed = CONFIG.BOAT_SPEED;

    let moveX = 0;
    let moveY = 0;

    if (keys['ArrowUp'] || keys['KeyW']) { moveY = -1; this.dir = 'up'; }
    if (keys['ArrowDown'] || keys['KeyS']) { moveY = 1; this.dir = 'down'; }
    if (keys['ArrowLeft'] || keys['KeyA']) { moveX = -1; this.dir = 'left'; }
    if (keys['ArrowRight'] || keys['KeyD']) { moveX = 1; this.dir = 'right'; }

    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071;
      moveY *= 0.7071;
    }

    const nextX = this.x + moveX * speed * dt;
    const nextY = this.y + moveY * speed * dt;

    if (this.riding === 'boat') {
      // Boat can sail on water
      if (isSailable(nextX, nextY, worldData)) {
        this.x = nextX;
        this.y = nextY;
      }
    } else {
      // Walking or riding horse on land
      if (isWalkable(nextX, nextY, worldData)) {
        this.x = nextX;
        this.y = nextY;
      } else {
        // Try slide X or Y
        if (isWalkable(nextX, this.y, worldData)) this.x = nextX;
        if (isWalkable(this.x, nextY, worldData)) this.y = nextY;
      }
    }

    // Update vehicle position if riding
    if (this.riding) {
      const v = vehicles.find(veh => veh.type === this.riding && veh.mounted);
      if (v) {
        v.x = this.x;
        v.y = this.y;
      }
    }
  }

  mountVehicle(vehicle) {
    if (this.riding) {
      // Dismount
      const v = vehicles.find(veh => veh.type === this.riding);
      if (v) {
        v.mounted = false;
        v.x = this.x + 30;
        v.y = this.y + 30;
      }
      this.riding = null;
      return 'Dismounted.';
    } else {
      // Check if boat needs water or horse needs land
      if (vehicle.type === 'boat' && !isSailable(this.x, this.y, worldData)) {
        // Can only mount boat near water
      }
      vehicle.mounted = true;
      this.riding = vehicle.type;
      return `Mounted ${vehicle.name}!`;
    }
  }
}
