/* ===== AROUND THE LEAGUE =====
   Ian, 24 December 2026: scores from around the league while you play. The other games of the day are played after yours, off the season's own dice, and none of those dice depend on
   how yours goes. So they are played here first, just before you kick off, on a copy of the dice, and shown as far along as your own match is. What is shown is what goes in the book:
   test/around.js plays seasons in every sport and compares every score. Nothing is stored but the day it was done (S.lgPk), for the one case where it matters (see _resolve). */
const LGA={k:"",G:[],at:0,f:0,ms:0};
/* the scores of this day have been shown: a match of yours left and simmed must not use the dice they came from */
function lgSeen(sea,cup){ const P=typeof S!=="undefined"&&S&&S.lgPk; return !cup&&!!P&&P.y===sea.year&&sea.phase==="week"&&P.s.indexOf(sea.step)>=0 }
/* what one game leaves lying about for the next (the sky, a kicker's leg): put back, so your match goes exactly as it would have */
function lgKeep(v){ if(!v)return [typeof FB_WX!=="undefined"?FB_WX:0,typeof SC_WX!=="undefined"?SC_WX:0,typeof BS_WX!=="undefined"?BS_WX:0,typeof FB_KS!=="undefined"?FB_KS:0,typeof FB_PS!=="undefined"?FB_PS:0]; if(typeof FB_WX!=="undefined"){ FB_WX=v[0]; FB_KS=v[3]; FB_PS=v[4] } if(typeof SC_WX!=="undefined")SC_WX=v[1]; if(typeof BS_WX!=="undefined")BS_WX=v[2] }
function lgStart(g,step){ LGA.G=[]; LGA.k=""; LGA.f=0; const sea=typeof SEA!=="undefined"?SEA:null;
  try{ if(!sea||sea.phase!=="week"||step!==sea.step||sea.half||g.cup||isHotSeat()||sea._pk||S.lgOff)return;
    if(LEAGUE.trade&&typeof ctDeadline==="function"&&sea._ctDone!==sea.year&&step===ctDeadline())return;   // deals this morning that have not been made yet
    if(LEAGUE.trade&&LEAGUE.trade.cpu&&typeof lgDealDay==="function"&&lgDealDay(sea))return;
    const L=sea.sched.filter(x=>x.week===step&&!(LEAGUE.splitCup&&sea.cupWeek(step)&&x.cup)), t0=Date.now(), rng=sea.rng, r=new RNG(0), keep=[sea.lastDrives,sea._userDrives,sea.decideHook]; r.a=rng.a; r.sp=rng.sp;
    const wx=lgKeep(); sea.rng=r; sea._pk=1; sea.decideHook=null;
    try{ L.forEach(x=>{ if(x.home===S.myTeam||x.away===S.myTeam)return; const o=sea._resolve(x.home,x.away,x.neutral,x.cup?{conf:false,cup:true,title:x.title,site:x.site,round:x.round}:{conf:x.conf}); LGA.G.push(lgPack(o,step)) }) }
    finally{ lgKeep(wx); sea.rng=rng; sea._pk=0; sea.lastDrives=keep[0]; sea._userDrives=keep[1]; sea.decideHook=keep[2] }
    LGA.k=sea.year+"|"+step+"|"+S.myTeam; LGA.ms=Date.now()-t0; const P=S.lgPk&&S.lgPk.y===sea.year?S.lgPk:{y:sea.year,s:[]}; if(P.s.indexOf(step)<0)P.s.push(step); S.lgPk=P;
    lgRank(g) }catch(e){ LGA.G=[]; LGA.err=String(e&&e.stack||e) } }
