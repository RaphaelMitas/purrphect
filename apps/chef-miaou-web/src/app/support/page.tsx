import { SUPPORT_EMAIL } from "@purrphect/web/owner";
import { Prose } from "@purrphect/web/prose";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support",
  description: "Help with Chef Miaou, and how to reach us.",
};

export default function Support() {
  return (
    <Prose title="Support">
      <p>
        Something broken, stuck or unclear? Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. These help
        us find it quickly:
      </p>
      <ul>
        <li>your phone model and its system version</li>
        <li>the version of the game, if you know it</li>
        <li>what you did just before, and a screenshot if you have one</li>
      </ul>

      <h2>Is my progress saved?</h2>
      <p>
        Yes, all the time, on your device. There is no account and no copy with us, so we can't restore a lost game.
      </p>

      <h2>Does it move to a new phone?</h2>
      <p>
        The backup of your phone can include the game. We can't promise that it does, so keep the old phone until you
        have checked.
      </p>

      <h2>Does the restaurant work while the game is closed?</h2>
      <p>Yes. At full pace for 12 hours, then slower for up to a week.</p>

      <h2>Do I need the internet?</h2>
      <p>
        Only once every 30 days. Then the game asks the store whether there is a newer version. If it asks you to
        connect, nothing is lost: go online, open it again and you play on where you stopped.
      </p>

      <h2>What are the odds in the packs?</h2>
      <p>They are in the game under More, on the page "Pack odds".</p>
    </Prose>
  );
}
