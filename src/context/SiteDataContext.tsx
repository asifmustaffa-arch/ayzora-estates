import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useAdminAuth } from './AdminAuthContext';


import {
  SAMPLE_BUSINESS_SETTINGS,
  SAMPLE_HERO_BANNER,
} from '../data/siteConfig';

import {
  assertAuthorizedAdmin,
  vikarabadApiClient,
} from '../services/api/apiClient';


import type {
  AdminUser,
  CustomerEnquiry,
  EnquiryStatus,
  MediaAsset,
  PropertyInput,
} from '../types/admin';

import type {
  BusinessSettings,
  HeroBannerContent,
} from '../types/content';

import type { Property } from '../types/property';

interface SiteDataContextValue {
  properties: Property[];
  publishedProperties: Property[];
  enquiries: CustomerEnquiry[];
  mediaLibrary: MediaAsset[];
  businessSettings: BusinessSettings;
  heroBanner: HeroBannerContent;
  isLoading: boolean;
  publicLoading: boolean;
  publicError: string | null;
  propertyError: string | null;

  addEnquiry: (input: {
    customerName: string;
    phone: string;
    message: string;
    propertyId?: string | null;
    propertyTitle?: string | null;
    propertySlug?: string | null;
  }) => Promise<void>;

  createProperty: (
    admin: AdminUser | null,
    input: PropertyInput,
  ) => Promise<Property>;

  updateProperty: (
    admin: AdminUser | null,
    id: string,
    updates: Partial<PropertyInput>,
  ) => Promise<void>;

  deleteProperty: (
    admin: AdminUser | null,
    id: string,
  ) => Promise<void>;

  togglePublishProperty: (
    admin: AdminUser | null,
    id: string,
  ) => Promise<void>;

  updateEnquiryStatus: (
    admin: AdminUser | null,
    id: string,
    status: EnquiryStatus,
  ) => Promise<void>;

  updateWebsiteSettings: (
    admin: AdminUser | null,
    business: BusinessSettings,
    hero: HeroBannerContent,
  ) => Promise<void>;
  settingsLoading: boolean;
  settingsError: string | null;


}

const SiteDataContext =
  createContext<SiteDataContextValue | null>(null);

function deriveInitialMedia(properties: Property[]): MediaAsset[] {
  const list: MediaAsset[] = [];

  for (const prop of properties) {
    for (const m of prop.media) {
      list.push({
        id: m.id,
        url: m.url,
        alt: m.alt,
        caption: m.caption,
        propertyId: prop.id,
        propertyTitle: prop.title,
        mimeType: m.mimeType ?? 'image/svg+xml',
        sizeBytes: m.sizeBytes ?? 0,
        uploadedAt: m.uploadedAt ?? prop.listedDate,
        isSample: prop.isSampleListing,
      });
    }
  }

  return list;
}

