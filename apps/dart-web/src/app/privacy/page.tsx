import { REPO_URL, SUPPORT_EMAIL } from "@purrphect/web/owner";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Dart Purrphect has no accounts, no analytics and no servers of ours. We never see your games.",
};

export default function Privacy() {
  return (
    <Prose title="Privacy" updated="30 December 2026">
      <p>
        Short version: the Dart Purrphect app keeps everything on your device. On iPhone and iPad, versions with iCloud
        saving also keep a copy in your own iCloud. It has no accounts, no analytics, no ads and no servers of ours.
        This website counts visits without cookies, as described below.
      </p>

      <h2>What the app stores</h2>
      <ul>
        <li>Player names and colours</li>
        <li>Matches, every dart thrown and the rules you played</li>
        <li>Saved setups and favourites</li>
      </ul>
      <p>
        All of it lives in a SQLite database inside the app on your device. Your stats are calculated from that data on
        the device too.
      </p>

      <h2>What leaves your device</h2>
      <p>
        Nothing goes to us. The app has no backend, no tracking and no third party SDKs that phone home. We never see
        your players or your scores.
      </p>
      <p>
        On iPhone and iPad, versions with iCloud saving keep a copy of your players, finished matches and setups in the
        private part of your own iCloud, so your other devices can show them too. We can't open it. It counts towards
        your iCloud storage, and Apple handles it under its own privacy policy. You can switch it off in the app's
        settings, and what's already in iCloud stays there until you delete it. On Android the app doesn't do this.
      </p>
      <p>
        Two more things are up to you and your device settings. If you allow it, Apple or Google may share anonymous
        crash reports with us. If you use iCloud or Google backups, your device may include the app's data in those
        backups. Both are handled by Apple or Google under their own privacy policies.
      </p>

      <h2>Deleting your data</h2>
      <p>
        Remove the app and its data on the device goes with it, unless a device backup restores it. The copy in your
        iCloud stays, so you can get your games back. To delete it, use "Delete from iCloud" in the app's settings
        before you remove the app. We hold no copy, so there is nothing for us to delete on our end.
      </p>

      <WebsitePrivacy host="dart.purrphect.com" countedClick="whether you clicked the App Store badge">
        <p>
          The App Store badge leads to Apple's App Store, where Apple's privacy policy applies. The GitHub links lead to
          GitHub, where GitHub's privacy statement applies.
        </p>
      </WebsitePrivacy>

      <h2>Contact</h2>
      <p>
        Questions? Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>, find our full contact details in
        the <Link href="/imprint">imprint</Link>, or open an issue on <a href={REPO_URL}>GitHub</a>.
      </p>
    </Prose>
  );
}
