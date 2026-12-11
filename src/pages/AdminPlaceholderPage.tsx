import { Lock, ShieldAlert } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';

const PLANNED_ADMIN_MODULES = [
  'Dashboard Overview & Inventory Metrics',
  'Add, Edit & Delete Properties',
  'Upload, Replace & Delete Images (WebP Compression)',
  'R2 Media Library & Free-Tier Storage Guard',
  'Homepage Banner Management',
  'Featured Property Management',
  'Customer Enquiries Inbox',
  'Site Visit Requests',
  'Testimonials Manager',
  'Business Settings (Phone, WhatsApp, Address)',
];

export function AdminPlaceholderPage() {
  return (
    <section className="py-14 sm:py-20 bg-ivory">
      <Container className="max-w-3xl">
        <div className="rounded-2xl border border-ivory-border bg-white p-7 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge tone="charcoal">
              <Lock className="h-3.5 w-3.5 text-gold-400" />
              <span>Protected Admin Route</span>
            </Badge>
            <Badge tone="gold">Phase 4 Implementation</Badge>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">
              Admin Dashboard — Reserved for Phase 4
            </h1>
            <p className="text-sm text-charcoal-soft leading-relaxed">
              In Phases 3 and 4, <code className="rounded bg-ivory-deep px-1.5 py-0.5 text-xs">/admin</code> and{' '}
              <code className="rounded bg-ivory-deep px-1.5 py-0.5 text-xs">/api/admin/*</code> will be secured using{' '}
              <strong>Cloudflare Access</strong> JWT verification and backed by Cloudflare D1 + R2 so all edits reflect immediately without redeployment.
            </p>
          </div>

          <div className="rounded-xl border border-ivory-border bg-ivory/70 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
              <ShieldAlert className="h-4 w-4 text-gold-600" />
              <span>Planned Admin Modules</span>
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs sm:text-sm text-charcoal-soft">
              {PLANNED_ADMIN_MODULES.map((mod) => (
                <li key={mod} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-500 shrink-0" />
                  <span>{mod}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/" variant="primary" size="md">
              Return to Public Homepage
            </ButtonLink>
            <ButtonLink to="/properties" variant="outline" size="md">
              View Public Listings
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
