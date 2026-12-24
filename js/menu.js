// Magma Thermopile - Main Menu & Instructions Screens
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.renderMenu = function (ctx, time) {
  // Title banner
  ctx.fillStyle = "rgba(18, 13, 22, 0.84)";
  ctx.fillRect(300, 120, 600, 470);
  ctx.strokeStyle = "#ff8c32";
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 120, 600, 470);

  // Glowing title
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255, 140, 50, ${pulse})`;
  ctx.font = "bold 44px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("MAGMA THERMOPILE", 600, 200);

  ctx.fillStyle = "#b9b0c2";
  ctx.font = "15px Courier New";
  ctx.fillText("2D Volcanic Logic Puzzle", 600, 235);

  // Buttons: PLAY, INSTRUCTIONS, EXIT
  const buttons = [
    { label: "PLAY", y: 285, color: "#2de39a" },
    { label: "INSTRUCTIONS", y: 365, color: "#38d9ff" },
    { label: "EXIT", y: 445, color: "#ff6b6b" }
  ];

  for (const b of buttons) {
    ctx.fillStyle = "#261e2b";
    ctx.fillRect(450, b.y, 300, 54);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(450, b.y, 300, 54);
    ctx.fillStyle = b.color;
    ctx.font = "bold 20px Courier New";
    ctx.fillText(b.label, 600, b.y + 34);
  }
};

window.MagmaGame.renderInstructions = function (ctx) {
  ctx.fillStyle = "rgba(16, 12, 20, 0.92)";
  ctx.fillRect(200, 90, 800, 540);
  ctx.strokeStyle = "#38d9ff";
  ctx.lineWidth = 3;
  ctx.strokeRect(200, 90, 800, 540);

  ctx.fillStyle = "#38d9ff";
  ctx.font = "bold 28px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("INSTRUCTIONS", 600, 145);

  const lines = [
    "MOVE & JUMP:       Arrow Keys or W / A / D",
    "COLLECT EMBER:     Approach glowing ember & press E",
    "ALIGN THERMOPILE:  Press R near machine or Click it",
    "TRANSFER HEAT:     Press SPACE near aligned thermopile",
    "OPEN EXIT:         Power all thermopiles to unlock doors",
    "HAZARDS:           Avoid lava pools! Watch for basalt vents",
    "                   & drifting fog in Level 2.",
    "AUDIO / RESTART:   M to Mute/Unmute | R on result screen"
  ];

  ctx.textAlign = "left";
  ctx.fillStyle = "#f4e8d8";
  ctx.font = "16px Courier New";
  lines.forEach((line, idx) => {
    ctx.fillText(line, 255, 205 + idx * 38);
  });

  // Back button
  ctx.fillStyle = "#ff8c32";
  ctx.fillRect(470, 545, 260, 48);
  ctx.fillStyle = "#120d16";
  ctx.font = "bold 18px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("BACK TO MENU", 600, 576);
};
