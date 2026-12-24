// Magma Thermopile - Environment & Level Data
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createLevel1Environment = function () {
  return {
    walls: [
      { x: 0, y: 72, w: 1200, h: 28 },     // Top cave ceiling (below HUD)
      { x: 0, y: 692, w: 1200, h: 28 },    // Bottom cave floor border
      { x: 0, y: 72, w: 28, h: 648 },      // Left cave wall
      { x: 1172, y: 72, w: 28, h: 648 }    // Right cave wall
    ],
    platforms: [
      { x: 28, y: 540, w: 280, h: 152 },   // Left starting basalt ledge
      { x: 308, y: 500, w: 180, h: 28 },   // Stepping basalt bridge
      { x: 488, y: 440, w: 260, h: 28 },   // Central thermopile platform
      { x: 748, y: 500, w: 180, h: 28 },   // Right stepping bridge
      { x: 928, y: 540, w: 244, h: 152 },  // Right exit basalt ledge
      { x: 160, y: 340, w: 210, h: 26 },   // Upper-left ember shelf
      { x: 480, y: 260, w: 240, h: 26 }    // Upper-center crystal shelf
    ],
    lavaPools: [
      { x: 308, y: 620, w: 620, h: 72 }    // Central magma pit
    ],
    crystals: [
      { x: 90, y: 120, color: "#38d9ff", size: 16 },
      { x: 520, y: 230, color: "#ff8c32", size: 18 },
      { x: 670, y: 232, color: "#38d9ff", size: 14 },
      { x: 1090, y: 130, color: "#ff6b2b", size: 18 },
      { x: 210, y: 312, color: "#38d9ff", size: 15 }
    ],
    exitDoor: {
      x: 1086,
      y: 448,
      w: 56,
      h: 92,
      unlocked: false
    }
  };
};

window.MagmaGame.createLevel2Environment = function () {
  return {
    walls: [
      { x: 0, y: 72, w: 1200, h: 28 },
      { x: 0, y: 692, w: 1200, h: 28 },
      { x: 0, y: 72, w: 28, h: 648 },
      { x: 1172, y: 72, w: 28, h: 648 }
    ],
    platforms: [
      // Left entry & connector
      { x: 28, y: 550, w: 180, h: 142 },
      { x: 120, y: 390, w: 130, h: 24 },
      // Upper lane
      { x: 220, y: 240, w: 260, h: 24 },
      { x: 520, y: 240, w: 240, h: 24 },
      { x: 800, y: 260, w: 190, h: 24 },
      // Lower lane
      { x: 250, y: 550, w: 230, h: 26 },
      { x: 520, y: 520, w: 240, h: 26 },
      { x: 800, y: 550, w: 170, h: 26 },
      // Right exit chamber
      { x: 980, y: 460, w: 192, h: 232 }
    ],
    lavaPools: [
      { x: 208, y: 636, w: 772, h: 56 }
    ],
    crystals: [
      { x: 80, y: 120, color: "#38d9ff", size: 15 },
      { x: 350, y: 210, color: "#ff8c32", size: 16 },
      { x: 640, y: 210, color: "#38d9ff", size: 16 },
      { x: 640, y: 492, color: "#ff6b2b", size: 15 },
      { x: 1080, y: 130, color: "#38d9ff", size: 18 }
    ],
    exitDoor: {
      x: 1094,
      y: 368,
      w: 56,
      h: 92,
      unlocked: false
    }
  };
};

window.MagmaGame.renderEnvironment = function (ctx, env, time) {
  // Draw cave walls
  for (const wall of env.walls) {
    ctx.fillStyle = "#261f29";
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = "#362c3a";
    for (let x = wall.x; x < wall.x + wall.w; x += 24) {
      ctx.fillRect(x + 2, wall.y + 2, 20, 6);
    }
  }

  // Draw lava pools with animated surface
  for (const lava of env.lavaPools) {
    const glow = ctx.createLinearGradient(0, lava.y - 18, 0, lava.y + lava.h);
    glow.addColorStop(0, "rgba(255, 102, 24, 0)");
    glow.addColorStop(0.25, "rgba(255, 92, 20, 0.85)");
    glow.addColorStop(1, "#b82508");
    ctx.fillStyle = glow;
    ctx.fillRect(lava.x, lava.y - 18, lava.w, lava.h + 18);

    ctx.fillStyle = "#ff5a14";
    ctx.fillRect(lava.x, lava.y, lava.w, lava.h);

    // Bubbling pixel highlights
    ctx.fillStyle = "#ffd147";
    for (let x = lava.x + 12; x < lava.x + lava.w - 16; x += 36) {
      const wave = Math.sin(time * 3.5 + x * 0.05) * 3;
      ctx.fillRect(x, lava.y + 6 + wave, 18, 4);
    }
  }

  // Draw basalt platforms
  for (const plat of env.platforms) {
    ctx.fillStyle = "#2e2632";
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

    // Top basalt crust highlight
    ctx.fillStyle = "#4b3e52";
    ctx.fillRect(plat.x, plat.y, plat.w, 6);

    // Pixelated rock cracks
    ctx.fillStyle = "#1d1720";
    for (let x = plat.x + 16; x < plat.x + plat.w - 16; x += 44) {
      ctx.fillRect(x, plat.y + 10, 12, 4);
    }
  }

  // Draw glowing crystals
  for (const c of env.crystals) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.8 + c.x);
    ctx.save();
    ctx.globalAlpha = pulse * 0.35;
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.size * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - c.size);
    ctx.lineTo(c.x + c.size * 0.55, c.y);
    ctx.lineTo(c.x, c.y + c.size * 0.45);
    ctx.lineTo(c.x - c.size * 0.55, c.y);
    ctx.closePath();
    ctx.fill();
  }

  // Draw Exit Door
  const door = env.exitDoor;
  ctx.fillStyle = "#3a2f3f";
  ctx.fillRect(door.x - 6, door.y - 6, door.w + 12, door.h + 6);
  ctx.fillStyle = door.unlocked ? "#2de39a" : "#19141d";
  ctx.fillRect(door.x, door.y, door.w, door.h);
  ctx.strokeStyle = door.unlocked ? "#8affcf" : "#ff6b2b";
  ctx.lineWidth = 3;
  ctx.strokeRect(door.x, door.y, door.w, door.h);

  ctx.fillStyle = "#f4e8d8";
  ctx.font = "bold 11px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", door.x + door.w / 2, door.y - 12);
};
