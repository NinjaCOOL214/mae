// Festive background: four curved strands of twinkling Christmas lights.
const lights = document.getElementById('lights');
const colors = ['#ffd783', '#ed7b6e', '#8ecbb0', '#f4e6b8'];
for (let strandIndex = 0; strandIndex < 4; strandIndex++) {
  const strand = document.createElement('div');
  strand.className = 'strand';
  strand.style.width = '26%';
  strand.style.left = `${strandIndex * 25 - 0.5}%`;
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const bulb = document.createElement('span');
    bulb.className = 'bulb';
    bulb.style.setProperty('--left', `${t * 100}%`);
    bulb.style.setProperty('--top', `${55 + 51 * Math.sqrt(1 - Math.pow(2 * t - 1, 2))}px`);
    bulb.style.setProperty('--angle', `${(0.5 - t) * 60}deg`);
    bulb.style.setProperty('--bulb', colors[(i + strandIndex * 2) % colors.length]);
    bulb.style.setProperty('--speed', `${1.3 + Math.random() * 2.2}s`);
    bulb.style.setProperty('--delay', `${-Math.random() * 3}s`);
    strand.appendChild(bulb);
  }
  lights.appendChild(strand);
}

// Lightweight snowfall; all effects run locally with no third-party services.
const snow = document.getElementById('snowfall');
const flakeCount = matchMedia('(max-width: 760px)').matches ? 34 : 65;
for (let i = 0; i < flakeCount; i++) {
  const flake = document.createElement('span');
  flake.className = 'flake';
  flake.style.setProperty('--x', `${Math.random() * 100}%`);
  flake.style.setProperty('--size', `${1.5 + Math.random() * 3.5}px`);
  flake.style.setProperty('--opacity', (0.25 + Math.random() * 0.5).toFixed(2));
  flake.style.setProperty('--duration', `${10 + Math.random() * 15}s`);
  flake.style.setProperty('--delay', `${-Math.random() * 25}s`);
  flake.style.setProperty('--drift', `${-60 + Math.random() * 120}px`);
  flake.style.setProperty('--rest', `${Math.random() * 100}%`);
  snow.appendChild(flake);
}

function setupToggle(id, key) {
  const button = document.getElementById(id);
  button.addEventListener('click', () => {
    const newState = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(newState));
    document.body.dataset[key] = newState ? 'on' : 'off';
  });
}
setupToggle('lightsToggle', 'lights');
setupToggle('snowToggle', 'snow');

// Native dialog supports keyboard focus and the Escape key.
const letter = document.getElementById('letter');
const openLetter = () => {
  if (!letter.open) letter.showModal();
};
document.getElementById('openCard').addEventListener('click', openLetter);
document.getElementById('openGreeting').addEventListener('click', openLetter);
document.getElementById('closeLetter').addEventListener('click', () => letter.close());
document.getElementById('finishLetter').addEventListener('click', () => letter.close());
letter.addEventListener('click', event => {
  if (event.target !== letter) return;
  const rect = letter.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) letter.close();
});

// A ring of colorful bulbs along every side of Mae's photo.
function styleLamp(element, index, x, y, rotation = 0) {
  element.style.setProperty('--x', x + '%');
  element.style.setProperty('--y', y + '%');
  element.style.setProperty('--rotation', rotation + 'deg');
  element.style.setProperty('--bulb', colors[index % colors.length]);
  element.style.setProperty('--speed', (1.5 + Math.random()*2) + 's');
  element.style.setProperty('--delay', (-Math.random()*3) + 's');
}
const photoLights = document.getElementById('photoLights');
const perimeter = [];
for (let i = 0; i < 9; i++) perimeter.push([i*12.5, 0, 180]);
for (let i = 1; i < 9; i++) perimeter.push([100, i*12.5, -90]);
for (let i = 1; i < 9; i++) perimeter.push([100-i*12.5, 100, 0]);
for (let i = 1; i < 8; i++) perimeter.push([0, 100-i*12.5, 90]);
perimeter.forEach(([x,y,rotation],i) => {
  const bulb = document.createElement('span');
  bulb.className = 'photo-light';
  styleLamp(bulb,i,x,y,rotation);
  photoLights.append(bulb);
});

// Animated decorations on the full-size Christmas tree.
const treeLights = document.getElementById('treeLights');
const treePositions = [[48,18],[42,28],[56,34],[48,42],[33,48],[64,47],[26,58],[44,57],[58,61],[70,64],[19,72],[37,75],[53,72],[64,79],[80,82],[27,86],[47,85]];
treePositions.forEach(([x,y],i) => {
  const bulb = document.createElement('span');
  bulb.className = 'tree-lamp';
  styleLamp(bulb,i,x,y);
  treeLights.append(bulb);
});

