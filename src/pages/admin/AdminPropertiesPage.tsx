import { useMemo, useRef, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/admin/AdminStates';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { StatusBadge } from '../../components/ui/Badge';
import { ButtonLink } from '../../components/ui/Button';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';
import { PROPERTY_CATEGORIES } from '../../data/siteConfig';
import type { Property } from '../../types/property';
import { formatInrCompact, getCategoryLabel } from '../../utils/formatters';

export function AdminPropertiesPage() {
  const {
    properties,
    isLoading,
    propertyError,
    deleteProperty,
  } = useSiteData();
  const { adminUser } = useAdminAuth();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Property | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;

      if (q) {
        const hay = `${item.title} ${item.mandal} ${item.village} ${item.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, query, categoryFilter, statusFilter]);

  async function runAction(action: () => Promise<void>, message: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await action();
      notify(message, 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Property operation failed.', 'error');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const item = pendingDelete;
    void runAction(async () => {
      await deleteProperty(adminUser, item.id);
      setPendingDelete(null);
    }, `Deleted "${item.title}".`);
  }

  if (isLoading) return <div className="p-8 text-center">Loading properties...</div>;
  if (propertyError) return <div className="p-8 text-red-700" role="alert">{propertyError} Please refresh to retry.</div>;

  const selectClass =
    'rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">Private Property Inventory</h1>
          <p className="text-sm text-charcoal-soft">
            Add, edit or remove private property records. These are not displayed on the public website.
          </p>
        </div>
        <ButtonLink to="/admin/properties/new" variant="primary" size="md">
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </ButtonLink>
      </div>

      {busy && <p role="status" className="text-sm text-charcoal-soft">Saving changes...</p>}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-ivory-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, mandal, village..."
            className="w-full rounded-lg border border-ivory-border bg-ivory/60 pl-9 pr-3 py-2 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={selectClass}
        >
          <option value="all">All Categories</option>
          {PROPERTY_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectClass}
        >
          <option value="all">All Statuses</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
          <option value="upcoming">Upcoming</option>
        </select>

      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching properties"
          description="Adjust your search or add a new property listing."
          action={
            <ButtonLink to="/admin/properties/new" variant="primary" size="sm">
              Add Property
            </ButtonLink>
          }
        />
      ) : (
        <div className="rounded-2xl border border-ivory-border bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-charcoal-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Mandal / Village</th>
                  <th className="px-4 py-3 font-semibold">Area &amp; Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border/70">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-charcoal">{item.title}</p>
                      <p className="text-xs text-charcoal-muted">
                        {getCategoryLabel(item.category)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-charcoal-soft whitespace-nowrap">
                      {item.village}, {item.mandal}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-forest-900 tabular-nums">
                        {formatInrCompact(item.priceInr)}
                      </p>
                      <p className="text-xs text-charcoal-muted tabular-nums">
                        {item.areaValue} {item.areaUnit}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/admin/properties/${item.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-ivory-border px-2.5 py-1.5 text-xs font-medium text-charcoal hover:bg-ivory"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setPendingDelete(item)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Property?"
        description={`Are you sure you want to delete "${pendingDelete?.title}"? This permanently removes it from the database.`}
        confirmLabel="Delete Property"
        onConfirm={confirmDelete}
        onCancel={() => { if (!busyRef.current) setPendingDelete(null); }}
      />
    </div>
  );
}
