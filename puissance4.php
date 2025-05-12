<?php
header("Content-Type: application/json");

$fichier = "puissance4.json";

function lireEtat() {
    global $fichier;
    return file_exists($fichier) ? json_decode(file_get_contents($fichier), true) : initialiserEtat();
}

function ecrireEtat($etat) {
    global $fichier;
    file_put_contents($fichier, json_encode($etat));
    echo json_encode($etat);
}

function initialiserEtat() {
    return [
        "grille" => array_fill(0, 6, array_fill(0, 7, 0)),
        "scores" => [0, 0],
        "pseudos" => ["Joueur 1", "Joueur 2"],
        "timers" => [300, 300],
        "timestamp" => time(),
        "tour" => rand(1, 2),
        "jeuActif" => true,
        "message" => "",
        "premierCoupFait" => false,
        "dernierUpdate" => time()
    ];
}

function verifVictoire($g, $joueur) {
    for ($i = 0; $i < 6; $i++) {
        for ($j = 0; $j < 7; $j++) {
            if (
                ($j <= 3 && $g[$i][$j] == $joueur && $g[$i][$j+1] == $joueur && $g[$i][$j+2] == $joueur && $g[$i][$j+3] == $joueur) ||
                ($i <= 2 && $g[$i][$j] == $joueur && $g[$i+1][$j] == $joueur && $g[$i+2][$j] == $joueur && $g[$i+3][$j] == $joueur) ||
                ($i <= 2 && $j <= 3 && $g[$i][$j] == $joueur && $g[$i+1][$j+1] == $joueur && $g[$i+2][$j+2] == $joueur && $g[$i+3][$j+3] == $joueur) ||
                ($i >= 3 && $j <= 3 && $g[$i][$j] == $joueur && $g[$i-1][$j+1] == $joueur && $g[$i-2][$j+2] == $joueur && $g[$i-3][$j+3] == $joueur)
            ) {
                return true;
            }
        }
    }
    return false;
}

function verifMatchNul($g) {
    foreach ($g as $ligne) {
        foreach ($ligne as $cellule) {
            if ($cellule == 0) return false;
        }
    }
    return true;
}

$etat = lireEtat();
$maintenant = time();
$tempsEcoule = $maintenant - $etat["dernierUpdate"];
$action = $_POST["action"] ?? null;

// ⏱️ Décrémentation automatique du timer
if ($etat["jeuActif"] && $etat["premierCoupFait"]) {
    $joueurActif = $etat["tour"] - 1;
    $etat["timers"][$joueurActif] -= $tempsEcoule;
    if ($etat["timers"][$joueurActif] < 0) $etat["timers"][$joueurActif] = 0;

    if ($etat["timers"][$joueurActif] <= 0) {
        $adversaire = 1 - $joueurActif;
        if ($etat["timers"][$adversaire] > 0) {
            $etat["scores"][$adversaire]++;
            $etat["jeuActif"] = false;
            $etat["message"] = "⏰ Temps écoulé pour {$etat["pseudos"][$joueurActif]} : victoire de {$etat["pseudos"][$adversaire]} 🎉";
        } else {
            $etat["jeuActif"] = false;
            $etat["message"] = "⏰ Temps écoulé pour les deux joueurs : match nul 🤝";
        }
    }
}

if ($action === "jouer") {
    $col = intval($_POST["colonne"]);
    if ($etat["jeuActif"]) {
        $joueurActif = $etat["tour"] - 1;

        for ($i = 5; $i >= 0; $i--) {
            if ($etat["grille"][$i][$col] == 0) {
                $etat["grille"][$i][$col] = $etat["tour"];

                if (!$etat["premierCoupFait"]) {
                    $etat["premierCoupFait"] = true;
                }

                if (verifVictoire($etat["grille"], $etat["tour"])) {
                    $etat["scores"][$joueurActif]++;
                    $etat["jeuActif"] = false;
                    $etat["message"] = "🎉 " . $etat["pseudos"][$joueurActif] . " a gagné !";
                } elseif (verifMatchNul($etat["grille"])) {
                    $etat["jeuActif"] = false;
                    $etat["message"] = "🤝 Match nul !";
                } else {
                    $etat["tour"] = $etat["tour"] === 1 ? 2 : 1;
                    $etat["message"] = "";
                }
                break;
            }
        }
    }
} elseif ($action === "init_si_vide") {
    if (!file_exists($fichier)) {
        $etat = initialiserEtat();
    } else {
        if (empty($etat["pseudos"][0]) && empty($etat["pseudos"][1])) {
            $etat = initialiserEtat();
        }
    }
} elseif ($action === "reset") {
    $etat["grille"] = array_fill(0, 6, array_fill(0, 7, 0));
    $etat["jeuActif"] = true;
    $etat["tour"] = rand(1, 2);
    $etat["message"] = "";
    $etat["timers"] = [300, 300];
    $etat["premierCoupFait"] = false;
} elseif ($action === "resetscore") {
    $etat["scores"] = [0, 0];
    $etat["message"] = "";
} elseif ($action === "pseudos") {
    $etat["pseudos"][0] = $_POST["pseudo1"] ?? $etat["pseudos"][0];
    $etat["pseudos"][1] = $_POST["pseudo2"] ?? $etat["pseudos"][1];
}

// 🔄 Mise à jour du timestamp après traitement
$etat["dernierUpdate"] = $maintenant;
$etat["timestamp"] = $maintenant;

ecrireEtat($etat);
