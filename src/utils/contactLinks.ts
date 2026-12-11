import { SAMPLE_BUSINESS_SETTINGS } from '../data/siteConfig';
import type { BusinessSettings } from '../types/content';
import type { Property } from '../types/property';
import { formatInrCompact, getCategoryLabel } from './formatters';

export function buildGeneralWhatsAppUrl(
  customMessage?: string,
  settings: BusinessSettings = SAMPLE_BUSINESS_SETTINGS,
): string {
  const text =
    customMessage ??
    `Hello ${settings.brandName}, I would like to enquire about properties in Vikarabad district.`;
  const cleanNumber = settings.whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}

export function buildDirectWhatsAppUrl(phoneOrNumber: string, customMessage: string): string {
  const digits = phoneOrNumber.replace(/[^0-9]/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(customMessage)}`;
}

export function buildPropertyWhatsAppUrl(
  property: Property,
  settings: BusinessSettings = SAMPLE_BUSINESS_SETTINGS,
): string {
  const message = [
    `Hello ${settings.brandName}, I am interested in this property:`,
    `• Title: ${property.title}`,
    `• Type: ${getCategoryLabel(property.category)}`,
    `• Location: ${property.village}, ${property.mandal} Mandal, Vikarabad District`,
    `• Area: ${property.areaValue} ${property.areaUnit}`,
    `• Listed Price: ${formatInrCompact(property.priceInr)}`,
    `Please share layout/document details and site visit availability.`,
  ].join('\n');

  const cleanNumber = settings.whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export async function sharePropertyListing(
  property: Property,
  url: string,
): Promise<'shared' | 'copied' | 'failed'> {
  const shareText = `${property.title} — ${property.village}, ${property.mandal} Mandal, Vikarabad (${formatInrCompact(property.priceInr)})`;

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: property.title,
        text: shareText,
        url,
      });
      return 'shared';
    } catch {
      // Fall back to clipboard copy
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url);
      return 'copied';
    } catch {
      return 'failed';
    }
  }

  return 'failed';
}
