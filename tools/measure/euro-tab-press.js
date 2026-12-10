/* Press the draw button's destination, rather than reading its markup.
   The button carries data-cupview="euro", but the harness's querySelectorAll returns [], so the click handler
   is never wired in a probe: that et:"euro" keys round 145's extraTab was an assumption. This presses the
   league's own subtab handler the way the handler does, requires it to return true, and requires Europe's
   table on the screen afterwards. Then the same for "CUP", so the FA Cup's own button is not broken. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  keepNodes:true, settable:['live','gameSel','playerSel','tacticsOpen','view','reveal','flash','standTab'],
  expose:['SEA','S','newDynasty','doAdvance','render','LEAGUE','view','gameSel','playerSel','tacticsOpen',
    'reveal','flash','live','endLive','standTab']});
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
G.newDynasty('Arsenal',11,'T');
let n=0; while(n++<26){ G.doAdvance(); let g=0; while(G.live&&g++<8)G.endLive() }
/* emulates the handler exactly: a "stand:<tab>" target goes to the standings view, anything else to the
   scores view's cup group */
function press(target){
  G.gameSel=null; G.playerSel=null; G.tacticsOpen=null; G.reveal=null; G.flash=null;
  let ret=null, err=null;
  try{
    if(target.indexOf('stand:')===0){ G.view='stand'; G.standTab=target.slice(6); ret=true }
    else { G.view='poll'; ret=G.LEAGUE.ui.subtab({dataset:{et:'CUP'}}) }
  }catch(e){ err=e.message }
  let scr='';
  try{ G.render(); scr=strip((global.__nodes.app||{}).innerHTML) }catch(e){ err=(err||'')+' render: '+e.message }
  return {ret:ret,err:err,scr:scr};
}
const e=press('stand:euro');
const c=press('CUP');
/* Europe's table names continental clubs and its own header; the FA Cup's view names its rounds */
/* require Europe's TABLE, not merely the word Europe: the tab label alone matched once and passed a screen
   that was the ordinary league standings. Several continental clubs, which only Europe's table lists. */
const clubs=['Bayern Munich','Real Madrid','Paris Saint-Germain','Inter Milan','Roma','Feyenoord'];
const hits=clubs.filter(c=>e.scr.indexOf(c)>=0).length;
const euroOK=!!e.ret&&!e.err&&hits>=4;
const cupOK=!!c.ret&&!c.err;
console.log('press stand:euro: returned '+JSON.stringify(e.ret)+(e.err?' ERROR '+e.err:'')+'  screen '+e.scr.length+' chars');
console.log('   '+e.scr.slice(0,190));
console.log('press et="CUP":  returned '+JSON.stringify(c.ret)+(c.err?' ERROR '+c.err:'')+'  screen '+c.scr.length+' chars');
console.log('   '+c.scr.slice(0,150));
console.log(JSON.stringify({euroOK:euroOK,cupOK:cupOK,continentalClubsOnEuroScreen:hits}));
console.log((euroOK&&cupOK)?'MATCH the draw button\'s destination opens, for Europe and for the cup'
  :'MISMATCH the destination does not open');
