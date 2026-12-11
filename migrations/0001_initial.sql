CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available',
    is_published INTEGER NOT NULL DEFAULT 0,
    is_featured INTEGER NOT NULL DEFAULT 0,
    mandal TEXT NOT NULL,
    village TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    landmark TEXT NOT NULL DEFAULT '',
    price_inr REAL NOT NULL CHECK (price_inr >= 0),
    price_per_unit_label TEXT NOT NULL DEFAULT '',
    area_value REAL NOT NULL CHECK (area_value > 0),
    area_unit TEXT NOT NULL,
    dimensions TEXT,
    facing TEXT NOT NULL DEFAULT '',
    approval_type TEXT NOT NULL DEFAULT '',
    road_width TEXT NOT NULL DEFAULT '',
    amenities TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    highlights TEXT NOT NULL DEFAULT '[]',
    google_maps_url TEXT NOT NULL DEFAULT '',
    listed_date TEXT NOT NULL,
    is_sample_listing INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY,
    property_id TEXT,
    url TEXT,
    alt TEXT NOT NULL DEFAULT '',
    caption TEXT NOT NULL DEFAULT '',
    media_kind TEXT NOT NULL
        CHECK (media_kind IN ('ai-image', 'layout-map')),
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    is_primary INTEGER NOT NULL DEFAULT 0,
    uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id)
        REFERENCES properties(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS layout_maps (
    id TEXT PRIMARY KEY,
    media_id TEXT NOT NULL UNIQUE,
    file_data BLOB NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL
        CHECK (size_bytes BETWEEN 1 AND 1048576),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (media_id)
        REFERENCES media_assets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    property_id TEXT,
    property_title TEXT,
    property_slug TEXT,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'closed')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    is_sample INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (property_id)
        REFERENCES properties(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
    identifier TEXT PRIMARY KEY,
    attempts INTEGER NOT NULL DEFAULT 0,
    window_started_at INTEGER NOT NULL,
    locked_until INTEGER
);

CREATE INDEX IF NOT EXISTS idx_properties_category
ON properties(category);

CREATE INDEX IF NOT EXISTS idx_properties_location
ON properties(mandal, village);

CREATE INDEX IF NOT EXISTS idx_properties_published
ON properties(is_published);

CREATE INDEX IF NOT EXISTS idx_properties_status
ON properties(status);

CREATE INDEX IF NOT EXISTS idx_enquiries_status
ON enquiries(status);

CREATE INDEX IF NOT EXISTS idx_media_property
ON media_assets(property_id);

CREATE INDEX IF NOT EXISTS idx_sessions_expiry
ON admin_sessions(expires_at);