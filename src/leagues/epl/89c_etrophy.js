/* ============ the EFL Trophy (Muse, 29 December 2026: "League One and Two clubs miss a competition") ============ engine 60.95
   The 48 clubs of the third and fourth tiers and sixteen under-21 sides: sixteen groups of four by region, two through from each, one match a round to Wembley.
   Built the way the Carabao Cup is (89b): its own state (sea.etro) and dice, only the user's ties are played, and they are isolated from the season. A tie carries
   lcup:100+round, so every place that already keeps a league-cup tie apart (core's Season, the FA Cup's harvest, Europe) keeps this one apart too.
   2026-27 is the real draw (fanbanter.co.uk, June 2026); prize money is the 2025-26 schedule. */
const ETRO_V=60.95, etroV=()=>typeof ENGINE_V==="number"&&ENGINE_V>=ETRO_V;
/* 60.96 (Muse: a level Trophy group game went to extra time): both cups go straight to penalties after ninety in every round but the final, as in life (Cardiff's 2025-26 Trophy page; the League Cup since 2018-19) */
const straightPens=g=>typeof ENGINE_V==="number"&&ENGINE_V>=60.96&&!!g&&(g.lcup>=0&&g.lcup<LCUP_ROUNDS.length-1&&g.lcup!==5&&g.lcup!==6||g.lcup>=100&&g.lcup<107);
const ETRO_ROUNDS=[
  {k:"g1", name:"group stage, first match",  short:"G1",  week:4},
  {k:"g2", name:"group stage, second match", short:"G2",  week:9},
  {k:"g3", name:"group stage, last match",   short:"G3",  week:14},
  {k:"r32",name:"round of 32",               short:"R32", week:20},
  {k:"r16",name:"round of 16",               short:"R16", week:24},
  {k:"qf", name:"quarter-final",             short:"QF",  week:30},
  {k:"sf", name:"semi-final",                short:"SF",  week:34},
  {k:"f",  name:"final",                     short:"Final",week:40, neutral:true}];
const ETRO_WEEKS={}; ETRO_ROUNDS.forEach((r,i)=>ETRO_WEEKS[r.week]=i);
const ETRO_PRIZE=[0.01,0.01,0.01,0.02,0.04,0.05,0,0.10];   /* a win in each, in millions; the beaten finalist takes half the last */
const ETRO_2026=[["Sheffield Wednesday","Salford City","Accrington Stanley","Sunderland"],["Blackpool","Wigan Athletic","Crewe Alexandra","Aston Villa"],["Bradford City","York City","Rotherham United","Newcastle United"],["Mansfield Town","Chesterfield","Port Vale","Manchester City"],
  ["Stockport County","Tranmere Rovers","Shrewsbury Town","Everton"],["Burton Albion","Notts County","Grimsby Town","Nottingham Forest"],["Barnsley","Oldham Athletic","Fleetwood Town","Leeds United"],["Huddersfield Town","Doncaster Rovers","Rochdale","Liverpool"],
  ["Oxford United","Cheltenham Town","Exeter City","Tottenham Hotspur"],["Leicester City","Walsall","Stevenage","Fulham"],["Reading","Bristol Rovers","Wycombe Wanderers","Chelsea"],["Luton Town","Peterborough United","Colchester United","Ipswich Town"],
  ["Plymouth Argyle","Swindon Town","Newport County","Crystal Palace"],["AFC Wimbledon","Leyton Orient","Barnet","Arsenal"],["Cambridge United","Gillingham","Northampton Town","Brighton"],["Bromley","Crawley Town","Milton Keynes Dons","Brentford"]];
