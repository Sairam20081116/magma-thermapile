// Magma Thermopile - Environmental Hazards (Drifting Fog & Basalt Vents)
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createFogSystem = function (enabled) {
  return {
    enabled: !!enabled,
    density: 0, // 0..0.75
    offsetX: 0,
    direction: 1
  };
};

window.MagmaGame.updateFog = function (fog, dt, time) {
  if (!fog.enabled) {
    fog.density = 0;
    return;
  }
  fog.offsetX = (fog.offsetX + 26 * dt) % 1200;
  fog.density = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(time * 0.45));
};

window.MagmaGame.renderFog = function (ctx, fog) {
  if (!fog.enabled || fog.density <= 0.02) return;
  ctx.save();
  ctx.fillStyle = `rgba(180, 170, 195, ${fog.density * 0.28})`;
  ctx.fillRect(0, 72, 1200, 648);

  // Drifting fog bands
  ctx.fillStyle = `rgba(210, 200, 220, ${fog.density * 0.22})`;
  for (let i = 0; i < 4; i++) {
    const bx = ((fog.offsetX + i * 320) % 1400) - 200;
    const by = 140 + i * 130;
    ctx.fillRect(bx, by, 260, 44);
  }
  ctx.restore();
};

window.MagmaGame.createBasaltVent = function (x, y, w, h, cycleDuration, activeDuration, phaseOffset) {
  return {
    x: x,
    y: y,
    w: w || 34,
    h: h || 96,
    cycleDuration: cycleDuration || 6.0,
    activeDuration: activeDuration || 2.4,
    timer: phaseOffset || 0,
    state: "IDLE" // "IDLE", "WARNING", "ACTIVE"
  };
};

window.MagmaGame.updateVents = function (vents, dt) {
  let anyWarning = false;
  for (const v of vents) {
    v.timer = (v.timer + dt) % v.cycleDuration;
    const warnStart = v.cycleDuration - v.activeDuration - 1.2;
    const activeStart = v.cycleDuration - v.activeDuration;
    if (v.timer >= activeStart) {
      v.state = "ACTIVE";
    } else if (v.timer >= warnStart) {
      v.state = "WARNING";
      anyWarning = true;
    } else {
      v.state = "IDLE";
    }
  }
  return anyWarning;
};

window.MagmaGame.renderVents = function (ctx, vents, time) {
  for (const v of vents) {
    // Vent base
    ctx.fillStyle = "#362b3b";
    ctx.fillRect(v.x - 4, v.y + v.h - 10, v.w + 8, 10);

    if (v.state === "WARNING") {
      const blink = 0.4 + 0.6 * Math.abs(Math.sin(time * 12));
      ctx.fillStyle = `rgba(255, 190, 40, ${blink})`;
      ctx.fillRect(v.x, v.y + v.h - 14, v.w, 6);
      ctx.font = "bold 12px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("!", v.x + v.w / 2, v.y + v.h - 20);
    } else if (v.state === "ACTIVE") {
      // Solidifying basalt crust column
      ctx.fillStyle = "#483a4f";
      ctx.fillRect(v.x, v.y, v.w, v.h);
      ctx.strokeStyle = "#ff6b2b";
      ctx.lineWidth = 2;
      ctx.strokeRect(v.x, v.y, v.w, v.h);
    }
  }
};
