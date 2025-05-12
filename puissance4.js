let table;
let pseudos = ["Joueur 1", "Joueur 2"];
let tour = 1;

let etatPrecedent = null;

let dernierTimestamp = null;
let tempsLocal = null;


document.addEventListener("DOMContentLoaded", () => {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: "action=init_si_vide"
    });

    createHTMLTable();
    document.getElementById("grille").appendChild(table);

    document.getElementById("validerPseudos").addEventListener("click", () => {
        const inputElem1 = document.getElementById("pseudo1");
        const inputElem2 = document.getElementById("pseudo2");
        const input1 = inputElem1.value.trim();
        const input2 = inputElem2.value.trim();

        if (input1) pseudos[0] = input1;
        if (input2) pseudos[1] = input2;
        envoyerPseudos(pseudos);

        // Vider les champs
        inputElem1.value = "";
        inputElem2.value = "";
    });

    document.getElementById("cliquer").addEventListener("click", () => envoyerAction("reset"));
    document.getElementById("resetscore").addEventListener("click", () => envoyerAction("resetscore"));
    document.getElementById("modeNuit").addEventListener("click", toggleModeNuit);

    chargerEtat();

    setInterval(chargerEtat, 300);

    setInterval(() => {
        if (
            etatPrecedent &&
            dernierTimestamp !== null &&
            etatPrecedent.jeuActif &&
            etatPrecedent.premierCoupFait
        ) {
            const maintenant = Date.now();
            const delta = Math.floor((maintenant - tempsLocal) / 1000); // secondes écoulées

            const timers = etatPrecedent.timers.map((val, i) => {
                // Seul le joueur actif décrémente
                return (etatPrecedent.tour - 1 === i) ? Math.max(val - delta, 0) : val;
            });

            document.getElementById("timer1").textContent = formatTime(timers[0]);
            document.getElementById("timer2").textContent = formatTime(timers[1]);
        }
    }, 1000);
});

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

function jouerColonne(col) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=jouer&colonne=${col}`
    });
}

function envoyerPseudos(pseudos) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=pseudos&pseudo1=${encodeURIComponent(pseudos[0])}&pseudo2=${encodeURIComponent(pseudos[1])}`
    });
}

function envoyerAction(action) {
    fetch("puissance4.php", {
        method: "POST",
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `action=${action}`
    });
}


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
        })
}

function majAffichage(data) {
    tour = data.tour;
    document.getElementById("score1").textContent = data.scores[0];
    document.getElementById("score2").textContent = data.scores[1];
    document.getElementById("timer1").textContent = formatTime(data.timers[0]);
    document.getElementById("timer2").textContent = formatTime(data.timers[1]);

    const joueurIndex = data.tour - 1;
    const joueurCouleur = joueurIndex === 0 ? "#e74c3c" : "#f1c40f"; // rouge ou jaune
    const joueurNom = data.pseudos[joueurIndex];

    // Message du tour
    const paraElem = document.getElementById("para");
    paraElem.innerHTML = `🎲 C'est à <span style="color: ${joueurCouleur}; font-weight: bold;">${joueurNom}</span> de jouer ! 🎲`;

    // Message de fin
    const msgElem = document.getElementById("message-fin");

    if (data.message) {
        msgElem.style.display = "block";

    let gagnant = null;
    const victoireMatch = data.message.match(/victoire de ([^🎉]+)/);
    if (victoireMatch) {
        const nomGagnant = victoireMatch[1].trim();
        if (nomGagnant === data.pseudos[0]) {
            gagnant = { color: "#e74c3c", nom: data.pseudos[0] };
        } else if (nomGagnant === data.pseudos[1]) {
            gagnant = { color: "#f1c40f", nom: data.pseudos[1] };
        }
    }

        if (gagnant) {
            msgElem.innerHTML = `🏆 <span style="color: ${gagnant.color}; font-weight: bold;">${gagnant.nom}</span> a gagné ! 🏆`;
        } else {
            msgElem.textContent = data.message;
        }

        // Ajoute une animation
        msgElem.classList.add("pulsate");
    } else {
        msgElem.style.display = "none";
        msgElem.classList.remove("pulsate");
    }

    document.getElementById("pseudo1").placeholder = data.pseudos[0];
    document.getElementById("pseudo2").placeholder = data.pseudos[1];
}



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

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function toggleModeNuit() {
    const modeNuit = document.body.classList.toggle("nuit");
    document.getElementById("modeNuit").textContent = modeNuit ? "☀️" : "🌙";
    localStorage.setItem("modeNuit", modeNuit ? "actif" : "inactif");
}