/* how far north a club is (degrees), for the two halves of a later season's draw */
const ETRO_LAT=(()=>{ const o={}; [[55,"Newcastle United|Sunderland|Gateshead|Carlisle United|South Shields|Hebburn Town"],[54.6,"Middlesbrough|Hartlepool United|Darlington|Spennymoor Town"],[54,"Barrow|Harrogate Town|York City|Scarborough Athletic|Morecambe|Blackpool|AFC Fylde|Fleetwood Town"],
  [53.75,"Burnley|Blackburn Rovers|Preston North End|Leeds United|Bradford City|Hull City|FC Halifax Town|Huddersfield Town|Accrington Stanley|Chorley|Southport"],[53.5,"Bolton Wanderers|Manchester City|Manchester United|Liverpool|Everton|Wigan Athletic|Rochdale|Oldham Athletic|Barnsley|Doncaster Rovers|Scunthorpe United|Grimsby Town|Salford City|Tranmere Rovers|Altrincham|Stockport County|Marine|Radcliffe"],
  [53.3,"Sheffield United|Sheffield Wednesday|Rotherham United|Lincoln City|Chesterfield|Macclesfield|Chester|Buxton|Worksop Town"],[53,"Stoke City|Port Vale|Crewe Alexandra|Mansfield Town|Notts County|Nottingham Forest|Wrexham|Derby County|Boston United"],[52.75,"Burton Albion|Shrewsbury Town|AFC Telford United|Spalding United|King's Lynn Town|Hednesford Town"],
  [52.6,"Wolverhampton Wanderers|Walsall|Leicester City|Tamworth|Norwich City|West Bromwich Albion|Aston Villa|Birmingham City|Peterborough United"],[52.4,"Coventry City|Solihull Moors|Kidderminster Harriers|Harborough Town"],[52.2,"Cambridge United|Northampton Town|Milton Keynes Dons|Ipswich Town|Colchester United|Luton Town|Stevenage"]].forEach(([y,s])=>s.split("|").forEach(n=>o[n]=y)); return o })();
const etroLat=t=>ETRO_LAT[t]||51.4;
const ETRO_U=" U21", etroIsU=t=>typeof t==="string"&&t.slice(-4)===ETRO_U, etroPar=t=>t.slice(0,-4);
const etroElo=(sea,t)=>etroIsU(t)?Math.round(1210+((sea.elo[etroPar(t)]||1787)-1787)*0.2):lcupElo(sea,t);
/* the sixteen groups: [three clubs, the under-21 side], the northern eight first */
function etroGroups(sea,rng){ const EFL=NAMES.filter(t=>lcupTier(t)===3||lcupTier(t)===4), inn=new Set(EFL);
  if((sea.year||2026)===2026&&ETRO_2026.every(g=>g.slice(0,3).every(t=>inn.has(t))&&lcupTier(g[3])===1))return ETRO_2026.map(g=>g.slice(0,3).concat(g[3]+ETRO_U));
  const N2S=L=>rng.shuffle(L.slice()).sort((a,b)=>etroLat(b)-etroLat(a)), A=N2S(EFL), U0=N2S(rng.shuffle(NAMES.filter(t=>lcupTier(t)===1)).slice(0,16)), out=[], h=A.length>>1;
  [[A.slice(0,h),U0.slice(0,8)],[A.slice(h),U0.slice(8)]].forEach(([C,U1])=>{ const X=rng.shuffle(C), Y=rng.shuffle(U1); for(let i=0;i<8;i++)out.push(X.slice(i*3,i*3+3).concat(Y[i]+ETRO_U)) }); return out }
/* three nights a group: each club has one of the other two at home and one away, and the under-21s always travel */
const ETRO_FIX=[[[0,1],[2,3]],[[1,2],[0,3]],[[2,0],[1,3]]];
function etroStart(u,sea){ if(!u||!(u.engV>=ETRO_V))return; const rng=new RNG(((sea.year||2026)*52361+0xEF1)>>>0), G=etroGroups(sea,rng); if(G.length!==16)return;
  sea.etro={rng:rng,groups:G,draws:{},res:{},out:{},open:{},tab:{},winner:null,finalist:null,next:0,err:0,note:""};
  G.forEach(g=>g.forEach(t=>sea.etro.tab[t]={p:0,w:0,d:0,l:0,f:0,a:0,pts:0}));
  ETRO_FIX.forEach((F,i)=>{ sea.etro.draws[i]=[].concat(...G.map(g=>F.map(([a,b])=>[g[a],g[b]]))) }) }
