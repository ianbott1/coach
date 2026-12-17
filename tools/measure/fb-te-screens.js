/* Instinct said there are no tight ends ANYWHERE in both footballs. The roster grid is fixed; this asks the same
   question of the other screens that name a man's position, by reading each one's own markup. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','S','render','POS','rosterView','ENGINE_V','statLine'], keepNodes:true});
A.newDynasty('Denver',5,'T');
const my=A.SEA.userTeam, R=A.SEA.roster[my], te=R[13];
const clear=()=>{ A.S.gameSel=null; A.S.playerSel=null; A.S.tacticsOpen=null };
function read(label,setup){
  let html='';
  try{ clear(); setup(); if(A.render)A.render();
    html=(global.__nodes&&global.__nodes['app']&&global.__nodes['app'].innerHTML)||'' }catch(e){ return console.log('    '+label.padEnd(16)+' threw: '+e.message.slice(0,50)) }
  const txt=html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
  const te_n=(txt.match(/\bTE\b/g)||[]).length;
  const named=te&&txt.indexOf(te.n)>=0;
  console.log('    '+label.padEnd(16)+' '+String(html.length).padStart(7)+' chars   "TE" x'+te_n
    +'   the tight end '+(named?'IS named':'is not named')
    +(html.length<500?'   <- too small to be the screen':''));
}
console.log('    engine '+A.ENGINE_V+', the tight end is '+(te?te.n:'absent'));
read('roster grid',()=>{ A.S.view='team'; A.S.teamTab='roster' });
read('team, depth',()=>{ A.S.view='team'; A.S.teamTab='depth' });
read('team, stats',()=>{ A.S.view='team'; A.S.teamTab='stats' });
if(te){ read('his player page',()=>{ A.S.playerSel={t:my,n:te.n} }) }
console.log('    statLine for his position prints: '+(typeof A.statLine==='function'
  ? JSON.stringify(A.statLine((A.POS[3]||{}).p,{g:16,rec:40,cyd:500,ctd:4})).slice(0,70) : 'n/a'));
