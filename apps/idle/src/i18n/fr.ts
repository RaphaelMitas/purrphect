import type { Messages } from "./en";
import { lowerFirst } from "./lowerFirst";

const treats = (amount: string) => (amount === "0" || amount === "1" ? `${amount} friandise` : `${amount} friandises`);

export const fr: Messages = {
  locale: "fr",
  back: "Retour",
  treats,
  perSecond: (amount) => `+${amount} par seconde`,
  each: (amount) => `+${amount} / s`,
  pet: "Caresser Mimi",
  purr: "Ronron",
  zoomies: (seconds) => `Folie\u00a0! ${seconds}\u00a0s`,
  level: (level) => `Niv. ${level}`,

  tabs: { cat: "Mimi", demands: "Exigences" },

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
    finished: "Adulte",
    finishedLine: "Elle n'a pas d'autres projets.",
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
      mystic: ({ discount }) => `Les exigences coûtent ${discount} fois moins.`,
    },
  },

  demand: {
    title: "Elle exige\u00a0:",
    again: (demand) => `Encore\u00a0: ${demand}`,
    effect: (multiplier) => `×${multiplier} sur tout.`,
    fulfilled: (count) => `Déjà satisfaites\u00a0: ${count}`,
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
