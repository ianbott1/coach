const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const F=process.env.F, TEAM=process.env.TEAM, SEED=Number(process.env.SEED||1), MODE=process.env.MODE||'on';
const A=load({file:'/Users/ianbott/football-coach-new/dist/'+F,expose:['NAMES','newDynasty','doAdvance','SEA','S','HL_SPORT','ENGINE_V']});
A.S.highlights=MODE;
A.newDynasty(TEAM||A.NAMES[0],SEED,'T');
for(let i=0;i<30;i++){ try{A.doAdvance()}catch(e){break} }
const my=A.S.myTeam; let G=null;
(A.SEA.weeks||[]).forEach(w=>{ if(!w||!w.games||G)return; w.games.forEach(x=>{ if(!G&&(x.home===my||x.away===my)&&Array.isArray(x.drives)&&x.drives.length)G=x }) });
if(!G){ console.log(`${F} ${MODE}: no played game`); process.exit(0) }
const L={g:G,drives:G.drives};
let evGoals=0; G.drives.forEach(d=>{ (d.ev||[]).forEach(e=>{ if(e&&e.k==='goal')evGoals++ }) });
const kinds={}; let tot=0;
G.drives.forEach(d=>{ let c=[]; try{ c=A.HL_SPORT.clips(L,d,MODE)||[] }catch(e){ return }
  c.forEach(x=>{ tot++; const k=(x&&x.e&&x.e.k)||'(none)'; kinds[k]=(kinds[k]||0)+1 }) });
console.log(`${F} mode=${MODE}: the game had ${evGoals} goal events; clips ${tot}; by kind ${JSON.stringify(kinds)}`);
