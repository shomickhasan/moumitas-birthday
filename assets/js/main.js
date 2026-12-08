(function () {
  "use strict";

  const config = window.SURPRISE_CONFIG;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || config.motion.reducedMotion;
  document.documentElement.classList.toggle("reduced-motion", reduceMotion);
  const elements = {
    terminalLines: document.getElementById("terminal-lines"),
    progressFill: document.getElementById("progress-fill"),
    progressValue: document.getElementById("progress-value"),
    progressCaption: document.getElementById("progress-caption"),
    progressBar: document.querySelector(".progress-track"),
    welcomeDate: document.getElementById("welcome-date"),
    welcomeTitle: document.getElementById("welcome-title"),
    welcomeLines: [
      document.getElementById("welcome-line-one"),
      document.getElementById("welcome-line-two"),
      document.getElementById("welcome-line-three")
    ],
    beginLabel: document.getElementById("begin-label"),
    questionTitle: document.getElementById("question-title"),
    answerList: document.getElementById("answer-list"),
    responsePanel: document.getElementById("response-panel"),
    responseCopy: document.getElementById("response-copy"),
    continueLabel: document.getElementById("continue-label"),
    typedLine: document.getElementById("typed-line"),
    birthdayLine: document.getElementById("birthday-line"),
    portraitFallback: document.getElementById("portrait-fallback"),
    replayButton: document.getElementById("replay-button"),
    replayLabel: document.getElementById("replay-label"),
    portraitContinue: document.getElementById("portrait-continue-button"),
    portraitContinueLabel: document.getElementById("portrait-continue-label"),
    wishButton: document.getElementById("wish-button"),
    wishCountdown: document.getElementById("wish-countdown"),
    celebrationDate: document.getElementById("celebration-date"),
    celebrationMessage: document.getElementById("celebration-message"),
    celebrationContinueLabel: document.getElementById("celebration-continue-label"),
    openLetterButton: document.getElementById("open-letter-button"),
    envelopeScene: document.getElementById("envelope-scene"),
    letterReveal: document.getElementById("letter-reveal"),
    letterHeading: document.getElementById("letter-heading"),
    letterBody: document.getElementById("letter-body"),
    letterSignoff: document.getElementById("letter-signoff"),
    letterContinueLabel: document.getElementById("letter-continue-label"),
    replayExperienceLabel: document.getElementById("replay-experience-label")
  };

  const heartStage = document.getElementById("stage-heart");
  const heartGate = window.HeartGate.initialize(heartStage, config.heart, reduceMotion, function () {
    navigateTo("stage-loading");
  });
  let currentStage = heartStage;
  let transitionLocked = false;
  let loadingTimeouts = [];
  let typingTimeouts = [];
  let loadingStartedAt = 0;
  let loadingInterval = 0;
  let letterTimer = 0;

  function clearTimers(timers) {
    timers.forEach(window.clearTimeout);
    timers.length = 0;
  }

  function initializeCopy() {
    elements.welcomeDate.textContent = config.birthday.display;
    elements.welcomeTitle.textContent = config.welcome.titlePrefix + config.recipient + config.welcome.titleSuffix;
    elements.welcomeLines.forEach(function (line, index) {
      line.textContent = config.welcome.lines[index];
    });
    elements.beginLabel.textContent = config.welcome.button;
    elements.questionTitle.textContent = config.question.prompt;
    elements.continueLabel.textContent = config.question.continue;
    elements.replayLabel.textContent = config.portrait.replay;
    elements.portraitContinueLabel.textContent = config.portrait.continue;
    document.getElementById("wish-button-label").textContent = config.cake.wishButton;
    elements.celebrationDate.textContent = config.birthday.short;
    elements.celebrationMessage.textContent = config.celebration.message;
    elements.celebrationContinueLabel.textContent = config.celebration.continue;
    document.getElementById("open-letter-label").textContent = config.letter.openButton;
    elements.letterHeading.textContent = config.letter.title;
    elements.letterBody.textContent = config.letter.body;
    elements.letterSignoff.textContent = config.letter.signoff;
    elements.letterSignoff.hidden = !config.letter.signoff;
    elements.letterContinueLabel.textContent = config.letter.continue;
    elements.replayExperienceLabel.textContent = config.ending.replay;
    document.querySelector(".welcome-coordinate span:last-child").textContent = config.birthday.numeric;

    config.question.options.forEach(function (option, index) {
      const button = document.createElement("button");
      const number = document.createElement("span");
      const label = document.createElement("span");
      button.className = "answer-option";
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      number.className = "answer-number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(index + 1).padStart(2, "0");
      label.className = "answer-copy";
      label.textContent = option.label;
      button.append(number, label);
      button.addEventListener("click", function () {
        selectAnswer(index, button);
      });
      elements.answerList.appendChild(button);
    });
  }

  function resetChoice() {
    elements.answerList.querySelectorAll(".answer-option").forEach(function (button) {
      button.setAttribute("aria-pressed", "false");
    });
    elements.responsePanel.hidden = true;
  }

  function setProgress(value, caption) {
    const boundedValue = Math.max(0, Math.min(100, Math.round(value)));
    elements.progressFill.style.width = boundedValue + "%";
    elements.progressValue.textContent = String(boundedValue).padStart(2, "0") + "%";
    elements.progressCaption.textContent = caption;
    elements.progressBar.setAttribute("aria-valuenow", String(boundedValue));
  }

  function startLoading() {
    const lines = config.loading.messages;
    clearTimers(loadingTimeouts);
    window.clearInterval(loadingInterval);
    setProgress(0, "INITIALIZING");
    const totalDuration = reduceMotion
      ? config.loading.reducedMotionDuration
      : (lines.length - 1) * config.loading.stepDuration + 780;
    const stepDuration = reduceMotion ? totalDuration / lines.length : config.loading.stepDuration;
    loadingStartedAt = performance.now();
    lines.forEach(function (message, index) {
      const item = document.createElement("li");
      item.textContent = message;
      elements.terminalLines.appendChild(item);
      loadingTimeouts.push(window.setTimeout(function () {
        item.classList.add("is-visible");
        setProgress(((index + 1) / lines.length) * 100, config.loading.captions[Math.min(3, Math.floor(index / 2))]);
      }, index * stepDuration + 90));
    });

    loadingTimeouts.push(window.setTimeout(function () {
      navigateTo("stage-welcome");
    }, totalDuration));

    if (!reduceMotion) {
      loadingInterval = window.setInterval(function () {
        const elapsed = performance.now() - loadingStartedAt;
        const estimatedProgress = Math.min(91, elapsed / totalDuration * 88);
        const currentValue = Number(elements.progressBar.getAttribute("aria-valuenow"));
        if (estimatedProgress > currentValue) {
          elements.progressFill.style.width = estimatedProgress + "%";
          elements.progressValue.textContent = String(Math.floor(estimatedProgress)).padStart(2, "0") + "%";
        }
      }, 100);
    }
  }

  function navigateTo(stageId) {
    if (transitionLocked) return false;
    const nextStage = document.getElementById(stageId);
    if (!nextStage || nextStage === currentStage) return false;
    transitionLocked = true;
    window.clearInterval(loadingInterval);
    clearTimers(loadingTimeouts);

    const previousStage = currentStage;
    window.BirthdayCelebration.leave(previousStage.id);
    if (previousStage.id === "stage-portrait") {
      window.BinaryPortrait.stop?.();
      clearTimers(typingTimeouts);
    }
    if (previousStage.id === "stage-letter") window.clearTimeout(letterTimer);
    if (previousStage.contains(document.activeElement)) document.activeElement.blur();
    previousStage.inert = true;
    previousStage.classList.remove("is-active");
    previousStage.classList.add("is-leaving");
    previousStage.setAttribute("aria-hidden", "true");
    nextStage.hidden = false;
    nextStage.setAttribute("aria-hidden", "false");
    nextStage.inert = true;
    currentStage = nextStage;

    window.requestAnimationFrame(function () {
      nextStage.classList.add("is-active");
      window.scrollTo(0, 0);
      if (stageId === "stage-portrait") startPortrait();
      if (stageId === "stage-cake") {
        elements.wishButton.disabled = false;
        elements.wishCountdown.textContent = "";
      }
      const hasCelebrationSky = stageId === "stage-celebration" || stageId === "stage-ending";
      window.AmbientParticles?.setPaused(hasCelebrationSky);
      if (hasCelebrationSky) window.BirthdayCelebration.enter(stageId);

      window.setTimeout(function () {
        previousStage.classList.remove("is-leaving");
        previousStage.hidden = true;
        transitionLocked = false;
        nextStage.inert = false;
        const focusTarget = nextStage.querySelector("h1");
        if (focusTarget) {
          focusTarget.tabIndex = -1;
          focusTarget.focus({ preventScroll: true });
        }
        if (stageId === "stage-loading") startLoading();
      }, reduceMotion ? 0 : config.motion.stageTransition);
    });

    if (stageId === "stage-welcome") {
      setProgress(100, "READY");
    }
    return true;
  }

  function selectAnswer(index, selectedButton) {
    elements.answerList.querySelectorAll(".answer-option").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button === selectedButton));
    });
    elements.responseCopy.textContent = config.question.options[index].response;
    elements.responsePanel.hidden = false;
    document.getElementById("continue-button").focus({ preventScroll: true });
  }

  function clearTyping() {
    clearTimers(typingTimeouts);
    elements.typedLine.textContent = "";
    elements.birthdayLine.textContent = "";
  }

  function typeText(target, text, delay, onComplete) {
    const characters = Array.from(text);
    let index = 0;

    function typeNext() {
      target.textContent += characters[index];
      index += 1;
      if (index < characters.length) {
        typingTimeouts.push(window.setTimeout(typeNext, delay));
      } else if (onComplete) {
        onComplete();
      }
    }

    if (!characters.length) {
      if (onComplete) onComplete();
      return;
    }
    if (reduceMotion) {
      target.textContent = text;
      if (onComplete) onComplete();
      return;
    }
    typeNext();
  }

  function revealBirthdayCopy() {
    typeText(elements.typedLine, config.portrait.message, config.motion.typingCharacterDelay, function () {
      typingTimeouts.push(window.setTimeout(function () {
        elements.birthdayLine.textContent = config.portrait.birthdayMessage;
        elements.birthdayLine.classList.remove("birthday-pop");
        void elements.birthdayLine.offsetWidth;
        elements.birthdayLine.classList.add("birthday-pop");
        revealPortraitContinue();
      }, reduceMotion ? 0 : config.motion.birthdayMessageDelay));
    });
  }

  function startPortrait() {
    clearTyping();
    elements.portraitFallback.hidden = true;
    elements.portraitContinue.hidden = true;
    elements.portraitContinue.classList.remove("is-revealed");
    window.BinaryPortrait.start({
      onComplete: revealBirthdayCopy,
      onError: function () {
        elements.portraitFallback.textContent = config.portrait.fallback;
        elements.portraitFallback.hidden = false;
        revealBirthdayCopy();
      }
    });
  }

  function revealPortraitContinue() {
    elements.portraitContinue.hidden = false;
    elements.portraitContinue.classList.remove("is-revealed");
    void elements.portraitContinue.offsetWidth;
    elements.portraitContinue.classList.add("is-revealed");
  }

  document.getElementById("begin-button").addEventListener("click", function () {
    navigateTo("stage-question");
  });
  document.getElementById("continue-button").addEventListener("click", function () {
    navigateTo("stage-portrait");
  });
  elements.replayButton.addEventListener("click", startPortrait);
  elements.portraitContinue.addEventListener("click", function () {
    navigateTo("stage-cake");
  });
  elements.wishButton.addEventListener("click", function () {
    elements.wishButton.disabled = true;
    window.BirthdayCelebration.startWishCountdown(function () {
      navigateTo("stage-celebration");
    });
  });
  document.getElementById("celebration-continue").addEventListener("click", function () {
    navigateTo("stage-letter");
  });
  elements.openLetterButton.addEventListener("click", function () {
    elements.openLetterButton.disabled = true;
    elements.envelopeScene.classList.add("is-open");
    letterTimer = window.setTimeout(function () {
      elements.openLetterButton.setAttribute("aria-expanded", "true");
      elements.openLetterButton.hidden = true;
      elements.letterReveal.hidden = false;
      elements.letterHeading.focus();
    }, reduceMotion ? 0 : config.letter.openDelay);
  });
  document.getElementById("letter-continue").addEventListener("click", function () {
    navigateTo("stage-ending");
  });
  document.getElementById("replay-experience").addEventListener("click", function () {
    if (!navigateTo("stage-heart")) return;
    heartGate.reset();
    window.BirthdayCelebration.reset();
    clearTyping();
    elements.terminalLines.replaceChildren();
    setProgress(0, "INITIALIZING");
    elements.letterReveal.hidden = true;
    elements.openLetterButton.disabled = false;
    elements.openLetterButton.hidden = false;
    elements.openLetterButton.setAttribute("aria-expanded", "false");
    elements.envelopeScene.classList.remove("is-open");
    resetChoice();
  });

  initializeCopy();
}());
