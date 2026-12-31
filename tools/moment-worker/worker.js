/* The Moment, against everybody else (README.md here; the game's half is src/core/98_moment.js). Its own Worker and
   its own database, so that nothing here can stop the play counter.
   POST /r  "<random number> <game> <day> <b>"   note how this browser did, and answer as GET does
   GET  /r?g=nfl&n=29                            {c:[not won, won on the first try, second, ... tenth or later], me}
   me is where this browser is in c, -1 if it is not. */
const GAMES=new Set(["cfb","nfl","ncaab","nba","nhl","epl","mlb"]), FROM="https://ianbott1.github.io", BOT=/bot|crawl|spider|headless|preview|lighthouse/i;
/* the free plan's writes are shared with the play counter: no day's Moments take more than this many browsers between them. After it the first ones to finish stand for everybody */
const MOST=8000;
const HEAD={"content-type":"application/json","cache-control":"no-store","access-control-allow-origin":FROM,"vary":"origin","x-robots-tag":"noindex, nofollow","x-content-type-options":"nosniff"};
const say=(o,s)=>new Response(JSON.stringify(o),{status:s||200,headers:HEAD});
/* day 0 is 1 December 2026; it is somebody's today from fourteen hours early to twelve late, and yesterday's may just be finishing */
const now=()=>Math.floor((Date.now()-Date.UTC(2026,11,1))/864e5);
const open=n=>Number.isInteger(n)&&n>=now()-2&&n<=now()+1;

async function answer(q,env,u){
  if(q.headers.get("origin")!==FROM||BOT.test(q.headers.get("user-agent")||""))return say({},403);
  /* the address is only the limiter's key for a minute: it is never written down */
  if(env.LIMIT&&!(await env.LIMIT.limit({key:"r"+q.headers.get("cf-connecting-ip")})).success)return say({},429);
  let me=-1, g=u.searchParams.get("g"), n=/^\d{1,5}$/.test(u.searchParams.get("n")||"")?+u.searchParams.get("n"):-1;
  if(q.method==="POST"){ if(+(q.headers.get("content-length")||0)>80)return say({},400);
    const m=/^([0-9a-f]{32}) ([a-z]{3,5}) (\d{1,5}) (10|\d)$/.exec((await q.text()).slice(0,81)); if(!m||!GAMES.has(m[2])||!open(+m[3]))return say({},400); g=m[2]; n=+m[3]; const id=m[1], b=+m[4];
    /* a win stands, and somebody who has lost it once can't have won it on the first try */
    const had=await env.DB.prepare("SELECT b FROM res WHERE n=? AND game=? AND id=?").bind(n,g,id).first();
    if(had){ me=had.b; if(me===0&&b>1){ await env.DB.prepare("UPDATE res SET b=? WHERE n=? AND game=? AND id=? AND b=0").bind(b,n,g,id).run(); me=b } }
    else if(((await env.DB.prepare("SELECT sum(c) s FROM tot WHERE n=?").bind(n).first()).s||0)<MOST){ await env.DB.prepare("INSERT OR IGNORE INTO res(n,game,id,b) VALUES(?,?,?,?)").bind(n,g,id,b).run(); me=b } }
  if(!GAMES.has(g)||!open(n))return say({},400);
  const c=Array(11).fill(0); (await env.DB.prepare("SELECT b,c FROM tot WHERE n=? AND game=?").bind(n,g).all()).results.forEach(r=>{ c[r.b]=r.c });
  return say({c:c,me:me}) }

export default { async fetch(q,env){ const u=new URL(q.url); if(u.pathname!=="/r"||!/^(GET|POST)$/.test(q.method))return new Response("Not found",{status:404});
  try{ return await answer(q,env,u) }catch(e){ return say({},503) } } };
