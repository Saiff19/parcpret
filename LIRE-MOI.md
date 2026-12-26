# ParcPrêt

Ce prototype permet au service informatique d’enregistrer les prêts de matériel, de suivre les échéances et de bloquer un appareil en panne. Les douze modèles existent. Les emprunteurs, les étiquettes et les prêts sont fictifs.

## Lancer la démonstration

Ouvrez [index.html](index.html) dans un navigateur récent qui autorise le stockage local, après extraction complète du dossier. Le site fonctionne sans installation, sans compte et sans serveur. Les liens vers les fiches constructeur nécessitent une connexion Internet.

Le bouton « Réinitialiser la démo » remplace, après confirmation, les données locales de ParcPrêt par les exemples initiaux. Les échéances sont calculées par rapport au jour de cette réinitialisation. La vidéo montre les dates du tournage.

1. Repérez le retard dans les quatre prêts en cours.
2. Dans le catalogue, recherchez VP-001 puis ouvrez la fiche de l’Epson EB-FH06.
3. Prêtez-le à Nora Diallo pour sept jours. Il disparaît de la liste des appareils disponibles.
4. Dans les prêts en cours, choisissez « Restituer », puis « Panne signalée ». Indiquez « L’image clignote après cinq minutes. »
5. Confirmez le retour et ouvrez Maintenance. Actualisez la page pour montrer que la panne est encore enregistrée.
6. Simulez la vérification technique, confirmez la remise en service et consultez l’historique. Le matériel est à nouveau disponible.

## Organisation

- index.html définit la navigation et la boîte de dialogue.
- style.css adapte la mise en page à la taille de l’écran.
- produits.js contient les caractéristiques, les sources et les noms de fichiers des visuels.
- interface.js gère les événements, les formulaires et le DOM.
- modele.js définit les classes Materiel, Employe, Pret et Parc. Les règles de prêt et le stockage y sont centralisés.
- assets contient les visuels, le logo, la police Inter et sa licence.

## Limites de la démonstration

Les données sont conservées avec localStorage sous la clé parcpret.v1. Elles restent propres à ce navigateur, à son profil et à l’origine du site. Une copie locale et GitHub Pages ont des données distinctes. Le stockage d’une page ouverte sur disque dépend du navigateur. Effacer les données du navigateur peut supprimer l’historique.

Cette version ne propose ni comptes ni synchronisation entre les postes. Utilisez des données fictives. Pour une exploitation partagée, il faudrait un serveur, des contrôles d’accès et une base de données commune qui garantisse l’unicité du prêt actif.

## Références fonctionnelles

La navigation entre liste et fiche s’inspire de [GLPI](https://help.glpi-project.org/documentation/readme-1-1/view), la référence individuelle de [Snipe-IT](https://snipe-it.readme.io/docs/overview) et l’indisponibilité pour réparation de [Cheqroom](https://knowledge.cheqroom.com/helpcenter/how-do-i-perform-maintenance-and-repair-in-cheqroom). Le code de cette démonstration est indépendant de ces outils.

Les crédits des images figurent dans [SOURCES.md](SOURCES.md).
