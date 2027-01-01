/* ============ engine 60.9999 (1 January 2027): pinch runners and late gloves ============
   Ian said yes to both on 1 January. From the eighth inning on, in a match you watch. Once a man comes out he is out for good, so each has its price.
   A PINCH RUNNER: a slow man of yours is on first or second and his run ties it or puts you ahead. Somebody quick can run for him: first to home on a double, second to home on a single, a better steal. Then the quick man has
   the slow man's place in the order, and it is usually the lighter bat. A LATE GLOVE: you go out to the field one to three ahead, and a better fielder than one of your regulars is on the bench. Fewer balls fall in and fewer are
   thrown away; if they tie it, the bat you took out is gone. Both clubs go by the same rule, yours when you leave it to your assistant. You are asked once each a match. */
const BBN={ from:8, gap:8, run:0.025, rule:11, glove:3.5, bat:0.5, grule:5, fld:2.5 };
/* his bat alone: power, contact and eye */
const bbnHit=(o,n)=>{ const a=o.at(n)||{}, L=[a.pow,a.con,a.eye].filter(v=>v!=null); return L.length?L.reduce((x,y)=>x+y,0)/L.length:o.rate(n)||0 };
/* who may run for whom: {i: the base, nm, slot, fast: [[name, how much quicker]]} */
function bbnRunner(o){ for(const i of [1,0]){ const nm=o.H.b[i]&&o.H.bn[i]; if(!nm||nm===o.px||nm===o.c)continue; let ahead=0; for(let j=i+1;j<3;j++)if(o.H.b[j])ahead++; const tie=o.L+ahead+1; if(tie!==0&&tie!==1)continue; const a=o.at(nm); if(!a||a.spd==null)continue; const slot=o.slot(nm); if(slot<0)continue;
    const F=o.bench.map(n=>{ const q=o.at(n); return q&&q.spd!=null?[n,q.spd-a.spd]:null }).filter(z=>z&&z[1]>=BBN.gap).sort((x,y)=>y[1]-x[1]).slice(0,2); if(F.length)return {i,nm,slot,tie,F,a} } return null }
/* who may come on in the field, for whom: the best two swaps, each at his own kind of place */
function bbnGlove(o){ const grp=p=>/^(LF|CF|RF|OF)/.test(p||"")?"o":/^(1B|2B|3B|SS|IF)/.test(p||"")?"i":"", Z=[]; o.lu.forEach((nm,slot)=>{ if(!nm||nm===o.px||nm===o.c)return; const g=grp(o.pos(nm)), a=o.at(nm); if(!g||!a||a.fld==null)return; o.bench.forEach(n=>{ const q=o.at(n); if(!q||q.fld==null||grp(o.pos(n))!==g)return; const d=q.fld-a.fld; if(d>=BBN.glove&&bbnHit(o,nm)-bbnHit(o,n)>=BBN.bat)Z.push({nm,slot,n,d}) }) });
  Z.sort((x,y)=>y.d-x.d); const A=Z[0]; if(!A)return null; const B=Z.find(z=>z.n!==A.n&&z.nm!==A.nm)||Z.find(z=>z.nm!==A.nm); return [A].concat(B?[B]:[]) }
function bbnCmp(a,b){ const d=(a||0)-(b||0); return d<=-10?"a much lighter bat":d<=-3?"a lighter bat":d<3?"about the same at the plate":"a better bat, too" }
const bbnLn=n=>String(n).split(" ").slice(-1)[0];
function bbnRunCard(R,o){ const ln=bbnLn(R.nm), what=R.tie===0?"the tying run":"the go-ahead run"; return ruCard({rk:"prun",stage:"pr"+o.inn,h:`${R.nm} is ${what}: run for him?`,q:`${o.score}, and ${ln} is on ${R.i?"second":"first"}. There's somebody quicker on your bench. ${ln} can't come back in if he comes out.`,top:"Who could run",
  rows:[[R.nm,bsSpeed(R.nm,R.a)[0]]].concat(R.F.map(f=>[f[0],`${bsSpeed(f[0],o.at(f[0]))[0]}; ${bbnCmp(bbnHit(o,f[0]),bbnHit(o,R.nm))}`])),opts:R.F.map(f=>["pr:"+f[0],`${f[0]} runs for him`,""]).concat([["let",`Leave ${ln} out there`,"You keep his bat"]]),
  say:{bears:["pr:"+R.F[0][0],"SPEED. SEND SPEED."],pearl:["pr:"+R.F[R.F.length-1][0],`${bbnLn(R.F[R.F.length-1][0])} has been stretching since the sixth! Let him go!`],capy:[o.inn>=9?"pr:"+R.F[0][0]:"let",o.inn>=9?"There's not much left to save him for.":`I'd think about who bats in the tenth. ${ln} might be handy.`]}}) }
function bbnGloveCard(Z,o){ return ruCard({rk:"glove",stage:"gl"+o.inn,h:"Put a better glove out there?",q:`${o.score}, and you're going out to the field. You can take a bat out and put a glove in. Whoever comes out can't come back.`,top:"On your bench",rows:Z.map(z=>[`${z.n} for ${z.nm}`,`${z.d>=8?"Much better":"Better"} in the field; ${bbnCmp(bbnHit(o,z.n),bbnHit(o,z.nm))}`]),
  opts:Z.map((z,i)=>["gl:"+i,`${bbnLn(z.n)} for ${bbnLn(z.nm)}`,""]).concat([["let","Leave them as they are","You keep your bats"]]),
  say:{bears:["let","BEARS DO NOT COME OUT OF GAMES."],pearl:["gl:0",`${bbnLn(Z[0].n)} catches everything! I've seen it!`],capy:[o.L===1||o.inn>=9?"gl:0":"let",o.L===1||o.inn>=9?"A quiet pair of hands is worth having just now.":"You may need to score again. I'd wait an inning."]}}) }
function bbnSay(e){ return e.k==="prun"?`${e.nm} runs for ${e.was}`:`${e.nm} comes on in the field for ${e.was}` }
