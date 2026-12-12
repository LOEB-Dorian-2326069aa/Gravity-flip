const canvas = document.getElementById('gameCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const CONFIG = {
  flipSpeed: 12, // Pixels par image pendant la traversée
  baseSpeed: 6,
  pointsPerSpeedIncrease: 40,
  spawnInterval: 90,
  playerSize: 30
};

const gameState = {
  status: 'ready',
  score: 0,
  frameCount: 0
};

const player = {
  x: 100,
  y: canvas ? canvas.height - CONFIG.playerSize : 0,
  width: CONFIG.playerSize,
  height: CONFIG.playerSize,
  verticalSpeed: 0
};

const obstacles = [];

function flipGravity() {
  if (gameState.status !== 'playing') {
    resetGame();
    return;
  }

  // La vitesse vaut zéro au sol et au plafond.
  if (player.verticalSpeed !== 0) return;
  player.verticalSpeed = player.y === 0 ? CONFIG.flipSpeed : -CONFIG.flipSpeed;
}

function update() {
  if (gameState.status !== 'playing') return;

  gameState.frameCount++;
  gameState.score = Math.floor(gameState.frameCount / 10);
  const difficultyLevel = Math.floor(gameState.score / CONFIG.pointsPerSpeedIncrease);
  const obstacleSpeed = CONFIG.baseSpeed + difficultyLevel * 0.5;

  const floorY = canvas.height - player.height;
  player.y += player.verticalSpeed;
  if (player.y <= 0) {
    player.y = 0;
    player.verticalSpeed = 0;
  } else if (player.y >= floorY) {
    player.y = floorY;
    player.verticalSpeed = 0;
  }

  if (gameState.frameCount % CONFIG.spawnInterval === 0) {
    spawnObstacle();
  }

  // Parcours à rebours pour retirer des obstacles sans sauter d'élément.
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= obstacleSpeed;

    if (checkCollision(player, obs)) {
      triggerGameOver();
      return;
    }

    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
    }
  }
}

function spawnObstacle() {
  const isTop = Math.random() < 0.5;
  const height = 40 + Math.random() * 80;

  obstacles.push({
    x: canvas.width,
    y: isTop ? 0 : canvas.height - height,
    width: 30,
    height
  });
}

function checkCollision(rect1, rect2) {
  const overlapX = rect1.x < rect2.x + rect2.width && rect1.x + rect1.width > rect2.x;
  const overlapY = rect1.y < rect2.y + rect2.height && rect1.y + rect1.height > rect2.y;
  return overlapX && overlapY;
}

function draw() {
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(player.x, player.y, player.width, player.height);

  ctx.fillStyle = '#f43f5e';
  obstacles.forEach((obs) => {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
  });

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`SCORE: ${gameState.score}`, 20, 35);

  if (gameState.status !== 'playing') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    const message = gameState.status === 'gameOver'
      ? `GAME OVER - Score: ${gameState.score}`
      : 'GRAVITY FLIP';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 - 15);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Appuie sur ESPACE ou CLIQUE pour jouer', canvas.width / 2, canvas.height / 2 + 25);
    ctx.textAlign = 'left';
  }
}

function resetGame() {
  obstacles.length = 0;
  player.y = canvas.height - player.height;
  player.verticalSpeed = 0;

  gameState.score = 0;
  gameState.frameCount = 0;
  gameState.status = 'playing';
}

function triggerGameOver() {
  gameState.status = 'gameOver';
  refreshLeaderboard(gameState.score);
}

async function refreshLeaderboard(score = null) {
  // Le serveur renvoie le classement à la lecture comme après un envoi.
  const options = score === null ? { method: 'GET' } : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ score })
  };

  try {
    const response = await fetch('api_scores.php', options);
    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    renderLeaderboard(data.leaderboard);
  } catch (err) {
    console.error('Erreur de mise à jour du classement :', err);
  }
}

function renderLeaderboard(players) {
  const tbody = document.getElementById('leaderboard-body');
  if (!tbody) return;

  tbody.replaceChildren();
  if (!Array.isArray(players)) return;

  players.forEach((entry, index) => {
    const row = tbody.insertRow();
    row.insertCell().textContent = `#${index + 1}`;
    row.insertCell().textContent = entry.username;
    row.insertCell().textContent = entry.best_score;
  });
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

refreshLeaderboard();
if (canvas) {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
      event.preventDefault();
      flipGravity();
    }
  });
  canvas.addEventListener('mousedown', flipGravity);
  requestAnimationFrame(gameLoop);
}
