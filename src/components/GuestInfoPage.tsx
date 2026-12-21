import React, { type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, MessageCircle, Phone } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { PAGE_PATHS, type SitePage } from '../sitePages';

const linkClass = 'font-semibold text-[var(--accent)] underline decoration-[var(--border-subtle)] underline-offset-4 transition hover:decoration-current';
const whatsappUrl = `https://wa.me/${CAFE_INFO.whatsappNumber}`;
const phoneUrl = `tel:+${CAFE_INFO.whatsappNumber}`;

export const FAQS: { question: string; answer: ReactNode }[] = [
  {
    question: 'Where is Chai Chapter Jaipur located?',
    answer: <React.Fragment>Find us at {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}. <a className={linkClass} href={CAFE_INFO.mapsQueryUrl} target="_blank" rel="noopener noreferrer">Get directions on Google Maps.</a></React.Fragment>,
  },
  {
    question: 'What are your opening hours?',
    answer: <>
      Our listed service hours are:
      {CAFE_INFO.hours.map(({ label, time }) => (
        <span className="block" key={label}>{label}: {time}</span>
      ))}
      Please <a href={phoneUrl} className={linkClass}>call us</a> to confirm timings for holidays, special events or your preferred space.
    </>,
  },
  {
    question: 'How do I reserve a table?',
    answer: <>Use the <a href="/#reserve" className={linkClass}>Book Table</a> form to select your date, preferred space, time and party size. Open WhatsApp and send the prepared request. Your reservation is confirmed when the café team replies.</>,
  },
  {
    question: 'Can I visit without a reservation?',
    answer: <>Please contact the café to check current seating availability. We recommend requesting a table in advance for larger groups, busy evenings or rooftop seating.</>,
  },
  {
    question: 'Can I book a birthday, group gathering or private event?',
    answer: <>You can enquire about our courtyard, private lounge or rooftop terrace. Share your occasion, number of guests and any setup requests through the booking form so our team can confirm availability and event options.</>,
  },
  {
    question: 'Where can I see the menu?',
    answer: <>Browse our <a href={PAGE_PATHS.menu} className={linkClass}>menu</a> for signature chai, coffee, bakery items, snacks and coolers. If you have food allergies or dietary requirements, please discuss them with the café team before ordering.</>,
  },
  {
    question: 'Is takeaway or delivery available?',
    answer: <>Please <a href={whatsappUrl} className={linkClass} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a> to confirm current takeaway and delivery options, menu availability and ordering details.</>,
  },
  {
    question: 'How can I change or cancel my reservation?',
    answer: <>Reply to your reservation WhatsApp conversation or call {CAFE_INFO.phoneDisplay}, preferably with your booking name and date. Our team will confirm the change or cancellation.</>,
  },
];

function PrivacySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-b border-[var(--border-subtle)] py-6 first:pt-0 last:border-b-0 last:pb-0">
      <h2 className="font-display text-xl font-bold leading-tight text-[var(--text-primary)] sm:text-2xl">
        {title}
      </h2>
      <div className="space-y-3 text-sm leading-7 text-[var(--text-secondary)] sm:text-[15px]">
        {children}
      </div>
    </section>
  );
}