/* a game boiled down to its score at each point of it, 0 to 1 */
function lgPack(o,step){ const D=(o.drives||[]).filter(d=>liveScore(d)[0]!=null), n=D.length, N=typeof SEGS!=="undefined"?SEGS:8, T=[];
  D.forEach((d,i)=>{ const c=liveScore(d), over=d.ot||d.so||d.q>=5; let f=over?1+0.02*(i+1-n)*0:d.q!==undefined?(d.left!=null?1-Math.max(0,d.left-(d.secs||0))/3600:(i+1)/n):((d.seg||0)+1)/N; f=Math.min(1,f); const p=T[T.length-1]; T.push([p?Math.max(p[0],f):f,c[0],c[1],over?1:0]) });
  /* games do not all start together: some are well on when yours kicks off, some a little behind */
  const h=(strHash("ko|"+o.home+"|"+step)>>>0)%100; return {home:o.home,away:o.away,h:o.h,a:o.a,ot:o.ot||0,T,off:h<22?0.24:h<48?0.1:h<76?0:-0.1,w:0} }
/* where a game stands when yours is a share f through */
function lgAt(G,f){ const u=f>=1?1:f+G.off; if(u<=0)return {pre:1,h:0,a:0,lab:"Soon"}; if(u>=1&&(f>=1||G.off>0.05))return {fin:1,h:G.h,a:G.a,lab:G.ot?"Final, overtime":"Final",u:1}; let h=0,a=0; for(const t of G.T){ if(t[3]||t[0]>u)break; h=t[1]; a=t[2] } return {h,a,u:Math.min(u,0.999),lab:lgLab(Math.min(u,0.999))} }
function lgLab(u){ const K=SPORT.id; if(K==="soccer")return Math.max(1,Math.ceil(u*90))+"'"; if(K==="hockey")return ["1st","2nd","3rd"][Math.min(2,Math.floor(u*3))]; if(K==="baseball"){ const i=Math.min(9,Math.floor(u*9)+1); return i+(i===1?"st":i===2?"nd":i===3?"rd":"th") } if(K==="basketball"&&LEAGUE.id==="ncaab")return u<0.5?"1st half":"2nd half"; return ["1st","2nd","3rd","4th"][Math.min(3,Math.floor(u*4))] }
/* the ones that matter to you first: your division or conference, your next opponent, the best sides in the land */
function lgRank(g){ const my=S.myTeam, R=SEA.rankMap(), nx=SEA.sched.find(x=>x.week>SEA.step&&(x.home===my||x.away===my)), no=nx?(nx.home===my?nx.away:nx.home):null, top=NAMES.length>60?25:6;
  LGA.G.forEach(G=>{ let w=0; [G.home,G.away].forEach(t=>{ if(CONF[t]===CONF[my])w+=5; if(t===no){ w+=6; G.why="Your next opponent" } const r=R[t]||999; if(r<=top)w+=4+(top-r)/top*3 }); G.w=w }); LGA.G.sort((a,b)=>b.w-a.w||(a.home<b.home?-1:1)) }
/* how far through your match is, as it is shown */
function lgFrac(){ if(typeof live==="undefined"||!live)return 1; if(live.done)return 1; const d=live.pb&&live.pb.d||live.drives[live.drives.length-1]; if(!d||!live.drives.length)return 0; const N=typeof SEGS!=="undefined"?SEGS:8; if(d.q!==undefined){ if(d.q>=5)return 0.999; if(d.left!=null)return Math.max(LGA.f,Math.min(0.999,1-d.left/3600)); return Math.max(LGA.f,Math.min(0.999,1-liveTau(d))) }
  if(d.ot||d.so)return 0.999; const P=live.pb, e=P&&P.ms?Math.min(1,Math.max(0,((P.frozen!=null?P.frozen:Date.now()-P.at))/P.ms)):1; return Math.max(LGA.f,Math.min(0.999,((d.seg||0)+e)/N)) }
