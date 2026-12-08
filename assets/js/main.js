import { story } from "./config.js";
import { startPortrait, stopPortrait } from "./binary-portrait.js";
import { releasePetals, setAtmosphere } from "./particles.js";

const find = selector => document.querySelector(selector);
const scenes = [...document.querySelectorAll(".scene")];
const chapters = [...document.querySelectorAll("[data-chapter]")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const gate = find("#gate-form");
const passcode = find("#passcode");
const gateStatus = find("#gate-status");
const art = find("#hero-art");
const gateEntry = find("#gate-entry");
const gateReveal = find("#gate-reveal");
const wishButton = find("#wish-button");
const cutButton = find("#cut-button");
const wishStatus = find("#wish-status");
const cake = find("#cake-art");
const candles = [...cake.querySelectorAll(".candle")];
const sound = find("#sound-toggle");
const roseChoices = [...document.querySelectorAll(".rose-choice")];
const visit = new Set(["secret"]);
const timers = new Set();
let active = "secret";
let unlocked = false;
let stopBloom;
let audio;
let soundEnabled = false;
let soundRequest = 0;

function later(callback, delay) {
  const id = setTimeout(() => {
    timers.delete(id);
    callback();
  }, delay);
  timers.add(id);
}

function clearTimers() {
  for (const id of timers) clearTimeout(id);
  timers.clear();
}

function playNotes(notes) {
  if (!soundEnabled || audio?.state !== "running") return;
  const start = audio.currentTime;
  notes.forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const at = start + index * .15;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(.065 / (1 + index * .18), at + .045);
    gain.gain.exponentialRampToValueAtTime(.0001, at + 1.45);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + 1.5);
  });
}

sound.addEventListener("click", async () => {
  const request = ++soundRequest;
  soundEnabled = !soundEnabled;
  sound.setAttribute("aria-pressed", String(soundEnabled));
  sound.querySelector("span").textContent = soundEnabled ? "Sound on" : "Sound off";
  if (!soundEnabled) {
    await audio?.suspend().catch(() => {});
    return;
  }
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio ??= new Audio();
    await audio.resume();
    if (request === soundRequest) playNotes([523.25, 659.25, 783.99]);
  } catch {
    if (request !== soundRequest) return;
    soundEnabled = false;
    sound.setAttribute("aria-pressed", "false");
    sound.querySelector("span").textContent = "Sound unavailable";
  }
});

function resetWish() {
  wishStatus.textContent = "";
  wishButton.hidden = false;
  wishButton.disabled = false;
  cutButton.hidden = true;
  cutButton.disabled = false;
  cake.classList.remove("is-out", "is-cut");
  for (const candle of candles) candle.classList.remove("out");
}

function showScene(next) {
  if (next === active) return;
  clearTimers();
  if (active === "portrait") stopPortrait();
  if (active === "secret") {
    stopBloom?.();
    stopBloom = undefined;
  }
  if (active === "wish") resetWish();
  active = next;
  visit.add(next);
  document.body.dataset.scene = next;
  for (const scene of scenes) scene.hidden = scene.id !== next;
  chapters.forEach(button => {
    const id = button.dataset.chapter;
    button.disabled = !visit.has(id);
    if (id === next) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  const chapter = chapters.findIndex(button => button.dataset.chapter === next);
  find("#chapter-count").firstChild.textContent = `${String(chapter + 1).padStart(2, "0")} `;
  const section = document.getElementById(next);
  document.getElementById(section.getAttribute("aria-labelledby")).focus({ preventScroll: true });
  window.scrollTo(0, 0);
  setAtmosphere(next);
  if (next === "portrait") startPortrait();
  if (next === "welcome") playNotes([392, 523.25, 587.33, 783.99]);
  if (next === "celebration") playNotes([523.25, 659.25, 783.99, 1046.5, 1174.66]);
}

gate.addEventListener("submit", event => {
  event.preventDefault();
  if (unlocked) return;
  if (passcode.value.trim().toLowerCase() !== story.passcode) {
    passcode.setAttribute("aria-invalid", "true");
    gateStatus.textContent = story.wrongPasscode;
    passcode.focus();
    return;
  }
  unlocked = true;
  gateStatus.textContent = "";
  gate.querySelector("button").disabled = true;
  passcode.readOnly = true;
  art.classList.add("illuminated");
  playNotes([392, 523.25, 659.25]);
  const duration = reducedMotion.matches ? 0 : 2600;
  if (duration) {
    import("./rose.js").then(({ animateRose }) => {
      if (active !== "secret" || !art.classList.contains("illuminated") || art.classList.contains("bloomed")) return;
      stopBloom = animateRose(art.querySelector("canvas"), duration * .73);
      if (stopBloom) art.classList.add("blooming");
    }).catch(() => {
      // The photographic bloom also serves devices without WebGL.
    });
  }
  later(() => {
    art.classList.add("bloomed");
    art.querySelector(".bud-photo").setAttribute("aria-hidden", "true");
    art.querySelector(".bloom-photo").removeAttribute("aria-hidden");
    art.classList.remove("blooming");
    const bounds = art.getBoundingClientRect();
    releasePetals(bounds.x + bounds.width * .5, bounds.y + bounds.height * .28, 27);
    gateEntry.hidden = true;
    gateReveal.hidden = false;
    find(".secret").setAttribute("aria-labelledby", "unlocked-title");
    gateReveal.querySelector("h2").focus({ preventScroll: true });
    later(() => {
      stopBloom?.();
      stopBloom = undefined;
    }, 650);
  }, duration);
});

passcode.addEventListener("input", () => {
  passcode.removeAttribute("aria-invalid");
  gateStatus.textContent = "";
});

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showScene(button.dataset.next));
});
chapters.forEach(button => {
  button.addEventListener("click", () => showScene(button.dataset.chapter));
});

