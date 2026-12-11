import { MessageCircle } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { buildGeneralWhatsAppUrl } from '../../utils/contactLinks';

export function WhatsAppFloat() {
  const { businessSettings } = useSiteData();

  return (
    <a
      href={buildGeneralWhatsAppUrl(undefined, businessSettings)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp about Vikarabad properties"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:bottom-5 sm:right-5 z-30 inline-flex h-12 w-12 sm:h-auto sm:w-auto items-center justify-center gap-2.5 rounded-full border border-gold-400/50 bg-forest-900 p-0 sm:px-4 sm:py-3 text-sm font-semibold text-ivory shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-forest-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
    >
      <MessageCircle className="h-5 w-5 text-gold-400" />
      <span className="hidden sm:inline">WhatsApp Enquiry</span>
    </a>
  );
}
