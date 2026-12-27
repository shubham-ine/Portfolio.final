const revealItems = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const snowfallCanvas = document.querySelector("#snowfall-canvas");

if (snowfallCanvas instanceof HTMLCanvasElement) {
  const snowContext = snowfallCanvas.getContext("2d");
  let snowflakes = [];
  let animationFrameId = 0;

  const createSnowflake = (startAtTop = true) => {
    const depth = Math.random();
    const driftDirection = Math.random() < 0.5 ? -1 : 1;
    return {
      x: Math.random() * window.innerWidth,
      y: startAtTop ? -Math.random() * 48 : Math.random() * window.innerHeight,
      radius: 0.7 + depth * 1.8,
      speed: 0.1 + depth * 0.28,
      drift: driftDirection * (0.035 + Math.random() * 0.12),
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.006,
      opacity: 0.3 + depth * 0.5,
    };
  };

  const resizeSnowfall = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    snowfallCanvas.width = Math.round(width * pixelRatio);
    snowfallCanvas.height = Math.round(height * pixelRatio);
    snowfallCanvas.style.width = `${width}px`;
    snowfallCanvas.style.height = `${height}px`;
    snowContext?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const snowflakeCount = Math.round(width < 760 ? 34 : width / 18);
    snowflakes = Array.from({ length: snowflakeCount }, () => createSnowflake(false));
  };

  const drawSnowfall = () => {
    if (!snowContext) {
      return;
    }

    snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const flake of snowflakes) {
      flake.y += flake.speed;
      flake.sway += flake.swaySpeed;
      flake.x += flake.drift + Math.sin(flake.sway) * 0.06;

      if (flake.y > window.innerHeight + flake.radius) {
        Object.assign(flake, createSnowflake(true));
        flake.y = -flake.radius;
      }

      if (flake.x > window.innerWidth + flake.radius) {
        flake.x = -flake.radius;
      } else if (flake.x < -flake.radius) {
        flake.x = window.innerWidth + flake.radius;
      }

      snowContext.beginPath();
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      snowContext.fill();
    }

    animationFrameId = window.requestAnimationFrame(drawSnowfall);
  };

  resizeSnowfall();
  window.addEventListener("resize", resizeSnowfall);

  if (!reduceMotion) {
    animationFrameId = window.requestAnimationFrame(drawSnowfall);
  }

  window.addEventListener("beforeunload", () => {
    window.cancelAnimationFrame(animationFrameId);
  });
}

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const butterflyStage = document.querySelector("#butterfly-stage");
const butterfly = document.querySelector("#morpho-butterfly");
const butterflyTrail = document.querySelector("#butterfly-trail");
const nameMark = document.querySelector("#hero-title");
const namePerch = nameMark?.querySelector("span:nth-child(7)");

