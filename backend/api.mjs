const buckets=new Map();
async function limited(req,route,max,period=60000){
  const now=Date.now(),token=req.headers.get('x-shipsite-qa-visit')||req.headers.get('cf-connecting-ip')||'local';
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${route}:${token}`));
  const key=Array.from(new Uint8Array(hash)).join('.');
  if(buckets.size>1000) for(const [id,v] of buckets) if(v.until<=now)buckets.delete(id);
  const old=buckets.get(key),block=old?.until>now?old:{until:now+period,count:0};
  buckets.set(key,block); return ++block.count>max;
}
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const error=(error,status)=>json({ok:false,error},status);
const id=prefix=>prefix+'_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
export async function api(request,env){
  const url=new URL(request.url),route=url.pathname.slice(5),headers=request.headers;
  const post=['_site/contact','_site/events','auth/logout','pay/webhook'].includes(route);
  if(request.method!==(post?'POST':'GET'))return error('method',405);
  if(post && route!=='pay/webhook' && ((headers.has('origin')&&headers.get('origin')!==url.origin)||headers.get('sec-fetch-site')==='cross-site'))return error('origin',403);
  // No accounts or sales on the free-first launch.
  switch(route){
    case 'auth/config':return json({enabled:false,google:false,ready:false});
    case 'auth/me':return json({user:null,authenticated:false});
    case 'auth/logout':return json({ok:true});
    case 'auth/google/start':case 'auth/google/callback':
      if(await limited(request,route,route.endsWith('start')?10:20))return Response.redirect(url.origin+'/?auth=limited',303);
      return error('api_key_missing',503);
    case 'pay/status':return json({keysBound:false,ready:false,mode:'setup',project:env.SHIPSITE_PROJECT_ID,products:[]});
    case 'pay/plan':return json({plan:'free',paid:false,active:false});
    case 'pay/checkout':case 'pay/return':case 'pay/webhook':case 'pay/portal':return error('sales_disabled',403);
    case '_site/contact':case '_site/events':break;
    default:return error('not_found',404);
  }
  const contact=route==='_site/contact';
  if(await limited(request,route,contact?5:120,contact?600000:60000))return error('rate_limited',429);
  if(+headers.get('content-length')>32768)return error('too_large',413);
  let data;
  try{const text=await request.text();if(text.length>32768)return error('too_large',413);data=JSON.parse(text)}catch{return error('invalid_request',400)}
  if(!data||typeof data!=='object')return error('invalid_request',400);
  const now=new Date().toISOString();
  try{
    if(contact){
      const {name='',email,message}=data;
      if(typeof name!=='string'||name.length>150||typeof email!=='string'||email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(email)||typeof message!=='string'||!message.trim()||message.length>6000)return error('invalid_message',400);
      await env.DB.prepare('INSERT INTO shipsite_contact_messages (id,path,payload,created_at) VALUES (?,?,?,?)').bind(id('msg'),'/contact/',JSON.stringify({name,email,message}),now).run();
    }else{
      const {name,path,props={}}=data;
      if(typeof name!=='string'||!(/^[a-z][a-z0-9_]{1,39}$/).test(name)||['purchase','refund','checkout_started'].includes(name)||typeof path!=='string'||!/^\/(?:[a-z-]+\/)?$/.test(path))return error('invalid_event',400);
      const safe={};
      for(const [k,v] of Object.entries(props||{})){
        if(!/^(entrance|probe|retry|tool|capability|operation|reason|error|format|duration|duration_ms|where|plan|offer|moment|variant|experiment|utm_source|utm_medium|utm_campaign|utm_content|source|placement|result|state|code|product|tier)$/.test(k))continue;
        if(typeof v==='boolean'||typeof v==='number'||(typeof v==='string'&&/^[\w./: -]{1,80}$/.test(v)))safe[k]=v;
      }
      if(headers.get('x-shipsite-probe')==='1'||headers.has('x-shipsite-qa-visit'))safe.probe=1;
      await env.DB.prepare('INSERT INTO shipsite_events (id,name,path,props,occurred_at,sid) VALUES (?,?,?,?,?,?)').bind(id('evt'),name,path,JSON.stringify(safe),now,'').run();
    }
    return json({ok:true});
  }catch{return error('storage_unavailable',503)}
}
