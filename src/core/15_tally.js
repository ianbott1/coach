/* ============ how many people play ============ */
/* 30 December 2026 (Ian: "track analytics on how many people have played all the games"). On the published site only, a
   browser says once a day for each game that it opened, played, started a career, finished a season or took over a
   Moment, with a random number for a name. Nothing about the career, the coach or the person goes with it. The counter
   and Ian's private page are in tools/counter.
   And two things more (Ian: "Yes let's do those"): where someone came from, noted once, on the first visit, as the name
   of the site and never the page or the search (or the word in a link of Ian's own, ?from=twitter); and how far they
   get, from the first screen of a new career to a second season. The games page (src/landing.html) uses this same file.
   And whether a hand was ever on the page (2 January 2027: of 18 visitors in two days 15 did nothing at all, and nothing
   said whether they were people): the first real tap, click, scroll wheel or key, as "touch" or "mouse". A robot that only
   loads the page never sends it.
   It can never matter to a game: the call is sent and forgotten (nothing waits for the answer), any error is swallowed,
   three failures stop it until the next visit, and it draws no number from the game's own dice. Copies opened from a
   file, test builds on another address and the browser tests are not counted, nor is anyone who pressed "Don't count
   me" on the games page. */
const TALLY={url:"https://coach-counts.limitless-game.workers.dev/p",key:"coach_count",off:"coach_count_off",day:"",sent:{},bad:0};
function tallyOn(){ return typeof location!=="undefined"&&/^(crunchtimecoach\.com|ianbott1\.github\.io)$/.test(location.hostname)&&typeof navigator!=="undefined"&&!navigator.webdriver&&typeof fetch==="function" }
function tallyDay(){ return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()) }
function tallyFrom(){ const q=/[?&]from=([a-z0-9-]{1,20})(?:&|$)/i.exec(location.search||""); if(q)return q[1].toLowerCase();
  let h=""; try{ h=new URL(document.referrer).hostname.replace(/^www\./,"") }catch(x){} return h!==location.hostname&&/^[a-z0-9.-]{1,60}$/.test(h)?h:"direct" }
/* how far this career has come, after every step of a season */
function tallyWeek(){ try{ if(MOM||!tallyOn())return; const me=S.myTeam, r=SEA.rec[me], n=r[0]+r[1]+((SEA.drw&&SEA.drw[me])||0);
  if(n<1)return; /* the days off before a first game (hockey) are nobody playing */ tally("play"); tally("g1"); if(n>=5)tally("g5"); if(SEA.phase!=="week"||SEA.step*2>=LEAGUE.weeks)tally("half"); if(SEA.phase==="done")tally("season") }catch(x){} }
function tally(e,g){ try{
  if(!tallyOn()||TALLY.bad>2)return;
  const d=tallyDay(), k=(g||LEAGUE.id)+" "+e; if(TALLY.day!==d){ TALLY.day=d; TALLY.sent={} } if(TALLY.sent[k])return; TALLY.sent[k]=1;
  const L=window.localStorage; if(L.getItem(TALLY.off))return;
  let r=null; try{ r=JSON.parse(L.getItem(TALLY.key)) }catch(x){}
  if(!r||!/^[0-9a-f]{32}$/.test(r.id))r={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join(""),from:tallyFrom()};
  if(r.day!==d){ r.day=d; r.sent={} } if(r.sent[k])return; r.sent[k]=1; L.setItem(TALLY.key,JSON.stringify(r));   /* a browser that keeps nothing throws here, and is not counted: it would be a new person on every visit */
  fetch(TALLY.url,{method:"POST",mode:"no-cors",keepalive:true,credentials:"omit",body:r.id+" "+k+(r.from&&(e==="open"||e==="visit")?" "+r.from:"")}).catch(()=>{ TALLY.bad++; delete TALLY.sent[k];
    try{ const q=JSON.parse(L.getItem(TALLY.key)); delete q.sent[k]; L.setItem(TALLY.key,JSON.stringify(q)) }catch(x){} });
}catch(x){ TALLY.bad++ } }
function tallyHand(g){ try{ if(!tallyOn())return; const T=["pointerdown","touchstart","wheel","keydown"], o={capture:true,passive:true},
  f=ev=>{ if(!ev.isTrusted)return; T.forEach(t=>removeEventListener(t,f,o)); tally(ev.type==="touchstart"||/touch|pen/.test(ev.pointerType||"")?"touch":"mouse",g) };
  T.forEach(t=>addEventListener(t,f,o)) }catch(x){} }
