(() => {
  "use strict";

  const OP_SYMBOLS = {
    "+": "+",
    "-": "−",
    "×": "×",
    "÷": "÷",
  };

  const state = {
    config: {
      operators: ["+", "-", "×", "÷"],
      digits: 1,
      problemCount: 20,
      timerEnabled: false,
      timerSeconds: 60,
    },
    asked: 0,
    correct: 0,
    incorrect: 0,
    current: null,
    timerId: null,
    secondsLeft: 0,
    awaitingNext: false,
  };

  const els = {
    setup: document.getElementById("screen-setup"),
    play: document.getElementById("screen-play"),
    results: document.getElementById("screen-results"),
    setupForm: document.getElementById("setup-form"),
    answerForm: document.getElementById("answer-form"),
    answerInput: document.getElementById("answer-input"),
    problem: document.getElementById("problem"),
    flashcard: document.getElementById("flashcard"),
    feedback: document.getElementById("feedback"),
    feedbackIcon: document.getElementById("feedback-icon"),
    feedbackText: document.getElementById("feedback-text"),
    statAsked: document.getElementById("stat-asked"),
    statCorrect: document.getElementById("stat-correct"),
    statIncorrect: document.getElementById("stat-incorrect"),
    statTimer: document.getElementById("stat-timer"),
    timerStat: document.getElementById("timer-stat"),
    progressFill: document.getElementById("progress-fill"),
    timerEnabled: document.getElementById("timer-enabled"),
    timerField: document.getElementById("timer-field"),
    soundToggle: document.getElementById("sound-toggle"),
    resultsTitle: document.getElementById("results-title"),
    resultsSub: document.getElementById("results-sub"),
    resultAsked: document.getElementById("result-asked"),
    resultCorrect: document.getElementById("result-correct"),
    resultIncorrect: document.getElementById("result-incorrect"),
    resultAccuracy: document.getElementById("result-accuracy"),
    btnAgain: document.getElementById("btn-again"),
    btnSetup: document.getElementById("btn-setup"),
    btnEndEarly: document.getElementById("btn-end-early"),
  };

  function showScreen(name) {
    const map = { setup: els.setup, play: els.play, results: els.results };
    Object.entries(map).forEach(([key, el]) => {
      const active = key === name;
      el.hidden = !active;
      el.classList.toggle("active", active);
    });
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function maxOperand() {
    return Math.pow(10, state.config.digits) - 1;
  }

  function generateProblem() {
    const ops = state.config.operators;
    const op = ops[randomInt(0, ops.length - 1)];
    const max = maxOperand();
    let a;
    let b;
    let answer;

    switch (op) {
      case "+":
        a = randomInt(0, max);
        b = randomInt(0, max);
        answer = a + b;
        break;
      case "-":
        a = randomInt(0, max);
        b = randomInt(0, a);
        answer = a - b;
        break;
      case "×":
        a = randomInt(0, max);
        b = randomInt(0, state.config.digits === 1 ? max : Math.min(max, 12));
        answer = a * b;
        break;
      case "÷": {
        // Both operands stay within the configured digit range; whole-number quotients only.
        b = randomInt(1, max);
        const maxQuotient = Math.floor(max / b);
        const quotient = randomInt(0, Math.max(0, maxQuotient));
        a = quotient * b;
        answer = quotient;
        break;
      }
      default:
        a = 1;
        b = 1;
        answer = 2;
    }

    return { a, b, op, answer, display: `${a} ${OP_SYMBOLS[op]} ${b}` };
  }

  function updateStats() {
    els.statAsked.textContent = String(state.asked);
    els.statCorrect.textContent = String(state.correct);
    els.statIncorrect.textContent = String(state.incorrect);
    const pct = state.config.problemCount
      ? Math.min(100, (state.asked / state.config.problemCount) * 100)
      : 0;
    els.progressFill.style.width = `${pct}%`;
  }

  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    clearTimer();
    if (!state.config.timerEnabled) {
      els.timerStat.hidden = true;
      return;
    }
    state.secondsLeft = state.config.timerSeconds;
    els.timerStat.hidden = false;
    els.statTimer.textContent = formatTime(state.secondsLeft);
    state.timerId = setInterval(() => {
      state.secondsLeft -= 1;
      els.statTimer.textContent = formatTime(Math.max(0, state.secondsLeft));
      if (state.secondsLeft <= 0) {
        clearTimer();
        finishSet("time");
      }
    }, 1000);
  }

  function nextProblem() {
    state.awaitingNext = false;
    els.feedback.hidden = true;
    els.feedback.classList.remove("correct", "incorrect");
    els.flashcard.classList.remove("shake", "pulse-correct");
    state.current = generateProblem();
    els.problem.textContent = `${state.current.display} = ?`;
    els.answerInput.value = "";
    els.answerInput.disabled = false;
    els.answerForm.querySelector('button[type="submit"]').disabled = false;
    els.answerInput.focus();
  }

  function startSet() {
    state.asked = 0;
    state.correct = 0;
    state.incorrect = 0;
    updateStats();
    showScreen("play");
    startTimer();
    nextProblem();
  }

  function finishSet(reason) {
    clearTimer();
    state.awaitingNext = false;
    const accuracy = state.asked ? Math.round((state.correct / state.asked) * 100) : 0;

    let title = "Nice work!";
    let sub = "You finished this practice set.";
    if (reason === "time") {
      title = "Time's up!";
      sub = "Great effort — see how you did below.";
    } else if (accuracy === 100 && state.asked > 0) {
      title = "Perfect!";
      sub = "Every answer was correct. Amazing!";
    } else if (accuracy >= 80) {
      title = "Great job!";
      sub = "You're building strong math facts.";
    } else if (state.asked === 0) {
      title = "Set ended";
      sub = "No problems were answered yet.";
    }

    els.resultsTitle.textContent = title;
    els.resultsSub.textContent = sub;
    els.resultAsked.textContent = String(state.asked);
    els.resultCorrect.textContent = String(state.correct);
    els.resultIncorrect.textContent = String(state.incorrect);
    els.resultAccuracy.textContent = `${accuracy}%`;
    showScreen("results");
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (state.awaitingNext || !state.current) return;

    const raw = els.answerInput.value.trim();
    if (raw === "") return;

    const value = Number(raw);
    if (!Number.isFinite(value)) return;

    state.asked += 1;
    const isCorrect = value === state.current.answer;

    els.feedback.hidden = false;
    els.answerInput.disabled = true;
    els.answerForm.querySelector('button[type="submit"]').disabled = true;
    state.awaitingNext = true;

    if (isCorrect) {
      state.correct += 1;
      els.feedback.classList.add("correct");
      els.feedback.classList.remove("incorrect");
      els.feedbackIcon.textContent = "✓";
      els.feedbackText.textContent = "Correct!";
      els.flashcard.classList.add("pulse-correct");
      MathFactsSounds.playCorrect();
    } else {
      state.incorrect += 1;
      els.feedback.classList.add("incorrect");
      els.feedback.classList.remove("correct");
      els.feedbackIcon.textContent = "✗";
      els.feedbackText.textContent = `Answer: ${state.current.answer}`;
      els.flashcard.classList.add("shake");
      MathFactsSounds.playIncorrect();
    }

    updateStats();

    const doneByCount = state.asked >= state.config.problemCount;
    window.setTimeout(() => {
      if (doneByCount) {
        finishSet("complete");
      } else if (state.config.timerEnabled && state.secondsLeft <= 0) {
        finishSet("time");
      } else {
        nextProblem();
      }
    }, isCorrect ? 700 : 1100);
  }

  function readSetup() {
    const checked = Array.from(
      els.setupForm.querySelectorAll('input[name="ops"]:checked')
    ).map((el) => el.value);

    if (checked.length === 0) {
      window.alert("Please select at least one operator.");
      return null;
    }

    const digits = Number(document.getElementById("digits").value);
    const problemCount = Number(document.getElementById("problem-count").value);
    const timerEnabled = els.timerEnabled.checked;
    const timerSeconds = Number(document.getElementById("timer-seconds").value);

    if (!Number.isInteger(problemCount) || problemCount < 1 || problemCount > 200) {
      window.alert("Number of problems must be between 1 and 200.");
      return null;
    }

    if (timerEnabled && (!Number.isInteger(timerSeconds) || timerSeconds < 10)) {
      window.alert("Timer must be at least 10 seconds.");
      return null;
    }

    return {
      operators: checked,
      digits,
      problemCount,
      timerEnabled,
      timerSeconds: timerEnabled ? timerSeconds : 60,
    };
  }

  function loadSoundPreference() {
    const saved = localStorage.getItem("mathFacts.soundEnabled");
    const enabled = saved === null ? true : saved === "true";
    MathFactsSounds.setEnabled(enabled);
    syncSoundToggle(enabled);
  }

  function syncSoundToggle(enabled) {
    els.soundToggle.setAttribute("aria-pressed", String(enabled));
    els.soundToggle.querySelector(".sound-on").hidden = !enabled;
    els.soundToggle.querySelector(".sound-off").hidden = enabled;
    els.soundToggle.title = enabled ? "Mute sounds" : "Unmute sounds";
    els.soundToggle.setAttribute("aria-label", enabled ? "Mute sounds" : "Unmute sounds");
  }

  // Events
  els.timerEnabled.addEventListener("change", () => {
    els.timerField.hidden = !els.timerEnabled.checked;
  });

  els.setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    MathFactsSounds.unlock();
    const config = readSetup();
    if (!config) return;
    state.config = config;
    startSet();
  });

  els.answerForm.addEventListener("submit", submitAnswer);

  els.btnAgain.addEventListener("click", () => {
    MathFactsSounds.unlock();
    startSet();
  });

  els.btnSetup.addEventListener("click", () => {
    clearTimer();
    showScreen("setup");
  });

  els.btnEndEarly.addEventListener("click", () => {
    finishSet("complete");
  });

  els.soundToggle.addEventListener("click", () => {
    MathFactsSounds.unlock();
    const next = !MathFactsSounds.isEnabled();
    MathFactsSounds.setEnabled(next);
    localStorage.setItem("mathFacts.soundEnabled", String(next));
    syncSoundToggle(next);
  });

  loadSoundPreference();
  showScreen("setup");
})();
