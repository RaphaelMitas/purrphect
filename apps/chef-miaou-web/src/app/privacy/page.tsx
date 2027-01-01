import { RightsAndContact, WritingToUs } from "@purrphect/web/contact-privacy";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Chef Miaou keeps your game on your device. No accounts, no ads, and statistics only if you say yes.",
};

export default function Privacy() {
  return (
    <Prose title="Privacy" updated="1 January 2027">
      <p>
        Short version: Chef Miaou keeps your game on your device. It has no accounts and no ads. It asks the store
        whether there is a newer version. Only if you say yes, it also sends us how you play, without your name. This
        website counts visits without cookies, as described below.
      </p>

      <h2>What the game stores</h2>
      <p>
        Your progress, your settings, your answers to the daily puzzle, and the names you give your restaurant and your
        own dishes. All of it lies in files inside the app on your device.
      </p>

      <h2>What leaves your device</h2>
      <p>
        Without your yes, the game itself sends us nothing. When it starts, or when you come back after a while, it asks
        the store whether there is a newer version, so that everyone plays one that works.
      </p>
      <ul>
        <li>
          On iPhone and iPad it asks Apple's public App Store directory. The request is the same for every player. As
          with any connection, Apple sees your IP address.
        </li>
        <li>
          On Android it asks the Play Store app on your device. Google lists{" "}
          <a href="https://developer.android.com/guide/playcore/in-app-updates#data-safety">
            what it collects for an update check
          </a>
          : information about the device, the version of the game and which parts of it are installed.
        </li>
      </ul>
      <p>
        We get nothing from this check. Raphael Mitas is responsible for the game, you find the address in the{" "}
        <Link href="/imprint">imprint</Link>. The legal basis for the check is Art. 6(1)(f) GDPR, our legitimate
        interest in keeping every game working.
      </p>
      <p>Three more things are up to you:</p>
      <ul>
        <li>
          If you share a menu card, a poster or your answer to the daily puzzle, your phone passes it to the app you
          choose. It can show your score, your menu and the names you gave your restaurant and your dishes.
        </li>
        <li>If you allow it, Apple or Google may share anonymous crash and usage reports with us.</li>
        <li>If your phone makes backups with iCloud or Google, the game's files can be part of them.</li>
      </ul>
      <p>
        <a href="https://www.apple.com/legal/privacy/">Apple</a> and{" "}
        <a href="https://policies.google.com/privacy">Google</a> handle these requests, reports and backups under their
        own privacy policies, also outside the EU.
      </p>

      <h2 id="statistics">If you let us see how you play</h2>
      <p>
        The game may ask you once on each device whether we can see how you play. Until it has asked you and you have
        said yes, it sends us no statistics. If you say no, the game is the same. It asks again only if what is
        collected, what for or who gets it changes. The statistics show us what to fix and make next.
      </p>
      <p>
        Every message contains a random number that stands for you, a number of its own, the time, and the game's
        version, system and language. It also says:
      </p>
      <ul>
        <li>
          how far you are: your life, region, guest and steps, how many cats and dishes you own, and what your next paw
          is waiting for
        </li>
        <li>
          how long you have played and been away, how long ago you said yes, and whether you had played before that
        </li>
        <li>
          what you did during a visit: which parts of the game you used, how you used the 2x, the paws you won, the
          packs you opened or left closed, your new cards, and the cat you petted most
        </li>
      </ul>
      <p>
        We never send names you typed in, your device model, your location or an advertising ID. Nobody uses the
        messages for advertising.
      </p>
      <p>
        PostHog, Inc., 2261 Market St., #4008, San Francisco, CA 94114, USA, processes the messages for us under Art. 28
        GDPR and stores them in the EU. They can also be processed in the USA and in the other countries on{" "}
        <a href="https://posthog.com/subprocessors">PostHog's list</a>. That is covered by the EU-US Data Privacy
        Framework and the EU's standard contractual clauses, both in{" "}
        <a href="https://posthog.com/dpa">PostHog's agreement</a>. PostHog sees your IP address when a message arrives,
        but doesn't store it with the message.
      </p>
      <p>
        We keep the messages for a year, and it can take up to about two months more until they are deleted. The legal
        basis is your consent, Art. 6(1)(a) GDPR, and for what is stored on your device for this § 25(1) TDDDG.
      </p>
      <p>
        <strong>You can change your mind at any time</strong> with the switch in the settings. The game then stops
        sending and deletes your number and everything that was still waiting. What was sent before stays lawful. If you
        want us to delete that too, copy your number from the settings first and mail it to us. Without it we can't tell
        which messages are yours. Deleting takes up to about two weeks. Backups keep the messages for about two weeks
        more, and the bare number for up to a year.
      </p>
      <p>
        Your answer stays on your device, after a yes with the date, the time, the wording and its language. If you say
        that you are under 16, the game sends us nothing and remembers only that, so that it doesn't ask again.
      </p>

      <h2>Deleting your data</h2>
      <p>
        Remove the app and its data goes with it, unless a backup of your device restores it. We hold no copy of your
        game. How to delete statistics is described above.
      </p>

      <WritingToUs />
      <WebsitePrivacy host="chef-miaou.purrphect.com" appCountsNothing={false} />

      <RightsAndContact />
    </Prose>
  );
}