find("#replay-portrait").addEventListener("click", startPortrait);

roseChoices.forEach(button => {
  button.addEventListener("click", () => {
    for (const rose of roseChoices) {
      rose.setAttribute("aria-pressed", String(rose === button));
      rose.classList.remove("opening");
    }
    void button.offsetWidth;
    button.classList.add("opening");
    find("#rose-message").textContent = story.roseWishes[Number(button.dataset.rose)];
    const bounds = button.getBoundingClientRect();
    releasePetals(bounds.x + bounds.width * .5, bounds.y + bounds.height * .25, 7);
    playNotes([523.25, 659.25]);
  });
});

wishButton.addEventListener("click", () => {
  wishButton.disabled = true;
  const interval = reducedMotion.matches ? 500 : 900;
  wishStatus.textContent = "3";
  later(() => { wishStatus.textContent = "2"; }, interval);
  later(() => { wishStatus.textContent = "1"; }, interval * 2);
  later(() => {
    wishStatus.textContent = "May your wish come true.";
    cake.classList.add("is-out");
    candles.forEach((candle, index) => {
      later(() => candle.classList.add("out"), index * 120);
    });
    wishButton.hidden = true;
    cutButton.hidden = false;
    cutButton.focus({ preventScroll: true });
  }, interval * 3);
});

cutButton.addEventListener("click", () => {
  cutButton.disabled = true;
  cake.classList.add("is-cut");
  wishStatus.textContent = "The first slice is yours.";
  later(() => showScene("celebration"), reducedMotion.matches ? 100 : 1250);
});

find("#restart").addEventListener("click", () => {
  visit.clear();
  unlocked = false;
  art.classList.remove("illuminated", "blooming", "bloomed");
  art.querySelector(".bud-photo").removeAttribute("aria-hidden");
  art.querySelector(".bloom-photo").setAttribute("aria-hidden", "true");
  gate.reset();
  passcode.readOnly = false;
  passcode.removeAttribute("aria-invalid");
  gate.querySelector("button").disabled = false;
  gateStatus.textContent = "";
  gateEntry.hidden = false;
  gateReveal.hidden = true;
  find(".secret").setAttribute("aria-labelledby", "secret-title");
  for (const rose of roseChoices) {
    rose.setAttribute("aria-pressed", "false");
    rose.classList.remove("opening");
  }
  find("#rose-message").textContent = "";
  showScene("secret");
});

const birthday = new Date(`${story.birthday}T00:00:00+06:00`);
const formattedDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: story.timeZone, day: "numeric", month: "long", year: "numeric"
}).format(birthday);
document.querySelectorAll("time").forEach(time => {
  time.dateTime = story.birthday;
  time.textContent = formattedDate;
});
