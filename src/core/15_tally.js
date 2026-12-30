/* ============ how many people play ============ */
/* 30 December 2026 (Ian: "track analytics on how many people have played all the games"). On the published site only, a
   browser says once a day for each game that it opened, played, started a career, finished a season or took over a
   Moment, with a random number for a name. Nothing about the career, the coach or the person goes with it. The counter
   and Ian's private page are in tools/counter.
   It can never matter to a game: the call is sent and forgotten (nothing waits for the answer), any error is swallowed,
   three failures stop it until the next visit, and it draws no number from the game's own dice. Copies opened from a
   file, test builds on another address and the browser tests are not counted, nor is anyone who pressed "Don't count
   me" on the games page. */
const TALLY={url:"https://coach-counts.limitless-game.workers.dev/p",key:"coach_count",off:"coach_count_off",day:"",sent:{},bad:0};
function tallyOn(){ return typeof location!=="undefined"&&location.hostname==="ianbott1.github.io"&&typeof navigator!=="undefined"&&!navigator.webdriver&&typeof fetch==="function" }
function tallyDay(){ return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()) }
function tally(e){ try{
  if(!tallyOn()||TALLY.bad>2)return;
  const d=tallyDay(), k=LEAGUE.id+" "+e; if(TALLY.day!==d){ TALLY.day=d; TALLY.sent={} } if(TALLY.sent[k])return; TALLY.sent[k]=1;
  const L=window.localStorage; if(L.getItem(TALLY.off))return;
  let r=null; try{ r=JSON.parse(L.getItem(TALLY.key)) }catch(x){}
  if(!r||!/^[0-9a-f]{32}$/.test(r.id))r={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("")};
  if(r.day!==d){ r.day=d; r.sent={} } if(r.sent[k])return; r.sent[k]=1; L.setItem(TALLY.key,JSON.stringify(r));   /* a browser that keeps nothing throws here, and is not counted: it would be a new person on every visit */
  fetch(TALLY.url,{method:"POST",mode:"no-cors",keepalive:true,credentials:"omit",body:r.id+" "+k}).catch(()=>{ TALLY.bad++; delete TALLY.sent[k];
    try{ const q=JSON.parse(L.getItem(TALLY.key)); delete q.sent[k]; L.setItem(TALLY.key,JSON.stringify(q)) }catch(x){} });
}catch(x){ TALLY.bad++ } }
