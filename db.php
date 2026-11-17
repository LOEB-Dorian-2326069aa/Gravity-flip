<?php
$envFile = __DIR__ . DIRECTORY_SEPARATOR . '.env';
$env = is_readable($envFile) ? parse_ini_file($envFile, false, INI_SCANNER_RAW) : false;

if ($env === false) {
    die('Le fichier .env est introuvable ou illisible.');
}

$requiredVariables = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
foreach ($requiredVariables as $variable) {
    if (!isset($env[$variable]) || trim((string) $env[$variable]) === '') {
        die("La variable {$variable} est absente du fichier .env.");
    }
}

$host = $env['DB_HOST'];
$dbname = $env['DB_NAME'];
$user = $env['DB_USER'];
$pass = $env['DB_PASSWORD'];

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    die("Erreur de connexion BDD : " . $e->getMessage());
}
