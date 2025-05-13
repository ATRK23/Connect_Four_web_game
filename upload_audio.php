<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['audio']) && isset($_POST['clientId'])) {
    $clientId = $_POST['clientId'];
    $timestamp = time();
    $filename = "uploads/audio_{$timestamp}_{$clientId}.webm";

    if (!is_dir("uploads")) {
        mkdir("uploads", 0777, true);
    }

    if (move_uploaded_file($_FILES['audio']['tmp_name'], $filename)) {
        file_put_contents("uploads/latest.txt", json_encode([
            "file" => $filename,
            "clientId" => $clientId
        ]));

        echo json_encode(["status" => "success"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Échec du déplacement"]);
    }
    exit;
}
echo json_encode(["status" => "error", "message" => "Requête invalide"]);
