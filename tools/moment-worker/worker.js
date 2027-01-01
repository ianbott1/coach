/* The Moment's weekly leaderboard (README.md here; the game's half is src/core/98_momboard.js). Its own Worker and its own database, so that nothing here can stop the play counter.
   One address, POST / with a line of JSON:
     {op:"name",id,name}          take a nickname, or change it       {ok:1,name} or {no:"taken"|"rude"|"shape"}
     {op:"score",id,g,n,r,c,a}    a scored day; the first one stands   {ok:1} or {no:"late"|"full"|"who"}
     {op:"board",g,w,id?}         a week's board                      {top:[[name,points,days,won,1 if it is you]],n:how many coaches,me:[place,points,days] or null}
     {op:"bye",id}                everything of this browser's goes   {ok:1} */
import {rude,skel,shape} from "./names.js";
const GAMES=new Set(["cfb","nfl","ncaab","nba","nhl","epl","mlb"]), FROM=["https://crunchtimecoach.com","https://ianbott1.github.io"], BOT=/bot|crawl|spider|headless|preview|lighthouse/i;
/* the free plan's rows are shared with the play counter: a board holds this many coaches a week in each game */
const MOST=2500, BEST=5, TOP=25;
const HEAD={"content-type":"application/json","cache-control":"no-store","access-control-allow-origin":FROM[0],"vary":"origin","x-robots-tag":"noindex, nofollow","x-content-type-options":"nosniff"};
const say=(o,s)=>new Response(JSON.stringify(o),{status:s||200,headers:HEAD});
/* day 0 is 1 December 2026; it is somebody's today from fourteen hours early to twelve late. Weeks run Monday to Sunday */
const now=()=>Math.floor((Date.now()-Date.UTC(2026,11,1))/864e5), week=n=>Math.floor((n+1)/7), int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;

async function name(q,D){ const nm=typeof q.name==="string"?q.name.normalize("NFC").trim().replace(/\s+/g," "):""; if(!shape(nm))return {no:"shape"}; if(rude(nm))return {no:"rude"}; const sk=skel(nm);
  const o=await D.prepare("SELECT id FROM who WHERE sk=?").bind(sk).first(); if(o&&o.id!==q.id)return {no:"taken"};
  try{ await D.prepare("INSERT INTO who(id,name,sk,at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,sk=excluded.sk").bind(q.id,nm,sk,Date.now()).run() }catch(e){ return {no:"taken"} }   /* two at once */
  return {ok:1,name:nm} }

async function score(q,D){ const t=now(); if(!GAMES.has(q.g)||![600,300,100,0].includes(q.r)||!int(q.c,0,400)||!Number.isInteger(q.n)||typeof q.a!=="string"||q.a.length>3000)return null; if(q.n<t-8||q.n>t+1)return {no:"late"};
  if(!await D.prepare("SELECT 1 x FROM who WHERE id=?").bind(q.id).first())return {no:"who"}; const w=week(q.n);
  if(!await D.prepare("SELECT 1 x FROM week WHERE g=? AND w=? AND id=?").bind(q.g,w,q.id).first()&&(await D.prepare("SELECT count(*) c FROM week WHERE g=? AND w=?").bind(q.g,w).first()).c>=MOST)return {no:"full"};
  await D.prepare("INSERT OR IGNORE INTO score(id,g,w,n,r,c,a) VALUES(?,?,?,?,?,?,?)").bind(q.id,q.g,w,q.n,q.r,q.c,q.a).run();
  const S=(await D.prepare("SELECT r,c FROM score WHERE id=? AND g=? AND w=?").bind(q.id,q.g,w).all()).results, B=S.map(x=>x.r+x.c).sort((a,b)=>b-a).slice(0,BEST).reduce((a,x)=>a+x,0);
  await D.prepare("INSERT INTO week(g,w,id,t,d,x,at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(g,w,id) DO UPDATE SET t=excluded.t,d=excluded.d,x=excluded.x,at=CASE WHEN t<>excluded.t THEN excluded.at ELSE at END").bind(q.g,w,q.id,B,S.length,S.filter(x=>x.r===600).length,Date.now()).run();
  return {ok:1} }

async function board(q,D){ const w=week(now()); if(!GAMES.has(q.g)||!int(q.w,w-2,w+1))return null;
  /* level on points: the same place; the one who got there first is written first */
  const T=(await D.prepare("SELECT who.name,k.t,k.d,k.x,k.id FROM week k JOIN who ON who.id=k.id WHERE k.g=? AND k.w=? AND who.bad=0 ORDER BY k.t DESC,k.at,k.id LIMIT ?").bind(q.g,q.w,TOP).all()).results;
  const n=(await D.prepare("SELECT count(*) c FROM week k JOIN who ON who.id=k.id WHERE k.g=? AND k.w=? AND who.bad=0").bind(q.g,q.w).first()).c, m=q.id&&await D.prepare("SELECT t,d FROM week WHERE g=? AND w=? AND id=?").bind(q.g,q.w,q.id).first();
  const me=m?[1+(await D.prepare("SELECT count(*) c FROM week k JOIN who ON who.id=k.id WHERE k.g=? AND k.w=? AND k.t>? AND who.bad=0").bind(q.g,q.w,m.t).first()).c,m.t,m.d]:null;
  return {top:T.map(x=>[x.name,x.t,x.d,x.x].concat(q.id&&x.id===q.id?[1]:[])),n,me} }

async function bye(q,D){ for(const t of ["score","week","who"])await D.prepare(`DELETE FROM ${t} WHERE id=?`).bind(q.id).run(); return {ok:1} }

/* two addresses while the old one still answers (docs/MOVE.md): each is told its own name */
export default { async fetch(q,env){ const r=await answer(q,env), o=q.headers.get("origin"); if(FROM.includes(o))r.headers.set("access-control-allow-origin",o); return r } };

async function answer(q,env){ const u=new URL(q.url); if(u.pathname!=="/"||q.method!=="POST")return new Response("Not found",{status:404});
  try{ if(!FROM.includes(q.headers.get("origin"))||BOT.test(q.headers.get("user-agent")||""))return say({},403);
    /* the address is only the limiter's key for a minute: it is never written down */
    if(env.LIMIT&&!(await env.LIMIT.limit({key:"b"+q.headers.get("cf-connecting-ip")})).success)return say({no:"slow"},429);
    if(+(q.headers.get("content-length")||0)>8000)return say({},400); let b; try{ b=JSON.parse((await q.text()).slice(0,8001)) }catch(e){ return say({},400) }
    if(!b||typeof b!=="object"||(b.id!==undefined||b.op!=="board")&&!/^[0-9a-f]{32}$/.test(String(b.id)))return say({},400);
    const F={name,score,board,bye}, f=Object.hasOwn(F,b.op)?F[b.op]:null, r=f&&await f(b,env.DB); return r?say(r):say({},400) }catch(e){ return say({},503) } }
