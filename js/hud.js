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

  // Heat Energy Meter
  const heat = Math.round(state.heatEnergy || 0);
  const maxHeat = state.maxHeatEnergy || 100;
  const meterX = 430;
  const meterY = 16;
  const meterW = 190;
  const meterH = 18;

  ctx.fillStyle = "#b9b0c2";
  ctx.font = "bold 12px Courier New";
  ctx.fillText(`HEAT ENERGY: ${heat}/${maxHeat}`, meterX, meterY + 34);

  ctx.fillStyle = "#241b29";
  ctx.fillRect(meterX, meterY, meterW, meterH);
  const fillW = Math.max(0, Math.min(1, heat / maxHeat)) * (meterW - 4);
  const grad = ctx.createLinearGradient(meterX, 0, meterX + meterW, 0);
  grad.addColorStop(0, "#ff5400");
  grad.addColorStop(1, "#ffbd00");
  ctx.fillStyle = grad;
  ctx.fillRect(meterX + 2, meterY + 2, fillW, meterH - 4);
  ctx.strokeStyle = "#5c4766";
  ctx.lineWidth = 2;
  ctx.strokeRect(meterX, meterY, meterW, meterH);
};