/* the strip under the picture */
function lgShort(t){ return typeof LEAGUE.abbr==="function"?LEAGUE.abbr(t):LEAGUE.abbr&&LEAGUE.abbr[t]||t }
function lgMount(){ if(typeof document==="undefined"||!document.querySelector||typeof live==="undefined")return; let el=LGA.el; const on=live&&live.g&&!live.ask&&LGA.G.length&&LGA.k===SEA.year+"|"+live.step+"|"+S.myTeam; const top=document.querySelector(".hlcam")||document.getElementById("hlpitch");
  if(!on||!top||!top.parentNode){ if(el&&el.parentNode)el.parentNode.removeChild(el); return }
  if(!el){ el=LGA.el=document.createElement("div"); el.className="lgbar"; el.setAttribute("role","region"); el.setAttribute("aria-label","Scores around the league") }
  if(el.previousSibling!==top)top.parentNode.insertBefore(el,top.nextSibling); const f=LGA.f=lgFrac(), n=Math.min(LGA.G.length,24);
  if(LGA.elk!==LGA.k){ LGA.elk=LGA.k; LGA.last={}; el.innerHTML=`<b>Around the league</b>`+LGA.G.slice(0,n).map((G,i)=>`<span class="lgg" data-i="${i}"${G.why?` title="${esc(G.why)}"`:""}></span>`).join("") }
  el.querySelectorAll(".lgg").forEach(c=>{ const G=LGA.G[+c.dataset.i], z=lgAt(G,f), k=z.h+"|"+z.a+"|"+z.lab; if(LGA.last[c.dataset.i]===k)return; const ch=LGA.last[c.dataset.i]&&!z.pre&&LGA.last[c.dataset.i].split("|").slice(0,2).join()!==z.h+","+z.a; LGA.last[c.dataset.i]=k; const row=(t,p,o)=>`<i class="${z.fin&&p>o?"w":""}"><u>${esc(t)}</u><em>${z.pre?"":p}</em></i>`, fst=SPORT.id==="soccer"; c.innerHTML=(fst?row(G.home,z.h,z.a)+row(G.away,z.a,z.h):row(G.away,z.a,z.h)+row(G.home,z.h,z.a))+`<small>${z.lab}</small>`; if(ch){ c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit") } }) }
if(typeof window!=="undefined"&&typeof document!=="undefined"&&typeof window.setInterval==="function"&&document.querySelector)window.setInterval(()=>{ try{ lgMount() }catch(e){ LGA.err=String(e&&e.stack||e) } },1000);

/* 24 December 2026: the match you watch is played in its own weather. The three outdoor engines read the sky from a module variable that only playGame set, so since round 153 a watched match was played under
   whatever sky the last computer game had had (and, after a reload in the middle of it, none: the same match then went differently). It rides in the match's own ctx now, and is put back before every step of it,
   because another game may have been played on the page since. A simmed game carries it in its options as before and is untouched. */
function wxPut(w){ const v=ENGINE_V>=53&&w&&!w.dome?w:null; if(typeof FB_WX!=="undefined")FB_WX=v; if(typeof SC_WX!=="undefined")SC_WX=v; if(typeof BS_WX!=="undefined")BS_WX=v }
makeLiveGame=(f=>function(){ const c=arguments[7], e=f.apply(this,arguments); if(c&&c.wx&&e&&typeof e.next==="function"){ const nx=e.next; wxPut(c.wx); e.next=function(){ wxPut(c.wx); return nx.apply(e,arguments) } } return e })(makeLiveGame);
/* 25 December 2026: on for every career on engine 59, a season in progress included, and not held for the next engine. There was no settled result to keep: in 21 wet matches played three times each, after a dry
   game, a storm and none, the old way gave the same result once (tools/measure/weather-watched.js); this way, 21 times. A match already played keeps its result, and a season in which the club never opens a match is identical game for game.
   Opening a wet one, to watch or to skip, can change its result, and from there the season goes its own way, other clubs' games included. */
function wxCtx(g,step,ctx){ if(ENGINE_V<59)return ctx;
  const w=typeof wxFor==="function"?wxFor(g.neutral&&g.site?g.site:g.home,g.away,SEA.year,step):null; return w?Object.assign({},ctx||{},{wx:w}):ctx }
