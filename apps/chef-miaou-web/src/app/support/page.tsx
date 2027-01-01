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

      <h2>How do I start again?</h2>
      <p>
        On Android, clear the game's storage in the settings of your phone. If you only remove the game and install it
        again, Google's backup can bring your old restaurant back. On iPhone and iPad, remove the game and install it
        again. Either way your restaurant is gone, and we can't bring it back.
      </p>

      <h2>Does the restaurant work while the game is closed?</h2>
      <p>Yes. At full pace for 12 hours, then slower for up to a week.</p>

      <h2>Do I need the internet?</h2>
      <p>
        Only now and then. From version 0.3.0 on, the game asks the store for a newer version when it starts, and it can
        go 30 days without a connection. Version 0.2.0 needs none. Once it has seen a newer version, you have seven days
        to install it. Whether it asks you to connect or to update, nothing is lost: you play on where you stopped.
      </p>

      <h2>What are the odds in the packs?</h2>
      <p>They are in the game under More, on the page "Pack odds".</p>
    </Prose>
  );
}
