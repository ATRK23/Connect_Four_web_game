// Variables globales
let table;
let pseudos = ["Joueur 1", "Joueur 2"];
let tour = 1;
let etatPrecedent = null;
let dernierTimestamp = null;
let tempsLocal = null;

document.addEventListener("DOMContentLoaded", () => {
    // Initialisation de l'état si vide
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: "action=init_si_vide"
    });

    createHTMLTable();
    document.getElementById("grille").appendChild(table);

    // Boutons et interactions
    document.getElementById("validerPseudos").addEventListener("click", () => {
        const input1 = document.getElementById("pseudo1").value.trim();
        const input2 = document.getElementById("pseudo2").value.trim();

        if (input1) pseudos[0] = input1;
        if (input2) pseudos[1] = input2;
        envoyerPseudos(pseudos);

        document.getElementById("pseudo1").value = "";
        document.getElementById("pseudo2").value = "";
    });

    document.getElementById("cliquer").addEventListener("click", () => envoyerAction("reset"));
    document.getElementById("resetscore").addEventListener("click", () => envoyerAction("resetscore"));
    document.getElementById("modeNuit").addEventListener("click", toggleModeNuit);


    let mediaRecorder, audioChunks = [];
    const recordBtn = document.getElementById("recordBtn");

    // Identifiant unique pour différencier les clients (stocké localement)
    const clientId = localStorage.getItem("clientId") || Date.now().toString();
    localStorage.setItem("clientId", clientId);

    recordBtn.addEventListener("click", async () => {
            if (!mediaRecorder || mediaRecorder.state === "inactive") {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream);

                audioChunks = [];
                mediaRecorder.ondataavailable = e => audioChunks.push(e.data);

                mediaRecorder.onstop = () => {
                    const blob = new Blob(audioChunks, { type: "audio/webm" });
                    const formData = new FormData();
                    formData.append("audio", blob);
                    formData.append("clientId", clientId);

                    fetch("upload_audio.php", {
                        method: "POST",
                        body: formData
                    });

                    recordBtn.textContent = "🎤 Enregistrer";
                };

                mediaRecorder.start();
                recordBtn.textContent = "⏹️ Stop";
            } else {
                mediaRecorder.stop();
            }
        });

    let lastPlayed = "";
    setInterval(async () => {
        try {
            const res = await fetch("uploads/latest.txt", { cache: "no-store" });
            if (!res.ok) return; // Ne rien faire si 404
            const data = await res.json();


            if (data.file !== lastPlayed && data.clientId !== clientId) {
                const audio = new Audio(data.file);
                audio.play().catch(err => {
                    console.warn("Lecture audio bloquée :", err);
                });
                lastPlayed = data.file;
                audio.onended = () => {
                    fetch('delete_audio.php', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ file: data.file })
                    });
                };

            }
        } catch (e) {
            console.error("Erreur récupération audio :", e);
        }
    }, 3000);

    // Chargement périodique de l'état
    chargerEtat();
    setInterval(chargerEtat, 300);

    // Mise à jour locale des timers toutes les secondes
    setInterval(() => {
        if (etatPrecedent && dernierTimestamp !== null && etatPrecedent.jeuActif && etatPrecedent.premierCoupFait) {
            const maintenant = Date.now();
            const delta = Math.floor((maintenant - tempsLocal) / 1000);

            const timers = etatPrecedent.timers.map((val, i) => {
                return (etatPrecedent.tour - 1 === i) ? Math.max(val - delta, 0) : val;
            });

            document.getElementById("timer1").textContent = formatTime(timers[0]);
            document.getElementById("timer2").textContent = formatTime(timers[1]);
        }
    }, 1000);
});

// Création dynamique de la grille HTML
function createHTMLTable() {
    table = document.createElement("table");
    for (let i = 0; i < 6; i++) {
        const tr = document.createElement("tr");
        for (let j = 0; j < 7; j++) {
            const td = document.createElement("td");
            td.dataset.lig = i;
            td.dataset.col = j;
            td.addEventListener("click", () => jouerColonne(j));
            tr.appendChild(td);
        }
        table.appendChild(tr);
    }
}

// Envoie une requête pour jouer dans une colonne
function jouerColonne(col) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=jouer&colonne=${col}`
    });
}

// Envoie les pseudos des joueurs au serveur
function envoyerPseudos(pseudos) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=pseudos&pseudo1=${encodeURIComponent(pseudos[0])}&pseudo2=${encodeURIComponent(pseudos[1])}`
    });
}

