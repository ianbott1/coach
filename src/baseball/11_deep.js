/* ============ engine 31 (round 118): baseball's bullpen made real ============
   Ian (Nov 28, Nov 29: "Six real relievers"): real squads that play. Baseball has carried 26 by slots since its first
   round (the nine and a man behind each, three starters with the fourth and fifth and the long man behind them, the
   closer and his set-up man), and since engine 26 six more arms have pitched every game: a second set-up man, the
   lefty specialist, three middle relievers and the mop-up man (50_game bsCorps), invented from the club's name and the
   year, re-rolled every three years, with no contracts, no ages and nowhere on the roster page. From engine 31 they are
   the club's own men: named by origin, with an age, a ceiling and a contract, growing and declining over the summer as
   pitchers do, re-signed or let go, retiring, replaced from the club's farm, their season and career lines kept. They
   are kept beside the roster (u.pen[team], SEA.pen), not in it: the roster's 26 slots mean what they always meant, so
   every line that reads them reads the same, and a saved game's slots are untouched.

   Their level is the corps': about the league's usual reliever (BS6_RP), by role (BS26_CORPS's offsets), so the six
   add nothing to a club on average and the league's run level stays where it is; each man pitches by his own rating
   and rest, as the corps did (50_game pitEdge26). They are not in the roster's strength (teamRating) for that reason:
   the engine counts a reliever against the league's usual one, not against his club.

   Not yet: relievers in free agency and trades (a club's own farm replaces a man let go), injuries (a tired arm rests,
   50_game bsPenOk), and their pay in the payroll's budget (their deals are near the minimum; the screens show them). */
const BS31_V=31;
/* a new reliever's spread about his role's level: the corps' own (its three draws, sd 2), which the dugout was measured
   with (round 112). At 4 the starters' share of wins went 62.9% to 63.9% (six leagues of 1,500 games; MLB 52-64%):
   a club's best arms, picked for the close games, were better than the corps' */
const BS31_SD=+((typeof process!=="undefined"&&process.env&&process.env.BS31_SD)||2);
const BS31_ROLES=["su2","lefty","mid","mid","mop","mid"];
const BS31_OFF={su2:3,lefty:1,mid:0,mop:-5};   // as BS26_CORPS: a role's level about the league's usual reliever
function bsPenOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=BS31_V }
function bsPenNext(){ return ENGINE_NOW>=BS31_V }
/* a club's six this season (the season's copy), or null (a season before engine 31) */
function bsPenOf(t){ const s=typeof SEA!=="undefined"&&SEA&&SEA.pen; return bsPenOn()&&s&&s[t]||null }
/* a deterministic draw for the pen (its own dice: the summer's and the new career's are never moved by it) */
function bsPenRng(key){ return new RNG(strHash("pen31|"+key)>>>0) }
const bsPenAsk=(r,age)=>{ const a=Math.max(0.74,Math.min(9,0.74+Math.exp((r-62)/5)*1.6)); return Math.round(a*(age>=33?0.85:1)*100)/100 };
/* a new reliever for a club's role: his name by origin (the league's mix), his age, his rating about the role's level */
function bsPenMan(rng,role,age,taken,lvl){
  let n=null; for(let k=0;k<30&&(!n||taken.has(n)||(role==="lefty"&&bsThrows(n)!=="L"));k++)n=playerName(rng);   // the lefty specialist throws left (his hand is his name's: bsThrows)
  taken.add(n);
  const a=age, ageAdj=a<=24?-3:a<=27?-1:a<=31?1:a<=33?0:-2;
  const r=Math.round(Math.max(40,Math.min(90,(lvl!=null?lvl:BS6_RP)+(BS31_OFF[role]||0)+ageAdj+rng.gauss(0,BS31_SD))));
  const room=a<=23?rng.gauss(8,3):a<=25?rng.gauss(5,2.5):a<=27?rng.gauss(2,1.5):0, pot=Math.round(Math.max(r,Math.min(95,r+room)));
  return {n:n,p:"RP",role:role,c:a,age:a,r:r,pot:pot,hz:0,prod:0,st:0,k:{sal:bsPenAsk(r,a),yrs:1+rng.int(a<=27?3:2)}} }
