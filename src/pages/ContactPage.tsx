import { useState, type FormEvent } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonAnchor } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { useSiteData } from '../context/SiteDataContext';
import { buildGeneralWhatsAppUrl } from '../utils/contactLinks';

export function ContactPage() {
  const { businessSettings, addEnquiry } = useSiteData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError('');
    if (!name.trim() || !phone.trim()) return;
    setSending(true);
    try {
    await addEnquiry({
      customerName: name,
      phone,
      message: message || 'General enquiry from Contact page',
    });
    setSubmitted(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Submission failed. Please retry.'); } finally { setSending(false); }
  }

  const inputClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/60 px-3.5 py-2.5 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <section className="py-12 sm:py-16 bg-ivory">
      <Container>
        <div className="max-w-2xl space-y-3">
          <Badge tone="gold">Office Contact</Badge>
          <h1 className="text-3xl sm:text-4xl font-semibold text-charcoal">
            Contact {businessSettings.brandName}
          </h1>
          <p className="text-sm sm:text-base text-charcoal-soft">
            Reach out for property availability, mandal-specific guidance, or weekend site inspections across Vikarabad district.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-5 shadow-xs">
              <h2 className="text-xl font-semibold text-charcoal">Contact Our Team</h2>

              <ul className="space-y-4 text-sm text-charcoal-soft">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
                  <div>
                    <p className="font-semibold text-charcoal">Service Area / Contact Address</p>
                    <p className="mt-0.5">{businessSettings.officeAddress}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
                  <div>
                    <p className="font-semibold text-charcoal">Phone</p>
                    <a href={businessSettings.phoneHref} className="hover:text-forest-900">
                      {businessSettings.phoneDisplay}
                    </a>
                  </div>
                </li>
{businessSettings.email.trim() && (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
                  <div>
                    <p className="font-semibold text-charcoal">Email</p>
                    <a href={`mailto:${businessSettings.email}`} className="hover:text-forest-900 break-all">
                      {businessSettings.email}
                    </a>
                  </div>
                </li>
                )}
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
                  <div>
                    <p className="font-semibold text-charcoal">Hours</p>
                    <p>{businessSettings.officeHours}</p>
                  </div>
                </li>
              </ul>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <ButtonAnchor
                  href={buildGeneralWhatsAppUrl(undefined, businessSettings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="md"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400" />
                  <span>WhatsApp Us</span>
                </ButtonAnchor>
                <ButtonAnchor
                  href={businessSettings.officeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="md"
                >
                  <span>View Service Area</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </ButtonAnchor>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-ivory-border bg-white p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-semibold text-charcoal">Send an Enquiry</h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Your details will be sent to our team.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-forest-700/25 bg-forest-50 p-5 space-y-3">
                  <p className="font-semibold text-forest-900">Enquiry received</p>
                  <p className="text-sm text-charcoal-soft">
                    Thank you, {name}. We will contact you about your enquiry.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Full Name *</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Phone / WhatsApp *</span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-charcoal-soft">
                      Requirement (Mandal, Property Type, Budget)
                    </span>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="e.g. Looking for a 200-300 sq yard residential plot near Vikarabad or 2 acres farmland near Dharur..."
                      className={inputClass}
                    />
                  </label>

                  {error && <p role="alert" className="text-red-700">{error}</p>}
                  <Button disabled={sending} type="submit" variant="primary" size="lg">
                    Submit Enquiry
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
