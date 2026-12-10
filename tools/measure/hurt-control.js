/* round 146, the control hl-hurt needs. Marking a man hurt and finding 0 clips naming him proves nothing on
   its own: clips might never name that man anyway. So walk exactly as hl-hurt does, work out the man its
   hurtOne WOULD pick each game, and DO NOT mark him. Count the clips that name him.
     control > 0 while the marked run gives 0  ->  the game really sits a marked man: the test has teeth
     control = 0                               ->  the assertion is vacuous and the test needs a man clips name
     GAME=soccer-coach|basketball-coach-pro node tools/measure/hurt-control.js
   last line: CONTROL <n> clips named the man nobody marked */
const path=require('path');const {load}=require('./../../test/harness.js');
const SET={'soccer-coach':['Arsenal',30],'basketball-coach-pro':['Orlando',20],'baseball-coach-pro':['Seattle',30]};
const g0=process.env.GAME||'soccer-coach'; const [team,N]=SET[g0];
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),g0+'.html');
const A=load({file:F,settable:['live'],expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','HL_SPORT']});
A.newDynasty(team,5,'T');
const sur=n=>String(n).split(' ').slice(-1)[0];
let games=0,clips=0,named=0,picked=0; const ex=[], MINE=new Set();
for(let g=0;g<N&&A.SEA.phase==='week';g++){
  /* the man hurtOne would choose, left FIT */
  /* mirror hl-hurt's choice exactly. It marks a man each game, so its "already taken" set GROWS: slot 0,
     then 1, then 2. Left to itself this control would re-pick slot 0 every game and compare a different man
     to the one the test actually marks, so keep the same growing set here WITHOUT marking anybody. */
  const my=A.S.myTeam, R=A.SEA.roster[my], L=(A.SEA.talent&&A.SEA.talent.inj[my])||[];
  const taken=new Set(L.map(e=>e.idx)); MINE.forEach(i=>taken.add(i)); let pick=-1;
  for(let i=0;i<R.length;i++){ if(R[i]&&!taken.has(i)){ pick=i; break } }
  if(pick>=0)MINE.add(pick);
  const want=pick>=0&&R[pick]?sur(R[pick].n):null; if(want)picked++;
  A.doAdvance(); if(!A.live)continue; games++;
  let m=0,seen=0;
  while(A.live&&!A.live.done&&m++<4000){ if(A.live.ask){ A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]); continue }
    A.liveTick(); const Lv=A.live; if(!Lv||!Lv.drives)continue;
    for(;seen<Lv.drives.length;seen++){ let cs=[]; try{ cs=A.HL_SPORT.clips(Lv,Lv.drives[seen],'all')||[] }catch(e){}
      cs.forEach(c=>{ clips++; (c.legend||[]).forEach((l,li)=>(c.st&&li===0?[]:l.list||[]).forEach(x=>{
        const n=Array.isArray(x)?x[1]:x;
        if(n&&want&&l.team===my&&n===want){ named++; if(ex.length<3)ex.push(want) } })) }) } }
}
console.log(`  ${g0}: ${games} games, ${picked} games had a man to pick, ${clips} clips`);
console.log(`  clips naming that FIT man (nobody marked him): ${named}${ex.length?' | '+ex.join(', '):''}`);
console.log(`CONTROL ${named} clips named the man nobody marked`);
