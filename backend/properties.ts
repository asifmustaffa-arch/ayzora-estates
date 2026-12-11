import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { findSession, type Bindings } from './auth';

import { getCategoryImages } from '../src/data/propertyImageCatalog';
import type { Property } from '../src/types/property';
import type { PropertyInput } from '../src/types/admin';

const properties = new Hono<{ Bindings: Bindings }>();

const CATEGORIES = [
  'residential-plot',
  'agricultural-land',
  'farmhouse',
  'house-villa',
];

const STATUSES = [
  'available',
  'reserved',
  'sold',
  'upcoming',
];

const AREA_UNITS = [
  'Sq. Yards',
  'Acres',
  'Sq. Ft.',
  'Guntas',
];

const COOKIE_NAME = '__Host-vk_admin_session';

type DatabaseRow = Record<string, unknown>;

function parseArray(value: unknown): string[] {
  try {
    const parsed = JSON.parse(String(value));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Convert database columns into frontend property format
function mapProperty(row: DatabaseRow): Property {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: row.category as Property['category'],
    status: row.status as Property['status'],
    isPublished: false,
    isFeatured: false,
    mandal: String(row.mandal),
    village: String(row.village),
    address: String(row.address ?? ''),
    landmark: String(row.landmark ?? ''),
    priceInr: Number(row.price_inr),
    pricePerUnitLabel: String(row.price_per_unit_label ?? ''),
    areaValue: Number(row.area_value),
    areaUnit: row.area_unit as Property['areaUnit'],
    dimensions: row.dimensions
      ? String(row.dimensions)
      : undefined,
    facing: String(row.facing ?? ''),
    approvalType: String(row.approval_type ?? ''),
    roadWidth: String(row.road_width ?? ''),
    amenities: parseArray(row.amenities),
    summary: String(row.summary ?? ''),
    description: String(row.description ?? ''),
    highlights: parseArray(row.highlights),
    googleMapsUrl: String(row.google_maps_url ?? ''),
    media: parseMedia(row.ai_media),
    listedDate: String(row.listed_date),
    isSampleListing: Number(row.is_sample_listing) === 1,
  };
}

function parseMedia(value: unknown): Property['media'] {
  try { return JSON.parse(String(value ?? '[]')); } catch { return []; }
}
const MEDIA_SELECT = `properties.*, (SELECT json_group_array(json_object(
  'id', m.id, 'url', m.url, 'alt', m.alt, 'caption', m.caption,
  'isPrimary', json('true'), 'mimeType', m.mime_type, 'sizeBytes', m.size_bytes,
  'uploadedAt', m.uploaded_at)) FROM media_assets m
  WHERE m.property_id = properties.id AND m.media_kind = 'ai-image') AS ai_media`;
function selectedImage(input: PropertyInput) {
  const items = getCategoryImages(input.category);
  return items.find(image => image.url === input.media?.[0]?.url) ?? items[0];
}
function imageStatements(db: Bindings['DB'], id: string, input: PropertyInput) {
  const image = selectedImage(input);
  return [db.prepare("DELETE FROM media_assets WHERE property_id = ? AND media_kind = 'ai-image'").bind(id),
    db.prepare(`INSERT INTO media_assets (id, property_id, url, alt, caption, media_kind, mime_type, size_bytes, is_primary)
      VALUES (?, ?, ?, ?, ?, 'ai-image', 'image/webp', 0, 1)`)
      .bind(crypto.randomUUID(), id, image.url, image.alt, image.caption)];
}

// Validate property information
function validateProperty(input: PropertyInput): string | null {
  if (!input || typeof input !== 'object') {
    return 'Invalid property data.';
  }

  if (
    typeof input.title !== 'string' ||
    !input.title.trim() ||
    input.title.length > 200
  ) {
    return 'A valid property title is required.';
  }

  if (
    typeof input.slug !== 'string' ||
    input.slug.length > 200 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)
  ) {
    return 'Invalid property slug.';
  }

  if (!CATEGORIES.includes(input.category)) {
    return 'Invalid property category.';
  }

  if (!Array.isArray(input.media) || input.media.length > 1 || input.media.some(item => !item || !getCategoryImages(input.category).some(image => image.url === item.url))) {
    return 'Select a valid AI illustration for this category.';
  }

  if (!STATUSES.includes(input.status)) {
    return 'Invalid property status.';
  }

  if (
    typeof input.mandal !== 'string' ||
    !input.mandal.trim() ||
    typeof input.village !== 'string' ||
    !input.village.trim()
  ) {
    return 'Mandal and village are required.';
  }

  if (
    typeof input.priceInr !== 'number' ||
    !Number.isFinite(input.priceInr) ||
    input.priceInr < 0
  ) {
    return 'Invalid property price.';
  }

  if (
    typeof input.areaValue !== 'number' ||
    !Number.isFinite(input.areaValue) ||
    input.areaValue <= 0
  ) {
    return 'Invalid property area.';
  }

  if (!AREA_UNITS.includes(input.areaUnit)) {
    return 'Invalid area unit.';
  }

  if (
    typeof input.isPublished !== 'boolean' ||
    typeof input.isFeatured !== 'boolean'
  ) {
    return 'Invalid publication settings.';
  }

  const textFields = [
    input.address,
    input.landmark,
    input.pricePerUnitLabel,
    input.facing,
    input.approvalType,
    input.roadWidth,
    input.summary,
    input.description,
    input.googleMapsUrl,
  ];

  if (
    textFields.some(
      (value) =>
        typeof value !== 'string' ||
        value.length > 20000
    )
  ) {
    return 'Invalid property text fields.';
  }

  if (
    input.dimensions !== undefined &&
    (
      typeof input.dimensions !== 'string' ||
      input.dimensions.length > 200
    )
  ) {
    return 'Invalid property dimensions.';
  }

  for (const items of [input.amenities, input.highlights]) {
    if (
      !Array.isArray(items) ||
      items.length > 100 ||
      items.some(
        (item) =>
          typeof item !== 'string' ||
          item.length > 1000
      )
    ) {
      return 'Invalid amenities or highlights.';
    }
  }

  if (input.googleMapsUrl) {
    try {
      const url = new URL(input.googleMapsUrl);

      const allowedHosts = [
        'google.com',
        'www.google.com',
        'maps.google.com',
        'maps.app.goo.gl',
        'goo.gl',
        'google.co.in',
        'www.google.co.in',
      ];

      if (
        url.protocol !== 'https:' ||
        !allowedHosts.includes(url.hostname) ||
        url.username ||
        url.password
      ) {
        return 'Invalid Google Maps URL.';
      }
    } catch {
      return 'Invalid Google Maps URL.';
    }
  }

  return null;
}

