import { useMemo, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { EmptyState } from '../../components/admin/AdminStates';
import { Badge } from '../../components/ui/Badge';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';
import type { EnquiryStatus } from '../../types/admin';
import { buildDirectWhatsAppUrl } from '../../utils/contactLinks';

export function AdminEnquiriesPage() {
  const { enquiries, updateEnquiryStatus, businessSettings } = useSiteData();
  const { adminUser } = useAdminAuth();
  const { notify } = useToast();
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return enquiries;
    return enquiries.filter((e) => e.status === statusFilter);
  }, [enquiries, statusFilter]);

  async function handleStatusChange(id: string, nextStatus: EnquiryStatus) {
    try {
    await updateEnquiryStatus(adminUser, id, nextStatus);
    notify(`Enquiry status updated to "${nextStatus}".`, 'success');
    } catch (err) { notify(err instanceof Error ? err.message : "Update failed.", "error"); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">Customer Enquiries</h1>
        <p className="text-sm text-charcoal-soft">
          Track buyer, seller &amp; general enquiries, update follow-up status, or reply directly via phone call or WhatsApp.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'new', 'contacted', 'closed'] as const).map((tab) => {
          const count =
            tab === 'all'
              ? enquiries.length
              : enquiries.filter((e) => e.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-forest-900 text-ivory'
                  : 'border border-ivory-border bg-white text-charcoal-soft hover:bg-ivory-deep'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No enquiries in this status"
          description="New enquiries submitted on the public site appear here during the active session."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-ivory-border bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-charcoal">{enq.customerName}</h2>
                    {enq.isSample ? <Badge tone="gold">Sample</Badge> : null}
                    <Badge
                      tone={
                        enq.status === 'new'
                          ? 'gold'
                          : enq.status === 'contacted'
                            ? 'forest'
                            : 'ivory'
                      }
                    >
                      {enq.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    {enq.phone} • Received: {enq.createdAt}
                  </p>
                </div>

                <label className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-charcoal-muted">Status:</span>
                  <select
                    value={enq.status}
                    onChange={(e) => handleStatusChange(enq.id, e.target.value as EnquiryStatus)}
                    className="rounded-lg border border-ivory-border bg-ivory/70 px-2.5 py-1.5 text-xs font-semibold text-charcoal focus:border-forest-800 focus:outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </div>

              <p className="rounded-xl bg-ivory/70 p-3.5 text-sm text-charcoal-soft border border-ivory-border/70">
                {enq.message}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-charcoal-muted">
                  {enq.propertyTitle ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span>Property Reference:</span>
                      <strong className="text-charcoal">{enq.propertyTitle}</strong>
                    </span>
                  ) : (
                    <span>{enq.message.startsWith("Buy property:") ? "Buyer Enquiry" : enq.message.startsWith("Sell property:") ? "Seller Enquiry" : "General Website Enquiry"}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${enq.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-border bg-white px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-forest-800"
                  >
                    <Phone className="h-3.5 w-3.5 text-forest-800" />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildDirectWhatsAppUrl(
                      enq.phone,
                      `Hello ${enq.customerName}, regarding your enquiry with ${businessSettings.brandName}${
                        enq.propertyTitle ? ` for ${enq.propertyTitle}` : ''
                      }.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-3 py-1.5 text-xs font-semibold text-ivory hover:bg-forest-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-gold-400" />
                    <span>WhatsApp Reply</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