/* an under-21 side the user meets has a squad of its own for the season: teenagers and one or two just past it, in the season's own copy only (nothing is saved) */
function etroSeat(sea,t){ if(!etroIsU(t))return; const e=etroElo(sea,t);
  if(!sea.roster[t]){ const rng=new RNG(strHash("u21|"+t+"|"+sea.year)>>>0), R=LEAGUE.offseason.newRoster(rng,e); R.forEach(p=>{ if(p){ p.age=17+rng.int(5); p.from=null } }); sea.roster[t]=R; LEAGUE.colors[t]=LEAGUE.colors[etroPar(t)] }
  if(sea.talent&&!sea.talent.inj[t]){ const f=euroFit(sea); if(f)sea.talent.enrol(t,f.a+f.b*e) } euroSeat(sea,t,e) }
function etroOpen(sea){ const C=sea.etro, my=sea.userTeam; if(!C||!sea.sched||!my)return;
  Object.keys(C.draws).forEach(k=>{ const i=+k, R=ETRO_ROUNDS[i]; if(R.week<=sea.step&&!(sea.step===0&&R.week===0))return; C.draws[i].forEach((p,j)=>{ if(p[0]!==my&&p[1]!==my||C.open[i+"|"+j])return;
    if(sea.sched.some(g=>g.week===R.week&&g.cup&&(g.home===my||g.away===my)))return;   /* a European night of yours that week: this one goes on the dice */
    C.open[i+"|"+j]=1; p.forEach(t=>etroSeat(sea,t)); const g={week:R.week,home:p[0],away:p[1],cup:true,lcup:100+i,tie:j,round:i,conf:false,neutral:!!R.neutral,title:"EFL Trophy "+R.name}; if(R.neutral)g.site="Wembley"; sea.sched.push(g) }) }) }
/* a side's place in its group: points, goal difference, goals, and then the draw's order */
const etroRank=(C,g)=>g.slice().sort((a,b)=>{ const A=C.tab[a], B=C.tab[b]; return B.pts-A.pts||(B.f-B.a)-(A.f-A.a)||B.f-A.f||g.indexOf(a)-g.indexOf(b) });
function etroPay(sea,i,L,half){ if(typeof cupPrizePay==="function")cupPrizePay(sea,"etro",ETRO_PRIZE,i,L.filter(t=>t&&!etroIsU(t)),half) }
function etroWeek(u,sea,w){ const C=sea.etro; if(!C)return; const i=ETRO_WEEKS[w]; if(i===undefined||C.res[i])return; const R=ETRO_ROUNDS[i], real=((sea.weeks[w]&&sea.weeks[w].games)||[]).filter(g=>g.lcup===100+i), win=[];
  C.res[i]=(C.draws[i]||[]).map(([a,b],j)=>{ const g=real.find(x=>x.home===a&&x.away===b), o={home:a,away:b,tie:j,played:!!g}; if(g){ o.hp=g.hp; o.ap=g.ap; o.winner=g.winner||null; if(g.hp===g.ap)o.pens=g.winner===a?"home":"away" }
    else { const s=euroScore(C.rng,etroElo(sea,a),etroElo(sea,b),!!R.neutral); o.hp=s[0]; o.ap=s[1]; if(s[0]===s[1])o.pens=euroPens(C.rng,etroElo(sea,a),etroElo(sea,b))===0?"home":"away"; o.winner=(o.pens?o.pens==="home":s[0]>s[1])?a:b } win.push(o.winner);
    if(i<3)[[a,o.hp,o.ap],[b,o.ap,o.hp]].forEach(([t,f,x])=>{ const T=C.tab[t]; T.p++; T.f+=f; T.a+=x; if(f===x){ T.d++; T.pts+=o.winner===t?2:1 } else if(f>x){ T.w++; T.pts+=3 } else T.l++ }); return o });
  etroPay(sea,i,i<3?C.res[i].filter(o=>!o.pens).map(o=>o.winner):win);
  if(i<2){ C.next=i+1; return }
  let pool=win, ties=[];
  if(i===2){ const F=C.groups.map(g=>etroRank(C,g)); F.forEach(g=>g.slice(2).forEach(t=>C.out[t]=2));   /* winners at home to another group's runners-up, inside the region */
    [0,8].forEach(o=>{ const W=C.rng.shuffle([0,1,2,3,4,5,6,7]); W.forEach((k,q)=>ties.push([F[o+k][0],F[o+W[(q+1)%8]][1]])) }) }
  else { C.draws[i].forEach((p,j)=>p.forEach(t=>{ if(t!==win[j])C.out[t]=i }));
    if(R.k==="f"){ C.winner=win[0]; const F=C.draws[i][0]; C.finalist=F[0]===C.winner?F[1]:F[0]; etroPay(sea,i,[C.finalist],true); return }
    const D=(L=>{ for(let q=0;q+1<L.length;q+=2)ties.push([L[q],L[q+1]]) }); if(R.k==="r32"){ const H=win.length>>1; D(C.rng.shuffle(win.slice(0,H))); D(C.rng.shuffle(win.slice(H))) } else D(C.rng.shuffle(pool.slice())) }
  C.draws[i+1]=ties; C.next=i+1 }
