# ParcPrêt

ParcPrêt est un prototype de gestion de prêts pour un service informatique. Le jeu de démonstration comprend douze matériels, cinq employés fictifs et quatre prêts en cours. Le vidéoprojecteur Atlas (VP-001) est disponible au départ.

## Ouvrir ou héberger le site

Décompressez l’archive et ouvrez `index.html` dans Chrome, Edge ou Firefox. Conservez les deux fichiers JavaScript, la feuille de style et le dossier `assets` à côté de la page. Pour héberger le site, copiez ces mêmes éléments dans un répertoire de votre serveur web. Ouvrez ensuite ce répertoire depuis son adresse HTTPS.

Le site enregistre ses données dans le stockage local du navigateur. Pour retrouver vos prêts, utilisez le même navigateur et la même adresse. Chaque poste conserve son propre jeu de données. Un déploiement partagé en entreprise nécessiterait une API, une base commune et une gestion des accès.

## Démonstration à deux

1. **La demande.** Affichez la vue d’ensemble et demandez au public « Une réunion commence dans dix minutes. Comment savoir si le vidéoprojecteur est libre ? » Montrez le statut de VP-001.
2. **Le prêt.** Cliquez sur **Prêter ce matériel**. Sélectionnez Nora Diallo, choisissez le retour prévu et validez. Dans **Suivi des prêts**, retrouvez son nom et la date.
3. **La règle métier.** Une seconde équipe demande VP-001. Ouvrez **Nouveau prêt** et montrez que la liste propose uniquement les matériels disponibles. Fermez le formulaire et recherchez « Atlas » dans **Catalogue**. Son statut indique **En prêt** et **Voir le prêt** permet de retrouver Nora.
4. **La fiche.** Dans le catalogue, cliquez sur **Fiche** ou sur le nom de l’appareil. Montrez l’emprunteur actuel, l’échéance et la chronologie des prêts et retours.
5. **La panne.** Depuis cette fiche, cliquez sur **Enregistrer le retour**. Choisissez **Panne signalée**, saisissez « L’image clignote après quelques minutes » et confirmez. Le prêt est clôturé. Le catalogue indique **En maintenance** et l’appareil disparaît de la liste des matériels disponibles pour un nouveau prêt. L’accueil signale les appareils en maintenance.
6. **La remise en service.** Ouvrez la fiche de l’Atlas depuis le catalogue, cliquez sur **Remettre en service** et confirmez que l’appareil a été vérifié. Il redevient disponible. Le signalement de panne et la remise en service restent visibles dans l’historique.

Pour un retour ordinaire, conservez **Bon état**. Le matériel redevient disponible dès la confirmation. Une panne exige une description. Les anciens retours déjà enregistrés affichent **État non renseigné**.

Avant une répétition, **Réinitialiser la démo** restaure le jeu de départ après confirmation. Les dates des exemples sont calculées à partir du jour de la réinitialisation.

## Retrouver les concepts du cours

| Fichier | Rôle |
| --- | --- |
| `index.html` | Contient la navigation, la zone de contenu et la boîte de dialogue. |
| `style.css` | Définit les couleurs, la mise en page et l’adaptation aux petits écrans. |
| `modele.js` | Décrit les classes, les règles de gestion et la sauvegarde. |
| `interface.js` | Écoute les événements du DOM, construit les écrans et appelle le modèle. |

**Materiel** décrit un exemplaire physique identifié par sa référence et conserve les signalements de panne et leurs dates de résolution. **Employe** représente un emprunteur. **Pret** conserve les références d’un matériel et d’un employé, la date de départ, l’échéance, la date et l’état au retour. Un employé peut avoir plusieurs prêts. Un matériel peut être prêté plusieurs fois au fil du temps, avec au maximum un prêt actif à la fois. **Parc** vérifie cette règle dans sa méthode `preter()`, qui bloque également les appareils en maintenance. La méthode `restituer()` date le retour et enregistre la panne éventuelle. La méthode `remettreEnService()` clôture la maintenance. La disponibilité se déduit des prêts actifs et des pannes en cours.

Les nouvelles informations sont ajoutées automatiquement à la lecture des données de la première version. Pour les conserver après une mise à jour, remplacez les fichiers du site et ouvrez-le à la même adresse dans le même navigateur.

## Visuel

Le bandeau `assets/projecteur.png` est une illustration du modèle fictif Atlas réalisée avec l’outil intégré de génération d’images.

Consigne de génération originale :

> Wide landscape product-mockup asset for ParcPrêt inventory management dashboard, hero banner background, 3:2 canvas to be cropped to a wide horizontal middle strip. A compact silver video projector as hero product on a textured near-black deep pine green surface, projector at RIGHT TWO THIRDS of frame, showing prominent black glass lens facing left front, a tasteful lime reflection in the lens, fine slotted ribs on aluminum and precise matte surfaces, studio softbox lighting and shadows, stylish contemporary technology magazine photography, camera angle elevated three quarters. The projector fits entirely within middle 55 percent of canvas height with plenty of surrounding dark space. Left 45% of image is quiet nearly uniform dark green for interface text overlay. No text, labels or logos, no humans. Sharp premium tactile close-up.
