<?php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

// Si le JS envoie un nouveau score en POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Non connecté']);
        exit;
    }

    // Lecture du JSON brut
    $data = json_decode(file_get_contents('php://input'), true);
    $newScore = (int)($data['score'] ?? 0);

    if ($newScore > 0) {
        // On met à jour uniquement si le nouveau score est supérieur au record actuel (logique)
        $stmt = $pdo->prepare("
            UPDATE users 
            SET best_score = :score 
            WHERE id = :id AND best_score < :score
        ");
        $stmt->execute([
            ':score' => $newScore,
            ':id'    => $_SESSION['user_id']
        ]);
    }
}

// Dans tous les cas (GET ou après un POST), on renvoie le Top 10
$topStmt = $pdo->query("
    SELECT username, best_score 
    FROM users 
    WHERE best_score > 0 
    ORDER BY best_score DESC 
    LIMIT 10
");
$leaderboard = $topStmt->fetchAll();

echo json_encode([
    'status' => 'ok',
    'leaderboard' => $leaderboard
]);