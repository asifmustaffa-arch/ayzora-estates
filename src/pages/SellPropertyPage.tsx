import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonAnchor } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PROPERTY_CATEGORIES } from '../data/siteConfig';
import { ALL_MANDAL_NAMES, getVillagesByMandal } from '../data/vikarabadGeo';
import { buildGeneralWhatsAppUrl } from '../utils/contactLinks';

import { useSiteData } from '../context/SiteDataContext';

export function SellPropertyPage() {
  const { addEnquiry, businessSettings } = useSiteData();
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [mandal, setMandal] = useState(ALL_MANDAL_NAMES[0]);
  const [village, setVillage] = useState('');
  const [category, setCategory] = useState(PROPERTY_CATEGORIES[0].slug);
  const [areaText, setAreaText] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const suggestedVillages = getVillagesByMandal(mandal);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError('');
    if (!ownerName.trim() || !phone.trim()) return;
    setSending(true);
    try {
    await addEnquiry({customerName: ownerName, phone, message: `Sell property: ${category}; Mandal: ${mandal}; Village: ${village}; Area: ${areaText}; Expected price: ${expectedPrice}; Notes: ${notes}`});
    setSubmitted(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Submission failed. Please retry.'); } finally { setSending(false); }
  }

  const inputClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/60 px-3.5 py-2.5 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <section className="py-12 sm:py-16 bg-ivory">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Badge tone="gold">Owner Property Submission</Badge>
            <h1 className="text-3xl sm:text-4xl font-semibold text-charcoal leading-tight">
              Sell Your Property in Vikarabad District
            </h1>
            <p className="text-sm sm:text-base text-charcoal-soft leading-relaxed">
              Share basic details of your residential plot, agricultural land, farmhouse, house or villa within Vikarabad district. We can help coordinate buyer enquiries and site visits.
            </p>

            <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-3">
              <h2 className="text-base font-semibold text-forest-900">What Helps Us Understand Your Property</h2>
              <ul className="space-y-2.5 text-sm text-charcoal-soft">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                  <span>Exact Mandal, Village, and nearest main road landmark</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                  <span>Plot extent (Sq. Yards / Acres / Sq. Ft.) & road width</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                  <span>Approval status (DTCP, Patta Passbook, NALA, Municipal)</span>
                </li>
              </ul>

              <div className="pt-2">
                <ButtonAnchor
                  href={buildGeneralWhatsAppUrl(
                    'Hello, I am an owner looking to sell my property in Vikarabad district.',
                    businessSettings,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="md"
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4 text-forest-900" />
                  <span>Or Share Details on WhatsApp</span>
                </ButtonAnchor>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-ivory-border bg-white p-6 sm:p-8 shadow-xs">
              <h2 className="text-xl font-semibold text-charcoal">Property Details Form</h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Your details will be sent to our team.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-forest-700/25 bg-forest-50 p-6 space-y-3">
                  <p className="font-semibold text-forest-900">
                    Property details received
                  </p>
                  <p className="text-sm text-charcoal-soft">
                    Thank you, {ownerName}. Your {mandal} mandal property submission has been received.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setOwnerName('');
                      setPhone('');
                      setVillage('');
                      setAreaText('');
                      setExpectedPrice('');
                      setNotes('');
                    }}
                  >
                    Submit Another Property
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Owner Name *</span>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Full name"
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Mobile / WhatsApp *</span>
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

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Mandal *</span>
                      <select
                        value={mandal}
                        onChange={(e) => setMandal(e.target.value)}
                        className={inputClass}
                      >
                        {ALL_MANDAL_NAMES.map((m) => (
                          <option key={m} value={m}>
                            {m} Mandal
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Village / Locality</span>
                      <input
                        type="text"
                        list="vikarabad-villages"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Select or type village"
                        className={inputClass}
                      />
                      <datalist id="vikarabad-villages">
                        {suggestedVillages.map((v) => (
                          <option key={v} value={v} />
                        ))}
                      </datalist>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Property Type</span>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as typeof category)}
                        className={inputClass}
                      >
                        {PROPERTY_CATEGORIES.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Extent / Area</span>
                      <input
                        type="text"
                        value={areaText}
                        onChange={(e) => setAreaText(e.target.value)}
                        placeholder="e.g. 240 Sq. Yards / 2 Acres"
                        className={inputClass}
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-charcoal-soft">Expected Price</span>
                      <input
                        type="text"
                        value={expectedPrice}
                        onChange={(e) => setExpectedPrice(e.target.value)}
                        placeholder="e.g. ₹35 Lakhs"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-charcoal-soft">
                      Additional Details (Road width, Facing, Approval)
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Describe road access, survey/layout approval, borewell/fencing if farmland..."
                      className={inputClass}
                    />
                  </label>

                  {error && <p role="alert" className="text-red-700">{error}</p>}
                  <Button disabled={sending} type="submit" variant="primary" size="lg">
                    Submit Property Details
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
