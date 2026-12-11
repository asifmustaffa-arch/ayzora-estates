import { useEffect } from 'react';

/**
 * Applies `noindex, nofollow, noarchive` robots meta directives whenever
 * an admin route (/admin or /admin/login) is rendered.
 */
export function AdminNoIndexMeta() {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const previousContent = meta?.getAttribute('content') ?? null;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }

    meta.setAttribute('content', 'noindex, nofollow, noarchive');

    return () => {
      if (!meta) return;
      if (created) {
        meta.remove();
      } else if (previousContent !== null) {
        meta.setAttribute('content', previousContent);
      } else {
        meta.removeAttribute('content');
      }
    };
  }, []);

  return null;
}
