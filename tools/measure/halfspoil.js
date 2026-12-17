/* Does the half-reveal card ever show the FINAL score as the break score?
   Round 166 made the card's score a real one and round 167 named its break; this measures the remaining hole the
   two left. Before this was closed the card fell back to the old hashed pair (g.hh/g.ah) whenever the ledger's
   walk found no verified break, and 1 card in 97 printed the final as the half-time score, which gives the result
   away and is the one thing the suspense rule forbids outright. A game with no verified break goes straight to its
   result card now, so a half card equal to the final is a failure.
     DIST=dist/site node tools/measure/halfspoil.js        last line: MATCH or MISMATCH */
const {chromium,devices}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist/site';
const G=[['mlb','baseball-coach-pro','Seattle','AFTER FIVE'],['nba','basketball-coach-pro','Boston','HALFTIME'],
         ['nhl','hockey-coach-pro','Boston','SECOND INTERMISSION'],['epl','soccer-coach','Arsenal','HALF TIME'],
         ['ncaab','basketball-coach','Duke','HALFTIME'],['nfl','football-coach-pro','Denver','HALFTIME'],
         ['cfb','football-coach','Alabama','HALFTIME']];
(async()=>{ const b=await chromium.launch(); let bad=0, tot=0, halfs=0, spoil=0;
 for(const [lg,f,club,want] of G){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(__dirname,'..','..',DIST,f+'.html')); await p.waitForTimeout(350);
  /* watchMode "never" is what makes the result card come up at once; without it the game goes LIVE and draws no
     card at all, which is how an earlier run of this probe reported all seven broken on a build that was fine. */
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
    newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchMode='never'; render() },club);
  let cards=0, hf=0, wrong=0, gave=0, fin=0;
  for(let i=0;i<40&&cards<14;i++){
    const r=await p.evaluate(()=>{ doAdvance();
      const el=document.querySelector('.hero'); if(!el)return null;
      const g=typeof heroGame==='function'?heroGame():null;
      const lab=el.querySelector('.hlabel'), sc=el.querySelector('.hscore'), my=SEA.userTeam;
      return { isHalf:el.classList.contains('half'),
        label:lab?lab.textContent.replace(/·[\s\S]*$/,'').trim():'',
        shown:sc?sc.textContent.replace(/[^0-9]+/g,' ').trim():'',
        final:g?((g.home===my?g.hp:g.ap)+' '+(g.home===my?g.ap:g.hp)):'' } });
    if(!r)continue; cards++; tot++;
    if(!r.isHalf){ fin++; continue }
    hf++; halfs++;
    if(r.label!==want)wrong++;
    if(r.shown===r.final){ gave++; spoil++ } }
  if(!cards){ console.log(`    ${lg.padEnd(6)} NOTHING MEASURED, no card came up`); bad++; await ctx.close(); continue }
  if(wrong||gave||errs.length)bad++;
  console.log(`    ${(wrong||gave||errs.length)?'WRONG ':'ok    '} ${lg.padEnd(6)} ${cards} cards (${hf} half, ${fin} straight to the result), ${wrong} mislabelled, ${gave} gave the final away${errs.length?'  ERROR '+errs[0].slice(0,60):''}`);
  await ctx.close(); }
 await b.close();
 console.log(bad?`MISMATCH ${bad} of 7 sports`
                :`MATCH ${tot} cards, ${halfs} half cards, all named right, ${spoil} gave a final away`);
 process.exit(bad?1:0) })();
