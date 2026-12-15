const enc=new TextEncoder(),dec=new TextDecoder(),DAY=864e5,PLANS={term:150,year:365,three:1095};
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const hk=env=>crypto.subtle.importKey('raw',enc.encode(env.SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function session(env,id){const p=b64u(enc.encode(JSON.stringify({id,exp:Date.now()+30*DAY})));return p+'.'+b64u(await crypto.subtle.sign('HMAC',await hk(env),enc.encode(p)))}
async function who(req,env){const[p,s]=(req.headers.get('authorization')||'').slice(7).split('.');if(!s)return null;try{if(!await crypto.subtle.verify('HMAC',await hk(env),ub(s),enc.encode(p)))return null;const o=JSON.parse(dec.decode(ub(p)));return o.exp>Date.now()?o.id:null}catch{return null}}
async function lic(env,id){
 const sub=await env.DB.prepare('SELECT plan,ends FROM subscriptions WHERE school_id=? ORDER BY ends DESC LIMIT 1').bind(id).first(),active=!!sub&&sub.ends>Date.now();
 const p=b64u(enc.encode(JSON.stringify({school:id,plan:sub?.plan||null,exp:active?sub.ends:0,iat:Date.now(),graceDays:7})));
 const key=await crypto.subtle.importKey('jwk',JSON.parse(env.LICENSE_PRIVATE_JWK),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 return{active,plan:sub?.plan||null,ends:sub?.ends||0,license:p+'.'+b64u(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(p)))}}
export default{async fetch(req,env){
 const u=new URL(req.url),path=u.pathname;
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(path=='/api/auth/google'&&req.method=='POST'){
  const{credential}=await req.json().catch(()=>({}));if(!credential)return J({error:'missing'},400);
  const g=await(await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(credential))).json();
  if(g.aud!==env.GOOGLE_CLIENT_ID||g.email_verified!=='true'||!g.email)return J({error:'invalid token'},401);
  const email=g.email.toLowerCase();
  await env.DB.prepare('INSERT OR IGNORE INTO schools(email,created_at) VALUES(?,?)').bind(email,Date.now()).run();
  const s=await env.DB.prepare('SELECT id FROM schools WHERE email=?').bind(email).first();
  return J({email,session:await session(env,s.id),...await lic(env,s.id)})}
 if(path=='/api/admin/activate'&&req.method=='POST'){
  if(!env.ADMIN_KEY||req.headers.get('x-admin-key')!==env.ADMIN_KEY)return J({error:'forbidden'},403);
  const{email,plan}=await req.json().catch(()=>({}));if(!PLANS[plan])return J({error:'plan must be term|year|three'},400);
  const s=await env.DB.prepare('SELECT id FROM schools WHERE email=?').bind(String(email).toLowerCase()).first();if(!s)return J({error:'school not registered'},404);
  const cur=await env.DB.prepare('SELECT MAX(ends) e FROM subscriptions WHERE school_id=?').bind(s.id).first(),from=Math.max(Date.now(),cur?.e||0),ends=from+PLANS[plan]*DAY;
  await env.DB.prepare('INSERT INTO subscriptions(school_id,plan,starts,ends) VALUES(?,?,?,?)').bind(s.id,plan,from,ends).run();
  return J({ok:true,ends:new Date(ends).toISOString()})}
 const id=await who(req,env);if(!id)return J({error:'unauthorized'},401);
 if(path=='/api/license')return J(await lic(env,id));
 if(path=='/api/backup'){
  if(req.method=='GET'){const r=await env.DB.prepare('SELECT data,updated FROM backups WHERE school_id=?').bind(id).first();return r?J(r):J({error:'none'},404)}
  if(req.method=='PUT'){const l=await lic(env,id);if(!l.active)return J({error:'subscription required'},402);const t=await req.text();if(t.length>1500000)return J({error:'too large'},413);
   await env.DB.prepare('INSERT INTO backups(school_id,data,updated) VALUES(?,?,?) ON CONFLICT(school_id) DO UPDATE SET data=excluded.data,updated=excluded.updated').bind(id,t,Date.now()).run();return J({ok:true})}}
 return J({error:'not found'},404)}}
