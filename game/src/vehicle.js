export class VehicleManager {
  constructor(vehiclesData) {
    this.vehicles = vehiclesData.map((v, i) => ({
      id: i,
      type: v.type.includes('boat') ? 'boat' : 'horse',
      name: v.name,
      x: v.x,
      y: v.y,
      mounted: false
    }));
  }

  getNearestVehicle(px, py, maxDist = 50) {
    let nearest = null;
    let minDist = maxDist;
    for (const v of this.vehicles) {
      if (v.mounted) continue;
      const dist = Math.hypot(v.x - px, v.y - py);
      if (dist < minDist) {
        minDist = dist;
        nearest = v;
      }
    }
    return nearest;
  }
}
