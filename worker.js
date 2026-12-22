// Cloudflare Worker: secrets nga GH_TOKEN ug DEL_PASS
const REPO='rjsoccer45-cyber/chord-editor';
const SITE='https://rjsoccer45-cyber.github.io';
const OK=/^library\/(index\.json|files\/[a-z0-9]+\.[a-z]+)$/;
export default{async fetch(req,env){
 const cors={'Access-Control-Allow-Origin':SITE,'Access-Control-Allow-Methods':'GET,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Accept,X-Del-Pass'};
 const reply=(t,s)=>new Response(t,{status:s,headers:cors});
 if(req.method==='OPTIONS')return reply(null,204);
 const path=new URL(req.url).pathname.slice(1);
 if(req.headers.get('Origin')!==SITE||!OK.test(path)||!['GET','PUT','DELETE'].includes(req.method))return reply('Dili gitugot',403);
 const gh=(accept,method,body)=>fetch('https://api.github.com/repos/'+REPO+'/contents/'+path,{method,body,headers:{Authorization:'Bearer '+env.GH_TOKEN,Accept:accept,'User-Agent':'jlf-worker','Content-Type':'application/json'}});
 const pass=!!env.DEL_PASS&&req.headers.get('X-Del-Pass')===encodeURIComponent(env.DEL_PASS);
 const body=req.method==='GET'?undefined:await req.text();
 if(req.method==='DELETE'&&(!pass||path==='library/index.json'))return reply('Dili gitugot',403);
 if(req.method==='PUT'&&path==='library/index.json'&&!pass){ // password kung naay mawala sa lista
  const cur=await gh('application/vnd.github.raw+json','GET');
  if(cur.ok){
   const old=await cur.json();
   const bin=atob(JSON.parse(body).content),next=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))));
   const ids=new Set(next.map(x=>x.uid));
   if(old.some(x=>!ids.has(x.uid)))return reply('Bawal mapapas',403);
  }else if(cur.status!==404)return reply('GitHub error',502);
 }
 const r=await gh(req.headers.get('Accept')||'application/vnd.github+json',req.method,body);
 return new Response(r.body,{status:r.status,headers:{...cors,'Content-Type':r.headers.get('Content-Type')||'application/json'}});
}};
