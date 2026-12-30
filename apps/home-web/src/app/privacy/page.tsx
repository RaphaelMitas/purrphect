import { RightsAndContact, WritingToUs } from "@purrphect/web/contact-privacy";
import { Prose } from "@purrphect/web/prose";
import { WebsitePrivacy } from "@purrphect/web/website-privacy";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "purrphect.com sets no cookies and counts visits without following you around.",
};

export default function Privacy() {
  return (
    <Prose title="Privacy" updated="28 December 2026">
      <p>Short version: this website sets no cookies and counts visits without them, as described below.</p>

      <WebsitePrivacy host="purrphect.com" appCountsNothing={false}>
        <p>
          The project links lead to other websites, and each has its own privacy policy. The GitHub link leads to
          GitHub, where GitHub's privacy statement applies.
        </p>
      </WebsitePrivacy>

      <WritingToUs />

      <RightsAndContact />
    </Prose>
  );
}
