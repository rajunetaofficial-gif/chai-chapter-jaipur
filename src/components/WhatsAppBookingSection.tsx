import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  MessageCircle,
  NotebookPen,
  PartyPopper,
  Phone,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { PAGE_PATHS } from '../sitePages';
import { ResponsivePhoto } from './ResponsivePhoto';

const FLOOR_OPTIONS = [
  { value: 'Ground Floor — Edison Courtyard Patio', label: 'Ground Floor', detail: 'Edison Courtyard Patio' },
  { value: 'First Floor — Private Lounge & Banquet', label: 'First Floor', detail: 'Private Lounge & Banquet' },
  { value: 'Second Floor — Starlight Rooftop Café', label: 'Rooftop', detail: 'Second Floor · Starlight Café' },
] as const;

const OCCASIONS = ['Kitty Party', 'Birthday Party', 'Anniversary', 'Private Space', 'Others'] as const;
const MAX_NAME_LENGTH = 80;
const MAX_NOTES_LENGTH = 500;
const MAX_PHONE_LENGTH = 17;

function bookingText(value: string, maxLength: number) {
  // Preserve international names and ordinary punctuation while preventing
  // hidden control characters or extra lines from changing the request fields.
  return Array.from(value.normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/gu, ' ')
    .trim()).slice(0, maxLength).join('');
}

const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const totalMinutes = index * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours < 12 ? 'AM' : 'PM';
  const displayHours = hours % 12 || 12;
  return {
    value: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    label: `${String(displayHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`,
    technical: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
  };
});

function toLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createDateOptions(startDate: Date, count = 180) {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return Array.from({ length: count }, (_, offset) => {
    const optionDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + offset);
    const formattedDate = formatter.format(optionDate);
    return {
      value: toLocalISODate(optionDate),
      displayDate: formattedDate.replace(/,/g, ''),
      label: `${offset === 0 ? 'Today · ' : offset === 1 ? 'Tomorrow · ' : ''}${formattedDate}`,
    };
  });
}

