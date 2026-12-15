/* =====================================================================
   MES PROJETS
   Ce fichier est lu par l'accueil (index.html) et par la page de chaque projet (projets/<slug>/).
   - L'ordre de la liste = l'ordre d'affichage (les plus récents en haut).
   - slug : le nom du projet dans l'adresse de sa page, ex. 'latice' pour /projets/latice/.
     Pour un nouveau projet, crée aussi le dossier projets/<slug>/ : copie l'index.html d'un autre
     projet, puis change data-slug, le <title> et la description.
   - Laisse un champ vide ('') tant que tu n'as pas l'info : il s'affichera en pointillés.
   - semestre : 'S1', 'S2', 'S3', 'S4' ou 'perso'
   - competences : une ou plusieurs parmi
       'realiser', 'optimiser', 'administrer', 'gerer', 'conduire', 'collaborer'
   - demo et images sont facultatifs : vides, ils ne s'affichent pas.
     demoLabel : texte du lien de démo (par défaut « Démo »), ex. 'Jouer sur Roblox'.
   - code: false = pas de code à montrer (le champ n'est plus demandé).
   - chiffres : stats mises en avant, ex. [{ valeur: '2,4 M', label: 'visites' }].
     chiffresDate : date du relevé, affichée sur la page du projet.
     Un projet sans image affiche ses chiffres en grand à la place d'une capture.
   - images : captures d'écran, la première sert de couverture.
       ex. images: [{ src: 'img/motus.webp', legende: 'Partie en cours' }]
       Ajoute illustration: true (image faite pour le site) ou maquette: true (maquette du projet) pour une image
       qui n'est pas une vraie capture : la légende commence alors par « Illustration : » ou « Maquette : ».
   ===================================================================== */
