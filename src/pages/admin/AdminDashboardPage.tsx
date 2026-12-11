import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { useSiteData } from '../../context/SiteDataContext';
export function AdminDashboardPage() {
  const { enquiries } = useSiteData();
  const buyers = enquiries.filter(e => e.message.startsWith('Buy property:')).length;
  const sellers = enquiries.filter(e => e.message.startsWith('Sell property:')).length;
  const cards = [ ['Total Enquiries', enquiries.length], ['Buyer Enquiries', buyers], ['Seller Enquiries', sellers], ['Other Enquiries', enquiries.length-buyers-sellers], ['New', enquiries.filter(e=>e.status==='new').length], ['Contacted', enquiries.filter(e=>e.status==='contacted').length], ['Closed', enquiries.filter(e=>e.status==='closed').length] ] as const;
  return <div className="space-y-8">
    <div><h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">Dashboard Overview</h1><p className="text-sm text-charcoal-soft">Manage buyer and seller enquiries across Vikarabad district.</p></div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{cards.map(([label,value])=><div key={label} className="rounded-2xl border border-ivory-border bg-white p-5"><p className="text-sm text-charcoal-muted">{label}</p><p className="mt-2 text-3xl font-bold text-forest-900">{value}</p></div>)}</div>
    <div className="rounded-2xl border border-ivory-border bg-white overflow-hidden"><div className="flex items-center justify-between gap-3 p-5 border-b border-ivory-border"><h2 className="text-lg font-semibold">Latest Customer Enquiries</h2><Link className="text-sm font-semibold text-forest-900" to="/admin/enquiries">Open Enquiries</Link></div>
    {enquiries.length===0 && <p className="p-5 text-sm text-charcoal-muted">No enquiries loaded.</p>}
    {enquiries.slice(0,5).map(e=><div key={e.id} className="border-b border-ivory-border p-5 flex flex-wrap justify-between gap-3"><div className="min-w-0"><p className="font-semibold">{e.customerName}</p><p className="text-sm">{e.phone}</p><p className="text-sm text-charcoal-soft break-words">{e.message}</p><p className="text-xs text-charcoal-muted">{new Date(e.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</p></div><Badge tone={e.status==='new'?'gold':e.status==='contacted'?'forest':'ivory'}>{e.status.toUpperCase()}</Badge></div>)}
    </div></div>;
}
