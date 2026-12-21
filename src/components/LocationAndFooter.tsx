import { ArrowUpRight, Clock, ExternalLink, Instagram, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { THEME_PHASES, type ThemePhase } from '../theme/timeTheme';
import { PAGE_PATHS, type SitePage } from '../sitePages';
import { ResponsivePhoto } from './ResponsivePhoto';

interface LocationSectionProps {
  activePhase: ThemePhase;
}

export function LocationSection({ activePhase }: LocationSectionProps) {
  const isDark = THEME_PHASES[activePhase].isDark;

  return (
      <section id="location" className="rail-container scroll-mt-24 py-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Info Column */}
          <div className="glass-luxury flex flex-col justify-between rounded-3xl p-7 sm:p-9 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[var(--accent)] uppercase">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Visit Us Today
              </span>
              <h2 className="font-display mt-2.5 text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Visit Chai Chapter Jaipur
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}
              </p>

              <div className="mt-7 space-y-4 border-t border-[var(--border-subtle)] pt-6">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div className="space-y-1.5 text-sm">
                    {CAFE_INFO.hours.map((h) => (
                      <div key={h.label} className="flex flex-wrap justify-between gap-x-6 gap-y-0.5">
                        <span className="text-[var(--text-secondary)]">{h.label}</span>
                        <span className="font-semibold text-[var(--accent)]">{h.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href={`tel:+${CAFE_INFO.whatsappNumber}`}
                  className="flex items-center gap-3 text-sm font-medium text-[var(--text-primary)] transition hover:text-[var(--accent)]"
                >
                  <Phone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>{CAFE_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm font-medium text-[var(--text-primary)] transition hover:text-[var(--accent)]"
                >
                  <Instagram className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>{CAFE_INFO.instagramHandle}</span>
                </a>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={CAFE_INFO.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-bright)] px-6 py-3 text-xs font-bold tracking-[0.14em] text-[var(--accent-contrast)] uppercase transition hover:scale-[1.02]"
              >
                Open Google Maps
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Interactive Map Embed */}
          <div className="glass-luxury relative min-h-[380px] overflow-hidden rounded-3xl p-2 lg:col-span-7">
            <iframe
              title="Chai Chapter Jaipur Location Map"
              src={CAFE_INFO.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className={`h-full min-h-[364px] w-full rounded-2xl border-0 transition duration-500 ${
                isDark ? 'grayscale contrast-125 invert-[0.88] hue-rotate-180' : 'saturate-95 contrast-105'
              }`}
            />
            <div className="pointer-events-none absolute bottom-5 left-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] px-4 py-2.5 backdrop-blur-md">
              <p className="text-[10px] font-bold tracking-[0.22em] text-[var(--accent)] uppercase">
                Sirsi Road • Jaipur
              </p>
              <p className="font-display text-base font-bold text-[var(--text-primary)]">
                {CAFE_INFO.plusCode} • Panchyawala
              </p>
            </div>
          </div>
        </div>
      </section>
  );
}

export function SiteFooter({ page }: { page: SitePage }) {
  const homePrefix = page === 'home' ? '' : PAGE_PATHS.home;
  const whatsappUrl = `https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent('Hello Chai Chapter Jaipur! I would like to inquire about visiting your cafe.')}`;
  const exploreLinks = [
    { href: `${homePrefix}#experience`, label: 'Our Spaces' },
    { href: PAGE_PATHS.menu, label: 'Explore Menu' },
    { href: `${homePrefix}#gallery`, label: 'Gallery' },
    { href: `${homePrefix}#memories`, label: 'Memories' },
    { href: `${homePrefix}#reviews`, label: 'Guest Reviews' },
    { href: `${homePrefix}#location`, label: 'Find Us' },
  ];
  const socialLinks = [
    { href: CAFE_INFO.instagramUrl, Icon: Instagram, label: 'Instagram', detail: CAFE_INFO.instagramHandle },
    { href: whatsappUrl, Icon: MessageCircle, label: 'WhatsApp', detail: CAFE_INFO.phoneDisplay },
    { href: CAFE_INFO.mapsReviewsUrl, Icon: Star, label: 'Google Reviews', detail: 'Read guest stories' },
  ];

  return (
    <footer className="site-footer">
      <div className={page === 'home' ? 'rail-container' : 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'}>
        <div className="footer-invitation">
          <ResponsivePhoto src="/images/gallery/rooftop-rattan.webp" sizes="(max-width: 639px) max(82vw, 370px), (min-width: 1024px) 820px, 72vw" alt="" className="footer-invitation-photo" />
          <div className="footer-invitation-shade" aria-hidden="true" />
          <div className="footer-invitation-content">
            <p className="footer-invitation-eyebrow">Make time for chai</p>
            <p className="font-display footer-invitation-title">Your next chapter awaits.</p>
            <a href={`${homePrefix}#reserve`} className="footer-invitation-button">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Book a Table <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer-main">
          <div className="footer-brand">
            <a href={`${homePrefix}#top`} className="footer-brand-lockup">
              <span className="footer-brand-emblem">
                <ResponsivePhoto src="/images/raju-neta-gold.webp" sizes="56px" alt="" />
              </span>
              <span className="footer-brand-name font-royal">
                Chai Chapter <span>Jaipur</span>
              </span>
            </a>
            <p className="footer-byline">{CAFE_INFO.byline} · Sirsi Road</p>
            <p className="footer-brand-description">Artisan kulhad chai, café favourites and golden-hour rooftop evenings in the heart of Jaipur.</p>
            <p className="footer-signature">{CAFE_INFO.taglineSignature}</p>
          </div>

          <nav className="footer-explore" aria-label="Explore Chai Chapter">
            <h2 className="footer-heading">Explore</h2>
            <ul className="footer-link-list">
              {exploreLinks.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} aria-current={page === 'menu' && href === PAGE_PATHS.menu ? 'page' : undefined}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-social">
            <h2 className="footer-heading">Stay Connected</h2>
            <ul className="footer-social-list">
              {socialLinks.map(({ href, Icon, label, detail }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="footer-social-link">
                    <span className="footer-social-icon"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="footer-social-copy"><strong>{label}</strong><small>{detail}</small></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-visit">
            <h2 className="footer-heading">Visit Us</h2>
            <address className="footer-address">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{CAFE_INFO.addressLine1}<br />{CAFE_INFO.addressLine2}</span>
            </address>
            <a href={`tel:+${CAFE_INFO.whatsappNumber}`} className="footer-contact-link">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> {CAFE_INFO.phoneDisplay}
            </a>
            <a href={`${homePrefix}#location`} className="footer-contact-link">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" /> View opening hours
            </a>
            <a href={CAFE_INFO.mapsQueryUrl} target="_blank" rel="noopener noreferrer" className="footer-directions">
              Get Directions <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {CAFE_INFO.name} by Raju Neta.</p>
          <nav aria-label="Guest information" className="footer-legal-links">
            <a href={PAGE_PATHS.faq} aria-current={page === 'faq' ? 'page' : undefined}>FAQs</a>
            <a href={PAGE_PATHS.privacy} aria-current={page === 'privacy' ? 'page' : undefined}>Privacy Policy</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
