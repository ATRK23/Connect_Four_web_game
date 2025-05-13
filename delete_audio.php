<?php
$data = json_decode(file_get_contents("php://input"), true);
if (isset($data['file']) && file_exists($data['file'])) {
    unlink($data['file']); // Supprime le fichier audio
    file_put_contents("uploads/latest.txt", json_encode([])); // Vide le JSON
    echo json_encode(["status" => "deleted"]);
} else {
    echo json_encode(["status" => "error"]);
}
