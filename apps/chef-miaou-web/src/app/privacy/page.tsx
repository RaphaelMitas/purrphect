import { SUPPORT_EMAIL } from "@purrphect/web/owner";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";
import Link from "next/link";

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
        own dishes. All of it lies in files inside the app on your device.
      </p>

      <h2>What leaves your device</h2>
      <p>Nothing, from our side. The game has no backend, no tracking and no advertising.</p>
      <p>Three things are up to you and your device settings:</p>
      <ul>
        <li>
          If you share a menu card, a poster or your answer to the daily puzzle, your phone passes it to the app you
          choose. It can show your score, your menu and the names you gave your restaurant and your dishes.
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

      <h2>If you write to us</h2>
      <p>
        We use your email address and what you write only to answer you, and delete the conversation once it is settled
        and no law asks us to keep it. Our mailbox runs on Microsoft 365, so Microsoft processes your email on our
        behalf under Art. 28 GDPR. Where that happens outside the EU, it is covered by the EU's{" "}
        <a href="https://learn.microsoft.com/en-us/compliance/regulatory/offering-eu-model-clauses">
          standard contractual clauses
        </a>
        . The legal basis is Art. 6(1)(f) GDPR, our legitimate interest in helping you.
      </p>

      <WebsitePrivacy host="chef-miaou.purrphect.com" />

      <h2>Your rights</h2>
      <p>
        You can ask what we hold about you, get a copy, and have it corrected, deleted or restricted. You can object to
        its use. You can also complain to a data protection authority.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or find our full contact details in
        the <Link href="/imprint">imprint</Link>.
      </p>
    </Prose>
  );
}
