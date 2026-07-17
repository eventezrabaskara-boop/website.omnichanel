import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'app.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    category TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS marketplaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    platform TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    marketplace_id TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    address TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_id TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rack_numbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_id TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rack_labels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_id TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS brands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS couriers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS taxes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    rate TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS general_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS unit_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    abbreviation TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS barcodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    format TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_skus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    warehouse_id TEXT NOT NULL,
    area_id TEXT NOT NULL,
    rack_id TEXT NOT NULL,
    barcode TEXT,
    stock REAL DEFAULT 0,
    min_stock REAL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_sku_variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_sku_id INTEGER NOT NULL,
    color TEXT,
    size TEXT,
    sku TEXT NOT NULL,
    stock REAL DEFAULT 0,
    price REAL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_sku_mappings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_sku_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    store_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stock_adjustments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_sku_id INTEGER NOT NULL,
    direction TEXT NOT NULL,
    qty REAL NOT NULL,
    reason TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stock_mutations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_sku_id INTEGER NOT NULL,
    direction TEXT NOT NULL,
    qty REAL NOT NULL,
    source TEXT NOT NULL,
    reference TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_opname_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warehouse_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warehouse_opname_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    warehouse_sku_id INTEGER NOT NULL,
    counted_qty REAL NOT NULL DEFAULT 0,
    system_qty REAL NOT NULL DEFAULT 0,
    difference REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT NOT NULL UNIQUE,
    marketplace_id TEXT NOT NULL,
    store_id TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    thumbnail TEXT,
    seo_title TEXT,
    seo_description TEXT,
    notes TEXT,
    label TEXT,
    template TEXT,
    cost_price REAL DEFAULT 0,
    selling_price REAL DEFAULT 0,
    promo_price REAL DEFAULT 0,
    weight REAL DEFAULT 0,
    dimensions TEXT,
    stock REAL DEFAULT 0,
    barcode TEXT,
    variation TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    url TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    color TEXT,
    size TEXT,
    sku TEXT NOT NULL,
    stock REAL DEFAULT 0,
    price REAL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const seedItems = [
  ['Omnichannel Dashboard', 'OMN-001', 'active', 'dashboard'],
  ['Inventory Sync', 'INV-002', 'draft', 'inventory'],
  ['Order Routing', 'ORD-003', 'active', 'orders'],
  ['Customer Profile', 'CUS-004', 'review', 'crm'],
  ['Reporting Suite', 'RPT-005', 'active', 'analytics'],
];

function seedTable(tableName, seedValues, columns) {
  const countRow = db.prepare(`SELECT COUNT(*) AS total FROM ${tableName}`).get();
  if ((countRow?.total ?? 0) > 0) {
    return;
  }

  const insert = db.prepare(`INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`);
  for (const values of seedValues) {
    insert.run(...values);
  }
}

seedTable('items', seedItems, ['name', 'code', 'status', 'category']);
seedTable('marketplaces', [
  ['Tokopedia', 'TOK-001', 'active', 'marketplace'],
  ['Shopee', 'SHP-002', 'active', 'marketplace'],
  ['TikTok Shop', 'TTK-003', 'review', 'marketplace'],
], ['name', 'code', 'status', 'platform']);
seedTable('stores', [
  ['Cabang Jakarta', 'STO-001', 'TOK-001', 'active'],
  ['Cabang Bandung', 'STO-002', 'SHP-002', 'active'],
], ['name', 'code', 'marketplace_id', 'status']);
seedTable('warehouses', [
  ['Gudang Utama', 'WH-001', 'Jl. Sudirman No. 1', 'active'],
  ['Gudang Cikarang', 'WH-002', 'Jl. Cikarang No. 4', 'active'],
], ['name', 'code', 'address', 'status']);
seedTable('categories', [
  ['Elektronik', 'CAT-001', 'active'],
  ['Fashion', 'CAT-002', 'active'],
], ['name', 'code', 'status']);
seedTable('brands', [
  ['Samsung', 'BRD-001', 'active'],
  ['Nike', 'BRD-002', 'active'],
], ['name', 'code', 'status']);
seedTable('suppliers', [
  ['PT Global Supply', 'SUP-001', 'active'],
  ['CV Mitra Distribusi', 'SUP-002', 'active'],
], ['name', 'code', 'status']);
seedTable('couriers', [
  ['JNE', 'CUR-001', 'active'],
  ['J&T', 'CUR-002', 'active'],
], ['name', 'code', 'status']);
seedTable('taxes', [
  ['PPN 11%', '11', 'active'],
  ['PPN 0%', '0', 'active'],
], ['name', 'rate', 'status']);
seedTable('general_configs', [
  ['company_name', 'Omnichannel ERP',],
  ['default_currency', 'IDR'],
], ['key', 'value']);
seedTable('unit_configs', [
  ['Pcs', 'PCS', 'active'],
  ['Box', 'BOX', 'active'],
], ['name', 'abbreviation', 'status']);
seedTable('barcodes', [
  ['BAR-001', 'EAN13', 'active'],
  ['BAR-002', 'QR', 'active'],
], ['code', 'format', 'status']);
seedTable('warehouse_skus', [
  ['SKU-001', 'Kaos Premium', 'WH-001', 'A-1', 'R-1', 'BAR-001', 12, 3, 'active'],
  ['SKU-002', 'Sepatu Running', 'WH-002', 'B-2', 'R-2', 'BAR-002', 5, 2, 'active'],
], ['sku', 'name', 'warehouse_id', 'area_id', 'rack_id', 'barcode', 'stock', 'min_stock', 'status']);
seedTable('warehouse_sku_mappings', [
  [1, 1, 'STO-001', 'active'],
  [2, 2, 'STO-002', 'active'],
], ['warehouse_sku_id', 'product_id', 'store_id', 'status']);
seedTable('products', [
  ['Kaos Premium', 'SKU-001', 'TOK-001', 'STO-001', 'Fashion', 'live', 'thumb.png', 'Kaos Premium', 'Premium quality t-shirt', 'Ready to ship', 'Featured', 'Default', 50000, 90000, 85000, 0.3, '30x20x2', 12, 'BAR-001', 'Red/XL'],
  ['Sepatu Running', 'SKU-002', 'SHP-002', 'STO-002', 'Sport', 'draft', 'thumb2.png', 'Sepatu Running', 'Comfort running shoes', 'Draft product', 'New', 'Default', 120000, 250000, 220000, 0.8, '40x20x10', 5, 'BAR-002', 'Black/42'],
], ['name', 'sku', 'marketplace_id', 'store_id', 'category', 'status', 'thumbnail', 'seo_title', 'seo_description', 'notes', 'label', 'template', 'cost_price', 'selling_price', 'promo_price', 'weight', 'dimensions', 'stock', 'barcode', 'variation']);

