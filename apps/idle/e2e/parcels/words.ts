import type { OpenedFind } from "@/parcels/parcel";

const ENGLISH: Record<string, { name: string; line: string }> = {
  "mouse/button": { name: "Button", line: "It belongs to something. It will not say what." },
  "mouse/crumb": { name: "Crumb", line: "Carried by two. Eaten by none." },
  "human/sock": { name: "Sock", line: "The other one is not discussed." },
  "human/goodChair": { name: "The Good Chair", line: "It was his. For a while." },
  "raccoon/bottleCap": { name: "Bottle Cap", line: "He has a system." },
  "raccoon/gardenGnome": { name: "Garden Gnome", line: "He was on duty. He came along." },
  "raccoon/toaster": { name: "Toaster", line: "Still warm. No questions." },
  "raccoon/shoppingTrolley": { name: "Shopping Trolley", line: "One wheel has its own plans." },
  "raccoon/safe": { name: "A Safe (Closed)", line: "Nobody knows what is inside. Everybody has a theory." },
  "dog/tennisBall": { name: "Tennis Ball", line: "He brought it back. Again." },
  "dog/bone": { name: "Bone", line: "Buried twice. Regretted twice." },
  "pigeon/someonesLetter": { name: "Someone's Letter", line: "Delivered. Not to them." },
};

const GERMAN: typeof ENGLISH = {
  ...ENGLISH,
  "human/goodChair": { name: "Der gute Sessel", line: "Er gehörte ihm. Eine Zeit lang." },
  "raccoon/shoppingTrolley": { name: "Einkaufswagen", line: "Ein Rad hat eigene Pläne." },
  "raccoon/safe": { name: "Ein Tresor (geschlossen)", line: "Niemand weiß, was drin ist. Alle haben eine Theorie." },
  "mouse/button": { name: "Knopf", line: "Er gehört zu etwas. Zu was, sagt er nicht." },
  "raccoon/bottleCap": { name: "Kronkorken", line: "Er hat ein System." },
  "raccoon/gardenGnome": { name: "Gartenzwerg", line: "Er war im Dienst. Er kam mit." },
  "dog/tennisBall": { name: "Tennisball", line: "Er hat ihn zurückgebracht. Wieder." },
};

const FRENCH: typeof ENGLISH = {
  ...ENGLISH,
  "human/goodChair": { name: "Le bon fauteuil", line: "Il était à lui. Un temps." },
  "raccoon/shoppingTrolley": { name: "Chariot de supermarché", line: "Une roue a ses propres projets." },
  "raccoon/safe": {
    name: "Un coffre-fort (fermé)",
    line: "Personne ne sait ce qu'il contient. Tout le monde a une théorie.",
  },
  "mouse/button": { name: "Bouton", line: "Il va avec quelque chose. Il ne dira pas quoi." },
  "raccoon/bottleCap": { name: "Capsule de bouteille", line: "Il a une méthode." },
  "raccoon/gardenGnome": { name: "Nain de jardin", line: "Il était de service. Il a suivi." },
  "dog/tennisBall": { name: "Balle de tennis", line: "Il l'a rapportée. Encore." },
};

export const wordsIn =
  (locale: string) =>
  ({ id }: OpenedFind) => {
    const words = locale.startsWith("de") ? GERMAN : locale.startsWith("fr") ? FRENCH : ENGLISH;
    return words[id] ?? { name: id, line: "" };
  };
