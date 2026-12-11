import type { Property } from './property';

export type EnquiryStatus = 'new' | 'contacted' | 'closed';

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  phone: string;
  message: string;
  propertyId: string | null;
  propertyTitle: string | null;
  propertySlug: string | null;
  status: EnquiryStatus;
  createdAt: string;
  isSample: boolean;
}

export interface MediaAsset {
  id: string;
  url: string | null;
  alt: string;
  caption: string;
  propertyId: string | null;
  propertyTitle: string | null;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  isSample: boolean;
}

export interface AdminUser {
  id: string;
  displayName: string;
  role: 'admin';
  authMode: 'server-session' | 'dev-preview-only';
  expiresAt: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  status?: number;
  data?: T;
  error?: string;
}

export type PropertyInput = Omit<Property, 'id' | 'listedDate' | 'isSampleListing'>;