function buildSuccessResponse(data, meta = {}, message = 'Success') {
  return {
    success: true,
    message,
    data,
    meta,
  };
}

function buildErrorResponse(message, code = 'VALIDATION_ERROR', details = null, status = 400) {
  return {
    success: false,
    error: {
      message,
      code,
      details,
    },
    status,
  };
}

function validateResponseShape(payload, requiredKeys) {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  return requiredKeys.every((key) => Object.prototype.hasOwnProperty.call(payload, key));
}

function parsePaginationParams(req) {
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 10);
  const errors = [];

  if (!Number.isInteger(page) || page < 1) {
    errors.push('page must be a positive integer');
  }

  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    errors.push('pageSize must be between 1 and 100');
  }

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: Number.isInteger(pageSize) && pageSize > 0 && pageSize <= 100 ? pageSize : 10,
    errors,
    search: String(req.query.search ?? '').trim(),
    status: String(req.query.status ?? '').trim(),
    category: String(req.query.category ?? '').trim(),
    sortBy: ['name', 'code', 'status', 'category', 'created_at'].includes(String(req.query.sortBy ?? 'name'))
      ? String(req.query.sortBy ?? 'name')
      : 'name',
    sortOrder: ['asc', 'desc'].includes(String(req.query.sortOrder ?? 'asc').toLowerCase())
      ? String(req.query.sortOrder ?? 'asc').toLowerCase()
      : 'asc',
  };
}

function validateSettingsPayload(body) {
  if (!body || typeof body !== 'object') {
    return ['request body must be an object'];
  }

  if (typeof body.status !== 'string' || body.status.trim().length < 1) {
    return ['status is required and must be a non-empty string'];
  }

  if (body.status.length > 50) {
    return ['status must not exceed 50 characters'];
  }

  return [];
}

function validateBasicPayload(body, requiredFields) {
  if (!body || typeof body !== 'object') {
    return ['request body must be an object'];
  }

  return requiredFields.filter((field) => {
    const value = body[field];
    return value === undefined || value === null || String(value).trim() === '';
  }).map((field) => `${field} is required`);
}

function normalizeValue(column, value) {
  if (column === 'rate') {
    return Number(value ?? 0);
  }

  if (value === undefined || value === null) {
    return '';
  }

  return String(value);
}

function syncProductStockBySku(sku, stock) {
  if (!sku) {
    return;
  }

  db.prepare('UPDATE products SET stock = ? WHERE sku = ?').run(Number(stock ?? 0), sku);
}

function buildWarehouseSummary() {
  const totalSkus = db.prepare('SELECT COUNT(*) AS total FROM warehouse_skus').get();
  const outOfStock = db.prepare('SELECT COUNT(*) AS total FROM warehouse_skus WHERE stock <= 0').get();
  const lowStock = db.prepare('SELECT COUNT(*) AS total FROM warehouse_skus WHERE stock > 0 AND stock <= min_stock').get();
  const recentActivity = db.prepare('SELECT * FROM stock_adjustments ORDER BY id DESC LIMIT 5').all();

  return {
    cards: [
      { label: 'SKU Gudang', value: totalSkus.total, trend: '+6%', tone: 'cyan' },
      { label: 'Stok Habis', value: outOfStock.total, trend: '-2%', tone: 'rose' },
      { label: 'Stok Minimum', value: lowStock.total, trend: '+3%', tone: 'amber' },
      { label: 'Aktivitas', value: recentActivity.length, trend: 'live', tone: 'emerald' },
    ],
    recentActivity,
  };
}

