// Magma Thermopile - Phase 1: Project Initialization
(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const GAME_WIDTH = 1200;
  const GAME_HEIGHT = 720;

  let lastTime = 0;
  let elapsedTime = 0;
  let currentLevel = 1;
  let levelTimer = 0;
  let gameState = "MENU"; // "MENU", "INSTRUCTIONS", "PLAYING", "WIN", "LOSE"

  let env = window.MagmaGame.createLevel1Environment();
  let player = window.MagmaGame.createPlayer(84, 502);
  let embers = [window.MagmaGame.createEmber("e1", 265, 312, 60, 0)];
  let thermopiles = [window.MagmaGame.createThermopile("tp1", 588, 374, 90, 50, "d1")];
  let doors = [
    window.MagmaGame.createDoor("d1", 980, 448, 26, 92, [
      { x: 646, y: 407 },
      { x: 993, y: 407 },
      { x: 993, y: 448 }
    ])
  ];
  let fog = window.MagmaGame.createFogSystem(false);
  let vents = [];

  function loadLevel(levelNum) {
    currentLevel = levelNum;
    levelTimer = 0;
    gameState = "PLAYING";
    particles.length = 0;

    if (levelNum === 1) {
      env = window.MagmaGame.createLevel1Environment();
      player = window.MagmaGame.createPlayer(84, 502);
      embers = [window.MagmaGame.createEmber("e1", 265, 312, 60, 0)];
      thermopiles = [window.MagmaGame.createThermopile("tp1", 588, 374, 90, 50, "d1")];
      doors = [
        window.MagmaGame.createDoor("d1", 980, 448, 26, 92, [
          { x: 646, y: 407 },
          { x: 993, y: 407 },
          { x: 993, y: 448 }
        ])
      ];
      fog = window.MagmaGame.createFogSystem(false);
      vents = [];
      showStatus("LEVEL 1: COLLECT EMBER (E)", "#ffd166", 3.0);
    } else {
      env = window.MagmaGame.createLevel2Environment();
      player = window.MagmaGame.createPlayer(72, 512);
      embers = [
        window.MagmaGame.createEmber("e1", 340, 210, 65, 1.15),
        window.MagmaGame.createEmber("e2", 360, 520, 65, 1.15)
      ];
      thermopiles = [
        window.MagmaGame.createThermopile("tp1", 610, 174, 135, 50, "d1"),
        window.MagmaGame.createThermopile("tp2", 610, 454, 225, 50, "d2")
      ];
      doors = [
        window.MagmaGame.createDoor("d1", 990, 368, 24, 92, [
          { x: 668, y: 207 },
          { x: 1002, y: 207 },
          { x: 1002, y: 368 }
        ]),
        window.MagmaGame.createDoor("d2", 1030, 368, 24, 92, [
          { x: 668, y: 487 },
          { x: 1042, y: 487 },
          { x: 1042, y: 368 }
        ])
      ];
      fog = window.MagmaGame.createFogSystem(true);
      vents = [
        window.MagmaGame.createBasaltVent(490, 144, 30, 96, 6.5, 2.5, 0),
        window.MagmaGame.createBasaltVent(490, 424, 30, 96, 7.5, 2.5, 3.0)
      ];
      showStatus("LEVEL 2: POWER BOTH THERMOPILES!", "#ff922b", 3.0);
    }
  }
  const particles = [];
  const keys = {};
  let statusMessage = "HEAT AVAILABLE";
  let statusColor = "#ff922b";
  let statusTimer = 2.5;

  function showStatus(msg, color, duration) {
    statusMessage = msg;
    statusColor = color || "#ff922b";
    statusTimer = duration || 2.0;
  }

  function spawnTransferParticles(fromPlayer, toTp) {
    const sx = fromPlayer.x + fromPlayer.w / 2;
    const sy = fromPlayer.y + fromPlayer.h / 2;
    const tx = toTp.x + toTp.w / 2;
    const ty = toTp.y + toTp.h / 2;
    for (let i = 0; i < 12; i++) {
      const t = 0.25 + i * 0.03;
      particles.push({
        x: sx + (Math.random() - 0.5) * 14,
        y: sy + (Math.random() - 0.5) * 14,
        vx: (tx - sx) / t,
        vy: (ty - sy) / t,
        life: t,
        maxLife: t,
        color: toTp.active ? "#2de39a" : "#ff922b",
        size: 5
      });
    }
  }

  window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
    window.MagmaGame.Audio.startAmbience();
    if (e.code === "KeyM" && !e.repeat) {
      const isMuted = window.MagmaGame.Audio.toggleMute();
      showStatus(isMuted ? "AUDIO MUTED" : "AUDIO UNMUTED", "#c8bfe0", 1.4);
    }
    if (e.code === "KeyR" && !e.repeat && (gameState === "WIN" || gameState === "LOSE")) {
      loadLevel(currentLevel);
      return;
    }
    if (gameState !== "PLAYING") return;
    if (e.code === "KeyE" && !e.repeat) {
      const res = window.MagmaGame.tryCollectEmber(player, embers, particles);
      if (res.collected) {
        window.MagmaGame.Audio.playCollect();
        showStatus(`EMBER COLLECTED (+${res.amount} HEAT)`, "#ffd166", 2.0);
      }
    }
    if (e.code === "KeyR" && !e.repeat) {
      const tp = window.MagmaGame.findNearestThermopile(player, thermopiles, 80);
      if (tp && window.MagmaGame.rotateThermopile(tp)) {
        window.MagmaGame.Audio.playRotate();
        const aligned = window.MagmaGame.isThermopileAligned(tp);
        showStatus(aligned ? `ALIGNED (${tp.angle}°)` : `ANGLE: ${tp.angle}° / ${tp.targetAngle}°`, aligned ? "#2de39a" : "#38d9ff", 1.5);
      }
    }
    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      const tp = window.MagmaGame.findNearestThermopile(player, thermopiles, 85);
      if (tp) {
        const res = window.MagmaGame.transferHeatToThermopile(player, tp);
        if (res.status === "ALIGNMENT_REQUIRED") {
          window.MagmaGame.Audio.playWarning();
          showStatus("ALIGNMENT REQUIRED", "#ff6b6b", 1.8);
        } else if (res.status === "INSUFFICIENT_ENERGY") {
          window.MagmaGame.Audio.playWarning();
          showStatus("INSUFFICIENT ENERGY", "#ff6b6b", 1.8);
        } else if (res.status === "CHARGING") {
          window.MagmaGame.Audio.playTransfer();
          showStatus("CHARGING", "#ffd166", 1.6);
          spawnTransferParticles(player, tp);
        } else if (res.status === "THERMOPILE_ACTIVE") {
          window.MagmaGame.Audio.playActivate();
          showStatus("THERMOPILE ACTIVE", "#2de39a", 2.2);
          spawnTransferParticles(player, tp);
        }
      }
    }
  });

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * GAME_WIDTH;
    const my = ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT;

    if (gameState === "MENU") {
      if (mx >= 450 && mx <= 750) {
        if (my >= 285 && my <= 339) {
          window.MagmaGame.Audio.startAmbience();
          loadLevel(1);
        } else if (my >= 365 && my <= 419) {
          gameState = "INSTRUCTIONS";
        } else if (my >= 445 && my <= 499) {
          showStatus("Thanks for playing Magma Thermopile!", "#ff8c32", 2.0);
        }
      }
      return;
    }

    if (gameState === "INSTRUCTIONS") {
      if (mx >= 470 && mx <= 730 && my >= 545 && my <= 593) {
        gameState = "MENU";
      }
      return;
    }

    if (gameState === "WIN") {
      if (mx >= 470 && mx <= 730 && my >= 375 && my <= 423) {
        loadLevel(currentLevel === 1 ? 2 : 1);
      }
      return;
    }

    if (gameState === "LOSE") {
      if (mx >= 470 && mx <= 730 && my >= 375 && my <= 423) {
        loadLevel(currentLevel);
      }
      return;
    }
    for (const tp of thermopiles) {
      if (mx >= tp.x - 10 && mx <= tp.x + tp.w + 10 && my >= tp.y - 10 && my <= tp.y + tp.h + 10) {
        if (window.MagmaGame.rotateThermopile(tp)) {
          window.MagmaGame.Audio.playRotate();
          const aligned = window.MagmaGame.isThermopileAligned(tp);
          showStatus(aligned ? `ALIGNED (${tp.angle}°)` : `ANGLE: ${tp.angle}° / ${tp.targetAngle}°`, aligned ? "#2de39a" : "#38d9ff", 1.5);
        }
        break;
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Background lava glow particles
  const bgSparks = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 47) % GAME_WIDTH,
    y: 120 + ((i * 73) % (GAME_HEIGHT - 160)),
    size: 2 + (i % 3),
    speedY: 12 + (i % 5) * 4,
    phase: i * 0.7
  }));

  function update(dt) {
    elapsedTime += dt;
    if (gameState !== "PLAYING") return;
    levelTimer += dt;
    const doorOpened = window.MagmaGame.updateDoors(doors, thermopiles, dt);
    if (doorOpened) {
      window.MagmaGame.Audio.playDoorOpen();
      const allActive = thermopiles.every((tp) => tp.active);
      const allOpen = doors.every((d) => d.isOpen);
      env.exitDoor.unlocked = allActive && allOpen;
      showStatus(env.exitDoor.unlocked ? "EXIT UNLOCKED!" : "DOOR OPENED", "#2de39a", 2.0);
    }
    const closedDoors = doors.filter((d) => !d.isOpen).map((d) => ({ x: d.x, y: d.y, w: d.w, h: d.h }));
    const activeVents = vents.filter((v) => v.state === "ACTIVE").map((v) => ({ x: v.x, y: v.y, w: v.w, h: v.h }));
    const solids = [...env.walls, ...env.platforms, ...closedDoors, ...activeVents];
    window.MagmaGame.updatePlayerMovement(player, keys, dt, {
      left: 28,
      right: 1172,
      top: 100,
      bottom: 692
    }, solids);

    if (window.MagmaGame.checkLavaHazard(player, env.lavaPools)) {
      player.x = currentLevel === 1 ? 84 : 72;
      player.y = currentLevel === 1 ? 502 : 512;
      player.vx = 0;
      player.vy = 0;
      window.MagmaGame.Audio.playWarning();
      showStatus("LAVA HAZARD! RESPAWNED", "#ff6b6b", 1.6);
    }

    if (
      env.exitDoor.unlocked &&
      window.MagmaGame.rectsOverlap(player, env.exitDoor)
    ) {
      gameState = "WIN";
      window.MagmaGame.Audio.playActivate();
    }

    // Lose condition: not enough total heat left to power remaining thermopiles
    const neededHeat = thermopiles
      .filter((tp) => !tp.active)
      .reduce((sum, tp) => sum + Math.max(0, tp.requiredEnergy - tp.energy), 0);
    const availableEmberHeat = embers
      .filter((e) => !e.collected && !e.cold)
      .reduce((sum, e) => sum + e.energy, 0);
    if (neededHeat > 0 && player.heatEnergy + availableEmberHeat < neededHeat) {
      gameState = "LOSE";
      window.MagmaGame.Audio.playWarning();
    }
    const cooled = window.MagmaGame.updateEmbers(embers, dt);
    window.MagmaGame.updateFog(fog, dt, elapsedTime);
    window.MagmaGame.updateVents(vents, dt);
    if (cooled.length > 0) {
      window.MagmaGame.Audio.playWarning();
      showStatus("EMBER COOLED", "#8e889b", 2.0);
    }
    if (statusTimer > 0) statusTimer -= dt;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (const spark of bgSparks) {
      spark.y -= spark.speedY * dt;
      if (spark.y < 80) {
        spark.y = GAME_HEIGHT - 40;
      }
    }
  }

  function renderBackground() {
    // Dark basalt cave gradient
    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, "#120e15");
    grad.addColorStop(0.55, "#1b141c");
    grad.addColorStop(1, "#2a1412");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle pixel-art basalt brick texture
    ctx.fillStyle = "rgba(42, 34, 46, 0.35)";
    for (let y = 0; y < GAME_HEIGHT; y += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 24;
      for (let x = offset; x < GAME_WIDTH; x += 48) {
        ctx.fillRect(x, y, 44, 28);
      }
    }

    // Distant glowing magma veins
    const pulse = 0.55 + 0.25 * Math.sin(elapsedTime * 2.2);
    ctx.fillStyle = `rgba(255, 88, 24, ${pulse * 0.16})`;
    ctx.fillRect(0, GAME_HEIGHT - 90, GAME_WIDTH, 90);

    // Floating embers in background
    const cooled = window.MagmaGame.updateEmbers(embers, dt);
    window.MagmaGame.updateFog(fog, dt, elapsedTime);
    window.MagmaGame.updateVents(vents, dt);
    if (cooled.length > 0) {
      window.MagmaGame.Audio.playWarning();
      showStatus("EMBER COOLED", "#8e889b", 2.0);
    }
    if (statusTimer > 0) statusTimer -= dt;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (const spark of bgSparks) {
      const alpha = 0.35 + 0.35 * Math.sin(elapsedTime * 3 + spark.phase);
      ctx.fillStyle = `rgba(255, 136, 40, ${alpha})`;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
    }
  }

  function render() {
    renderBackground();
    if (gameState === "MENU") {
      window.MagmaGame.renderMenu(ctx, elapsedTime);
      return;
    }
    if (gameState === "INSTRUCTIONS") {
      window.MagmaGame.renderInstructions(ctx);
      return;
    }
    window.MagmaGame.renderEnvironment(ctx, env, elapsedTime);
    window.MagmaGame.renderDoors(ctx, doors, elapsedTime);
    window.MagmaGame.renderVents(ctx, vents, elapsedTime);
    window.MagmaGame.renderThermopiles(ctx, thermopiles, elapsedTime, fog.density);
    window.MagmaGame.renderEmbers(ctx, embers, elapsedTime);
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.restore();
    }
    window.MagmaGame.renderPlayer(ctx, player);
    window.MagmaGame.renderFog(ctx, fog);
    if (gameState === "PLAYING" && currentLevel === 1) {
      let tut = "Step 1: Collect the glowing Ember (press E)";
      if (player.heatEnergy > 0 && !thermopiles[0].active) {
        tut = window.MagmaGame.isThermopileAligned(thermopiles[0])
          ? "Step 3: Press SPACE near Thermopile to transfer heat!"
          : "Step 2: Align Thermopile (press R or Click it)";
      } else if (thermopiles[0].active) {
        tut = "Step 4: Proceed through the open door to EXIT!";
      }
      ctx.fillStyle = "rgba(18, 13, 22, 0.78)";
      ctx.fillRect(310, 650, 580, 28);
      ctx.fillStyle = "#ffe8cc";
      ctx.font = "bold 13px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(tut, 600, 669);
    }

    window.MagmaGame.renderHUD(ctx, {
      level: currentLevel,
      heatEnergy: player.heatEnergy,
      maxHeatEnergy: player.maxHeatEnergy,
      thermopiles,
      doors,
      embers,
      fogDensity: fog.density,
      ventWarning: vents.some((v) => v.state === "WARNING" || v.state === "ACTIVE"),
      objective: currentLevel === 1
        ? "L1: Collect Ember (E), Align TP (R/Click), Transfer (Space), Exit!"
        : "L2: Power BOTH Thermopiles before embers cool!",
      statusMessage,
      statusColor,
      statusTimer
    });

    if (gameState === "WIN") {
      ctx.fillStyle = "rgba(10, 8, 14, 0.78)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.fillStyle = "#1c1521";
      ctx.fillRect(380, 220, 440, 260);
      ctx.strokeStyle = "#2de39a";
      ctx.lineWidth = 3;
      ctx.strokeRect(380, 220, 440, 260);

      ctx.fillStyle = "#2de39a";
      ctx.font = "bold 28px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(`LEVEL ${currentLevel} COMPLETED`, 600, 290);

      ctx.fillStyle = "#f4e8d8";
      ctx.font = "15px Courier New";
      ctx.fillText("Thermopile powered & exit reached!", 600, 335);

      ctx.fillStyle = "#ff8c32";
      ctx.fillRect(470, 375, 260, 48);
      ctx.fillStyle = "#120d16";
      ctx.font = "bold 16px Courier New";
      ctx.fillText(currentLevel === 1 ? "CONTINUE TO LEVEL 2" : "PLAY AGAIN", 600, 405);
    }

    if (gameState === "LOSE") {
      ctx.fillStyle = "rgba(10, 8, 14, 0.82)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      ctx.fillStyle = "#1c1521";
      ctx.fillRect(380, 220, 440, 260);
      ctx.strokeStyle = "#ff4d2e";
      ctx.lineWidth = 3;
      ctx.strokeRect(380, 220, 440, 260);

      ctx.fillStyle = "#ff4d2e";
      ctx.font = "bold 26px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("LEVEL FAILED", 600, 285);

      ctx.fillStyle = "#f4e8d8";
      ctx.font = "14px Courier New";
      ctx.fillText("Embers cooled before thermopiles were powered.", 600, 330);

      ctx.fillStyle = "#ff8c32";
      ctx.fillRect(470, 375, 260, 48);
      ctx.fillStyle = "#120d16";
      ctx.font = "bold 16px Courier New";
      ctx.fillText("RESTART LEVEL (R)", 600, 405);
    }
  }

  function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
})();
