// Magma Thermopile - Thermopile Machine System
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createThermopile = function (id, x, y, targetAngle, requiredEnergy, linkedDoorId) {
  return {
    id: id,
    x: x,
    y: y,
    w: 58,
    h: 66,
    angle: 0, // Current angle in degrees (0, 45, 90, ..., 315)
    targetAngle: targetAngle,
    tolerance: 22.5,
    energy: 0,
    requiredEnergy: requiredEnergy,
    active: false,
    charging: false,
    chargeParticles: [],
    linkedDoorId: linkedDoorId || null
  };
};

window.MagmaGame.isThermopileAligned = function (tp) {
  let diff = Math.abs(tp.angle - tp.targetAngle) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff <= tp.tolerance;
};

window.MagmaGame.rotateThermopile = function (tp) {
  if (tp.active) return false;
  tp.angle = (tp.angle + 45) % 360;
  return true;
};

window.MagmaGame.findNearestThermopile = function (player, thermopiles, maxDist) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  let best = null;
  let bestDist = maxDist || 76;
  for (const tp of thermopiles) {
    const cx = tp.x + tp.w / 2;
    const cy = tp.y + tp.h / 2;
    const d = Math.hypot(px - cx, py - cy);
    if (d <= bestDist) {
      bestDist = d;
      best = tp;
    }
  }
  return best;
};

window.MagmaGame.transferHeatToThermopile = function (player, tp) {
  if (!tp) return { status: "NONE" };
  if (tp.active) return { status: "ALREADY_ACTIVE" };
  if (!window.MagmaGame.isThermopileAligned(tp)) {
    return { status: "ALIGNMENT_REQUIRED" };
  }
  if (player.heatEnergy <= 0) {
    return { status: "INSUFFICIENT_ENERGY" };
  }

  const needed = Math.max(0, tp.requiredEnergy - tp.energy);
  const transfer = Math.min(player.heatEnergy, needed);
  if (transfer <= 0) return { status: "FULL" };

  player.heatEnergy -= transfer;
  tp.energy += transfer;
  tp.charging = true;
  player.interactTimer = 0.25;

  if (tp.energy >= tp.requiredEnergy) {
    tp.active = true;
    tp.charging = false;
    return { status: "THERMOPILE_ACTIVE", transferred: transfer };
  }
  return { status: "CHARGING", transferred: transfer };
};

window.MagmaGame.renderThermopiles = function (ctx, thermopiles, time, fogOpacity) {
  const indicatorAlpha = Math.max(0.18, 1 - (fogOpacity || 0) * 0.85);

  for (const tp of thermopiles) {
    const cx = tp.x + tp.w / 2;
    const cy = tp.y + tp.h / 2;
    const aligned = window.MagmaGame.isThermopileAligned(tp);

    // Basalt housing
    if (tp.active) {
      const pulse = 0.25 + 0.18 * Math.sin(time * 5);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#2de39a";
      ctx.fillRect(tp.x - 6, tp.y - 6, tp.w + 12, tp.h + 12);
      ctx.restore();
    }
    ctx.fillStyle = "#2b2330";
    ctx.fillRect(tp.x, tp.y, tp.w, tp.h);
    ctx.strokeStyle = tp.active ? "#2de39a" : aligned ? "#38d9ff" : "#5c4766";
    ctx.lineWidth = 3;
    ctx.strokeRect(tp.x, tp.y, tp.w, tp.h);

    // Glowing orange (hot) and blue (cold) junctions
    ctx.fillStyle = "#ff7b1c";
    ctx.fillRect(tp.x + 6, tp.y + 8, 12, 16);
    ctx.fillStyle = "#38d9ff";
    ctx.fillRect(tp.x + tp.w - 18, tp.y + 8, 12, 16);

    // Target alignment indicator (fades with fog)
    ctx.save();
    ctx.globalAlpha = indicatorAlpha;
    const targetRad = (tp.targetAngle * Math.PI) / 180;
    ctx.strokeStyle = aligned ? "#2de39a" : "#ffd166";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6);
    ctx.lineTo(cx + Math.cos(targetRad) * 34, cy + 6 + Math.sin(targetRad) * 34);
    ctx.stroke();
    ctx.restore();

    // Rotating alignment dial
    const rad = (tp.angle * Math.PI) / 180;
    ctx.fillStyle = "#16111a";
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = tp.active ? "#2de39a" : "#ff922b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6);
    ctx.lineTo(cx + Math.cos(rad) * 15, cy + 6 + Math.sin(rad) * 15);
    ctx.stroke();

    // Energy input bar
    const ratio = Math.min(1, tp.energy / tp.requiredEnergy);
    ctx.fillStyle = "#140f17";
    ctx.fillRect(tp.x + 6, tp.y + tp.h - 12, tp.w - 12, 7);
    ctx.fillStyle = tp.active ? "#2de39a" : "#ff922b";
    ctx.fillRect(tp.x + 7, tp.y + tp.h - 11, (tp.w - 14) * ratio, 5);

    // Angle & status text
    ctx.fillStyle = tp.active ? "#2de39a" : aligned ? "#8affcf" : "#ffd166";
    ctx.font = "bold 10px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(tp.active ? "ACTIVE" : `${tp.angle}° / ${tp.targetAngle}°`, cx, tp.y - 6);
  }
};
