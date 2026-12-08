const motion = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.querySelector("#atmosphere");
const context = canvas.getContext("2d");
const colors = ["#f5f5f0", "#c4c9cf", "#d4c4a0"];
const ambient = Array.from({ length: 65 }, () => ({
  x: Math.random(), y: Math.random(), size: .35 + Math.random() * 1.1,
  speed: .007 + Math.random() * .014, phase: Math.random() * Math.PI * 2
}));
const effects = [];
let width;
let height;
let scene = "secret";
let frameId;
let lastTime;
let nextBurst = 0;
let nextPetal = 0;

function resize() {
  if (!context) return;
  width = innerWidth;
  height = innerHeight;
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (motion.matches) draw(0);
}

function burst(x, y) {
  for (let index = 0; index < 72; index++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * Math.min(width * .34, 270);
    effects.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: .65 + Math.random() * .9, age: 0, color: colors[index % 3], type: "spark"
    });
  }
}

function flutter(x, y, type) {
  effects.push({
    x, y, vx: (Math.random() - .5) * 68, vy: 18 + Math.random() * 44,
    life: 4 + Math.random() * 5, age: 0, size: 3 + Math.random() * 7,
    phase: Math.random() * Math.PI * 2, color: colors[Math.floor(Math.random() * 3)], type
  });
}

export function releasePetals(x, y, amount = 14) {
  if (!context || motion.matches) return;
  for (let index = 0; index < amount; index++) {
    flutter(x + (Math.random() - .5) * 130, y + (Math.random() - .5) * 80, "petal");
  }
}

function draw(time) {
  const delta = lastTime ? Math.min(.05, (time - lastTime) / 1000) : 0;
  lastTime = time;
  context.clearRect(0, 0, width, height);
  for (const dot of ambient) {
    const phase = time / 2300 + dot.phase;
    const y = (dot.y + time / 1000 * dot.speed) % 1;
    context.globalAlpha = .13 + (.5 + .5 * Math.sin(phase)) * .42;
    context.fillStyle = "#d5d8cf";
    context.beginPath();
    context.arc(dot.x * width + Math.sin(phase) * 11, y * height, dot.size, 0, Math.PI * 2);
    context.fill();
  }

  if (scene === "celebration" && !motion.matches && time >= nextBurst) {
    const side = Math.random() < .5 ? .17 : .83;
    burst(width * (side + (Math.random() - .5) * .15), height * (.19 + Math.random() * .3));
    nextBurst = time + 770 + Math.random() * 890;
  }
  if (["welcome", "portrait", "garden", "celebration"].includes(scene) && !motion.matches && time >= nextPetal) {
    flutter(width * Math.random(), -8, "petal");
    if (scene === "celebration") {
      flutter(width * Math.random(), -8, "confetti");
      flutter(width * Math.random(), -8, "confetti");
    }
    nextPetal = time + (scene === "celebration" ? 170 : 1300);
  }

  for (let index = effects.length - 1; index >= 0; index--) {
    const item = effects[index];
    item.age += delta;
    if (item.age >= item.life) {
      effects.splice(index, 1);
      continue;
    }
    const fade = 1 - item.age / item.life;
    const fluttering = item.type !== "spark";
    item.x += item.vx * delta;
    item.y += item.vy * delta;
    if (!fluttering) {
      item.vy += 85 * delta;
      context.globalAlpha = fade * .82;
      context.strokeStyle = item.color;
      context.lineWidth = 1.25;
      context.beginPath();
      context.moveTo(item.x, item.y);
      context.lineTo(item.x - item.vx * .038, item.y - item.vy * .038);
      context.stroke();
      continue;
    }
    const phase = item.age * 2.7 + item.phase;
    context.save();
    context.translate(item.x + Math.sin(phase) * 13, item.y);
    context.rotate(phase);
    context.scale(.25 + Math.abs(Math.sin(phase)) * .75, 1);
    context.globalAlpha = Math.min(1, fade * 2) * .62;
    const size = item.size;
    if (item.type === "confetti") {
      context.fillStyle = item.color;
      context.fillRect(0, 0, size * .48, size);
    } else {
      const satin = context.createLinearGradient(-size, 0, size, 0);
      satin.addColorStop(0, "#989b95");
      satin.addColorStop(.5, "#f5f5f0");
      satin.addColorStop(1, "#d9d2bd");
      context.fillStyle = satin;
      context.beginPath();
      context.moveTo(0, size);
      context.bezierCurveTo(-size * 1.45, -size * .1, -size * .6, -size * 1.15, 0, -size * .68);
      context.bezierCurveTo(size * .92, -size * 1.18, size * .95, 0, 0, size);
      context.fill();
    }
    context.restore();
  }
  context.globalAlpha = 1;
}

function animate(time) {
  draw(time);
  frameId = requestAnimationFrame(animate);
}

function sync() {
  if (!context) return;
  cancelAnimationFrame(frameId);
  lastTime = 0;
  if (!motion.matches && !document.hidden) {
    frameId = requestAnimationFrame(animate);
  } else if (!document.hidden) {
    effects.length = 0;
    draw(0);
  }
}

export function setAtmosphere(next) {
  scene = next;
  effects.length = 0;
  nextBurst = 0;
  nextPetal = 0;
  if (scene === "celebration" && !motion.matches && context) {
    burst(width * .24, height * .29);
    burst(width * .76, height * .38);
    nextBurst = performance.now() + 850;
  }
}

addEventListener("resize", resize, { passive: true });
document.addEventListener("visibilitychange", sync);
motion.addEventListener("change", sync);
resize();
sync();
