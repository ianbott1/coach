/* Pick FB_LINE59_SCALE by measurement. Averaging four profile gaps shrinks the league spread of each term, so the
   constant exists to put the spread back where 58 had it; otherwise engine 59 would quietly flatten the league.
   Run with ENGINE_NOW=58 and ENGINE_NOW=59 (the build reads it from the environment) and compare the league SD of
   the two terms the line feeds, blk and str. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST=process.env.DIST||'dist';
const PAGE=process.env.PAGE||'football-coach-pro.html';
const A=load({file:path.resolve(DIST,PAGE),
  expose:['newDynasty','SEA','fbShapeOf','ENGINE_V','ENGINE_NOW','POS']});
A.newDynasty('Denver',5,'T');
console.log('    career engine: '+A.ENGINE_V+'   (ENGINE_NOW '+A.ENGINE_NOW+')');
const terms={};
Object.keys(A.SEA.roster||{}).forEach(t=>{ const R=A.SEA.roster[t]; if(!R)return;
  const s=A.fbShapeOf(R);
  Object.keys(s.o).forEach(k=>{ (terms[k]=terms[k]||[]).push(s.o[k]) }) });
['blk','str','arm','acc'].forEach(k=>{ const v=terms[k]; if(!v)return;
  const n=v.length, m=v.reduce((a,b)=>a+b,0)/n;
  const sd=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1));
  console.log('      '+k.padEnd(4)+' league mean '+m.toFixed(4).padStart(9)+'   SD '+sd.toFixed(4)); });
