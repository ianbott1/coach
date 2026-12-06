/* Hockey's one ledger (round 136, engine 44; Muse: "saves plus goals against equal shots plus one, every game"; names under
   the wrong club in the live feed). Plays a season as Colorado and, for every game you played, sets the sources side by side:
   the box score's team table (shots on goal, saves, empty-net goals), the goalies' lines (saves, goals against), the skaters'
   shots, the live panel at the final whistle (each side's shots and saves, its goalies' lines) and the season table (each
   man's season against his logged games). For each side: its shots against are its goalies' saves plus goals against plus
   the empty-net goals (engine 44: the box names those; before, extra-attacker goals were left out of the box's shots), the
   other side's skaters' shots, and the live panel's. And the feed: in every line the full match shows (each shot's and
   each move's), the first man named plays for the club the line sits under.
     node test/hk-ledger.js [file.html] [seasons=1]      last line: MATCH or MISMATCH
   ENGINE_NOW=43 shows the old ledger's gaps (it isn't expected to pass there). */
const path=require('path');const {load}=require('./harness.js');
const F=process.argv.slice(2).find(a=>a.endsWith('.html'))||path.join(process.env.DIST||path.join(__dirname,'..','dist'),'hockey-coach-pro.html');
const NS=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||1);
const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','sportBox','boxLines','glStride','NAMES','POS','STAT_KEYS','HL_SPORT','ENGINE_V','startNextSeason','hlEvPlan']});
A.newDynasty(process.env.TEAM||'Colorado',+(process.env.SEED||5),'T');
let bad=0; const ex={}, tally={}; const chk=(k,c,m)=>{ tally[k]=(tally[k]||0)+1; if(!c){ bad++; ex[k]=ex[k]||{n:0,m:[]}; ex[k].n++; if(ex[k].m.length<3)ex[k].m.push(m) } };
const LSof={}; let games=0; const gkey=g=>[g.home,g.away,g.hp,g.ap].join('|');
const o2=sd=>sd==='home'?'away':'home';
// the feed, at the final whistle (the rosters as they were that night): the first man each line names plays for the club it sits under
function pageCheck(L,LS){ const g=L.g, tag=`${A.SEA.year} ${g.away} at ${g.home}`; if(!LS||LS.err||A.ENGINE_V<44)return;
  [g.home,g.away].forEach(tm=>{ const R=A.SEA.roster[tm]||[]; (LS[tm]||[]).forEach(r=>{ const p=r.full&&R.find(q=>q&&q.n===r.full);
    chk('live: every man listed opens his own page, a goalie a goalie\'s',!!p&&(/against/.test(r.line)===(p.p==='G')),`${tag} ${tm}: ${r.full||r.nm} (${p?p.p:'not on the roster'}) "${r.line}"`) }) }) }