// Database values shared by create and update operations
function propertyValues(input: PropertyInput) {
  return [
    input.slug,
    input.title.trim(),
    input.category,
    input.status,
    0,
    0,
    input.mandal.trim(),
    input.village.trim(),
    input.address,
    input.landmark,
    input.priceInr,
    input.pricePerUnitLabel,
    input.areaValue,
    input.areaUnit,
    input.dimensions ?? null,
    input.facing,
    input.approvalType,
    input.roadWidth,
    JSON.stringify(input.amenities),
    input.summary,
    input.description,
    JSON.stringify(input.highlights),
    input.googleMapsUrl,
  ];
}

// Retired property management endpoints: preserve database records.
properties.use('/admin/properties', (c) => {
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow');
  return c.json({ error: 'Property management retired.' }, 410);
});
properties.use('/admin/properties/*', (c) => {
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow');
  return c.json({ error: 'Property management retired.' }, 410);
});
// Protect every administrator property endpoint
properties.use('/admin/properties', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');

  const token = getCookie(c, COOKIE_NAME);

  if (!token || !(await findSession(c.env, token))) {
    return c.json({ error: 'Unauthorized.' }, 401);
  }

  if (c.req.method !== 'GET') {
    const origin = c.req.header('Origin');

    if (origin !== new URL(c.req.url).origin) {
      return c.json({ error: 'Invalid request origin.' }, 403);
    }
  }

  await next();
});

properties.use('/admin/properties/*', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');

  const token = getCookie(c, COOKIE_NAME);

  if (!token || !(await findSession(c.env, token))) {
    return c.json({ error: 'Unauthorized.' }, 401);
  }

  if (c.req.method !== 'GET') {
    const origin = c.req.header('Origin');

    if (origin !== new URL(c.req.url).origin) {
      return c.json({ error: 'Invalid request origin.' }, 403);
    }
  }

  await next();
});

// PUBLIC: Retrieve published properties only
properties.get('/properties', (c) => {
  c.header('Cache-Control', 'no-store');
  return c.json([]);
});

// ADMIN: Retrieve all properties
properties.get('/admin/properties', async (c) => {
  const result = await c.env.DB.prepare(`
    SELECT ${MEDIA_SELECT}
    FROM properties
    ORDER BY listed_date DESC
  `).all<DatabaseRow>();

  return c.json(result.results.map(mapProperty));
});

