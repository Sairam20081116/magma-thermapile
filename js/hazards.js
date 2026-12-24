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