function feedCheck(L){ const g=L.g, tag=`${A.SEA.year} ${g.away} at ${g.home}`;
  const sur={}; [g.home,g.away].forEach(t=>(A.SEA.roster[t]||[]).forEach(p=>{ if(!p)return; const l=p.n.split(' ').slice(-1)[0]; (sur[l]=sur[l]||new Set()).add(t) }));
  /* round 137: a surname that ends in s takes the apostrophe alone ("Lyons' shot"), so strip either possessive form.
     Before this line knew that, 14 of 5331 shot lines read as naming the goalie first and the check failed on a
     correct feed. */
  const first=txt=>{ for(const w of String(txt).split(/[\s,.;:()!?]+/)){ const w2=w.replace(/['\u2019]s$/,'').replace(/['\u2019]$/,''); if(sur[w2])return sur[w2] } return null };
    L.drives.forEach(d=>{ if(typeof d.seg!=='number')return; let E=null; try{ E=A.hlEvPlan(L,d) }catch(e){} (E&&E.clips||[]).forEach(c=>{ if(!c.text||c.so)return; const S=first(c.text); if(!S||S.size>1)return;
      chk('feed: a shot\'s line names its club\'s man first',S.has(c.tm),`${tag} under ${c.tm}: "${c.text}"`) });
    if(d.seg<12){ let P=null; try{ P=A.HL_SPORT.hpPlan(L,d) }catch(e){} (P&&P.moves||[]).forEach(m2=>{ if(m2.end==='clip')return; const tx=A.HL_SPORT.hpText(P,m2,m2.T.length-1); if(!tx)return;
      const sd=m2.end==='pen'?m2.m.pen:m2.end==='icing'||m2.end==='off'||m2.end==='wide'?m2.side:1-m2.side, team=sd?g.away:g.home, S=first(tx); if(!S||S.size>1)return;
      chk('feed: a move\'s line names its club\'s man first',S.has(team),`${tag} under ${team}: "${tx}"`) }) } });
}
for(let s=0;s<NS;s++){
 let guard=0;
 while(A.SEA.phase!=='done'&&guard++<900){ A.doAdvance(); let k=0;
  while(A.live&&!A.live.done&&k++<5000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  if(A.live&&A.live.done&&!A.live.__ls){ A.live.__ls=1; feedCheck(A.live); let LS; try{ LS=A.HL_SPORT.liveStats(A.live) }catch(e){ LS={err:String(e)} } pageCheck(A.live,LS); const g0=A.live.g, k2=gkey(Object.assign({},g0,{hp:A.live.eng?A.live.eng.h:g0.hp,ap:A.live.eng?A.live.eng.a:g0.ap}));   /* the final, as the live game has it */ (LSof[k2]=LSof[k2]||[]).push(LS) } }
 const my=A.S.myTeam;
 A.SEA.weeks.forEach((W,step)=>(W.games||[]).forEach(g=>{ if(!(g.home===my||g.away===my)||!g.drives||!g.drives.length)return; games++;
  const tag=`${A.SEA.year} wk${step} ${g.away} ${g.ap} at ${g.home} ${g.hp}${g.so?' SO':g.ot?' OT':''}`;
  const goals=[]; g.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==='goal')goals.push(e) }));
  const box=A.sportBox(g), row=l=>(box.match(new RegExp(l+'<\\/td><td[^>]*>(\\d+)<\\/td><td[^>]*>(\\d+)'))||[]).slice(1).map(Number), bs=row('Shots on goal'), bv=row('Saves'), be=row('Empty-net goals');
  const B={away:{sh:bs[0],sv:bv[0],en:be[0]||0},home:{sh:bs[1],sv:bv[1],en:be[1]||0}};
  const BL=A.boxLines(g,step,true)||{home:[],away:[]}, S2=(sd,k,f)=>BL[sd].filter(f).reduce((t,x)=>t+(x.s[k]||0),0), LS=(LSof[gkey(g)]||[]).shift();
  ['home','away'].forEach(sd=>{ const o=o2(sd), tm=g[sd], ot=g[o];
    const en=goals.filter(e=>e.side===o&&e.en).length, onG=goals.filter(e=>e.side===o&&!e.en).length;
    const gsv=S2(sd,'sv',x=>x.pos==='G'), gga=S2(sd,'ga',x=>x.pos==='G'), sk=S2(o,'sog',x=>x.pos!=='G'), against=B[o].sh;
    chk('box: goalies\' saves + goals against + empty-net goals = shots against',gsv+gga+(A.ENGINE_V>=44?B[o].en:0)===against,`${tag} ${tm}: goalies ${gsv} sv + ${gga} ga (+${B[o].en} EN shown) against ${against} shots`);
    chk('box: the empty-net goals shown are the game\'s',A.ENGINE_V<44||B[o].en===en,`${tag} ${ot}: box ${B[o].en}, game ${en}`);
    chk('box: team saves + goals on the goalie = shots against, less empty-net goals',B[sd].sv+onG===against-(A.ENGINE_V>=44?en:0),`${tag} ${tm}: ${B[sd].sv} saves + ${onG} goals against ${against} shots (${en} EN)`);
    chk('box: goalies\' saves = the team\'s saves',gsv===B[sd].sv,`${tag} ${tm}: goalies ${gsv}, team ${B[sd].sv}`);
    chk('box: the other side\'s skaters\' shots = its shots on goal',sk===against,`${tag} ${ot}: skaters ${sk} shots, team ${against} (empty-net goals ${en})`);
    if(LS&&!LS.err){ const TT=LS.__team||{}, r2=(t,l)=>((TT[t]||[]).find(r=>r[0]===l)||[])[1]||0;
      const lsh=r2(ot,'Shots on goal'), lsv=r2(tm,'Saves'), len=r2(ot,'Empty-net goals'), gk=(LS[tm]||[]).filter(r=>/saves?, \d+ against/.test(r.line)).map(r=>{ const m=/(\d+) saves?, (\d+) against/.exec(r.line); return [+m[1],+m[2],r.full||r.nm] });
      const gks=gk.reduce((t,x)=>t+x[0],0), gka=gk.reduce((t,x)=>t+x[1],0);
      chk('live: shots on goal = the box\'s',lsh===against,`${tag} ${ot}: live ${lsh}, box ${against}`);
      chk('live: saves = the box\'s',lsv===B[sd].sv,`${tag} ${tm}: live ${lsv}, box ${B[sd].sv}`);
      chk('live: goalies\' saves + against + empty-net goals = shots against',gks+gka+(A.ENGINE_V>=44?len:0)===lsh,`${tag} ${tm}: live goalies ${gks}+${gka} (+${len} EN), live shots ${lsh}`);
      chk('live: goalies\' lines = the box\'s',gks===gsv&&gka===gga,`${tag} ${tm}: live ${gks}/${gka}, box ${gsv}/${gga}`);
      if(A.ENGINE_V>=44){ const bx=BL[sd].filter(x=>x.pos==='G').map(x=>x.n+':'+x.s.sv+'/'+x.s.ga).sort().join(','), lv=gk.map(x=>x[2]+':'+x[0]+'/'+x[1]).sort().join(',');
        chk('live: each goalie by name as the box',bx===lv,`${tag} ${tm}: live ${lv}, box ${bx}`);
 } }
  });
 }));
 // the season table: each man's season is his logged games
 const w=A.glStride(); Object.keys(A.SEA.roster).forEach(t=>(A.SEA.roster[t]||[]).forEach(p=>{ if(!p||!p.gl||!p.st2)return; const tot={};
   for(let j=0;j+w<=p.gl.length;j+=w){ const pos=A.POS[p.gl[j+5]]; if(!pos)continue; (A.STAT_KEYS[pos.p]||[]).forEach((k,q)=>tot[k]=(tot[k]||0)+(p.gl[j+6+q]||0)) }
   if(p.st2.sv!=null)chk('season: a goalie\'s saves and goals against are his games\'',(p.st2.sv||0)===(tot.sv||0)&&(p.st2.ga||0)===(tot.ga||0),`${p.n} (${t}) season ${p.st2.sv}/${p.st2.ga}, games ${tot.sv}/${tot.ga}`);
   if(p.st2.sog!=null)chk('season: a skater\'s shots are his games\'',(p.st2.sog||0)===(tot.sog||0),`${p.n} (${t}) season ${p.st2.sog}, games ${tot.sog}`) }));
 if(s<NS-1)A.startNextSeason();
}
console.log(`${games} games you played, engine ${A.ENGINE_V}`);
Object.keys(tally).forEach(k=>console.log(`  ${ex[k]?'OFF ':'ok  '} ${k}: ${ex[k]?ex[k].n:0} of ${tally[k]} off${ex[k]?' (e.g. '+ex[k].m.join('; ')+')':''}`));
console.log(bad?`MISMATCH ${bad} checks off`:'MATCH one ledger'); process.exit(bad?1:0);
