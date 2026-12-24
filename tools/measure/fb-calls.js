/* What a computer side does with a touchdown that leaves it two down in the fourth, and where punts are from, on an engine.
     DIST=<dir> node tools/measure/fb-calls.js <page> <engine> <games> */
const path=require('path'), {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const [,,f,eng,n]=process.argv, A=load({file:path.resolve(process.env.DIST||'dist',f),expose:['makeLiveGame','RNG','ENGINE_V'],settable:['ENGINE_V']}); A.ENGINE_V=+eng; if(A.ENGINE_V!==+eng)throw new Error('engine not set');
const two={}, un={}; let punts=0,in35=0,in10=0,in35me=0,pts=0,dr=0,down=0;
for(let s=1;s<=+n;s++){ const e=A.makeLiveGame(new A.RNG(s),1700,1700,'balanced','balanced',true); let r,g=0; while(g++<3000){ r=e.next(); if(r.done)break; if(r.ask)e.reply(r.ask.opts[0][0]) }
  e.drives.forEach((d,i)=>{ dr++; const p=i?e.drives[i-1]:{h:0,a:0}; if(d.kind==='PUNT'){ punts++; if(d.stall>=65){ in35++; if(d.home)in35me++ } if(d.stall>=90)in10++ } if(d.kind==='DOWNS')down++;
    if(d.kind==='TD'){ const me=d.home?p.h:p.a, op=d.home?p.a:p.h; if(me+6-op===-2){ const k=(d.home?'mine':'theirs')+' q'+d.q+' pts'+d.pts; two[k]=(two[k]||0)+1; if(d.pts===6)un[d.note||'-']=(un[d.note||'-']||0)+1 } } }); pts+=e.h+e.a }
console.log(f,'engine',eng,'games',n,'points a game',(pts/n).toFixed(1),'drives',dr,'| punts',punts,'from inside 35',in35,'(yours',in35me+')','inside 10',in10,'downs',down); console.log(' touchdown leaves him two down:',JSON.stringify(two),JSON.stringify(un));
