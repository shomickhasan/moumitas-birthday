(function () {
  "use strict";

  function initialize(stage, config, reduceMotion, onUnlock) {
    const entry = stage.querySelector(".heart-entry");
    const form = stage.querySelector("#heart-form");
    const input = stage.querySelector("#heart-passcode");
    const submit = stage.querySelector("#heart-submit");
    const warning = stage.querySelector("#heart-warning");
    const success = stage.querySelector("#heart-success");
    const successTitle = stage.querySelector("#heart-success-title");
    let revealTimer;
    let continueTimer;

    stage.querySelector("#heart-title").textContent = config.heading;
    stage.querySelector("#heart-description").textContent = config.description;
    stage.querySelector("#heart-hint").textContent = config.hint;
    stage.querySelector("#heart-success-message").textContent = config.unlockedMessage;
    stage.querySelector("#heart-welcome").textContent = config.welcome;
    successTitle.textContent = config.unlockedHeading;
    submit.textContent = config.button;
    input.placeholder = config.placeholder;
    input.setAttribute("aria-label", config.placeholder);

    if (!reduceMotion) {
      const sparks = stage.querySelector("#heart-sparks");
      for (let index = 0; index < 36; index += 1) {
        const spark = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const angle = index * 2.39996;
        const distance = 45 + (index % 9) * 8;
        spark.setAttribute("cx", 200 + 30 * Math.cos(angle));
        spark.setAttribute("cy", 152 + 36 * Math.sin(angle));
        spark.setAttribute("r", 1 + (index % 4) * 0.45);
        spark.style.setProperty("--spark-x", Math.cos(angle) * distance + "px");
        spark.style.setProperty("--spark-y", (Math.sin(angle) * distance - 14) + "px");
        spark.style.setProperty("--spark-delay", 2180 + (index % 8) * 38 + "ms");
        sparks.append(spark);
      }
    }

    function clearWarning() {
      warning.textContent = "";
      input.removeAttribute("aria-invalid");
      stage.classList.remove("has-error");
    }

    form.addEventListener("input", clearWarning);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (entry.inert) return;
      if (input.value.trim().toLowerCase() !== config.passcode.trim().toLowerCase()) {
        stage.classList.remove("has-error");
        void stage.offsetWidth;
        stage.classList.add("has-error");
        input.setAttribute("aria-invalid", "true");
        warning.textContent = config.retry;
        input.focus({ preventScroll: true });
        input.select();
        return;
      }

      clearWarning();
      // Dismiss a mobile keyboard before the reveal.
      if (form.contains(document.activeElement)) document.activeElement.blur();
      entry.inert = true;
      stage.classList.add("is-unlocking");
      revealTimer = window.setTimeout(function () {
        success.hidden = false;
        stage.setAttribute("aria-labelledby", successTitle.id);
        successTitle.focus();
      }, reduceMotion ? 0 : config.revealAt);
      continueTimer = window.setTimeout(onUnlock, reduceMotion ? config.reducedMotionDuration : config.unlockDuration);
    });

    return {
      reset: function () {
        window.clearTimeout(revealTimer);
        window.clearTimeout(continueTimer);
        form.reset();
        clearWarning();
        entry.inert = false;
        success.hidden = true;
        stage.classList.remove("is-unlocking");
        stage.setAttribute("aria-labelledby", "heart-title");
      }
    };
  }

  window.HeartGate = { initialize: initialize };
}());
