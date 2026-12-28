/* fb-header: the live HEADER and the card beside it must quote the SAME time, in the same frame.
   Round 159. Before it, the header built its own time with fbClock/fbClockF, an interpolation, while a card
   quoted the recorded clock, so the screen and the card could disagree about the time on one screen. That is
   the fault the one ledger exists to end, and nothing covered it: the golden walk never draws a live header
   with a card up, so all seven goldens stay unmoved either way.
   Measured when this was written, over 400 games on the build before the fix: 418 cards quote a time, and the
   header agreed with 0 of them. After it, 418 of 418. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const PAGE=process.argv[2]||'football-coach-pro.html';
const html=fs.readFileSync(path.resolve(DIST,PAGE),'utf8');
const s=html.split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'fbh-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('newDynasty("Dallas",5,"T")');

const PROBE=[
'(function(){',
'  const g={recorded:0,interpolated:0,agree:0,sameGuess:0}; const bad=[];',
'  for(let sd=1; sd<=400; sd++){',
'    const rng=new RNG(1000+sd*7919);',
'    let G; try{ G=makeLiveGame(rng,1500,1500,"balanced","balanced",{home:true,away:false},null,null) }catch(e){ continue }',
'    if(!G||!G.next)continue;',
'    let guard=0;',
'    while(guard++<120){',
'      let r; try{ r=G.next() }catch(e){ break }',
'      if(!r)break;',
'      if(r.ask){',
'        const txt=String(r.ask.h||"")+" "+String(r.ask.b||"");',
'        const mm=txt.match(/(\\d+:\\d\\d) left/);',
'        if(mm){',
'          /* the header, built exactly as 75_screens builds it: the decision s own seconds, then the string the',
'             card itself quoted, and only then an interpolation. */',
'          const hdr=(r.ask.sec!=null)?(typeof fbFinV==="function"&&fbFinV()?fbClockOf(r.q,r.ask.sec):fbSecSay(r.ask.sec))',
'                   :(r.ask.clk?r.ask.clk:fbClock(r.q||4,(r.drives||[]).length,DRIVES_PER_TEAM*2));',
'          if(r.ask.sec!=null){ g.recorded++; if(hdr===mm[1])g.agree++; else if(bad.length<6)bad.push({seed:sd,k:r.ask.k,card:mm[1],header:hdr,where:"recorded"}); }',
'          else { g.interpolated++; if(hdr===mm[1])g.sameGuess++; else if(bad.length<6)bad.push({seed:sd,k:r.ask.k,card:mm[1],header:hdr,where:"interpolated"}); }',
'        }',
'      }',
'      if(r.done||r.final)break;',
'    }',
'  }',
'  return JSON.stringify({g:g,bad:bad});',
'})()'
].join('\n');

const out=JSON.parse(ev(PROBE)); const G=out.g;
let fails=[];
/* counted groups: a group that never ran is a FAIL, not a pass (CLAUDE.md) */
if(G.recorded<20) fails.push(`only ${G.recorded} cards quoted a recorded clock; the finish was never reached, so this proves nothing`);
/* engine 60.5: the whole game is recorded, so no card may guess */
const WHOLE=ev('typeof fbFinV==="function"&&fbFinV()');
if(WHOLE&&G.interpolated) fails.push(`${G.interpolated} cards guessed the time in a game that has a clock`);
if(!WHOLE&&G.interpolated<5) fails.push(`only ${G.interpolated} cards quoted an interpolated clock, too few to judge`);
if(G.agree!==G.recorded) fails.push(`header disagreed with the card on ${G.recorded-G.agree} of ${G.recorded} recorded-clock cards`);
if(G.sameGuess!==G.interpolated) fails.push(`header disagreed with the card on ${G.interpolated-G.sameGuess} of ${G.interpolated} interpolated cards`);
for(const b of out.bad) console.log(`  FAIL ${b.where} ${b.k} seed ${b.seed}: card says ${b.card}, header says ${b.header}`);
console.log(JSON.stringify(G));
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH the header and the card disagree'); process.exit(1); }
console.log(`MATCH the header quotes the card's own time, ${G.recorded+G.interpolated} cards`);
