/* Round 174 (Grokbot: "GAME PAGE opened Miami v Kansas"): every played game of a season, by the key its own button carries,
   opens that very game: this season's weeks, its postseason, and then your own games of it out of the archive, by the keys
   the past-season screen really writes.
     DIST=dir node tools/measure/key-opens-its-game.js [page prefix]     games asked, and those that open another */
const path=require('path'), {load}=require('../../test/harness.js'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const ROWS=[['football-coach','Alabama'],['football-coach-pro','Denver'],['basketball-coach','Duke'],['basketball-coach-pro','Orlando'],['hockey-coach-pro','Vegas'],['soccer-coach','Arsenal'],['baseball-coach-pro','Seattle']];
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"'); let bad=0;
for(const [f,t] of ROWS){ if(process.argv[2]&&f!==process.argv[2])continue;
  const A=load({file:path.join(DIST,f+'.html'),settable:['gameSel','flash','live','view','archSel'],expose:['S','SEA','newDynasty','doAdvance','live','flash','gameSel','gamePageGame','gpButton','postGames','openOffseason','commitOffseason','archSeasonView','archSel']});
  A.newDynasty(t,5,'T'); A.S.watchMode='never'; for(let k=0;k<600&&A.SEA.phase!=='done';k++)A.SEA.advance();
  const open=(key,y)=>{ const [w,h,a,c,ser,no]=key.split('|'); A.gameSel={w:+w,home:h,away:a,cup:c==='1',series:ser==null?null:ser,no:no==null?null:+no}; if(y!=null)A.gameSel.y=y; let R=null; try{ R=A.gamePageGame() }catch(e){} A.gameSel=null; return R&&R.g };
  const keyOf=(g,s)=>{ const m=/data-gamepage="([^"]+)"/.exec(A.gpButton(g,s)); return m&&dec(m[1]) };
  const n={week:[0,0],post:[0,0],arch:[0,0]}, ex=[]; const ask=(k,ok,g)=>{ n[k][0]++; if(!ok){ n[k][1]++; if(ex.length<3)ex.push(k+' '+g.away+' at '+g.home+' '+(g.title||'')) } };
  A.SEA.weeks.forEach((w,i)=>(w.games||[]).forEach(g=>{ if(g.hp!==undefined)ask('week',open(keyOf(g,i))===g,g) }));
  const far=A.SEA.weeks.length+1; A.postGames().forEach(g=>ask('post',open(keyOf(g,far))===g,g));
  const y=A.SEA.year; A.openOffseason(); const O=A.S.off; if(O&&O.act&&O.act.userOpen&&O.move===null)O.move=(O.jobs[0]&&O.jobs[0].team)||A.S.myTeam; A.commitOffseason();
  const Z=A.S.arch&&A.S.arch[y]; if(Z){ A.archSel=y; const h=A.archSeasonView(), keys=[...h.matchAll(/data-gamepage="([^"]+)"/g)].map(m=>dec(m[1])), rows=Z.games.slice().sort((a,b)=>(a._w===null?1e9:a._w)-(b._w===null?1e9:b._w)); if(keys.length!==rows.length)console.log('  rows',rows.length,'keys',keys.length); keys.forEach((k,i)=>ask('arch',open(k,y)===rows[i],rows[i])) }
  const w=n.week[1]+n.post[1]+n.arch[1]; bad+=w; console.log(f.padEnd(22),`this season ${n.week[1]} wrong of ${n.week[0]}, postseason ${n.post[1]} of ${n.post[0]}, archive ${n.arch[1]} of ${n.arch[0]}`,ex.join(' ; ')) }
console.log(bad?'MISMATCH '+bad:'MATCH every button opens its own game')
