import type { Metadata } from "next";
import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { SCHOOL } from "@/lib/constants";
import { mailHref, telHref } from "@/lib/links";
import { VisitControls } from "@/components/VisitChoice";

const DESCRIPTION =
  "What Kids Planet School, Kullu collects when you enquire or apply online, why, who sees it, how long it is kept, and how to have it corrected or deleted.";
export const metadata: Metadata = pageMetadata({
  path: "/privacy/",
  title: "How we look after your details",
  description: DESCRIPTION,
});

const ROWS: [string, string][] = [
  [
    "What we ask for",
    "Your child's name, date of birth and class sought. Your name and mobile number. If you choose to add more, now or later: your child's gender, blood group and last school; parents' names, mobile numbers, emails, education and occupations; your address; health, allergies and any support your child needs; how your child will travel, and who else may collect them; social category, religion and mother tongue, which the school must report on the Government's UDISE+ records; and photos of the documents you add. Each of these is optional online.",
  ],
  [
    "What we do not ask for online",
    "Aadhaar numbers, bank details or payment. We never ask for a fee on this website.",
  ],
  [
    "Why we ask",
    "Only to process your enquiry or admission application, to call you about it, and to prepare your child's school record if they join.",
  ],
  [
    "Who sees it",
    "The school office, the Principal and, for health and care, your child's class teacher. We do not sell or share your details, and we do not use them for advertising.",
  ],
  [
    "Where it is kept",
    "Your form travels over an encrypted connection to a private store run for the school, where documents have no public link. The office then moves it into the school's own records and removes the documents from the online store.",
  ],
  [
    "How long we keep it",
    "A form you start but do not send is deleted from the website after 30 days. If your child does not join, the application and its documents are deleted within 90 days of being closed. If your child joins, the details become part of the school record. If you remove a document after sending it, the office keeps the copy it already received with your application, under the same time limits. When the office deletes a form, the school's own copy is kept for 30 more days in case it was a mistake, then erased.",
  ],
  [
    "Parent profiles",
    "You can open a profile with or without applying. We keep your name, mobile number and email so you can sign in, and, if you tell us, the first name, date of birth and class of a child you are considering. Until your mobile number is confirmed (by an application reference, a message from that number, or the office), a profile shows only updates meant for all parents. A profile with no application and no child at the school is deleted one year after your last visit. Your password is stored in a scrambled form that even the school cannot read, and we check it against lists of passwords known to have leaked elsewhere, without the password ever leaving our system. If you forget it, the office can give you a temporary one.",
  ],
  [
    "Signing in with Google",
    "If you choose Continue with Google, Google tells us your name and email address and confirms that the email is yours. We do not see your Google password, and we receive nothing else from your Google account. Google's own privacy policy covers what Google records about the sign-in. On the application form, Fill in with Google only copies your name and email into the form on your phone; nothing is sent to us until you press Send my application.",
  ],
  [
    "Answers not yet sent",
    "While you fill in the first page of the application, your answers are kept on your own phone, in this browser only, so that opening another page or losing signal does not wipe them. They are removed from the phone once the form is saved with us, and Start again clears them at any time.",
  ],
  [
    "Parents of children at the school",
    "If your child is at Kids Planet, the office may create a profile for you with your name, your mobile number, and your child's first name and class, so that you can read updates meant for your child's class or for your family. Nothing else from the school record is placed online. Ask the office and the profile will be removed.",
  ],
  [
    "Keeping the forms safe",
    "A Cloudflare check helps confirm that a person, not an automated program, is sending each form. We keep a record of enquiries, forms started, and every sign-in attempt on a profile (time, type of phone or browser, and the mobile number typed), so the office can help a parent who got stuck and can spot misuse. You can see the recent activity on your own profile. This record is kept for one year.",
  ],
  [
    "Messages from us",
    "We may send an acknowledgement, updates on your application, or a one-time code to your mobile number on WhatsApp, or to your email if you gave one. We do not send advertising.",
  ],
  [
    "Your choices",
    "You can ask to see, correct or delete what you have given, or withdraw your consent, at any time. Call or write to the office and we will do it within seven working days.",
  ],
];

