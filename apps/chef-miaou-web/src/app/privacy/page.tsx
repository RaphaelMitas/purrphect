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
    <Prose title="Privacy" updated="30 December 2026">
      <p>
        Short version: Chef Miaou keeps your game on your device. It has no accounts and no ads. From version 0.3.0 on,
        it asks the store whether there is a newer version. Some versions also ask whether we may see how you play. Only
        if you say yes, they send us that, without your name. This website counts visits without cookies, as described
        below.
      </p>

      <h2>What the game stores</h2>
      <p>
        Your progress, your settings, your answers to the daily puzzle, and the names you give your restaurant and your
        own dishes. All of it lies in files inside the app on your device.
      </p>

      <h2>What leaves your device</h2>
      <p>
        Without your yes, the game itself sends us nothing. From version 0.3.0 on, it asks the store whether there is a
        newer version when it starts, or when you come back to it after a while, because everyone should play one that
        works. Without a connection you can play on for 30 days after the last check. Once the game has seen a newer
        version, you have seven days to install it.
      </p>
      <ul>
        <li>
          On iPhone and iPad the game asks Apple's public App Store directory. The request contains the number of the
          game in the store and a country code, both the same for every player. Like with any connection, Apple sees
          your IP address.
        </li>
        <li>
          On Android the game asks the Play Store app on your device. Google lists{" "}
          <a href="https://developer.android.com/guide/playcore/in-app-updates#data-safety">
            what it collects for an update check
          </a>
          : information about the device, the version of the game and which parts of it are installed. It uses them to
          find out whether there is an update and how large it is, and deletes them after a fixed period.
        </li>
      </ul>
      <p>
        We get nothing from this check. Raphael Mitas is responsible for the game, you find the address in the{" "}
        <Link href="/imprint">imprint</Link>. The legal basis for the check is Art. 6(1)(f) GDPR, our legitimate
        interest in keeping every game up to date and working.
      </p>
      <p>Three more things are up to you and your device settings:</p>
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
        Some versions of the game ask you once whether we may see how you play. If yours hasn't asked, it sends us no
        statistics. The game asks again only if what is collected, what for or who gets it changes. If you say no, the
        game remembers only that, sends us nothing and stays the same. If you say yes, it sends us short messages about
        the steps you finish in the first region, about your visits and about every region you finish. They show us what
        to fix and make next.
      </p>
      <p>Every message contains:</p>
      <ul>
        <li>
          a random number that stands for you as a player, a number for the message, and when the visit began or the
          step or region was finished
        </li>
        <li>the version of the game and of the message, iOS or Android, and the language of the game</li>
        <li>
          which life you are in, how many minutes you have played, how many days ago you said yes, and whether you had
          already played before the question
        </li>
      </ul>
      <p>Depending on what happened, it also contains:</p>
      <ul>
        <li>which step of the first region you finished</li>
        <li>
          for a visit: how long it was and how long you had been away, your region and guest, the paws you won, the
          packs you opened or left closed and how many cards were new, whether you used the best menu, a chef's pick, a
          trick, a seal, a dish of your own, an invitation, the cellar, the rat chase, a cooking game or the daily
          puzzle, how often you started the 2x and whether it was resting at the end, what your next paw was waiting for
          and the cat you petted most
        </li>
        <li>for a region: which one, how long it took, and how many cats and dishes you own</li>
      </ul>
      <p>
        We never send names you typed in, your device model, your location or an advertising ID. Nobody uses the
        messages for advertising.
      </p>
      <p>
        PostHog, Inc., 2261 Market St., #4008, San Francisco, CA 94114, USA, processes the messages on our behalf under
        Art. 28 GDPR and stores them on servers in the EU. The messages can also be processed outside the EU, in the USA
        and in the other countries on <a href="https://posthog.com/subprocessors">PostHog's list of subprocessors</a>.
        That is covered by the EU-US Data Privacy Framework and the EU's standard contractual clauses. You find both in{" "}
        <a href="https://posthog.com/dpa">PostHog's data processing agreement</a>. Its server sees your IP address when
        a message arrives, as with every connection, but doesn't store it with the message.
      </p>
      <p>
        We keep the messages for a year. After that they are deleted in batches, which can take up to about two months
        longer. The legal basis is your consent, Art. 6(1)(a) GDPR, and for the number and what waits on your device to
        be sent § 25(1) TDDDG.
      </p>
      <p>
        <strong>You can change your mind at any time</strong> with the switch in the settings. The game then stops
        sending and deletes your number, the day of your yes and everything that was still waiting. What was sent before
        that stays lawful. If you want us to delete that too, copy your number from the settings first and mail it to
        us, because without it we can't tell which messages are yours. Deleting them can take about two weeks. In
        PostHog's backups the messages stay for about two weeks more, and the bare number for up to a year.
      </p>

      <h2>What the game notes about your answer</h2>
      <p>
        These notes stay on your device. Only how many days ago you said yes is part of the messages described above.
      </p>
      <ul>
        <li>If you say no, the game notes only the no and which wording you saw, not your age.</li>
        <li>
          If you say yes, it notes the yes with the date, the time, which wording you saw and in which language, so that
          the yes can be shown. With the yes you say that you are 16 or over, and it notes nothing else about your age.
          If you change your mind later, a no takes its place.
        </li>
        <li>
          If you are under 16, choose that, and the game sends us nothing. It notes only that you chose it, so that it
          doesn't ask again. The note takes the place of any earlier answer, the switch in the settings disappears, and
          the note stays until you remove the game.
        </li>
      </ul>

      <h2>Deleting your data</h2>
      <p>
        Remove the app and its data goes with it, unless a backup of your device restores it. We hold no copy of your
        game. If you let us see how you play, the messages stay as long as described above, or until you ask us to
        delete them.
      </p>

      <WritingToUs />
      <WebsitePrivacy host="chef-miaou.purrphect.com" appCountsNothing={false} />

      <RightsAndContact />
    </Prose>
  );
}
