/* ============ the NIT (Instinct, 29 December 2026: "a 21-10 team went out in its conference tournament and the season simply ended") ============ engine 60.95
   The 2027 field and shape (sportsbrackets.net, 2 November 2026): 24 teams, the best eight straight into the second round, every game on campus at the better seed until a neutral final.
   In: the first four out of the NCAA field (the 1 seeds), the best team left in each of the ten strongest conferences and a second from the ACC and the SEC, regular-season champions who
   were left out and are among the best 125, and then the best of the rest. Played on the NCAA tournament's own days, from its first round to the Final Four. Every game is a real one
   (season-long rosters, box scores); they are kept in rounds.nit, so everything that looks for a postseason game finds them. */
const NIT_V=60.95, nitV=()=>typeof ENGINE_V==="number"&&ENGINE_V>=NIT_V;
const NIT_AT={r64:0,r32:1,s16:2,e8:3,f4:4}, NIT_ROUND=["First Round","Second Round","Quarterfinals","Semifinals","Championship"];
const nitTeam=(N,t)=>N.q.some(g=>g.indexOf(t)>=0);
function nitSelect(sea){ const inF=new Set(sea.field), inel=LEAGUE.playoff.ineligible, all=NAMES.slice().sort((a,b)=>sea.resume(b)-sea.resume(a)), L=all.filter(t=>!inF.has(t)&&inel.indexOf(t)<0), rk={}; all.forEach((t,i)=>rk[t]=i+1);
  const inn=[], add=t=>{ if(t&&inn.length<24&&inn.indexOf(t)<0)inn.push(t) }; sea.firstOut.forEach(add);
  const top=LEAGUE.conf.order.map(c=>{ const T=NAMES.filter(t=>CONF[t]===c); return [c,T.reduce((a,t)=>a+sea.elo[t],0)/T.length] }).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
  top.forEach(c=>L.filter(t=>CONF[t]===c&&inn.indexOf(t)<0).slice(0,c==="ACC"||c==="SEC"?2:1).forEach(add));
  LEAGUE.conf.order.forEach(c=>{ const t=sea.confRank(c)[0]; if(L.indexOf(t)>=0&&rk[t]<=125)add(t) }); L.forEach(add);
  const S0=inn.slice().sort((a,b)=>(sea.firstOut.indexOf(b)>=0)-(sea.firstOut.indexOf(a)>=0)||sea.resume(b)-sea.resume(a)), q=[[],[],[],[]], seed={};
  S0.forEach((t,i)=>{ const l=i>>2, k=l%2?3-i%4:i%4; q[k][l]=t; seed[t]=l+1 }); sea.nit={q:q,seed:seed,champion:null}; sea.rounds.nit=[] }
