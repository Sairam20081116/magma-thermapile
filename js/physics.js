// Magma Thermopile - Collision & Physics System
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.rectsOverlap = function (a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
};

window.MagmaGame.resolveCollisions = function (player, solids, dt) {
  // Horizontal movement & resolution
  player.x += player.vx * dt;
  for (const s of solids) {
    if (window.MagmaGame.rectsOverlap(player, s)) {
      if (player.vx > 0) {
        player.x = s.x - player.w;
      } else if (player.vx < 0) {
        player.x = s.x + s.w;
      }
      player.vx = 0;
    }
  }

  // Vertical movement & resolution
  player.y += player.vy * dt;
  player.onGround = false;
  for (const s of solids) {
    if (window.MagmaGame.rectsOverlap(player, s)) {
      if (player.vy > 0) {
        player.y = s.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        player.y = s.y + s.h;
        player.vy = 0;
      }
    }
  }
};

window.MagmaGame.checkLavaHazard = function (player, lavaPools) {
  for (const lava of lavaPools) {
    if (window.MagmaGame.rectsOverlap(player, lava)) {
      return true;
    }
  }
  return false;
};
