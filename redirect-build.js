/* Redirect-only website. Reads the public sitemap; publishes no lesson contents or private code. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const OLD='https://bangxanh.github.io', NEW='https://bangxanh.pages.dev';
const dir=path.resolve(process.argv[2]||'out'); const local=process.argv[3];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const j=s=>JSON.stringify(s).replace(/</g,'\\u003c');
function page(destination, root=false, fallback=false){
 const url=destination+(root?'#home':'');
 const js=fallback?'var p=location.pathname;location.replace('+j(NEW)+'+p+location.search+location.hash);':'var dest='+j(destination)+';location.replace(dest+location.search+(location.hash||'+j(root?'#home':'')+'));';
 return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bảng Xanh đã chuyển địa chỉ</title>'+(fallback?'<meta name="robots" content="noindex">':'<link rel="canonical" href="'+esc(destination)+'"><meta http-equiv="refresh" content="0;url='+esc(url)+'">')+'</head><body><p>Trang Bảng Xanh đã chuyển đến <a href="'+esc(url)+'">'+esc(url)+'</a>.</p><script>'+js+'</script></body></html>\n';
}
function write(rel,content){const target=path.resolve(dir,rel);if(!target.startsWith(dir+path.sep))throw Error('Invalid output path');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);}
async function run(){
 const xml=local?fs.readFileSync(local,'utf8'):await (await fetch(NEW+'/sitemap.xml',{signal:AbortSignal.timeout(30000)})).text();
 const all=Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1].trim());const seen=new Set();
 for(const v of all){
  const u=new URL(v);
  if(u.origin!==NEW||u.search||u.hash||!/^[\/a-zA-Z0-9_.-]*$/.test(u.pathname)||u.pathname.split('/').some(p=>p==='..'))continue;
  const rel=u.pathname.slice(1);if(!rel||rel==='index.html'||seen.has(u.pathname))continue;seen.add(u.pathname);
  // Built lesson paths use directory index or .html pretty URLs; support both.
  const file=rel.endsWith('/')?rel+'index.html':rel.endsWith('.html')?rel:rel+'.html';write(file,page(u.href));
 }
 write('index.html',page(NEW+'/',true));write('404.html',page(NEW+'/',false,true));
 // Force old installed service workers to retire stale cache without touching local storage.
 write('sw.js',"self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bangxanh-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister())));\n");
 write('.nojekyll','');write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+OLD+'/sitemap.xml\n');
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...seen].map(p=>'<url><loc>'+esc(OLD+p)+'</loc></url>').join('')+'</urlset>');
 // Copy public ownership verification only when explicitly provided as a root file; never copy source/site data.
 for(const f of fs.readdirSync('.').filter(x=>/^google[0-9a-f]{16}\.html$/.test(x))){const c=fs.readFileSync(f,'utf8');if(c.trim()==='google-site-verification: '+f)write(f,c);}
 console.log('Redirect-only pages:',seen.size+1,'(no school data or source)');
}
run().catch(e=>{console.error(e);process.exit(1)});
