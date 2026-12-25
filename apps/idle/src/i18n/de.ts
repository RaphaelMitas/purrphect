import type { Messages } from "./en";
import { lowerFirst } from "./lowerFirst";

const treats = (amount: string) => (amount === "1" ? "1 Leckerli" : `${amount} Leckerlis`);

export const de: Messages = {
  locale: "de",
  back: "Zurück",
  treats,
  perSecond: (amount) => `+${amount} pro Sekunde`,
  each: (amount) => `+${amount} / s`,
  pet: "Mimi streicheln",
  purr: "Schnurr",
  zoomies: (seconds) => `Rennanfall! ${seconds}\u00a0s`,
  level: (level) => `Lv ${level}`,

  tabs: { cat: "Katze", demands: "Forderungen" },

  buy: {
    amount: "Kaufmenge",
    milestone: "Ziel",
    max: "Max",
    levels: (levels) => `×${levels}`,
    label: (name, levels, cost) => `${name}, ${levels} kaufen für ${cost}`,
    toMilestone: (multiplier, level) => `×${multiplier} bei Level ${level}`,
  },

  followerShort: {
    mouse: "Maus",
    pigeon: "Taube",
    raccoon: "Waschbär",
    human: "Mensch",
    dog: "Hund",
    rabbit: "Mondhase",
  },
  followers: {
    mouse: { name: "Maus mit Plan", line: "Sie hat die Alternativen geprüft." },
    pigeon: { name: "Kuriertaube", line: "Das meiste kommt an." },
    raccoon: { name: "Waschbär von der Nachtschicht", line: "Bitte nicht fragen, woher das kommt." },
    human: { name: "Der Mensch", line: "Hält das für sein Haus." },
    dog: { name: "Hund, übergelaufen", line: "Möchte nicht darüber sprechen." },
    rabbit: { name: "Mondhase", line: "Ist 384.000 Kilometer gereist. Niemand hat sich bedankt." },
  },

  forms: {
    kitten: { name: "Kleines Kätzchen", line: "Sie hat bisher nichts getan. Es läuft gut." },
    loaf: { name: "Der Brotlaib", line: "Die Beine sind verstaut." },
    duvet: { name: "Der Deckenberg", line: "Da ist eine Katze drin. Wahrscheinlich." },
    household: { name: "Die Landschaft", line: "Sie ist jetzt auf Karten verzeichnet." },
    scruff: {
      name: "Die Nachtläuferin",
      line: "Es ist drei Uhr nachts. Am anderen Ende des Flurs wird sie erwartet.",
    },
    lynx: { name: "Die Gardinenkletterin", line: "Die Gardine wurde informiert." },
    firemane: { name: "Der Stubentiger", line: "Darf immer noch nicht raus." },
    oracle: { name: "Die Wandbeobachterin", line: "Da ist nichts. Sie sieht das anders." },
    comet: { name: "Schatten mit Augen", line: "Licht anmachen hat nicht geholfen." },
    eclipse: { name: "Die Mondkatze", line: "Ebbe und Flut fragen sie jetzt vorher." },
  },

  places: {
    alley: { name: "Hinterhof", line: "Ruhige Lage. Gute Kartons." },
    livingRoom: { name: "Fremdes Wohnzimmer", line: "Niemand hat rechtzeitig widersprochen." },
    rooftop: { name: "Das Dach", line: "Warme Ziegel. Die Nachbarn sind unter ihrem Niveau." },
    hall: { name: "Halle der Kissen", line: "Es gibt 400 Kissen. Sie sitzt auf dem Boden." },
    moon: { name: "Der Mond", line: "Leer. Endlich." },
    galaxy: { name: "Die Galaxie", line: "Fürs Erste reicht das." },
  },

  evolution: {
    will: "Sie entwickelt sich",
    at: (amount) => `bei ${treats(amount)}`,
    ready: "Sie ist bereit",
    go: "Entwickeln",
    busy: "Sie ist beschäftigt",
    busyLine: "Bitte nicht drängeln.",
    finished: "Ausgewachsen",
    finishedLine: "Sie hat keine weiteren Pläne.",
    chooseTitle: "Was wird aus ihr?",
    chooseLine: "Jeder Weg ist richtig. Darüber diskutiert sie nicht.",
    choose: (path) => `Weg wählen: ${path}`,
    chooseFirst: "Such dir einen aus. Sie wartet.",
    become: (form) => `Sie wird ${lowerFirst(form)}`,
    later: "Später",
    paths: { cosy: "Gemütlich", wild: "Wild", mystic: "Mystisch" },
    effects: {
      cosy: ({ away }) => `Wenn du weg bist, bringen alle ${away}\u00a0% mehr.`,
      wild: ({ pets, usualZoomies, zoomies }) =>
        `Streicheln bringt ${pets}-mal so viel, Rennanfälle ×${zoomies} statt ×${usualZoomies}.`,
      mystic: ({ discount }) => `Forderungen kosten nur 1/${discount}.`,
    },
  },

  demand: {
    title: "Sie verlangt:",
    again: (demand) => `Schon wieder: ${demand}`,
    effect: (multiplier) => `×${multiplier} auf alles.`,
    fulfilled: (count) => `Bisher erfüllt: ${count}`,
    fulfil: "Nachgeben",
    list: [
      "Einen etwas wärmeren Karton",
      "Denselben Karton, aber größer",
      "Den alten Karton zurück",
      "Eine offene Tür",
      "Dieselbe Tür, geschlossen",
      "Das Abendessen um fünf",
      "Das Abendessen um vier, rückwirkend ab gestern",
      "Das Futter aus dem anderen Napf",
      "Den anderen Napf",
      "Jemanden, der ihr beim Essen zusieht",
      "Mehr Privatsphäre beim Essen",
      "Deinen Stuhl",
      "Deinen anderen Stuhl",
      "Ein Stück Sonne",
      "Weniger Wetter",
      "Einen längeren Sonntag",
      "Einen leiseren Staubsauger",
      "Gar keinen Staubsauger",
      "Eine Besprechung",
      "Eine Entschuldigung für die Besprechung",
      "Ein Glas, nah an der Kante",
      "Noch ein Glas",
      "Einen weicheren Mond",
      "Eine zweite Sonne, für ihre andere Seite",
      "Nichts. Sie hat es vergessen.",
    ],
  },

  away: {
    title: "Während du weg warst",
    line: (time) => `Du warst ${time} weg. Sie hat es nicht bemerkt.`,
    brought: (amount) => `Alle zusammen haben ${treats(amount)} gebracht.`,
    collect: "Brave Katze",
    units: {
      days: (count) => (count === 1 ? "1\u00a0Tag" : `${count}\u00a0Tage`),
      hours: (count) => `${count}\u00a0Std.`,
      minutes: (count) => `${count}\u00a0Min.`,
    },
  },

  trouble: {
    newer: {
      title: "Update nötig",
      line: "Dieser Spielstand stammt aus einer neueren Version. Bis zum Update wird nichts geändert oder gespeichert.",
    },
    unreachable: {
      title: "Sie sitzt auf deinem Spielstand",
      line: "Dein Spielstand lässt sich gerade nicht öffnen. Es wurde nichts geändert. Schließ das Spiel, schaff etwas Speicherplatz und öffne es wieder.",
    },
    damaged: {
      title: "Sie hat deinen Spielstand vom Tisch geschubst",
      line: "Dein Spielstand ließ sich nicht lesen, die Sicherungskopien auch nicht. Die alte Datei bleibt erhalten. Du fängst neu an.",
    },
    startAgain: "Neu anfangen",
  },

  settings: {
    title: "Einstellungen",
    sound: "Ton",
    haptics: "Vibration",
    language: "Sprache",
    system: "System",
    on: "An",
    off: "Aus",
  },
};