if (
  butterflyStage instanceof HTMLElement &&
  butterfly instanceof SVGSVGElement &&
  butterflyTrail instanceof HTMLElement &&
  nameMark instanceof HTMLElement &&
  namePerch instanceof HTMLElement
) {
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  let butterflyWidth;
  let butterflyHeight;
  const updateButterflySize = () => {
    butterflyWidth = Number.parseFloat(getComputedStyle(butterfly).width);
    butterflyHeight = Number.parseFloat(getComputedStyle(butterfly).height);
  };
  updateButterflySize();
  const getLocalRect = (element, stageRect = butterflyStage.getBoundingClientRect()) => {
    const elementRect = element.getBoundingClientRect();
    return {
      left: elementRect.left - stageRect.left,
      top: elementRect.top - stageRect.top,
      width: elementRect.width,
      height: elementRect.height,
    };
  };
  const placeButterfly = (x, y, tilt, scale = 1, depth = 1) => {
    butterfly.style.left = `${x}px`;
    butterfly.style.top = `${y}px`;
    butterfly.style.transform = `translate(-50%, -50%) rotate(${tilt}deg) scale(${scale})`;
    butterfly.style.zIndex = depth > 0 ? "2" : "0";
  };
  const getPerchPoint = () => {
    const perchRect = getLocalRect(namePerch);
    const fontSize = Number.parseFloat(getComputedStyle(nameMark).fontSize);
    return {
      x: perchRect.left + perchRect.width - fontSize * 0.06,
      y: perchRect.top + perchRect.height + fontSize * 0.06,
    };
  };
  const perchButterfly = () => {
    const point = getPerchPoint();
    placeButterfly(point.x, point.y, 0, 1, 2);
    butterfly.classList.add("is-perched");
    return point;
  };
  let orbitVariation = {
    offsetX: 0,
    offsetY: 0,
    radiusX: 1,
    radiusY: 1,
  };
  const getOrbitGeometry = (stageRect) => {
    const nameRect = getLocalRect(nameMark, stageRect);
    const centerX = nameRect.left + nameRect.width / 2;
    const centerY = nameRect.top + nameRect.height / 2;
    const rotatedRadius = Math.hypot(butterflyWidth, butterflyHeight) / 2;
    const safeHalfWidth = nameRect.width / 2 + rotatedRadius + 8;
    const safeHalfHeight = nameRect.height / 2 + rotatedRadius + 8;

    return {
      centerX: centerX + safeHalfWidth * orbitVariation.offsetX,
      centerY: centerY + safeHalfHeight * orbitVariation.offsetY,
      rightEdge: nameRect.left + nameRect.width,
      radiusX: safeHalfWidth * 1.03 * orbitVariation.radiusX,
      radiusY: safeHalfHeight * 1.12 * orbitVariation.radiusY,
    };
  };
  const getOrbitPoint = (geometry, angle, spiralFactor, direction, progress, phaseOffset) => {
    const depth = Math.sin(angle);
    const frontness = (depth + 1) / 2;
    const positionAt = (currentAngle, currentProgress) => ({
      x: geometry.centerX
        + geometry.radiusX * (
          Math.cos(currentAngle) * spiralFactor
          + Math.sin(currentAngle * 2.3 + phaseOffset) * 0.025
        ),
      y: geometry.centerY
        + geometry.radiusY * (
          Math.sin(currentAngle) * 0.46 * spiralFactor
          + (currentProgress - 0.5) * 1.2
          + Math.sin(currentAngle * 1.7 + phaseOffset) * 0.025
        ),
    });
    const { x, y } = positionAt(angle, progress);
    const nextAngle = angle + direction * 0.01;
    const nextPoint = positionAt(nextAngle, Math.min(1, progress + 0.003));
    const nextX = nextPoint.x;
    const nextY = nextPoint.y;
    const tangentX = nextX - x;
    const tangentY = nextY - y;

    return {
      x,
      y,
      scale: 0.72 + frontness * 0.28,
      tilt: Math.atan2(tangentX, -tangentY) * (180 / Math.PI),
      tangentX,
      tangentY,
      depth,
    };
  };

  if (reduceMotion) {
    perchButterfly();
    void document.fonts.ready.then(() => {
      updateButterflySize();
      perchButterfly();
    });
  } else {
    perchButterfly();
    let phase = "perched";
    let flightStartedAt = performance.now();
    let flightDuration = 0;
    let phaseEndsAt = flightStartedAt + randomBetween(1000, 1800);
    let transitionStartedAt = 0;
    let transitionDuration = 0;
    let nextSparkleAt = 0;
    let lastFrameAt = performance.now();
    let orbitAngle = randomBetween(0, Math.PI * 2);
    let orbitDirection = Math.random() < 0.5 ? -1 : 1;
    let orbitSpeed = (Math.PI * 2) / randomBetween(10000, 12000);
    let orbitPhase = randomBetween(0, Math.PI * 2);
    let landingFrom = null;
    let takeoffFrom = null;
    let landingApproachX = 0;

    const scheduleFlight = (now) => {
      const fullTurn = Math.PI * 2;
      const normalizedAngle = ((orbitAngle % fullTurn) + fullTurn) % fullTurn;
      const distanceToRightEdge = orbitDirection > 0
        ? (fullTurn - normalizedAngle) % fullTurn
        : normalizedAngle;
      flightDuration =
        (distanceToRightEdge + randomBetween(1.25, 1.55) * fullTurn) / orbitSpeed;
      flightStartedAt = now;
      phaseEndsAt = now + flightDuration;
    };
    const leaveSparkle = (x, y, depth, angle) => {
      const sparkle = document.createElement("span");
      sparkle.className = `butterfly-sparkle${Math.random() > 0.7 ? " is-bright" : ""}`;
      sparkle.style.left = `${x + randomBetween(-3, 3)}px`;
      sparkle.style.top = `${y + randomBetween(-3, 3)}px`;
      sparkle.style.zIndex = depth > 0 ? "1" : "0";
      sparkle.style.setProperty("--spark-size", `${randomBetween(4, 7)}px`);
      sparkle.style.setProperty("--spark-dx", `${randomBetween(-8, 8)}px`);
      sparkle.style.setProperty("--spark-dy", `${randomBetween(-10, 4)}px`);
      sparkle.style.setProperty("--spark-angle", `${angle}deg`);
      sparkle.addEventListener("animationend", () => sparkle.remove(), { once: true });
      butterflyTrail.append(sparkle);
    };
    const animateButterfly = (now) => {
      const delta = Math.min(now - lastFrameAt, 50);
      lastFrameAt = now;
      const stageRect = butterflyStage.getBoundingClientRect();

      if (phase === "flying") {
        const geometry = getOrbitGeometry(stageRect);
        const progress = Math.min(1, (now - flightStartedAt) / flightDuration);
        const spiralFactor =
          1.02
          + Math.sin(orbitAngle * 1.7 + orbitPhase) * 0.035
          + Math.sin(progress * Math.PI * 2.4 + orbitPhase) * 0.015;
        orbitAngle += delta * orbitSpeed * orbitDirection;
        const point = getOrbitPoint(
          geometry,
          orbitAngle,
          spiralFactor,
          orbitDirection,
          progress,
          orbitPhase,
        );
        placeButterfly(point.x, point.y, point.tilt, point.scale, point.depth);
        butterfly.classList.remove("is-perched");
        if (now >= nextSparkleAt) {
          leaveSparkle(
            point.x - point.tangentX * 8,
            point.y - point.tangentY * 8,
            point.depth,
            Math.atan2(point.tangentY, point.tangentX) * (180 / Math.PI),
          );
          nextSparkleAt = now + randomBetween(70, 110);
        }

        if (now >= phaseEndsAt) {
          phase = "landing";
          transitionStartedAt = now;
          transitionDuration = randomBetween(1100, 1450);
          phaseEndsAt = now + transitionDuration;
          landingFrom = point;
          landingApproachX = geometry.rightEdge + butterflyWidth / 2 + 8;
        }
      } else if (phase === "landing") {
        const progress = Math.min(1, (now - transitionStartedAt) / transitionDuration);
        const verticalProgress = Math.min(1, progress / 0.72);
        const verticalEase = 1 - Math.pow(1 - verticalProgress, 3);
        const horizontalProgress = Math.max(0, (progress - 0.72) / 0.28);
        const horizontalEase =
          horizontalProgress * horizontalProgress * (3 - 2 * horizontalProgress);
        const target = getPerchPoint();
        const x = progress < 0.72
          ? landingFrom.x + (landingApproachX - landingFrom.x) * verticalEase
          : landingApproachX + (target.x - landingApproachX) * horizontalEase;
        const y = landingFrom.y + (target.y - landingFrom.y) * verticalEase;
        const tilt = landingFrom.tilt * (1 - verticalEase);
        const scale = landingFrom.scale + (1 - landingFrom.scale) * verticalEase;
        placeButterfly(x, y, tilt, scale, 2);

        if (progress >= 1) {
          phase = "perched";
          phaseEndsAt = now + randomBetween(4200, 5800);
          butterfly.classList.add("is-perched");
        }
      } else if (phase === "takeoff") {
        const progress = Math.min(1, (now - transitionStartedAt) / transitionDuration);
        const sideProgress = Math.min(1, progress / 0.4);
        const sideEase = sideProgress * sideProgress * (3 - 2 * sideProgress);
        const orbitProgress = Math.max(0, (progress - 0.4) / 0.6);
        const orbitEase = orbitProgress * orbitProgress * (3 - 2 * orbitProgress);
        orbitAngle += delta * orbitSpeed * orbitDirection * 0.35;
        const geometry = getOrbitGeometry(stageRect);
        const spiralFactor = 1.02 + Math.sin(orbitAngle * 1.7 + orbitPhase) * 0.035;
        const target = getOrbitPoint(
          geometry,
          orbitAngle,
          spiralFactor,
          orbitDirection,
          0,
          orbitPhase,
        );
        const x = progress < 0.4
          ? takeoffFrom.x + (landingApproachX - takeoffFrom.x) * sideEase
          : landingApproachX + (target.x - landingApproachX) * orbitEase;
        const y = progress < 0.4
          ? takeoffFrom.y
          : takeoffFrom.y + (target.y - takeoffFrom.y) * orbitEase;
        const tilt = target.tilt * orbitEase;
        const scale = 1 + (target.scale - 1) * orbitEase;
        placeButterfly(x, y, tilt, scale, 2);
        butterfly.classList.remove("is-perched");
        if (now >= nextSparkleAt) {
          leaveSparkle(
            x - target.tangentX * 8,
            y - target.tangentY * 8,
            1,
            Math.atan2(target.tangentY, target.tangentX) * (180 / Math.PI),
          );
          nextSparkleAt = now + randomBetween(70, 110);
        }

        if (progress >= 1) {
          phase = "flying";
          scheduleFlight(now);
        }
      } else {
        const perchPoint = perchButterfly();
        if (now >= phaseEndsAt) {
          phase = "takeoff";
          transitionStartedAt = now;
          transitionDuration = randomBetween(950, 1350);
          phaseEndsAt = now + transitionDuration;
          orbitDirection = Math.random() < 0.5 ? -1 : 1;
          orbitSpeed = (Math.PI * 2) / randomBetween(10000, 12000);
          orbitPhase = randomBetween(0, Math.PI * 2);
          orbitVariation = {
            offsetX: randomBetween(-0.06, 0.06),
            offsetY: randomBetween(-0.08, 0.08),
            radiusX: randomBetween(0.9, 1.12),
            radiusY: randomBetween(0.9, 1.16),
          };
          const geometry = getOrbitGeometry(stageRect);
          orbitAngle = 0;
          landingApproachX = geometry.rightEdge + butterflyWidth / 2 + 8;
          takeoffFrom = { ...perchPoint, tilt: 0, scale: 1 };
        }
      }

      requestAnimationFrame(animateButterfly);
    };

    requestAnimationFrame(animateButterfly);
  }

  window.addEventListener("resize", () => {
    updateButterflySize();
    if (reduceMotion) {
      perchButterfly();
    }
  });
}

