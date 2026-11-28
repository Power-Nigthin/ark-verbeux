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