// Envoie une action simple comme reset ou resetscore
function envoyerAction(action) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=${action}`
    });
}

// Récupère l'état du jeu depuis le fichier JSON
function chargerEtat() {
    fetch("puissance4.json")
        .then(res => res.json())
        .then(data => {
            const jsonActuel = JSON.stringify(data);
            if (jsonActuel !== JSON.stringify(etatPrecedent)) {
                etatPrecedent = data;
                dernierTimestamp = data.timestamp;
                tempsLocal = Date.now();
                majGrille(data.grille);
                majAffichage(data);
            }
        });
}

// Met à jour la grille HTML avec les jetons
function majGrille(grille) {
    for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 7; j++) {
            const cell = table.rows[i].cells[j];
            cell.textContent = grille[i][j] ? grille[i][j] : "";
            if (grille[i][j] === 1 || grille[i][j] === 2) {
                cell.dataset.player = grille[i][j];
            } else {
                cell.removeAttribute("data-player");
            }
        }
    }
}

// Met à jour les éléments du DOM selon l'état du jeu
function majAffichage(data) {
    tour = data.tour;
    document.getElementById("score1").textContent = data.scores[0];
    document.getElementById("score2").textContent = data.scores[1];
    document.getElementById("timer1").textContent = formatTime(data.timers[0]);
    document.getElementById("timer2").textContent = formatTime(data.timers[1]);

    const joueurIndex = data.tour - 1;
    const joueurCouleur = joueurIndex === 0 ? "#e74c3c" : "#f1c40f";
    const joueurNom = data.pseudos[joueurIndex];

    const paraElem = document.getElementById("para");
    paraElem.innerHTML = `🎲 C'est à <span style="color: ${joueurCouleur}; font-weight: bold;">${joueurNom}</span> de jouer ! 🎲`;

    const msgElem = document.getElementById("message-fin");
    if (data.message) {
        msgElem.style.display = "block";
        const victoireMatch = data.message.match(/victoire de ([^🎉]+)/);

        if (victoireMatch) {
            const nomGagnant = victoireMatch[1].trim();
            const gagnant = {
                color: nomGagnant === data.pseudos[0] ? "#e74c3c" : "#f1c40f",
                nom: nomGagnant
            };
            msgElem.innerHTML = `🏆 <span style="color: ${gagnant.color}; font-weight: bold;">${gagnant.nom}</span> a gagné ! 🏆`;
        } else {
            msgElem.textContent = data.message;
        }
        msgElem.classList.add("pulsate");
    } else {
        msgElem.style.display = "none";
        msgElem.classList.remove("pulsate");
    }

    document.getElementById("pseudo1").placeholder = data.pseudos[0];
    document.getElementById("pseudo2").placeholder = data.pseudos[1];
}

// Formate un temps en secondes vers mm:ss
function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// Active/désactive le mode nuit et sauvegarde le choix
function toggleModeNuit() {
    const modeNuit = document.body.classList.toggle("nuit");
    document.getElementById("modeNuit").textContent = modeNuit ? "☀️" : "🌙";
    localStorage.setItem("modeNuit", modeNuit ? "actif" : "inactif");
}
// Fonction pour envoyer un message de chat
document.getElementById("send-chat-message").addEventListener("click", () => {
    const message = document.getElementById("chat-message").value.trim();
    if (message !== "") {
        envoyerMessageChat(message);
        document.getElementById("chat-message").value = ""; // Réinitialiser l'input
    }
});

// Envoie le message au serveur
function envoyerMessageChat(message) {
    fetch("chat.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=sendMessage&message=${encodeURIComponent(message)}`
    });
}

// Fonction pour récupérer les messages du chat
function chargerMessagesChat() {
    fetch("chat.php?action=getMessages")
        .then(res => res.json())
        .then(messages => {
            const chatBox = document.getElementById("chat-box");
            chatBox.innerHTML = "";
            messages.forEach(msg => {
                const msgDiv = document.createElement("div");
                msgDiv.textContent = `${msg.pseudo}: ${msg.message}`;
                chatBox.appendChild(msgDiv);
            });
            chatBox.scrollTop = chatBox.scrollHeight; // Scroll vers le bas
        });
}

// Récupérer les messages toutes les 3 secondes
setInterval(chargerMessagesChat, 3000);