export function SiteDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { adminUser, isCheckingSession } = useAdminAuth();

  const [publicProperties, setPublicProperties] =
    useState<Property[]>([]);

  const [adminProperties, setAdminProperties] =
    useState<Property[]>([]);

  const [loadedSession, setLoadedSession] =
    useState<number | null>(null);

  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);

  const [propertyError, setPropertyError] =
    useState<string | null>(null);

  const [enquiries, setEnquiries] =
    useState<CustomerEnquiry[]>([]);



  const [businessSettings, setBusinessSettings] =
    useState<BusinessSettings>(SAMPLE_BUSINESS_SETTINGS);

  const [heroBanner, setHeroBanner] =
    useState<HeroBannerContent>(SAMPLE_HERO_BANNER);

  const sessionKey = adminUser?.expiresAt ?? null;

  const hasLoadedAdminSession =
    adminUser !== null && loadedSession === sessionKey;

  const properties = hasLoadedAdminSession
    ? adminProperties
    : publicProperties;

  const isLoading =
    publicLoading ||
    isCheckingSession ||
    (adminUser !== null &&
      (adminLoading || !hasLoadedAdminSession));

  // Load public listings from D1
  useEffect(() => {
    let cancelled = false;

    async function loadPublicProperties() {
      setPublicLoading(true);

      try {
        const response =
          await vikarabadApiClient.fetchPublicProperties();

        if (!response.ok || !response.data) {
          throw new Error(
            response.error ?? 'Unable to load properties.',
          );
        }

        if (!cancelled) {
          setPublicProperties(response.data);
          setPublicError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setPublicError(
            error instanceof Error
              ? error.message
              : 'Unable to load properties.',
          );
        }
      } finally {
        if (!cancelled) {
          setPublicLoading(false);
        }
      }
    }

    void loadPublicProperties();

    return () => {
      cancelled = true;
    };
  }, []);

  // Property management retired; never fetch private inventory.
  useEffect(() => {
    setAdminProperties([]);
    setLoadedSession(adminUser?.expiresAt ?? null);
    setAdminLoading(false);
    setPropertyError(null);
  }, [adminUser]);

  const publishedProperties = useMemo(
    () =>
      publicProperties.filter(
        (p) => p.isPublished && !p.isSampleListing,
      ),
    [publicProperties],
  );

  const mediaLibrary = useMemo(() => hasLoadedAdminSession ? deriveInitialMedia(adminProperties) : [], [adminProperties, hasLoadedAdminSession]);

  // Synchronize local state with successful database responses
  const synchronizeProperty = useCallback(
    (property: Property) => {
      setAdminProperties((previous) => [
        property,
        ...previous.filter((p) => p.id !== property.id),
      ]);

      setPublicProperties([]);
    },
    [],
  );

  // Permanently create property
  const createProperty = useCallback(
    async (
      admin: AdminUser | null,
      input: PropertyInput,
    ): Promise<Property> => {
      assertAuthorizedAdmin(admin);

      const response =
        await vikarabadApiClient.adminCreateProperty(
          admin,
          {
            ...input,
          },
        );

      if (!response.ok || !response.data) {
        throw new Error(
          response.error ?? 'Unable to create property.',
        );
      }

      synchronizeProperty(response.data);

      return response.data;
    },
    [synchronizeProperty],
  );

  // Permanently update property
  const updateProperty = useCallback(
    async (
      admin: AdminUser | null,
      id: string,
      updates: Partial<PropertyInput>,
    ): Promise<void> => {
      assertAuthorizedAdmin(admin);

      const response =
        await vikarabadApiClient.adminUpdateProperty(
          admin,
          id,
          updates,
        );

      if (!response.ok || !response.data) {
        throw new Error(
          response.error ?? 'Unable to update property.',
        );
      }

      synchronizeProperty(response.data);
    },
    [synchronizeProperty],
  );

  // Permanently delete property
  const deleteProperty = useCallback(
    async (
      admin: AdminUser | null,
      id: string,
    ): Promise<void> => {
      assertAuthorizedAdmin(admin);

      const response =
        await vikarabadApiClient.adminDeleteProperty(
          admin,
          id,
        );

      if (!response.ok || !response.data?.deleted) {
        throw new Error(
          response.error ?? 'Unable to delete property.',
        );
      }

      setAdminProperties((previous) =>
        previous.filter((p) => p.id !== id),
      );

      setPublicProperties((previous) =>
        previous.filter((p) => p.id !== id),
      );
    },
    [],
  );

  // Permanently publish or unpublish
  const togglePublishProperty = useCallback(
    async (
      admin: AdminUser | null,
      id: string,
    ): Promise<void> => {
      assertAuthorizedAdmin(admin);

      const property = adminProperties.find(
        (p) => p.id === id,
      );

      if (!property) {
        throw new Error('Property not found.');
      }

      await updateProperty(admin, id, {
        isPublished: !property.isPublished,
      });
    },
    [adminProperties, updateProperty],
  );

  useEffect(() => {
    let cancelled = false;
    setEnquiries([]);
    if (adminUser) void vikarabadApiClient.adminListEnquiries(adminUser).then(response => {
      if (!response.ok || !response.data) throw new Error(response.error ?? 'Unable to load enquiries.');
      if (!cancelled) setEnquiries(response.data);
    }).catch(error => { if (!cancelled) window.alert(error.message); });
    return () => { cancelled = true; };
  }, [adminUser]);

  // Permanent enquiry implementation
  const addEnquiry = useCallback(
    async (input: { customerName: string; phone: string; message: string; propertyId?: string | null; propertyTitle?: string | null; propertySlug?: string | null }) => {
      const response = await vikarabadApiClient.submitPublicEnquiry({ ...input, propertyId: input.propertyId ?? null, propertyTitle: null, propertySlug: null });
      if (!response.ok) throw new Error(response.error ?? 'Unable to submit enquiry.');
    }, [],
  );
  const updateEnquiryStatus = useCallback(async (admin: AdminUser | null, id: string, status: EnquiryStatus) => {
    const response = await vikarabadApiClient.adminUpdateEnquiryStatus(admin, id, status);
    if (!response.ok || !response.data) throw new Error(response.error ?? 'Unable to update enquiry.');
    const updated = response.data;
    setEnquiries(previous => previous.map(item => item.id === id ? updated : item));
  }, []);

  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    void vikarabadApiClient.fetchPublicSettings().then(response => {
      if (!response.ok || !response.data) throw new Error(response.error ?? 'Unable to load settings.');
      if (!cancelled) { setBusinessSettings(response.data.business); setHeroBanner(response.data.hero); }
    }).catch(error => { if (!cancelled) setSettingsError(String(error.message ?? error)); })
      .finally(() => { if (!cancelled) setSettingsLoading(false); });
    return () => { cancelled = true; };
  }, []);
  const updateWebsiteSettings = useCallback(async (admin: AdminUser | null, business: BusinessSettings, hero: HeroBannerContent) => {
    const response = await vikarabadApiClient.adminUpdateSettings(admin, { business, hero });
    if (!response.ok || !response.data) throw new Error(response.error ?? 'Unable to save settings.');
    setBusinessSettings(response.data.business);
    setHeroBanner(response.data.hero);
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        properties,
        publishedProperties,
        enquiries: adminUser ? enquiries : [],
        mediaLibrary,
        businessSettings,
        heroBanner,
        isLoading,
        publicLoading,
        publicError,
        propertyError,
        addEnquiry,
        createProperty,
        updateProperty,
        deleteProperty,
        togglePublishProperty,
        updateEnquiryStatus,
        updateWebsiteSettings,
        settingsLoading,
        settingsError,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);

  if (!ctx) {
    throw new Error(
      'useSiteData must be used within SiteDataProvider',
    );
  }

  return ctx;
}
