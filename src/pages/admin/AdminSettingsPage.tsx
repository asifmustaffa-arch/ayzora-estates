import { useRef, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PropertyMediaFrame } from '../../components/ui/PropertyMediaFrame';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';

export function AdminSettingsPage() {
  const { settingsLoading, settingsError } = useSiteData();
  if (settingsLoading) return <p>Loading website settings...</p>;
  if (settingsError) return <p role="alert">{settingsError} Refresh to retry.</p>;
  return <SettingsForm />;
}
function SettingsForm() {
  const {
    businessSettings,
    heroBanner,
    updateWebsiteSettings,
  } = useSiteData();
  const { adminUser } = useAdminAuth();
  const { notify } = useToast();

  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [tagline, setTagline] = useState(businessSettings.tagline);
  const [officeHours, setOfficeHours] = useState(businessSettings.officeHours);

  const [brandName, setBrandName] = useState(businessSettings.brandName);
  const [phoneDisplay, setPhoneDisplay] = useState(businessSettings.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(businessSettings.whatsappNumber);
  const [email, setEmail] = useState(businessSettings.email);
  const [officeAddress, setOfficeAddress] = useState(businessSettings.officeAddress);
  const [aboutHeadline, setAboutHeadline] = useState(businessSettings.aboutHeadline);
  const [aboutSummary, setAboutSummary] = useState(businessSettings.aboutSummary);

  const [facebook, setFacebook] = useState(businessSettings.socialLinks.facebook);
  const [instagram, setInstagram] = useState(businessSettings.socialLinks.instagram);
  const [youtube, setYoutube] = useState(businessSettings.socialLinks.youtube);

  const [heroEyebrow, setHeroEyebrow] = useState(heroBanner.eyebrow);
  const [heroHeadline, setHeroHeadline] = useState(heroBanner.headline);
  const [heroSubheadline, setHeroSubheadline] = useState(heroBanner.subheadline);
  const bannerImageUrl = heroBanner.bannerImageUrl;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true; setSaving(true);
    try {
    const cleanedTel = phoneDisplay.replace(/[^+\d]/g, '');
    await updateWebsiteSettings(
      adminUser,
      {
        ...businessSettings,
        tagline: tagline.trim(),
        officeHours: officeHours.trim(),
        brandName: brandName.trim() || businessSettings.brandName,
        phoneDisplay: phoneDisplay.trim(),
        phoneHref: `tel:${cleanedTel}`,
        whatsappNumber: whatsappNumber.replace(/[^0-9]/g, '') || businessSettings.whatsappNumber,
        email: email.trim(),
        officeAddress: officeAddress.trim(),
        aboutHeadline: aboutHeadline.trim(),
        aboutSummary: aboutSummary.trim(),
        socialLinks: {
          facebook: facebook.trim(),
          instagram: instagram.trim(),
          youtube: youtube.trim(),
        },
      },
      {
        ...heroBanner,
        eyebrow: heroEyebrow.trim(),
        headline: heroHeadline.trim(),
        subheadline: heroSubheadline.trim(),
        bannerImageUrl,
      },
    );
    notify('Website settings saved and updated on public pages.', 'success');
    } catch (error) { notify(error instanceof Error ? error.message : 'Save failed.', 'error'); }
    finally { busy.current = false; setSaving(false); }
  }

  const inputClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">Website Settings</h1>
          <p className="text-sm text-charcoal-soft">
            Edit homepage banner, contact numbers, office address, About Us copy, and social links.
          </p>
        </div>
        <Button type="submit" disabled={saving} variant="primary" size="md">
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </Button>
      </div>

      {/* Homepage Banner */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Homepage Banner</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-charcoal-soft">Eyebrow Tag</span>
              <input
                type="text"
                value={heroEyebrow}
                onChange={(e) => setHeroEyebrow(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-charcoal-soft">Main Headline</span>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-charcoal-soft">Subheadline</span>
              <textarea
                rows={3}
                value={heroSubheadline}
                onChange={(e) => setHeroSubheadline(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <span className="block text-xs font-medium text-charcoal-soft">Hero Banner Image</span>
            <div className="overflow-hidden rounded-xl border border-ivory-border">
              <PropertyMediaFrame
                url={bannerImageUrl}
                alt={heroBanner.bannerImageAlt}
                category="agricultural-land"
                caption="Hero Banner Preview"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <p className="text-xs">Existing static banner retained. Uploads are disabled.</p>
          </div>
        </div>
      </div>

      {/* Business Contact & About Us */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Business Details &amp; About Us</h2>
        <label className="block">Tagline<input className={inputClass} value={tagline} onChange={e => setTagline(e.target.value)} /></label>
        <label className="block">Business hours<input className={inputClass} value={officeHours} onChange={e => setOfficeHours(e.target.value)} /></label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Business / Brand Name</span>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Business Phone Number</span>
            <input
              type="text"
              value={phoneDisplay}
              onChange={(e) => setPhoneDisplay(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">
              WhatsApp Number (with country code, e.g. 9198...)
            </span>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Contact Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-medium text-charcoal-soft">Office Address</span>
            <input
              type="text"
              value={officeAddress}
              onChange={(e) => setOfficeAddress(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-medium text-charcoal-soft">About Us Headline</span>
            <input
              type="text"
              value={aboutHeadline}
              onChange={(e) => setAboutHeadline(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-medium text-charcoal-soft">About Us Content</span>
            <textarea
              rows={3}
              value={aboutSummary}
              onChange={(e) => setAboutSummary(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Social Media Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Facebook URL</span>
            <input
              type="url"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Instagram URL</span>
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">YouTube URL</span>
            <input
              type="url"
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} variant="primary" size="lg">
          <Save className="h-4 w-4" />
          <span>Save All Website Settings</span>
        </Button>
      </div>
    </form>
  );
}
