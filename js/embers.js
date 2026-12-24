// Magma Thermopile - Cooling Ember System
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createEmber = function (id, x, y, maxEnergy, coolingRate) {
  return {
    id: id,
    x: x,
    y: y,
    r: 14,
    energy: maxEnergy,
    maxEnergy: maxEnergy,
    coolingRate: coolingRate || 0, // energy lost per second (0 for tutorial)
    collected: false,
    cold: false,
    pulsePhase: Math.random() * Math.PI * 2,
    particles: Array.from({ length: 6 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 6,
      dist: 10 + (i % 3) * 4,
      speed: 1.5 + (i % 2) * 0.8
    }))
  };
};

window.MagmaGame.updateEmbers = function (embers, dt) {
  const newlyCooled = [];
  for (const e of embers) {
    if (e.collected || e.cold) continue;
    if (e.coolingRate > 0) {
      e.energy = Math.max(0, e.energy - e.coolingRate * dt);
      if (e.energy <= 0) {
        e.energy = 0;
        e.cold = true;
        newlyCooled.push(e);
      }
    }
  }
  return newlyCooled;
};

window.MagmaGame.tryCollectEmber = function (player, embers, particles) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;

  for (const e of embers) {
    if (e.collected || e.cold || e.energy <= 0) continue;
    const dist = Math.hypot(px - e.x, py - e.y);
    if (dist <= 54) {
      const gained = Math.round(e.energy);
      e.collected = true;
      player.heatEnergy = Math.min(player.maxHeatEnergy, player.heatEnergy + gained);
      player.interactTimer = 0.25;

      if (particles) {
        for (let i = 0; i < 14; i++) {
          const a = (Math.PI * 2 * i) / 14;
          const spd = 60 + Math.random() * 80;
          particles.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            life: 0.45,
            maxLife: 0.45,
            color: "#ffaa33",
            size: 4
          });
        }
      }
      return { collected: true, amount: gained, ember: e };
    }
  }
  return { collected: false, amount: 0, ember: null };
};

window.MagmaGame.renderEmbers = function (ctx, embers, time) {
  for (const e of embers) {
    if (e.collected) continue;

    const ratio = Math.max(0, e.energy / e.maxEnergy);
    const pulse = 0.75 + 0.25 * Math.sin(time * 4.5 + e.pulsePhase);

    // Outer glow
    if (!e.cold && ratio > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 * ratio * pulse;
      ctx.fillStyle = ratio > 0.4 ? "#ff7b1c" : "#ff4d1c";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Orbiting ember particles
    if (!e.cold && ratio > 0) {
      for (const p of e.particles) {
        const a = p.angle + time * p.speed;
        const px = e.x + Math.cos(a) * p.dist;
        const py = e.y + Math.sin(a) * p.dist - ((time * 12) % 8);
        ctx.fillStyle = ratio > 0.5 ? "#ffd166" : "#ff7b29";
        ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
      }
    }

    // Core sprite
    ctx.fillStyle = e.cold ? "#4a4654" : ratio > 0.5 ? "#ff922b" : "#d9480f";
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = e.cold ? "#686275" : "#fff3bf";
    ctx.beginPath();
    ctx.arc(e.x - 3, e.y - 3, e.r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Energy label
    ctx.fillStyle = e.cold ? "#8e889b" : "#ffe8cc";
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(e.cold ? "COLD" : `${Math.ceil(e.energy)}`, e.x, e.y - 20);
  }
};