function etroFate(sea,t){ const C=sea&&sea.etro; if(!C)return null; if(C.winner===t)return "winners"; const i=C.out[t]; return i===undefined?null:i===2?"group stage":ETRO_ROUNDS[i].name }
const etroIn=t=>{ const n=lcupTier(t); return n===3||n===4 };
{ const C=LEAGUE.cup, is=g=>!!(g&&g.lcup>=100), wrap=(k,f)=>{ const p=C[k]; C[k]=function(g){ return is(g)?f(g):p?p.apply(this,arguments):null } };
  wrap("tagFor",()=>"EFL TROPHY"); wrap("ruleFor",g=>g.lcup<103?straightPens(g)?"Level after ninety: a point each, and penalties for the extra one.":"Level after ninety: extra time, then penalties for the extra point.":straightPens(g)?"Level after ninety: straight to penalties.":"Level after ninety: extra time, then penalties."); wrap("roundsFor",()=>ETRO_ROUNDS); wrap("nameFor",()=>"EFL Trophy"); wrap("inPhrase",()=>"in the EFL Trophy");
  /* a leg of the Carabao semi-final settles nothing by itself, and nor does it go to penalties (it did: a level first leg had a shoot-out nobody needed) */
  const k0=C.knockFor; C.knockFor=function(g){ return etroV()&&g&&(g.lcup===5||g.lcup===6)?false:k0?k0.apply(this,arguments):null };
  const s0=C.stake; C.stake=function(my,opp,g){ if(!is(g))return s0.apply(this,arguments); if(etroIsU(opp))return `${esc(etroPar(opp))}'s young players. They have nothing to lose and plenty to show.`; const i=g.round; return i===7?"The final. Wembley, and the biggest day some of these players will have.":i===6?"One more win and you are going to Wembley.":i<3?"Two of the four go through from the group.":"Win or out." };
  const l0=LEAGUE.conf.labelFor; LEAGUE.conf.labelFor=function(t){ return etroIsU(t)?"Under-21 side":l0?l0.apply(this,arguments):null };
  const i0=LEAGUE.post.init; LEAGUE.post.init=function(sea){ if(i0)i0.call(this,sea); try{ etroStart(typeof U!=="undefined"?U:null,sea) }catch(e){ if(sea.etro){ sea.etro.err++; sea.etro.note+=" start: "+e.message } } };
  const a0=LEAGUE.afterWeek; LEAGUE.afterWeek=function(sea,w){ if(a0)a0.call(this,sea,w); if(!sea.etro)return; try{ if(typeof U!=="undefined"&&U)etroWeek(U,sea,w); etroOpen(sea) }catch(e){ sea.etro.err++; sea.etro.note+=" week "+w+": "+e.message } };
  /* the cups won on the night: the league cup had no celebration at all */
  const t0=LEAGUE.trophyNow; LEAGUE.trophyNow=function(sea,t){ const x=t0?t0.call(this,sea,t):null; if(x)return x; if(sea&&sea.etro&&sea.etro.winner===t)return {key:"etro",line:"EFL Trophy winners"}; return etroV()&&sea&&sea.lcup&&sea.lcup.winner===t?{key:"lcup",line:"Carabao Cup winners"}:null } }
