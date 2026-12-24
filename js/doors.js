// Magma Thermopile - Auxiliary Door System
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createDoor = function (id, x, y, w, h, cablePoints) {
  return {
    id: id,
    x: x,
    y: y,
    w: w || 26,
    h: h || 92,
    power: 0,
    maxPower: 100,
    openProgress: 0, // 0 = closed, 1 = fully open
    isOpen: false,
    soundPlayed: false,
    cablePoints: cablePoints || []
  };
};

window.MagmaGame.updateDoors = function (doors, thermopiles, dt) {
  let anyJustOpened = false;
  for (const d of doors) {
    const linkedTp = thermopiles.find((tp) => tp.linkedDoorId === d.id);
    if (linkedTp && linkedTp.active && d.power < d.maxPower) {
      d.power = Math.min(d.maxPower, d.power + 65 * dt);
    }
    if (d.power >= d.maxPower && !d.isOpen) {
      d.openProgress = Math.min(1, d.openProgress + 1.2 * dt);
      if (d.openProgress >= 1) {
        d.isOpen = true;
        anyJustOpened = true;
      }
    }
  }
  return anyJustOpened;
};

window.MagmaGame.renderDoors = function (ctx, doors, time) {
  for (const d of doors) {
    // Draw energy cable from thermopile to door
    if (d.cablePoints && d.cablePoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = "#2b2230";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(d.cablePoints[0].x, d.cablePoints[0].y);
      for (let i = 1; i < d.cablePoints.length; i++) {
        ctx.lineTo(d.cablePoints[i].x, d.cablePoints[i].y);
      }
      ctx.stroke();

      if (d.power > 0) {
        const pulse = 0.6 + 0.4 * Math.sin(time * 8);
        ctx.strokeStyle = d.isOpen ? "#2de39a" : `rgba(255, 146, 43, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -time * 40;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Basalt door frame
    ctx.fillStyle = "#3a2f3f";
    ctx.fillRect(d.x - 4, d.y - 6, d.w + 8, d.h + 6);

    // Sliding door panel
    const slideOffset = d.openProgress * (d.h - 8);
    const visibleH = Math.max(0, d.h - slideOffset);
    if (visibleH > 0) {
      ctx.fillStyle = "#1d1822";
      ctx.fillRect(d.x, d.y, d.w, visibleH);

      // Glowing energy lock strip
      ctx.fillStyle = d.isOpen ? "#2de39a" : d.power > 0 ? "#ffd166" : "#ff4d2e";
      ctx.fillRect(d.x + d.w / 2 - 3, d.y + 8, 6, Math.max(0, visibleH - 16));

      // Mechanical opening glow
      if (d.openProgress > 0 && !d.isOpen) {
        ctx.fillStyle = "rgba(45, 227, 154, 0.45)";
        ctx.fillRect(d.x - 2, d.y + visibleH - 4, d.w + 4, 6);
      }
    }

    // Power requirement indicator
    ctx.fillStyle = d.isOpen ? "#2de39a" : "#ffd166";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(d.isOpen ? "OPEN" : `${Math.round(d.power)}%`, d.x + d.w / 2, d.y - 10);
  }
};
