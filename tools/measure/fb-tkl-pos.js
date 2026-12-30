/* Tackles by position: a season of the league, its starters' mean and the league's best at each spot, and a club's total.
     node tools/measure/fb-tkl-pos.js <page.html> [team] [seed] */
const {load}=require('../../test/harness.js'); const [,,f,team='Kansas City',seed='5']=process.argv; const A=load({file:f,expose:['S','SEA','NAMES','POS','newDynasty','simAdvance','ENGINE_V']});
A.newDynasty(team,+seed,'T'); let g=0; while(A.SEA.phase==='week'&&g++<60)A.simAdvance(); const T={}, tot=[]; let gm=0;
A.NAMES.forEach(t=>{ let s=0; (A.SEA.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.st2)return; const k=p.st2.tkl||0; s+=k; if(!k)return; const q=A.POS[i%A.POS.length].p, st=i<A.POS.length?'':'+'; (T[q+st]=T[q+st]||[]).push([k,p.st2.g||0]) }); tot.push(s); const r=A.SEA.rec[t]; gm+=r[0]+r[1] });
console.log(f,'engine',A.ENGINE_V,'games a club',(gm/A.NAMES.length).toFixed(1),'club tackles',Math.round(tot.reduce((a,b)=>a+b,0)/tot.length));
Object.entries(T).sort().forEach(([k,v])=>{ const s=v.map(x=>x[0]).sort((a,b)=>b-a); console.log('  '+k.padEnd(6),'men',String(v.length).padStart(4),'mean',Math.round(s.reduce((a,b)=>a+b,0)/s.length),'best',s.slice(0,4).join(' ')) });