/* the Trophy's own page: your group (or the first), your road, the bracket from the last eight and the last round played */
function etroView(){ const C=SEA.etro, my=S.myTeam; if(!C)return ""; const R=ETRO_ROUNDS, nm=t=>etroIsU(t)?esc(t):TL(t), fate=etroFate(SEA,my), inn=!!C.tab[my], mine=i=>(C.draws[i]||[]).find(p=>p.indexOf(my)>=0), tie=(i,p)=>(C.res[i]||[]).find(r=>r.home===p[0]&&r.away===p[1]);
  let h=`<div class="note">${!inn?"The EFL Trophy is for League One and League Two clubs, with sixteen under-21 sides.":fate?`<b>${fate==="winners"?"EFL Trophy winners.":"Out in the "+esc(fate)+"."}</b>`:`<b>Still in it:</b> ${esc(R[C.next].name)} next, in week ${R[C.next].week}.`}${C.winner&&C.winner!==my?` ${esc(C.winner)} won it, beating ${esc(C.finalist)} in the final.`:""}</div>`;
  const pz=(C.prize&&C.prize[my])||0; if(pz>0)h+=`<div class="note">Your run has earned <b>${typeof money==="function"?money(pz):"\u00a3"+pz+"M"}</b>.</div>`;
  const gi=inn?C.groups.findIndex(g=>g.indexOf(my)>=0):0, gn=k=>(k<8?"Northern":"Southern")+" group "+"ABCDEFGH"[k%8], tbl=k=>`<div class="grouphead">${gn(k)}</div>`+etroRank(C,C.groups[k]).map((t,i)=>{ const T=C.tab[t]; return `<div class="frow ${t===my?"mine":""} zone-${i<2?"po":""}"><span class="sd">${i+1}</span><span class="dot" style="background:${teamColor(etroIsU(t)?etroPar(t):t)}"></span><div class="fmain"><div class="fname">${nm(t)}</div></div><span class="fcfp">${T.pts} pts &middot; ${T.w}-${T.d}-${T.l} &middot; ${T.f-T.a>=0?"+":""}${T.f-T.a}</span></div>` }).join("");
  h+=tbl(gi)+`<div class="note">Three points for a win. A level game goes to penalties: two points for the winners, one for the losers. The top two go through.</div>`;
  const road=R.map((r,i)=>{ const p=mine(i); if(!p)return ""; const g=tie(i,p), o=p[0]===my?p[1]:p[0], sc=g&&(p[0]===my?g.hp+"-"+g.ap:g.ap+"-"+g.hp); return `<div class="frow mine"><span class="sd">${r.short}</span><div class="fmain"><div class="fname">${p[0]===my?"vs":r.neutral?"v":"at"} ${nm(o)}</div><div class="fnote">week ${r.week}${g&&!g.played?" &middot; not your match":""}</div></div><span class="fcfp">${g?(g.winner===my?"W ":"L ")+sc+(g.pens?" p":""):"to play"}</span></div>` }).join(""); if(road)h+=`<div class="grouphead">Your road</div>`+road;
  if(C.draws[5]){ const col=(i,n)=>`<div class="bcol"><div class="bhead">${R[i].short}</div>${Array.from({length:n},(_,k)=>{ const p=(C.draws[i]||[])[k], g=p&&tie(i,p); return g?bgame(g):p?bgame(null,{t:p[0]},{t:p[1]}):bgame(null) }).join("")}</div>`; h+=`<div class="grouphead">The bracket</div><div class="bracket">${col(5,4)}${col(6,2)}${col(7,1)}</div>` }
  let last=-1; for(let i=3;i<8;i++)if(C.res[i])last=i; if(last>=0)h+=`<div class="grouphead">${esc(R[last].name.charAt(0).toUpperCase()+R[last].name.slice(1))}</div>`+C.res[last].map(r=>`<div class="frow ${r.home===my||r.away===my?"mine":""}"><div class="fmain"><div class="fname"><span class="${r.winner===r.home?"cupw":""}">${nm(r.home)}</span> <span class="cupsc">${r.hp}-${r.ap}${r.pens?" p":""}</span> <span class="${r.winner===r.away?"cupw":""}">${nm(r.away)}</span></div></div></div>`).join("");
  else h+=C.groups.map((g,k)=>k===gi?"":tbl(k)).join("");
  return h }
