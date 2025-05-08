let tableau = [];
let grille;
let table;

let tour = 1; //depend du joueur (1 ou 2)

let jeuActif = true;

let timer1;
let timer2;
let tempsPartie = 300; // 5 minutes en secondes
let tempsRestant = [tempsPartie, tempsPartie];

let intervalId = null;

let modeNuitActive = false;

let p;
let a;

let win_rouge = 0;
let win_jaune = 0;

let pseudos = ["Joueur 1", "Joueur 2"];

// Initialisation de tout le jeu quand le DOM est chargé
document.addEventListener("DOMContentLoaded", () => {
    createTable();
    createHTMLTable();

    // Ajout à la page
    grille = document.getElementById("grille");
    grille.appendChild(table);

    let para = document.getElementById("para");
    p = document.createElement("p");
    a = document.createTextNode(texteEmojiJoueur() + "C'est à " + pseudos[tour - 1] + " de jouer !" + texteEmojiJoueur());
    p.appendChild(a);
    para.appendChild(p);

    document.getElementById("validerPseudos").addEventListener("click", () => {
        const input1 = document.getElementById("pseudo1").value.trim();
        const input2 = document.getElementById("pseudo2").value.trim();
    
        if (input1) pseudos[0] = input1;
        if (input2) pseudos[1] = input2;
    
        p.textContent = texteEmojiJoueur() + "C'est à " + pseudos[tour - 1] + " de jouer !" + texteEmojiJoueur();
    });

    createTimers();
    createListenersColonnes();

    createScore();

    let button = document.getElementById("cliquer");
    button.addEventListener("click", resetJeu);

    let modeNuitBtn = document.getElementById("modeNuit");
    modeNuitBtn.addEventListener("click", toggleModeNuit);

    let resetScoreBouton = document.getElementById("resetscore");
    resetScoreBouton.addEventListener("click", resetScore);


    // Charger le mode au démarrage
    if (localStorage.getItem('modeNuit') === 'actif') {
        toggleModeNuit();
    }

    resetJeu();
});


function createTable() {
    // Création de la table de jeu
    for (i = 0; i < 6; i++) { 
        let ligne = [];
        for (let j = 0; j < 7; j++) {
            ligne.push(0);
        }
        tableau.push(ligne);
    }
};


function createHTMLTable() {
    // Création de la table HTML
    table = document.createElement("table");
    table.style.borderCollapse = "collapse";
    table.style.border = "2px solid black";

    for (let i = 0; i < 6; i++) {
        let tr = document.createElement("tr");

        for (let j = 0; j < 7; j++) {
            let td = document.createElement("td");
            td.style.border = "1px solid black";
            td.style.width = "40px";
            td.style.height = "40px";
            td.style.textAlign = "center";
            td.style.fontSize = "20px";
            td.style.cursor = "pointer";
            var bb = document.createTextNode("");
            td.appendChild(bb);

            td.dataset.lig = i; // permet de nous indiquer qu'elle est cette balise dans les ligne du tableaux 
            td.dataset.col = j; // permet de nous indiquer qu'elle est cette balise dans les colonnes du tableaux 

            tr.appendChild(td);
        }

        table.appendChild(tr);
    }
};


function createTimers() {
    // Création des timers de jeu;
    timer1 = document.getElementById("timer1");
    timer2 = document.getElementById("timer2");
    let timergauche = document.createTextNode(formatTime(tempsPartie));
    let timerdroite = document.createTextNode(formatTime(tempsPartie));
    timer1.appendChild(timergauche);
    timer2.appendChild(timerdroite);
};

function createScore() {
    let score_rouge = document.getElementById("score1");
    let score_jaune = document.getElementById("score2");

    let scoregauche = document.createTextNode(win_rouge);
    let scoredroite = document.createTextNode(win_jaune);

    score_rouge.append(scoregauche);
    score_jaune.append(scoredroite);
};


function createListenersColonnes(){
    // Ajout des listeners de clic sur chaque colonne
    let cellules = table.querySelectorAll("td");
    cellules.forEach(cellule => {
        cellule.addEventListener("click", () => {
            if (!jeuActif)
                return;

            let col = parseInt(cellule.dataset.col); //permet de savoir dans qu'elle colonne il a cliquer

            // On part du bas vers le haut
            for (let lig = 5; lig >= 0; lig--) {
                if (tableau[lig][col] === 0) {
                    tableau[lig][col] = tour;


                    let cell = table.rows[lig].cells[col]; //table.rows permet de recuperer les ligne elle me donne la cellule 
                    cell.textContent = tour;
                    cell.dataset.player = tour;
                    if (endGame(tour)) {
                        jeuActif = false;
                        setTimeout(() => {
                            afficherMessageFin("🎉 " + pseudos[tour-1] + " a gagné !", tour);
                            incrementerVictoire(tour);
                            changerCouleurGrille(tour);
                            //resetJeu();
                            pauseTimers();
                        }, 100)
                    }
                    else if (verifin()) {
                        jeuActif = false;
                        setTimeout(() => {
                            afficherMessageFin("🤝 Match nul !", 0);
                            changerCouleurGrille(0);
                            //resetJeu();
                            pauseTimers();
                        }, 100)

                    }
                    else {
                        tour = tour === 1 ? 2 : 1; //Changer de joueur//
                        p.textContent = texteEmojiJoueur() + "C'est à " + pseudos[tour - 1] + " de jouer !" + texteEmojiJoueur();
                        startTimer(tour);
                        break;
                    }

                    break;
                }
            }
        });
    });
};