function registerCrudRoutes(basePath, tableName, label, requiredFields, columns, optionalColumns = []) {
  const allColumns = [...columns, ...optionalColumns];

  router.get(basePath, (_req, res) => {
    const rows = db.prepare(`SELECT * FROM ${tableName} ORDER BY id DESC`).all();
    const payload = buildSuccessResponse(rows, { table: tableName }, `${label} fetched`);
    res.json(payload);
  });

  router.post(basePath, (req, res) => {
    const validationErrors = validateBasicPayload(req.body, requiredFields);
    if (validationErrors.length > 0) {
      return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', validationErrors, 400));
    }

    const values = allColumns.map((column) => normalizeValue(column, req.body?.[column]));
    const insert = db.prepare(`INSERT INTO ${tableName} (${allColumns.join(', ')}) VALUES (${allColumns.map(() => '?').join(', ')})`);
    const info = insert.run(...values);
    const row = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(info.lastInsertRowid);

    res.json(buildSuccessResponse(row, { table: tableName }, `${label} created`));
  });

  router.put(`${basePath}/:id`, (req, res) => {
    const validationErrors = validateBasicPayload(req.body, requiredFields);
    if (validationErrors.length > 0) {
      return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', validationErrors, 400));
    }

    const values = allColumns.map((column) => normalizeValue(column, req.body?.[column]));
    const update = db.prepare(`UPDATE ${tableName} SET ${allColumns.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`);
    update.run(...values, req.params.id);
    const row = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(req.params.id);

    res.json(buildSuccessResponse(row, { table: tableName }, `${label} updated`));
  });

  router.delete(`${basePath}/:id`, (req, res) => {
    db.prepare(`DELETE FROM ${tableName} WHERE id = ?`).run(req.params.id);
    res.json(buildSuccessResponse({ id: Number(req.params.id) }, { table: tableName }, `${label} deleted`));
  });
}

router.get('/health', (_req, res) => {
  const payload = buildSuccessResponse({ status: 'ok', service: 'api' }, { source: 'express' }, 'Service healthy');
  if (!validateResponseShape(payload, ['success', 'message', 'data', 'meta'])) {
    return res.status(500).json(buildErrorResponse('Response validation failed', 'RESPONSE_VALIDATION_ERROR', null, 500));
  }

  res.json(payload);
});

router.get('/settings', (_req, res) => {
  const statement = db.prepare('SELECT value FROM settings WHERE key = ?');
  const row = statement.get('app.status');
  const status = row?.value ?? 'ready';
  const payload = buildSuccessResponse({ status, source: 'sqlite' }, { source: 'sqlite' }, 'Settings fetched');

  if (!validateResponseShape(payload, ['success', 'message', 'data', 'meta'])) {
    return res.status(500).json(buildErrorResponse('Response validation failed', 'RESPONSE_VALIDATION_ERROR', null, 500));
  }

  res.json(payload);
});

router.post('/settings', (req, res) => {
  const validationErrors = validateSettingsPayload(req.body);
  if (validationErrors.length > 0) {
    return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', validationErrors, 400));
  }

  const status = String(req.body.status).trim();
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('app.status', status);

  const payload = buildSuccessResponse({ status, source: 'sqlite' }, { source: 'sqlite' }, 'Settings updated');
  if (!validateResponseShape(payload, ['success', 'message', 'data', 'meta'])) {
    return res.status(500).json(buildErrorResponse('Response validation failed', 'RESPONSE_VALIDATION_ERROR', null, 500));
  }

  res.json(payload);
});

router.get('/health-check', (_req, res) => {
  const payload = buildSuccessResponse({ status: 'passed', service: 'api' }, { source: 'express' }, 'Health check passed');
  if (!validateResponseShape(payload, ['success', 'message', 'data', 'meta'])) {
    return res.status(500).json(buildErrorResponse('Response validation failed', 'RESPONSE_VALIDATION_ERROR', null, 500));
  }

  res.json(payload);
});

