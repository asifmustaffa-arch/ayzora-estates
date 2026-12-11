import { useEffect, useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { buildGeneralWhatsAppUrl } from '../../utils/contactLinks';
import { Container } from '../ui/Container';

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/buy-property', label: 'Buy Property' },
  { to: '/sell-property', label: 'Sell Property' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { businessSettings } = useSiteData();
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-forest-900 font-semibold' : 'text-charcoal-soft hover:text-forest-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-border bg-ivory/95 backdrop-blur-md">
      <Container>
        <div className="flex h-16 sm:h-18 items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 min-w-0" onClick={() => setMobileOpen(false)}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-ivory shadow-xs">
              <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M5 24L13 11L18 18L22 13L27 24H5Z" fill="#FAF8F3" />
                <circle cx="22.5" cy="8.5" r="2.5" fill="#B8934A" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-base sm:text-lg font-bold text-charcoal truncate">
                  {businessSettings.brandName}
                </span>
                {businessSettings.isSampleBrand ? (
                  <span className="hidden sm:inline-block rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-600">
                    Sample
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] text-charcoal-muted truncate">Vikarabad District, Telangana</p>
            </div>
          </Link>

          {/* Desktop Public Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Public navigation">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Contact Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <a
              href={businessSettings.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-border bg-white px-3 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-forest-800 hover:text-forest-900"
            >
              <Phone className="h-3.5 w-3.5 text-forest-800" />
              <span className="hidden xl:inline">{businessSettings.phoneDisplay}</span>
              <span className="xl:hidden">Call</span>
            </a>
            <a
              href={buildGeneralWhatsAppUrl(undefined, businessSettings)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-800"
            >
              <MessageCircle className="h-3.5 w-3.5 text-gold-400" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Three-horizontal-line Hamburger Menu (Public Navigation Only) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-ivory-border bg-white text-charcoal transition-colors hover:border-forest-800 lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <span className="flex flex-col items-center justify-center gap-1.5" aria-hidden="true">
                <span className="block h-0.5 w-5 rounded-full bg-charcoal" />
                <span className="block h-0.5 w-5 rounded-full bg-charcoal" />
                <span className="block h-0.5 w-5 rounded-full bg-charcoal" />
              </span>
            )}
          </button>
        </div>
      </Container>

      {/* Responsive Public Mobile Menu */}
      {mobileOpen ? (
        <div
          id="public-mobile-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ivory-border bg-ivory px-4 pb-5 pt-3 shadow-md lg:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile public navigation">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-forest-900 text-ivory'
                      : 'text-charcoal hover:bg-ivory-deep'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-ivory-border pt-4">
            <a
              href={businessSettings.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ivory-border bg-white px-3 py-2.5 text-xs font-semibold text-charcoal"
            >
              <Phone className="h-4 w-4 text-forest-800" />
              <span>Call Now</span>
            </a>
            <a
              href={buildGeneralWhatsAppUrl(undefined, businessSettings)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-forest-900 px-3 py-2.5 text-xs font-semibold text-ivory"
            >
              <MessageCircle className="h-4 w-4 text-gold-400" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
