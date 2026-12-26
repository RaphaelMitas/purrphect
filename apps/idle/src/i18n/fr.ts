import type { Messages } from "./en";
import { finds } from "./finds/fr";
import { lowerFirst } from "./lowerFirst";
import { tricks } from "./tricks/fr";

const isSingular = (amount: string) => amount === "0" || amount === "1";

const treats = (amount: string) => (isSingular(amount) ? `${amount} friandise` : `${amount} friandises`);

const WORDS: Record<number, string> = { 2: "deux", 3: "trois", 4: "quatre" };

export const fr: Messages = {
  locale: "fr",
  finds,
  tricks,
  back: "Retour",
  treats,
  perSecond: (amount) => `+${amount} par seconde`,
  each: (amount) => `+${amount}/s`,
  pet: "Caresser Mimi",
  purr: "Ronron",
  zoomies: (seconds) => `Folie\u00a0! ${seconds}\u00a0s`,
  level: (level) => `Niv. ${level}`,

  tabs: { team: "Équipe", mimi: "Mimi", finds: "Trouvailles" },
  somethingNew: (tab) => `${tab}, du nouveau`,

  helpers: {
    title: "L'équipe a compris",
    line: (percent) =>
      `Tant que le jeu est ouvert, ton équipe achète désormais des niveaux et satisfait les exigences toute seule, si ça ne dépasse pas ${percent}\u00a0% de tes friandises.`,
    ownLine: "Tu peux toujours tout acheter toi-même. Personne ne t'en empêchera.",
    tag: "Auto",
    tagLine: "Ce signe marque ceux qui font leurs achats tout seuls.",
    close: "Continuer",
  },

  buy: {
    amount: "Quantité à acheter",
    milestone: "Palier",
    max: "Max",
    levels: (levels) => `×${levels}`,
    label: (name, levels, cost) => `${name}, en acheter ${levels} pour ${cost}`,
    toMilestone: (multiplier, level) => `×${multiplier} au niveau ${level}`,
  },

  followerShort: {
    mouse: "Souris",
    pigeon: "Pigeon",
    raccoon: "Raton laveur",
    human: "Humain",
    dog: "Chien",
    rabbit: "Lapin de lune",
  },
  followers: {
    mouse: { name: "Souris qui a un plan", line: "Elle a étudié les autres options." },
    pigeon: { name: "Pigeon coursier", line: "Livre presque tout." },
    raccoon: { name: "Raton laveur, équipe de nuit", line: "Merci de ne pas demander d'où ça vient." },
    human: { name: "L'Humain", line: "Se croit chez lui." },
    dog: { name: "Chien passé à l'ennemi", line: "Préfère ne pas en parler." },
    rabbit: { name: "Lapin de lune", line: "A parcouru 384\u00a0000\u00a0kilomètres. Personne n'a dit merci." },
  },

  roles: {
    mouse: ({ others, each, together }) =>
      others === 0
        ? `×${each} par autre espèce`
        : `×${together} grâce à ${others} ${others === 1 ? "autre espèce" : "autres espèces"}`,
    pigeon: () => "Ses exigences à moitié prix",
    raccoon: ({ away }) => `×${away} en ton absence`,
    human: ({ pats }) => (pats === 1 ? "La caresse chaque seconde" : `La caresse ${pats} fois par seconde`),
    dog: ({ neighbours }) => `×${neighbours} pour l'humain et le lapin`,
    rabbit: ({ longer }) => `La folie dure ${longer}\u00a0s de plus`,
  },
  pairs: {
    crumbs: { name: "Les Miettes", line: "Les autres espèces aident aussi le pigeon, plus seulement la souris." },
    backDoor: {
      name: "La Porte de derrière",
      line: "L'humain la laisse ouverte. L'équipe de nuit vient aussi pendant la folie.",
    },
    chase: {
      name: "La Poursuite",
      line: "Chien et lapin rapportent le double pendant la folie. Personne n'attrape personne.",
    },
  },
  almostPaired: (level, partner) => `Niv. ${level}\u00a0: duo avec ${partner}`,

  forms: {
    kitten: { name: "Petit chaton", line: "Elle n'a rien fait pour l'instant. Tout se passe bien." },
    loaf: { name: "Le Petit Pain", line: "Les pattes ont été rangées." },
    duvet: { name: "La Montagne de couvertures", line: "Il y a un chat là-dedans. Sans doute." },
    household: { name: "Le Paysage", line: "Elle figure désormais sur les cartes." },
    scruff: {
      name: "La Sprinteuse nocturne",
      line: "Il est trois heures du matin. On l'attend à l'autre bout du couloir.",
    },
    lynx: { name: "La Grimpeuse de rideaux", line: "Le rideau a été prévenu." },
    firemane: { name: "Le Tigre de salon", line: "N'a toujours pas le droit de sortir." },
    oracle: { name: "L'Observatrice du mur", line: "Il n'y a rien. Elle n'est pas de cet avis." },
    comet: { name: "L'Ombre avec des yeux", line: "Allumer la lumière n'a rien changé." },
    eclipse: { name: "Le Chat-lune", line: "La marée lui demande désormais la permission." },
  },

  places: {
    alley: { name: "Arrière-cour", line: "Quartier calme. Bons cartons." },
    livingRoom: { name: "Le Salon de quelqu'un", line: "Personne n'a protesté à temps." },
    rooftop: { name: "Le Toit", line: "Tuiles chaudes. Les voisins sont en dessous de tout." },
    hall: { name: "La Salle des coussins", line: "Il y a 400 coussins. Elle est assise par terre." },
    moon: { name: "La Lune", line: "Vide. Enfin." },
    galaxy: { name: "La Galaxie", line: "Ça ira, en attendant mieux." },
  },

  evolution: {
    will: "Elle va évoluer",
    at: (amount) => `à ${treats(amount)}`,
    ready: "Elle est prête",
    go: "Évoluer",
    busy: "Elle est occupée",
    busyLine: "Inutile de la presser.",
    chooseTitle: "Que va-t-elle devenir\u00a0?",
    chooseLine: "Toutes les voies sont bonnes. Elle n'en discutera pas.",
    choose: (path) => `Choisir la voie ${path.toLowerCase()}`,
    chooseFirst: "Choisis une voie. Elle attendra.",
    become: (form) => `Devenir ${lowerFirst(form)}`,
    later: "Plus tard",
    paths: { cosy: "Casanière", wild: "Sauvage", mystic: "Mystique" },
    effects: {
      cosy: ({ away }) => `Tout le monde rapporte ${away}\u00a0% de plus en ton absence.`,
      wild: ({ pets, usualZoomies, zoomies }) =>
        `Les caresses rapportent ${pets} fois plus, et le quart d'heure de folie passe de ×${usualZoomies} à ×${zoomies}.`,
      mystic: ({ cheaper }) => `Les exigences coûtent ${cheaper}\u00a0% de moins.`,
    },
  },

  album: {
    ranksTeach: (ranks) => `Les rangs lui apprennent des tours. ${ranks} à dépenser.`,
    ranksWillTeach: "Les rangs lui apprendront des tours, dès la prochaine vie.",
    ranksAreDone: "Les rangs lui ont appris tous les tours. Le reste, c'est pour faire joli.",
    found: (found, all) => `Album\u00a0: ${found} formes sur ${all}`,
    unknown: "???",
    hint: (path, stage) =>
      `Voie ${path.toLowerCase()}, ${["une évolution", "deux évolutions", "trois évolutions"][stage - 1]}.`,
    rank: (rank, ranks) => `Rang ${rank} sur ${ranks}`,
    livesLeft: (lives) => `Prochain rang\u00a0: encore ${lives} ${lives === 1 ? "vie" : "vies"} sous cette forme`,
    cosmic: "Cosmique. Elle n'en attendait pas moins.",
  },

  parcels: {
    closed: (count) => (count === 1 ? "Un colis" : `${count} colis`),
    tear: "Déchire-le",
    isNew: "Nouveau",
    complete: "Complet",
    rank: (rank) => `Rang ${rank}`,
    copies: (copies, needed) => `${copies} sur ${needed}`,
    rarities: { common: "Commun", rare: "Rare", epic: "Épique", legendary: "Légendaire" },
    untilEpic: (parcels) =>
      parcels === 1
        ? "Trouvaille épique ou mieux dans le prochain colis"
        : `Trouvaille épique ou mieux d'ici ${parcels} colis`,
    untilLegendary: (parcels) =>
      parcels === 1 ? "Trouvaille légendaire dans le prochain colis" : `Trouvaille légendaire d'ici ${parcels} colis`,
    goOn: "Touche l'écran pour continuer",
    gain: (percent) => `Revenus +${percent}\u00a0%`,
    onlyABox: "Cette fois, juste un carton. Son cadeau préféré.",
    arrived: { name: "Un colis", line: "Pour elle, apparemment. Touche-le pour l'ouvrir." },
    waiting: (parcels) => (parcels === 1 ? "1 colis attend" : `${parcels} colis attendent`),
    open: "Ouvrir",
    openMany: (parcels) => `En ouvrir ${parcels} d'un coup`,
    next: (time) => `Le prochain colis arrive dans ${time}.`,
    enough: "Elle a assez de cartons pour l'instant.",
    howTheyWork: "Qu'y a-t-il dans un colis\u00a0?",
  },

  odds: {
    line: (hours, most) =>
      `Trois trouvailles. Un colis arrive toutes les ${hours} heures, jeu ouvert ou non, jusqu'à ce que ${most} attendent. Certains lieux et certaines formes en apportent un de plus. Les colis ne se vendent pas.`,
    chance: (percent) => `${percent}\u00a0%`,
    usual: "Première et deuxième trouvaille",
    last: "Troisième trouvaille",
    epicPromise: (parcels) => `Une trouvaille épique ou mieux arrive après ${parcels} colis au plus.`,
    legendaryPromise: (parcels) => `Une trouvaille légendaire arrive après ${parcels} colis au plus.`,
    first: "Le premier colis contient toujours les trois mêmes trouvailles, dont une épique.",
    complete: "Elle a tout ce qui existe. Les colis arrivent quand même. Elle garde les cartons.",
    fair: "Les nouvelles trouvailles épiques et légendaires passent avant les doubles. Ce qui est complet ne revient plus.",
    close: "Bon à savoir",
  },

  collection: {
    sides: "Que regarder",
    forms: "Formes",
    finds: "Trouvailles",
    home: "Chez elle",
    besideHer: "C'est à côté d'elle, maintenant.",
    whoMakesRoom: "Qui laisse sa place\u00a0?",
    nobody: "Personne",
    found: (found, all) => `Trouvailles\u00a0: ${found} sur ${all}`,
    bonus: (percent) => `Toutes les trouvailles\u00a0: revenus +${percent}\u00a0%`,
    unknown: "???",
    notFound: (rarity) => `Pas encore trouvé, ${rarity}`,
    toNextRank: (copies, needed, rank) => `${copies} sur ${needed} pour le rang ${rank}`,
    partsLeft: (parts) => (parts === 1 ? "Il reste une partie." : `Il reste ${parts} parties.`),
    putBesideHer: "Mettre à côté d'elle",
    putAway: "Ranger",
    close: "Fermer",
  },

  home: {
    open: (open, all) => `Pièces\u00a0: ${open} sur ${all}`,
    next: (parcels) =>
      parcels === 1 ? "Le prochain colis ouvre une pièce" : `Encore ${parcels} colis avant la prochaine pièce`,
    inPlaces: (places) => `Elle est à ${WORDS[places] ?? places} endroits. Personne n'en parle.`,
    all: "Toutes les pièces sont ouvertes. Elle garde quand même les cartons.",
    closed: "Pas encore ouvert",
    parcelsLeft: (parcels) =>
      parcels === 1 ? "S'ouvre avec le prochain colis." : `S'ouvre après encore ${parcels} colis.`,
    whenHired: "Ça compte dès que l'animal travaille pour elle.",
    close: "Fermer",
    names: {
      pigeon: "Le Grenier",
      mouse: "La Cave",
      raccoon: "La Cuisine",
      human: "Le Beau Salon",
      dog: "L'Entrée",
      rabbit: "La Chambre de lune",
    },
    movesIn: {
      pigeon: "Le pigeon a emménagé.",
      mouse: "La souris a emménagé.",
      raccoon: "Le raton laveur a emménagé. De nuit.",
      human: "L'humain a le droit de s'asseoir ici.",
      dog: "Le chien a emménagé. Il préfère ne pas en parler.",
      rabbit: "Le lapin de lune a emménagé.",
    },
    helps: {
      pigeon: ({ now }) => `Chaque exigence satisfaite rapporte ${now} minutes de revenus.`,
      mouse: ({ before, now }) => `Chaque autre espèce aide la souris ×${now} au lieu de ×${before}.`,
      raccoon: ({ before, now }) => `L'équipe de nuit rapporte ×${now} au lieu de ×${before}.`,
      human: ({ before, now }) => `${now} caresses par seconde au lieu de ${before}.`,
      dog: ({ before, now }) => `L'humain et le lapin rapportent ×${now} au lieu de ×${before}.`,
      rabbit: ({ before, now }) => `La folie compte ×${now} au lieu de ×${before}.`,
    },
  },

  reset: {
    before: "Maintenant",
    after: "Après",
    power: (amount) => `${amount} de force ronron`,
    stars: (amount) => (isSingular(amount) ? `${amount} étoile` : `${amount} étoiles`),
    income: (factor) => `Revenus ×${factor}`,
    thanks: (sources) => `Grâce à ${sources}.`,
    settling: (time) => `Elle vient de s'asseoir. Encore ${time}`,
    sure: "Tout passe par-dessus bord. Ce qui est à côté d'elle est rapporté.",
    yes: "Oui, pousser",
    notYet: "Pas encore",
    stays: "Reste",
    goes: "S'en va",
    album: (forms) => (forms === 1 ? "Album, 1 forme" : `Album, ${forms} formes`),
    places: (places) => (places === 1 ? "1 lieu" : `${places} lieux`),
    rooms: (rooms) => (rooms === 1 ? "1 pièce de sa maison" : `${rooms} pièces de sa maison`),
    levels: (levels) => (isSingular(levels) ? `${levels} niveau` : `${levels} niveaux`),
    allPower: "Toute la force ronron",
    mostPower: "Presque toute la force ronron, pour l'instant",
    demands: (demands) => (isSingular(demands) ? `${demands} exigence` : `${demands} exigences`),
    waitingStars: (stars) => (stars === 1 ? "L'étoile en attente" : `${stars} étoiles en attente`),
    waitingEvolution: "L'évolution en attente",
    finds: (finds) => (finds === 1 ? "1 trouvaille" : `${finds} trouvailles`),
    nothingLost: "Rien n'a été perdu. Elle a vérifié.",
  },

  nextLife: {
    title: "Nouvelle vie",
    line: "Tout tombe de la table, et elle repart plus forte.",
    go: "Tout faire tomber",
    helpers: "Dès lors, ton équipe achète aussi toute seule.",
    needs: (earned, goal) => `${earned} friandises gagnées sur ${goal}`,
    begun: { name: "Nouvelle vie", line: "C'était dans le passage." },
  },

  newUniverse: {
    title: "Nouvel univers",
    line: "L'univers tombe aussi. Le début sera plus lent, mais une étoile augmente tes revenus pour toujours et la force ronron revient.",
    bulk: "Dès la première étoile, ton équipe achète autant de niveaux d'un coup qu'elle veut.",
    go: "Faire tomber l'univers",
    needs: (earned, goal) => `Prochaine étoile\u00a0: ${earned} friandises sur ${goal} dans cette vie`,
    begun: { name: "Nouvel univers", line: "L'ancien était plein de courants d'air." },
  },

  demand: {
    title: "Elle exige\u00a0:",
    again: (demand) => `Encore\u00a0: ${demand}`,
    effect: (multiplier) => `×${multiplier} sur tout`,
    fulfil: "Céder",
    list: [
      "Un carton un peu plus chaud",
      "Le même carton, en plus grand",
      "Le retour de l'ancien carton",
      "Une porte ouverte",
      "La même porte, fermée",
      "Le dîner à cinq heures",
      "Le dîner à quatre heures, à compter d'hier",
      "Les croquettes de l'autre gamelle",
      "L'autre gamelle",
      "Quelqu'un pour la regarder manger",
      "Plus d'intimité pendant le repas",
      "Ta chaise",
      "Ton autre chaise",
      "Un coin au soleil",
      "Moins de météo",
      "Un dimanche plus long",
      "Un aspirateur plus silencieux",
      "Pas d'aspirateur du tout",
      "Une réunion",
      "Des excuses pour la réunion",
      "Un verre, tout près du bord",
      "Un autre verre",
      "Une lune plus moelleuse",
      "Un deuxième soleil, pour l'autre flanc",
      "Rien. Elle a oublié.",
    ],
  },

  away: {
    title: "Pendant ton absence",
    line: (time) => `${time} sans toi. Elle n'a rien remarqué.`,
    brought: (amount) => `On lui a apporté ${treats(amount)}.`,
    byRaccoons: (amount) => `Dont ${amount} grâce à l'équipe de nuit des ratons laveurs. Sans facture.`,
    alreadySpent: "Ton équipe en a déjà dépensé une partie. Pour elle-même.",
    collect: "C'est bien, Mimi",
    units: {
      days: (count) => `${count}\u00a0j`,
      hours: (count) => `${count}\u00a0h`,
      minutes: (count) => `${count}\u00a0min`,
    },
  },

  trouble: {
    newer: {
      title: "Mise à jour nécessaire",
      line: "Cette partie vient d'une version plus récente. Rien ne sera modifié ni enregistré d'ici la mise à jour.",
    },
    unreachable: {
      title: "Elle est assise sur ta sauvegarde",
      line: "Ta partie ne peut pas s'ouvrir pour le moment. Rien n'a été modifié. Ferme le jeu, libère un peu d'espace et rouvre-le.",
    },
    damaged: {
      title: "Elle a fait tomber ta sauvegarde de la table",
      line: "Ta partie est illisible, les copies de secours aussi. Le fichier a été conservé. Tu repars de zéro.",
    },
    startAgain: "Recommencer",
  },

  settings: {
    title: "Réglages",
    sound: "Son",
    haptics: "Vibrations",
    language: "Langue",
    system: "Système",
    on: "Oui",
    off: "Non",
  },
};