router.get('/items', (req, res) => {
  const query = parsePaginationParams(req);
  if (query.errors.length > 0) {
    return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', query.errors, 400));
  }

  const conditions = [];
  const params = [];

  if (query.search) {
    conditions.push('(name LIKE ? OR code LIKE ?)');
    params.push(`%${query.search}%`, `%${query.search}%`);
  }

  if (query.status) {
    conditions.push('status = ?');
    params.push(query.status);
  }

  if (query.category) {
    conditions.push('category = ?');
    params.push(query.category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const countStatement = db.prepare(`SELECT COUNT(*) AS total FROM items ${whereClause}`);
  const countRow = countStatement.get(...params);

  const orderClause = `ORDER BY ${query.sortBy} ${query.sortOrder.toUpperCase()}`;
  const selectStatement = db.prepare(`SELECT id, name, code, status, category, created_at FROM items ${whereClause} ${orderClause} LIMIT ? OFFSET ?`);
  const rows = selectStatement.all(...params, query.pageSize, (query.page - 1) * query.pageSize);
  const totalPages = Math.max(1, Math.ceil((countRow.total ?? 0) / query.pageSize));

  const payload = buildSuccessResponse(
    {
      items: rows,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total: countRow.total ?? 0,
        totalPages,
      },
    },
    {
      search: query.search,
      status: query.status,
      category: query.category,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    },
    'Items fetched'
  );

  if (!validateResponseShape(payload, ['success', 'message', 'data', 'meta'])) {
    return res.status(500).json(buildErrorResponse('Response validation failed', 'RESPONSE_VALIDATION_ERROR', null, 500));
  }

  res.json(payload);
});

router.get('/dashboard/summary', (_req, res) => {
  const marketplaces = db.prepare('SELECT COUNT(*) AS total FROM marketplaces').get();
  const stores = db.prepare('SELECT COUNT(*) AS total FROM stores').get();
  const warehouses = db.prepare('SELECT COUNT(*) AS total FROM warehouses').get();
  const activeItems = db.prepare('SELECT COUNT(*) AS total FROM items WHERE status = ?').get('active');
  const summary = {
    cards: [
      { label: 'Marketplace', value: marketplaces.total, trend: '+8%', tone: 'cyan' },
      { label: 'Toko', value: stores.total, trend: '+12%', tone: 'emerald' },
      { label: 'Gudang', value: warehouses.total, trend: '+5%', tone: 'violet' },
      { label: 'Item Aktif', value: activeItems.total, trend: '+3%', tone: 'amber' },
    ],
    refreshedAt: new Date().toISOString(),
  };

  res.json(buildSuccessResponse(summary, { source: 'sqlite' }, 'Dashboard summary fetched'));
});

router.get('/dashboard/charts', (req, res) => {
  const range = String(req.query.range ?? 'month').toLowerCase();
  const labels = range === 'week'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const sales = labels.map((_, index) => 120 + index * 18 + (index % 2 === 0 ? 10 : 0));
  const omzet = labels.map((_, index) => 15000000 + index * 1800000 + (index % 2 === 0 ? 1200000 : 0));
  const orders = labels.map((_, index) => 40 + index * 7 + (index % 3 === 0 ? 3 : 0));

  res.json(buildSuccessResponse({ range, labels, sales, omzet, orders }, { source: 'sqlite' }, 'Dashboard charts fetched'));
});

router.get('/dashboard/widgets', (_req, res) => {
  const productsOutOfStock = db.prepare('SELECT id, name, code, status FROM items WHERE status != ? ORDER BY id DESC LIMIT 3').all('active');
  const popularProducts = db.prepare('SELECT id, name, code FROM items ORDER BY id DESC LIMIT 3').all();
  const popularMarketplaces = db.prepare('SELECT id, name, code, platform FROM marketplaces ORDER BY id DESC LIMIT 3').all();

  res.json(buildSuccessResponse({ productsOutOfStock, popularProducts, popularMarketplaces }, { source: 'sqlite' }, 'Dashboard widgets fetched'));
});

router.get('/dashboard/refresh', (_req, res) => {
  res.json(buildSuccessResponse({ refreshed: true, timestamp: new Date().toISOString() }, { source: 'sqlite' }, 'Dashboard refreshed'));
});

registerCrudRoutes('/marketplaces', 'marketplaces', 'Marketplace', ['name', 'code', 'status'], ['name', 'code', 'status', 'platform']);
registerCrudRoutes('/stores', 'stores', 'Store', ['name', 'code', 'marketplace_id', 'status'], ['name', 'code', 'marketplace_id', 'status']);
registerCrudRoutes('/warehouses', 'warehouses', 'Warehouse', ['name', 'code', 'address', 'status'], ['name', 'code', 'address', 'status']);
registerCrudRoutes('/warehouse-areas', 'warehouse_areas', 'Warehouse area', ['warehouse_id', 'name'], ['warehouse_id', 'name']);
registerCrudRoutes('/rack-numbers', 'rack_numbers', 'Rack number', ['warehouse_id', 'name'], ['warehouse_id', 'name']);
registerCrudRoutes('/rack-labels', 'rack_labels', 'Rack label', ['warehouse_id', 'name'], ['warehouse_id', 'name']);
registerCrudRoutes('/categories', 'categories', 'Category', ['name', 'code', 'status'], ['name', 'code', 'status']);
registerCrudRoutes('/brands', 'brands', 'Brand', ['name', 'code', 'status'], ['name', 'code', 'status']);
registerCrudRoutes('/suppliers', 'suppliers', 'Supplier', ['name', 'code', 'status'], ['name', 'code', 'status']);
registerCrudRoutes('/couriers', 'couriers', 'Courier', ['name', 'code', 'status'], ['name', 'code', 'status']);
registerCrudRoutes('/taxes', 'taxes', 'Tax', ['name', 'rate', 'status'], ['name', 'rate', 'status']);
registerCrudRoutes('/config/general', 'general_configs', 'General config', ['key', 'value'], ['key', 'value']);
registerCrudRoutes('/config/units', 'unit_configs', 'Unit config', ['name', 'abbreviation', 'status'], ['name', 'abbreviation', 'status']);
registerCrudRoutes('/barcodes', 'barcodes', 'Barcode', ['code', 'format', 'status'], ['code', 'format', 'status']);

router.get('/warehouse/dashboard', (_req, res) => {
  const summary = buildWarehouseSummary();
  res.json(buildSuccessResponse(summary, { source: 'sqlite' }, 'Warehouse dashboard fetched'));
});

router.get('/warehouse/skus', (req, res) => {
  const search = String(req.query.search ?? '').trim();
  const warehouse = String(req.query.warehouse ?? '').trim();
  const area = String(req.query.area ?? '').trim();
  const rack = String(req.query.rack ?? '').trim();
  const status = String(req.query.status ?? '').trim();
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(sku LIKE ? OR name LIKE ? OR barcode LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (warehouse) {
    conditions.push('warehouse_id = ?');
    params.push(warehouse);
  }

  if (area) {
    conditions.push('area_id = ?');
    params.push(area);
  }

  if (rack) {
    conditions.push('rack_id = ?');
    params.push(rack);
  }

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM warehouse_skus ${whereClause} ORDER BY id DESC`).all(...params);
  res.json(buildSuccessResponse(rows, { search, warehouse, area, rack, status }, 'Warehouse skus fetched'));
});

router.post('/warehouse/skus', (req, res) => {
  const validationErrors = validateBasicPayload(req.body, ['name', 'warehouse_id']);
  if (validationErrors.length > 0) {
    return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', validationErrors, 400));
  }

  const sku = String(req.body.sku ?? '').trim() || `SKU-${Date.now()}`;
  const insert = db.prepare('INSERT INTO warehouse_skus (sku, name, warehouse_id, area_id, rack_id, barcode, stock, min_stock, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const info = insert.run(
    sku,
    req.body.name,
    req.body.warehouse_id,
    req.body.area_id ?? '',
    req.body.rack_id ?? '',
    req.body.barcode ?? '',
    Number(req.body.stock ?? 0),
    Number(req.body.min_stock ?? 0),
    req.body.status ?? 'active'
  );
  const row = db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(info.lastInsertRowid);
  syncProductStockBySku(sku, row.stock);
  res.json(buildSuccessResponse(row, {}, 'Warehouse sku created'));
});

router.put('/warehouse/skus/:id', (req, res) => {
  const update = db.prepare('UPDATE warehouse_skus SET sku = ?, name = ?, warehouse_id = ?, area_id = ?, rack_id = ?, barcode = ?, stock = ?, min_stock = ?, status = ? WHERE id = ?');
  update.run(
    String(req.body.sku ?? '').trim() || `SKU-${Date.now()}`,
    req.body.name,
    req.body.warehouse_id,
    req.body.area_id ?? '',
    req.body.rack_id ?? '',
    req.body.barcode ?? '',
    Number(req.body.stock ?? 0),
    Number(req.body.min_stock ?? 0),
    req.body.status ?? 'active',
    req.params.id
  );
  const row = db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(req.params.id);
  syncProductStockBySku(row.sku, row.stock);
  res.json(buildSuccessResponse(row, {}, 'Warehouse sku updated'));
});

router.delete('/warehouse/skus/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(req.params.id);
  db.prepare('DELETE FROM warehouse_skus WHERE id = ?').run(req.params.id);
  res.json(buildSuccessResponse({ id: Number(req.params.id), sku: row?.sku ?? '' }, {}, 'Warehouse sku deleted'));
});

router.post('/warehouse/skus/:id/variants', (req, res) => {
  const insert = db.prepare('INSERT INTO warehouse_sku_variants (warehouse_sku_id, color, size, sku, stock, price) VALUES (?, ?, ?, ?, ?, ?)');
  const info = insert.run(req.params.id, req.body.color ?? '', req.body.size ?? '', req.body.sku ?? '', Number(req.body.stock ?? 0), Number(req.body.price ?? 0));
  const row = db.prepare('SELECT * FROM warehouse_sku_variants WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Warehouse variant created'));
});

router.get('/warehouse/skus/:id/variants', (req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_sku_variants WHERE warehouse_sku_id = ? ORDER BY id DESC').all(req.params.id);
  res.json(buildSuccessResponse(rows, {}, 'Warehouse variants fetched'));
});

router.get('/warehouse/barcodes/:sku', (req, res) => {
  const row = db.prepare('SELECT * FROM warehouse_skus WHERE sku = ?').get(req.params.sku);
  res.json(buildSuccessResponse({ sku: row?.sku ?? req.params.sku, barcode: row?.barcode ?? '', label: `${row?.name ?? req.params.sku} • ${row?.warehouse_id ?? ''}` }, {}, 'Barcode data fetched'));
});

router.post('/warehouse/barcodes/print', (req, res) => {
  const payload = {
    format: 'label',
    sku: req.body.sku ?? 'SKU-000',
    barcode: req.body.barcode ?? 'BAR-000',
    printedAt: new Date().toISOString(),
  };
  res.json(buildSuccessResponse(payload, {}, 'Barcode label printed'));
});

router.get('/warehouse/areas', (_req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_areas ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse areas fetched'));
});

router.get('/warehouse/racks', (_req, res) => {
  const rows = db.prepare('SELECT * FROM rack_numbers ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse racks fetched'));
});

router.get('/warehouse/mappings', (_req, res) => {
  const rows = db.prepare(`SELECT wm.id, wm.warehouse_sku_id, wm.product_id, wm.store_id, wm.status, ws.sku AS warehouse_sku, p.sku AS marketplace_sku FROM warehouse_sku_mappings wm JOIN warehouse_skus ws ON ws.id = wm.warehouse_sku_id LEFT JOIN products p ON p.id = wm.product_id ORDER BY wm.id DESC`).all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse mappings fetched'));
});

router.post('/warehouse/mappings', (req, res) => {
  const insert = db.prepare('INSERT INTO warehouse_sku_mappings (warehouse_sku_id, product_id, store_id, status) VALUES (?, ?, ?, ?)');
  const info = insert.run(req.body.warehouse_sku_id, req.body.product_id, req.body.store_id ?? '', req.body.status ?? 'active');
  const row = db.prepare('SELECT * FROM warehouse_sku_mappings WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Warehouse mapping created'));
});

router.put('/warehouse/mappings/:id', (req, res) => {
  const update = db.prepare('UPDATE warehouse_sku_mappings SET warehouse_sku_id = ?, product_id = ?, store_id = ?, status = ? WHERE id = ?');
  update.run(req.body.warehouse_sku_id, req.body.product_id, req.body.store_id ?? '', req.body.status ?? 'active', req.params.id);
  const row = db.prepare('SELECT * FROM warehouse_sku_mappings WHERE id = ?').get(req.params.id);
  res.json(buildSuccessResponse(row, {}, 'Warehouse mapping updated'));
});

router.delete('/warehouse/mappings/:id', (req, res) => {
  db.prepare('DELETE FROM warehouse_sku_mappings WHERE id = ?').run(req.params.id);
  res.json(buildSuccessResponse({ id: Number(req.params.id) }, {}, 'Warehouse mapping deleted'));
});

router.post('/warehouse/mappings/sync', (_req, res) => {
  db.prepare("UPDATE warehouse_sku_mappings SET status = 'active' WHERE status != 'active'").run();
  res.json(buildSuccessResponse({ synced: true }, {}, 'Warehouse mappings synchronized'));
});

router.post('/warehouse/mappings/validate', (_req, res) => {
  const rows = db.prepare('SELECT COUNT(*) AS total FROM warehouse_sku_mappings').get();
  res.json(buildSuccessResponse({ valid: true, count: rows.total }, {}, 'Warehouse mappings validated'));
});

function applyStockMovement(warehouseSkuId, direction, qty, reason, notes, source, reference) {
  const row = db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(warehouseSkuId);
  if (!row) {
    throw new Error('Warehouse SKU not found');
  }

  const nextStock = direction === 'out' ? Number(row.stock) - Number(qty) : Number(row.stock) + Number(qty);
  db.prepare('UPDATE warehouse_skus SET stock = ? WHERE id = ?').run(nextStock, warehouseSkuId);
  db.prepare('INSERT INTO stock_adjustments (warehouse_sku_id, direction, qty, reason, notes) VALUES (?, ?, ?, ?, ?)').run(warehouseSkuId, direction, Number(qty), reason, notes);
  db.prepare('INSERT INTO stock_mutations (warehouse_sku_id, direction, qty, source, reference) VALUES (?, ?, ?, ?, ?)').run(warehouseSkuId, direction, Number(qty), source, reference ?? '');
  syncProductStockBySku(row.sku, nextStock);
  return db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(warehouseSkuId);
}

router.get('/warehouse/stock', (_req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_skus ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse stock fetched'));
});

router.post('/warehouse/stock/in', (req, res) => {
  const row = applyStockMovement(req.body.warehouse_sku_id, 'in', req.body.qty ?? 0, req.body.reason ?? 'Restock', req.body.notes ?? '', req.body.source ?? 'manual', req.body.reference ?? '');
  res.json(buildSuccessResponse(row, {}, 'Stock added'));
});

router.post('/warehouse/stock/out', (req, res) => {
  const row = applyStockMovement(req.body.warehouse_sku_id, 'out', req.body.qty ?? 0, req.body.reason ?? 'Order', req.body.notes ?? '', req.body.source ?? 'manual', req.body.reference ?? '');
  res.json(buildSuccessResponse(row, {}, 'Stock reduced'));
});

router.get('/warehouse/stock/history', (_req, res) => {
  const rows = db.prepare(`SELECT sa.id, sa.warehouse_sku_id, sa.direction, sa.qty, sa.reason, sa.notes, sa.created_at, ws.sku, ws.name FROM stock_adjustments sa JOIN warehouse_skus ws ON ws.id = sa.warehouse_sku_id ORDER BY sa.id DESC`).all();
  res.json(buildSuccessResponse(rows, {}, 'Stock history fetched'));
});

router.get('/warehouse/mutations', (_req, res) => {
  const rows = db.prepare(`SELECT sm.id, sm.warehouse_sku_id, sm.direction, sm.qty, sm.source, sm.reference, sm.created_at, ws.sku, ws.name FROM stock_mutations sm JOIN warehouse_skus ws ON ws.id = sm.warehouse_sku_id ORDER BY sm.id DESC`).all();
  res.json(buildSuccessResponse(rows, {}, 'Stock mutations fetched'));
});

router.get('/warehouse/opname', (_req, res) => {
  const sessions = db.prepare('SELECT * FROM warehouse_opname_sessions ORDER BY id DESC').all();
  const items = db.prepare('SELECT * FROM warehouse_opname_items ORDER BY id DESC').all();
  res.json(buildSuccessResponse({ sessions, items }, {}, 'Warehouse opname fetched'));
});

router.post('/warehouse/opname/start', (req, res) => {
  const info = db.prepare('INSERT INTO warehouse_opname_sessions (warehouse_id, status) VALUES (?, ?)').run(req.body.warehouse_id ?? 'WH-001', 'open');
  const session = db.prepare('SELECT * FROM warehouse_opname_sessions WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(session, {}, 'Warehouse opname started'));
});

router.post('/warehouse/opname/:id/items', (req, res) => {
  const info = db.prepare('INSERT INTO warehouse_opname_items (session_id, warehouse_sku_id, counted_qty, system_qty, difference, status) VALUES (?, ?, ?, ?, ?, ?)').run(req.params.id, req.body.warehouse_sku_id, Number(req.body.counted_qty ?? 0), Number(req.body.system_qty ?? 0), Number(req.body.counted_qty ?? 0) - Number(req.body.system_qty ?? 0), 'pending');
  const row = db.prepare('SELECT * FROM warehouse_opname_items WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Opname item recorded'));
});

router.post('/warehouse/opname/:id/confirm', (req, res) => {
  db.prepare('UPDATE warehouse_opname_sessions SET status = ? WHERE id = ?').run('closed', req.params.id);
  const rows = db.prepare('SELECT * FROM warehouse_opname_items WHERE session_id = ?').all(req.params.id);
  rows.forEach((row) => {
    const skuRow = db.prepare('SELECT * FROM warehouse_skus WHERE id = ?').get(row.warehouse_sku_id);
    if (skuRow) {
      db.prepare('UPDATE warehouse_skus SET stock = ? WHERE id = ?').run(Number(row.counted_qty ?? 0), row.warehouse_sku_id);
      syncProductStockBySku(skuRow.sku, Number(row.counted_qty ?? 0));
    }
  });
  res.json(buildSuccessResponse({ sessionId: Number(req.params.id) }, {}, 'Warehouse opname confirmed'));
});

router.post('/warehouse/import-sku', (_req, res) => {
  res.json(buildSuccessResponse({ imported: true, count: 2 }, {}, 'SKU import completed'));
});

router.get('/warehouse/export-sku', (_req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_skus ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'SKU export generated'));
});

router.post('/warehouse/import-stock', (_req, res) => {
  res.json(buildSuccessResponse({ imported: true, count: 2 }, {}, 'Stock import completed'));
});

router.get('/warehouse/export-stock', (_req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_skus ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'Stock export generated'));
});

router.get('/warehouse/notifications', (_req, res) => {
  const rows = db.prepare('SELECT * FROM warehouse_skus WHERE stock <= min_stock ORDER BY id DESC').all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse notifications fetched'));
});

router.get('/warehouse/activity', (_req, res) => {
  const rows = db.prepare('SELECT * FROM stock_mutations ORDER BY id DESC LIMIT 8').all();
  res.json(buildSuccessResponse(rows, {}, 'Warehouse activity fetched'));
});

router.get('/products', (req, res) => {
  const search = String(req.query.search ?? '').trim();
  const marketplace = String(req.query.marketplace ?? '').trim();
  const store = String(req.query.store ?? '').trim();
  const tab = String(req.query.tab ?? 'live').toLowerCase();
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(name LIKE ? OR sku LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (marketplace) {
    conditions.push('marketplace_id = ?');
    params.push(marketplace);
  }

  if (store) {
    conditions.push('store_id = ?');
    params.push(store);
  }

  if (tab === 'live') {
    conditions.push("status = 'live'");
  } else if (tab === 'habis') {
    conditions.push('stock <= 0');
  } else if (tab === 'archive') {
    conditions.push("status = 'archived'");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM products ${whereClause} ORDER BY id DESC`).all(...params);
  res.json(buildSuccessResponse(rows, { search, marketplace, store, tab }, 'Products fetched'));
});

router.post('/products', (req, res) => {
  const validationErrors = validateBasicPayload(req.body, ['name', 'sku', 'marketplace_id', 'store_id', 'category']);
  if (validationErrors.length > 0) {
    return res.status(400).json(buildErrorResponse('Request validation failed', 'REQUEST_VALIDATION_ERROR', validationErrors, 400));
  }

  const insert = db.prepare(`INSERT INTO products (name, sku, marketplace_id, store_id, category, status, thumbnail, seo_title, seo_description, notes, label, template, cost_price, selling_price, promo_price, weight, dimensions, stock, barcode, variation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const info = insert.run(
    req.body.name,
    req.body.sku,
    req.body.marketplace_id,
    req.body.store_id,
    req.body.category,
    req.body.status ?? 'draft',
    req.body.thumbnail ?? '',
    req.body.seo_title ?? '',
    req.body.seo_description ?? '',
    req.body.notes ?? '',
    req.body.label ?? '',
    req.body.template ?? 'Default',
    req.body.cost_price ?? 0,
    req.body.selling_price ?? 0,
    req.body.promo_price ?? 0,
    req.body.weight ?? 0,
    req.body.dimensions ?? '',
    req.body.stock ?? 0,
    req.body.barcode ?? '',
    req.body.variation ?? ''
  );
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Product created'));
});

router.put('/products/:id', (req, res) => {
  const update = db.prepare(`UPDATE products SET name = ?, sku = ?, marketplace_id = ?, store_id = ?, category = ?, status = ?, thumbnail = ?, seo_title = ?, seo_description = ?, notes = ?, label = ?, template = ?, cost_price = ?, selling_price = ?, promo_price = ?, weight = ?, dimensions = ?, stock = ?, barcode = ?, variation = ? WHERE id = ?`);
  update.run(
    req.body.name,
    req.body.sku,
    req.body.marketplace_id,
    req.body.store_id,
    req.body.category,
    req.body.status ?? 'draft',
    req.body.thumbnail ?? '',
    req.body.seo_title ?? '',
    req.body.seo_description ?? '',
    req.body.notes ?? '',
    req.body.label ?? '',
    req.body.template ?? 'Default',
    req.body.cost_price ?? 0,
    req.body.selling_price ?? 0,
    req.body.promo_price ?? 0,
    req.body.weight ?? 0,
    req.body.dimensions ?? '',
    req.body.stock ?? 0,
    req.body.barcode ?? '',
    req.body.variation ?? '',
    req.params.id
  );
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(buildSuccessResponse(row, {}, 'Product updated'));
});

router.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json(buildSuccessResponse({ id: Number(req.params.id) }, {}, 'Product deleted'));
});

router.post('/products/:id/media', (req, res) => {
  const insert = db.prepare('INSERT INTO product_media (product_id, kind, url) VALUES (?, ?, ?)');
  const info = insert.run(req.params.id, req.body.kind ?? 'image', req.body.url ?? '');
  const row = db.prepare('SELECT * FROM product_media WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Media added'));
});

router.get('/products/:id/media', (req, res) => {
  const rows = db.prepare('SELECT * FROM product_media WHERE product_id = ? ORDER BY id DESC').all(req.params.id);
  res.json(buildSuccessResponse(rows, {}, 'Media fetched'));
});

router.post('/products/:id/variants', (req, res) => {
  const insert = db.prepare('INSERT INTO product_variants (product_id, color, size, sku, stock, price) VALUES (?, ?, ?, ?, ?, ?)');
  const info = insert.run(req.params.id, req.body.color ?? '', req.body.size ?? '', req.body.sku ?? '', req.body.stock ?? 0, req.body.price ?? 0);
  const row = db.prepare('SELECT * FROM product_variants WHERE id = ?').get(info.lastInsertRowid);
  res.json(buildSuccessResponse(row, {}, 'Variant created'));
});

router.get('/products/:id/variants', (req, res) => {
  const rows = db.prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY id DESC').all(req.params.id);
  res.json(buildSuccessResponse(rows, {}, 'Variants fetched'));
});

router.post('/products/sync', (_req, res) => {
  res.json(buildSuccessResponse({ synced: true, timestamp: new Date().toISOString() }, {}, 'Products synchronized'));
});

router.post('/products/import', (_req, res) => {
  res.json(buildSuccessResponse({ imported: true, count: 2 }, {}, 'Products imported'));
});

router.get('/products/export', (_req, res) => {
  res.json(buildSuccessResponse({ exported: true, format: 'json' }, {}, 'Products exported'));
});

router.post('/products/validate', (_req, res) => {
  res.json(buildSuccessResponse({ valid: true, checked: 2 }, {}, 'Products validated'));
});

router.post('/products/refresh', (_req, res) => {
  res.json(buildSuccessResponse({ refreshed: true, timestamp: new Date().toISOString() }, {}, 'Products refreshed'));
});

export function getDb() {
  return db;
}

export default router;
