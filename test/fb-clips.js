/* Football's clips show what happened (round 80). In a real browser, a few weeks of live games in both football games:
   every pick with a known return is run back to where the next drive starts, and every punt (round 81); every fourth down they went for and made
   has its own clip ("FIRST DOWN!"); on a touchdown of 20+ yards, defenders are chasing at the end (at least three
   within 8 yards of the scorer; before round 80 they stood near the line).
     node test/fb-clips.js          last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIR=process.env.DIST||path.join(__dirname,'..','dist'); let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
(async()=>{ const b=await chromium.launch();
  for(const [f,team] of [['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City']]){
    const p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
    const r=await p.evaluate(([team])=>{ newDynasty(team,5,'T'); S.title=false; S.guide=false;
      for(let w=0;w<8;w++){ doAdvance(); let n=0; while(live&&!live.done&&n++<6000){ live.ask?answerLive(live.ask.dp.opts[n%2?0:1][0]):liveTick() } if(live&&live.done&&typeof finishLive==='function')finishLive() }
      const o={picks:0,picksOk:0,conv:0,convClip:0,td:0,tdChased:0,punts:0,puntsOk:0,puntClips:0,open:0,openOk:0};
      // where the dots are drawn: catch hlDot's calls during one frame
      const real=hlDot; let dots=[]; window.hlDot=function(x,px,py,r,fill){ dots.push([px,py,fill]); return real.apply(this,arguments) };
      const cv=document.createElement('canvas'); cv.width=1000; cv.height=460; const x=cv.getContext('2d');
      SEA.weeks.forEach(W=>W.games.forEach(g=>{ if(!g.drives)return; g.drives.forEach((d,i)=>{ const cs=HL_SPORT.clips({g,drives:g.drives},d,'key'), ca=HL_SPORT.clips({g,drives:g.drives},d,'all');
        const nx=g.drives[i+1]&&!g.drives[i+1].ot&&!(d.q<=2&&g.drives[i+1].q>=3)?g.drives[i+1]:null;   // the last play of a half is followed by a kickoff (27 December 2026: a pick at 0:00 of the second quarter)
          // overtime starts at the 25 whatever came before (a punt as regulation ran out)
        if(i===0&&!d.ot){ o.open++; if(ca[0]&&ca[0].ko&&ca[0].open&&ca[0].end===100-d.start&&!!ca[0].home!==!!d.home&&!ca[0].scores)o.openOk++ }   // the match opens with a kickoff, to where the first drive starts, by the side without the ball
        if(d.kind==='PUNT'&&nx){ o.punts++; const pc=ca.find(c=>c.kind==='punt'&&!c.ko); if(pc){ o.puntClips++; if((pc.blk?pc.be:pc.end)===100-(d.muff&&nx.start==null?100-(g.drives[i+2]&&g.drives[i+2].start!=null&&!(d.q<=2&&g.drives[i+2].q>=3)?g.drives[i+2].start:pc.end):nx.start))o.puntsOk++ /* dropped, and recovered by the side that kicked: its own next drive starts there */ /* a blocked one is fallen on where it is (be), not where it would have come down */ } }
        if(d.converted===true&&/converted on fourth and/.test(d.note||"")){ o.conv++; if(cs.some(c=>c.kind==='conv'))o.convClip++ }
        ca.forEach(c=>{ if(c.kind!=='punt'||!c.dri)return; HL_SPORT.frame(x,1000,460,c,0.5); const at=i=>i==null?'none':POS[i%POS.length].p; o.kicks=(o.kicks||0)+1;   /* 26 December 2026: an edge rusher fielded every kick */
          if(/^(WR|WR2|RB|CB|S)$/.test(at(c.dri[0]))&&c.dri[0]>=POS.length&&new Set(c.defN).size===11&&new Set(c.offN).size===11&&!c.ori.slice(1).concat(c.dri).some(i=>i===0||i===2))o.kicksOk=(o.kicksOk||0)+1; else o.kbad=(o.kbad||'')+' '+at(c.dri[0])+c.dri[0] });
        cs.forEach(c=>{
          if(c.kind==='int'&&c.ret!=null&&nx){ o.picks++; if(c.catchY-c.ret===(d.rtd?0:d.dbl&&nx.start==null?(g.drives[i+2]&&g.drives[i+2].start!=null&&!(d.q<=2&&g.drives[i+2].q>=3)?g.drives[i+2].start:c.catchY-c.ret):100-g.drives[i+1].start))o.picksOk++ /* taken all the way: the touchdown is a drive of its own, with no start */ }
          if(c.kind==='td'&&c.len>=20){ o.td++; dots=[]; HL_SPORT.frame(x,1000,460,c,c.reveal||0.86);   /* round 114: the play ends at reveal; a celebration follows */
            const def=dots.slice(0,11), sc=dots[11+(c.pass?c.rcv:(c.qbRun?0:1))], yd=1000*0.8/120;   // a yard in pixels, about
            if(sc&&def.filter(q=>Math.hypot(q[0]-sc[0],q[1]-sc[1])<8*yd).length>=3)o.tdChased++ } }) }) }));
      window.hlDot=real; return o },[team]);
    ok(r.picks===r.picksOk,`${f}: picks run back to where the next drive starts (${r.picksOk} of ${r.picks})`);
    ok(r.kicks>=40&&r.kicksOk===r.kicks,`${f}: kicks are fielded by a reserve receiver, back or defensive back, and neither the quarterback nor the first receiver runs under one (${r.kicksOk||0} of ${r.kicks}${r.kbad?', e.g.'+r.kbad.slice(0,40):''})`);
    ok(r.conv===r.convClip,`${f}: fourth downs made have a clip (${r.convClip} of ${r.conv})`);
    ok(r.punts>0&&r.puntClips===r.punts&&r.puntsOk===r.punts,`${f}: every punt plays (every chance) and ends where the next drive starts (${r.puntClips} played, ${r.puntsOk} of ${r.punts} at the spot)`);
    ok(r.open>0&&r.openOk===r.open,`${f}: every match opens with a kickoff that ends where the first drive starts (${r.openOk} of ${r.open})`);
    ok(r.td===0||r.tdChased/r.td>=0.8,`${f}: long touchdowns chased (${r.tdChased} of ${r.td})`);
    if(errs.length){ bad++; console.log('  page errors: '+errs.slice(0,2).join(' | ')) } await p.close() }
  await b.close(); console.log(bad?`MISMATCH ${bad}`:'MATCH football\'s clips show what happened'); process.exit(bad?1:0) })();
