/* Round 136 (engine 44, Muse: "the live panel counts every shot the keeper faced as a save"; "a man sent off is still in
   the lists"): soccer keeps one ledger. Headless, every game of a season in your division (yours and the computer's,
   the cup ties between them too), each game's live panel (HL_SPORT.liveStats, as the full match shows it at the final
   whistle) against its box score (the lines teamLines credits, read back from the game logs for your games, and the
   team box, sportBox) against what is added to each man's season (pl.st2, summed over the season):
     - the live page's strip (spTally: shots, on target) and the panel's team line (saves only: each figure once) = the box
     - each man's goals and shots: live = box; each keeper's saves and goals against: live = box, his saves = shots on
       target he faced less goals he let in; the team box's shots, on target and saves = the men's and the keeper's
     - every line added to a man's season adds up to his season line (goals, assists, shots, saves, against, minutes)
     - a man sent off (engine 43's named red): no chain of his side after the card, never brought back on (off the
       pitch bench: the change buttons and your assistant never offer him; the full match already draws him off), his minutes stop at the card
   ENGINE_NOW=43 shows engine 43 as it was (its saves and the sent-off man fail there; old careers keep it).
     node test/sc-ledger.js [dist] [seasons=1]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv.slice(2).find(a=>!/^\d+$/.test(a))||process.env.DIST||path.join(__dirname,'..','dist');
const WEEKS=+(process.env.WEEKS||0);   // a shorter run while building
const SEASONS=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||1);
const A=load({file:path.join(DIR,'soccer-coach.html'),settable:['live','teamLines'],
  expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','HL_SPORT','boxLines','teamLines','sportBox','ENGINE_V','POS','LOG_CUP','scTier']});
let bad=0, checks=0; const fails={}; const ok=(c,kind,m)=>{ checks++; if(!c){ bad++; if(bad<25)console.log(kind+": "+m); fails[kind]=fails[kind]||[]; fails[kind].push(m) } };
const N={games:0,men:0,keepers:0,reds:0,redLate:0,userBox:0,sentBack:0,offeredChecks:0};
A.newDynasty('Arsenal',7,'T'); const me=A.S.myTeam||'Arsenal';
const div=()=>{ const t=A.scTier?A.scTier(me):1; return t };
const sur=n=>String(n).split(' ').slice(-1)[0];
const parseLive=line=>{ let m=/^(\d+) saves?, (\d+) against/.exec(line); if(m)return {sv:+m[1],ga:+m[2]};
  const g=/^(\d+) goals/.exec(line), g1=/^goal,/.test(line), s=/(\d+) shots?$/.exec(line); return {goals:g?+g[1]:g1?1:0,shots:s?+s[1]:0} };
const rowsOf=html=>{ const o={}; String(html).split('</tr>').forEach(r=>{ const c=[...r.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(x=>x[1]); if(c.length===3)o[c[0]]=[+c[1],+c[2]] }); return o };
const seasonSum=new Map(); const pend=[]; const seen=new Map();
const orig=A.teamLines;
A.teamLines=function(rng,c){ const out=orig(rng,c);
  try{ out.forEach(o=>{ if(!o.pl)return; const S=seasonSum.get(o.pl)||{}; Object.keys(o.line).forEach(k=>S[k]=(S[k]||0)+o.line[k]); S.g=(S.g||0)+1; seasonSum.set(o.pl,S) });
    if(A.scTier&&(A.scTier(c.home)!==div()||A.scTier(c.away)!==div()))return out;   // the live panel and box: your division's games
    let G=seen.get(c.drives); if(!G){ G={c:c,lines:{},step:A.SEA.step,cup:!!A.LOG_CUP}; seen.set(c.drives,G);
      const sv=A.live, L={g:{home:c.home,away:c.away},drives:c.drives,done:true,step:0}; A.live=L;
      const had=c.drives.map(d=>d&&'_ev' in d); try{ G.live=A.HL_SPORT.liveStats(L); G.strip=A.HL_SPORT.spTally(L,c.drives.length,null,null) }catch(e){ G.err=String(e) }
      c.drives.forEach((d,i)=>{ if(d&&!had[i])delete d._ev }); A.live=sv; pend.push(G) }
    G.lines[c.side]={out:out.map(o=>({n:o.pl.n,pos:o.pos,line:Object.assign({},o.line)})),pf:c.pf,pa:c.pa,R:c.R} }catch(e){ ok(false,'harness',String(e.stack).slice(0,300)) }
  return out };
// your game, as it plays: after a man of yours is sent off, the change buttons and your assistant's hint never name him
function offered(L){ if(!L||!L.eng||typeof L.eng.actsFor!=='function'||L.done)return; const sd=L.userIsHome?'home':'away', R=A.SEA.roster[L.userIsHome?L.g.home:L.g.away]||[];
  L.drives.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k!=='red'||e.side!==sd||e.j==null||!R[e.j])return; const sn=sur(R[e.j].n); let acts=[]; try{ acts=L.eng.actsFor(sd)||[] }catch(x){}
    N.offeredChecks++; ok(!acts.some(a=>/^s\d/.test(a.id)&&(a.l.indexOf(sn+' for')===0||(a.grp||'').indexOf(' '+sn+' on for')>=0)),'red: offered as a change',`${L.g.home} v ${L.g.away}: ${R[e.j].n} (sent off ${e.m}') offered: ${acts.filter(a=>/^s\d/.test(a.id)).map(a=>a.l).join('; ')} ${(acts[0]&&acts[0].grp)||''}`) })) }
function check(G){ const c=G.c, g={home:c.home,away:c.away,drives:c.drives}; N.games++;
  if(G.err){ ok(false,'live panel',G.err); return }
  const box=rowsOf(A.sportBox(g)), T=G.live, TT=T.__team||{};
  // the team box: home's column first (boxTeams, homeFirst)
  const tb=sd=>({sh:box['Shots']?box['Shots'][sd==='home'?0:1]:null,sot:box['On target']?box['On target'][sd==='home'?0:1]:null,sv:box['Saves']?box['Saves'][sd==='home'?0:1]:null,g:box['Goals']?box['Goals'][sd==='home'?0:1]:null});
  ['home','away'].forEach(sd=>{ const od=sd==='home'?'away':'home', tm=c[sd], L=G.lines[sd]; if(!L)return; const B=tb(sd), BO=tb(od), tag=`${c.home} v ${c.away} (${tm}, step ${G.step})`;
    const live={}; (T[tm]||[]).forEach(r=>{ live[r.nm]=parseLive(r.line) });
    const outf=L.out.filter(o=>o.pos!=='GK'), gk=L.out.filter(o=>o.pos==='GK');
    /* round 146: the live panel names a man by SURNAME, so where one side fields two men of the same surname
       the panel's single row cannot be attributed and this comparison is not available for either of them.
       Manchester City signed Thiago Martins in the January window while Tiago Martins was already there, and
       the panel's one "Martins = 1 shot" row was then read as BOTH men's line: Thiago's own figure passed and
       Tiago, a substitute with 20 minutes and no shot, failed against it. That is CLAUDE.md's roster-slot
       trap ("match a man by his roster slot, not his name"), and here the panel gives no slot to match on, so
       the honest move is to skip the ambiguous men and COUNT them rather than compare a row to the wrong man.
       Counted, not silent: a test that quietly checks less is the fault this file already warns about. */
    const surN={}; L.out.forEach(o=>{ const k=sur(o.n); surN[k]=(surN[k]||0)+1 });
    const amb=k=>surN[k]>1;
    outf.filter(o=>amb(sur(o.n))).forEach(o=>{ N.ambiguous=(N.ambiguous||0)+1;
      if((N.ambShown=(N.ambShown||0)+1)<=3)
        console.log('  note '+tag+' '+o.n+': two men of this surname on the side, so the panel row cannot be attributed') });
    outf.filter(o=>!amb(sur(o.n))).forEach(o=>{ N.men++; const l=live[sur(o.n)]||{goals:0,shots:0}; ok(l.goals===o.line.goals&&l.shots===o.line.shots,'man live vs box',`${tag} ${o.n}: live ${l.goals} goals ${l.shots} shots, box ${o.line.goals} goals ${o.line.shots} shots`) });
    Object.keys(live).filter(k=>live[k].shots!=null&&!amb(k)).forEach(k=>ok(outf.some(o=>sur(o.n)===k),'man live vs box',`${tag} ${k}: in the live panel, no box line`));
    // the keeper: live = box, saves = on target faced less goals; the team box the same
    ok(gk.length===1,'keeper',`${tag}: ${gk.length} keeper lines`);
    gk.forEach(o=>{ N.keepers++; const l=live[sur(o.n)]; const want=BO.sot-BO.g;
      ok(!!l&&l.sv===o.line.sv&&l.ga===o.line.ga,'keeper live vs box',`${tag} ${o.n}: live ${l?l.sv+' saves '+l.ga+' against':'no line'}, box ${o.line.sv} saves ${o.line.ga} against`);
      ok(o.line.sv===want&&B.sv===o.line.sv&&o.line.ga===BO.g,'keeper box = on target less goals',`${tag} ${o.n}: box ${o.line.sv} saves ${o.line.ga} against; the team box ${B.sv} saves, their ${BO.sot} on target and ${BO.g} goals`) });
    // the live page shows each team figure once (round 136): the strip its shots and on target, the panel its saves
    /* round 151 (Ian, 13 December: "it's better to have them below than above for soccer stats. They should only be
       shown once"). Round 136 put shots in the strip above and asserted here that the panel did NOT carry them.
       Ian has now moved them the other way, so the claim moves with him: the PANEL carries Shots, On target,
       Corners, Fouls and Offsides, each equal to the box, and the STRIP no longer draws them. "Shown once" is still
       a real assertion, it just points at the other place; the check below reads the strip's own markup to prove it. */
    const tt=TT[tm]; if(tt){ const m=Object.fromEntries(tt);
      ok(m.Saves===B.sv&&m.Goals===undefined,'team live vs box',`${tag}: the panel's team line ${JSON.stringify(tt)}; box saves ${B.sv}`);
      ok(m.Shots===B.sh&&m['On target']===B.sot,'panel team shots = box',`${tag}: the panel ${m.Shots} shots ${m['On target']} on target; box ${B.sh}, ${B.sot}`);
      ok(m.Corners!=null&&m.Fouls!=null&&m.Offsides!=null,'panel carries the five',`${tag}: ${JSON.stringify(tt)}`);
      /* it must REACH the strip to judge it: an error or an empty string here would let the next check pass on
         nothing, which is the vacuous-group trap, so reaching it is its own assertion */
      let sh=null; try{ sh=A.HL_SPORT.spTallyHTML(G.strip) }catch(e){ sh=null }
      ok(typeof sh==="string"&&sh.length>0,'shown once: the strip was read',`${tag}: spTallyHTML gave ${sh===null?"an error or nothing":typeof sh}`);
      if(typeof sh==="string"&&sh.length>0)
        ok(!/shots|on target|corners|fouls|offsides/i.test(sh),'shown once: not in the strip too',`${tag}: the strip drew ${sh.replace(/<[^>]+>/g," ").replace(/\s+/g," ").slice(0,120)}`) }
    const so=G.strip&&G.strip.o[sd==='home'?0:1]; ok(!!so&&so.sh===B.sh&&so.sot===B.sot,'strip vs box',`${tag}: the strip ${so?so.sh+' shots '+so.sot+' on target':'none'}; box ${B.sh}, ${B.sot}`)
    /* 60.95: a goalkeeper who went up for the last corner can have the header, and his line is a keeper's */
    const up=c.drives.reduce((n,d)=>n+(d.ev||[]).filter(e=>e.lc==='a'&&e.side===sd&&e.un==='GK').length,0); N.gkUp=(N.gkUp||0)+up; const ms=up+outf.reduce((t,o)=>t+o.line.shots,0); ok(ms===B.sh,'men vs team box',`${tag}: the men's shots ${ms}, the team box ${B.sh}`);
    // a man sent off
    const D=c.drives, reds=[]; D.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==='red'&&e.side===sd&&e.j!=null)reds.push(e) }));
    reds.forEach(e=>{ N.reds++; const j=e.j, p=c.R[j], nm=p&&p.n;
      let late=0; D.forEach(d=>{ const C=d.ch||null; if(!C)return; C.forEach(ch=>{ if(ch.m<=e.m)return; ch.a.forEach(z=>{ const mine=ch.sd===sd?z[2]!=='w'&&z[2]!=='f':(z[2]==='w'||z[2]==='f'); if(mine&&z[1]===j&&z[0]>0)late++ }) }) });
      ok(!late,'red: in the chains after',`${tag} ${nm}: ${late} touches after his red at ${e.m}'`);
      let back=0; D.forEach(d=>{ const S=d.sb&&d.sb[sd]; if(S&&d.seg*5>=e.m-5)S.forEach(x=>{ if(Array.isArray(x)&&x[2]===j)back++ }) }); if(back)N.sentBack++;
      ok(!back,'red: brought back on',`${tag} ${nm}: brought back on ${back} times after his red at ${e.m}'`);
      const bl=L.out.find(o=>o.n===nm); if(bl&&bl.line.min!=null){ const to=bl.line.min; ok(to<=e.m,'red: minutes',`${tag} ${nm}: ${to} minutes, sent off at ${e.m}'`) } }) });
  // your games: the box read back from the game logs is the credited line
  if(c.home===me||c.away===me){ const BL=A.boxLines({home:c.home,away:c.away,hp:G.lines.home&&G.lines.home.pf,ap:G.lines.home&&G.lines.home.pa,cup:G.cup},G.step,true);
    ['home','away'].forEach(sd=>{ const L=G.lines[sd]; if(!L)return; N.userBox++;
      L.out.forEach(o=>{ const b=BL&&BL[sd].find(x=>x.n===o.n); ok(!!b&&Object.keys(o.line).every(k=>b.s[k]===o.line[k]),'box vs game log',`${c[sd]} ${o.n}: credited ${JSON.stringify(o.line)}, box ${b?JSON.stringify(b.s):'none'}`) }) }) } }