function PrivacyPolicy() {
  return (
    <article className="glass-luxury rounded-3xl px-5 py-7 sm:px-9 sm:py-9">
      <PrivacySection title="Information you provide">
        <p>
          When requesting a reservation, you can enter your name, mobile number, preferred space,
          guest count, date, time, occasion and optional notes. You may also share details when
          contacting us by phone, WhatsApp or social media.
        </p>
        <p>
          The booking form prepares a message in your browser without saving it to a website
          booking database. Selecting the WhatsApp button opens a link with your prepared details,
          and the café receives your request when you send the message. The copy option places
          that message on your device clipboard.
        </p>
      </PrivacySection>
      <PrivacySection title="How your information is used">
        <p>
          We use the details you share to respond to enquiries, check availability, arrange
          reservations, accommodate your requests and communicate relevant changes. Share only
          the information necessary for your visit. This website does not request payment,
          bank or identity-document details.
        </p>
      </PrivacySection>
      <PrivacySection title="Website data and external services">
        <p>
          Our website uses Google Maps and Google Fonts, and includes links to WhatsApp, Google
          Maps and Instagram. These services and our website hosting provider may process
          technical information such as your IP address, browser or device details. Third-party
          services may also use their own cookies.
        </p>
        <p>
          You can review the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className={linkClass}>Google Privacy Policy</a> and{' '}
          <a href="https://www.whatsapp.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp Privacy Policy</a>.
          External platforms apply their own privacy practices.
        </p>
      </PrivacySection>
      <PrivacySection title="Retention and information security">
        <p>
          Booking enquiries and conversations may be retained as needed to manage reservations,
          resolve enquiries or fulfil applicable legal obligations. Please avoid sending sensitive
          or unnecessary personal information in reservation notes or messages.
        </p>
      </PrivacySection>
      <PrivacySection title="Your choices and privacy requests">
        <p>
          Sharing reservation details is voluntary. You can call the café instead of using the
          booking form. For questions or requests to access, correct or delete personal information,
          withdraw permission or raise a privacy concern, please contact Chai Chapter Jaipur.
          Requests will be handled in accordance with applicable law.
        </p>
        <p>
          Contact: <a href={phoneUrl} className={linkClass}>{CAFE_INFO.phoneDisplay}</a> ·{' '}
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a><br />
          {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}.
        </p>
        <p>This notice may be updated as our website or booking practices change.</p>
      </PrivacySection>
    </article>
  );
}

function FaqList() {
  return (
    <div className="space-y-3">
      {FAQS.map(({ question, answer }, index) => (
        <details key={question} open={index === 0} className="group glass-luxury rounded-2xl">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-semibold leading-relaxed text-[var(--text-primary)] transition hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>{question}</span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent)]">
              <ChevronDown className="h-4 w-4 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </span>
          </summary>
          <p className="mx-5 border-t border-[var(--border-subtle)] pt-4 pb-5 text-sm leading-7 text-[var(--text-secondary)] sm:mx-6 sm:text-[15px]">
            {answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function GuestInfoPage({ page }: { page: Exclude<SitePage, 'home' | 'menu'> }) {
  const privacy = page === 'privacy';

  return (
    <main id="main-content" className="mx-auto w-full max-w-4xl px-4 pt-29 pb-16 sm:px-6 sm:pt-34 lg:px-8 lg:pb-24">
      <a href="/#top" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--accent)] transition hover:gap-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Chai Chapter
      </a>
      <div className="mt-5 mb-8 sm:mt-8 sm:mb-10">
        <p className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)] uppercase">
          Chai Chapter Jaipur
        </p>
        <h1 className="font-display mt-3 text-[clamp(2.35rem,7vw,4.2rem)] leading-[1.06] font-extrabold tracking-tight text-[var(--text-primary)]">
          {privacy ? 'Privacy Policy' : 'Frequently asked questions'}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
          {privacy
            ? 'How we handle information when you visit our website, request a reservation or contact Chai Chapter Jaipur by Raju Neta.'
            : 'Everything you need to know before your next cup, from finding us to booking your favourite space.'}
        </p>
        {privacy && <p className="mt-3 text-xs text-[var(--text-muted)]">Last updated: 17 December 2026</p>}
      </div>
      {privacy ? <PrivacyPolicy /> : <FaqList />}
      <section className="glass-luxury mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {privacy ? 'Contact us' : 'Still have a question?'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {privacy ? 'For privacy enquiries, reach our café team directly.' : 'Our café team can help you plan your visit.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-contrast)] transition hover:brightness-110">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </a>
          <a href={phoneUrl} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call us
          </a>
        </div>
      </section>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 text-sm">
        <a href={privacy ? PAGE_PATHS.faq : PAGE_PATHS.privacy} className="inline-flex items-center gap-2 font-semibold text-[var(--accent)] transition hover:gap-3">
          {privacy ? 'Read our FAQs' : 'Read our Privacy Policy'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        {!privacy && <a href="/#reserve" className={linkClass}>Book a table</a>}
      </div>
    </main>
  );
}
