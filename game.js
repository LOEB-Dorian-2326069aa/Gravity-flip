const canvas = document.getElementById('gameCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const CONFIG = {
  flipSpeed: 12,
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
  if (gameState.status === 'gameOver') return;

  if (gameState.status !== 'playing') {
    resetGame();
    return;
  }

  // Un appui pendant une traversée est ignoré.
  if (player.verticalSpeed !== 0) return;
  player.verticalSpeed = player.y === 0 ? CONFIG.flipSpeed : -CONFIG.flipSpeed;
}

// Met à jour la position du joueur et des obstacles, vérifie les collisions et gère le score.
function update() {
  // La boucle continue pour dessiner l'écran d'accueil ou de fin, mais la partie est figée.
  if (gameState.status !== 'playing') return;

  // Le score augmente avec le temps : une unité est ajoutée toutes les dix images.
  gameState.frameCount++;
  gameState.score = Math.floor(gameState.frameCount / 10);

  // Tous les 40 points, les obstacles accélèrent pour augmenter progressivement la difficulté.
  const difficultyLevel = Math.floor(gameState.score / CONFIG.pointsPerSpeedIncrease);
  const obstacleSpeed = CONFIG.baseSpeed + difficultyLevel * 0.5;

  // La vitesse verticale déplace le joueur vers le haut ou le bas selon le sens de la gravité.
  const floorY = canvas.height - player.height;
  player.y += player.verticalSpeed;

  // On bloque le joueur aux limites du canvas et on arrête son mouvement une fois arrivé.
  if (player.y <= 0) {
    player.y = 0;
    player.verticalSpeed = 0;
  } else if (player.y >= floorY) {
    player.y = floorY;
    player.verticalSpeed = 0;
  }
  
  // Le modulo déclenche l'apparition d'un obstacle à intervalles réguliers d'images.
  if (gameState.frameCount % CONFIG.spawnInterval === 0) {
    spawnObstacle();
  }

  // Parcourir le tableau à l'envers permet de supprimer un obstacle sans sauter le suivant.
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= obstacleSpeed;

    // Une collision termine la partie : inutile de traiter les autres obstacles ensuite.
    if (checkCollision(player, obs)) {
      triggerGameOver();
      return;
    }

    // Un obstacle entièrement sorti à gauche ne peut plus toucher le joueur.
    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
    }
  }
}

// Crée un nouvel obstacle aléatoire en haut ou en bas du canvas.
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

// Vérifie si deux rectangles se chevauchent, utilisé pour la détection de collision avec le joueur.
function checkCollision(rect1, rect2) {
  const overlapX = rect1.x < rect2.x + rect2.width && rect1.x + rect1.width > rect2.x;
  const overlapY = rect1.y < rect2.y + rect2.height && rect1.y + rect1.height > rect2.y;
  return overlapX && overlapY;
}

// Dessine le joueur, les obstacles et l'interface utilisateur sur le canvas.
function draw() {
  // Le canvas n'existe pas sur l'écran de connexion.
  if (!ctx) return;

  // Le canvas ne mémorise pas les objets : on efface l'image précédente puis on redessine tout.
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dessiner les éléments à leur position actuelle produit l'image de cette frame.
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(player.x, player.y, player.width, player.height);

  ctx.fillStyle = '#f43f5e';
  obstacles.forEach((obs) => {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
  });

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`SCORE: ${gameState.score}`, 20, 35);

  // En attente ou après une collision, un voile et un message sont dessinés par-dessus le jeu.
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
    const instruction = gameState.status === 'gameOver'
      ? 'Score enregistré automatiquement dans 3 secondes'
      : 'Appuie sur ESPACE ou CLIQUE pour jouer';
    ctx.fillText(instruction, canvas.width / 2, canvas.height / 2 + 25);
    // Le contexte conserve l'alignement ; on le remet à gauche pour les prochains dessins.
    ctx.textAlign = 'left';
  }
}

// Réinitialise l'état du jeu pour recommencer une partie.
function resetGame() {
  obstacles.length = 0;
  player.y = canvas.height - player.height;
  player.verticalSpeed = 0;

  gameState.score = 0;
  gameState.frameCount = 0;
  gameState.status = 'playing';
}

// Déclenche la fin de partie et soumet le score via le formulaire HTML.
function triggerGameOver() {
  gameState.status = 'gameOver';
  const scoreForm = document.getElementById('score-form');
  const scoreInput = document.getElementById('score-input');
  if (scoreForm && scoreInput) {
    scoreInput.value = gameState.score;
    window.setTimeout(() => scoreForm.submit(), 3000);
  }
}
// Boucle principale du jeu qui met à jour et dessine le jeu à chaque frame.
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Initialisation du jeu et des événements.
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
