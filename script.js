"use strict";

const popUp = document.querySelector(".pop-up");
const popUpBtn = document.querySelector(".pop-up__btnBegin");
const popUpheader = document.querySelector(".pop-up__header");
const finalScoreValue = document.getElementById("final-score-value");
const leaderboardList = document.getElementById("leaderboard-list");
const popupLeaderboardList = document.getElementById("popup-leaderboard-list");
const scoreValueEl = document.getElementById("score-value");
const timeValueEl = document.getElementById("time-value");
const timeLimitValueEl = document.getElementById("time-limit-value");
const clearLeaderboardBtn = document.getElementById("clear-leaderboard-btn");

let panels = "";
let panelCover = "";
const btnNewGame = document.querySelector(".new-game");
const lv1 = document.querySelector(".level1");
const lv2 = document.querySelector(".level2");
const lv3 = document.querySelector(".level3");
const table = document.getElementById("main-table");
const resetGame = document.querySelector(".reset-game");

let randomArr = [];
const insertCell = `<tr>
<td>
  <div class="main-table__panel" draggable="false">
    <img class="panel-cover" src="./img/00.png" alt="" draggable="false">
  </div>
</td>
<td>
  <div class="main-table__panel" draggable="false">
    <img class="panel-cover" src="./img/00.png" alt="" draggable="false">
  </div>
</td>
<td>
  <div class="main-table__panel" draggable="false">
    <img class="panel-cover" src="./img/00.png" alt="" draggable="false">
  </div>
</td>
<td>
  <div class="main-table__panel" draggable="false">
    <img class="panel-cover" src="./img/00.png" alt="" draggable="false">
  </div>
</td>`;
const check = [];
let trackTime = 0;
let gameDuration = 120;
let timeMemorize = 3000;
let totalpanel = 0;
let score = 0;
let timerId = null;
const LEADERBOARD_KEY = 'memoryLeaderboard';

const updateTime = () => {
  trackTime += 1;
  timeValueEl.textContent = trackTime;
  if (trackTime > gameDuration) {
    score -= 1;
    updateScore();
  }
};

function startTimer() {
  clearTimer();
  timerId = setInterval(updateTime, 1000);
}

function clearTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function updateScore() {
  scoreValueEl.textContent = score;
}

function randomize(arr) {
  for (let i = 0; i < arr.length; i++) {
    const ran = Math.floor(Math.random() * arr.length - 1) + 1;
    [arr[i], arr[ran]] = [arr[ran], arr[i]];
  }
}

function addImage() {
  randomize(randomArr);
  for (let i = 0; i < panels.length; i++) {
    panels[i].style.backgroundImage = `url(./img/${randomArr[i]}.png)`;
    panelCover[i].classList.add("hide");
  }
}

function hidePanel() {
  for (let i = 0; i < panels.length; i++) {
    panelCover[i].classList.remove("hide");
  }
}

function setNewGame() {
  panels.forEach((element) => {
    element.classList.remove("hidden");
  });
}

function loadLeaderboard() {
  try {
    const data = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveLeaderboard(data) {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(data));
}

function renderLeaderboard() {
  const data = loadLeaderboard();
  leaderboardList.innerHTML = '';
  popupLeaderboardList.innerHTML = '';
  data.forEach(entry => {
    const li1 = document.createElement('li');
    li1.textContent = `${entry.name} - ${entry.score}`;
    leaderboardList.appendChild(li1.cloneNode(true));
    popupLeaderboardList.appendChild(li1);
  });
}

function addScoreToLeaderboard(name, finalScore) {
  const data = loadLeaderboard();
  data.push({ name, score: finalScore, date: Date.now() });
  data.sort((a, b) => b.score - a.score);
  saveLeaderboard(data.slice(0, 5));
  renderLeaderboard();
}

function endGame(win) {
  clearTimer();
  popUp.classList.remove("hidden");
  finalScoreValue.textContent = score;
  popUpheader.textContent = win ? "You Win!" : "Game Over";
  const name = prompt('Enter your name for the leaderboard:', 'Player')?.trim() || 'Anonymous';
  addScoreToLeaderboard(name, score);
}

const game = function () {
  let matchedCount = 0;
  for (let i = 0; i < panelCover.length; i++) {
    panelCover[i].addEventListener("click", function clickFunction() {
      if (panels[i].classList.contains('hidden')) return;
      check.push(i);
      panelCover[i].classList.add("hide");
      panels[i].classList.add("highlight");

      if (check.length === 2) {
        const [first, second] = check;
        const isMatch = randomArr[first] === randomArr[second] && panels[first] !== panels[second];
        if (isMatch) {
          panels[first].classList.add("hidden");
          panels[second].classList.add("hidden");
          matchedCount += 2;
          score += 10;
          updateScore();
        } else if (panels[first] !== panels[second]) {
          score -= 5;
          updateScore();
        }
        panelCover[first].classList.remove("hide");
        panelCover[second].classList.remove("hide");
        panels[first].classList.remove("highlight");
        panels[second].classList.remove("highlight");
        check.length = 0;
      }

      if (matchedCount === panels.length) {
        endGame(true);
      }
    });
  }
};

btnNewGame.addEventListener("click", function () {
  btnNewGame.disabled = true;
  score = 0;
  trackTime = 0;
  updateScore();
  timeValueEl.textContent = trackTime;
  timeLimitValueEl.textContent = gameDuration;
  setNewGame();
  addImage();
  setTimeout(hidePanel, timeMemorize);
  game();
  startTimer();
});

popUpBtn.addEventListener("click", function () {
  popUp.classList.add("hidden");
  location.reload();
});

lv1.addEventListener("click", function () {
  timeMemorize = 3000;
  randomArr = [0, 0, 1, 1, 2, 2, 3, 3];
  gameDuration = 120;
  lv2.disabled = true;
  lv3.disabled = true;
  btnNewGame.disabled = false;
  panels = document.querySelectorAll(".main-table__panel");
  panelCover = document.querySelectorAll(".panel-cover");
  timeLimitValueEl.textContent = gameDuration;
});

lv2.addEventListener("click", function () {
  timeMemorize = 5000;
  randomArr = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  gameDuration = 150;
  lv1.disabled = true;
  lv3.disabled = true;
  btnNewGame.disabled = false;
  table.innerHTML += insertCell;
  panels = document.querySelectorAll(".main-table__panel");
  panelCover = document.querySelectorAll(".panel-cover");
  timeLimitValueEl.textContent = gameDuration;
});

lv3.addEventListener("click", function () {
  timeMemorize = 8000;
  randomArr = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7];
  gameDuration = 180;
  lv1.disabled = true;
  lv2.disabled = true;
  btnNewGame.disabled = false;
  table.innerHTML += insertCell + insertCell;
  panels = document.querySelectorAll(".main-table__panel");
  panelCover = document.querySelectorAll(".panel-cover");
  timeLimitValueEl.textContent = gameDuration;
});

resetGame.addEventListener("click", function () {
  location.reload();
});

btnNewGame.disabled = true;
renderLeaderboard();

// clearLeaderboardBtn.addEventListener('click', () => {
//   localStorage.removeItem(LEADERBOARD_KEY);
//   renderLeaderboard();
// });