for(let s=0;s<SEASONS;s++){ let guard=0;
  while(A.SEA&&A.SEA.phase!=='done'&&guard++<(WEEKS||120)){ A.doAdvance(); let k=0; while(A.live&&!A.live.done&&k++<6000){ if(A.live.ask){ A.answerLive(A.live.ask.dp.opts[0][0]); continue } A.liveTick(); offered(A.live) }
    while(pend.length)check(pend.shift()); if(guard%10===0)console.log(`  week ${guard}: ${N.games} games, ${bad} failed so far`) }
  // every line added to a man's season adds up to his season line
  let men=0; seasonSum.forEach((S,pl)=>{ if(!pl.st2)return; men++; const ks=Object.keys(S).filter(k=>k!=='g');
    const off=ks.concat(['g']).filter(k=>(pl.st2[k]||0)!==S[k]); ok(!off.length,'season',`${pl.n}: season ${JSON.stringify(pl.st2)}, the games' lines ${JSON.stringify(S)}`) });
  console.log(`  season ${s+1} (engine ${A.ENGINE_V}): ${N.games} games, ${N.men} men's lines (${N.ambiguous||0} skipped: two men of one surname on a side, so the panel row cannot be attributed), ${N.keepers} keepers, ${N.reds} named reds (${N.sentBack} brought back on), ${N.offeredChecks} looks at your change buttons after a red of yours, ${men} seasons summed`);
  if(s<SEASONS-1){ A.doAdvance(); let g=0; while(A.SEA&&A.SEA.phase==='done'&&g++<40)A.doAdvance(); seasonSum.clear() } }
Object.keys(fails).forEach(k=>console.log(`  FAIL ${k}: ${fails[k].length} (${fails[k].slice(0,3).join(' | ')})`));
console.log(bad?`MISMATCH ${bad} of ${checks} checks`:`MATCH one ledger: live, box and season agree (${checks} checks)`); process.exit(bad?1:0);
