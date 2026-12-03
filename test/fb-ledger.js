/* One ledger (round 136, engine 44; Muse, Dec 3: "PFB live 7-121 vs box 1-59, backup QB folded into the starter";
   "CFB opponent rushing credited to the QB"; pro football's "Tight ends and backs", receivers and kickers on no roster,
   a #85 nobody wears). Every live game of your club, watched in Full game (each drive's clip started as the page starts
   it), seeded careers in both football games; a man is told by his club and name. For every game:
     - each man's live line at the final whistle (HL_SPORT.liveStats: passing, rushing, receiving) equals his box score
       line (boxLines, the game logs), and what the game added to his season line (st2) equals the box line;
     - every man named on the field and in the feed (the carrier, the target, the passer, the man who broke it up, the
       scorers, the kicker, the man who picked it off) is a man of that club: on its roster at kick-off or one of its
       specialists (U.spec); no generic names ("the tight end", "#85", "Tight ends and backs");
     - every man in the box score was on his club's roster at kick-off (a man moved there afterwards played no snap);
     - the first game's men are the squad shown before week 1.
   Also printed (no check): passing and rushing a team-game in your live games against the computer's games that week.
     node test/fb-ledger.js [dist-dir] [pro|college]      DIST=dir too      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv[2]&&!/^(pro|college)$/.test(process.argv[2])?path.resolve(process.argv[2]):(process.env.DIST||path.join(__dirname,'..','dist'));
const ONLY=process.argv.find(a=>a==='pro'||a==='college');
const RUNS=[['football-coach-pro.html','pro','Green Bay',[5,11],17],['football-coach.html','college','Alabama',[5,11],12]].filter(r=>!ONLY||r[1]===ONLY);
const sur=n=>String(n||'').split(' ').slice(-1)[0];
let bad=0;
for(const [f,lab,team,seeds,N] of RUNS){
  const A=load({file:path.join(DIR,f),settable:['live'],expose:['S','SEA','U','live','newDynasty','doAdvance','liveTick','answerLive','HL_SPORT','boxLines','sportBoxPlayers','driveScript','ENGINE_V','POS']});
  const C={games:0,men:0,liveBox:0,boxSeason:0,names:0,nameN:0,generic:0,offRoster:0,bucket:0,wk1:0,qb2:0,qb2own:0}, ex={};
  const note=(k,s)=>{ (ex[k]=ex[k]||[]); if(ex[k].length<3)ex[k].push(s) };
  const cal={live:{n:0,cmp:0,att:0,py:0,car:0,ry:0},cpu:{n:0,cmp:0,att:0,py:0,car:0,ry:0}};
  for(const seed of seeds){ A.newDynasty(team,seed,'T'); A.S.highlights='full'; const my=A.S.myTeam;
    const shown0=new Set(A.SEA.roster[my].filter(Boolean).map(p=>p.n));   // the squad on the roster page before week 1
    for(let gi=0;gi<N&&A.SEA.phase==='week';gi++){ const step=A.SEA.step; A.doAdvance(); if(!A.live)continue;
      const L0=A.live, g=L0.g, clubs=[g.home,g.away];
      // at kick-off: each club's men (roster and specialists) and their season lines
      const men={}, st0={}, spec={}, obj={};
      clubs.forEach(t=>{ men[t]=new Map(); A.SEA.roster[t].forEach((p,i)=>{ if(p){ men[t].set(p.n,i); st0[t+'|'+p.n]=JSON.stringify(p.st2||{}); obj[t+'|'+p.n]=p } });
        const S=A.U&&A.U.spec&&A.U.spec[t]; spec[t]=new Set(S?['K','P'].map(k=>S[k]&&S[k].n).filter(Boolean):[]) });
      const surOk=(t,s)=>{ for(const n of men[t].keys())if(sur(n)===s)return true; for(const n of spec[t])if(sur(n)===s)return true; return false };
      const fullOk=(t,n)=>men[t].has(n)||spec[t].has(n);
      const chk=(t,s,what)=>{ C.nameN++; if(!s||!surOk(t,s)){ C.names++; note('names',`${lab} seed ${seed} game ${gi}: ${what} "${s}" is no man of ${t}`) } };
      const GEN=/the tight end|the slot receiver|the receiver|the running back|the quarterback|#\d/;
      const seen=new Set(), rest={at:null};
      const look=d=>{ if(seen.has(d))return; seen.add(d); let cs=[]; try{ cs=A.HL_SPORT.clips(A.live,d,'full')||[] }catch(e){ note('err',String(e)); return }
        if(cs[0]&&cs[0].onStart)cs[0].onStart();   // the drive's first clip starts: what the page keeps for the box
        cs.forEach(c=>{ const off=c.tm, def=c.opp;
          if(c.kind==='drive')c.plays.forEach(pl=>{ if(pl.t==='pen')return; const tx=A.HL_SPORT.playText(c,pl); if(GEN.test(tx)){ C.generic++; note('generic',`${lab} seed ${seed} game ${gi}: "${tx}"`) }
            if(pl.t!=='run')chk(off,c.onm&&c.onm[0],'passer');
            if(pl.t==='run'||pl.t==='pass'||pl.t==='inc')chk(off,pl.alt?c.rb2nm:c.onm&&c.onm[pl.rc],pl.t==='run'?'runner':'target');
            const m=/Broken up by (.*?), intended/.exec(tx); if(m)chk(def,m[1],'defender') });
          else if(c.kind==='td'){ chk(off,c.who,'scorer'); if(c.pass)chk(off,c.onm&&c.onm[0],'passer') }
          else if(c.kind==='int'&&c.who)chk(def,c.who,'interceptor');
          else if(c.kind==='fg'||c.kind==='miss')chk(off,sur(c.kicker),'kicker');
          (c.legend||[]).forEach(l=>(l.list||[]).forEach(x=>{ if(/^(K|holder|P)$/.test(x[1])){ C.generic++; note('generic',`${lab} seed ${seed} game ${gi}: legend "${x[1]}" #${x[0]}`) } else chk(l.team,x[1],'legend') })) }) };
      let m=0; while(A.live&&!A.live.done&&m++<5000){ const L=A.live;
        if(L.ask){ const dp=L.ask.dp; if(dp.k==='rest'&&dp.opts.some(o=>o[0]==='rest')){ A.answerLive('rest'); rest.at=L.drives.length } else A.answerLive(dp.opts[0][0]); continue }
        A.liveTick(); (A.live&&A.live.drives||[]).forEach(look) }
      if(!A.live||!A.live.done){ note('err',`${lab} seed ${seed} game ${gi}: game didn't finish`); continue }
      C.games++;
      // the run of play's lines: the scorers, the kicker, the man who picked it off
      A.driveScript(g,A.live.drives).forEach((r,k)=>{ const d=A.live.drives[k], off=d.home?g.home:g.away, def=d.home?g.away:g.home, tx=r.text||'';
        let q; if((q=/^(.*?) \d+-yd TD pass to (.*)$/.exec(tx))){ chk(off,sur(q[1]),'TD passer'); chk(off,sur(q[2]),'TD receiver') }
        else if((q=/^(.*?) \d+-yd TD run$/.exec(tx)))chk(off,sur(q[1]),'TD runner');
        else if((q=/^(.*?)(?:'s)? \d+-yd (?:field goal|attempt)/.exec(tx)))chk(off,sur(q[1]),'kicker (run of play)');
        else if((q=/(?:intercepted|recovered) by (.*)$/.exec(tx)))chk(def,sur(q[1]),'defender (run of play)') });
      // the live panel at the final whistle
      const T=A.HL_SPORT.liveStats(A.live), live={};
      clubs.forEach(t=>(T[t]||[]).forEach(r=>{ const k=t+'|'+(r.full||r.nm), o=live[k]=live[k]||{cmp:0,att:0,pyd:0,car:0,ryd:0,rec:0,cyd:0}; let q;
        if((q=/(\d+)\/(\d+), (-?\d+) yds passing/.exec(r.line))){ o.cmp+=+q[1]; o.att+=+q[2]; o.pyd+=+q[3] }
        if((q=/(\d+) car, (-?\d+) yds/.exec(r.line))){ o.car+=+q[1]; o.ryd+=+q[2] }
        if((q=/(\d+) rec, (-?\d+) yds/.exec(r.line))){ o.rec+=+q[1]; o.cyd+=+q[2] } }));
      const byFull=Object.keys(live).some(k=>k.split('|')[1].indexOf(' ')>0);
      // the box score (the game logs) and the season lines
      const G={home:g.home,away:g.away,hp:A.live.eng.h,ap:A.live.eng.a}, BL=A.boxLines(G,step,true)||{home:[],away:[]}, box={};
      ['home','away'].forEach(sd=>{ const t=g[sd]; (BL[sd]||[]).forEach(x=>{ const s=x.s, k=t+'|'+(byFull?x.n:sur(x.n)), o=box[k]=box[k]||{cmp:0,att:0,pyd:0,car:0,ryd:0,rec:0,cyd:0};
          ['cmp','att','pyd','car','ryd','rec','cyd'].forEach(j=>o[j]+=s[j]||0);
          if(!men[t].has(x.n)){ C.offRoster++; note('offRoster',`${lab} seed ${seed} game ${gi}: ${x.n} (${x.pos}) in ${t}'s box, not on its roster at kick-off`) }
          if(gi===0&&t===my&&!shown0.has(x.n)){ C.wk1++; note('wk1',`${lab} seed ${seed}: ${x.n} played week 1, not in the squad shown before it`) }
          const pl=obj[t+'|'+x.n];   // the man himself (college carries about 5,000: names repeat across clubs)
          if(pl){ const was=JSON.parse(st0[t+'|'+x.n]||'{}'); const diff=Object.keys(s).filter(j=>(s[j]||0)!==((pl.st2&&pl.st2[j])||0)-(was[j]||0));
            if(diff.length){ C.boxSeason++; note('boxSeason',`${lab} seed ${seed} game ${gi}: ${x.n} box ${diff.map(j=>j+' '+s[j]).join(',')} season added ${diff.map(j=>j+' '+(((pl.st2&&pl.st2[j])||0)-(was[j]||0))).join(',')}`) } } });
        const q=(BL[sd]||[]).filter(x=>x.pos==='QB'&&(x.s.att||0)>0); if(q.length>1)C.qb2own++ });
      clubs.forEach(t=>{ const qs=Object.keys(live).filter(k=>k.startsWith(t+'|')&&live[k].att>0); if(qs.length>1)C.qb2++ });
      const keys=new Set(Object.keys(live).concat(Object.keys(box)));
      keys.forEach(k=>{ const a=live[k]||{}, b=box[k]||{}, F=['cmp','att','pyd','car','ryd','rec','cyd'], any=F.some(j=>(a[j]||0)||(b[j]||0)); if(!any)return; C.men++;
        const d=F.filter(j=>(a[j]||0)!==(b[j]||0)); if(d.length){ C.liveBox++; note('liveBox',`${lab} seed ${seed} game ${gi} ${k}: live ${F.map(j=>a[j]||0).join('/')} box ${F.map(j=>b[j]||0).join('/')} (cmp/att/yds car/yds rec/yds)`) } });
      // no generic bucket in the box score
      let html=''; try{ html=A.sportBoxPlayers(G,BL)||'' }catch(e){ note('err',String(e)) } if(/Tight ends and backs/.test(html)){ C.bucket++ }
      // a team-game's passing and rushing: your live games against the computer's that week
      ['home','away'].forEach(sd=>{ const o=cal.live; o.n++; (BL[sd]||[]).forEach(x=>{ o.cmp+=x.s.cmp||0; o.att+=x.s.att||0; o.py+=x.s.pyd||0; o.car+=x.s.car||0; o.ry+=x.s.ryd||0 }) });
      const wk=A.SEA.weeks[step]; (wk&&wk.games||[]).filter(r=>r.home!==my&&r.away!==my).slice(0,4).forEach(r=>{ const B2=A.boxLines(r,step,true); if(!B2)return; ['home','away'].forEach(sd=>{ const o=cal.cpu; o.n++; (B2[sd]||[]).forEach(x=>{ o.cmp+=x.s.cmp||0; o.att+=x.s.att||0; o.py+=x.s.pyd||0; o.car+=x.s.car||0; o.ry+=x.s.ryd||0 }) }) }) } }
  const fails=['liveBox','boxSeason','names','generic','offRoster','bucket','wk1'].filter(k=>C[k]>0);
  const ok=!fails.length&&C.games>=Math.max(4,seeds.length*N*0.6)&&!ex.err; if(!ok)bad++;
  const per=o=>o.n?`${(o.cmp/o.n).toFixed(1)}/${(o.att/o.n).toFixed(1)} for ${(o.py/o.n).toFixed(0)} yds, ${(o.car/o.n).toFixed(1)} car ${(o.ry/o.n).toFixed(0)} yds`:'-';
  console.log(`${ok?'  ok  ':'  FAIL'} ${lab} (engine ${A.ENGINE_V}): ${C.games} games, ${C.men} men's lines; live vs box differ ${C.liveBox}; box vs season ${C.boxSeason}; names not of the club ${C.names} of ${C.nameN}; generic names ${C.generic}; in the box off the roster ${C.offRoster}; "Tight ends and backs" in ${C.bucket} games; week 1 men not shown before it ${C.wk1}; games with two passers on a side: live ${C.qb2}, box ${C.qb2own}`);
  Object.keys(ex).forEach(k=>ex[k].forEach(s=>console.log(`        ${k}: ${s}`)));
  console.log(`        a team-game (box): your live games ${per(cal.live)}; the computer's ${per(cal.cpu)}`) }
console.log(bad?'MISMATCH':'MATCH');
