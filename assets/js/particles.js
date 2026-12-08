(function () {
  "use strict";

  const config = window.SURPRISE_CONFIG;
  const canvas = document.getElementById("universe");
  const context = canvas.getContext("2d", { alpha: true });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || config.motion.reducedMotion;
  const particles = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frameId = 0;
  let paused = reduceMotion;
  let pageHidden = false;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, config.portrait.maxDevicePixelRatio);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    while (particles.length < config.motion.ambientParticleCount) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.25 + 0.35,
        alpha: Math.random() * 0.38 + 0.12,
        phase: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 0.12,
        gold: Math.random() > 0.76
      });
    }

    particles.length = config.motion.ambientParticleCount;
    draw(performance.now(), false);
  }

  function draw(time, advance = true) {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const shimmer = reduceMotion ? 1 : 0.72 + Math.sin(time * 0.0007 + particle.phase) * 0.28;
      if (advance) particle.y += particle.drift;
      if (particle.y > height + 2) particle.y = -2;
      if (particle.y < -2) particle.y = height + 2;
      context.beginPath();
      context.fillStyle = particle.gold
        ? `rgba(212, 175, 55, ${particle.alpha * shimmer})`
        : `rgba(174, 190, 186, ${particle.alpha * shimmer})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

  }

  function animate(time) {
    draw(time);
    frameId = window.requestAnimationFrame(animate);
  }

  function syncAnimation() {
    if (paused || pageHidden) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    } else if (!frameId) {
      frameId = window.requestAnimationFrame(animate);
    }
  }

  window.AmbientParticles = {
    setPaused: function (value) {
      paused = reduceMotion || value;
      syncAnimation();
    }
  };
  window.addEventListener("resize", resize, { passive: true });
  resize();
  syncAnimation();
  window.addEventListener("pagehide", function () {
    pageHidden = true;
    syncAnimation();
  });
  window.addEventListener("pageshow", function () {
    pageHidden = false;
    syncAnimation();
  });
}());
