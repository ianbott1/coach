/* The number and the score a game shows on the hub, on its page that day, and in the archive next year (25 December 2026, Grokbot: pro football 43% on the hub and 67% on the chart; soccer 3-0 on the hub and 1-0 in the
   archive). One club, one season, every other game watched and the rest simmed.   DIST=dist node tools/measure/hub-archive.js <page> <team> [seed] [ahead] */
const path=require('path'),{load}=require('../../test/harness.js'); const [,,pg,tm,sd,ahead]=process.argv, D=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const A=load({file:path.join(D,pg+'.html'),expose:['newDynasty','SEA','S','doAdvance','heroGame','live','liveTick','answerLive','skipLive','myTeamView','gpWinChart','archiveSeason','flash','simAhead','canSkip','reveal'],settable:['live','reveal','simOnce']});
const pct=h=>{ const m=String(h||'').match(/class="opct">([\s\S]*?)<\/span>/); if(!m)return null; const t=m[1].replace(/<[^>]+>/g,''), w=t.match(/W\s*(\d+)%/), p=t.match(/(\d+)%/); return w?+w[1]:p?+p[1]:null };
const st=h=>{ const t=String(h||'').replace(/<[^>]+>/g,''), m=t.match(/start (?:W )?(\d+)%/); return m?[+m[1],/about/.test(t)]:null };
A.newDynasty(tm,+(sd||7),'T'); const R=[]; let k=0;
for(let i=0;i<400&&A.SEA.phase!=='done';i++){ A.reveal=null; const step=A.SEA.step, card=pct(A.myTeamView()); if(i%2)A.S.watchMode='never'; else A.S.watchMode='all'; A.live=null; const watched=!(i%2);
  try{ A.doAdvance(); let n=0; while(A.live&&!A.live.done&&n++<2500)A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ console.log('ERR',e.message); break }
  let g=null; try{ g=A.heroGame() }catch(e){} if(!g||g.hp===undefined)continue; R.push({g,step,card,watched,hub:g.hp+'-'+g.ap,h:g.home,a:g.away,cup:g.cup||'',day:st(A.gpWinChart(g,step))}) }
A.archiveSeason(); const y=A.SEA.year, G=A.S.arch[y].games; let score=0, gap=[0,0,0,0], big=[0,0,0,0]; const T=[0,0]; A.S.planPre={};
R.forEach(r=>{ const m=G.filter(q=>q.home===r.h&&q.away===r.a&&(q.cup||'')===r.cup&&q.hp+'-'+q.ap===r.hub); if(!m.length){ score++; console.log('SCORE',r.h,r.a,r.cup,'hub',r.hub,'archive',G.filter(q=>q.home===r.h&&q.away===r.a).map(q=>q.hp+'-'+q.ap).join(' ')) }
  const later=m.length?st(A.gpWinChart(m[0],r.step)):null; if(r.card==null)return; const w=r.watched?0:1; T[w]++; [[r.day,w],[later,2+w]].forEach(([v,j])=>{ if(!v||Math.abs(v[0]-r.card)>1){ gap[j]++; big[j]=Math.max(big[j],v?Math.abs(v[0]-r.card):99) } }) });
console.log(`${pg} ${tm}: ${R.length} games, ${score} scores differ in the archive. Card v chart more than a point apart: that day, watched ${gap[0]} of ${T[0]} (worst ${big[0]}), simmed ${gap[1]} of ${T[1]} (worst ${big[1]}); next year, watched ${gap[2]} (worst ${big[2]}), simmed ${gap[3]} (worst ${big[3]})`);
