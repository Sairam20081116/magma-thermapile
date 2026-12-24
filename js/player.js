// Magma Thermopile - Player Character
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.createPlayer = function (x, y) {
  return {
    x: x,
    y: y,
    w: 28,
    h: 38,
    vx: 0,
    vy: 0,
    speed: 220,
    jumpForce: -430,
    onGround: false,
    facing: 1, // 1 = right, -1 = left
    state: "idle", // "idle", "walk", "interact"
    animTimer: 0,
    interactTimer: 0,
    heatEnergy: 0,
    maxHeatEnergy: 100
  };
};

window.MagmaGame.updatePlayerMovement = function (player, keys, dt, bounds, solids) {
  let moveX = 0;
  if (keys["ArrowLeft"] || keys["KeyA"]) moveX -= 1;
  if (keys["ArrowRight"] || keys["KeyD"]) moveX += 1;

  player.vx = moveX * player.speed;
  if (moveX !== 0) {
    player.facing = moveX;
  }

  // Gravity
  player.vy += 980 * dt;
  if (player.vy > 620) player.vy = 620;

  // Jump
  if ((keys["ArrowUp"] || keys["KeyW"]) && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }

  if (solids && window.MagmaGame.resolveCollisions) {
    window.MagmaGame.resolveCollisions(player, solids, dt);
  } else {
    player.x += player.vx * dt;
    player.y += player.vy * dt;
  }

  // Keep inside playable boundaries
  if (player.x < bounds.left) player.x = bounds.left;
  if (player.x + player.w > bounds.right) player.x = bounds.right - player.w;
  if (player.y < bounds.top) {
    player.y = bounds.top;
    player.vy = 0;
  }
  if (player.y + player.h > bounds.bottom) {
    player.y = bounds.bottom - player.h;
    player.vy = 0;
    player.onGround = true;
  }

  // Animation state
  if (player.interactTimer > 0) {
    player.interactTimer -= dt;
    player.state = "interact";
  } else if (Math.abs(player.vx) > 5) {
    player.state = "walk";
  } else {
    player.state = "idle";
  }
  player.animTimer += dt;
};

window.MagmaGame.renderPlayer = function (ctx, player) {
  const px = Math.round(player.x);
  const py = Math.round(player.y);
  const bob = player.state === "walk" ? Math.sin(player.animTimer * 14) * 2 : Math.sin(player.animTimer * 3) * 1;

  ctx.save();
  // Suit shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(px + 2, py + player.h - 3, player.w - 4, 4);

  // Legs
  const legOffset = player.state === "walk" ? Math.sin(player.animTimer * 14) * 4 : 0;
  ctx.fillStyle = "#2b2530";
  ctx.fillRect(px + 5, py + 26 + legOffset * 0.4, 7, 12);
  ctx.fillRect(px + 16, py + 26 - legOffset * 0.4, 7, 12);

  // Thermal suit torso
  ctx.fillStyle = "#485466";
  ctx.fillRect(px + 3, py + 12 + bob, 22, 16);
  // Glowing core strip
  ctx.fillStyle = player.heatEnergy > 0 ? "#ff8c24" : "#38d9ff";
  ctx.fillRect(px + 11, py + 15 + bob, 6, 10);

  // Helmet
  ctx.fillStyle = "#6c7a8e";
  ctx.fillRect(px + 4, py + bob, 20, 13);
  // Visor
  ctx.fillStyle = "#ffd166";
  const visorX = player.facing === 1 ? px + 13 : px + 6;
  ctx.fillRect(visorX, py + 3 + bob, 8, 5);

  // Interaction glow
  if (player.state === "interact") {
    ctx.strokeStyle = "#ffaa33";
    ctx.lineWidth = 2;
    ctx.strokeRect(px - 3, py - 3, player.w + 6, player.h + 6);
  }
  ctx.restore();
};
