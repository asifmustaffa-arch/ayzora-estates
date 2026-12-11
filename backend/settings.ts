import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { findSession, type Bindings } from './auth';
import { SAMPLE_BUSINESS_SETTINGS, SAMPLE_HERO_BANNER } from '../src/data/siteConfig';
const settings = new Hono<{ Bindings: Bindings }>();
const defaults = { business: SAMPLE_BUSINESS_SETTINGS, hero: SAMPLE_HERO_BANNER };
function text(value: unknown, max: number, required = true): string {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw new Error('Invalid settings field.');
  return value.trim();
}
function social(value: unknown, domains: string[]) {
  const s = text(value, 500, false); if (!s) return s;
  const u = new URL(s); if (u.protocol !== 'https:' || u.username || u.password || !domains.some(d => u.hostname === d || u.hostname.endsWith('.' + d))) throw new Error('Invalid social link.'); return s;
}
settings.get('/settings', async c => {
  c.header('Cache-Control', 'no-store');
  const row = await c.env.DB.prepare("SELECT value FROM site_settings WHERE key = 'website'").first<{value: string}>();
  return c.json(row ? JSON.parse(row.value) : defaults);
});
settings.put('/admin/settings', async c => {
  c.header('Cache-Control', 'no-store'); c.header('X-Robots-Tag', 'noindex, nofollow');
  const token = getCookie(c, '__Host-vk_admin_session');
  if (!token || !await findSession(c.env, token)) return c.json({error:'Unauthorized.'}, 401);
  if (c.req.header('Origin') !== new URL(c.req.url).origin) return c.json({error:'Invalid request origin.'}, 403);
  let result;
  try {
    const raw = await c.req.text(); if (raw.length > 24000) return c.json({error:'Settings too large.'}, 413);
    const {business:b, hero:h} = JSON.parse(raw);
    const phoneDisplay = text(b.phoneDisplay, 40); const phone = phoneDisplay.replace(/[^+\d]/g,'');
    const whatsappNumber = text(b.whatsappNumber, 15);
    if (!/^\+?[1-9]\d{9,14}$/.test(phone) || !/^[1-9]\d{9,14}$/.test(whatsappNumber)) throw new Error('Invalid phone or WhatsApp number.');
    const email = text(b.email, 254, false); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email.');
    result = {business:{...defaults.business, brandName:text(b.brandName,100), tagline:text(b.tagline,200), phoneDisplay, phoneHref:'tel:'+phone, whatsappNumber, email, officeAddress:text(b.officeAddress,500), officeHours:text(b.officeHours,200), aboutHeadline:text(b.aboutHeadline,200), aboutSummary:text(b.aboutSummary,5000), socialLinks:{facebook:social(b.socialLinks.facebook,['facebook.com']), instagram:social(b.socialLinks.instagram,['instagram.com']), youtube:social(b.socialLinks.youtube,['youtube.com','youtu.be'])}}, hero:{...defaults.hero, eyebrow:text(h.eyebrow,100), headline:text(h.headline,200), subheadline:text(h.subheadline,2000)}};
  } catch (e) { return c.json({error:e instanceof Error ? e.message : 'Invalid settings.'},400); }
  await c.env.DB.prepare("INSERT INTO site_settings (key,value) VALUES ('website',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(result)).run();
  return c.json(result);
});
export default settings;
