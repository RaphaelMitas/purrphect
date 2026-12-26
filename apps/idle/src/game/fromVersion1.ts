import { add, type Big, big, gte, log10, mul } from "./big";
import { config } from "./config";
import { amount, count, countEach, form, record } from "./fields";
import { starMultiplierDigits, treatDigitsPerMultiplierDigit } from "./growth";
import { type GameState, newGame } from "./state";
import { goalOfStage, strengthDigits } from "./view";

const FIRST_LIFE_GOALS = [1.2e5, 2e9, 2e13];
const LATER_GOALS = [6e7, 1e9, 7e9];
const BONUS_PER_POWER = 0.1;
const FIRST_STAR_DIGITS = 20;

function goalDigitsBefore({ forever }: GameState): number[] {
  if (forever.livesFinished === 0) return FIRST_LIFE_GOALS.map(Math.log10);
  const power = add(big(1), mul(forever.purrPower, big(BONUS_PER_POWER)));
  const strength = log10(power) + forever.stars * starMultiplierDigits;
  const youngLife = Math.max(0, 5 - 0.6 * strength);
  const extra = strength * treatDigitsPerMultiplierDigit + 2.4 * Math.log10(1 + strength) - youngLife;
  return LATER_GOALS.map((goal) => Math.log10(goal) + extra);
}

function treatsThatKeepWhatWasReached(state: GameState): Big {
  const { treatsThisLife } = state.life;
  const { stars, livesFinished } = state.forever;
  const { firstStarDigits, digitsPerStar } = config.universe;
  const earnedDigits = log10(treatsThisLife);
  const goals = goalDigitsBefore(state).flatMap((digits, stage) => {
    const goal = stage >= config.forms[state.life.form].stage && earnedDigits >= digits && goalOfStage(state, stage);
    return goal ? [goal] : [];
  });
  const starWaits = livesFinished > 0 && earnedDigits >= FIRST_STAR_DIGITS + stars * digitsPerStar;
  const forStars = mul(treatsThisLife, big(starWaits ? 10 ** (firstStarDigits - FIRST_STAR_DIGITS) : 1));
  return [...goals, forStars].reduce((most, treats) => (gte(most, treats) ? most : treats));
}

export function fromVersion1(saved: unknown) {
  const old = record(saved);
  const { life, forever } = newGame(0, 0);
  const known: GameState = {
    life: { ...life, treatsThisLife: amount(old.treatsThisLife), form: form(old.form) },
    forever: {
      ...forever,
      livesAsForm: countEach(forever.livesAsForm, old.livesAsForm),
      purrPower: amount(old.purrPower),
      stars: count(old.stars),
      livesFinished: count(old.livesFinished),
    },
  };
  const strengthAtBirth = strengthDigits(known);
  const born = { ...known, life: { ...known.life, strengthAtBirth } };
  const { startingGoalDigits } = config.evolution;
  return {
    life: {
      ...old,
      treatsThisLife: treatsThatKeepWhatWasReached(born),
      strengthAtBirth,
      secondsWatched: 0,
      evolvedAtSeconds: startingGoalDigits.map(() => 0),
    },
    forever: { ...old, goalDigits: startingGoalDigits },
  };
}
