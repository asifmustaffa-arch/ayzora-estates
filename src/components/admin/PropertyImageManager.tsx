import { getCategoryImages, AI_IMAGE_DISCLOSURE } from '../../data/propertyImageCatalog';
import type { PropertyCategory, PropertyMediaItem } from '../../types/property';

interface Props {
  category: PropertyCategory;
  media: PropertyMediaItem[];
  onChange: (media: PropertyMediaItem[]) => void;
  disabled?: boolean;
}
export function PropertyImageManager({ category, media, onChange, disabled }: Props) {
  const images = getCategoryImages(category);
  const selected = images.find(image => image.url === media[0]?.url) ?? images[0];
  return <div className="space-y-4">
    <h3 className="font-semibold">Choose a property illustration</h3>
    <p className="text-sm text-charcoal-muted">{AI_IMAGE_DISCLOSURE} Your selection is saved with the property.</p>
    <div className="grid gap-4 sm:grid-cols-3">
      {images.map((image, index) => <button key={image.id} type="button" disabled={disabled} aria-pressed={selected.id === image.id}
        onClick={() => onChange([{...image, isPrimary: true, mimeType: 'image/webp'}])}
        className={`overflow-hidden rounded-xl border-2 text-left ${selected.id === image.id ? 'border-forest-900' : 'border-ivory-border'}`}>
        <img src={image.url} alt={image.alt} className="aspect-[16/10] w-full object-cover" />
        <span className="block p-3 text-sm">Illustration {index + 1}{selected.id === image.id ? ' (Selected)' : ''}</span>
      </button>)}
    </div>
  </div>;
}