// Job applications from /careers/ (20 Dec 2026).
const JOB_ROWS: [string, string][] = [
  [
    "What we collect",
    "Your name, mobile number, email if you give one, the post you are interested in, your qualifications, experience, where you live, your note, and the CV and any second document you attach.",
  ],
  [
    "Why",
    "Only to consider you for a post at the school, now or in a later session, and to contact you about it.",
  ],
  [
    "Who sees it",
    "The Principal, the school management and the school office. Your CV is kept in a private store with no public link; the office moves it into the school's own records and removes it from the online store. We do not share it with anyone else.",
  ],
  [
    "How long we keep it",
    "Up to 12 months from when you apply, then it is deleted. If you join the school, it becomes part of your staff record.",
  ],
  [
    "Deleting it sooner",
    "Call or WhatsApp the office, or write to us, and we will delete your application and CV within seven working days.",
  ],
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({ path: "/privacy/", name: "How we look after your details | Kids Planet School, Kullu", description: DESCRIPTION })} />
      <PageHero
        eyebrow="Privacy"
        title="How we look after your details."
        intro="When you enquire or apply online you are trusting us with information about your child. This is exactly what we do with it."
      />
      <Breadcrumbs trail={[{ name: "Privacy", path: "/privacy/" }]} />
      <Section tone="canvas" className="!py-12 md:!py-16">
        <dl className="max-w-3xl divide-y divide-line">
          {ROWS.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
              <dt className="font-display text-xl text-primary">{k}</dt>
              <dd className="leading-relaxed text-ink-soft">{v}</dd>
            </div>
          ))}
        </dl>
        <div id="job-applications" className="mt-12 max-w-3xl scroll-mt-28">
          <h2 className="font-display text-2xl text-primary">If you apply for a job</h2>
          <dl className="mt-2 divide-y divide-line">
            {JOB_ROWS.map(([k, v]) => (
              <div key={k} className="grid gap-2 py-5 md:grid-cols-[14rem_1fr] md:gap-8">
                <dt className="font-semibold text-ink">{k}</dt>
                <dd className="leading-relaxed text-ink-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="visits" className="mt-12 max-w-3xl scroll-mt-28">
          <h2 className="font-display text-2xl text-primary">When you only visit this website</h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            <strong className="text-ink">For every visit</strong> we count, without cookies and without knowing who you
            are: the pages and sections looked at and for how long, which buttons are tapped, which form fields are
            opened and whether they were filled, errors shown, the kind of device, the approximate town your network
            reports, and the site you came from. We never collect what you type. Your network address is not stored;
            it is used only to make a code that changes every day, so one day cannot be joined to the next.
          </p>
          <p className="mt-4 leading-relaxed text-ink-soft">
            <strong className="text-ink">Only if you choose Allow</strong>, we also keep a random number on your device
            for up to one year, so we know it is the same device coming back, and we record how our public pages are
            scrolled and tapped. Forms are left out of recordings, and the parent area, the application form and the
            status page are never recorded. Recordings are kept for 30 days, can be seen only by the school office, and
            are not shared with anyone or used for advertising. This is for adults: if you are under 18, please do not
            choose Allow. You can change your mind here at any time.
          </p>
          <p className="mt-4 leading-relaxed text-ink-soft">
            <strong className="text-ink">If you send an application</strong>, the visit you sent it from is attached
            to it, so the school office can see which pages you read and how you found us (for example a poster or a
            link). Only that visit is attached, plus your earlier visits if you chose Allow. It is seen only by the
            school office and kept with your application.
          </p>
          <p className="mt-4 leading-relaxed text-ink-soft">
            <strong className="text-ink">The map on our Contact page</strong> is provided by Google Maps. When that
            page opens, your browser loads the map from Google, so Google receives your visit under its own privacy
            policy. We do not send Google anything else.
          </p>
          <VisitControls />
        </div>
        <p className="mt-10 max-w-3xl leading-relaxed text-ink">
          Questions, corrections or a request to delete: call{" "}
          <a href={telHref} className="font-semibold text-primary">{SCHOOL.phoneDisplay}</a>{" "}
          or write to{" "}
          <a href={mailHref} className="font-semibold text-primary">{SCHOOL.email}</a>.
          Only a parent or guardian should fill in the admission forms on this website.
        </p>
        <p className="mt-4 text-sm text-ink-soft">{SCHOOL.address}</p>
      </Section>
    </>
  );
}
