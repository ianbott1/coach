/* Basketball's ball, read off a film made by m3-capture.js (22 December 2026): how long it hangs in nobody's hands, what every shot hit, how fast it moves.
     node tools/measure/bb-ball3.js <dir> */
const fs=require('fs'),path=require('path'); const R=fs.readFileSync(path.join(process.argv[2],'frames.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(r=>r.ball&&!r.ask);
let own=0,air=0,none=0,hang=0,hangs=[],shots=0,made=0,rim=0,glass=0,quick=0,inshot=false,S=null; const X=28.65*0.445;
R.forEach((r,i)=>{ const h=r.hint,b=r.ball,p=R[i-1]; if(r.own)own++; else if(h.air||h.tip)air++; else none++;
  if(p&&r.i-p.i===1&&!r.own&&!p.own){ const v=Math.hypot(b[0]-p.ball[0],b[1]-p.ball[1],b[2]-p.ball[2])*30; if(v<0.8&&b[1]>0.5){ hang++; hangs.push(r.i) } if(v>25)quick++ }
  if(h.shot&&!r.own){ if(!S)S={i:r.i,rim:0,gl:0,last:null}; const dx=Math.abs(b[0])-X; if(dx>0.2&&dx<0.45&&Math.abs(b[2])<1&&b[1]>2.9)S.gl=1; if(Math.hypot(dx,b[2])>0.12&&Math.hypot(dx,b[2])<0.32&&b[1]>3.05&&b[1]<3.4)S.rim=1 } else if(S){ shots++; if(h.mk){ made++ } if(S.gl)glass++; if(S.rim)rim++; S=null } });
console.log(`${R.length} pictures: in hand ${own}, thrown or shot ${air}, nobody's ${none}; hanging in the air ${hang} (${hangs.slice(0,12).join(' ')}); faster than 25 m/s ${quick}`); console.log(`shots ${shots}: in ${made}, out ${shots-made}; touched the ring ${rim}, the glass ${glass}`);
