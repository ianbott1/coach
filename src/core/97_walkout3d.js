/* ===== THE MAN TO WATCH =====
   27 December 2026: before the first whistle one man of each side leaves the line and comes to the camera, with his number, his name and one true thing about him: a mark he is close to, the club he used to
   play for, how he has been going, how long he has been here. Everything said is in his own record (his seasons, his career so far, his contract). Nothing about tonight, and nothing about which plan is best. */
const WO_N=["no","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"], woN=n=>WO_N[n]||String(n), woS=(n,w)=>woN(n)+" "+w+(n===1?"":"s"), woUp=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* the first year anybody's record here goes back to: a man whose own begins there may have played before it */
function woFrom(){ if(woFrom.k===SEA)return woFrom.y; let y=9999; Object.values(SEA.roster).forEach(R=>R.forEach(p=>{ if(p&&p.hist&&p.hist[0]&&p.hist[0].y<y)y=p.hist[0].y })); woFrom.k=SEA; return woFrom.y=y }
/* the things that are true of him, each with how much it is worth hearing: [weight, words] */
function woTales(team,opp,ix){ const p=(SEA.roster[team]||[])[ix]; if(!p)return []; const pos=POS[ix%POS.length].p, H=(p.hist||[]).filter(h=>h&&h.s&&h.y<SEA.year), o=[], add=(w,t)=>{ if(t)o.push([w,t]) }, pro=!(LEAGUE.classes&&LEAGUE.classes.length), G=((p.car&&p.car.g)||0)+((p.st2&&p.st2.g)||0), line=s=>{ try{ const t=String(statLine(pos,s)||"").replace(/<[^>]*>/g,""); return /undefined|NaN/.test(t)?"":t /* a season from the record may lack a count the game keeps now */ }catch(e){ return "" } };
  const rt=rtHard(); if(rtIs(rt,team,p.n))add(20,rt.cap);
  const m=nextMilestone(p,pos); if(m&&G>9&&m.v>0&&m.left<=Math.max(1,2.2*m.v/G)){ const one=m.label.replace(/^(\w+)s\b/,"$1").replace(/s$/,""); add(6,`${woUp(woN(Math.ceil(m.left)))} ${Math.ceil(m.left)===1?one:m.label} from ${m.at.toLocaleString("en-US")} in his career`) }
  const was=H.filter(h=>h.t===opp); if(was.length&&opp!==team)add(6,`Played ${woS(new Set(was.map(h=>h.y)).size,"season")} for ${opp}`);
  if(formOf(p,pos)==="hot")add(3.6,["The form of his season: his last three games are well above his average","Three games running well above his own average"][(strHash(p.n+SEA.step)>>>0)%2]);
  const last=H[H.length-1]; let run=0; for(let i=H.length-1;i>=0&&H[i].t===team;i--)run++;
  if(last&&last.t!==team&&last.y===SEA.year-1&&!(typeof MOM!=="undefined"&&MOM&&MOM.as)/* an all-star side is nobody's new club */)add(3.5,`His first season here. He was with ${last.t} last year`);
  if(H.length>=5&&run===H.length)add(3,!pro?"":H[0].y>woFrom()?`${woUp(woS(run,"season"))} in the league, every one of them for ${team}`:`With ${team} since ${H[0].y} or before`);
  if(!H.length&&pro&&p.age&&p.age<=21&&LEAGUE.id!=="epl")add(3,`${p.age} years old, in his first season`); else if(p.age&&p.age<=20)add(3,`${p.age} years old and already a starter`);
  if(!pro&&lastYear(p)==="senior")add(2.6,"A senior, in his last season"); if(pro&&p.k&&p.k.yrs<=1)add(2,"In the last year of his contract"); if(p.age>=36)add(3,`Still going at ${p.age}`); if(typeof bbSgLine==="function")add(2.4,woUp(bbSgLine(p,team))); /* basketball: the move he is known by */
  const now=p.st2&&p.st2.g>=2?line(p.st2):"", then=last&&last.y===SEA.year-1&&last.s.g?line(last.s):""; if(now)add(1.5,"This season: "+now); if(then)add(1.2,"Last season: "+then); if(!o.length&&p.age)add(0.1,`${p.age} years old`); return o }
/* who, of a side's starters: one of its best four, the one with the most to say */
function woStar(L,team,opp){ const R=SEA.roster[team]||[], T=L.filter(ix=>R[ix]).slice().sort((a,b)=>(R[b].r||0)-(R[a].r||0)).slice(0,4), rt=rtHard(), at=rt&&rt.team===team?L.find(ix=>R[ix]&&R[ix].n===rt.n):null; if(at!=null)return {v:20,ix:at,why:rt.cap}; let best=null; T.forEach((ix,n)=>{ const t=woTales(team,opp,ix).sort((a,b)=>b[0]-a[0])[0], v=(t?t[0]:0)+[2,1,0.4,0][n]+((strHash(team+"|"+SEA.year+"|"+SEA.step+"|"+ix)>>>0)%100)/70; if(!best||v>best.v)best={v,ix,why:t?t[1]:""} }); return best }
/* which part of the opening it is: [0 the ground | 1 home's line | 2 the visitors' | 3 home's man | 4 theirs, how long into it, how long it lasts]. An American broadcast has the visitors first */
function m3OpAt(O,e,us){ if(e<O.a)return [0,e,O.a]; let t=e-O.a; const sw=n=>us?1-n:n; if(t<2*O.b){ const n=t<O.b?0:1; return [1+sw(n),t-n*O.b,O.b] } t-=2*O.b; const n=t<O.c?0:1; return [3+sw(n),Math.min(t-n*O.c,O.c),O.c||1] }
/* how far out of the line he has come */
const woOut=t=>1.35*Math.max(0,t-0.15)+0.0;
/* home's man lifts a hand to his own crowd; the visitor claps once or twice and gets on with it */
function woPose(q,A,arm,K,T){ const [t,home]=q.wo; A.act=0; A.tw=0; A.wide=0.02; A.lean=0.03; A.cr=K==="hockey"?0.14:0.02; if(K==="hockey")return; const c=0.17*Math.sin(t*5.9), mix=(a,b,w)=>a.map((v,i)=>hlLerp(v,b[i],w)), L=[0.05+c,-0.25,0.86], R=[0.05-c,0.25,0.86], w=m3ck(t/0.4,0,1);
  if(home){ arm("L",L,w); arm("R",mix(R,[0.1,0.34+0.07*Math.sin(T*8),2.02],m3Bump(t,1.0,1.4,2.5,2.9)),w) } else { const a=m3Bump(t,0.9,1.2,2.1,2.4), b=Math.abs(Math.sin(T*8)); arm("L",mix(L,[0.34,-0.03-0.09*b,1.26],a),w); arm("R",mix(R,[0.34,0.03+0.09*b,1.28],a),w) } }
/* the camera goes back in front of him as he comes, a little to one side, low */
function woCam(O,s,t,narrow,C){ const k=O.star[s], a=m3OpSpot(m3Kind(),s,O.A[s].indexOf(k.ix)), u=t/1000, d=woOut(u), an=a[2]+(s?1:-1)*(0.36-0.09*u), D=(narrow?3.9:3.1)-0.22*u, h=C.h*C.men, x=a[0]+Math.cos(a[2])*d, z=a[1]+Math.sin(a[2])*d; return {eye:[x+Math.cos(an)*D,h*0.8,z+Math.sin(an)*D],at:[x,h*0.78,z],fov:narrow?38:35,k:"open"} }
