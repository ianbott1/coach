/* The box score of a tie settled on penalties says how it got there (31 December 2026): a League Cup or EFL Trophy tie goes straight from ninety minutes to penalties (engine 60.96), and its box
   said "Level after extra time". Plays seasons without a screen until both kinds have been seen in your own games and the computer's, and reads each box.
     node test/sc-boxpens.js [dist]      last line: MATCH or MISMATCH */
const path=require('path'), {load}=require('./harness.js'), DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
const A=load({file:path.join(DIST,'soccer-coach.html'),settable:['teamLines'],expose:['SEA','S','newDynasty','sportBox','teamLines','ENGINE_V']});
const seen={ninety:0,extra:0}, bad=[], done=new Set(), orig=A.teamLines;
A.teamLines=function(rng,c){ const D=c&&c.drives, L=D&&D[D.length-1]; if(L&&!done.has(D)&&D.some(d=>d.pens)){ done.add(D); const et=D.some(d=>d.ot), t=String(A.sportBox({home:c.home,away:c.away,pens:D.find(d=>d.pens).pens,drives:D})).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '), m=/Level after ([a-z ]+): (.+?) won on penalties/.exec(t);
  seen[et?'extra':'ninety']++; if(!m||m[1]!==(et?'extra time':'ninety minutes'))bad.push(c.home+' v '+c.away+(et?' (extra time played)':' (no extra time)')+': '+(m?m[0]:'no line')) } return orig(rng,c) };
for(const [t,sd] of [['Barnsley',5],['Walsall',7]]){ A.newDynasty(t,sd,'T'); let n=0; while(A.SEA.phase!=='done'&&n++<200&&!(seen.ninety>=5&&seen.extra>=3))A.SEA.advance() }
bad.slice(0,6).forEach(b=>console.log('  FAIL',b)); console.log(`  engine ${A.ENGINE_V}: ${seen.ninety} straight to penalties, ${seen.extra} after extra time, ${bad.length} wrong`);
const ok=!bad.length&&seen.ninety>0&&seen.extra>0; console.log(ok?'MATCH the box says how the tie got to penalties':'MISMATCH'); process.exit(ok?0:1);
