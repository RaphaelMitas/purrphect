import Link from "next/link";
import type { ReactNode } from "react";
import { OWNER } from "./owner";

export function WebsitePrivacy({
  host,
  countedClick,
  appCountsNothing = true,
  children,
}: {
  host: string;
  countedClick?: string;
  appCountsNothing?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <h2>This website</h2>
      <p>
        {OWNER.name} runs this website and is responsible for the processing described here. You find the full address
        in the <Link href="/imprint">imprint</Link>.
      </p>
      <p>
        {host} sets no cookies and stores nothing in your browser. The fonts and scripts ship with the site, so loading
        a page sends no request to anyone else.
      </p>
      <p>
        The site runs on a server of Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Germany, in a data
        centre in Helsinki, Finland. Hetzner processes data on our behalf under Art. 28 GDPR. To deliver a page, the
        server processes what your browser sends with every request, in particular your IP address, the time, the
        address you asked for and your browser and operating system. It logs each request without your IP address: the
        time, the address you asked for without any search terms, the status, how long it took, the size of the answer
        and your browser's user agent. These entries are deleted after 30 days. Technical error logs can occasionally
        contain an IP address; they are limited in size and overwritten continuously. The legal basis is Art. 6(1)(f)
        GDPR, our legitimate interest in delivering the site securely and reliably.
      </p>
      {children}

      <h2>Visitor counts</h2>
      <p>
        We count visits to this website with Plausible, running on that same server, without cookies and without any
        third party. It records the page you open, the website you came from (only its domain), campaign tags in the
        link, your browser, operating system, device type and country{countedClick && `, and ${countedClick}`}. Your IP
        address and browser details are used to work out a visitor hash from a salt that changes daily, and that hash is
        stored with each visit. The IP address itself is not stored.
      </p>
      <p>
        The data is deleted after 25 months. The legal basis is Art. 6(1)(f) GDPR, our legitimate interest in knowing
        how people find the site{countedClick && " and whether they get the app"}.
        {appCountsNothing && " This is about the website only: the app itself still counts nothing."}
      </p>
      <p>
        You can object to this at any time, without giving a reason: turn on Global Privacy Control or Do Not Track in
        your browser, and nothing is recorded from then on.
      </p>
    </>
  );
}