/* a club's six, new (a new career; or an old career's summer, from the arms it had: bsCorps's names and ratings, so the
   men a club's games named last season are the men it keeps) */
function bsMakePen(u,t,year,fromCorps){ const rng=bsPenRng(t+"|"+year), taken=new Set();
  NAMES.forEach(x=>(u.roster[x]||[]).forEach(p=>{ if(p&&p.n)taken.add(p.n) })); if(u.pen)Object.values(u.pen).forEach(L=>(L||[]).forEach(p=>p&&taken.add(p.n)));
  const C=fromCorps?bsCorps(t,year,[...taken]):null;
  return BS31_ROLES.map((role,k)=>{ const age=[27,29,26,30,31,25][(k+strHash(t))%6]+rng.int(3)-1, m=bsPenMan(rng,role,age,taken,null);
    if(C&&C[k]&&!natOn()){ m.n=C[k].n; m.r=C[k].r; m.pot=Math.max(m.pot,m.r) }   // (on the old names a club's arms keep theirs)
    return m }) }
/* the six in their roles: the best the second set-up man, the best left-hander the lefty specialist, the least the
   mop-up man, the rest in the middle */
function bsPenRoles(L){ const o=L.filter(Boolean).slice().sort((a,b)=>b.r-a.r||(a.n<b.n?-1:1)), out=[]; if(!o.length)return L;
  // round 120 (bs-squad: two lefties throwing right on the wider names): the best arm is the set-up man unless he's the
  // only left-hander, who is kept for the lefty's job (engine 34)
  const L1=o.filter(p=>bsThrows(p.n)==="L"), keepL=typeof ENGINE_NOW!=="undefined"&&ENGINE_NOW>=34&&L1.length===1&&o.length>1&&L1[0]===o[0];
  const su2=keepL?o.splice(1,1)[0]:o.shift(); su2.role="su2"; out.push(su2);
  const li=o.findIndex(p=>bsThrows(p.n)==="L"), lefty=o.splice(li>=0?li:0,1)[0]; if(lefty){ lefty.role="lefty"; out.push(lefty) }
  const mop=o.length?o.pop():null; o.forEach(p=>{ p.role="mid"; out.push(p) }); if(mop){ mop.role="mop"; out.push(mop) }
  return out }
/* the summer for a club's six (26_offseason's run, after the roster's; its own dice): a year older, growing or declining
   as pitchers do, contracts that end re-signed when he's still worth a place, retirements, and the places left filled
   from the club's farm (a young arm about the role's level) */
const BS31_KEEP=+((typeof process!=="undefined"&&process.env&&process.env.BS31_KEEP)||-3);   // kept if he's within this of the league's usual reliever
/* round 120 (Ian: "trust"; testers: the six couldn't be kept or let go): your call on a man whose deal ends (ch.pen, by
   name: 1 keep, 0 let go); the staff's otherwise (kept when he's still worth a place). His chance of retiring first, by age,
   shown when you decide */
