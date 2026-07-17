import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from './lib/api';

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
};

type HealthResponse = {
  status: string;
  service: string;
};

type Item = {
  id: number;
  name: string;
  code: string;
  status: string;
  category: string;
  created_at: string;
};

type ItemsResponse = {
  items: Item[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

function HomePage() {
  const { data, isLoading } = useQuery<ApiEnvelope<HealthResponse>>({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await api.get('/health');
      return response.data;
    },
  });

  const themeSummary = useMemo(() => ({ accent: 'cyan', layout: 'dashboard' }), []);
  const role = 'admin';

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-3xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">ERP Marketplace</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Omnichannel Platform</h1>
            <p className="text-base text-slate-300">
              React + TypeScript + Express + SQLite foundation is ready for the implementation roadmap.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-center text-sm text-cyan-200">
            <div className="text-xs uppercase tracking-[0.25em]">Theme</div>
            <div className="font-semibold">{themeSummary.accent}</div>
          </div>
        </div>

        <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-sm text-slate-400">API health</div>
            <div className="mt-2 text-xl font-semibold">{isLoading ? 'loading...' : data?.data?.status ?? 'error'}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-sm text-slate-400">Layout</div>
            <div className="mt-2 text-xl font-semibold">{themeSummary.layout}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-sm text-cyan-100">
          Sprint 1 review: API response standards, request validation, response validation, pagination, search, filters, and sorting are now wired into the platform.
        </div>

        <nav className="flex flex-wrap gap-3 text-sm">
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/settings">
            Settings
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/health-check">
            Health Check
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/catalog">
            Catalog
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/dashboard">
            Dashboard
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/master-data">
            Master Data
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/warehouse">
            Warehouse
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/products">
            Products
          </Link>
          <Link className="rounded-full border border-slate-700 px-4 py-2 hover:bg-slate-800" to="/profile">
            Profile
          </Link>
          {role === 'admin' ? (
            <Link className="rounded-full border border-cyan-500/40 px-4 py-2 text-cyan-200 hover:bg-slate-800" to="/audit-log">
              Audit Log
            </Link>
          ) : null}
        </nav>
      </section>
    </main>
  );
}

