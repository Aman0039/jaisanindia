import { LegalPage, type LegalSection } from "@/components/company/legal-page";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ sharedCard: true, title: "Privacy", description: "What this website keeps in your browser, what happens to an enquiry, and how to have your details corrected or deleted.", path: "/privacy" });

const { email, address } = site.contact;
const mail = <a href={`mailto:${email}`}>{email}</a>;

const sections: LegalSection[] = [
  { id: "short", title: "The short version", body: <p>We do not use advertising or tracking cookies, and we do not run analytics. We learn who you are only if you send us an enquiry, and we use those details to answer it.</p> },
  { id: "browser", title: "What stays in your browser", body: <>
    <p>The site saves a few things on your own device so that it works as you expect:</p>
    <ul>
      <li>The shades you save, in local storage. They stay until you remove them or clear your browser data.</li>
      <li>The colour you picked for the site, in session storage. It is gone when you close the tab.</li>
      <li>Answers you have typed into a form but not sent, in session storage. This lets you reload the page without starting again. They are cleared when you send the form or close the tab.</li>
    </ul>
    <p>None of this reaches us unless you send a form.</p>
  </> },
  { id: "enquiries", title: "When you send an enquiry", body: <>
    <p>We receive what you entered: your name, company, email address, phone number if you gave one, delivery place, and what you told us about your product. We use it to reply, prepare a sample or quote, and keep a record of the conversation.</p>
    <p>The form is delivered to our mailbox as an email by Resend, a company that sends email on our behalf. The website itself does not store enquiries in a database.</p>
    <p>If you call, email or use a WhatsApp link instead, the message goes to the company you picked. WhatsApp is run by Meta and handles your message under its own terms.</p>
    <p>If email has not been connected to the site, the form tells you so, and nothing is sent or stored.</p>
  </> },
  { id: "technical", title: "Technical records", body: <p>To stop abuse, the server holds your IP address in memory for about ten minutes after you send a form. The company that hosts the site may also keep ordinary access logs, which include IP addresses, for security.</p> },
  { id: "sharing", title: "Who else sees it", body: <p>We do not sell your details. They are seen by our staff who handle your enquiry and by the companies that carry our email and host this site. We may also have to give information to an authority when the law requires it.</p> },
  { id: "retention", title: "How long we keep it", body: <p>We keep an enquiry for as long as we need it to answer you, and longer if it becomes part of an order, because business records must be kept by law.</p> },
  { id: "rights", title: "Your choices", body: <p>You can ask what we hold about you, have it corrected, or have it deleted when no law requires us to keep it. You can also withdraw your consent. Write to {mail} and tell us which enquiry you mean.</p> },
  { id: "contact", title: "Who is responsible", body: <p>{site.name}, for itself and for Swarajya Industries and Parashar Colour Chem Industries. All three are at {address.street}, {address.city} {address.postalCode}, {address.region}, {address.countryName}. Questions about privacy: {mail}.</p> },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy" path="/privacy" changed="25 December 2026" intro="What this website keeps, what we receive, and what you can ask us to do." sections={sections} />;
}