function bsPenRetireP(age){ return age>=38?0.8:age>=36?0.45:age>=34?0.2:0 }
function bsPenStaffKeep(p){ return p.r>=BS6_RP+BS31_KEEP&&p.age+1<=35 }
function bsPenSummer(u,t,rep,ch){ const L=u.pen&&u.pen[t]; if(!L)return; const mine=ch&&ch.pen||null; const rng=bsPenRng([t,"summer",u.year].join("|")), taken=ENGINE_NOW>=60.99996?new Set([].concat(...Object.values(u.roster),...Object.values(u.pen),...Object.values(u.farm||{})).filter(Boolean).map(p=>p.n)):new Set();   /* 60.99996: no reliever arrives with the name of a man already there */
  NAMES.forEach(x=>{ (u.roster[x]||[]).forEach(p=>{ if(p&&p.n)taken.add(p.n) }); ((u.pen&&u.pen[x])||[]).forEach(p=>{ if(p&&p.n)taken.add(p.n) }) });
  const out=[];
  L.forEach(p=>{ if(!p)return; p.yrsHere=(p.yrsHere||0)+1; p.age++; p.c=p.age;
    const a=p.age-3;   // relievers age as pitchers (core ageBase26 with the pitchers' shift)
    const mu=typeof ageBase26==="function"?ageBase26(a):0;
    if(typeof develop26==="function")develop26(u,p,a,mu,rng,{leap:0.05,floor:40});
    p.peak=Math.max(p.peak||0,p.r);
    const odds=bsPenRetireP(p.age);
    if(rng.r()<odds){ if(rep)(rep.penOut[t]=rep.penOut[t]||[]).push({n:p.n,why:"retired",age:p.age,r:p.r}); return }
    if(p.k.yrs>1){ p.k.yrs--; out.push(p); return }
    const keep=mine&&(p.n in mine)?!!mine[p.n]:(p.r>=BS6_RP+BS31_KEEP&&p.age<=35);   // round 120: your call, else the staff's
    if(keep){ p.k={sal:bsPenAsk(p.r,p.age),yrs:p.age<=29?2:1}; out.push(p); return }
    if(rep)(rep.penOut[t]=rep.penOut[t]||[]).push({n:p.n,why:"let go",age:p.age,r:p.r}) });
  while(out.length<BS31_ROLES.length){ const m=bsPenMan(rng,"mid",23+rng.int(5),taken,null); m.joined=u.year+1; out.push(m); if(rep)(rep.penIn[t]=rep.penIn[t]||[]).push({n:m.n,age:m.age,r:m.r}) }
  u.pen[t]=bsPenRoles(out) }
/* the season's relief lines banked into each man's career (the offseason's opening: the season's log is its own) */
function bsPenBank(u,sea){ if(!u.pen||!sea)return; NAMES.forEach(t=>{ const S0=(typeof bsUse==="function"&&bsUse(sea)&&bsUse(sea).s&&bsUse(sea).s[t])||{};
  (u.pen[t]||[]).forEach(p=>{ const s=S0[p.n]; if(!s||p._banked===sea.year)return; const c=p.car=p.car||{yrs:0,g:0,outs:0,er:0,k:0,bb:0,sv:0,hld:0};
    c.yrs++; ["g","outs","er","k","bb","sv","hld"].forEach(k=>c[k]=(c[k]||0)+(s[k]||0)); p.last={g:s.g,outs:s.outs,er:s.er,sv:s.sv,hld:s.hld}; p._banked=sea.year }) }) }

/* round 120 (testers: the six had no page and no row in the season's stats): a pen man as the screens read a player:
   this season's line (his relief line, in the pitchers' columns), his career the same way, never written back */
function bsPenLine(s){ s=s||{}; return {g:s.g||0,gs:0,ip:s.outs||0,er:s.er||0,k:s.k||0,bb:s.bb||0,w:s.w||0,l:s.l||0,sv:s.sv||0} }
function bsPenView(t,p){ const s=(typeof bsRelief==="function"?bsRelief(t):{})[p.n], c=p.car||{};
  return Object.assign({},p,{p:"RP",st2:bsPenLine(s),car:c.yrs?Object.assign(bsPenLine(c),{yrs:c.yrs}):null,hist:[]}) }
function sportFindPl(team,name){ const at=t=>{ const L=bsPenOf(t)||[], p=L.find(x=>x&&x.n===name); return p?{p:bsPenView(t,p),team:t,i:-1,pen:true}:null };
  return at(team)||NAMES.map(at).find(Boolean)||null }
function sportExtraStatRows(t){ return (bsPenOf(t)||[]).filter(Boolean).map(p=>{ const v=bsPenView(t,p); return {p:v,i:-1,pos:"RP",st:v.st2} }) }
