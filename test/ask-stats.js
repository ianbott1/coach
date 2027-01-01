/* At a call asked inside a stretch the live stats add up to the score on its card (core 99 liveAskPart, 31 December 2026): basketball's points man by man and side by side, baseball's line score; and no man's points go down when the stretch is over.
     DIST=<folder> node test/ask-stats.js       last line: MATCH or MISMATCH */
const fs=require('fs'), path=require('path'), {evalPage}=require('../tools/_evalpage.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')); let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) };
for(const p of ['basketball-coach-pro.html','basketball-coach.html','baseball-coach-pro.html']){ const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}}; const ev=evalPage(path.join(DIST,p)); ev(fs.readFileSync(path.join(__dirname,'..','tools','moments_find.js'),'utf8'));
  const R=JSON.parse(ev(`(function(){ const O={calls:0,inside:0,off:0,down:0,ex:[],err:[]}, rnd=mulberry32(5), int=n=>Math.floor(rnd()*n), t0=Date.now();
    for(let t=0;t<6&&Date.now()-t0<30000;t++){ const h0=int(NAMES.length); MOM={scr:"live",m:null,calls:[]}; newDynasty(NAMES[h0],2026,"You");
      for(let k=0;k<12;k++){ const o=int(NAMES.length); if(o===h0)continue; const g={home:NAMES[h0],away:NAMES[o],w:0}, m={g:g,seed:1+int(2e9),at:1,id:{k:"d",n:0},alone:[0,0],nc:8,me:g.home,opp:g.away,mine:0,theirs:0,side:0,odds:40}; momPlayBare(m); MOM.counts=false; let n=0, was=null;
        while(live&&!live.done&&n++<3000){ if(live.ask){ const a=live.ask, me=a.team===g.home, H=me?a.mine:a.theirs, A=me?a.theirs:a.mine; live.ask.at=0; O.calls++;
            const D=live.eng.partial&&live.eng.partial(), S0=D&&D.pl&&D.pl.length&&D.sh!=null; if(S0){ O.inside++; try{ let x;
              if(SPORT.id==="basketball"){ const T=HL_SPORT.liveStats(live); x=[T.__team[g.home][0][1],T.__team[g.away][0][1]]; was={}; Object.values(T.__rows).forEach(r=>was[r.tm+r.sl]=r.pts); const L=HL_SPORT.liveLines(live), pt=z=>2*z.fgm2+3*z.tpm+z.ftm; if(pt(L.home)!==H||pt(L.away)!==A){ O.off++; O.ex.push("lines "+pt(L.home)+"-"+pt(L.away)+" for "+H+"-"+A) } }
              else x=liveShownNow().reduce((s,d)=>[s[0]+(d.h||0),s[1]+(d.a||0)],[0,0]);
              if(x[0]!==H||x[1]!==A){ O.off++; O.ex.push(a.dp.h+" "+x+" for "+H+","+A) } }catch(e){ O.err.push(String(e)) } }
            answerLive(impactDefault(a.dp)); continue }
          live.paused=true; const l0=live.drives.length; liveTick(); if(was&&live&&!live.done&&!live.ask&&live.drives.length>l0){ live.hold=null; live.pb=null; const T=HL_SPORT.liveStats(live); Object.values(T.__rows).forEach(r=>{ if(was[r.tm+r.sl]>r.pts)O.down++ }); was=null } } live=null } }
    return JSON.stringify(O) })()`)); console.log(`-- ${p}: ${R.calls} calls, ${R.inside} inside a stretch ${R.ex.slice(0,3).join(' | ')} ${R.err.slice(0,2)}`); ok(R.inside>=30,'enough of them'); ok(!R.err.length,'no errors'); ok(R.off===0,`${R.off} where the stats and the score differ`); ok(R.down===0,`${R.down} men whose points went down`) }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