/* a round's games as [the better seed, the other] */
function nitPairs(sea,i){ const N=sea.nit, won=(r,k)=>(sea.rounds.nit.find(g=>g.nit===r&&g.nk===k)||{}).winner; let P=[];
  if(i===0)N.q.forEach((g,k)=>P.push([g[3],g[4],k*2],[g[2],g[5],k*2+1])); else if(i===1)N.q.forEach((g,k)=>P.push([g[0],won(0,k*2),k*2],[g[1],won(0,k*2+1),k*2+1]));
  else for(let k=0;k<(i===2?4:i===3?2:1);k++)P.push(i===3?[won(2,k),won(2,3-k),k]:[won(i-1,k*2),won(i-1,k*2+1),k]);
  return P.filter(p=>p[0]&&p[1]).map(p=>N.seed[p[1]]<N.seed[p[0]]||N.seed[p[1]]===N.seed[p[0]]&&sea.resume(p[1])>sea.resume(p[0])?[p[1],p[0],p[2]]:p) }
{ const P=Season.prototype, sel=P._select, ncaa=P._ncaa, nx=P._nextFor, pn=P.postNext, pools=P.postPools, pg=P.postGamesFor, pr=P.postRecord, sr=P.seasonResult, bl=P.buttonLabel;
  const mine=(s,t)=>{ const i=NIT_AT[s.phase]; if(!s.nit||i===undefined||!nitTeam(s.nit,t))return null; const p=nitPairs(s,i).find(x=>x[0]===t||x[1]===t); return p?{home:p[0],away:p[1],neutral:i===4,label:"NIT "+NIT_ROUND[i]}:null };
  extendSeason({
    _select(){ sel.call(this); if(nitV())nitSelect(this) },
    _ncaa(){ const i=NIT_AT[this.phase], N=this.nit, P0=N&&i!==undefined?nitPairs(this,i):[]; ncaa.call(this);
      const L=P0.map(([h,a,k])=>{ const g=this._resolve(h,a,i===4,{title:"NIT "+NIT_ROUND[i]}); g.hseed=N.seed[h]; g.aseed=N.seed[a]; g.nit=i; g.nk=k; return g });
      if(L.length){ this.rounds.nit=this.rounds.nit.concat(L); if(i===4)N.champion=L[0].winner; this.poll.update(L,this.elo) } },
    _nextFor(t){ return nx.call(this,t)||mine(this,t) },
    postNext(t){ const m=mine(this,t); return m&&!nx.call(this,t)?{label:m.label,opp:m.home===t?m.away:m.home,neutral:m.neutral}:pn.call(this,t) },
    postPools(){ const L=pools.call(this); return this.nit?[this.rounds.nit.slice().reverse()].concat(L):L },
    postGamesFor(t){ const L=pg.call(this,t); return this.nit?L.concat(this.rounds.nit.filter(g=>g.home===t||g.away===t).map(g=>[g,g.title])):L },
    postRecord(){ const R=pr.call(this), N=this.nit; if(N){ this.rounds.nit.forEach(g=>{ [[g.winner,0],[g.loser,1]].forEach(([t,k])=>{ R.post[t]=R.post[t]||[0,0]; R.post[t][k]++ }); R.pnote[g.loser]="NIT \u2014 lost in the "+(g.nit===4?"final":NIT_ROUND[g.nit].toLowerCase()) }); if(N.champion)R.pnote[N.champion]="NIT champions" } return R },
    seasonResult(t){ const r=sr.call(this,t), N=this.nit; if(r!=="Missed the NCAA tournament"||!N||!nitTeam(N,t))return r; if(N.champion===t)return "Won the NIT"; const g=this.rounds.nit.find(g=>g.loser===t); return g?"Lost in the NIT "+(g.nit===4?"final":NIT_ROUND[g.nit].toLowerCase()):"Playing in the NIT" },
    buttonLabel(){ const m=typeof S!=="undefined"&&S&&mine(this,S.myTeam); return m?"Play the "+m.label:bl.call(this) } });
  /* the NIT is not March, but it is not nothing: a run in it takes some of the sting out of missing the field */
  const g0=LEAGUE.goals.grade; LEAGUE.goals.grade=function(w,l,res,exp){ const m=/NIT (final|semifinals|quarterfinals)/.exec(res||""); return m&&nitV()?g0.call(this,w+({final:2,semifinals:1.5,quarterfinals:0.8})[m[1]],l,res,exp):g0.call(this,w,l,res,exp) } }
/* the NIT's page in the postseason: the four quarters, then the last four */
function nitView(){ const N=SEA.nit, my=S.myTeam; if(!N)return ""; const G=SEA.rounds.nit, P=i=>{ try{ return nitPairs(SEA,i) }catch(e){ return [] } }, at=(i,k)=>G.find(g=>g.nit===i&&g.nk===k), box=(i,k)=>{ const g=at(i,k); if(g)return bgame(g); const p=P(i).find(x=>x[2]===k); return p?bgame(null,{t:p[0],s:N.seed[p[0]]},{t:p[1],s:N.seed[p[1]]}):null };
  const col=(t,L)=>`<div class="bcol"><div class="bhead">${t}</div><div class="bgames">${L.join("")}</div></div>`, sd=(g,l)=>({t:g[l],s:l+1}); let h=`<div class="note">${N.champion?`<b>${esc(N.champion)}</b> won the NIT.`:nitTeam(N,my)?`You are a ${N.seed[my]} seed. The better seed is at home until the final.`:"Twenty-four teams who missed the NCAA field. The better seed is at home until the final."}</div>`;
  const qs=[0,1,2,3].sort((a,b)=>(N.q[b].indexOf(my)>=0)-(N.q[a].indexOf(my)>=0)); h+=`<div class="grouphead">Semifinals and final</div><div class="bracket">${col("Semifinals",[0,1].map(k=>box(3,k)||bgame(null)))}${col("Championship",[box(4,0)||bgame(null)])}</div>`;
  const Q=qs.map(k=>`<div class="grouphead">${esc(N.q[k][0])}'s quarter</div><div class="bracket">${col("First Round",[box(0,k*2),box(0,k*2+1)])}${col("Second Round",[box(1,k*2)||bgame(null,sd(N.q[k],0)),box(1,k*2+1)||bgame(null,sd(N.q[k],1))])}${col("Quarterfinal",[box(2,k)||bgame(null)])}</div>`).join("");
  return N.champion||!nitTeam(N,my)?h+Q:Q+h }
