import type {
  AdminUser,
  ApiResponse,
  CustomerEnquiry,
  EnquiryStatus,
  PropertyInput,
} from '../../types/admin';
import type { BusinessSettings, HeroBannerContent } from '../../types/content';
import type { Property } from '../../types/property';
import { API_CONFIG } from './config';

/**
 * Centralized API client prepared for Cloudflare Workers + Hono + D1.
 * All /api/admin/* endpoints must be protected on the server by session cookie
 * verification and/or Cloudflare Access middleware.
 */
async function requestJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const url = `${API_CONFIG.baseUrl}${path}`;
  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    let errorMessage = response.statusText;
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) errorMessage = body.error;
    } catch {
      const text = await response.text().catch(() => '');
      if (text) errorMessage = text;
    }
    return {
      ok: false,
      status: response.status,
      error: errorMessage || `Request failed (${response.status})`,
    };
  }

  const payload = (await response.json()) as T;
  return { ok: true, status: response.status, data: payload };
}

export function assertAuthorizedAdmin(user: AdminUser | null): AdminUser {
  if (!user || user.role !== 'admin') {
    throw new Error('Unauthorized: Administrator authentication is required.');
  }
  if (Date.now() >= user.expiresAt) {
    throw new Error('Session expired: Please sign in again.');
  }
  return user;
}

export const vikarabadApiClient = {
  // Public endpoints
  fetchPublicProperties: () => requestJson<Property[]>('/api/properties'),
  fetchPublicSettings: () =>
    requestJson<{ business: BusinessSettings; hero: HeroBannerContent }>('/api/settings'),
  submitPublicEnquiry: (
    payload: Omit<CustomerEnquiry, 'id' | 'status' | 'createdAt' | 'isSample'>,
  ) =>
    requestJson<{ id: string }>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Auth endpoints (password hash verified on server, HttpOnly cookie session)
  loginAdmin: (password: string) =>
    requestJson<AdminUser>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logoutAdmin: () =>
    requestJson<{ ok: boolean }>('/api/admin/auth/logout', {
      method: 'POST',
    }),
  verifyAdminSession: () => requestJson<AdminUser>('/api/admin/auth/session'),

  // Protected Admin CRUD endpoints (server-side authorization enforced on Worker)
  adminListProperties: (admin: AdminUser | null) => {
    assertAuthorizedAdmin(admin);
    return requestJson<Property[]>('/api/admin/properties');
  },
  adminCreateProperty: (admin: AdminUser | null, input: PropertyInput) => {
    assertAuthorizedAdmin(admin);
    return requestJson<Property>('/api/admin/properties', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  adminUpdateProperty: (admin: AdminUser | null, id: string, input: Partial<PropertyInput>) => {
    assertAuthorizedAdmin(admin);
    return requestJson<Property>(`/api/admin/properties/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },
  adminDeleteProperty: (admin: AdminUser | null, id: string) => {
    assertAuthorizedAdmin(admin);
    return requestJson<{ deleted: boolean }>(`/api/admin/properties/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
  adminListEnquiries: (admin: AdminUser | null) => {
    assertAuthorizedAdmin(admin);
    return requestJson<CustomerEnquiry[]>('/api/admin/enquiries');
  },
  adminUpdateEnquiryStatus: (admin: AdminUser | null, id: string, status: EnquiryStatus) => {
    assertAuthorizedAdmin(admin);
    return requestJson<CustomerEnquiry>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
  adminUpdateSettings: (
    admin: AdminUser | null,
    payload: { business: BusinessSettings; hero: HeroBannerContent },
  ) => {
    assertAuthorizedAdmin(admin);
    return requestJson<{ business: BusinessSettings; hero: HeroBannerContent }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    );
  },
};
