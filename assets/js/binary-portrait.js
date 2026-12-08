const frame = document.querySelector("#portrait-frame");
const canvas = document.querySelector("#portrait-canvas");
const status = document.querySelector("#portrait-status");
const replay = document.querySelector("#replay-portrait");
const context = canvas.getContext("2d");
const scatter = document.createElement("canvas");
scatter.className = "portrait-scatter";
scatter.setAttribute("aria-hidden", "true");
document.body.append(scatter);
const sky = scatter.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let source;
let portraitRequest = 0;
let animationFrame = 0;

async function samplePortrait() {
  const image = new Image();
  image.src = new URL("../../pic.jpg", import.meta.url);
  await image.decode();
  frame.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`;
  const columns = 68;
  const rows = Math.round(columns * image.naturalHeight / image.naturalWidth * .88);
  const sample = document.createElement("canvas");
  sample.width = columns;
  sample.height = rows;
  const pixelsContext = sample.getContext("2d", { willReadFrequently: true });
  pixelsContext.drawImage(image, 0, 0, columns, rows);
  const pixels = pixelsContext.getImageData(0, 0, columns, rows).data;
  const histogram = new Uint32Array(256);
  const values = new Uint8Array(columns * rows);
  for (let index = 0; index < values.length; index++) {
    const pixel = index * 4;
    const value = Math.round(pixels[pixel] * .2126 + pixels[pixel + 1] * .7152 + pixels[pixel + 2] * .0722);
    values[index] = value;
    histogram[value]++;
  }

  function percentile(fraction) {
    let total = 0;
    for (let value = 0; value < histogram.length; value++) {
      total += histogram[value];
      if (total >= fraction * values.length) return value;
    }
    return 255;
  }

  const black = percentile(.045);
  const white = percentile(.96);
  const range = Math.max(1, white - black);
  const glyphs = Array.from(values, (value, index) => {
    const tone = Math.pow(Math.min(1, Math.max(0, (value - black) / range)), .71);
    return {
      digit: (index + Math.round(tone * 17)) % 2 ? "1" : "0",
      tone,
      x: (index % columns + .5) / columns,
      y: (Math.floor(index / columns) + .5) / rows,
      startX: Math.random(),
      startY: Math.random(),
      delay: Math.random() * .36
    };
  });
  return { columns, glyphs };
}

function size(target, ctx, width, height) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  target.width = Math.round(width * ratio);
  target.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f3f3f3";
}

function renderFinished(portrait) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return false;
  size(canvas, context, width, height);
  context.font = `500 ${width / portrait.columns * 1.23}px monospace`;
  for (const glyph of portrait.glyphs) {
    context.globalAlpha = .035 + glyph.tone * .965;
    context.fillText(glyph.digit, glyph.x * width, glyph.y * height);
  }
  context.globalAlpha = 1;
  return true;
}

function animatePortrait(portrait, request) {
  scatter.hidden = false;
  const width = innerWidth;
  const height = innerHeight;
  size(scatter, sky, width, height);
  const started = performance.now();
  function draw(now) {
    if (request !== portraitRequest) return;
    const progress = Math.min(1, (now - started) / 2800);
    if (progress >= 1) {
      scatter.hidden = true;
      frame.classList.add("assembled");
      renderFinished(portrait);
      replay.disabled = false;
      return;
    }
    sky.clearRect(0, 0, width, height);
    const bounds = canvas.getBoundingClientRect();
    sky.font = `500 ${bounds.width / portrait.columns * (1.23 + .72 * (1 - progress))}px monospace`;
    for (const glyph of portrait.glyphs) {
      const elapsed = Math.max(0, Math.min(1, (progress - glyph.delay) / (1 - glyph.delay)));
      const amount = 1 - (1 - elapsed) ** 3;
      const startX = glyph.startX * width;
      const startY = glyph.startY * height;
      const x = startX + (bounds.left + glyph.x * bounds.width - startX) * amount;
      const y = startY + (bounds.top + glyph.y * bounds.height - startY) * amount;
      sky.globalAlpha = .035 + glyph.tone * (.55 + .415 * progress);
      sky.fillText(glyph.digit, x, y);
    }
    animationFrame = requestAnimationFrame(draw);
  }
  animationFrame = requestAnimationFrame(draw);
}

export function stopPortrait() {
  portraitRequest++;
  cancelAnimationFrame(animationFrame);
  scatter.hidden = true;
}
scatter.hidden = true;

export async function startPortrait() {
  stopPortrait();
  const request = portraitRequest;
  frame.classList.remove("assembled");
  replay.disabled = true;
  status.textContent = "Preparing the portrait…";
  if (context) context.clearRect(0, 0, canvas.width, canvas.height);
  try {
    if (!context) throw new Error("Canvas unavailable");
    source ??= samplePortrait().catch(error => {
      source = undefined;
      throw error;
    });
    const portrait = await source;
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (request !== portraitRequest) return;
    status.textContent = "";
    if (motion.matches || !sky) {
      frame.classList.add("assembled");
      renderFinished(portrait);
      replay.disabled = false;
    } else {
      animatePortrait(portrait, request);
    }
  } catch {
    if (request !== portraitRequest) return;
    status.textContent = "The portrait could not load. You can try again or continue.";
    replay.disabled = false;
  }
}

new ResizeObserver(async () => {
  if (!frame.classList.contains("assembled") || !source || !frame.clientWidth) return;
  const portrait = await source;
  if (frame.classList.contains("assembled")) renderFinished(portrait);
}).observe(frame);
