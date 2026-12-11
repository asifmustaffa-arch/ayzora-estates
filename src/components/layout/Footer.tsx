import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { PROPERTY_CATEGORIES } from '../../data/siteConfig';
import { buildGeneralWhatsAppUrl } from '../../utils/contactLinks';
import { Container } from '../ui/Container';

const FEATURED_MANDALS = ['Vikarabad', 'Tandur', 'Parigi', 'Mominpet', 'Dharur', 'Nawabpet', 'Marpalle', 'Kotepally'];

export function Footer() {
  const { businessSettings } = useSiteData();

  return (
    <footer className="border-t border-charcoal/15 bg-charcoal text-ivory">
      <Container className="py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div>
              <p className="font-display text-xl font-bold text-ivory">
                {businessSettings.brandName}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-400">
                Vikarabad District Exclusive
              </p>
            </div>
            <p className="text-sm leading-relaxed text-ivory/75">
              Dedicated to residential plots, agricultural lands, farmhouses, houses and villas across Vikarabad district, Telangana.
            </p>
            <p className="text-xs text-ivory/75">Property illustrations are AI-generated, not actual property photographs.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/buy-property" className="hover:text-gold-400 transition-colors">
                  Buy Property
                </Link>
              </li>
              {PROPERTY_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/buy-property?category=${cat.slug}`}
                    className="hover:text-gold-400 transition-colors"
                  >
                    {cat.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/sell-property" className="hover:text-gold-400 transition-colors">
                  Sell Your Property
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold-400 transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
              Mandals Covered
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-ivory/80">
              {FEATURED_MANDALS.map((mandal) => (
                <li key={mandal}>
                  <Link
                    to={`/buy-property?mandal=${encodeURIComponent(mandal)}`}
                    className="hover:text-gold-400 transition-colors"
                  >
                    {mandal}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 border-t border-ivory/10 pt-4 text-xs text-ivory/70">
              <Link to="/privacy-policy" className="block hover:text-gold-400 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/contact" className="block hover:text-gold-400 transition-colors">
                Contact Office
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
              Office &amp; Enquiries
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{businessSettings.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={businessSettings.phoneHref} className="hover:text-gold-400">
                  {businessSettings.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-gold-400" />
                <a
                  href={buildGeneralWhatsAppUrl(undefined, businessSettings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-400"
                >
                  WhatsApp Property Desk
                </a>
              </li>
              {businessSettings.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${businessSettings.email}`} className="hover:text-gold-400 break-all">
                  {businessSettings.email}
                </a>
              </li>
              )}
              <li className="flex items-start gap-2.5 text-xs text-ivory/65">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{businessSettings.officeHours}</span>
              </li>
            </ul>
            <a
              href={businessSettings.officeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:underline"
            >
              <span>View Service Area in Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {businessSettings.brandName}. Serving Vikarabad District, Telangana.
          </p>
          <p>Residential Plots | Agricultural Lands | Farmhouses | Houses &amp; Villas</p>
        </div>
      </Container>
    </footer>
  );
}
