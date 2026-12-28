import { RightsAndContact, WritingToUs } from "@purrphect/web/contact-privacy";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Chef Miaou keeps everything on your device. No accounts, no analytics, no ads.",
};

export default function Privacy() {
  return (
    <Prose title="Privacy" updated="28 December 2026">
      <p>
        Short version: Chef Miaou keeps everything on your device. The game has no accounts, no analytics, no ads and no
        server that your data goes to. This website counts visits without cookies, as described below.
      </p>

      <h2>What the game stores</h2>
      <p>
        Your progress, your settings, your answers to the daily puzzle, and the names you give your restaurant and your
        own dishes. If you open a saved file, the game also keeps up to five of your earlier saves, so you can go back.
        All of it lies in files inside the app on your device.
      </p>

      <h2>What leaves your device</h2>
      <p>Nothing, from our side. The game has no backend, no tracking and no advertising.</p>
      <p>Four things are up to you and your device settings:</p>
      <ul>
        <li>
          If you share a menu card, a poster or your answer to the daily puzzle, your phone passes it to the app you
          choose. It can show your score, your menu and the names you gave your restaurant and your dishes.
        </li>
        <li>
          If you take your save along, your phone passes the file to the app you choose. It holds everything listed
          above and when you last played.
        </li>
        <li>If you allow it, Apple or Google may share anonymous crash and usage reports with us.</li>
        <li>If your phone makes backups with iCloud or Google, the game's files can be part of them.</li>
      </ul>
      <p>Apple and Google handle these reports and backups under their own privacy policies.</p>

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
