/* the game's own cameras: the huddle, the two result cards, and whatever play shows of them */
const {chromium}=require(require('path').join(__dirname,'..','..','node_modules','playwright')), path=require('path'), fs=require('fs');
const [,,pg,team,out,secs='30']=process.argv, D=path.resolve(process.env.DIST||'dist');
(async()=>{ const b=await chromium.launch({args:['--use-angle=metal']}), p=await b.newPage({viewport:{width:1000,height:900}}), E=[]; p.on('pageerror',e=>E.push(e.message)); await p.addInitScript(()=>{ try{ localStorage.getItem('coach_view')||localStorage.setItem('coach_view','3d') }catch(e){} }); await p.goto('file://'+path.join(D,pg+'.html')); await p.waitForTimeout(400);
  const r=await p.evaluate(async ([t,secs])=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)), sh=[], n={}, cnt={}, grab=(k,cv)=>{ sh.push([k+(n[k]=(n[k]||0)+1),cv.toDataURL('image/jpeg',.9).split(',')[1]]) };
    newDynasty(t,11,'T'); S.watchMode='always'; S.watchSpeed='normal'; S.highlights='key'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); render(); await W(1200); if(M3.op)m3OpSkip();
    const t0=Date.now(); let last={}, seen=0, all=0;
    while(Date.now()-t0<secs*1000&&live&&!live.done){ await W(50); if(live.ask){ await W(350); if(!n.ask&&M3.ask){ const O=M3.ask; cancelAnimationFrame(M3A.raf); O.t0=Date.now()-2500; for(let i=0;i<12;i++){ await W(30); m3AskDraw() } grab('ask',O.Z.cv);
            for(const e of ['win','loss']){ O.end=e; M3.camK='x'; for(let i=0;i<30;i++){ await W(30); m3AskDraw() } grab(e,O.Z.cv) } O.end=null }
          if(+secs<9)break; if(!live||!live.ask)continue; answerLive(live.ask.dp.opts[0][0]); continue }
      all++; if(M3K.L.length)seen++; const h=M3.show.hint||{}, s=(M3.world&&M3.world.teams||[]).indexOf(S.myTeam), k=h.cut==='boss'&&(h.side||0)===s?'boss':M3.party&&M3K.L.length?'party':M3K.L.length?'play':null; if(k){ cnt[k]=(cnt[k]||0)+1; if((n[k]||0)<2&&Date.now()-(last[k]||0)>2500&&cnt[k]%12===6){ last[k]=Date.now(); grab(k,HL.cv) } } }
    return {sh,err:M3.err,seen,all,cnt,ask:!!n.ask} },[team,+secs]);
  r.sh.forEach(([m,c])=>fs.writeFileSync(out+'_'+m+'.jpg',Buffer.from(c,'base64'))); console.log(pg,'err',r.err,'in view',r.seen,'of',r.all,JSON.stringify(r.cnt),r.sh.map(q=>q[0]).join(' '),E.slice(0,2)); await b.close() })();