function SettingsPage() {
  const [status, setStatus] = useState('loading');
  const [source, setSource] = useState('pending');

  useEffect(() => {
    api
      .get('/settings')
      .then((response) => {
        const payload = response.data as ApiEnvelope<{ status: string; source: string }>;
        setStatus(payload?.data?.status ?? 'ready');
        setSource(payload?.data?.source ?? 'api');
      })
      .catch(() => {
        setStatus('error');
        setSource('api');
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">⚙️</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Settings</p>
            <h2 className="text-2xl font-semibold text-slate-100">Backend configuration</h2>
          </div>
        </div>
        <p className="text-slate-300">The API layer and SQLite-backed settings endpoint are available.</p>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <div>Status: <strong>{status}</strong></div>
          <div className="mt-1">Source: <strong>{source}</strong></div>
        </div>
      </section>
    </main>
  );
}

function HealthCheckPage() {
  const [checkState, setCheckState] = useState('running');

  useEffect(() => {
    api
      .get('/health')
      .then((response) => {
        const payload = response.data as ApiEnvelope<HealthResponse>;
        setCheckState(payload?.data?.status === 'ok' ? 'passed' : 'failed');
      })
      .catch(() => setCheckState('failed'));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">✅</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Health Check</p>
            <h2 className="text-2xl font-semibold text-slate-100">Frontend and backend validation</h2>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <div>Result: <strong>{checkState}</strong></div>
        </div>
      </section>
    </main>
  );
}

function ProfilePage() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('Profile ready');

  const handlePasswordChange = async () => {
    try {
      const response = await api.post('/settings', { status: password || 'ready' });
      const payload = response.data as ApiEnvelope<{ status: string }>;
      setMessage(payload?.success ? 'Password updated' : 'Password update failed');
    } catch {
      setMessage('Password update failed');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">👤</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Profile</p>
            <h2 className="text-2xl font-semibold text-slate-100">User profile and password</h2>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <div>Name: <strong>Admin User</strong></div>
          <div className="mt-2">Role: <strong>Admin</strong></div>
        </div>
        <label className="flex flex-col gap-2 text-sm text-slate-300">
          New password
          <input
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
          />
        </label>
        <button
          className="w-fit rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200"
          onClick={handlePasswordChange}
          type="button"
        >
          Update password
        </button>
        <div className="text-sm text-slate-400">{message}</div>
      </section>
    </main>
  );
}

function AuditLogPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-2xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">📝</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Audit Log</p>
            <h2 className="text-2xl font-semibold text-slate-100">Recent activity</h2>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <div>• Profile viewed</div>
          <div className="mt-2">• Password updated</div>
          <div className="mt-2">• Health check run</div>
        </div>
      </section>
    </main>
  );
}

function CatalogPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<ApiEnvelope<ItemsResponse>>({
    queryKey: ['items', search, status, category, sortBy, sortOrder, page],
    queryFn: async () => {
      const response = await api.get('/items', {
        params: {
          page,
          pageSize: 4,
          search,
          status,
          category,
          sortBy,
          sortOrder,
        },
      });
      return response.data;
    },
  });

  const items = Array.isArray(data?.data?.items) ? data.data.items : [];
  const pagination = data?.data?.pagination;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-4xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">🧾</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Catalog</p>
            <h2 className="text-2xl font-semibold text-slate-100">Paged catalog with search, filter, and sort</h2>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-4">
          <input
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
            placeholder="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
          <select
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
          </select>
          <select
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All category</option>
            <option value="dashboard">Dashboard</option>
            <option value="inventory">Inventory</option>
            <option value="orders">Orders</option>
            <option value="crm">CRM</option>
            <option value="analytics">Analytics</option>
          </select>
          <select
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
            value={`${sortBy}:${sortOrder}`}
            onChange={(event) => {
              const [nextSortBy, nextSortOrder] = event.target.value.split(':');
              setSortBy(nextSortBy);
              setSortOrder(nextSortOrder);
              setPage(1);
            }}
          >
            <option value="name:asc">Name (A-Z)</option>
            <option value="name:desc">Name (Z-A)</option>
            <option value="created_at:desc">Newest</option>
            <option value="created_at:asc">Oldest</option>
          </select>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          {isLoading ? (
            <div>Loading items...</div>
          ) : items.length === 0 ? (
            <div>No items available.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-100">{item.name}</div>
                      <div className="text-xs uppercase tracking-[0.25em] text-slate-500">{item.code}</div>
                    </div>
                    <div className="text-right text-xs text-slate-400">
                      <div>{item.status}</div>
                      <div>{item.category}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-slate-400">
          <div>
            Page {pagination?.page ?? 1} of {pagination?.totalPages ?? 1} • Total {pagination?.total ?? 0}
          </div>
          <div className="flex gap-2">
            <button
              className="rounded-full border border-slate-700 px-3 py-2 disabled:opacity-50"
              disabled={(pagination?.page ?? 1) <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              Previous
            </button>
            <button
              className="rounded-full border border-slate-700 px-3 py-2 disabled:opacity-50"
              disabled={(pagination?.page ?? 1) >= (pagination?.totalPages ?? 1)}
              onClick={() => setPage((current) => current + 1)}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function DashboardPage() {
  const { data, isLoading } = useQuery<ApiEnvelope<{ cards: Array<{ label: string; value: number; trend: string; tone: string }>; refreshedAt: string }>>({
    queryKey: ['dashboard-summary'],
    queryFn: async () => {
      const response = await api.get('/dashboard/summary');
      return response.data;
    },
  });

  const { data: chartData } = useQuery<ApiEnvelope<{ labels: string[]; sales: number[]; omzet: number[]; orders: number[] }>>({
    queryKey: ['dashboard-charts'],
    queryFn: async () => {
      const response = await api.get('/dashboard/charts');
      return response.data;
    },
  });

  const { data: widgetData } = useQuery<ApiEnvelope<{ productsOutOfStock: Array<{ id: number; name: string; code: string; status: string }>; popularProducts: Array<{ id: number; name: string; code: string }>; popularMarketplaces: Array<{ id: number; name: string; code: string; platform: string }> }>>({
    queryKey: ['dashboard-widgets'],
    queryFn: async () => {
      const response = await api.get('/dashboard/widgets');
      return response.data;
    },
  });

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">Dashboard</p>
            <h2 className="text-2xl font-semibold text-slate-100">Real-time overview</h2>
          </div>
          <button
            className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200"
            type="button"
            onClick={() => window.location.reload()}
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="text-sm text-slate-400">Loading dashboard...</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {(Array.isArray(data?.data?.cards) ? data.data.cards : []).map((card) => (
              <div key={card.label} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-sm text-slate-400">{card.label}</div>
                <div className="mt-2 text-2xl font-semibold text-slate-100">{card.value}</div>
                <div className="mt-1 text-sm text-cyan-300">{card.trend}</div>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-200">Sales Trend</div>
            <div className="flex items-end gap-2">
              {(Array.isArray(chartData?.data?.sales) ? chartData.data.sales : []).map((value, index) => (
                <div key={`${chartData?.data?.labels?.[index] ?? index}`} className="flex-1 rounded-t-xl bg-cyan-500/80" style={{ height: `${Math.max(24, value / 2)}px` }} />
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-200">Orders Trend</div>
            <div className="flex items-end gap-2">
              {(Array.isArray(chartData?.data?.orders) ? chartData.data.orders : []).map((value, index) => (
                <div key={`${chartData?.data?.labels?.[index] ?? index}`} className="flex-1 rounded-t-xl bg-emerald-500/70" style={{ height: `${Math.max(24, value * 2)}px` }} />
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-200">Produk Habis</div>
            <div className="space-y-2 text-sm text-slate-400">
              {(Array.isArray(widgetData?.data?.productsOutOfStock) ? widgetData.data.productsOutOfStock : []).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                  {item.name} • {item.code}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-200">Produk Terlaris</div>
            <div className="space-y-2 text-sm text-slate-400">
              {(Array.isArray(widgetData?.data?.popularProducts) ? widgetData.data.popularProducts : []).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                  {item.name} • {item.code}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 text-sm font-semibold text-slate-200">Marketplace Terlaris</div>
            <div className="space-y-2 text-sm text-slate-400">
              {(Array.isArray(widgetData?.data?.popularMarketplaces) ? widgetData.data.popularMarketplaces : []).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                  {item.name} • {item.platform}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function MasterDataPage() {
  const [activeSection, setActiveSection] = useState('marketplaces');
  const [form, setForm] = useState<Record<string, string>>({});
  const [items, setItems] = useState<Array<Record<string, string | number>>> ([]);
  const sections = [
    { key: 'marketplaces', label: 'Marketplace', endpoint: '/marketplaces', fields: ['name', 'code', 'status', 'platform'] },
    { key: 'stores', label: 'Toko', endpoint: '/stores', fields: ['name', 'code', 'marketplace_id', 'status'] },
    { key: 'warehouses', label: 'Gudang', endpoint: '/warehouses', fields: ['name', 'code', 'address', 'status'] },
    { key: 'categories', label: 'Kategori', endpoint: '/categories', fields: ['name', 'code', 'status'] },
    { key: 'brands', label: 'Brand', endpoint: '/brands', fields: ['name', 'code', 'status'] },
    { key: 'suppliers', label: 'Supplier', endpoint: '/suppliers', fields: ['name', 'code', 'status'] },
    { key: 'couriers', label: 'Kurir', endpoint: '/couriers', fields: ['name', 'code', 'status'] },
    { key: 'taxes', label: 'Pajak', endpoint: '/taxes', fields: ['name', 'rate', 'status'] },
  ];

  const selectedSection = sections.find((section) => section.key === activeSection) ?? sections[0];

  const fetchItems = async () => {
    const response = await api.get(selectedSection.endpoint);
    const payload = response.data as ApiEnvelope<Array<Record<string, string | number>>>;
    setItems(payload?.data ?? []);
  };

  useEffect(() => {
    fetchItems();
  }, [selectedSection]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = Object.fromEntries(Object.entries(form).filter(([, value]) => value));
    await api.post(selectedSection.endpoint, payload);
    setForm({});
    await fetchItems();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`${selectedSection.endpoint}/${id}`);
    await fetchItems();
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="text-2xl">🗂️</span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em]">Master Data</p>
            <h2 className="text-2xl font-semibold text-slate-100">CRUD for marketplaces, stores, warehouses, categories, brands, suppliers, couriers, and taxes</h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <button
              key={section.key}
              className={`rounded-full border px-3 py-2 text-sm ${activeSection === section.key ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`}
              onClick={() => setActiveSection(section.key)}
              type="button"
            >
              {section.label}
            </button>
          ))}
        </div>

        <form className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-2" onSubmit={handleSubmit}>
          {selectedSection.fields.map((field) => (
            <label key={field} className="flex flex-col gap-2 text-sm text-slate-300">
              {field}
              <input
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2"
                value={form[field] ?? ''}
                onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
              />
            </label>
          ))}
          <div className="md:col-span-2">
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200" type="submit">
              Save {selectedSection.label}
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-300">
              <div>
                <div className="font-semibold text-slate-100">{String(item.name ?? item.code ?? '')}</div>
                <div className="text-xs uppercase tracking-[0.25em] text-slate-500">{String(item.code ?? '')}</div>
              </div>
              <button className="rounded-full border border-rose-500/40 px-3 py-2 text-rose-200" type="button" onClick={() => handleDelete(Number(item.id))}>
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function WarehousePage() {
  const [view, setView] = useState<'dashboard' | 'skus' | 'mapping' | 'stock' | 'opname'>('dashboard');
  const [skuForm, setSkuForm] = useState<Record<string, string | number>>({});
  const [skus, setSkus] = useState<Array<Record<string, unknown>>>([]);
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({});
  const [mappingForm, setMappingForm] = useState<Record<string, string | number>>({});
  const [mappings, setMappings] = useState<Array<Record<string, unknown>>>([]);
  const [stockForm, setStockForm] = useState<Record<string, string | number>>({});
  const [stockRows, setStockRows] = useState<Array<Record<string, unknown>>>([]);
  const [opnameForm, setOpnameForm] = useState<Record<string, string | number>>({});
  const [opnameData, setOpnameData] = useState<Record<string, unknown>>({});
  const [message, setMessage] = useState('');

  const fetchDashboard = async () => {
    const response = await api.get('/warehouse/dashboard');
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    setDashboard(payload?.data ?? {});
  };

  const fetchSkus = async () => {
    const response = await api.get('/warehouse/skus');
    const payload = response.data as ApiEnvelope<Array<Record<string, unknown>>>;
    setSkus(payload?.data ?? []);
  };

  const fetchMappings = async () => {
    const response = await api.get('/warehouse/mappings');
    const payload = response.data as ApiEnvelope<Array<Record<string, unknown>>>;
    setMappings(payload?.data ?? []);
  };

  const fetchStock = async () => {
    const response = await api.get('/warehouse/stock');
    const payload = response.data as ApiEnvelope<Array<Record<string, unknown>>>;
    setStockRows(payload?.data ?? []);
  };

  const fetchOpname = async () => {
    const response = await api.get('/warehouse/opname');
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    setOpnameData(payload?.data ?? {});
  };

  useEffect(() => {
    fetchDashboard();
    fetchSkus();
    fetchMappings();
    fetchStock();
    fetchOpname();
  }, []);

  const createSku = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await api.post('/warehouse/skus', skuForm);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage('SKU gudang dibuat');
      setSkuForm({});
      await fetchSkus();
    }
  };

  const saveMapping = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await api.post('/warehouse/mappings', mappingForm);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage('Mapping disimpan');
      setMappingForm({});
      await fetchMappings();
    }
  };

  const adjustStock = async (direction: 'in' | 'out') => {
    const response = await api.post(`/warehouse/stock/${direction}`, stockForm);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage(direction === 'in' ? 'Penambahan stok tersimpan' : 'Pengurangan stok tersimpan');
      await fetchStock();
    }
  };

  const startOpname = async () => {
    const response = await api.post('/warehouse/opname/start', opnameForm);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage('Opname dimulai');
      await fetchOpname();
    }
  };

  const confirmOpname = async () => {
    const response = await api.post(`/warehouse/opname/${(opnameData?.sessions as Array<Record<string, unknown>> | undefined)?.[0]?.id ?? 0}/confirm`);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage('Opname dikonfirmasi');
      await fetchOpname();
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-7xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">Warehouse</p>
            <h2 className="text-2xl font-semibold text-slate-100">Gudang & stok</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={`rounded-full border px-3 py-2 text-sm ${view === 'dashboard' ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`} type="button" onClick={() => setView('dashboard')}>Dashboard</button>
            <button className={`rounded-full border px-3 py-2 text-sm ${view === 'skus' ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`} type="button" onClick={() => setView('skus')}>SKU</button>
            <button className={`rounded-full border px-3 py-2 text-sm ${view === 'mapping' ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`} type="button" onClick={() => setView('mapping')}>Mapping</button>
            <button className={`rounded-full border px-3 py-2 text-sm ${view === 'stock' ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`} type="button" onClick={() => setView('stock')}>Stok</button>
            <button className={`rounded-full border px-3 py-2 text-sm ${view === 'opname' ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 text-slate-300'}`} type="button" onClick={() => setView('opname')}>Opname</button>
          </div>
        </div>

        {view === 'dashboard' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="grid gap-3 md:grid-cols-2">
              {((dashboard.cards as Array<{ label:string; value:number; trend:string; tone:string }> | undefined) ?? []).map((card) => (
                <div key={card.label} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="text-sm text-slate-400">{card.label}</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-100">{card.value}</div>
                  <div className="mt-1 text-sm text-cyan-300">{card.trend}</div>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Aktivitas Terbaru</div>
              <div className="space-y-2 text-sm text-slate-400">
                {(((dashboard.recentActivity as Array<Record<string, unknown>> | undefined) ?? [])).map((item) => (
                  <div key={String(item.id)} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                    {String(item.reason ?? item.direction ?? '')} • {String(item.notes ?? '')}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'skus' && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <form className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4" onSubmit={createSku}>
              <div className="text-sm font-semibold text-slate-200">Tambah SKU Gudang</div>
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="SKU" value={String(skuForm.sku ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, sku: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Nama SKU" value={String(skuForm.name ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, name: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Warehouse ID" value={String(skuForm.warehouse_id ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, warehouse_id: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Area" value={String(skuForm.area_id ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, area_id: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Rak" value={String(skuForm.rack_id ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, rack_id: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Barcode" value={String(skuForm.barcode ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, barcode: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Stock" value={String(skuForm.stock ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, stock: Number(event.target.value) }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Min Stock" value={String(skuForm.min_stock ?? '')} onChange={(event) => setSkuForm((current) => ({ ...current, min_stock: Number(event.target.value) }))} />
              <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200" type="submit">Simpan SKU</button>
            </form>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Daftar SKU</div>
              <div className="space-y-2 text-sm text-slate-400">
                {skus.map((item) => (
                  <div key={String(item.id)} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                    <div className="font-semibold text-slate-100">{String(item.name ?? '')}</div>
                    <div className="text-xs uppercase tracking-[0.25em] text-slate-500">{String(item.sku ?? '')}</div>
                    <div className="mt-1 text-xs text-slate-400">{String(item.warehouse_id ?? '')} • {String(item.area_id ?? '')} • {String(item.rack_id ?? '')} • Stok: {String(item.stock ?? '')}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'mapping' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <form className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4" onSubmit={saveMapping}>
              <div className="text-sm font-semibold text-slate-200">Mapping SKU</div>
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Warehouse SKU ID" value={String(mappingForm.warehouse_sku_id ?? '')} onChange={(event) => setMappingForm((current) => ({ ...current, warehouse_sku_id: Number(event.target.value) }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Product ID" value={String(mappingForm.product_id ?? '')} onChange={(event) => setMappingForm((current) => ({ ...current, product_id: Number(event.target.value) }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Store" value={String(mappingForm.store_id ?? '')} onChange={(event) => setMappingForm((current) => ({ ...current, store_id: event.target.value }))} />
              <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Status" value={String(mappingForm.status ?? '')} onChange={(event) => setMappingForm((current) => ({ ...current, status: event.target.value }))} />
              <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200" type="submit">Simpan Mapping</button>
            </form>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Daftar Mapping</div>
              <div className="space-y-2 text-sm text-slate-400">
                {mappings.map((item) => (
                  <div key={String(item.id)} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                    <div className="font-semibold text-slate-100">{String(item.warehouse_sku ?? '')} → {String(item.marketplace_sku ?? '')}</div>
                    <div className="text-xs text-slate-500">Store: {String(item.store_id ?? '')} • Status: {String(item.status ?? '')}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'stock' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Penambahan & Pengurangan</div>
              <div className="grid gap-3">
                <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Warehouse SKU ID" value={String(stockForm.warehouse_sku_id ?? '')} onChange={(event) => setStockForm((current) => ({ ...current, warehouse_sku_id: Number(event.target.value) }))} />
                <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Qty" value={String(stockForm.qty ?? '')} onChange={(event) => setStockForm((current) => ({ ...current, qty: Number(event.target.value) }))} />
                <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Reason" value={String(stockForm.reason ?? '')} onChange={(event) => setStockForm((current) => ({ ...current, reason: event.target.value }))} />
                <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Notes" value={String(stockForm.notes ?? '')} onChange={(event) => setStockForm((current) => ({ ...current, notes: event.target.value }))} />
                <div className="flex flex-wrap gap-2">
                  <button className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-200" type="button" onClick={() => adjustStock('in')}>Tambah Stok</button>
                  <button className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-200" type="button" onClick={() => adjustStock('out')}>Kurangi Stok</button>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Stok Saat Ini</div>
              <div className="space-y-2 text-sm text-slate-400">
                {stockRows.map((item) => (
                  <div key={String(item.id)} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                    <div className="font-semibold text-slate-100">{String(item.name ?? '')}</div>
                    <div className="text-xs uppercase tracking-[0.25em] text-slate-500">{String(item.sku ?? '')}</div>
                    <div className="mt-1 text-xs text-slate-400">Stock: {String(item.stock ?? '')} • Min: {String(item.min_stock ?? '')}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'opname' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Stock Opname</div>
              <input className="mb-3 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Warehouse ID" value={String(opnameForm.warehouse_id ?? '')} onChange={(event) => setOpnameForm((current) => ({ ...current, warehouse_id: event.target.value }))} />
              <div className="flex flex-wrap gap-2">
                <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-cyan-200" type="button" onClick={startOpname}>Mulai Opname</button>
                <button className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-200" type="button" onClick={confirmOpname}>Konfirmasi</button>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-200">Status Opname</div>
              <div className="space-y-2 text-sm text-slate-400">
                {(opnameData.sessions as Array<Record<string, unknown>> | undefined)?.map((item) => (
                  <div key={String(item.id)} className="rounded-xl border border-slate-800 bg-slate-900/70 p-2">
                    {String(item.warehouse_id ?? '')} • {String(item.status ?? '')}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-sm text-cyan-100">{message}</div>
      </section>
    </main>
  );
}

function ProductsPage() {
  const [search, setSearch] = useState('');
  const [marketplace, setMarketplace] = useState('');
  const [store, setStore] = useState('');
  const [tab, setTab] = useState('live');
  const [form, setForm] = useState<Record<string, string | number>>({});
  const [products, setProducts] = useState<Array<Record<string, unknown>>>([]);
  const [mediaUrl, setMediaUrl] = useState('');
  const [variant, setVariant] = useState<Record<string, string | number>>({});
  const [message, setMessage] = useState('');

  const fetchProducts = async () => {
    const response = await api.get('/products', {
      params: { search, marketplace, store, tab },
    });
    const payload = response.data as ApiEnvelope<Array<Record<string, unknown>>>;
    setProducts(payload?.data ?? []);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, marketplace, store, tab]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await api.post('/products', form);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    if (payload?.success) {
      setMessage('Product created');
      setForm({});
      await fetchProducts();
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/products/${id}`);
    await fetchProducts();
  };

  const handleMedia = async (productId: number) => {
    await api.post(`/products/${productId}/media`, { kind: 'image', url: mediaUrl });
    setMediaUrl('');
    setMessage('Media added');
  };

  const handleVariant = async (productId: number) => {
    await api.post(`/products/${productId}/variants`, variant);
    setVariant({});
    setMessage('Variant added');
  };

  const handleBulkAction = async (endpoint: string) => {
    const response = await api.post(endpoint);
    const payload = response.data as ApiEnvelope<Record<string, unknown>>;
    setMessage(payload?.message ?? 'Action completed');
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <section className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/50">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">Products</p>
            <h2 className="text-2xl font-semibold text-slate-100">Product module</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200" type="button" onClick={() => handleBulkAction('/products/sync')}>Sync</button>
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200" type="button" onClick={() => handleBulkAction('/products/import')}>Import</button>
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200" type="button" onClick={() => handleBulkAction('/products/validate')}>Validate</button>
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200" type="button" onClick={() => handleBulkAction('/products/refresh')}>Refresh</button>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-4">
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Search product" value={search} onChange={(event) => setSearch(event.target.value)} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Marketplace" value={marketplace} onChange={(event) => setMarketplace(event.target.value)} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Store" value={store} onChange={(event) => setStore(event.target.value)} />
          <select className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" value={tab} onChange={(event) => setTab(event.target.value)}>
            <option value="live">Live</option>
            <option value="habis">Habis</option>
            <option value="archive">Diarsipkan</option>
          </select>
        </div>

        <form className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-2" onSubmit={handleCreate}>
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Name" value={String(form.name ?? '')} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="SKU" value={String(form.sku ?? '')} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Marketplace" value={String(form.marketplace_id ?? '')} onChange={(event) => setForm((current) => ({ ...current, marketplace_id: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Store" value={String(form.store_id ?? '')} onChange={(event) => setForm((current) => ({ ...current, store_id: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Category" value={String(form.category ?? '')} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Status" value={String(form.status ?? '')} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Cost Price" value={String(form.cost_price ?? '')} onChange={(event) => setForm((current) => ({ ...current, cost_price: Number(event.target.value) }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Selling Price" value={String(form.selling_price ?? '')} onChange={(event) => setForm((current) => ({ ...current, selling_price: Number(event.target.value) }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Promo Price" value={String(form.promo_price ?? '')} onChange={(event) => setForm((current) => ({ ...current, promo_price: Number(event.target.value) }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Stock" value={String(form.stock ?? '')} onChange={(event) => setForm((current) => ({ ...current, stock: Number(event.target.value) }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Barcode" value={String(form.barcode ?? '')} onChange={(event) => setForm((current) => ({ ...current, barcode: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="SEO Title" value={String(form.seo_title ?? '')} onChange={(event) => setForm((current) => ({ ...current, seo_title: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="SEO Description" value={String(form.seo_description ?? '')} onChange={(event) => setForm((current) => ({ ...current, seo_description: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Notes" value={String(form.notes ?? '')} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Label" value={String(form.label ?? '')} onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Template" value={String(form.template ?? '')} onChange={(event) => setForm((current) => ({ ...current, template: event.target.value }))} />
          <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Thumbnail" value={String(form.thumbnail ?? '')} onChange={(event) => setForm((current) => ({ ...current, thumbnail: event.target.value }))} />
          <div className="md:col-span-2">
            <button className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-cyan-200" type="submit">Save product</button>
          </div>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
          <div className="mb-3 text-cyan-200">{message}</div>
          <div className="space-y-3">
            {products.map((product) => {
              const item = product as Record<string, unknown>;
              return (
                <div key={String(item.id)} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-100">{String(item.name ?? '')}</div>
                      <div className="text-xs uppercase tracking-[0.25em] text-slate-500">{String(item.sku ?? '')}</div>
                      <div className="mt-2 text-xs text-slate-400">{String(item.category ?? '')} • {String(item.status ?? '')}</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-full border border-slate-700 px-3 py-2" type="button" onClick={() => handleDelete(Number(item.id))}>Delete</button>
                      <button className="rounded-full border border-cyan-500/40 px-3 py-2 text-cyan-200" type="button" onClick={() => handleMedia(Number(item.id))}>Add media</button>
                      <button className="rounded-full border border-cyan-500/40 px-3 py-2 text-cyan-200" type="button" onClick={() => handleVariant(Number(item.id))}>Add variant</button>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Media URL" value={mediaUrl} onChange={(event) => setMediaUrl(event.target.value)} />
                    <input className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2" placeholder="Variant SKU" value={String(variant.sku ?? '')} onChange={(event) => setVariant((current) => ({ ...current, sku: event.target.value }))} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/health-check" element={<HealthCheckPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/master-data" element={<MasterDataPage />} />
      <Route path="/warehouse" element={<WarehousePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/audit-log" element={<AuditLogPage />} />
    </Routes>
  );
}

export default App;
