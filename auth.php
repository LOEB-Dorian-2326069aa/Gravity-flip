<?php
// auth.php
session_start();
require_once 'db.php';

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($action === 'save_score') {
        if (!isset($_SESSION['user_id'])) {
            header('Location: index.php');
            exit;
        }

        $score = filter_var($_POST['score'] ?? null, FILTER_VALIDATE_INT);
        if ($score === false || $score === null || $score < 0) {
            $error = 'Score invalide.';
        } else {
            $stmt = $pdo->prepare(
                'UPDATE users
                 SET best_score = :new_score
                 WHERE id = :id AND best_score < :new_score_to_compare'
            );
            $stmt->execute([
                ':new_score' => $score,
                ':new_score_to_compare' => $score,
                ':id' => $_SESSION['user_id']
            ]);

            header('Location: index.php');
            exit;
        }
    } 
    
    elseif (strlen($username) < 3 || strlen($password) < 4) {
        $error = "Pseudo (3 car. min) ou mot de passe (4 car. min) trop court.";
    } 
    
    elseif ($action === 'register') {
        // Vérifier si le pseudo existe deja
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->execute([$username]);

        if ($stmt->fetch()) {
            $error = "Ce pseudo est déjà pris !";
        } else {
            // Hachage sécurisé
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $insert = $pdo->prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)");
            $insert->execute([$username, $hash]);

            // Connexion auto après inscription
            $_SESSION['user_id'] = $pdo->lastInsertId();
            $_SESSION['username'] = $username;
            header('Location: index.php');
            exit;
        }
    } 
    
    elseif ($action === 'login') {
        $stmt = $pdo->prepare("SELECT id, username, password_hash FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            session_regenerate_id(true); // Sécurité en plus pour éviter le vol de session
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            header('Location: index.php');
            exit;
        } else {
            $error = "Identifiants incorrects.";
        }
    }
}