(function () {
  "use strict";

  const config = window.SURPRISE_CONFIG;
  const portraitCanvas = document.getElementById("portrait-canvas");
  const matrixCanvas = document.getElementById("matrix-canvas");
  const portraitContext = portraitCanvas.getContext("2d", { alpha: true });
  const matrixContext = matrixCanvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || config.motion.reducedMotion;
  let image;
  let imageLoad;
  let glyphs = [];
  let portraitSparks = [];
  let columns = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let animationStartedAt = null;
  let generation = 0;
  let completedGeneration = 0;
  let activeCallbacks = {};
  let imageReady = false;

  function loadImage() {
    if (!imageLoad) {
      image = new Image();
      image.src = config.portrait.image;
      imageLoad = image.decode().then(function () {
        return true;
      }, function () {
        imageLoad = null;
        return false;
      });
    }
    return imageLoad;
  }

  loadImage();

  function sizeCanvases() {
    const canvasWidth = portraitCanvas.clientWidth;
    const canvasHeight = portraitCanvas.clientHeight;
    if (!canvasWidth || !canvasHeight) return false;

    width = canvasWidth;
    height = canvasHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, config.portrait.maxDevicePixelRatio);
    [portraitCanvas, matrixCanvas].forEach(function (canvas) {
      canvas.width = Math.round((canvas === portraitCanvas ? width : window.innerWidth) * pixelRatio);
      canvas.height = Math.round((canvas === portraitCanvas ? height : window.innerHeight) * pixelRatio);
    });
    portraitContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    matrixContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    return true;
  }

  function createGlyphs() {
    const preferredCell = window.innerWidth <= 600 ? config.portrait.cellSize.mobile : config.portrait.cellSize.desktop;
    const cell = Math.min(preferredCell, width / 48);
    const columnsCount = Math.max(1, Math.floor(width / cell));
    const rowsCount = Math.max(1, Math.floor(height / cell));
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = columnsCount;
    sampleCanvas.height = rowsCount;
    const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
    const crop = config.portrait.crop;
    const sourceX = image.naturalWidth * crop.x;
    const sourceY = image.naturalHeight * crop.y;
    const sourceWidth = image.naturalWidth * crop.width;
    const sourceHeight = image.naturalHeight * crop.height;

    sampleContext.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, columnsCount, rowsCount);
    const pixels = sampleContext.getImageData(0, 0, columnsCount, rowsCount).data;
    const luminances = new Float32Array(columnsCount * rowsCount);
    const histogram = new Uint32Array(256);
    for (let index = 0; index < luminances.length; index += 1) {
      const pixelIndex = index * 4;
      const luminance = (pixels[pixelIndex] * 0.2126 + pixels[pixelIndex + 1] * 0.7152 + pixels[pixelIndex + 2] * 0.0722) / 255;
      luminances[index] = luminance;
      histogram[Math.round(luminance * 255)] += 1;
    }

    function percentile(level) {
      const target = Math.floor(luminances.length * level);
      let total = 0;
      for (let value = 0; value < histogram.length; value += 1) {
        total += histogram[value];
        if (total > target) return value / 255;
      }
      return 1;
    }

    const blackLevel = percentile(0.06);
    const whiteLevel = percentile(0.9);
    const tonalRange = Math.max(1 / 255, whiteLevel - blackLevel);
    const offsetX = (width - columnsCount * cell) / 2;
    const offsetY = (height - rowsCount * cell) / 2;
    glyphs = new Array(columnsCount * rowsCount);
    portraitSparks = Array.from({ length: 18 }, function () {
      const onLeft = Math.random() > 0.5;
      return {
        x: onLeft ? Math.random() * width * 0.12 : width * (0.88 + Math.random() * 0.12),
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2
      };
    });

    for (let row = 0; row < rowsCount; row += 1) {
      for (let column = 0; column < columnsCount; column += 1) {
        const index = row * columnsCount + column;
        const luminance = luminances[index];
        const normalized = Math.max(0, Math.min(1, (luminance - blackLevel) / tonalRange));
        const contrasted = Math.pow(normalized, 0.72);
        glyphs[row * columnsCount + column] = {
          x: offsetX + (column + 0.5) * cell,
          y: offsetY + (row + 0.5) * cell,
          startX: Math.random() * width,
          startY: Math.random() * height,
          digit: contrasted > 0.48 ? "1" : "0",
          alpha: 0.14 + contrasted * 0.86,
          color: contrasted > 0.31 ? config.colors.goldLight : config.colors.olive,
          delay: Math.random() * 0.28
        };
      }
    }

    portraitContext.font = `${cell * 1.22}px Consolas, "Courier New", monospace`;
  }

  function createMatrixColumns() {
    const gap = config.motion.matrixColumnsGap;
    const count = Math.ceil(window.innerWidth / gap);
    columns = new Array(count);
    for (let index = 0; index < count; index += 1) {
      columns[index] = {
        x: index * gap,
        y: Math.random() * window.innerHeight,
        speed: 0.7 + Math.random() * 1.5,
        size: 10 + Math.random() * 4
      };
    }
  }

  function drawMatrix(opacity) {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    matrixContext.fillStyle = `rgba(5, 9, 12, ${0.22 * opacity})`;
    matrixContext.fillRect(0, 0, screenWidth, screenHeight);
    matrixContext.textAlign = "center";

    for (const column of columns) {
      const size = column.size;
      matrixContext.font = `${size}px Consolas, "Courier New", monospace`;
      for (let trail = 0; trail < config.motion.matrixTrailLength; trail += 1) {
        const y = column.y - trail * size * 1.45;
        if (y < 0 || y > screenHeight) continue;
        const alpha = (1 - trail / config.motion.matrixTrailLength) * 0.52 * opacity;
        matrixContext.fillStyle = trail === 0
          ? `rgba(240, 217, 138, ${alpha})`
          : `rgba(130, 156, 54, ${alpha})`;
        matrixContext.fillText(Math.random() > 0.5 ? "1" : "0", column.x, y);
      }
      column.y += column.speed;
      if (column.y - config.motion.matrixTrailLength * size * 1.45 > screenHeight) {
        column.y = -Math.random() * screenHeight * 0.4;
      }
    }
  }

  function drawPortrait(progress) {
    portraitContext.clearRect(0, 0, width, height);
    portraitContext.textAlign = "center";
    portraitContext.textBaseline = "middle";
    const eased = 1 - Math.pow(1 - progress, 3);

    for (const glyph of glyphs) {
      const localProgress = Math.max(0, Math.min(1, (eased - glyph.delay) / (1 - glyph.delay)));
      const movement = 1 - Math.pow(1 - localProgress, 3);
      const x = glyph.startX + (glyph.x - glyph.startX) * movement;
      const y = glyph.startY + (glyph.y - glyph.startY) * movement;
      const alpha = glyph.alpha * (0.18 + movement * 0.82);
      portraitContext.globalAlpha = alpha;
      portraitContext.fillStyle = glyph.color;
      portraitContext.fillText(glyph.digit, x, y);
    }
    if (progress < 1) {
      const now = performance.now() * 0.001;
      for (const spark of portraitSparks) {
        portraitContext.globalAlpha = progress * (0.14 + (Math.sin(now * 1.6 + spark.phase) + 1) * 0.12);
        portraitContext.fillStyle = config.colors.goldLight;
        portraitContext.beginPath();
        portraitContext.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
        portraitContext.fill();
      }
    }
    portraitContext.globalAlpha = 1;
  }

  function finish(runId) {
    if (runId !== generation || completedGeneration === runId) return;
    completedGeneration = runId;
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    matrixContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (typeof activeCallbacks.onComplete === "function") activeCallbacks.onComplete();
  }

  function frame(now, runId) {
    if (runId !== generation) return;
    const elapsed = now - animationStartedAt;
    const matrixDuration = reducedMotion ? 0 : config.motion.matrixDuration;
    const revealDuration = reducedMotion ? 180 : config.motion.portraitReveal;
    const revealProgress = Math.max(0, Math.min(1, (elapsed - matrixDuration) / revealDuration));
    const matrixProgress = matrixDuration ? Math.max(0, 1 - elapsed / (matrixDuration * 1.2)) : 0;

    if (matrixProgress > 0) drawMatrix(matrixProgress);
    else matrixContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    drawPortrait(revealProgress);

    if (revealProgress >= 1) {
      finish(runId);
      return;
    }
    animationFrame = window.requestAnimationFrame(function (time) {
      frame(time, runId);
    });
  }

  function stop() {
    generation += 1;
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    imageReady = false;
    activeCallbacks = {};
    glyphs.length = 0;
    portraitSparks.length = 0;
    columns.length = 0;
    matrixContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  async function start(callbacks) {
    stop();
    const runId = generation;
    activeCallbacks = callbacks || {};
    animationStartedAt = null;
    portraitContext.clearRect(0, 0, width, height);

    const loaded = await loadImage();
    if (runId !== generation) return;
    if (!loaded) {
      if (typeof activeCallbacks.onError === "function") activeCallbacks.onError();
      return;
    }
    imageReady = true;
    resize();
  }

  function resize() {
    if (!imageReady || !sizeCanvases()) return;
    createGlyphs();
    const runId = generation;
    if (completedGeneration === runId) {
      drawPortrait(1);
      return;
    }
    createMatrixColumns();
    if (animationStartedAt !== null) return;
    animationStartedAt = performance.now();
    if (reducedMotion) {
      drawPortrait(1);
      finish(runId);
      return;
    }
    animationFrame = window.requestAnimationFrame(function (time) {
      frame(time, runId);
    });
  }

  new ResizeObserver(resize).observe(portraitCanvas);
  window.addEventListener("resize", resize, { passive: true });

  window.BinaryPortrait = { start: start, stop: stop };
}());
