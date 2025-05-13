<?php
session_start();

// Crée un fichier pour stocker les messages
$messagesFile = 'chat_messages.json';

// Vérifie si le fichier existe, sinon le crée
if (!file_exists($messagesFile)) {
    file_put_contents($messagesFile, json_encode([])); // Crée un tableau vide de messages
}

// Récupère les messages depuis le fichier JSON
function getMessages() {
    global $messagesFile;
    return json_decode(file_get_contents($messagesFile), true);
}

// Ajoute un message au fichier
function addMessage($pseudo, $message) {
    global $messagesFile;
    $messages = getMessages();
    $messages[] = [
        "pseudo" => $pseudo,
        "message" => $message,
        "timestamp" => time()
    ];
    file_put_contents($messagesFile, json_encode($messages));
}

// Actions selon le paramètre `action`
$action = $_POST['action'] ?? $_GET['action'];

if ($action == "sendMessage") {
    // Envoie un message
    $pseudo = $_SESSION['pseudo'] ?? 'Anonyme'; // Assurez-vous que chaque joueur a un pseudo
    $message = $_POST['message'] ?? '';
    if ($message) {
        addMessage($pseudo, $message);
    }
    echo json_encode(["status" => "success"]);
} elseif ($action == "getMessages") {
    // Récupère les messages
    echo json_encode(getMessages());
}
?>
