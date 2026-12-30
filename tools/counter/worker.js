/* The play counter (tools/counter/README.md). Two halves:
   POST /p     a game page says "this browser opened, played, started a career, finished a season". Always answers 204.
   GET  /      Ian's private page. The page itself holds nothing; /data gives the numbers only to a browser that has
               been let in with the key (the Worker's secret KEY, never in this public repo). */
import PAGE from "./page.html";

const GAMES=new Set(["cfb","nfl","ncaab","nba","nhl","epl","mlb"]), EVENTS=new Set(["open","play","career","season","moment"]);
const FROM="https://ianbott1.github.io", BOT=/bot|crawl|spider|headless|preview|lighthouse/i;
const day=t=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).format(t||Date.now());
const HEAD={"cache-control":"no-store","x-robots-tag":"noindex, nofollow","referrer-policy":"no-referrer","x-content-type-options":"nosniff","x-frame-options":"DENY",
  "content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
const hex=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const same=(a,b)=>{ if(a.length!==b.length)return false; let d=0; for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i); return d===0 };
const pass=key=>hex("coach-counts "+key);
const json=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:{...HEAD,"content-type":"application/json",...h}});

async function count(q,env){
  if(q.headers.get("origin")!==FROM||BOT.test(q.headers.get("user-agent")||"")||+(q.headers.get("content-length")||0)>200)return;
  /* the address is only the limiter's key for a minute: it is never written down */
  if(env.LIMIT&&!(await env.LIMIT.limit({key:"p"+q.headers.get("cf-connecting-ip")})).success)return;
  const [id,game,e]=(await q.text()).slice(0,200).split(" ");
  if(!/^[0-9a-f]{32}$/.test(id)||!GAMES.has(game)||!EVENTS.has(e))return;
  await env.DB.prepare("INSERT OR IGNORE INTO hits(day,id,game,e) VALUES(?,?,?,?)").bind(day(),id,game,e).run();
}

/* played: pressed on in a career, or took over a Moment. Career: anyone in one, started before counting or not. */
const SUMS=`count(DISTINCT id) opened, count(DISTINCT CASE WHEN e IN('play','moment') THEN id END) played,
  count(DISTINCT CASE WHEN e IN('career','play','season') THEN id END) career, count(DISTINCT CASE WHEN e='season' THEN id END) season,
  count(DISTINCT CASE WHEN e='moment' THEN id END) moment`;
async function data(env,days){
  const today=day(), since=days?day(Date.parse(today+"T18:00:00Z")-(days-1)*864e5):"0000";
  const [all,games,byday,first,back]=(await env.DB.batch([
    env.DB.prepare(`SELECT ${SUMS} FROM hits WHERE day>=?`).bind(since),
    env.DB.prepare(`SELECT game, ${SUMS} FROM hits WHERE day>=? GROUP BY game`).bind(since),
    env.DB.prepare(`WITH p AS (SELECT DISTINCT day,id FROM hits WHERE e IN('play','moment')), f AS (SELECT id,min(day) d FROM p GROUP BY id)
      SELECT p.day day, sum(f.d=p.day) fresh, sum(f.d<p.day) back FROM p JOIN f ON f.id=p.id WHERE p.day>=? GROUP BY p.day ORDER BY p.day`).bind(since),
    env.DB.prepare("SELECT min(day) d FROM hits"),
    env.DB.prepare(`SELECT count(*) n FROM (SELECT id FROM hits WHERE day>=? AND e IN('play','moment') GROUP BY id HAVING count(DISTINCT day)>1)`).bind(since)
  ])).map(r=>r.results);
  return {today,since:days?since:first[0].d||today,first:first[0].d,all:{...all[0],back:back[0].n},games,byday};
}

export default { async fetch(q,env,ctx){
  const u=new URL(q.url);
  if(u.pathname==="/p"){ if(q.method==="POST")try{ await count(q,env) }catch(e){} return new Response(null,{status:204}) }
  if(u.pathname==="/in"&&q.method==="POST"){
    if(env.LIMIT&&!(await env.LIMIT.limit({key:"in"+q.headers.get("cf-connecting-ip"),delta:30})).success)return json({ok:false,wait:true},429);
    const key=(await q.text()).slice(0,100).trim();
    if(!env.KEY||!same(await pass(key),await pass(env.KEY)))return json({ok:false},403);
    return json({ok:true},200,{"set-cookie":`in=${await pass(env.KEY)}; Path=/; Max-Age=34560000; HttpOnly; Secure; SameSite=Strict`});
  }
  if(u.pathname==="/data"){
    const c=(/(?:^|;\s*)in=([0-9a-f]{64})/.exec(q.headers.get("cookie")||"")||[])[1]||"";
    if(!env.KEY||!same(c,await pass(env.KEY)))return json({ok:false},403);
    try{ return json(await data(env,Math.min(3650,Math.max(0,parseInt(u.searchParams.get("days"),10)||0)))) }catch(e){ return json({ok:false,why:"the counter's database did not answer"},500) }
  }
  if(u.pathname==="/"&&q.method==="GET")return new Response(PAGE,{headers:{...HEAD,"content-type":"text/html; charset=utf-8"}});
  return new Response("Not found",{status:404,headers:HEAD});
} };
