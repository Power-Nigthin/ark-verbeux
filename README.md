# PixelArk 🦖

Jeu de survie en pixel art inspiré d'ARK : crée ton survivant, récolte, endors les dinos, nourris-les et apprivoise-les.
Aucune dépendance : HTML + CSS + JavaScript (canvas).

## Jouer
Ouvre `index.html` dans ton navigateur, ou publie le dépôt avec **GitHub Pages** (Settings → Pages → branche `main`, dossier `/ (root)`).

## Commandes
Toutes les touches sont modifiables dans **Paramètres** (écran de création ou menu pause) ; elles sont mémorisées dans le navigateur.
Par défaut : ZQSD/WASD/flèches bouger, Espace frapper/récolter, E nourrir/cueillir, R baie narcotique, C fabriquer des fléchettes, I inventaire, P menu. Clic gauche : lancer une fléchette.

## Récolte et fabrication (comme dans ARK)
Tu commences avec tes poings : frappe les **arbres** (bois, paille), les **rochers** (pierre, silex), l'**herbe haute** (fibre) et cueille les **buissons** (baies, baies narcotiques) avec la touche de nourrissage. Les dinos tués donnent de la **viande** et des **peaux**.
Ouvre l'inventaire (I) puis l'onglet **Fabrication** (ou la touche C) : gourdin, lance, pioche, hache, arc, torche, flèches (normales et tranquillisantes), narcotique, bandage, feu de camp, sac de couchage et 5 pièces d'armure en peau. La fabrication prend un peu de temps (file d'attente, ×1 ou ×5).
Barre d'objets : touches 1-9 ou molette. Espace/clic utilise l'objet équipé : frapper, récolter (pioche = pierre, hache = bois), tirer à l'arc (clic), manger, poser un feu de camp (E pour cuire de la viande) ou un sac de couchage (point de réapparition). La torche et les feux éclairent la nuit.

## Monture et coffre
**Coffre :** fabrique-le (bois, pierre, fibre), pose-le avec Espace, ouvre-le avec E : tu y déposes ou retires des objets (×1, ×5, tout). Son contenu est sauvegardé.
**Monture :** fabrique une **selle** (peau, fibre, bois), équipe-la et appuie sur Espace près d'un dino **apprivoisé** (Raptor, Parasaure, Tricératops, Stégosaure, Ankylosaure, Carnotaure, Thérizinosaure, T-Rex, Giganotosaure, Diplodocus ; pas le Dodo ni le Compy). Appuie sur F près de lui pour monter, F pour descendre. Tu le diriges avec les touches de déplacement, Maj le fait courir, Espace le fait attaquer. Les attaques ennemies touchent ta monture au lieu de toi.

## Téléphone / tablette
Sur un écran tactile, un joystick et des boutons apparaissent (frapper, action, courir, sac, fabrication, monter, baie, menu). Touche une case de la barre d'objets pour la choisir, ou le monde pour utiliser l'objet (tirer à l'arc). Joue en paysage. Pour tester les contrôles sur ordinateur, ajoute `?touch=1` à l'adresse.

## Sauvegarde
La partie se sauvegarde **automatiquement toutes les 20 secondes** et quand tu quittes la page (dans le navigateur, via `localStorage`). Au démarrage, un bouton **Continuer la partie** apparaît. Le menu pause (P) propose **Sauvegarder** et **Sauvegarder et quitter au menu**. Dans **Paramètres** : exporter la sauvegarde en fichier `.json`, l'importer sur un autre appareil, ou l'effacer.
Sont sauvegardés : ton personnage, niveau, points, stats, inventaire, armure, position, point de réapparition, heure, arbres et rochers déjà coupés, feux de camp et sacs de couchage posés, fabrications en cours et dinos apprivoisés. Les dinos sauvages sont regénérés à chaque chargement.

## Survie (comme dans ARK)
Les barres de **vie, endurance, nourriture, eau et poids** s'affichent en bas à droite. L'**endurance** baisse quand tu cours (Maj) ou frappes. La **nourriture** et l'**eau** baissent avec le temps : mange (viande cuite, viande crue, baies : Espace avec l'objet équipé) et bois près d'un point d'eau (touche E). À zéro, tu perds de la vie. Trop d'objets te rend **surchargé** et lent. Chaque stat peut être augmentée avec les points de niveau.

## Animations
Arbres qui se secouent et tombent, feuilles et copeaux, étincelles de pioche, rochers qui s'effritent, ressources qui volent vers toi, traînée du coup d'arme, dégâts qui s'affichent, dinos qui reculent, se rétractent et disparaissent en fumée, étoiles et « z » sur les dinos endormis, cœurs et anneaux à l'apprivoisement, bannière de niveau, secousses d'écran, flash rouge quand tu es touché, poussière de pas, braises et fumée des feux de camp, lucioles la nuit.

## Animations des personnages et des dinos
**Personnage :** repos (respiration), marche, course (penché en avant), coup d'arme en 3 temps (armer, frapper, reprendre) avec l'arme qui suit la main, blessure, manger, boire (accroupi), chute à la mort puis retour au camp.
**Dinos :** repos, marche avec pattes qui alternent et queue qui ondule, attaque en 3 temps (reculer, bondir, mordre), rugissement des gros carnivores avant de charger, recul quand ils sont touchés, effondrement quand ils s'endorment puis réveil, tête baissée quand on les nourrit, petits sauts de joie des dinos apprivoisés. Chaque espèce a son effet d'attaque : morsure, griffes, coup de tête, coup de queue, piétinement.

## Inventaire et niveaux
À chaque niveau tu gagnes 1 point à répartir dans l'inventaire (I) : Vie, Vitesse, Mêlée, Fortitude, Fabrication, Torpeur. La barre d'objets n'affiche que ce que tu possèdes.

## Apprivoiser (comme dans ARK)
1. Fais monter la **torpeur** (barre violette) avec des coups ou des fléchettes jusqu'à ce que le dino s'endorme.
2. Nourris-le : viande pour les carnivores, baies pour les herbivores. La barre verte monte.
3. Si la torpeur retombe à 0 il se réveille. Le frapper endormi fait perdre de l'efficacité.
4. Les dinos apprivoisés te suivent et combattent les sauvages.

## Dinosaures (terrestres)
Les sprites sont dans `dinos.js` (images PNG intégrées, ne pas supprimer). Si le fichier manque, le jeu utilise des dessins de secours.

Compy, Dodo, Raptor, Parasaure, Tricératops, Stégosaure, Ankylosaure, Carnotaure, Thérizinosaure, T-Rex, Giganotosaure, Diplodocus.
