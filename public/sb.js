/* StratAtlas production backend: Supabase (auth, database, realtime) + Razorpay via /api functions.
   app.js detects window.SB and routes all reads and writes here. */
(function(){
const C=window.STRAT_CONFIG||{};
if(!/^https:\/\//.test(C.supabaseUrl||'')||!C.supabaseAnonKey||/HERE/.test(C.supabaseAnonKey)||!window.supabase){console.warn('Supabase not configured');return}
const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
const ms=t=>t?new Date(t).getTime():0, iso=v=>v?new Date(v).toISOString():null;

/* row <-> app object mappers */
const M={
 blog:{t:'blog',from:r=>({id:r.id,title:r.title,body:r.body,tags:r.tags||[],publishedAt:ms(r.published_at),author:r.author}),
  to:d=>({title:d.title,body:d.body,tags:d.tags||[],published_at:iso(d.publishedAt)||new Date().toISOString()})},
 jobs:{t:'jobs',from:r=>({id:r.id,title:r.title,company:r.company,location:r.location,type:r.type,mode:r.mode,category:r.category,experience:r.experience,salary:r.salary,description:r.description,apply:r.apply,postedAt:ms(r.posted_at)}),
  to:d=>({title:d.title,company:d.company,location:d.location,type:d.type,mode:d.mode,category:d.category,experience:d.experience,salary:d.salary,description:d.description,apply:d.apply,posted_at:iso(d.postedAt)||new Date().toISOString()})},
 forum:{t:'forum',from:r=>({id:r.id,title:r.title,topic:r.topic,body:r.body,author:r.author,createdAt:ms(r.created_at),lastAt:ms(r.last_at),pinned:r.pinned,locked:r.locked}),
  to:d=>{const o={};if('title'in d)o.title=d.title;if('topic'in d)o.topic=d.topic;if('body'in d)o.body=d.body;if('pinned'in d)o.pinned=d.pinned;if('locked'in d)o.locked=d.locked;return o}},
 comments:{t:'comments',from:r=>({id:r.id,body:r.body,author:r.author,createdAt:ms(r.created_at)}),to:d=>({body:d.body})},
 profiles:{t:'profiles',from:r=>({id:r.id,name:r.name,headline:r.headline,location:r.location,bio:r.bio,skills:r.skills||[],isAdmin:r.is_admin}),
  to:d=>({name:d.name,headline:d.headline,location:d.location,bio:d.bio,skills:d.skills||[],updated_at:new Date().toISOString()})}};
const adFrom=r=>({id:r.id,owner:r.owner,plan:r.plan,amount:r.amount,txn:r.razorpay_payment_id||r.razorpay_order_id||'',status:r.status==='paid'?'paid':r.status,reason:r.reason,
 submittedAt:ms(r.submitted_at||r.paid_at||r.created_at),publishedAt:ms(r.published_at),expiresAt:ms(r.expires_at),...(r.fields||{})});

const SB={sb,uid:null,isAdmin:false,
 async init(S){const {data}=await sb.auth.getSession();const u=data.session&&data.session.user;this.uid=u?u.id:null;this.email=u?u.email:'';
  if(this.uid){const {data:p}=await sb.from('profiles').select('is_admin').eq('id',this.uid).maybeSingle();this.isAdmin=!!(p&&p.is_admin)}
  sb.auth.onAuthStateChange((ev,session)=>{const id=session&&session.user?session.user.id:null;if(id!==this.uid)setTimeout(()=>{if(/access_token|error_description/.test(location.hash))history.replaceState(null,'',location.pathname);location.reload()},50)});
  S.uid=this.uid;S.signedIn=!!this.uid;S.isAdmin=this.isAdmin;S.canWrite=!!this.uid},
 async sendCode(email){const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:location.origin+'/'}});if(error)throw error},
 async verifyCode(email,token){const {error}=await sb.auth.verifyOtp({email,token,type:'email'});if(error)throw error},
 async signOut(){await sb.auth.signOut()},

 /* collections: blog, jobs, forum, profiles, forum/<id>/comments, ads, adq */
 watch(col,cb){let q,map,table,filter;
  const cm=col.match(/^forum\/([^/]+)\/comments$/);
  if(cm){table='comments';map=M.comments.from;q=()=>sb.from('comments').select('*').eq('thread_id',cm[1]).order('created_at');filter=`thread_id=eq.${cm[1]}`}
  else if(col==='ads'){table='ad_submissions';map=adFrom;q=()=>sb.from('ad_submissions').select('*').eq('status','published').gt('expires_at',new Date().toISOString())}
  else if(col==='adq'){table='ad_submissions';q=()=>sb.from('ad_submissions').select('*').neq('status','awaiting_payment').order('created_at');
   map=null;const group=rows=>{const g={};rows.forEach(r=>{(g[r.owner]=g[r.owner]||{id:r.owner,items:{}}).items[r.id]=adFrom(r)});return Object.values(g)};
   const run=async()=>{const {data,error}=await q();if(error){console.warn(error);return cb(null,error)}cb(group(data||[]))};run();
   const ch=sb.channel('adq').on('postgres_changes',{event:'*',schema:'public',table},run).subscribe();return()=>sb.removeChannel(ch)}
  else{const m=M[col];table=m.t;map=m.from;q=()=>sb.from(m.t).select('*')}
  const run=async()=>{const {data,error}=await q();if(error){console.warn(error);return cb(null,error)}cb((data||[]).map(map))};run();
  const ch=sb.channel('w-'+col+'-'+Math.random().toString(36).slice(2)).on('postgres_changes',Object.assign({event:'*',schema:'public',table},filter?{filter}:{}),run).subscribe();
  return()=>sb.removeChannel(ch)},
 watchDoc(path,cb){const m=path.match(/^adq\/(.+)$/);if(!m||!this.uid){cb(null);return()=>{}}
  const run=async()=>{const {data}=await sb.from('ad_submissions').select('*').eq('owner',this.uid).neq('status','awaiting_payment').order('created_at');const items={};(data||[]).forEach(r=>items[r.id]=adFrom(r));cb({id:this.uid,items})};run();
  const ch=sb.channel('mine').on('postgres_changes',{event:'*',schema:'public',table:'ad_submissions',filter:`owner=eq.${this.uid}`},run).subscribe();return()=>sb.removeChannel(ch)},
 async set(path,data){const parts=path.split('/');
  if(parts[0]==='forum'&&parts[2]==='comments'){const {error}=await sb.from('comments').insert({thread_id:parts[1],body:data.body});if(error)throw error;return}
  const m=M[parts[0]];if(!m)throw new Error('Unsupported path '+path);const id=parts[1];const row=m.to(data);
  if(parts[0]==='profiles'){const {error}=await sb.from('profiles').upsert({id:this.uid,...row});if(error)throw error;return}
  const isUuid=/^[0-9a-f-]{36}$/.test(id);
  const {error}=isUuid?await sb.from(m.t).upsert({id,...row}):await sb.from(m.t).insert(row);if(error)throw error},
 async update(path,data){const [c,id]=path.split('/');const m=M[c];if(!m)return;const {error}=await sb.from(m.t).update(m.to(data)).eq('id',id);if(error)throw error},
 async del(path){const parts=path.split('/');const t=parts[2]==='comments'?'comments':(M[parts[0]]||{}).t;const id=parts[parts.length-1];const {error}=await sb.from(t).delete().eq('id',id);if(error)throw error},

 /* marketplace */
 async token(){const {data}=await sb.auth.getSession();return data.session&&data.session.access_token},
 async pay(plan,prefill){const tk=await this.token();if(!tk)throw new Error('Please sign in first');
  const r=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:JSON.stringify({plan})});
  const o=await r.json();if(!r.ok)throw new Error(o.error||'Could not start payment');
  if(!window.Razorpay)throw new Error('Payment window failed to load');
  return await new Promise((resolve,reject)=>{const rz=new window.Razorpay({key:o.key_id,order_id:o.order_id,amount:o.amount*100,currency:'INR',name:'StratAtlas',description:(plan==='pinned'?'Pinned':'Standard')+' marketplace ad - 72 hours',prefill:{email:prefill&&prefill.email||this.email||''},theme:{color:'#ff4a1c'},
   handler:async(resp)=>{try{const v=await fetch('/api/verify',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:JSON.stringify({submission_id:o.submission_id,...resp})});const vj=await v.json();if(!v.ok)throw new Error(vj.error||'Verification failed');resolve({id:o.submission_id,txn:resp.razorpay_payment_id})}catch(e){reject(e)}},
   modal:{ondismiss:()=>reject(new Error('Payment cancelled'))}});rz.open()})},
 async submitFields(id,fields){const {error}=await sb.from('ad_submissions').update({fields,status:'pending',submitted_at:new Date().toISOString()}).eq('id',id);if(error)throw error},
 async approve(id){const now=Date.now();const {error}=await sb.from('ad_submissions').update({status:'published',published_at:new Date(now).toISOString(),expires_at:new Date(now+72*3600e3).toISOString()}).eq('id',id);if(error)throw error},
 async reject(id,reason){const {error}=await sb.from('ad_submissions').update({status:'rejected',reason}).eq('id',id);if(error)throw error},
 async remove(id,status){const {error}=await sb.from('ad_submissions').update({status:status||'removed'}).eq('id',id);if(error)throw error}};
window.SB=SB;
})();
