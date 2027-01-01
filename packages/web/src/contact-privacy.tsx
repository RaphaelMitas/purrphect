import Link from "next/link";
import { SUPPORT_EMAIL } from "./owner";

export function WritingToUs() {
  return (
    <>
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
    </>
  );
}

export function RightsAndContact() {
  return (
    <>
      <h2>Your rights</h2>
      <p>
        You can ask what we hold about you, get a copy, also in a common file format to take elsewhere, and have it
        corrected, deleted or restricted. You can object to its use. You can also complain to a data protection
        authority.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or find our full contact details in
        the <Link href="/imprint">imprint</Link>.
      </p>
    </>
  );
}
