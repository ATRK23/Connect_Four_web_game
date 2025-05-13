#!/bin/bash

# Chemin du dossier où se trouve votre fichier PHP
CHEMIN_DOSSIER="/home/ubuntu/puissance4/les_bg_du_web"
PORT=40000

#L'addresse sera : http://IP:40000/puissance4.html

while true; do
    echo "Lancement du serveur PHP sur le port $PORT..."
    php -S 0.0.0.0:$PORT -t "$CHEMIN_DOSSIER"
    echo "Le serveur PHP s'est arrêté. Redémarrage dans 10 secondes..."
    sleep 10
done