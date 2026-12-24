// Magma Thermopile - HUD & Screen Management
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.renderHUD = function (ctx, state) {
  // Fixed top HUD bar (0..72px)
  ctx.fillStyle = "#120d16";
  ctx.fillRect(0, 0, 1200, 72);
  ctx.fillStyle = "#3c2e42";
  ctx.fillRect(0, 70, 1200, 2);

  ctx.fillStyle = "#ff8c32";
  ctx.font = "bold 16px Courier New";
  ctx.textAlign = "left";
  ctx.fillText(`MAGMA THERMOPILE  |  LEVEL ${state.level || 1}`, 20, 28);

  ctx.fillStyle = "#b9b0c2";
  ctx.font = "13px Courier New";
  ctx.fillText(state.objective || "Collect ember heat, align thermopile, and power the exit.", 20, 52);
};