const backgroundMusic = document.querySelector("#background-music");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector(".music-toggle-label");
const musicIcon = document.querySelector(".music-toggle-icon");
const musicStatus = document.querySelector("#music-status");
const musicWidget = document.querySelector(".hero-music");
const musicVisualizer = document.querySelector("#music-visualizer");

if (
  backgroundMusic instanceof HTMLAudioElement &&
  musicToggle instanceof HTMLButtonElement &&
  musicLabel instanceof HTMLElement &&
  musicIcon instanceof HTMLElement &&
  musicStatus instanceof HTMLElement &&
  musicWidget instanceof HTMLElement &&
  musicVisualizer instanceof HTMLCanvasElement
) {
  backgroundMusic.loop = true;

  let audioContext;
  let analyser;
  let source;
  let frequencyData;
  let smoothedEnergy = 0;
  const barLevels = new Float32Array(18);

  const setupVisualizer = () => {
    if (analyser) {
      if (audioContext?.state === "suspended") {
        void audioContext.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    audioContext = new AudioContextClass();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.72;
    source = audioContext.createMediaElementSource(backgroundMusic);
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    frequencyData = new Uint8Array(analyser.frequencyBinCount);
  };

  const drawVisualizer = () => {
    const context = musicVisualizer.getContext("2d");
    if (!context) {
      return;
    }

    const width = musicVisualizer.width;
    const height = musicVisualizer.height;
    const centerY = height / 2;
    const isPlaying = !backgroundMusic.paused && !backgroundMusic.ended;

    context.clearRect(0, 0, width, height);

    if (analyser && frequencyData) {
      analyser.getByteFrequencyData(frequencyData);
    }

    const time = performance.now() * 0.001;
    const barCount = 18;
    let energy = 0;
    if (frequencyData) {
      for (let index = 1; index < Math.min(170, frequencyData.length); index += 1) {
        const level = frequencyData[index] / 255;
        energy += level * level;
      }
      energy = Math.sqrt(energy / Math.max(1, Math.min(170, frequencyData.length) - 1));
    }

    const targetEnergy = isPlaying ? energy : 0;
    const smoothing = targetEnergy > smoothedEnergy ? 0.32 : 0.11;
    smoothedEnergy += (targetEnergy - smoothedEnergy) * smoothing;
    const barWidth = 3.2;
    const gap = (width - barCount * barWidth) / (barCount - 1);
    const barGradient = context.createLinearGradient(0, 0, width, 0);
    barGradient.addColorStop(0, "#8b5cf6");
    barGradient.addColorStop(0.24, "#586dff");
    barGradient.addColorStop(0.5, "#16b8ff");
    barGradient.addColorStop(0.76, "#19e0d2");
    barGradient.addColorStop(1, "#8cf7b2");
    const glowColors = ["#a678ff", "#6489ff", "#38caff", "#38eedc", "#a0ffc2"];

    for (let index = 0; index < barCount; index += 1) {
      const lowBin = Math.max(1, Math.floor(Math.pow(170, index / barCount)));
      const highBin = Math.max(lowBin, Math.floor(Math.pow(170, (index + 1) / barCount)));
      let bandLevel = 0;

      if (isPlaying && frequencyData) {
        for (let bin = lowBin; bin <= Math.min(highBin, frequencyData.length - 1); bin += 1) {
          bandLevel += frequencyData[bin] / 255;
        }
        bandLevel /= Math.max(1, highBin - lowBin + 1);
      }

      const idleMotion = 0.08 + (Math.sin(time * 3.2 - index * 0.42) + 1) * 0.08;
      const travelingPulse = (Math.sin(time * 5 - index * 0.58) + 1) * 0.5;
      const frequencyShape = Math.pow(bandLevel, 1.15);
      const targetBar = isPlaying
        ? Math.min(1, frequencyShape * (0.55 + travelingPulse * 0.45) + smoothedEnergy * travelingPulse * 0.38)
        : idleMotion;
      const barSmoothing = targetBar > barLevels[index] ? 0.38 : 0.16;
      barLevels[index] += (targetBar - barLevels[index]) * barSmoothing;
      const barHeight = 2 + barLevels[index] * (7 + smoothedEnergy * 9);
      const x = index * (barWidth + gap);
      const y = centerY - barHeight;
      const glowColor = glowColors[Math.min(
        glowColors.length - 1,
        Math.floor((index / barCount) * glowColors.length),
      )];

      context.globalAlpha = 0.58 + barLevels[index] * 0.42;
      context.fillStyle = barGradient;
      context.shadowColor = glowColor;
      context.shadowBlur = 2 + barLevels[index] * 5;
      context.beginPath();
      context.roundRect(x, y, barWidth, barHeight * 2, barWidth / 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;
    context.strokeStyle = `rgba(130, 224, 255, ${0.12 + smoothedEnergy * 0.3})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, centerY);
    context.lineTo(width, centerY);
    context.stroke();

    requestAnimationFrame(drawVisualizer);
  };

  requestAnimationFrame(drawVisualizer);

  const updateMusicControls = () => {
    if (backgroundMusic.error) {
      return;
    }

    const isPlaying = !backgroundMusic.paused && !backgroundMusic.ended;
    musicWidget.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause audio" : "Play audio");
    musicLabel.textContent = isPlaying ? "Pause audio" : "Play audio";
    musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";

    if (isPlaying) {
      musicStatus.textContent = "Audio is playing";
    } else if (backgroundMusic.ended) {
      musicStatus.textContent = "Audio finished · press play to restart";
    } else if (backgroundMusic.currentTime > 0) {
      musicStatus.textContent = "Audio paused · press play to resume";
    } else {
      musicStatus.textContent = "Press play to start audio";
    }
  };

  const startBackgroundMusic = async () => {
    try {
      setupVisualizer();
      await backgroundMusic.play();
      updateMusicControls();
    } catch (error) {
      updateMusicControls();

      if (
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || (error.name === "AbortError" && backgroundMusic.paused))
      ) {
        return;
      }

      if (backgroundMusic.error) {
        return;
      }

      musicStatus.textContent = "Could not play audio";
      console.error("Background audio could not be played.", error);
    }
  };

  backgroundMusic.addEventListener("play", updateMusicControls);
  backgroundMusic.addEventListener("pause", updateMusicControls);
  backgroundMusic.addEventListener("ended", updateMusicControls);
  backgroundMusic.addEventListener("error", () => {
    musicWidget.classList.remove("is-playing");
    musicToggle.disabled = true;
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Audio unavailable");
    musicLabel.textContent = "Audio unavailable";
    musicIcon.textContent = "×";
    musicStatus.textContent =
      window.location.protocol === "file:"
        ? "Open through a local server to load background audio"
        : "Could not load background audio";
    console.error("Background audio failed to load.", backgroundMusic.error);
  });
  musicToggle.addEventListener("click", () => {
    if (backgroundMusic.paused || backgroundMusic.ended) {
      if (backgroundMusic.ended) {
        backgroundMusic.currentTime = 0;
      }

      void startBackgroundMusic();
    } else {
      backgroundMusic.pause();
    }
  });

  void startBackgroundMusic();
}
