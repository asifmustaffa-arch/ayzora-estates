const fs=require('node:fs');
const raw=process.argv[2]; if(!raw)throw Error('Provide the final HTTPS website origin.');
const u=new URL(raw); if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.hostname==='localhost'||u.hostname==='127.0.0.1')throw Error('Use the final public HTTPS origin only.');
const origin=u.origin;
const routes=['/','/buy-property','/sell-property','/about','/contact','/privacy-policy'];
fs.writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('public/robots.txt','User-agent: *\nDisallow: /admin\nDisallow: /api/\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
console.log('Sitemap and robots.txt configured for '+origin);
