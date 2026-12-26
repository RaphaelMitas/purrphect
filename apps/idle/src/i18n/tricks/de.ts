import type { Messages } from "../en";

const ranks = (count: number) => (count === 1 ? "1 Rang" : `${count} Ränge`);

export const tricks: Messages["tricks"] = {
  title: "Tricks",
  sides: "Was du ansehen willst",
  arrived: { name: "Sie könnte etwas lernen", line: "Von selbst sagt sie nichts. Schau unter Mimi." },

  toSpend: (count) => `${ranks(count)} übrig`,
  nextCosts: (price) => `Der nächste Trick kostet ${price}.`,
  allLearned: "Sie kann alle Tricks. Konnte sie schon immer.",
  whereRanksComeFrom: "Ränge gibt es für Leben in ihren Formen.",

  thisLife: "Dieses Leben",
  nextLife: "Nächstes Leben",
  nothing: "Nichts",
  changesCountLater: "Änderungen zählen ab dem nächsten Leben.",
  startsLater: "Dieses Leben bleibt so. Die Änderung kommt mit dem nächsten.",
  clash:
    "Der Sonnenfleck wartet, bis du aufhörst zu streicheln, der Milchtritt braucht dich dabei. Zusammen bringen sie nur die Hälfte. Ihr ist das egal.",

  teach: (price) => `Für ${ranks(price)} beibringen`,
  ranksMissing: (price, missing) => `Kostet ${ranks(price)}, ${missing} ${missing === 1 ? "fehlt" : "fehlen"}`,
  wear: "Ab dem nächsten Leben tragen",
  takeOff: "Nächstes Leben weglassen",
  onlySoMany: (most) => `Sie trägt höchstens ${most}. Mehr sähe nach Mühe aus.`,
  learned: (count) => (count === 1 ? "1 Trick" : `${count} Tricks`),
  wearsNow: (names) => `Sie trägt ${names}`,
  willWear: (names) => `Im nächsten Leben trägt sie: ${names}.`,
  willWearNothing: "Im nächsten Leben trägt sie keinen Trick.",
  roomForMore: "Für einen, den sie kann, ist noch Platz.",

  each: {
    sunbeam: { name: "Sonnenfleck", line: "Er wandert. Sie wandert mit. Das ist ihr Sport." },
    kneading: { name: "Milchtritt", line: "Niemand weiß, was das werden soll." },
    longLunch: { name: "Lange Mittagspause", line: "Sie hat vor zwölf angefangen." },
    impulseBuyer: { name: "Spontankauf", line: "Sie bereut nichts. Sie hat noch nicht nachgesehen." },
    favourite: { name: "Der Liebling", line: "Sie hat keine Lieblinge. Den hier." },
    oldHabits: { name: "Alte Gewohnheiten", line: "Früher hat sie anders gelebt. Sie erwähnt es gern." },
  },
  effects: {
    sunbeam: ({ seconds, basking }) =>
      `Solange du zusiehst und sie ${seconds}\u00a0s nicht gestreichelt hast, bringen alle ×${basking}.`,
    kneading: ({ kneading }) => `Solange du sie streichelst, bringen alle ×${kneading}.`,
    longLunch: ({ lunchHours }) => `Die erste Stunde, die du weg bist, zählt wie ${lunchHours} Stunden.`,
    impulseBuyer: ({ discount }) => `Bei Rennanfällen kosten Tiere und Forderungen nur\u00a01/${discount}.`,
    favourite: ({ favourite, others }) => `Ein Tier deiner Wahl bringt\u00a0×${favourite}, die anderen ×${others}.`,
    oldHabits: ({ kept }) =>
      `Sie behält ${kept}\u00a0% von dem, was der Weg ihres letzten Lebens gab. Das zählt nur auf einem anderen Weg.`,
  },

  sunbeam: { on: "Gerade scheint ihr die Sonne aufs Fell.", in: (seconds) => `Die Sonne kommt in ${seconds}\u00a0s.` },
  habits: {
    remembers: (path) => `In diesem Leben erinnert sie sich an: ${path}.`,
    willRemember: (path) => `Im nächsten Leben würde sie sich erinnern an: ${path}.`,
    nothingToRemember: "Im letzten Leben ging sie keinen Weg. Da ist nichts zu erinnern.",
  },
  favourite: {
    title: "Wer ist der Liebling?",
    choose: "Liebling wählen",
    anytime: "Du kannst es dir jederzeit anders überlegen. Es zählt sofort.",
    countsLater: "Das zählt, sobald sie den Liebling trägt. Du kannst es dir jederzeit anders überlegen.",
    effect: (now, away) => `Einkommen ×${now}, wenn du weg bist ×${away}`,
  },
};
