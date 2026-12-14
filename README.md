# Gravity Flip

Gravity Flip est un jeu de plateforme minimaliste sur canvas. Le joueur doit changer de gravité pour éviter les obstacles rouges et obtenir le meilleur score possible.

À la fin d’une partie, le score est envoyé automatiquement à PHP avec un formulaire, puis la page se recharge et affiche le classement actualisé.

## Fonctionnalités

- Inversion de la gravité au sol ou au plafond
- Obstacles aléatoires en haut et en bas du canvas
- Augmentation progressive de la difficulté
- Comptage du score pendant la partie
- Inscription et connexion des joueurs
- Mots de passe sécurisés avec `password_hash`
- Classement des dix meilleurs joueurs
- Sauvegarde du meilleur score en base de données

## Technologies

- PHP
- MySQL / MariaDB
- JavaScript
- HTML5 Canvas
- Tailwind CSS via CDN

## Prérequis

- PHP 8 ou supérieur
- MySQL ou MariaDB
- L’extension PHP PDO MySQL
- Un serveur web tel que Apache

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/LOEB-Dorian-2326069aa/Gravity-flip.git
cd Gravity-flip
```

### 2. Créer la base de données

Depuis MySQL, importer le fichier `database.sql` :

```bash
mysql -u root -p < database.sql
```

Cette commande crée la base `gravity_flip` et la table `users`.

### 3. Configurer la connexion

Créer un fichier `.env` à la racine du projet en utilisant `.env.example` comme modèle :

```env
DB_HOST=localhost
DB_NAME=gravity_flip
DB_USER=votre_utilisateur
DB_PASSWORD=votre_mot_de_passe
```

Le fichier `.env` est ignoré par Git afin de ne pas exposer les identifiants.

### 4. Lancer le projet

Depuis la racine du projet, démarrer le serveur PHP intégré :

```bash
php -S localhost:8000
```

Puis ouvrir [http://localhost:8000](http://localhost:8000).

## Utilisation

1. Créer un compte ou se connecter.
2. Appuyer sur **Espace**, sur **Flèche haut** ou cliquer sur le canvas pour inverser la gravité.
3. Éviter les obstacles rouges.
4. Le score est automatiquement enregistré à la fin de la partie si c’est le meilleur du joueur.

## Structure du projet

```text
Gravity-flip/
├── index.php       Interface, formulaire de connexion et jeu
├── auth.php        Inscription, connexion et sessions PHP
├── logout.php      Déconnexion
├── db.php          Chargement de la configuration et connexion PDO
├── game.js         Logique, rendu canvas et contrôles du jeu
├── database.sql   Création de la base et de la table des utilisateurs
├── .env.example    Exemple de configuration de la base de données
└── .htaccess       Protection du fichier .env
```

Le classement est chargé par PHP depuis MySQL à chaque affichage de la page. À la fin de la partie, le formulaire envoie le score en POST ; PHP l’enregistre uniquement s’il dépasse le meilleur score actuel du joueur connecté.
