import type { Messages } from "../en";

const ranks = (count: number) => (count <= 1 ? `${count} rang` : `${count} rangs`);

export const tricks: Messages["tricks"] = {
  title: "Tours",
  sides: "Que regarder",
  arrived: { name: "Elle pourrait apprendre", line: "Elle ne demandera pas. Regarde sous Mimi." },

  toSpend: (count) => `${ranks(count)} à dépenser`,
  nextCosts: (price) => `Le prochain tour en coûte ${price}.`,
  allLearned: "Elle connaît tous les tours. Depuis toujours.",
  whereRanksComeFrom: "Vivre dans ses formes rapporte des rangs.",

  thisLife: "Cette vie",
  nextLife: "Prochaine vie",
  nothing: "Rien",
  changesCountLater: "Les changements comptent dès la prochaine vie.",
  startsLater: "Cette vie reste comme ça. Le changement vient avec la prochaine.",
  clash:
    "Le rayon de soleil attend que tu arrêtes les caresses, le pétrissage en a besoin. Ensemble, ils n'en font que la moitié. Ça ne la dérange pas.",

  teach: (price) => `Lui apprendre pour ${ranks(price)}`,
  ranksMissing: (price, missing) => `Coûte ${ranks(price)}, il en manque ${missing}`,
  wear: "Porter dès la prochaine vie",
  takeOff: "S'en passer la prochaine vie",
  onlySoMany: (most) => `Elle en porte ${most} au maximum. Au-delà, on croirait un effort.`,
  learned: (count) => (count === 1 ? "1 tour" : `${count} tours`),
  wearsNow: (names) => `Elle porte ${names}`,
  willWear: (names) => `Dans la prochaine vie, elle porte\u00a0: ${names}.`,
  willWearNothing: "Dans la prochaine vie, elle ne porte aucun tour.",
  roomForMore: "Il reste de la place pour un tour qu'elle connaît.",

  each: {
    sunbeam: { name: "Rayon de soleil", line: "Il avance. Elle suit. C'est son sport." },
    kneading: { name: "Pétrissage", line: "Personne ne sait ce qu'elle prépare." },
    longLunch: { name: "Longue pause déjeuner", line: "Commencée avant midi." },
    impulseBuyer: { name: "Achat impulsif", line: "Elle ne regrette rien. Elle n'a pas encore regardé." },
    favourite: { name: "Le Chouchou", line: "Elle n'a pas de préféré. C'est celui-là." },
    oldHabits: { name: "Vieilles habitudes", line: "Avant, elle vivait autrement. Elle en parle." },
  },
  effects: {
    sunbeam: ({ seconds, basking }) =>
      `Quand tu la regardes sans la caresser depuis ${seconds}\u00a0s, tout le monde rapporte\u00a0×${basking}.`,
    kneading: ({ kneading }) => `Tant que tu la caresses, tout le monde rapporte\u00a0×${kneading}.`,
    longLunch: ({ lunchHours }) => `Ta première heure d'absence compte pour ${lunchHours} heures.`,
    impulseBuyer: ({ discount }) =>
      `Pendant le quart d'heure de folie, animaux et exigences coûtent ${discount} fois moins.`,
    favourite: ({ favourite, others }) => `Un animal de ton choix rapporte\u00a0×${favourite}, les autres ×${others}.`,
    oldHabits: ({ kept }) =>
      `Elle garde ${kept}\u00a0% de ce que donnait la voie de sa dernière vie. Ça ne compte que sur une autre voie.`,
  },

  sunbeam: { on: "Le soleil est sur elle en ce moment.", in: (seconds) => `Le soleil arrive dans ${seconds}\u00a0s.` },
  habits: {
    remembers: (path) => `Dans cette vie, elle se souvient de la voie\u00a0: ${path}.`,
    willRemember: (path) => `Dans la prochaine vie, elle se souviendrait de la voie\u00a0: ${path}.`,
    nothingToRemember: "Elle n'a pris aucune voie dans sa dernière vie. Rien à se rappeler.",
  },
  favourite: {
    title: "Qui est le chouchou\u00a0?",
    choose: "Choisir le chouchou",
    anytime: "Tu peux changer d'avis à tout moment. Ça compte tout de suite.",
    countsLater: "Ça compte dès qu'elle porte Le Chouchou. Tu peux changer d'avis à tout moment.",
    effect: (now, away) => `Revenus ×${now}, en ton absence ×${away}`,
  },
};
