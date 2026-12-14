<?php
require_once 'auth.php';

$topStmt = $pdo->query("
  SELECT username, best_score
  FROM users
  WHERE best_score > 0
  ORDER BY best_score DESC
  LIMIT 10
");
$leaderboard = $topStmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Gravity Flip</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-900 text-white min-h-screen flex flex-col items-center justify-center gap-6 p-4">

  <?php if (!isset($_SESSION['user_id'])): ?>
    <form method="POST" class="flex flex-col gap-3 bg-slate-800 p-6 rounded-lg w-72">
      <h1 class="text-xl font-bold text-center text-sky-400">GRAVITY FLIP</h1>
      <?php if ($error) echo "<p class='text-rose-400 text-sm'>$error</p>"; ?>
      <input type="text" name="username" placeholder="Pseudo" required class="p-2 rounded bg-slate-700">
      <input type="password" name="password" placeholder="Mot de passe" required class="p-2 rounded bg-slate-700">
      <button name="action" value="login" class="bg-sky-500 text-slate-950 font-bold py-2 rounded">Connexion</button>
      <button name="action" value="register" class="bg-slate-600 py-2 rounded">Inscription</button>
    </form>
  <?php else: ?>
    <div class="flex items-center gap-4">
      <span>Joueur : <strong class="text-sky-400"><?= htmlspecialchars($_SESSION['username']) ?></strong></span>
      <a href="logout.php" class="text-sm bg-rose-600 px-3 py-1 rounded">Quitter</a>
    </div>
    <canvas id="gameCanvas" width="800" height="400" class="border-2 border-sky-400 bg-slate-800"></canvas>
    <?php if ($error): ?>
      <p class="text-rose-400 text-sm"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p>
    <?php endif; ?>
    <form id="score-form" method="POST" class="hidden">
      <input type="hidden" name="action" value="save_score">
      <input type="hidden" name="score" id="score-input">
    </form>
  <?php endif; ?>

  <table class="w-80 text-left bg-slate-800 rounded-lg overflow-hidden">
    <thead class="bg-slate-700 text-sky-400">
      <tr><th class="p-2">#</th><th class="p-2">Joueur</th><th class="p-2">Score</th></tr>
    </thead>
    <tbody>
      <?php foreach ($leaderboard as $index => $entry): ?>
        <tr>
          <td class="p-2"><?= $index + 1 ?></td>
          <td class="p-2"><?= htmlspecialchars($entry['username'], ENT_QUOTES, 'UTF-8') ?></td>
          <td class="p-2"><?= (int) $entry['best_score'] ?></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>

  <script src="game.js"></script>
</body>
</html>