import type { Messages } from "./en";

export const fr: Messages = {
  locale: "fr",
  back: "Retour",
  treats: (amount) => `${amount} friandises`,
  perSecond: (amount) => `+${amount} par seconde`,
  each: (amount) => `+${amount} / s`,
  pet: "Caresser Mimi",
  purr: "Ronron",
  zoomies: (seconds) => `Folie ! ${seconds} s`,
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
    raccoon: "Raton",
    human: "Humain",
    dog: "Chien",
    rabbit: "Lapin de lune",
  },
  followers: {
    mouse: { name: "Souris prévoyante", line: "Elle a étudié les autres options." },
    pigeon: { name: "Pigeon coursier", line: "En livre la plus grande partie." },
    raccoon: { name: "Raton laveur de nuit", line: "Merci de ne pas demander d'où ça vient." },
    human: { name: "L'Humain", line: "Pense que c'est sa maison." },
    dog: { name: "Chien passé à l'ennemi", line: "Préfère ne pas en parler." },
    rabbit: { name: "Lapin de lune", line: "A parcouru 384 000 kilomètres. Personne n'a dit merci." },
  },

  forms: {
    kitten: { name: "Petit chaton", line: "Elle n'a rien fait pour l'instant. Tout se passe bien." },
    loaf: { name: "Le Petit Pain", line: "Les pattes ont été rangées." },
    duvet: { name: "La Montagne de couvertures", line: "Il y a un chat là-dedans. Sans doute." },
    household: { name: "Le Paysage", line: "Elle figure désormais sur les cartes." },
    scruff: {
      name: "La Coureuse de nuit",
      line: "Il est trois heures du matin. On l'attend au bout du couloir.",
    },
    lynx: { name: "La Grimpeuse de rideaux", line: "Le rideau a été prévenu." },
    firemane: { name: "Le Tigre de salon", line: "N'a toujours pas le droit de sortir." },
    oracle: { name: "L'Observatrice du mur", line: "Il n'y a rien. Elle n'est pas d'accord." },
    comet: { name: "L'Ombre aux yeux ouverts", line: "Allumer la lumière n'a rien changé." },
    eclipse: { name: "Le Chat-lune", line: "La marée lui demande d'abord la permission." },
  },

  places: {
    alley: { name: "Arrière-cour", line: "Quartier calme. Bons cartons." },
    livingRoom: { name: "Le salon de quelqu'un", line: "Personne n'a protesté à temps." },
    rooftop: { name: "Le toit", line: "Tuiles chaudes. Les voisins sont en dessous." },
    hall: { name: "La salle des coussins", line: "Il y a 400 coussins. Elle s'assoit par terre." },
    moon: { name: "La Lune", line: "Vide. Enfin." },
    galaxy: { name: "La galaxie", line: "Ça ira pour le moment." },
  },

  evolution: {
    will: "Elle va évoluer",
    at: (amount) => `à ${amount} friandises`,
    ready: "Elle est prête",
    go: "Évoluer",
    finished: "Adulte",
    finishedLine: "Elle n'a pas d'autres projets.",
    chooseTitle: "Que va-t-elle devenir ?",
    chooseLine: "Toutes les voies sont bonnes. Elle n'en discutera pas.",
    choose: (path) => `Choisir ${path}`,
    paths: { cosy: "Douillette", wild: "Sauvage", mystic: "Mystique" },
    effects: {
      cosy: ({ away }) => `Tout le monde rapporte ${away} % de plus en ton absence.`,
      wild: ({ pets, usualZoomies, zoomies }) =>
        `Les caresses rapportent ${pets} fois plus, et la folie passe de ×${usualZoomies} à ×${zoomies}.`,
      mystic: ({ discount }) => `Les exigences coûtent ${discount} fois moins.`,
    },
  },

  demand: {
    title: "Elle exige :",
    again: (demand) => `Encore : ${demand.charAt(0).toLowerCase()}${demand.slice(1)}`,
    effect: (multiplier) => `×${multiplier} sur tout.`,
    fulfilled: (count) => `Déjà satisfaites : ${count}`,
    fulfil: "Satisfaire",
    list: [
      "Un carton un peu plus chaud",
      "Le même carton, en plus grand",
      "Le retour de l'ancien carton",
      "Une porte ouverte",
      "La même porte, fermée",
      "Le dîner à cinq heures",
      "Le dîner à quatre heures, à partir d'hier",
      "La nourriture de l'autre gamelle",
      "L'autre gamelle",
      "Quelqu'un pour la regarder manger",
      "Plus d'intimité pendant le repas",
      "Ta chaise",
      "Ton autre chaise",
      "Un coin de soleil",
      "Moins de météo",
      "Un dimanche plus long",
      "Un aspirateur plus silencieux",
      "Aucun aspirateur",
      "Une réunion",
      "Des excuses pour la réunion",
      "Un verre, près du bord",
      "Un autre verre",
      "Une lune plus moelleuse",
      "Un deuxième soleil, pour l'autre côté",
      "Rien. Elle a oublié.",
    ],
  },

  away: {
    title: "Pendant ton absence",
    line: (time) => `Absence : ${time}. Elle n'a rien remarqué.`,
    brought: (amount) => `On lui a apporté ${amount} friandises.`,
    collect: "Brave bête",
    time: ({ days, hours, minutes }) =>
      days > 0 ? `${days} j ${hours} h` : hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`,
  },

  trouble: {
    newer: {
      title: "Mise à jour nécessaire",
      line: "Cette partie vient d'une version plus récente. Rien n'est modifié ni enregistré avant la mise à jour.",
    },
    unreachable: {
      title: "Elle est assise sur ta partie",
      line: "Ta partie ne peut pas s'ouvrir pour le moment. Rien n'a été modifié. Ferme le jeu, libère un peu d'espace et rouvre-le.",
    },
    damaged: {
      title: "Elle a fait tomber ta partie de la table",
      line: "Ta partie est illisible, et les sauvegardes aussi. Une copie a été gardée. Tu recommences depuis le début.",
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
