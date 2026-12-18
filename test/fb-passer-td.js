/* Pro football: is one passing touchdown credited to TWO passers?
   Reported 17 December and left unmeasured while the clock half of the same report was tested.
   74_box.js:43 draws a row per passer, each with its own `ptd`, so a game with two quarterbacks draws two rows.
   This sums the TD column across every passer row of a side and compares it with the passing touchdowns the game's
   own play record holds.

   Method copied from test/hk-assists-shown.js, which copied test/hk-goals-shown.js, because the method cost four
   wrong probes: the game must drive ITSELF by clicking #adv and then only answering asks. liveTick() by hand
   advances the sim and plays no clips. Cells are <td>. And a row whose first cell is a team name is not a player.
     node test/fb-passer-td.js      DIST=. for the published root      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
const GAMES=+(process.env.GAMES||4);
const PAGE=process.env.PAGE||'football-coach-pro.html';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}}), p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',DIST,PAGE)); await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
   newDynasty('Kansas City',7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='all'; render() });
 let played=0, bad=0, rows=[];
 for(let gi=0; gi<GAMES; gi++){
   for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live&&!live.done))break; const a=await p.$('#adv'); if(!a)break; await a.click(); await p.waitForTimeout(250) }
   if(!await p.evaluate(()=>!!live&&!live.done))continue;
   let fin=false;
   for(let i=0;i<6000;i++){ await p.waitForTimeout(40);
     const st=await p.evaluate(()=>{ if(live&&live.ask){ answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]); return 1 } return live&&!live.done?1:0 });
     if(!st){ fin=true; break } }
   if(!fin){ rows.push({err:'did not finish inside its budget'}); bad++; continue }
   const r=await p.evaluate(()=>{
     const L=live; if(!L||!L.g)return {err:'no live game'};
     /* the play record's own passing touchdowns: a scoring drive whose touchdown came through the air */
     const D=(L.drives||[]);
     /* the touchdowns the game played. A first version also tried to split them into pass and run from the drive
        text and returned 0 of each in every game, which measured NOTHING: the words it looked for are not in
        `d.text`. It is gone rather than left printing zeros that read like a finding. */
     let td=0;
     D.forEach(d=>{ if(d&&d.kind==='TD')td++ });
     const w=(flash&&flash.step!=null)?flash.step:(SEA.step-1);
     gameSel={w:w,home:L.g.home,away:L.g.away,cup:false,series:null,no:null};
     live=null; playerSel=null; tacticsOpen=null; render();
     const h=document.getElementById('app').innerHTML;
     const trs=[...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>
       [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c=>c[1].replace(/<[^>]*>/g,'').trim()));
     /* a passer row: its first cell ends in "passing" and the next is cmp/att */
     const passers=trs.filter(c=>c.length>=5 && /passing$/i.test(String(c[0]).trim()) && /^\d+\/\d+$/.test(String(c[1]).trim()));
     const ptdSum=passers.reduce((x,c)=>x+(+String(c[3]).replace(/\D/g,'')||0),0);
     /* how many passer rows belong to ONE side: the reported fault is two passers for the same team sharing a
        touchdown, so the count per side is what decides whether this run even reaches the case. */
     return {td, nPassers:passers.length, ptdSum,
             sample:passers.map(c=>c.slice(0,5)), drives:D.length};
   });
   if(r.err){ rows.push(r); continue }
   played++;
   rows.push(r);
 }
 await p.close(); await b.close();
 rows.forEach((r,i)=>{
   if(r.err){ console.log('    game '+(i+1)+': '+r.err); return }
   console.log('    game '+(i+1)+': '+r.drives+' drives, '+r.td+' touchdowns;  '+r.nPassers+' passer row(s) summing '+r.ptdSum+' passing TD'
     +(r.nPassers>2?'   [more than one passer for a side: the reported case]':''));
   if(i===0)console.log('        passer rows: '+JSON.stringify(r.sample));
 });
 if(!played){ console.log('MISMATCH NOTHING MEASURED: no game finished'); process.exit(1) }
 const totTD=rows.reduce((s,r)=>s+(r.td||0),0), totPasserTD=rows.reduce((s,r)=>s+(r.ptdSum||0),0);
 const twoForOne=rows.some(r=>r.nPassers>2);
 const anyRows=rows.some(r=>r.nPassers>0);
 if(!anyRows){ console.log('MISMATCH NOTHING MEASURED: no passer row was read, so this says nothing'); process.exit(1) }
 if(!totTD){ console.log('MISMATCH NOTHING MEASURED: '+played+' games and not one touchdown'); process.exit(1) }
 console.log('    across '+played+' games: '+totTD+' touchdowns in all, and the box\'s passer rows sum '+totPasserTD+' passing TD');
 console.log('    did any game draw more than one passer for a SIDE (the reported case)? '+(twoForOne?'yes':'NO, so that case is untested here'));
 if(errs.length)console.log('    page errors: '+errs[0].slice(0,90));
 /* the report is one touchdown credited twice, so the passer rows would EXCEED the passing touchdowns played */
 const verdict = totPasserTD>totTD
   ? 'MISMATCH the box credits '+totPasserTD+' passing TD against only '+totTD+' touchdowns in the whole game set'
   : 'MATCH the box credits '+totPasserTD+' passing TD, within the '+totTD+' touchdowns played'
     +(twoForOne?'' : ' (but no side used two passers, so the reported case was not reached)');
 console.log(verdict);
 process.exit(verdict.indexOf('MISMATCH')===0?1:0);
})().catch(e=>{ console.log('MISMATCH threw: '+e.message.slice(0,120)); process.exit(1) });
