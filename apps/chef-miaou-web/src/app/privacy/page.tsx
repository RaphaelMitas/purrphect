import { RightsAndContact, WritingToUs } from "@purrphect/web/contact-privacy";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Chef Miaou keeps your game on your device. No accounts, no analytics, no ads.",
};

export default function Privacy() {
  return (
    <Prose title="Privacy" updated="30 December 2026">
      <p>
        Short version: Chef Miaou keeps your game on your device. It has no accounts, no analytics, no ads and no server
        of ours that your data goes to. From version 0.3.0 on, it only asks the store whether there is a newer version.
        This website counts visits without cookies, as described below.
      </p>

      <h2>What the game stores</h2>
      <p>
        Your progress, your settings, your answers to the daily puzzle, and the names you give your restaurant and your
        own dishes. All of it lies in files inside the app on your device.
      </p>

      <h2>What leaves your device</h2>
      <p>
        The game itself sends us nothing. It has no backend, no tracking and no advertising. From version 0.3.0 on, it
        asks the store whether there is a newer version when it starts, or when you come back to it after a while,
        because everyone should play one that works. Without a connection you can play on for 30 days after the last
        check. Once the game has seen a newer version, you have seven days to install it.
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
        We get none of this. Raphael Mitas is responsible for the game, you find the address in the{" "}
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

      <h2>Deleting your data</h2>
      <p>
        Remove the app and its data goes with it, unless a backup of your device restores it. We hold no copy, so there
        is nothing for us to delete on our end.
      </p>

      <WritingToUs />
      <WebsitePrivacy host="chef-miaou.purrphect.com" />

      <RightsAndContact />
    </Prose>
  );
}
