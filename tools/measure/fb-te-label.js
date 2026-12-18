/* Ian asked for tight ends twice. The engine has one: FB_XI_TE picks the receiver spot's SECOND man (roster slot
   13) and the drawn eleven seats him at clip slot 4 and labels him TE. The open question, never measured, is what
   the OTHER screens call him, because Instinct's brief said there are no tight ends anywhere in both footballs
   while the man exists, starts and catches. So: read his label off the roster grid's own markup, not from code. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','S','render','POS','ENGINE_V','rosterView'], keepNodes:true});
A.newDynasty('Denver',5,'T');
const my=A.SEA.userTeam, R=A.SEA.roster[my];
const te=R[13], wr=R[3], wr1=R[2];
console.log('    engine '+A.ENGINE_V);
console.log('    the tight end is roster slot 13: '+(te?te.n+'  rating '+te.r:'ABSENT'));
console.log('    POS says slot 13 is position: '+(A.POS[13%A.POS.length]||{}).p);
/* the roster grid is view "team" with teamTab "roster" (99_app.js:2839), and three pages outrank view in the
   render chain (gameSel, playerSel, tacticsOpen), so clear them first. Read rosterView's own markup as well, which
   is the screen itself rather than whatever the pane happened to hold. */
let html='';
try{ A.S.gameSel=null; A.S.playerSel=null; A.S.tacticsOpen=null; A.S.view='team'; A.S.teamTab='roster';
  if(A.render)A.render();
  html=(global.__nodes&&global.__nodes['app']&&global.__nodes['app'].innerHTML)||'';
  if(typeof A.rosterView==='function'){ const direct=A.rosterView()||'';
    console.log('    rosterView() returns '+direct.length+' chars directly');
    if(direct.length>html.length)html=direct }
}catch(e){ console.log('    render threw: '+e.message.slice(0,70)) }
console.log('    roster screen markup: '+html.length+' chars');
if(!html.length){ console.log('    NOTHING READ: the screen did not draw, so this measures nothing'); process.exit(1) }
const txt=html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
['TE','Tight end','tight end'].forEach(w=>{
  const n=(txt.match(new RegExp('\\b'+w.replace(' ','\\s'),'g'))||[]).length;
  console.log('    "'+w+'" appears '+n+' times on the roster screen') });
/* the check on the check: does this screen name ANY player? if it names the starters and not him, he is really
   absent; if it names nobody, the probe read the wrong screen and measures nothing. */
const named=R.map((p,i)=>p&&p.n&&txt.indexOf(p.n)>=0?i:-1).filter(i=>i>=0);
console.log('    roster slots whose man is NAMED on this screen: '+(named.length?named.join(',')+'  ('+named.length+' of '+R.length+')':'NONE'));
console.log('    so the probe is '+(named.length?'reading a screen that names men':'READING THE WRONG SCREEN: nothing below is evidence'));
if(te){ const i=txt.indexOf(te.n);
  console.log('    around his name: '+(i>=0?'"'+txt.slice(Math.max(0,i-40),i+50).trim()+'"':'his name is NOT on the roster screen')) }
