import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
const pages: Record<string, [string, string]> = {
  "/": [
    "Real Estate Agents in Vikarabad | AYZORA ESTATES",
    "Buy or sell property in Vikarabad district, Telangana. Contact AYZORA ESTATES for assistance with residential plots, agricultural land, farmhouses and houses."
  ],
  "/buy-property": [
    "Buy Property in Vikarabad | AYZORA ESTATES",
    "Share your requirements for plots, farmland, farmhouses or homes in Vikarabad district. Contact our local real estate team."
  ],
  "/sell-property": [
    "Sell Property in Vikarabad | AYZORA ESTATES",
    "Submit your plot, farmland, farmhouse or house details to AYZORA ESTATES for assistance with buyer enquiries in Vikarabad district."
  ],
  "/about": [
    "About Our Real Estate Agency | AYZORA ESTATES",
    "Learn about AYZORA ESTATES and our focus on connecting property buyers and sellers across Vikarabad district, Telangana."
  ],
  "/contact": [
    "Contact Real Estate Agents in Vikarabad | AYZORA ESTATES",
    "Contact AYZORA ESTATES for property enquiries in Vikarabad district. Call, WhatsApp or submit your requirements online."
  ],
  "/privacy-policy": [
    "Privacy Policy | AYZORA ESTATES",
    "Learn how AYZORA ESTATES handles information submitted through property and contact enquiry forms."
  ]
};
export function PublicSeo() {
  const { pathname } = useLocation();
  const { businessSettings } = useSiteData();
  useEffect(() => {
    const route = pathname.replace(/\/$/, '') || '/';
    const page = pages[route];
    const [title, description] = page ?? ['Page Not Found | AYZORA ESTATES', 'This page is unavailable.'];
    const previousTitle = document.title;
    document.title = title;
    const restore: (() => void)[] = [];
    function setMeta(attr: string, key: string, value: string) {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (el) { const old = el.content; const existing = el; restore.push(() => { existing.content = old; }); }
      else { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); const added = el; restore.push(() => added.remove()); }
      el.content = value;
    }
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    if (page) {
      const canonicalUrl = "https://ayzora-real-estate.ayzoraestates.workers.dev" + route;
      document.head.querySelectorAll("link[rel=canonical]").forEach(el => el.remove());
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = canonicalUrl;
      document.head.appendChild(canonical);
      restore.push(() => canonical.remove());
      setMeta("property", "og:url", canonicalUrl);
    }
    if (!page) setMeta('name', 'robots', 'noindex, follow');
    if (route === '/') {
      const schema = document.createElement('script');
      schema.type = 'application/ld+json';
      schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: businessSettings.brandName, telephone: businessSettings.phoneDisplay, areaServed: { '@type': 'AdministrativeArea', name: 'Vikarabad District, Telangana, India' }, description });
      document.head.appendChild(schema);
      restore.push(() => schema.remove());
    }
    return () => { restore.reverse().forEach(fn => fn()); document.title = previousTitle; };
  }, [pathname, businessSettings]);
  return null;
}
