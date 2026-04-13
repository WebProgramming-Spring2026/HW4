(function() {
  'use strict';

  const MAX_GUESSES = 10;
  const TIMER_SECONDS = 60;
  let secretNumber = 0;
  let remaining = MAX_GUESSES;
  let guessHistory = [];
  let locked = false;
  let timeRemaining = TIMER_SECONDS;
  let timerId = null;
  let inputEl, btnEl, msgEl, remainingEl, clockEl, formEl, historyEl, newGameBtn;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheDom();
    attachEvents();
    startNewGame(true);
  }

  function cacheDom() {
    inputEl = document.getElementById('guess-input');
    btnEl = document.getElementById('guess-btn');
    msgEl = document.getElementById('message');
    remainingEl = document.getElementById('remaining');
    clockEl = document.getElementById('clock');
    formEl = document.getElementById('guess-form');
    historyEl = document.getElementById('history');
    newGameBtn = document.getElementById('new-game-btn');
    document.getElementById('max-guesses-label').textContent = MAX_GUESSES;
  }

  function attachEvents() {
    formEl.addEventListener('submit', onGuessSubmit);
    inputEl.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') btnEl.click();
    });
    newGameBtn.addEventListener('click', function() { startNewGame(false); });
  }

  function startTimer() {
    clearTimer();
    updateTimerDisplay();
    timerId = setInterval(tickTimer, 1000);
  }

  function tickTimer() {
    if (locked) return;
    timeRemaining--;
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      updateTimerDisplay();
      setMessage(`Time up! The secret was ${secretNumber}. New game coming...`);
      playSound('lose');
      lockInput();
      locked = true;
      clearTimer();
      autoReset();
      return;
    }
    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    const m = Math.floor(timeRemaining / 60);
    const s = timeRemaining % 60;
    const pad = (n) => n.toString().padStart(2, '0');
    clockEl.textContent = `Time: ${pad(m)}:${pad(s)}`;
  }

  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startNewGame(initial) {
    clearTimer();
    secretNumber = Math.floor(Math.random() * 100) + 1;
    remaining = MAX_GUESSES;
    guessHistory = [];
    locked = false;
    timeRemaining = TIMER_SECONDS;
    inputEl.disabled = false;
    btnEl.disabled = false;
    inputEl.value = '';
    updateRemaining();
    updateHistory();
    updateTimerDisplay();
    setMessage(initial ? 'New game started!' : 'Game restarted with a new secret number.');
    startTimer();
  }

  function onGuessSubmit(e) {
    e.preventDefault();
    if (locked) return;
    const raw = inputEl.value.trim();
    const guess = parseInt(raw, 10);
    if (isNaN(guess) || guess < 1 || guess > 100) {
      setMessage('Please enter a valid number 1-100.');
      playSound('error');
      return;
    }
    processGuess(guess);
  }

  function processGuess(guess) {
    if (remaining <= 0) return;
    remaining--;
    guessHistory.push(guess);

    if (guess === secretNumber) {
      setMessage(`Correct! ${guess} was the secret. Starting a new game...`);
      playSound('win');
      lockInput();
      locked = true;
      clearTimer();
      updateRemaining();
      updateHistory();
      autoReset();
      return;
    }

    if (remaining === 0) {
      setMessage(`Out of guesses! The secret was ${secretNumber}. New game coming...`);
      playSound('lose');
      lockInput();
      locked = true;
      clearTimer();
      updateRemaining();
      updateHistory();
      autoReset();
      return;
    }

    if (guess < secretNumber) {
      setMessage('Too low!');
      playSound('low');
    } else {
      setMessage('Too high!');
      playSound('high');
    }

    updateRemaining();
    updateHistory();
    inputEl.value = '';
    inputEl.focus();
  }

  function autoReset() {
    locked = true;
    setTimeout(() => startNewGame(false), 1600);
  }

  function lockInput() {
    inputEl.disabled = true;
    btnEl.disabled = true;
  }

  function updateRemaining() {
    const plural = remaining === 1 ? 'guess' : 'guesses';
    remainingEl.textContent = `Remaining: ${remaining} ${plural}`;
  }

  function updateHistory() {
    if (guessHistory.length === 0) {
      historyEl.textContent = '';
      return;
    }
    historyEl.textContent = 'Guesses: ' + guessHistory.join(', ');
  }

  function setMessage(msg) {
    msgEl.textContent = msg;
  }

  function playSound(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g).connect(ctx.destination);

      let freq = 440;
      switch(type) {
        case 'low': freq = 220; break;
        case 'high': freq = 660; break;
        case 'win': freq = 880; break;
        case 'lose': freq = 120; break;
        case 'error': freq = 100; break;
      }

      o.frequency.value = freq;
      o.type = type === 'win' ? 'triangle' : 'sine';
      const duration = type === 'win' ? 0.4 : 0.25;
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      o.start();
      o.stop(ctx.currentTime + duration);
    } catch (e) {
    }
  }
})();
