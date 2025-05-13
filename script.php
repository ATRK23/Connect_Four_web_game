<?php
// Connexion à la base de données
$mysqli = new mysqli("localhost", "root", "", "puissance4");
if ($mysqli->connect_error) {
    die("Connexion échouée: " . $mysqli->connect_error);
}

// Vérifier que la requête est bien en POST et contient des données JSON
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Récupérer les données JSON
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Vérifier si le décodage JSON a fonctionné
    if ($data === null) {
        die("Données JSON invalides");
    }

    // Récupération et nettoyage des données
    $pseudo = $mysqli->real_escape_string($data['username']);
    $email = $mysqli->real_escape_string($data['email']);
    $password = $mysqli->real_escape_string($data['password']);

    $reqVerif = $mysqli->prepare("SELECT id  FROM utilisateur WHERE pseudo = '$pseudo' OR email = '$email'");
    $reqVerif->execute();
    $reqVerif->store_result();
    if ($reqVerif->num_rows > 0) {
      die("Ce pseudo ou email est déjà utilisé");
    }
    $reqVerif->close();
    
    // Requête préparée pour éviter les injections SQL
    $sql = "INSERT INTO `utilisateur` (`pseudo`, `email`, `mot_de_passe`) VALUES ('$pseudo', '$email', '$password')";;

if ($mysqli->query($sql) === TRUE) {
  echo "New record created successfully";
} else {
  echo "Error: " . $sql . "<br>" . $mysqli->error;
}
$mysqli->close();
}
?>