// Friendly Christmas wishes, with no romantic implications.
const wishCards = [...document.querySelectorAll('.wish-card')];
const wishMessage = document.getElementById('wishMessage');
wishCards.forEach(card => card.addEventListener('click', () => {
  wishCards.forEach(other => other.setAttribute('aria-pressed', String(other === card)));
  wishMessage.textContent = card.dataset.wish;
}));

// Christmas Gift Hunt: a 30-second, touch- and keyboard-friendly reaction game.
const cells = [...document.querySelectorAll('.game-cell')];
const scoreDisplay = document.getElementById('gameScore');
const timeDisplay = document.getElementById('gameTime');
const bestDisplay = document.getElementById('gameBest');
const timeBar = document.getElementById('timeBar');
const gameStatus = document.getElementById('gameStatus');
const startGame = document.getElementById('startGame');
const storageKey = 'mae-christmas-gift-hunt-best-v2';
let best = 0;
try { best = Math.max(0, Number(localStorage.getItem(storageKey)) || 0); } catch (_) {}
bestDisplay.textContent = best;
let score = 0, playing = false, target = -1, golden = false;
let endTime = 0, targetTimer = null, clockTimer = null, moveCount = 0;
const duration = 30000, moveDelay = 1050;
function clearTarget() {
  cells.forEach((cell,i) => {
    cell.classList.remove('active','gold','caught');
    cell.querySelector('.game-gift')?.remove();
    cell.setAttribute('aria-label', 'Empty slot ' + (i+1));
  });
  target = -1;
}
function placeGift() {
  if (!playing) return;
  if (performance.now() >= endTime) { finishGame(); return; }
  const old = target;
  clearTarget();
  const options = cells.map((_,i)=>i).filter(i=>i!==old);
  target = options[Math.floor(Math.random()*options.length)];
  golden = (++moveCount % 5 === 0);
  const cell = cells[target];
  cell.classList.add('active');
  cell.classList.toggle('gold',golden);
  cell.setAttribute('aria-label', (golden ? 'Gold gift, 3 points' : 'Gift, 1 point') + ', slot ' + (target+1));
  const gift = document.createElement('span');
  gift.className = 'game-gift';
  gift.setAttribute('aria-hidden','true');
  cell.append(gift);
  clearTimeout(targetTimer);
  targetTimer = setTimeout(placeGift,moveDelay);
}
function updateClock() {
  const remaining = Math.max(0, endTime-performance.now());
  timeDisplay.textContent = Math.ceil(remaining/1000);
  timeBar.style.width = (remaining/duration*100) + '%';
  if (remaining <= 0) finishGame();
}
function finishGame() {
  if (!playing) return;
  playing = false;
  clearTimeout(targetTimer);
  clearInterval(clockTimer);
  clearTarget();
  cells.forEach(cell => cell.disabled = true);
  timeDisplay.textContent = '0';
  timeBar.style.width = '0%';
  const newBest = score > best;
  if (newBest) {
    best = score; bestDisplay.textContent = best;
    try { localStorage.setItem(storageKey, String(best)); } catch (_) {}
  }
  gameStatus.textContent = newBest ? 'New high score! ' + score + ' points. Galing!' : 'You got ' + score + ' points! Try ulit?';
  startGame.textContent = 'Play again ↻';
}
function beginGame() {
  clearTimeout(targetTimer); clearInterval(clockTimer);
  clearTarget(); score = 0; moveCount = 0; playing = true;
  scoreDisplay.textContent = '0';
  timeDisplay.textContent = '30';
  timeBar.style.width = '100%';
  endTime = performance.now() + duration;
  cells.forEach(cell => cell.disabled = false);
  startGame.textContent = 'Restart game ↻';
  gameStatus.textContent = 'Go! Tap the gifts.';
  placeGift();
  clockTimer = setInterval(updateClock,100);
}
startGame.addEventListener('click',beginGame);
cells.forEach((cell,i) => cell.addEventListener('click', () => {
  if (!playing || i !== target) return;
  if (performance.now() >= endTime) { finishGame(); return; }
  score += golden ? 3 : 1;
  scoreDisplay.textContent = score;
  placeGift();
}));
// Keyboard shortcuts: 1 through 9 map to the cells, left-to-right, top-to-bottom.
document.getElementById('gameBoard').addEventListener('keydown', event => {
  if (playing && /^[1-9]$/.test(event.key)) {
    event.preventDefault();
    cells[Number(event.key)-1].click();
  }
});
