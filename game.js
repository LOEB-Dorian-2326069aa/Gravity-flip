// initialisation du canvas et du contexte 2D
const canvas = document.getElementById('gameCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const CONFIG = {
  gravityForce: 0.7,      // Accélération verticale
  baseSpeed: 6,           // Vitesse initiale de défilement des obstacles
  spawnInterval: 90,      // Nombre de frames entre chaque obstacle
  playerSize: 30          // Taille du carré du perso (30x30 px)
};

// état du jeu
let gameState = {
  isRunning: false,
  isGameOver: false,
  score: 0,
  frameCount: 0,
  speed: CONFIG.baseSpeed
};

const player = {
  x: 100,
  y: canvas ? canvas.height - CONFIG.playerSize : 0,
  width: CONFIG.playerSize,
  height: CONFIG.playerSize,
  vy: 0,                  // Vitesse verticale actuelle
  gravityDir: 1,          // 1 = gravité vers le bas, -1 = gravité vers le haut
  isGrounded: true        // Empêche de re-flipper en plein vol
};

let obstacles = [];

// gestion des entrées clavier pour inverser la gravité
function flipGravity() {
  if (!canvas) return;

  // Si la partie n'a pas commencer ou est finie, on relance
  if (!gameState.isRunning) {
    resetGame();
    return;
  }

  // On autorise l'inversion uniquement si le joueur touche le sol ou le plafond
  if (player.isGrounded) {
    player.gravityDir *= -1;
    player.isGrounded = false;
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault(); // Évite le scroll de la page
    flipGravity();
  }
});
if (canvas) {
  canvas.addEventListener('mousedown', flipGravity);
}

// logique de physique et de collision
function update() {
  if (!gameState.isRunning) return;

  gameState.frameCount++;
  gameState.score = Math.floor(gameState.frameCount / 10);

  // Accélération progressive de la difficulté
  gameState.speed = CONFIG.baseSpeed + Math.floor(gameState.score / 100) * 0.5;

  // Physique du joueur 
  player.vy += CONFIG.gravityForce * player.gravityDir;
  player.y += player.vy;

  // Collision avec le sol
  if (player.y + player.height >= canvas.height) {
    player.y = canvas.height - player.height;
    player.vy = 0;
    player.isGrounded = true;
  }

  // Collision avec le plafond
  if (player.y <= 0) {
    player.y = 0;
    player.vy = 0;
    player.isGrounded = true;
  }

  // gestion des obstacles
  if (gameState.frameCount % CONFIG.spawnInterval === 0) {
    spawnObstacle();
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= gameState.speed;

    // Détection de collision
    if (checkCollision(player, obs)) {
      triggerGameOver();
      return;
    }

    // Nettoyage mémoire : on supprime les obstacles sortis de l'écran
    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
    }
  }
}

function spawnObstacle() {
  const isTop = Math.random() < 0.5; // 50% de chance en haut, 50% en bas
  const height = 40 + Math.random() * 80; // Hauteur variable entre 40 et 120px

  obstacles.push({
    x: canvas.width,
    y: isTop ? 0 : canvas.height - height,
    width: 30,
    height: height
  });
}

// Formule mathématique pour l'addition de deux rectangles
function checkCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// RENDU GRAPHIQUE
function draw() {
  if (!canvas || !ctx) return;

  // Efface la frame précédente
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dessin du joueur
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Dessin des obstacles (juste des blocs rouges)
  ctx.fillStyle = '#f43f5e';
  obstacles.forEach((obs) => {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
  });

  // Affichage du score
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`SCORE: ${gameState.score}`, 20, 35);

  // Écrans d'accueil ou de fin de game
  if (!gameState.isRunning) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    const msg = gameState.isGameOver ? `GAME OVER - Score: ${gameState.score}` : 'GRAVITY FLIP';
    ctx.fillText(msg, canvas.width / 2, canvas.height / 2 - 15);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Appuie sur ESPACE ou CLIQUE pour jouer', canvas.width / 2, canvas.height / 2 + 25);
    ctx.textAlign = 'left'; // Reset de l'alignement
  }
}


// CYCLE DE VIE & BOUCLE PRINCIPALE
function resetGame() {
  obstacles = [];
  player.y = canvas.height - player.height;
  player.vy = 0;
  player.gravityDir = 1;
  player.isGrounded = true;

  gameState.score = 0;
  gameState.frameCount = 0;
  gameState.speed = CONFIG.baseSpeed;
  gameState.isGameOver = false;
  gameState.isRunning = true;
}

function triggerGameOver() {
  gameState.isRunning = false;
  gameState.isGameOver = true;
  
  sendScore(gameState.score);
}


// COMMUNICATION AVEC le PHP

// Envoie le score en POST et récupère le Top 10 mis à jour
async function sendScore(finalScore) {
  try {
    const response = await fetch('api_scores.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: finalScore })
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    renderLeaderboard(data.leaderboard);
  } catch (err) {
    console.error("Erreur lors de l'envoi du score :", err);
  }
}

// Récupère le Top 10 en GET
async function loadLeaderboard() {
  try {
    const response = await fetch('api_scores.php');
    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    renderLeaderboard(data.leaderboard);
  } catch (err) {
    console.error("Erreur de chargement du classement :", err);
  }
}

// permet de mettre à jour le tableau HTML du Top 10
function renderLeaderboard(players) {
  const tbody = document.getElementById('leaderboard-body');
  if (!tbody) return; // Sécurité si le tableau n'est pas affiché

  tbody.innerHTML = '';

  if (!Array.isArray(players)) return;

  players.forEach((p, index) => {
    const tr = document.createElement('tr');

    const tdRank = document.createElement('td');
    tdRank.textContent = `#${index + 1}`;

    const tdName = document.createElement('td');
    tdName.textContent = p.username;

    const tdScore = document.createElement('td');
    tdScore.textContent = p.best_score;

    tr.append(tdRank, tdName, tdScore);
    tbody.appendChild(tr);
  });
}


function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}



// Lancement initial
loadLeaderboard();
if (canvas) {
  requestAnimationFrame(gameLoop);
}