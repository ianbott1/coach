/* The knockout, with the bars written down before the numbers are looked at:
   - the rounds hold 8, 8, 4, 2 and 1 ties (play-off, last 16, quarters, semis, final)
   - exactly one champion every season, and never a club twice in the same round
   - the pairings come from the league table, so the play-off is 9 v 24 down to 16 v 17
   - level on aggregate goes to penalties, and the tie records that it did
   - the champions' strength ranks say whether the Elo tilt is sane or whether the trophy is a lottery */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'ek-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');

/* the nights: a league phase that ends before the window shuts, then nine knockout nights, the final last */
const pl=JSON.parse(ev('JSON.stringify(LEAGUE.euro.plan())'));
const cal=JSON.parse(ev(`JSON.stringify({cup:(CUP_ROUNDS||[]).map(r=>r.week),shut:tdLastOpen(),weeks:LEAGUE.weeks})`));
ok(pl&&pl.league&&pl.league.length===8, `eight league nights (${pl?pl.league.join(", "):"none"})`);
ok(pl.league.every(w=>w<cal.shut), `all of them before the window shuts at ${cal.shut}`);
const koN=[].concat(...pl.ko.map(r=>r.legs));
ok(koN.length===9, `nine knockout nights (${koN.join(", ")})`);
ok(koN.every(w=>w>cal.shut), `all of them after the window shuts`);
ok(koN.every(w=>cal.cup.indexOf(w)<0)&&pl.league.every(w=>cal.cup.indexOf(w)<0), `none on an FA Cup week (${cal.cup.join(", ")})`);
ok(koN[koN.length-1]===Math.max(...koN), `the final is the last night of all (${koN[koN.length-1]})`);
ok(pl.ko.map(r=>r.legs.length).join(",")==="2,2,2,2,1", `two legs a round, and a one-off final (${pl.ko.map(r=>r.legs.length).join(",")})`);

let g=0; while(api.SEA.phase!=='done'&&g++<600)api.doAdvance();

/* the shape of the rounds */
const shape=JSON.parse(ev(`(()=>{ const K=SEA.euro.ko||{};
  return JSON.stringify(LEAGUE.euro.ko.map(r=>({k:r.k,ties:(K[r.k]&&K[r.k].ties||[]).length,
    won:(K[r.k]&&K[r.k].winners||[]).length,
    dup:(()=>{ const seen={},d=[]; (K[r.k]&&K[r.k].ties||[]).forEach(t=>[t.a,t.b].forEach(x=>{ if(seen[x])d.push(x); seen[x]=1 })); return d.length })(),
    legs:(K[r.k]&&K[r.k].ties||[]).map(t=>t.legs.length).join("")}))) })()`));
console.log('  -- the rounds: '+shape.map(r=>`${r.k} ${r.ties} ties, ${r.won} through`).join('; '));
ok(shape.map(r=>r.ties).join(",")==="8,8,4,2,1", `the rounds hold 8, 8, 4, 2 and 1 ties (${shape.map(r=>r.ties).join(",")})`);
ok(shape.every(r=>r.dup===0), `no club appears twice in any round`);
ok(shape.slice(0,4).every(r=>/^2+$/.test(r.legs)), `every tie before the final was played over two legs`);
ok(shape[4].legs==="1", `and the final over one`);

/* the pairings come from the table */
const seedCheck=ev(`(()=>{ const E=SEA.euro, ord=E.seed||[], K=E.ko.po;
  if(!K)return "no play-off"; const want=[]; for(let i=0;i<8;i++)want.push(ord[8+i]+" v "+ord[23-i]);
  const got=K.ties.map(t=>t.a+" v "+t.b); return got.join("|")===want.join("|")?"":"got "+got[0]+", wanted "+want[0] })()`);
ok(seedCheck==="", seedCheck?`the play-off is not 9 v 24 down to 16 v 17: ${seedCheck}`:`the play-off is 9 v 24 down to 16 v 17, straight off the table`);

/* a champion */
const ch=ev('SEA.euro.champion');
ok(!!ch, `the season produced a champion: ${ch}`);
const fin=ev(`(()=>{ const t=(SEA.euro.ko.f&&SEA.euro.ko.f.ties||[])[0]; if(!t)return "none";
  const L=t.legs[0]; return L.home+" "+L.hp+"-"+L.ap+" "+L.away+(t.pens?" (on penalties to "+t.pens+")":"") })()`);
console.log(`  -- the final: ${fin}`);

/* thirty seasons: one champion a year, and who wins */
const many=[];
for(let yr=0;yr<29;yr++){
  api.openOffseason(); api.commitOffseason();
  let gg=0; while(api.SEA.phase!=='done'&&gg++<600)api.doAdvance();
  many.push(JSON.parse(ev(`(()=>{ const E=SEA.euro, T=LEAGUE.euro.table(SEA);
    const str=LEAGUE.euro.field.map(c=>c[0]).concat(E.english||[]).map(t=>[t,SEA.elo[t]||0]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    return JSON.stringify({ch:E.champion,rank:str.indexOf(E.champion)+1,
      pens:Object.keys(E.ko).reduce((n,k)=>n+(E.ko[k].ties||[]).filter(t=>t.pens).length,0),
      ties:Object.keys(E.ko).reduce((n,k)=>n+(E.ko[k].ties||[]).length,0)}) })()`)));
}
const champs=many.filter(x=>x.ch).length;
ok(champs===many.length, `every one of ${many.length} further seasons produced exactly one champion (${champs})`);
const ranks=many.map(x=>x.rank).filter(r=>r>0);
const mean=ranks.reduce((a,b)=>a+b,0)/ranks.length;
console.log(`  -- champions by strength rank over ${ranks.length} seasons: mean ${mean.toFixed(1)}, best ${Math.min(...ranks)}, worst ${Math.max(...ranks)}`);
console.log(`  -- winners: ${many.slice(0,8).map(x=>x.ch).join(", ")}`);
const pens=many.reduce((a,x)=>a+x.pens,0), ties=many.reduce((a,x)=>a+x.ties,0);
console.log(`  -- penalties decided ${pens} of ${ties} ties (${(100*pens/ties).toFixed(0)}%)`);
/* the bar, stated first: a strong field should not hand the trophy to the 30th best club on average */
ok(mean<14, `the trophy goes to strong clubs on average, not at random (mean rank ${mean.toFixed(1)} of 36)`);
ok(Math.min(...ranks)<=3, `the very best clubs do win it sometimes (best rank ${Math.min(...ranks)})`);
ok(pens>0&&pens<ties*0.35, `penalties settle some ties but not most (${pens} of ${ties})`);
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
