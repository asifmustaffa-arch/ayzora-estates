import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { findSession, type Bindings } from './auth';
const enquiries = new Hono<{ Bindings: Bindings }>();
const map = (r: Record<string, unknown>) => ({id:r.id, customerName:r.customer_name, phone:r.phone, message:r.message, propertyId:r.property_id, propertyTitle:r.property_title, propertySlug:r.property_slug, status:r.status, createdAt:r.created_at, isSample:false});
enquiries.post('/enquiries', async c => {
  if (c.req.header('Origin') !== new URL(c.req.url).origin) return c.json({error:'Invalid origin.'},403);
  if (!c.req.header('Content-Type')?.startsWith('application/json')) return c.json({error:'Invalid content type.'},415);
  const reader = c.req.raw.body?.getReader();
  if (!reader) return c.json({error:'Missing body.'},400);
  let size=0; const decoder=new TextDecoder(); let raw='';
  while(true) { const {done,value}=await reader.read(); if(done) break; size+=value.byteLength; if(size>16384){await reader.cancel(); return c.json({error:'Request too large.'},413);} raw+=decoder.decode(value,{stream:true}); }
  let body; try {body=JSON.parse(raw+decoder.decode());} catch {return c.json({error:'Invalid request.'},400);}
  if (!body || typeof body.customerName!=='string' || typeof body.phone!=='string' || typeof body.message!=='string') return c.json({error:'Invalid enquiry.'},400);
  const name=body.customerName.trim(), phone=body.phone.replace(/[\s()-]/g,''), message=body.message.trim();
  if(!name || name.length>120 || !/^\+?[0-9]{10,15}$/.test(phone) || !message || message.length>4000) return c.json({error:'Enter a valid name, phone number and message.'},400);
  if (body.propertyId != null) return c.json({error:'Individual property enquiries are unavailable.'},400);
  const id=crypto.randomUUID(); const now=new Date().toISOString();
  const result=await c.env.DB.prepare("INSERT INTO enquiries (id,customer_name,phone,message,property_id,property_title,property_slug,status,created_at,is_sample) SELECT ?,?,?,?,?,?,?,'new',?,0 WHERE (SELECT count(*) FROM enquiries WHERE phone=? AND created_at>?) < 5").bind(id,name,phone,message,null,null,null,now,phone,new Date(Date.now()-3600000).toISOString()).run();
  if(!result.meta.changes)return c.json({error:'Too many enquiries. Please try later.'},429);
  return c.json({id},201);
});
enquiries.use('/admin/enquiries', async(c,next)=>{c.header('Cache-Control','no-store');const token=getCookie(c,'__Host-vk_admin_session');if(!token||!await findSession(c.env,token))return c.json({error:'Unauthorized.'},401);await next();});
enquiries.use('/admin/enquiries/*', async(c,next)=>{c.header('Cache-Control','no-store');const token=getCookie(c,'__Host-vk_admin_session');if(!token||!await findSession(c.env,token))return c.json({error:'Unauthorized.'},401);if(c.req.method!=='GET'&&c.req.header('Origin')!==new URL(c.req.url).origin)return c.json({error:'Invalid origin.'},403);await next();});
enquiries.get('/admin/enquiries',async c=>{const rows=await c.env.DB.prepare('SELECT * FROM enquiries WHERE is_sample=0 ORDER BY created_at DESC').all<Record<string,unknown>>();return c.json(rows.results.map(map));});
enquiries.patch('/admin/enquiries/:id',async c=>{const body=await c.req.json().catch(()=>null);if(!body||!['new','contacted','closed'].includes(body.status))return c.json({error:'Invalid status.'},400);const row=await c.env.DB.prepare('UPDATE enquiries SET status=? WHERE id=? AND is_sample=0 RETURNING *').bind(body.status,c.req.param('id')).first<Record<string,unknown>>();return row?c.json(map(row)):c.json({error:'Enquiry not found.'},404);});
export default enquiries;
