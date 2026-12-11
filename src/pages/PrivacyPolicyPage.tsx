import { Container } from '../components/ui/Container';
import { useSiteData } from '../context/SiteDataContext';

export function PrivacyPolicyPage() {
  const { businessSettings } = useSiteData();
  return (
    <section className="py-12 sm:py-16 bg-ivory">
      <Container className="max-w-3xl">
        <div className="rounded-2xl border border-ivory-border bg-white p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-ivory-border pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
              Legal & Data Care
            </p>
            <h1 className="text-3xl font-semibold text-charcoal">Privacy Policy</h1>
            <p className="text-xs text-charcoal-muted">
              Applies to {businessSettings.brandName} - Vikarabad District, Telangana
            </p>
          </div>

          <div className="space-y-4 text-sm text-charcoal-soft leading-relaxed">
            <h2 className="text-lg font-semibold text-charcoal">1. Browse Without Registration</h2>
            <p>
              Visitors can explore our property services without creating an account or signing in.
            </p>

            <h2 className="text-lg font-semibold text-charcoal">2. Enquiry & Site Visit Information</h2>
            <p>
              When you voluntarily submit a contact, buyer enquiry, or property-selling form, we collect only the details you provide (such as name, phone number, preferred date, and property notes) strictly to respond to your real estate enquiry.
            </p>

            <h2 className="text-lg font-semibold text-charcoal">3. External Links (WhatsApp & Google Maps)</h2>
            <p>
              Clicking WhatsApp or Google Maps links opens those external services directly. We do not sell, rent, or distribute your contact information to unrelated third-party brokers or ad networks.
            </p>

            <h2 className="text-lg font-semibold text-charcoal">4. Contact Regarding Your Data</h2>
            <p>
              To request access, correction or deletion of your enquiry information, contact us at <a href={businessSettings.phoneHref} className="underline">{businessSettings.phoneDisplay}</a>.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
