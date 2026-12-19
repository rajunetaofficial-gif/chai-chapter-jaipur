import { MessageCircle } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';

export function FloatingWhatsAppPill({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  return (
    <a
      href={`https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
        'Hello Chai Chapter Jaipur! I would like to inquire about booking a table.'
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Quick chat on WhatsApp with Chai Chapter Jaipur"
      className={`floating-whatsapp-pill fixed right-5 bottom-5 z-40 inline-flex h-13 items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] px-4 text-xs font-bold tracking-wider text-[var(--text-primary)] shadow-xl backdrop-blur-xl transition hover:scale-105 hover:border-[#25D366]${hideOnMobile ? ' floating-whatsapp-pill--hero' : ''}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#08783f] text-white">
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="hidden sm:inline">WhatsApp Desk</span>
    </a>
  );
}