// ADMIN: Create a property
properties.post('/admin/properties', async (c) => {
  const input = await c.req
    .json<PropertyInput>()
    .catch(() => null);

  if (!input) {
    return c.json({ error: 'Invalid request body.' }, 400);
  }

  const validationError = validateProperty(input);

  if (validationError) {
    return c.json({ error: validationError }, 400);
  }

  const duplicate = await c.env.DB.prepare(
    'SELECT id FROM properties WHERE slug = ?'
  )
    .bind(input.slug)
    .first();

  if (duplicate) {
    return c.json(
      { error: 'A property with this URL already exists.' },
      409
    );
  }

  const id = crypto.randomUUID();
  const listedDate = new Date().toISOString();

  try {
    const statement = c.env.DB.prepare(`
      INSERT INTO properties (
        id,
        slug,
        title,
        category,
        status,
        is_published,
        is_featured,
        mandal,
        village,
        address,
        landmark,
        price_inr,
        price_per_unit_label,
        area_value,
        area_unit,
        dimensions,
        facing,
        approval_type,
        road_width,
        amenities,
        summary,
        description,
        highlights,
        google_maps_url,
        listed_date,
        is_sample_listing
      )
      VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, 0
      )
    `)
      .bind(
        id,
        ...propertyValues(input),
        listedDate
      );
    await c.env.DB.batch([statement, ...imageStatements(c.env.DB, id, input)]);
  } catch (error) {
    if (String(error).includes('UNIQUE constraint')) {
      return c.json(
        { error: 'A property with this URL already exists.' },
        409
      );
    }

    throw error;
  }

  const created = await c.env.DB.prepare(
    `SELECT ${MEDIA_SELECT} FROM properties WHERE id = ?`
  )
    .bind(id)
    .first<DatabaseRow>();

  if (!created) {
    return c.json({ error: 'Property retrieval failed.' }, 500);
  }

  return c.json(mapProperty(created), 201);
});

// ADMIN: Update a property
properties.patch('/admin/properties/:id', async (c) => {
  const id = c.req.param('id');

  const existing = await c.env.DB.prepare(
    `SELECT ${MEDIA_SELECT} FROM properties WHERE id = ?`
  )
    .bind(id)
    .first<DatabaseRow>();

  if (!existing) {
    return c.json({ error: 'Property not found.' }, 404);
  }

  const changes = await c.req
    .json<Partial<PropertyInput>>()
    .catch(() => null);

  if (
    !changes ||
    typeof changes !== 'object' ||
    Array.isArray(changes)
  ) {
    return c.json({ error: 'Invalid request body.' }, 400);
  }

  const input: PropertyInput = {
    ...mapProperty(existing),
    ...changes,
  };

  const validationError = validateProperty(input);

  if (validationError) {
    return c.json({ error: validationError }, 400);
  }

  const duplicate = await c.env.DB.prepare(`
    SELECT id FROM properties
    WHERE slug = ? AND id != ?
  `)
    .bind(input.slug, id)
    .first();

  if (duplicate) {
    return c.json(
      { error: 'A property with this URL already exists.' },
      409
    );
  }

  try {
    const statement = c.env.DB.prepare(`
      UPDATE properties SET
        slug = ?,
        title = ?,
        category = ?,
        status = ?,
        is_published = ?,
        is_featured = ?,
        mandal = ?,
        village = ?,
        address = ?,
        landmark = ?,
        price_inr = ?,
        price_per_unit_label = ?,
        area_value = ?,
        area_unit = ?,
        dimensions = ?,
        facing = ?,
        approval_type = ?,
        road_width = ?,
        amenities = ?,
        summary = ?,
        description = ?,
        highlights = ?,
        google_maps_url = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
      .bind(...propertyValues(input), id);
    await c.env.DB.batch([statement, ...imageStatements(c.env.DB, id, input)]);
  } catch (error) {
    if (String(error).includes('UNIQUE constraint')) {
      return c.json(
        { error: 'A property with this URL already exists.' },
        409
      );
    }

    throw error;
  }

  const updated = await c.env.DB.prepare(
    `SELECT ${MEDIA_SELECT} FROM properties WHERE id = ?`
  )
    .bind(id)
    .first<DatabaseRow>();

  if (!updated) {
    return c.json({ error: 'Property not found.' }, 404);
  }

  return c.json(mapProperty(updated));
});

// ADMIN: Delete a property
properties.delete('/admin/properties/:id', async (c) => {
  const id = c.req.param('id');

  const result = await c.env.DB.prepare(
    'DELETE FROM properties WHERE id = ?'
  )
    .bind(id)
    .run();

  if (result.meta.changes === 0) {
    return c.json({ error: 'Property not found.' }, 404);
  }

  return c.json({ deleted: true });
});

export default properties;