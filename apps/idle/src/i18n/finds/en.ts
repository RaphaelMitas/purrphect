import type { FindId } from "@/game/config";

export type FindWords = Record<FindId, readonly [name: string, line: string, ...linesOfHigherRanks: string[]]>;

export const finds: FindWords = {
  "mouse/button": ["Button", "It belongs to something. It will not say what."],
  "mouse/crumb": ["Crumb", "Served on a cushion. Please do not touch."],
  "mouse/thimble": ["Thimble", "A bucket, if you plan ahead."],
  "mouse/cork": ["Cork", "The bottle was not consulted."],
  "mouse/tinyUmbrella": ["Tiny Umbrella", "Came out of a drink. It has responsibilities now."],
  "mouse/keyToNothing": ["Key to Nothing", "Fits perfectly."],
  "mouse/dollsArmchair": ["Doll's Armchair", "The doll has been informed."],
  "mouse/entireCheese": [
    "The Entire Cheese",
    "Nobody believed the mouse.",
    "A piece is missing. The mouse is helping to look for it.",
    "It has a door now, and a chimney. The rent is paid in cheese.",
    "No cheese left. Just a very calm mouse.",
  ],

  "pigeon/crust": ["Crust", "There used to be more of it. The pigeon has no comment."],
  "pigeon/busTicket": ["Bus Ticket", "Valid until yesterday. The pigeon flew anyway."],
  "pigeon/paperClip": ["Paper Clip", "Held something important together. Once."],
  "pigeon/feather": ["Feather (Not Its Own)", "There was a discussion."],
  "pigeon/someonesLetter": ["Someone's Letter", "Delivered. Not to them."],
  "pigeon/weatherVane": ["Weather Vane", "Points to where the pigeon sat."],
  "pigeon/streetSign": ["Street Sign", "The street is somewhere else now."],
  "pigeon/stationClock": [
    "The Station Clock",
    "The trains are guessing now.",
    "It is running late. The cause is sitting on the hand.",
    "Somebody has moved in, and comes out whenever it suits.",
    "Out of service. There are eggs.",
  ],

  "raccoon/tinCan": ["Tin Can", "Empty. He checked twice, with his whole head."],
  "raccoon/leftShoe": ["Left Shoe", "The right one is still being worn."],
  "raccoon/bottleCap": ["Bottle Cap", "He has a system."],
  "raccoon/halfAPizza": ["Half a Pizza", "The other half was the delivery fee."],
  "raccoon/gardenGnome": ["Garden Gnome", "He was on duty. He came along."],
  "raccoon/toaster": ["Toaster", "Still warm. No questions."],
  "raccoon/shoppingTrolley": ["Shopping Trolley", "One wheel has its own plans."],
  "raccoon/safe": [
    "A Safe (Closed)",
    "Nobody knows what is inside. Everybody has a theory.",
    "The mouse has been listening for days. It says nothing.",
    "It is open. Inside is a safe.",
    "It was a bed all along.",
  ],

  "human/sock": ["Sock", "The other one is not discussed."],
  "human/pen": ["Pen", "Fell off the table four times. With help."],
  "human/mug": ["Mug", "It stood close to the edge. That is all she knows."],
  "human/remoteControl": ["Remote Control", "He has been looking since Tuesday. Mimi is sitting on it."],
  "human/readingGlasses": ["Reading Glasses", "Without them, he cannot find them."],
  "human/housePlant": ["House Plant", "It has seen things. One leaf is missing."],
  "human/goodChair": ["The Good Chair", "It was his. For a while."],
  "human/catTree": [
    "Expensive Cat Tree (Unused)",
    "Four hours to assemble. She looked at it once.",
    "It is useful after all. For laundry.",
    "The mouse and the pigeon have moved in. There is a waiting list.",
    "She likes the box it came in.",
  ],
};
