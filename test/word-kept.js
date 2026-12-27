/* Your word, settled by what you did (27 December 2026). Two faults that reached the live games on 26 December:
     KEPT   every man whose deal is up is promised talks, every other one is then re-signed, and the summer is committed through the game's own call. The
            decisions are filed by roster slot and the promise was settled after the summer had sorted the club again, so a man you had just signed was told
            that no new deal came, and your word counted as broken from then on. Each man's record must say what was done about him.
     GONE   a question is open, its man has been traded away, and the next game starts. For the captain's question that threw, and the season could not go on.
            Each kind of question, and each answer it offers, is settled without a word and with nothing else moved.
     LEFT   you take another job, by choice or after a sacking, with your word given to men whose deals are up, some signed in the plan you walk away from: every
            promise there closes as "left", in the year you went, and counts as neither kept nor broken. In a shared seat each coach's are settled by what he did,
            the one who hands over first as well as the last: one stays, one goes, both ways round.
   Counted, and an empty group fails.
     DIST=. node test/word-kept.js [page ...]       last line MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const T={'football-coach-pro':'Kansas City','basketball-coach-pro':'Boston','hockey-coach-pro':'Boston','soccer-coach':'Arsenal','baseball-coach-pro':'Seattle','football-coach':'Alabama','basketball-coach':'Duke'}, PRO=/pro$|soccer/;
const want=process.argv.slice(2).filter(x=>T[x]), L=want.length?want:Object.keys(T);
(async()=>{ const b=await chromium.launch(); let bad=0;
  const one=async f=>{ const p=await b.newPage(); await p.goto('file://'+path.join(D,f+'.html')+'?3d=0'); await p.waitForTimeout(200);
    const o=await p.evaluate(([tm,pro])=>{ const out={gone:0,threw:[],moved:[],kept:[0,0],wrong:[],note:''};
      newDynasty(tm,5,'T'); S.guide=false; for(let i=0;i<3;i++)SEA.advance();
      for(const k of ['trade','bench','minutes','rift','contract','mentor','role','captain','decider','press']){ let opts=[]; try{ opts=talkOpts({k,n:'Nobody Here',n2:null}).map(x=>x[0]) }catch(e){} opts=[...new Set(opts.concat(TALK_DEF[k]))];
        for(const a of opts){ const T={id:'x',k,y:SEA.year,st:SEA.step,n:'Nobody Here',n2:null}, was=JSON.stringify([SEA.ppl.prom,SEA.ppl.cap,SEA.roster[tm].map(x=>x&&x.r)]); try{ applyTalk(SEA,T,a); out.gone++; if(JSON.stringify([SEA.ppl.prom,SEA.ppl.cap,SEA.roster[tm].map(x=>x&&x.r)])!==was)out.moved.push(k+':'+a) }catch(e){ out.threw.push(k+':'+a) } } }
      if(!pro)return out;
      let n=0; while(SEA.phase!=='done'&&n++<600)SEA.advance(); openOffseason(); const P=S.off&&S.off.picks, R=U.roster[tm]; if(!P||!P.asks){ out.note='no summer'; return out }
      const up=Object.keys(P.asks).map(Number).filter(i=>R[i]&&R.filter(q=>q&&q.n===R[i].n).length===1), did={}; P.resign=P.resign||{};
      up.forEach((i,j)=>{ prMake(SEA,tm,i,R[i],'contract'); P.resign[i]=j%2===0; if(P.tag===i)P.tag=null; did[R[i].n]=P.resign[i] });
      if(LEAGUE.ui.offseasonBlock()!==null){ out.note='blocked: '+String(LEAGUE.ui.offseasonBlock()).slice(0,80); return out }
      if(S.off.act.userOpen&&S.off.move===null){ out.note='sacked'; return out }
      const y=SEA.year; commitOffseason(); if(typeof signingOn==='function'&&signingOn())signingClose(); if(SEA.year===y)out.note='the summer was not committed';
      Object.values(S.saga.prom).forEach(r=>{ if(did[r.who]===undefined)return; const w=did[r.who]?'kept':'broke'; out.kept[did[r.who]?0:1]++; if(r.status!==w)out.wrong.push(`${r.who} was ${did[r.who]?'signed':'let go'}, the record says ${r.status}`) }); return out },[T[f],PRO.test(f)]);
    const mv=PRO.test(f)?await p.evaluate(tm=>{ const out=[], say=(k,s)=>out.push(k+': '+s); let n=0;
      const give=(team,R)=>{ const P=S.off.picks, y=SEA.year, up=Object.keys(P.asks||{}).map(Number).filter(i=>R[i]&&R.filter(q=>q&&q.n===R[i].n).length===1), did={}; P.resign=P.resign||{}; up.forEach((i,j)=>{ prMake(SEA,team,i,R[i],'contract'); P.resign[i]=j%2===0; if(P.tag===i)P.tag=null; did[R[i].n]=P.resign[i] }); return did };
      const see=(k,G,team,did,gone,y)=>{ const L=Object.values(G.prom||{}).filter(r=>r.team===team&&did[r.who]!==undefined); if(!L.length)say(k,'no promises'); L.forEach(r=>{ n++; const w=gone?'left':did[r.who]?'kept':'broke'; if(r.status!==w)say(k,`${r.who} should read ${w}, reads ${r.status}`); if(r.endY!==y)say(k,'closed in '+r.endY) }) };
      const other=(...x)=>NAMES.find(t=>!x.includes(t)), end=()=>{ let i=0; while(SEA.phase!=='done'&&i++<600)SEA.advance() };
      for(const sacked of [false,true]){ newDynasty(tm,5,'T'); S.guide=false; end(); openOffseason(); const y=SEA.year, did=give(tm,U.roster[tm]), k=sacked?'after a sacking':'by choice', G=S.saga; S.off.act.userOpen=sacked; S.off.move=((S.off.jobs||[]).find(j=>j.team&&j.team!==tm)||{}).team||other(tm); const to=S.off.move; commitOffseason(); if(S.myTeam!==to)say(k,'he did not move'); see(k,S.saga,tm,did,true,y); const w=repOf(tm); if(w.kept||w.broke)say(k,'it counted: '+JSON.stringify(w)) }
      for(const goer of [0,1]){ const t2=other(tm), T=[tm,t2], k='shared seat, coach '+(goer+1)+' goes'; newDynasty(tm,5,'One',[{team:tm,name:'One'},{team:t2,name:'Two'}]); S.guide=false; if(!isHotSeat()){ say(k,'no shared seat'); continue } end(); if((S.turn||0)!==0)loadCoach(0); openOffseason(); const y=SEA.year, D=[]; for(const c of [0,1]){ if((S.turn||0)!==c||!S.off){ say(k,'coach '+(c+1)+' has no summer'); break } handoff=false; if(S.myTeam!==T[c])say(k,'the wrong club'); D[c]=give(T[c],U.roster[T[c]]); S.off.act.userOpen=false; S.off.move=c===goer?other(tm,t2):null; commitOffseason() }
        const G=c=>((S.turn||0)===c?S.saga:S.coaches[c].saga)||{}; [0,1].forEach(c=>D[c]&&see(k+', coach '+(c+1),G(c),T[c],D[c],c===goer,y)) }
      return {out,n} },T[f]).catch(e=>({out:['it threw: '+e.message.slice(0,200)],n:0})):null;
    const w=[]; if(mv&&mv.out.length)w.push(`${mv.out.length} about a coach who goes (${mv.out.slice(0,3).join('; ')})`); if(mv&&mv.n<8)w.push('only '+mv.n+' promises left behind or handed over'); if(o.threw.length)w.push('threw on '+o.threw.join(' ')); if(o.moved.length)w.push('moved something: '+o.moved.join(' ')); if(o.gone+o.threw.length<15)w.push('few questions'); if(o.note)w.push(o.note);
    if(PRO.test(f)&&(!o.kept[0]||!o.kept[1]))w.push('no promises settled'); if(o.wrong.length)w.push(`${o.wrong.length} records wrong (${o.wrong[0]})`); if(w.length)bad++;
    console.log(`  ${w.length?'FAIL':'ok  '} ${f}: ${o.gone} answers about a man who has gone; ${o.kept[0]} signed and ${o.kept[1]} let go after a promise${mv?`; ${mv.n} settled as coaches went or stayed`:''}${w.length?' <- '+w.join('; '):''}`); await p.close() };
  for(let i=0;i<L.length;i+=2)await Promise.all(L.slice(i,i+2).map(one)); await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH your word is settled by what you did'); process.exit(bad?1:0) })();