function SelectShell({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  return (
    <div className="booking-select-shell">
      <span className="booking-field-icon" aria-hidden="true">{icon}</span>
      {children}
      <ChevronDown className="booking-select-chevron" aria-hidden="true" />
    </div>
  );
}

function PreviewDetail({ label, value, icon, wide = false }: { label: string; value: string; icon: ReactNode; wide?: boolean }) {
  return (
    <div className={`booking-preview-detail${wide ? ' booking-preview-detail--wide' : ''}`}>
      <span className="booking-preview-detail-icon" aria-hidden="true">{icon}</span>
      <span className="min-w-0">
        <span className="booking-preview-detail-label">{label}</span>
        <span className="booking-preview-detail-value">{value}</span>
      </span>
    </div>
  );
}

export interface WhatsAppBookingSectionProps {
  selectedFloor?: string;
  onFloorChange?: (floor: string) => void;
}

export function WhatsAppBookingSection({ selectedFloor, onFloorChange }: WhatsAppBookingSectionProps) {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => toLocalISODate(today), [today]);
  const dateOptions = useMemo(() => createDateOptions(today), [today]);

  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [internalFloor, setInternalFloor] = useState<string>(FLOOR_OPTIONS[2].value);
  const floor = selectedFloor ?? internalFloor;
  const setFloor = (value: string) => {
    setInternalFloor(value);
    onFloorChange?.(value);
  };
  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState(todayISO);
  const [timeSlot, setTimeSlot] = useState('20:00');
  const [occasion, setOccasion] = useState<(typeof OCCASIONS)[number]>('Kitty Party');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const root = document.documentElement;
    const syncVisibility = () => {
      const { top, bottom } = section.getBoundingClientRect();
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      root.toggleAttribute('data-booking-in-view', top < viewportHeight && bottom > 0);
    };
    const observer = new IntersectionObserver(syncVisibility);
    observer.observe(section);
    syncVisibility();
    window.addEventListener('resize', syncVisibility, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncVisibility);
      root.removeAttribute('data-booking-in-view');
    };
  }, []);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const syncField = (element: EventTarget | null) => {
      if (!(element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement)) return;
      const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
      const isInvalid = supportsUserInvalid ? element.matches(':user-invalid') : !element.validity.valid;
      element.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      const errorId = element.dataset.error;
      if (!errorId) return;
      const describedBy = (element.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (isInvalid) describedBy.push(errorId);
      if (describedBy.length) element.setAttribute('aria-describedby', describedBy.join(' '));
      else element.removeAttribute('aria-describedby');
    };

    const onBlur = (event: Event) => syncField(event.target);
    const onInput = (event: Event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute('aria-invalid')) syncField(event.target);
    };
    const onInvalid = (event: Event) => syncField(event.target);

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('invalid', onInvalid, true);
    return () => {
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, []);

  const floorMeta = FLOOR_OPTIONS.find((option) => option.value === floor) ?? FLOOR_OPTIONS[2];
  const dateLabel = dateOptions.find((option) => option.value === date)?.label ?? date;
  const timeMeta = TIME_OPTIONS.find((option) => option.value === timeSlot) ?? TIME_OPTIONS[40];
  const occasionLabel = occasion === 'Others' ? 'Other occasion' : occasion;
  const normalizedName = bookingText(guestName, MAX_NAME_LENGTH);
  const normalizedPhone = bookingText(phone, MAX_PHONE_LENGTH).replace(/ /g, '');
  const normalizedNotes = bookingText(notes, MAX_NOTES_LENGTH);
  const cleanName = normalizedName || 'Your name';
  const cleanPhone = bookingText(phone, MAX_PHONE_LENGTH) || 'Mobile number';

  const formattedMessage = useMemo(() => {
    const messageName = normalizedName || 'Guest';
    const messagePhone = normalizedPhone || 'Not specified';
    const messageOccasion = occasion === 'Others' ? `Other — ${normalizedNotes || 'Details to be shared'}` : occasion;
    const specialRequest = occasion !== 'Others' && normalizedNotes ? `\n*Special request:* ${normalizedNotes}` : '';

    return [
      `*CHAI CHAPTER · RESERVATION REQUEST*`,
      `────────────────────`,
      `*Guest:* ${messageName}`,
      `*Contact:* ${messagePhone}`,
      `*Space:* ${floorMeta.label} — ${floorMeta.detail}`,
      `*Guests:* ${guests}`,
      `*Day & Date:* ${dateLabel}`,
      `*Time:* ${timeMeta.label} (${timeMeta.technical})`,
      `*Occasion:* ${messageOccasion}${specialRequest}`,
      `────────────────────`,
      `Please confirm availability for this reservation. Thank you.`,
    ].join('\n');
  }, [dateLabel, floorMeta, guests, normalizedName, normalizedNotes, normalizedPhone, occasion, timeMeta]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      (form.querySelector(':invalid') as HTMLElement | null)?.focus();
      setStatusMessage('Please complete the highlighted detail before continuing.');
      return;
    }

    if (normalizedName.length < 2 || /[<>]/.test(normalizedName)) {
      form.querySelector<HTMLInputElement>('#guest-name')?.focus();
      setStatusMessage('Please enter a valid guest name.');
      return;
    }
    if (!/^(?:\+91)?[6-9]\d{9}$/.test(normalizedPhone)) {
      form.querySelector<HTMLInputElement>('#guest-phone')?.focus();
      setStatusMessage('Please enter a valid mobile number.');
      return;
    }
    if (!FLOOR_OPTIONS.some(option => option.value === floor) ||
        !dateOptions.some(option => option.value === date) || date < toLocalISODate() ||
        !TIME_OPTIONS.some(option => option.value === timeSlot) || !OCCASIONS.includes(occasion) ||
        !Number.isInteger(guests) || guests < 1 || guests > 40) {
      setStatusMessage('Please choose valid reservation details before continuing.');
      return;
    }
    if (occasion === 'Others' && normalizedNotes.length < 3) {
      form.querySelector<HTMLTextAreaElement>('#special-notes')?.focus();
      setStatusMessage('Please describe your occasion.');
      return;
    }

    const whatsappUrl = new URL(`https://wa.me/${CAFE_INFO.whatsappNumber}`);
    whatsappUrl.searchParams.set('text', formattedMessage);
    setStatusMessage('Opening WhatsApp with your reservation request…');
    const whatsappWindow = window.open('', '_blank');
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      whatsappWindow.location.href = whatsappUrl.href;
    } else {
      window.location.assign(whatsappUrl.href);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setStatusMessage('Reservation request copied to your clipboard.');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setStatusMessage('Copy was blocked. You can still send the request directly on WhatsApp.');
    }
  };

  return (
    <section ref={sectionRef} id="reserve" style={{ backgroundColor: 'var(--bg-section-alt)' }} className="booking-section relative scroll-mt-20 border-t border-[var(--border-subtle)] py-12 transition-colors duration-500 sm:py-14">
      <div className="rail-container">
        <header className="booking-header mx-auto mb-7 max-w-3xl text-center sm:mb-8">
          <span className="hidden items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-[var(--accent)] uppercase sm:inline-flex sm:text-xs">
            <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" /> Instant WhatsApp Concierge
          </span>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">Reserve Your Table</h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            <span className="sm:hidden">Choose your visit and request on WhatsApp.</span>
            <span className="hidden sm:inline">Choose your space, day, time and occasion. Your polished request is prepared instantly for our booking desk.</span>
          </p>
        </header>

        <div className="booking-console grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="reserve-form-heading" className="booking-form glass-luxury rounded-[1.75rem] p-5 sm:p-6 lg:col-span-7">
            <div className="booking-form-heading flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[var(--accent)] uppercase">Reservation details</p>
                <h3 id="reserve-form-heading" className="font-display mt-0.5 text-2xl font-bold text-[var(--text-primary)]">Guest &amp; Table</h3>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)] sm:inline-flex">
                <Sparkles className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" /> Live preview
              </span>
            </div>

            <div className="booking-contact-grid mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="booking-field">
                <label htmlFor="guest-name" className="booking-label">Full name <span aria-hidden="true">*</span></label>
                <div className="booking-input-shell">
                  <UserRound className="booking-field-icon" aria-hidden="true" />
                  <input id="guest-name" name="guestName" type="text" required minLength={2} maxLength={MAX_NAME_LENGTH} autoComplete="name" placeholder="Your name" value={guestName} onChange={(event) => setGuestName(event.target.value.slice(0, MAX_NAME_LENGTH))} data-error="guest-name-error" aria-invalid="false" className="booking-control" />
                </div>
                <span id="guest-name-error" className="field-error items-center gap-1.5 text-xs text-red-500">Please enter at least 2 characters.</span>
              </div>

              <div className="booking-field">
                <label htmlFor="guest-phone" className="booking-label"><span className="sm:hidden">Mobile number</span><span className="hidden sm:inline">WhatsApp / Mobile</span> <span aria-hidden="true">*</span></label>
                <div className="booking-input-shell">
                  <Phone className="booking-field-icon" aria-hidden="true" />
                  <input id="guest-phone" name="guestPhone" type="tel" required inputMode="numeric" autoComplete="tel" pattern="(?:[+]91[ ]?)?[6-9](?:[ ]?[0-9]){9}" maxLength={MAX_PHONE_LENGTH} placeholder="9829012345" value={phone} onChange={(event) => setPhone(event.target.value.slice(0, MAX_PHONE_LENGTH))} data-error="guest-phone-error" aria-invalid="false" className="booking-control" />
                </div>
                <span id="guest-phone-error" className="field-error items-center gap-1.5 text-xs text-red-500">Enter a valid 10-digit Indian number.</span>
              </div>
            </div>

            <div className="booking-schedule-grid mt-3.5">
              <div className="booking-field">
                <label htmlFor="booking-floor" className="booking-label">Choose floor</label>
                <SelectShell icon={<Building2 className="h-4 w-4" />}>
                  <select id="booking-floor" name="floor" value={floor} onChange={(event) => setFloor(event.target.value)} className="booking-control booking-select">
                    {FLOOR_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </SelectShell>
              </div>

              <div className="booking-field">
                <label htmlFor="reserve-date" className="booking-label">Day &amp; date</label>
                <SelectShell icon={<CalendarDays className="h-4 w-4" />}>
                  <select id="reserve-date" name="date" value={date} onChange={(event) => setDate(event.target.value)} className="booking-control booking-select">
                    {dateOptions.map((option) => <option key={option.value} value={option.value}>{option.displayDate}</option>)}
                  </select>
                </SelectShell>
              </div>

              <div className="booking-field">
                <label htmlFor="reserve-time" className="booking-label">Time · 24 hours</label>
                <SelectShell icon={<Clock3 className="h-4 w-4" />}>
                  <select id="reserve-time" name="time" value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} className="booking-control booking-select">
                    {TIME_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.technical}</option>)}
                  </select>
                </SelectShell>
              </div>
            </div>

            <div className="booking-extras-grid mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-12">
              <div className="booking-field sm:col-span-4">
                <label htmlFor="occasion-select" className="booking-label">Occasion</label>
                <SelectShell icon={<PartyPopper className="h-4 w-4" />}>
                  <select id="occasion-select" name="occasion" value={occasion} onChange={(event) => setOccasion(event.target.value as (typeof OCCASIONS)[number])} className="booking-control booking-select">
                    {OCCASIONS.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </SelectShell>
              </div>

              <div className="booking-field sm:col-span-3">
                <span className="booking-label">Guests</span>
                <div className="booking-guest-control">
                  <button type="button" onClick={() => setGuests((count) => Math.max(1, count - 1))} aria-label="Decrease guests">−</button>
                  <span><Users className="h-4 w-4" aria-hidden="true" /><strong>{guests}</strong></span>
                  <button type="button" onClick={() => setGuests((count) => Math.min(40, count + 1))} aria-label="Increase guests">+</button>
                </div>
              </div>

              <div className="booking-field booking-notes-field sm:col-span-5">
                <label htmlFor="special-notes" className="booking-label">
                  {occasion === 'Others' ? 'Tell us your occasion' : 'Special notes'}
                  {occasion === 'Others' ? <span aria-hidden="true"> *</span> : <span className="normal-case"> · Optional</span>}
                </label>
                <div className="booking-input-shell">
                  <NotebookPen className="booking-field-icon" aria-hidden="true" />
                  <textarea id="special-notes" name="notes" rows={2} required={occasion === 'Others'} minLength={occasion === 'Others' ? 3 : undefined} maxLength={MAX_NOTES_LENGTH} placeholder={occasion === 'Others' ? 'Write your occasion or request…' : 'Cake, décor, preferred table…'} value={notes} onChange={(event) => setNotes(event.target.value.slice(0, MAX_NOTES_LENGTH))} data-error="booking-notes-error" aria-invalid="false" className="booking-control booking-notes" />
                </div>
                <span id="booking-notes-error" className="field-error items-center gap-1.5 text-xs text-red-500">Please describe your occasion.</span>
              </div>
            </div>

            <div className="booking-actions mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button type="submit" className="booking-submit-button" aria-label="Request table on WhatsApp"><MessageCircle className="h-5 w-5" aria-hidden="true" /><span className="sm:hidden">Request on WhatsApp</span><span className="hidden sm:inline">Request Table on WhatsApp</span></button>
              <button type="button" onClick={handleCopy} className="booking-copy-button" aria-label={copied ? 'Reservation request copied' : 'Copy reservation request'}>
                {copied ? <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" /> : <Copy className="h-4 w-4" />}
                <span className="sm:hidden">{copied ? 'Copied' : 'Copy'}</span><span className="hidden sm:inline">{copied ? 'Copied' : 'Copy request'}</span>
              </button>
            </div>

            <div className="booking-form-footnote mt-3 flex flex-col justify-between gap-2 text-[10px] leading-relaxed text-[var(--text-secondary)] sm:flex-row sm:items-center">
              <p>Request only—our desk confirms final availability. <a href={PAGE_PATHS.privacy} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent)] underline underline-offset-2">Privacy</a></p>
              <p role="status" aria-live="polite" className="font-semibold text-[var(--accent)]">{statusMessage}</p>
            </div>
          </form>

          <aside className="booking-preview-panel glass-luxury rounded-[1.75rem] p-5 sm:p-6 lg:col-span-5" aria-label="Reservation request preview" data-expanded={previewOpen}>
            <button type="button" className="booking-preview-toggle" aria-expanded={previewOpen} aria-controls="booking-preview-content" onClick={() => setPreviewOpen((open) => !open)}>
              <span className="booking-preview-toggle-icon"><CalendarCheck className="h-4 w-4" aria-hidden="true" /></span>
              <span className="booking-preview-toggle-copy"><strong>Reservation preview</strong><small>{guests} {guests === 1 ? 'guest' : 'guests'} · {timeMeta.technical} · {floorMeta.label}</small></span>
              <ChevronDown className="booking-preview-toggle-chevron" aria-hidden="true" />
            </button>
            <div id="booking-preview-content" className="booking-preview-content">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="booking-brand-emblem">
                    <ResponsivePhoto src="/images/raju-neta-gold.webp" sizes="(max-width: 639px) 32px, 43px" alt="" className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-[0.08em] text-[var(--text-primary)] uppercase"><span className="sm:hidden">Booking desk</span><span className="hidden truncate sm:block">Chai Chapter Booking Desk</span></p>
                    <p className="text-xs font-medium text-[var(--accent)]">{CAFE_INFO.phoneDisplay}</p>
                  </div>
                </div>
                <span className="booking-online-badge"><span /> Online</span>
              </div>

              <div className="booking-preview-card">
                <div className="booking-preview-card-topline"><span>Reservation request</span><span>CC · {String(guests).padStart(2, '0')}</span></div>
                <div className="booking-preview-guest">
                  <div className="booking-preview-monogram">{guestName.trim().charAt(0).toUpperCase() || 'C'}</div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-bold text-[var(--text-primary)]">{cleanName}</p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">{cleanPhone}</p>
                  </div>
                  <span className="booking-preview-confirmation">Awaiting confirmation</span>
                </div>

                <div className="booking-preview-grid">
                  <PreviewDetail label="Space" value={`${floorMeta.label} · ${floorMeta.detail}`} icon={<Building2 className="h-4 w-4" />} wide />
                  <PreviewDetail label="Day & date" value={dateLabel} icon={<CalendarDays className="h-4 w-4" />} />
                  <PreviewDetail label="Arrival" value={`${timeMeta.label} · ${timeMeta.technical}`} icon={<Clock3 className="h-4 w-4" />} />
                  <PreviewDetail label="Guests" value={`${guests} ${guests === 1 ? 'Guest' : 'Guests'}`} icon={<Users className="h-4 w-4" />} />
                  <PreviewDetail label="Occasion" value={occasionLabel} icon={<PartyPopper className="h-4 w-4" />} />
                </div>

                {normalizedNotes && (
                  <div className="booking-preview-note"><NotebookPen className="h-4 w-4" aria-hidden="true" /><p><span>{occasion === 'Others' ? 'Occasion details' : 'Special note'}</span>{normalizedNotes}</p></div>
                )}

                <div className="booking-preview-footer">
                  <div className="flex items-center gap-2">
                    <div className="booking-brand-emblem">
                      <ResponsivePhoto src="/images/raju-neta-gold.webp" sizes="(max-width: 639px) 32px, 43px" alt="" className="h-full w-full object-contain" />
                    </div>
                    <div><strong>Chai Chapter Jaipur</strong><span>Sirsi Road · By Raju Neta</span></div>
                  </div>
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </div>
              </div>

              <p className="mt-3 text-center text-[10px] leading-relaxed text-[var(--text-secondary)]">
                This elegant preview updates live. WhatsApp receives the same details in a clean, readable format.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
