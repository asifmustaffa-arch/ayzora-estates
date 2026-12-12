
import type { Bindings } from './auth';

const origin = 'https://ayzora-real-estate.ayzoraestates.workers.dev';

const pages: Record<string, [string, string]> = {
  '/': [
    'Real Estate Agents in Vikarabad | AYZORA ESTATES',
    'Buy or sell property in Vikarabad district, Telangana. Contact AYZORA ESTATES for assistance with residential plots, agricultural land, farmhouses and houses.'
  ],
  '/buy-property': [
    'Buy Property in Vikarabad | AYZORA ESTATES',
    'Share your requirements for plots, farmland, farmhouses or homes in Vikarabad district. Contact our local real estate team.'
  ],
  '/sell-property': [
    'Sell Property in Vikarabad | AYZORA ESTATES',
    'Submit your plot, farmland, farmhouse or house details to AYZORA ESTATES for assistance with buyer enquiries in Vikarabad district.'
  ],
  '/about': [
    'About Our Real Estate Agency | AYZORA ESTATES',
    'Learn about AYZORA ESTATES and our focus on connecting property buyers and sellers across Vikarabad district, Telangana.'
  ],
  '/contact': [
    'Contact Real Estate Agents in Vikarabad | AYZORA ESTATES',
    'Contact AYZORA ESTATES for property enquiries in Vikarabad district. Call, WhatsApp or submit your requirements online.'
  ],
  '/privacy-policy': [
    'Privacy Policy | AYZORA ESTATES',
    'Learn how AYZORA ESTATES handles information submitted through property and contact enquiry forms.'
  ]
};

export async function serveSeoPage(
  request: Request,
  env: Bindings
): Promise<Response> {
  const url = new URL(request.url);
  const route = url.pathname.replace(/\/+$/, '') || '/';
  const page = Object.hasOwn(pages, route) ? pages[route] : undefined;

  const isAdmin = route === '/admin' || route.startsWith('/admin/');

  const response = await env.ASSETS.fetch(
    new Request(new URL('/', url.origin), {
      method: 'GET'
    })
  );

  if (!response.ok) return response;

  const headers = new Headers(response.headers);
  headers.delete('Content-Length');
  headers.delete('ETag');
  headers.delete('Content-Encoding');
  headers.set('Cache-Control', 'no-cache');

  if (isAdmin || !page) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  if (isAdmin) {
    headers.set('Cache-Control', 'no-store');
  }

  const [title, description] = page ?? [
    isAdmin ? 'Admin | AYZORA ESTATES' : 'Page Not Found | AYZORA ESTATES',
    isAdmin ? 'Administrator portal.' : 'This page is unavailable.'
  ];

  const canonical = origin + route;

  const rewriter = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title);
      }
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', description);
      }
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', title);
      }
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', description);
      }
    })
    .on('head', {
      element(el) {
        if (page) {
          el.append(
            `<link rel="canonical" href="${canonical}">` +
            `<meta property="og:url" content="${canonical}">`,
            { html: true }
          );
        } else {
          el.append(
            '<meta name="robots" content="noindex, nofollow">',
            { html: true }
          );
        }
      }
    });

  return rewriter.transform(
    new Response(response.body, {
      status: page || isAdmin ? 200 : 404,
      headers
    })
  );
}