// Vérifie si un le joueur spécifié a gagné
function endGame(joueur) {

    // Vérifie les ligne
    for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 4; j++) {
            if (tableau[i][j] === joueur &&
                tableau[i][j + 1] === joueur &&
                tableau[i][j + 2] === joueur &&
                tableau[i][j + 3] === joueur) {
                return true;
            }
        }
    }

    // Vérifie les colones
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 7; j++) {
            if (tableau[i][j] === joueur &&
                tableau[i + 1][j] === joueur &&
                tableau[i + 2][j] === joueur &&
                tableau[i + 3][j] === joueur) {
                return true;
            }
        }
    }

    // Vérifie diagonale descendante 
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 4; j++) {
            if (tableau[i][j] === joueur &&
                tableau[i + 1][j + 1] === joueur &&
                tableau[i + 2][j + 2] === joueur &&
                tableau[i + 3][j + 3] === joueur) {
                return true;
            }
        }
    }

    // Vérifie diagonale montante
    for (let i = 3; i < 6; i++) {
        for (let j = 0; j < 4; j++) {
            if (tableau[i][j] === joueur &&
                tableau[i - 1][j + 1] === joueur &&
                tableau[i - 2][j + 2] === joueur &&
                tableau[i - 3][j + 3] === joueur) {
                return true;
            }
        }
    }

    return false;
}


// Remise à zéro complète du jeu
function resetJeu() {
    tour = 1;
    jeuActif = true;
    p.textContent = "";
    lancerPileOuFaceEtChoisirJoueur();

    resetTimers();

    // Réinitialise le tableau logique
    for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 7; j++) {
            tableau[i][j] = 0;
        }
    }

    // Vide les cellules HTML
    const cells = table.querySelectorAll("td");
    cells.forEach(cell => {
        cell.textContent = "";
        cell.removeAttribute("data-player");
        //cell.classList.remove("falling");

        // Réinitialise le style directement si nécessaire
        cell.style.backgroundColor = "";
    });

    const messageFin = document.getElementById("message-fin");
    messageFin.style.display = "none";

    changerCouleurGrille(-1);

    console.log("Nouvelle partie !");
}


function lancerPileOuFaceEtChoisirJoueur() {
    const coinFlip = document.getElementById("coin-flip");

    coinFlip.style.display = "block";

    setTimeout(() => {
        tour = Math.random() < 0.5 ? 1 : 2;
        p.textContent = texteEmojiJoueur() + "Pile ou face → " + pseudos[tour - 1] + " commence !" + texteEmojiJoueur();
        coinFlip.style.display = "none";
    }, 3000); // durée du GIF
}


function verifin() {
    for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 7; j++) {
            if (tableau[i][j] === 0) {
                return false;
            }
        }
    }
    return true;
}


// Convertit un temps en secondes vers un format " Min:Sec "
function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;

}

function resetTimers() {
    tempsRestant = [tempsPartie, tempsPartie];
    updateTimers();
    clearInterval(intervalId);
}

function pauseTimers() {
    clearInterval(intervalId); // stoppe le timer actif
}

function reprendreTimers(){
    startTimer(tour);
}

function updateTimers() {
    timer1.textContent = formatTime(tempsRestant[0]);
    timer2.textContent = formatTime(tempsRestant[1]);
}

function startTimer(joueur) {
    clearInterval(intervalId); // Arrête l'ancien timer

    intervalId = setInterval(() => {
        tempsRestant[joueur - 1]--;
        updateTimers();

        if (tempsRestant[joueur - 1] <= 0) {
            clearInterval(intervalId);
            jeuActif = false;
            afficherMessageFin("⏰ Temps écoulé ! " + pseudos[joueur - 1] + " a perdu !", tour);
            resetJeu();
        }
    }, 1000);
}


/*nocturne.addEventListener("click", function () {
    modeNuitActive = !modeNuitActive;

    if (modeNuitActive) {
        document.body.classList.add("nuit");
        modeNuitBtn.textContent = "Mode Jour";
    } else {
        document.body.classList.remove("nuit");
        modeNuitBtn.textContent = "Mode Nuit";
    }
});*/


function toggleModeNuit() {
    modeNuitActive = !modeNuitActive;

    if (modeNuitActive) {
        document.body.classList.add("nuit");
        modeNuitBtn.textContent = "☀️";
        localStorage.setItem('modeNuit', 'actif');
    } else {
        document.body.classList.remove("nuit");
        modeNuitBtn.textContent = "🌙";
        localStorage.setItem('modeNuit', 'inactif');
    }
}


function afficherMessageFin(texte, joueur) {
    p.textContent = "";
    const messageFin = document.getElementById("message-fin");
    messageFin.style.display = "block";
    messageFin.textContent = texte;
    messageFin.style.color = joueur === 1 ? "#e74c3c" : (joueur === 2 ? "#f1c40f" : "#333");
}

function texteEmojiJoueur(){
    if (tour === 1){
        return "🔴";
    }
    return "🟡";
}


function changerCouleurGrille(gagnant) {
    let color;
    if (gagnant === 1) {
        color = "#e74c3c";
    } else if (gagnant === 2) {
        color = "#f1c40f";
    } else if (gagnant === 0) {
        color = "gray"; // Match nul
    } else {
        color = "#2980b9";
    }

    let grille = document.getElementById("grille")
    grille.style.backgroundColor = color;
}


function incrementerVictoire(joueur){
    if (joueur === 1) {
        win_rouge++;
    } else if (joueur === 2) {
        win_jaune++;
    }

    updateScore();
}

function resetScore() {
    win_rouge = 0;
    win_jaune = 0;
    updateScore();
}

function updateScore() {

    let score_rouge = document.getElementById("score1");
    let score_jaune = document.getElementById("score2");

    score_rouge.textContent = win_rouge;
    score_jaune.textContent = win_jaune;

}