const PROJETS = [
  {
    slug: 'make-the-strongest-anime-team',
    titre: 'Make the Strongest Anime Team',
    semestre: 'perso',
    annee: '2026',
    cadre: 'Groupe Roblox 8dxtcp',
    resume: "Un jeu Roblox d'enchères en 1 contre 1 pour former l'équipe d'anime la plus forte.",
    description: "Deux joueurs s'assoient face à face et enchérissent sur des combattants d'anime légendaires pour former la meilleure équipe de 5, puis la regardent combattre. Le jeu compte plus de 15 univers d'anime et un mode multivers, 150 familiers à collectionner dans des lucky blocks (dont des versions shiny), des traits, des titres, des rebirths, une roue, des classements et des codes. Jouable sur PC, mobile et console, sorti en septembre 2026 et toujours mis à jour.",
    role: "Je me suis surtout occupé d'importer dans le jeu les modèles 3D et les images des personnages d'anime, plusieurs centaines au total. Mon ami, propriétaire du groupe, a notamment programmé le mode classé, en 1 contre 1 et en 2 contre 2.",
    appris: "Sur un jeu en ligne, une erreur se voit tout de suite chez des milliers de joueurs : on teste maintenant chaque mise à jour sur une copie du jeu avant de la publier. J'ai aussi appris à ranger des centaines de modèles et d'images pour s'y retrouver, et à tenir compte de la modération de Roblox, qui vérifie chaque image envoyée.",
    equipe: '2 personnes (avec un ami)',
    duree: 'Depuis septembre 2026',
    stack: ['Luau', 'Roblox Studio'],
    competences: ['realiser', 'collaborer'],
    code: false,
    demo: 'https://www.roblox.com/games/106567676504484/Make-the-Strongest-Anime-Team',
    demoLabel: 'Jouer sur Roblox',
    chiffres: [
      { valeur: '1,2 M', label: 'visites' },
      { valeur: '4 492', label: 'favoris' },
    ],
    chiffresDate: '14 décembre 2026',
    images: [],
  },
  {
    slug: 'jujutsu-kaisen-test',
    titre: 'Jujutsu Kaisen Test',
    semestre: 'perso',
    annee: '2026',
    cadre: 'Groupe Roblox 8dxtcp',
    resume: 'Un quiz de personnalité sur Roblox qui associe le joueur à un personnage et à un clan de Jujutsu Kaisen.',
    description: "Quiz de personnalité sur Roblox : le joueur répond à une série de questions et découvre à quel personnage de Jujutsu Kaisen et à quel clan il correspond.",
    role: "Je me suis occupé de la logique des réponses, question par question, et j'ai ajouté des publicités pour monétiser le jeu. Mon ami a récupéré les images et intégré les personnages dans le jeu.",
    appris: "Pour qu'un quiz de personnalité marche, chaque personnage doit pouvoir sortir : il faut bien répartir les points de chaque réponse, puis faire beaucoup de parties pour vérifier. Avec les publicités, j'ai aussi découvert comment monétiser un jeu sans trop gêner les joueurs.",
    equipe: '2 personnes (avec un ami)',
    duree: "D'avril à août 2026",
    stack: ['Luau', 'Roblox Studio'],
    competences: ['realiser', 'collaborer'],
    code: false,
    demo: 'https://www.roblox.com/games/108418640500711/Jujutsu-Kaisen-Test',
    demoLabel: 'Jouer sur Roblox',
    chiffres: [
      { valeur: '1 M', label: 'visites' },
      { valeur: '6 759', label: 'favoris' },
    ],
    chiffresDate: '14 décembre 2026',
    images: [],
  },
  {
    slug: 'mosifra',
    titre: 'MOSIFRA',
    semestre: 'S3',
    annee: '2026',
    cadre: 'SAÉ 3.01, en cours',   // ex. 'SAÉ 3.01', 'TP R3.09' (laisse vide pour un projet perso)
    resume: "Un site web pour gérer des offres de stage à l'international et les candidatures.",
    description: "Plateforme web pour les stages à l'étranger, demandée par le chef du département GMP de l'IUT pour le réseau CITEF, qui réunit des formations d'ingénieurs et de techniciens francophones. Les étudiants y cherchent des offres et candidatent, leurs établissements valident leurs comptes et suivent leurs stages, et les entreprises publient des offres et choisissent leurs stagiaires. Le cahier des charges et les maquettes sont faits, le développement a commencé en décembre 2026.",
    role: "Pendant la conception, j'ai mis en place le cahier des charges sur GitHub, un fichier par partie, et rédigé la présentation du projet, la description des utilisateurs, l'étude des plateformes existantes et le glossaire. À la soutenance de mi-parcours, j'ai présenté le contexte et les utilisateurs. Pour le développement, je m'occupe des comptes, de la connexion, des rôles et de la sécurité du site, une grande partie du back-end, ainsi que de la documentation.",
    appris: "Ce projet m'apprend à travailler pour un vrai client : comprendre son besoin et le mettre par écrit avant d'écrire du code. Côté technique, je découvre Laravel, et je vois que la sécurité se prévoit dès le départ : mots de passe hachés, droits vérifiés côté serveur, protection contre les injections SQL et les failles XSS et CSRF.",
    equipe: '4 personnes (avec Ivan, Max et Robin)',     // ex. 'Seul', '4 personnes'
    duree: 'Depuis octobre 2026',
    stack: ['PHP', 'Laravel', 'MySQL', 'HTML', 'JavaScript', 'Git'],
    competences: ['realiser', 'conduire', 'collaborer'],
    code: false,        // dépôt de l'équipe privé
    demo: '',
    images: [
      { src: 'img/mosifra-maquette.webp', legende: 'la page où une entreprise publie une offre', maquette: true },
    ],
  },
  {
    slug: 'latice',
    titre: 'Latice',
    semestre: 'S2',
    annee: '2026',
    cadre: 'SAÉ S2.01, S2.02 et S2.06',
    resume: 'Le jeu de plateau Latice en Java avec JavaFX, pour deux joueurs sur le même écran.',
    description: "Adaptation en application du jeu de société Latice. Deux joueurs posent à tour de rôle les tuiles de leur rack sur un plateau de 9 × 9 cases : chaque tuile doit s'accorder en couleur ou en motif avec ses voisines, et les cases soleil rapportent des points. L'application gère l'écran d'accueil avec le nom des joueurs, la pioche, les scores, les cycles de jeu et les actions spéciales (action supplémentaire, échange du rack, passer son tour). Le code est organisé en modèle, vue et contrôleur, avec une version console en plus de l'interface graphique.",
    role: "Je me suis occupé de la partie JavaFX, c'est-à-dire l'interface graphique du jeu : afficher le plateau, le rack, la pioche et les scores à partir des vraies données de la partie, sélectionner une tuile d'un clic et la poser sur le plateau en respectant les règles. J'ai aussi écrit des tests pour le modèle et validé plusieurs livraisons.",
    appris: "Construire une interface graphique avec JavaFX et la relier à la logique du jeu sans mélanger les deux, grâce à l'architecture MVC. Travailler à plusieurs sur le même code avec Git : une branche par fonctionnalité, un tag pour chaque livraison, et des conflits de fusion à résoudre sans effacer le travail des autres.",
    equipe: '2 personnes (avec Robin Carbonnet)',
    duree: "7 semaines, d'avril à juin 2026",
    stack: ['Java', 'JavaFX', 'Maven', 'Git'],
    competences: ['realiser', 'optimiser', 'collaborer'],
    code: false,
    demo: '',
    images: [
      { src: 'img/latice-partie.webp', legende: 'Partie en cours' },
      { src: 'img/latice-accueil.webp', legende: "Écran d'accueil" },
    ],
  },
  {
    slug: 'motus',
    titre: 'Motus',
    semestre: 'S1',
    annee: '2025',
    cadre: 'SAÉ S1.01',
    resume: 'Le jeu de lettres Motus, joué dans le terminal.',
    description: "Recréation de SUTOM, la version web du jeu Motus, dans le terminal en Python. Le joueur a 6 essais pour trouver un mot dont il connaît la première lettre ; à chaque essai, des couleurs montrent les lettres bien placées et les lettres mal placées. On peut jouer à deux, l'un choisissant le mot de l'autre, ou laisser le programme tirer un mot dans un dictionnaire de près de 379 000 mots, avec trois niveaux de difficulté. Les scores sont sauvegardés et classés.",
    role: "En binôme, je me suis occupé de l'affichage (la grille et ses couleurs dans le terminal) et du fonctionnement du jeu. J'ai aussi géré les erreurs de saisie (mauvaise longueur, mauvaise première lettre, chiffres ou symboles, mot absent du dictionnaire) pour que le programme continue de marcher même quand le joueur se trompe.",
    appris: "Découper un programme en modules (menus, jeu, scores), utiliser des listes de listes pour la grille, lire et écrire des fichiers. Le plus dur a été les lettres en double : il a fallu analyser chaque essai en deux passes pour ne pas colorer une lettre de trop en jaune.",
    equipe: '2 personnes',
    duree: 'Quelques semaines, rendu en décembre 2025',
    stack: ['Python'],
    competences: ['realiser', 'collaborer'],
    code: false,
    demo: '',
    images: [
      { src: 'img/motus-illustration.webp', legende: 'le principe du jeu', illustration: true },
    ],
  },
  {
    slug: 'base-de-donnees',
    titre: 'Système de base de données',
    semestre: 'S1',
    annee: '2025',
    cadre: 'SAÉ S1.04',
    resume: 'Modélisation et requêtes SQL pour un grand volume de données.',
    description: "Conception et mise en place d'une base de données pour stocker et gérer un grand volume de données : modèle entité-association, création des tables, requêtes SQL.",
    role: "J'ai participé à toutes les étapes : le modèle entité-association, la création des tables en SQL avec leurs clés primaires et étrangères, l'insertion des données et les requêtes pour les interroger.",
    appris: "Réfléchir à la structure des données avant d'écrire la moindre requête : un bon modèle évite les doublons et simplifie tout le reste. J'ai aussi pris l'habitude des jointures pour croiser les informations de plusieurs tables.",
    equipe: '2 personnes',
    duree: "Quelques semaines, à l'automne 2025",
    stack: ['SQL'],
    competences: ['gerer'],
    code: false,
    demo: '',
    images: [
      { src: 'img/bdd-illustration.webp', legende: 'un schéma de base de données', illustration: true },
    ],
  },
];

/* ---------- Référentiel du BUT Informatique (pas besoin de toucher) ---------- */
const COMPETENCES = [
  { id: 'realiser',    nom: 'Réaliser',    long: "Réaliser un développement d'application" },
  { id: 'optimiser',   nom: 'Optimiser',   long: 'Optimiser des applications informatiques' },
  { id: 'administrer', nom: 'Administrer', long: 'Administrer des systèmes informatiques communicants complexes' },
  { id: 'gerer',       nom: 'Gérer',       long: "Gérer des données de l'information" },
  { id: 'conduire',    nom: 'Conduire',    long: 'Conduire un projet' },
  { id: 'collaborer',  nom: 'Collaborer',  long: "Collaborer au sein d'une équipe informatique" },
];
