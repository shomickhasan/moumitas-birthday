(function () {
  "use strict";

  const config = window.SURPRISE_CONFIG;
  const canvas = document.getElementById("celebration-canvas");
  const context = canvas.getContext("2d", { alpha: true });
  const soundToggle = document.getElementById("sound-toggle");
  const countdown = document.getElementById("wish-countdown");
  const cakeScene = document.querySelector(".cake-scene");
  const candles = cakeScene.querySelectorAll(".candle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || config.motion.reducedMotion;
  const particles = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frameId = 0;
  let activeStage = "";
  let countdownTimers = [];
  let lastBurst = 0;
  let lastConfetti = 0;
  let lastFrame = 0;
  let muted = true;
  let audioContext = null;
  let soundOutput = null;
  let soundRequest = 0;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, config.portrait.maxDevicePixelRatio);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (activeStage) draw(performance.now());
  }

  function addBurst(x, y, amount) {
    const available = config.motion.celebrationParticleCount - particles.length;
    for (let index = 0; index < Math.min(amount, available); index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.1 + Math.random() * 3.8;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.75 + Math.random() * 0.75,
        alpha: 0.75 + Math.random() * 0.25,
        size: 0.7 + Math.random() * 1.1,
        color: Math.random() > 0.35 ? config.colors.goldLight : config.colors.gold,
        confetti: false
      });
    }
  }

  function addConfetti() {
    particles.push({
      x: Math.random() * width,
      y: -8,
      vx: (Math.random() - 0.5) * 0.7,
      vy: 0.8 + Math.random() * 1.6,
      life: 2.8 + Math.random() * 1.4,
      alpha: 0.75,
      size: 2 + Math.random() * 3,
      color: [config.colors.gold, config.colors.olive, "#fff3d6"][Math.floor(Math.random() * 3)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.11,
      confetti: true
    });
  }

  function draw(time, step = 0) {
    context.clearRect(0, 0, width, height);
    if (activeStage === "stage-celebration" && step) {
      if (time - lastBurst > 1120) {
        const side = Math.random() < 0.5 ? 0.08 : 0.68;
        addBurst(width * (side + Math.random() * 0.24), height * (0.13 + Math.random() * 0.29), 47);
        lastBurst = time;
      }
      if (time - lastConfetti > 88) {
        if (particles.length < config.motion.celebrationParticleCount) addConfetti();
        lastConfetti = time;
      }
    }

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      particle.vy += (particle.confetti ? 0.009 : 0.027) * step;
      particle.life -= 0.014 * step;
      if (particle.life <= 0 || particle.y > height + 20) {
        particles.splice(index, 1);
        continue;
      }
      context.globalAlpha = particle.alpha * Math.min(1, particle.life);
      context.fillStyle = particle.color;
      if (particle.confetti) {
        context.save();
        context.translate(particle.x, particle.y);
        particle.rotation += particle.spin * step;
        context.rotate(particle.rotation);
        const ribbonWidth = particle.size * (0.3 + Math.abs(Math.cos(particle.rotation)) * 0.7);
        context.fillRect(-ribbonWidth / 2, -particle.size, ribbonWidth, particle.size * 2);
        context.restore();
      } else {
        context.strokeStyle = particle.color;
        context.lineWidth = particle.size;
        context.beginPath();
        context.moveTo(particle.x - particle.vx * 4, particle.y - particle.vy * 4);
        context.lineTo(particle.x, particle.y);
        context.stroke();
        context.fillStyle = "#fff3d6";
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;

    if (activeStage === "stage-ending" || activeStage === "stage-celebration") {
      for (let index = 0; index < 38; index += 1) {
        const gold = index % 4 === 0;
        const x = ((index * 0.61803399) % 1) * width;
        const drift = gold && !reducedMotion ? Math.sin(time * 0.0004 + index) * 10 : 0;
        const y = ((index * 0.41421356 + 0.08) % 1) * height + drift;
        const alpha = 0.18 + (Math.sin(time * 0.001 + index) + 1) * 0.16;
        context.globalAlpha = reducedMotion ? 0.3 : alpha;
        context.fillStyle = gold ? config.colors.goldLight : "#fff3d6";
        context.shadowColor = context.fillStyle;
        context.shadowBlur = gold ? 9 : 0;
        context.beginPath();
        if (index % 5 === 0) {
          context.moveTo(x, y - 3.2);
          context.lineTo(x + 1, y - 1);
          context.lineTo(x + 3.2, y);
          context.lineTo(x + 1, y + 1);
          context.lineTo(x, y + 3.2);
          context.lineTo(x - 1, y + 1);
          context.lineTo(x - 3.2, y);
          context.lineTo(x - 1, y - 1);
          context.closePath();
        } else {
          context.arc(x, y, 0.9, 0, Math.PI * 2);
        }
        context.fill();
      }
      context.globalAlpha = 1;
      context.shadowBlur = 0;
    }
  }

  function animate(time) {
    const step = lastFrame ? Math.min(2, (time - lastFrame) / (1000 / 60)) : 1;
    lastFrame = time;
    draw(time, step);
    frameId = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
    context.clearRect(0, 0, width, height);
    particles.length = 0;
  }

  function clearCountdown() {
    countdownTimers.forEach(window.clearTimeout);
    countdownTimers = [];
  }

  function playChime() {
    if (muted || audioContext?.state !== "running") return;
    const now = audioContext.currentTime;
    [523.25, 659.25, 783.99].forEach(function (frequency, index) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.08, now + index * 0.16 + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.16 + 0.48);
      oscillator.connect(gain);
      gain.connect(soundOutput);
      oscillator.onended = function () {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(now + index * 0.16);
      oscillator.stop(now + index * 0.16 + 0.5);
    });
  }

  function setMuted(value) {
    muted = value;
    if (soundOutput) soundOutput.gain.value = muted ? 0 : 1;
    soundToggle.textContent = muted ? "Sound off" : "Sound on";
    soundToggle.setAttribute("aria-pressed", String(!muted));
  }

  async function toggleSound() {
    const request = ++soundRequest;
    setMuted(!muted);
    if (muted) return;
    try {
      if (!audioContext) {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        audioContext = new AudioContextConstructor();
        soundOutput = audioContext.createGain();
        soundOutput.connect(audioContext.destination);
      }
      if (audioContext.state !== "running") await audioContext.resume();
      if (request === soundRequest && activeStage === "stage-celebration") playChime();
    } catch {
      if (request !== soundRequest) return;
      setMuted(true);
      soundToggle.textContent = "Sound unavailable";
    }
  }

  function enter(stageId) {
    activeStage = stageId;
    stopAnimation();
    if (stageId === "stage-celebration") {
      lastBurst = performance.now();
      lastConfetti = lastBurst;
      if (!reducedMotion) {
        addBurst(width * 0.23, height * 0.26, 43);
        addBurst(width * 0.76, height * 0.37, 48);
      }
      playChime();
    }
    if (reducedMotion) {
      draw(performance.now());
    } else {
      frameId = window.requestAnimationFrame(animate);
    }
  }

  function leave(stageId) {
    if (activeStage) {
      activeStage = "";
      stopAnimation();
    }
    if (stageId === "stage-cake") clearCountdown();
  }

  function startWishCountdown(onComplete) {
    clearCountdown();
    cakeScene.classList.add("is-wishing");
    config.cake.countdown.forEach(function (number, index) {
      countdownTimers.push(window.setTimeout(function () {
        countdown.textContent = number;
        countdown.classList.remove("is-ticking");
        void countdown.offsetWidth;
        countdown.classList.add("is-ticking");
      }, index * config.cake.countdownInterval));
    });

    const countdownEnd = config.cake.countdown.length * config.cake.countdownInterval;
    countdownTimers.push(window.setTimeout(function () {
      countdown.textContent = "ইচ্ছেটা পূরণ হোক…";
      countdown.classList.remove("is-ticking");
      candles.forEach(function (candle, index) {
        countdownTimers.push(window.setTimeout(function () {
          candle.classList.add("is-out", "is-smoking");
        }, index * config.cake.candleInterval));
      });
    }, countdownEnd));
    countdownTimers.push(window.setTimeout(function () {
      countdown.textContent = "";
      if (typeof onComplete === "function") onComplete();
    }, countdownEnd + (candles.length - 1) * config.cake.candleInterval + config.cake.smokeDelay));
  }

  soundToggle.addEventListener("click", toggleSound);
  window.addEventListener("resize", resize, { passive: true });
  resize();

  window.BirthdayCelebration = {
    enter: enter,
    leave: leave,
    reset: function () {
      clearCountdown();
      activeStage = "";
      stopAnimation();
      cakeScene.classList.remove("is-wishing");
      countdown.classList.remove("is-ticking");
      candles.forEach(function (candle) {
        candle.classList.remove("is-out", "is-smoking");
      });
    },
    startWishCountdown: startWishCountdown
  };
}());
