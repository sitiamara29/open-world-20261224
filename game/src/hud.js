export class HUD {
  constructor() {
    this.banner = { text: '', timer: 0 };
    this.showTaskLog = true;
    this.showMapModal = false;
  }

  showBanner(text, duration = 4) {
    this.banner = { text, timer: duration };
  }

  update(dt) {
    if (this.banner.timer > 0) {
      this.banner.timer -= dt;
    }
  }

  draw(ctx, player, questManager, world, timeOfDay) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // Top-Left: Current Quest / Task Log Panel
    if (this.showTaskLog) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(16, 16, 320, 140);
      ctx.strokeStyle = '#e6c885';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 16, 320, 140);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('📜 TASK LOG (Press T to toggle)', 28, 40);

      const q = questManager.getCurrentQuest();
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#e6c885';
      ctx.fillText(`Active: ${q.title}`, 28, 65);

      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#ccc';
      // Word wrap description
      this.wrapText(ctx, q.desc, 28, 85, 290, 18);

      ctx.fillStyle = '#8fbc8f';
      ctx.fillText(`Landmarks: ${player.discoveredLandmarks.size}/5 discovered`, 28, 138);
    }

    // Top-Right: Mini-map toggle info & Clock
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(w - 210, 16, 194, 70);
    ctx.strokeStyle = '#e6c885';
    ctx.strokeRect(w - 210, 16, 194, 70);

    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText('🗺️ Press M for Map', w - 198, 38);
    ctx.fillText(`🧭 Riding: ${player.riding ? player.riding.toUpperCase() : 'Walking'}`, w - 198, 58);
    
    // Time of day
    const hours = Math.floor((timeOfDay / 180) * 24) % 24;
    const timeStr = `${hours.toString().padStart(2, '0')}:00`;
    ctx.fillText(`🕒 Time: ${timeStr}`, w - 198, 78);

    // Discovery Banner Center-Top
    if (this.banner.timer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.banner.timer);
      ctx.fillStyle = 'rgba(20, 30, 40, 0.9)';
      ctx.fillRect(w / 2 - 220, 40, 440, 60);
      ctx.strokeStyle = '#e6c885';
      ctx.lineWidth = 2;
      ctx.strokeRect(w / 2 - 220, 40, 440, 60);

      ctx.fillStyle = '#f9d770';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌟 DISCOVERY!', w / 2, 65);

      ctx.fillStyle = '#fff';
      ctx.font = '13px sans-serif';
      ctx.fillText(this.banner.text, w / 2, 88);
      ctx.restore();
    }

    // Bottom Instructions Bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(16, h - 40, w - 32, 28);
    ctx.fillStyle = '#ddd';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Controls: WASD / Arrows to Move | E to Mount/Dismount Horse or Sailboat | M for Overworld Map | T for Task Log', w / 2, h - 22);
    ctx.textAlign = 'left';
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for(let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }
}
