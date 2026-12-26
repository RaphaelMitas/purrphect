import type { Messages } from "./en";
import { finds } from "./finds/de";
import { lowerFirst } from "./lowerFirst";
import { tricks } from "./tricks/de";

const treats = (amount: string) => (amount === "1" ? "1 Leckerli" : `${amount} Leckerlis`);

const WORDS: Record<number, string> = { 2: "zwei", 3: "drei", 4: "vier" };

export const de: Messages = {
  locale: "de",
  finds,
  tricks,
  back: "Zurück",
  treats,
  perSecond: (amount) => `+${amount} pro Sekunde`,
  each: (amount) => `+${amount}/s`,
  pet: "Mimi streicheln",
  purr: "Schnurr",
  zoomies: (seconds) => `Rennanfall! ${seconds}\u00a0s`,
  level: (level) => `Lv ${level}`,

  tabs: { team: "Team", mimi: "Mimi", finds: "Funde" },
  somethingNew: (tab) => `${tab}, etwas Neues`,

  helpers: {
    title: "Sie haben dazugelernt",
    line: (percent) =>
      `Solange das Spiel offen ist, kaufen deine Helfer ab jetzt selbst Level und erfüllen Forderungen, wenn etwas höchstens ${percent}\u00a0% deiner Leckerlis kostet.`,
    ownLine: "Du kannst weiterhin alles selbst kaufen. Niemand hält dich auf.",
    tag: "Auto",
    tagLine: "Dieses Zeichen haben alle, die allein einkaufen.",
    close: "Weiter",
  },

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

  roles: {
    mouse: ({ others, each, together }) =>
      others === 0
        ? `×${each} für jede andere Tierart`
        : `×${together} durch ${others} andere ${others === 1 ? "Art" : "Arten"}`,
    pigeon: () => "Halbiert ihre Forderungen",
    raccoon: ({ away }) => `×${away}, wenn du weg bist`,
    human: ({ pats }) => (pats === 1 ? "Streichelt sie jede Sekunde" : `Streichelt sie ${pats}-mal pro Sekunde`),
    dog: ({ neighbours }) => `×${neighbours} für Mensch und Mondhase`,
    rabbit: ({ longer }) => `Rennanfälle dauern ${longer}\u00a0s länger`,
  },
  pairs: {
    crumbs: { name: "Krümel", line: "Alle anderen Arten helfen jetzt auch der Taube, nicht nur der Maus." },
    backDoor: {
      name: "Die Hintertür",
      line: "Der Mensch lässt sie offen. Die Nachtschicht kommt jetzt auch bei Rennanfällen.",
    },
    chase: {
      name: "Die Jagd",
      line: "Hund und Mondhase bringen bei Rennanfällen das Doppelte. Gefangen wird niemand.",
    },
  },
  almostPaired: (level, partner) => `Level ${level}: Duo mit ${partner}`,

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
      mystic: ({ cheaper }) => `Forderungen kosten ${cheaper}\u00a0% weniger.`,
    },
  },

  album: {
    ranksTeach: (ranks) => `Ränge bringen ihr Tricks bei. ${ranks} übrig.`,
    ranksWillTeach: "Ränge bringen ihr Tricks bei, ab dem nächsten Leben.",
    ranksAreDone: "Die Ränge haben ihr alle Tricks beigebracht. Der Rest ist Zierde.",
    found: (found, all) => `Album: ${found} von ${all} Formen`,
    unknown: "???",
    hint: (path, stage) => `Weg: ${path}. ${["Einmal", "Zweimal", "Dreimal"][stage - 1]} entwickeln.`,
    rank: (rank, ranks) => `Rang ${rank} von ${ranks}`,
    livesLeft: (lives) => `Nächster Rang: noch ${lives} Leben in dieser Form`,
    cosmic: "Kosmisch. Sie hat nichts anderes erwartet.",
  },

  parcels: {
    closed: (count) => (count === 1 ? "Ein Päckchen" : `${count} Päckchen`),
    tear: "Reiß es auf",
    isNew: "Neu",
    complete: "Vollständig",
    rank: (rank) => `Rang ${rank}`,
    copies: (copies, needed) => `${copies} von ${needed}`,
    rarities: { common: "Gewöhnlich", rare: "Selten", epic: "Episch", legendary: "Legendär" },
    untilEpic: (parcels) =>
      parcels === 1
        ? "Epischer Fund oder besser im nächsten Päckchen"
        : `Epischer Fund oder besser in spätestens ${parcels} Päckchen`,
    untilLegendary: (parcels) =>
      parcels === 1 ? "Legendärer Fund im nächsten Päckchen" : `Legendärer Fund in spätestens ${parcels} Päckchen`,
    goOn: "Zum Weitermachen tippen",
    gain: (percent) => `Einkommen +${percent}\u00a0%`,
    onlyABox: "Diesmal nur ein Karton. Ihr liebstes Geschenk.",
    arrived: { name: "Ein Päckchen", line: "Offenbar für sie. Tipp es an, um es zu öffnen." },
    waiting: (parcels) => (parcels === 1 ? "1 Päckchen wartet" : `${parcels} Päckchen warten`),
    open: "Öffnen",
    openMany: (parcels) => `${parcels} auf einmal öffnen`,
    next: (time) => `Das nächste Päckchen kommt in ${time}.`,
    enough: "Sie hat vorerst genug Kartons.",
    howTheyWork: "Was ist in einem Päckchen?",
  },

  odds: {
    line: (hours, most) =>
      `Drei Funde. Alle ${hours} Stunden kommt ein Päckchen, ob das Spiel offen ist oder nicht, bis ${most} warten. Manche Orte und Formen bringen ein zusätzliches. Päckchen kann man nicht kaufen.`,
    chance: (percent) => `${percent}\u00a0%`,
    usual: "Erster und zweiter Fund",
    last: "Dritter Fund",
    epicPromise: (parcels) => `Ein epischer oder besserer Fund kommt nach höchstens ${parcels} Päckchen.`,
    legendaryPromise: (parcels) => `Ein legendärer Fund kommt nach höchstens ${parcels} Päckchen.`,
    first: "Im ersten Päckchen sind immer dieselben drei Funde, einer davon episch.",
    complete: "Sie hat alles, was es gibt. Päckchen kommen trotzdem. Sie behält die Kartons.",
    fair: "Neue epische und legendäre Funde kommen vor Wiederholungen. Was vollständig ist, kommt nicht mehr.",
    close: "Gut zu wissen",
  },

  collection: {
    sides: "Was du ansehen willst",
    forms: "Formen",
    finds: "Funde",
    home: "Zuhause",
    besideHer: "Steht jetzt neben ihr.",
    whoMakesRoom: "Wer macht Platz?",
    nobody: "Niemand",
    found: (found, all) => `Funde: ${found} von ${all}`,
    bonus: (percent) => `Alle Funde zusammen: Einkommen +${percent}\u00a0%`,
    unknown: "???",
    notFound: (rarity) => `Noch nicht gefunden, ${rarity}`,
    toNextRank: (copies, needed, rank) => `${copies} von ${needed} für Rang ${rank}`,
    partsLeft: (parts) => (parts === 1 ? "Es gibt noch einen Teil." : `Es gibt noch ${parts} Teile.`),
    putBesideHer: "Neben sie stellen",
    putAway: "Wegräumen",
    close: "Schließen",
  },

  home: {
    open: (open, all) => `Zimmer: ${open} von ${all}`,
    next: (parcels) =>
      parcels === 1 ? "Das nächste Paket öffnet ein Zimmer" : `Noch ${parcels} Pakete bis zum nächsten Zimmer`,
    inPlaces: (places) => `Sie ist an ${WORDS[places] ?? places} Orten. Niemand spricht es an.`,
    all: "Alle Zimmer sind offen. Sie nimmt trotzdem die Kartons.",
    closed: "Noch zu",
    parcelsLeft: (parcels) =>
      parcels === 1 ? "Geht mit dem nächsten Paket auf." : `Geht nach ${parcels} weiteren Paketen auf.`,
    whenHired: "Das zählt, sobald das Tier für sie arbeitet.",
    close: "Schließen",
    names: {
      pigeon: "Der Dachboden",
      mouse: "Der Keller",
      raccoon: "Die Küche",
      human: "Die gute Stube",
      dog: "Der Flur",
      rabbit: "Das Mondzimmer",
    },
    movesIn: {
      pigeon: "Die Taube ist eingezogen.",
      mouse: "Die Maus ist eingezogen.",
      raccoon: "Der Waschbär ist eingezogen. Nachts.",
      human: "Der Mensch darf jetzt hier sitzen.",
      dog: "Der Hund ist eingezogen. Er möchte nicht darüber sprechen.",
      rabbit: "Der Mondhase ist eingezogen.",
    },
    helps: {
      pigeon: ({ now }) => `Jede erfüllte Forderung bringt jetzt ${now} Minuten Einkommen.`,
      mouse: ({ before, now }) => `Jede andere Tierart hilft der Maus mit ×${now} statt ×${before}.`,
      raccoon: ({ before, now }) => `Die Nachtschicht bringt ×${now} statt ×${before}.`,
      human: ({ before, now }) => `${now}-mal Streicheln pro Sekunde statt ${before}-mal.`,
      dog: ({ before, now }) => `Mensch und Mondhase bringen ×${now} statt ×${before}.`,
      rabbit: ({ before, now }) => `Rennanfälle zählen ×${now} statt ×${before}.`,
    },
  },

  reset: {
    before: "Jetzt",
    after: "Danach",
    power: (amount) => `${amount} Schnurrkraft`,
    stars: (amount) => (amount === "1" ? "1 Stern" : `${amount} Sterne`),
    income: (factor) => `Einkommen ×${factor}`,
    thanks: (sources) => `Grund: ${sources}.`,
    settling: (time) => `Sie sitzt gerade erst. Noch ${time}`,
    sure: "Alles geht über die Kante. Was neben ihr steht, wird zurückgetragen.",
    yes: "Ja, schubsen",
    notYet: "Noch nicht",
    stays: "Bleibt",
    goes: "Kommt weg",
    album: (forms) => (forms === 1 ? "Album, 1 Form" : `Album, ${forms} Formen`),
    places: (places) => (places === 1 ? "1 Ort" : `${places} Orte`),
    rooms: (rooms) => (rooms === 1 ? "1 Zimmer ihres Zuhauses" : `${rooms} Zimmer ihres Zuhauses`),
    levels: (levels) => `${levels} Level`,
    allPower: "Die ganze Schnurrkraft",
    mostPower: "Fast alle Schnurrkraft, vorerst",
    demands: (demands) => (demands === "1" ? "1 Forderung" : `${demands} Forderungen`),
    waitingStars: (stars) => (stars === 1 ? "Der wartende Stern" : `${stars} wartende Sterne`),
    waitingEvolution: "Die wartende Entwicklung",
    finds: (finds) => (finds === 1 ? "1 Fund" : `${finds} Funde`),
    nothingLost: "Nichts ging verloren. Sie hat nachgesehen.",
  },

  nextLife: {
    title: "Nächstes Leben",
    line: "Alles vom Tisch, dann von vorn. Nur stärker.",
    go: "Runter vom Tisch",
    helpers: "Von da an kaufen deine Helfer auch von selbst ein.",
    needs: (earned, goal) => `${earned} von ${goal} Leckerlis verdient`,
    begun: { name: "Nächstes Leben", line: "Es stand im Weg." },
  },

  newUniverse: {
    title: "Neues Universum",
    line: "Das Universum fliegt mit. Der Anfang wird langsamer als heute, aber der Stern zählt für immer, und Schnurrkraft wächst nach.",
    bulk: "Ab dem ersten Stern kaufen deine Helfer so viele Level auf einmal, wie sie wollen.",
    go: "Weg mit dem Universum",
    needs: (earned, goal) => `Nächster Stern: ${earned} von ${goal} Leckerlis in diesem Leben`,
    begun: { name: "Neues Universum", line: "Im alten hat es gezogen." },
  },

  demand: {
    title: "Sie verlangt:",
    again: (demand) => `Schon wieder: ${demand}`,
    effect: (multiplier) => `×${multiplier} auf alles`,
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
    byRaccoons: (amount) => `Davon ${amount} aus der Nachtschicht der Waschbären. Ohne Quittung.`,
    alreadySpent: "Einen Teil haben deine Helfer schon ausgegeben. Für sich.",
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
