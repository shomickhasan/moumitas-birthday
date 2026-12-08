# Prionty Apu — A Little Birthday Surprise

A lightweight, static birthday experience made with HTML, CSS, vanilla JavaScript, and the Canvas API. No backend, package installation, or third-party runtime services are required.

## Run locally

1. Keep the original `pic.jpg` in the project root. It is intentionally excluded from Git.
2. Serve the project folder through WAMP or another local web server.
3. Open `http://localhost/prionty-birthday-surprise/`.

The photo is loaded and sampled locally by the browser. The binary portrait is drawn entirely from `0` and `1` characters on a canvas; the original photo is never displayed as an overlay or sent to an external service.

## Experience

The experience begins with a decorative heart unlock, followed by the animated terminal and welcome. It then keeps the original friendly question, falling-binary transition, and locally rendered binary portrait. When the portrait completes, continue to the layered virtual cake, make a wish, and watch the candle countdown, smoke, and celebration. Continue from the celebration to the animated envelope, configurable note, and peaceful ending. Replay returns to the locked heart without a page refresh.

Fireworks, confetti, cake, and envelope effects are drawn or animated locally. Sound is off by default. Use the toggle to enable a short synthesized chime during the celebration. Replay keeps the current sound choice. No audio files, third-party services, dependencies, or browser permissions are required.

## Customize

Edit `heart.passcode` and the accompanying messages in `assets/js/config.js` to customize the gate. The browser checks the passcode locally as part of the animation.

Edit `letter.title`, `letter.body`, and the optional `letter.signoff` in `assets/js/config.js` to customize the note. The body lists each paragraph separately. The same file contains the birthday date, question responses, photo crop, portrait density, and animation timing. The photo crop uses normalized image coordinates (`x`, `y`, `width`, and `height`) and currently favors the face and upper body.

The CSS is split into base styling, motion, responsive rules, and Phase 2 presentation under `assets/css/`; stage behavior, portrait rendering, and celebration canvas effects are separated under `assets/js/`. Respect for reduced-motion preferences is built in.

The project is static-hosting friendly and does not include any remote publishing or upload behavior.
