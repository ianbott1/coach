/* The sets and the defenses at the end of a close game (basketball/57_sets.js), each called every trip from the same place with the same dice: how often the side that calls wins (overtime counted as half).
     DIST=<dir> [ONLY=off|def] [BBK=<json over BBKS>] node tools/measure/bb-sets.js [page] [games 5000] */
const path=require('path'),{load}=require('../../test/harness'); const N=+(process.argv[3]||5000), pg=process.argv[2]||'basketball-coach-pro';
const A=load({file:path.join(path.resolve(process.env.DIST||'dist'),pg+'.html'),expose:['bbFinish','RNG','bbkCard','bbkMeet','BBKS','BBK_M','BBK_S','BBK_D','newDynasty','BB']}); A.newDynasty(pg.endsWith('pro')?'Boston':'Duke',3,'T'); Object.assign(A.BBKS,JSON.parse(process.env.BBK||'{}'));
const OS=Object.keys(A.BBK_S), DS=Object.keys(A.BBK_D), top=(L,f)=>L.slice().sort((x,y)=>f(y)-f(x))[0];
const run=(side,m0,lo,hi,first,pol)=>{ let w=0,n=0,tr=0; const L=()=>({to:12,fta:20,ftm:15,tpa:30,tpm:11,fga2:50,fgm2:27,oreb:9});
  for(let i=0;i<N;i++){ let q=(i*2654435761+7)>>>0; const r=()=>(q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296, st={h:100+m0,a:100,lines:{h:L(),a:L()},TO:{home:2,away:2},humans:{home:true},late:{},S:{home:{},away:{}}}, sec=lo+r()*(hi-lo);
    const F=A.bbFinish({mom:1,tm:['Me','Club'+i%30],men:()=>null,rng:new A.RNG(77+i*7919),st,sec,first,m:15,eh:0,ea:0,modH:{},modA:{},mode:['normal','normal'],press:[false,false],dh:0,da:0,pl:null,rec(){},ot:false,ev:[],lean:[.5,.5],foul(){}}); let c,g=0;
    while((c=F.run())&&g++<60){ if(c.k!=='bset'&&c.k!=='bsetd'){ (st.lf=st.lf||{})[c.side]='auto'; continue } const off=c.k==='bset', B=F.bk, d=A.bbkCard(Object.assign(c,{SC:24}),B,1,false,null), v=(off&&side==='off'||!off&&side==='def')?pol(d,r,B):side==='off'?'aut':'aut'; n++;
      if(v==='aut'||v==='normal'){ B.v='-'; continue } B.v=d.opts.some(o=>o[0]===v)?v:d.opts[0][0] }
    const x=st.h+F.h-st.a-F.a; w+=x>0?1:x===0?0.5:0 } return [(100*w/N).toFixed(1),(n/N).toFixed(1)] };
const P={off:{coin:(d,r)=>d.sheet[Math.floor(r()*d.sheet.length)]},def:{coin:(d,r)=>DS[Math.floor(r()*5)]}}; OS.forEach(k=>P.off[k]=()=>k); DS.forEach(k=>P.def[k]=()=>k);
P.off.look=(d)=>top(d.sheet,k=>A.BBK_M[k][DS.indexOf(d.look)]); P.off.against=d=>top(d.sheet,k=>-A.BBK_M[k][DS.indexOf(d.look)]); P.off.knows=(d,r,B)=>top(d.sheet,k=>A.BBK_M[k][DS.indexOf(B.d)]); P.def.knows=(d,r,B)=>top(DS,k=>-A.BBK_M[B.o][DS.indexOf(k)]); P.def.wrong=(d,r,B)=>top(DS,k=>A.BBK_M[B.o][DS.indexOf(k)]); P.def.foul=(d,r)=>d.opts.some(o=>o[0]==='foul')?'foul':DS[Math.floor(r()*5)];
P.off.assistant=P.def.assistant=()=>'normal';
for(const s of (process.env.ONLY||'off,def').split(','))for(const [m,lo,hi,f] of [[-2,90,115,0],[0,40,60,s==='off'?0:1],[-3,16,24,0],[2,30,50,1]]){ if(s==='def'&&m===-3)continue; console.log(`${pg.slice(-3)} ${s} margin ${m}, ${lo}-${hi}s, ${f?'their':'your'} ball: `+Object.keys(P[s]).map(k=>{ const z=run(s,m,lo,hi,f,P[s][k]); return k+' '+z[0]+(k==='coin'?' ('+z[1]+' calls)':'') }).join('  ')) }
