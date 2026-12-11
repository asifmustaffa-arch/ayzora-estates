import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { PROPERTY_IMAGE_CATALOG, AI_IMAGE_DISCLOSURE } from '../../data/propertyImageCatalog';
import { getCategoryLabel } from '../../utils/formatters';
import type { PropertyCategory } from '../../types/property';

export function AdminMediaLibraryPage() {
  const { mediaLibrary, heroBanner, isLoading, propertyError } = useSiteData();
  const [category, setCategory] = useState<PropertyCategory | 'all'>('all');
  const categories = [...new Set(PROPERTY_IMAGE_CATALOG.map(image => image.category))];
  const images = PROPERTY_IMAGE_CATALOG.filter(image => category === 'all' || image.category === category);
  return <div className="space-y-6">
    <h1 className="text-2xl font-semibold">Media Library</h1>
    <p className="text-sm text-charcoal-soft">{AI_IMAGE_DISCLOSURE} Choose an illustration when editing a property. Uploads and deletion of shared images are disabled.</p>
    <div className="flex flex-wrap gap-2">
      {(['all', ...categories] as const).map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-sm ${category === item ? 'bg-forest-900 text-white' : 'bg-white'}`}>
        {item === 'all' ? 'All (12)' : getCategoryLabel(item)}
      </button>)}
    </div>
    {isLoading && <p>Loading property assignments...</p>}
    {propertyError && <p role="alert">{propertyError}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {images.map(image => {
        const assigned = mediaLibrary.filter(item => item.url === image.url);
        return <article key={image.id} className="overflow-hidden rounded-xl border border-ivory-border bg-white">
          <img src={image.url} alt={image.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
          <div className="space-y-2 p-4">
            <h2 className="font-semibold">{getCategoryLabel(image.category)} - Illustration {image.id.split('-').pop()}</h2>
            <p className="text-xs text-charcoal-muted">{image.caption}</p>
            {!isLoading && !propertyError && <p className="text-sm">{assigned.length} saved assignments</p>}
            {assigned.map(item => <Link key={item.id} to={`/admin/properties/${item.propertyId}/edit`} className="block text-sm underline">{item.propertyTitle}</Link>)}
          </div>
        </article>;
      })}
    </div>
    <section className="rounded-xl border border-ivory-border bg-white p-4">
      <h2 className="font-semibold">Homepage banner</h2>
      {heroBanner.bannerImageUrl && <img src={heroBanner.bannerImageUrl} alt={heroBanner.bannerImageAlt} loading="lazy" className="mt-3 w-full max-w-xl rounded-lg" />}
      <p className="mt-2 text-sm">Static banner retained. AI-generated promotional illustration.</p>
    </section>
  </div>;
}
