/* Every name on a screen that is plain text though the man is on a roster or a board: walks each tab in the season, each step of the summer, and says where the
   text stands (the nearest class around it).   DIST=<dir> node tools/measure/plainnames.js <page.html> [team] [seed] */
const {load}=require('../../test/harness.js'), path=require('path'), D=process.env.DIST||path.join(__dirname,'..','..','dist'), F=process.argv[2];
const fs=require('fs'), tmp=path.join(require('os').tmpdir(),'plain-'+process.pid+'.html');
fs.writeFileSync(tmp,fs.readFileSync(path.resolve(D,F),'utf8').replace('<script>','<script>\nfunction __ev(c){ return eval(c) }\n'));   /* the page's own scope */
const A=load({file:tmp,expose:['S','SEA','NAMES','newDynasty','openOffseason','render','simAdvance','findPl','__ev'],keepNodes:true}); const ev=A.__ev; fs.unlinkSync(tmp);
const seen={}, tot={}; A.newDynasty(process.argv[3]||A.NAMES[0],+(process.argv[4]||5),'T'); A.S.title=false; A.S.guide=false;
const html=()=>global.__nodes.app.innerHTML;
function scan(where){ const names=new Map(); const R=A.SEA.roster||{}; Object.keys(R).forEach(t=>(R[t]||[]).forEach(p=>{ if(p&&p.n&&p.n.indexOf(' ')>0)names.set(p.n,t) }));
  const raw=html(), h=raw.replace(/<span class="plink"[\s\S]*?<\/span>/g,m=>' '.repeat(m.length)).replace(/<button[\s\S]*?<\/button>/g,m=>' '.repeat(m.length)).replace(/<option[\s\S]*?<\/option>/g,m=>' '.repeat(m.length)).replace(/([\w-]+)="([^"]*)"/g,(m,k)=>k==='class'?m:' '.repeat(m.length)).replace(/<svg[\s\S]*?<\/svg>/g,m=>' '.repeat(m.length));
  const links=(raw.match(/data-player=/g)||[]).length; let n=0;
  names.forEach((t,nm)=>{ let i=-1; while((i=h.indexOf(nm,i+1))>=0){ const b=h.slice(Math.max(0,i-900),i), c=[...b.matchAll(/class="([^"]+)"/g)].slice(-2).map(m=>m[1]).join(' > '), k=where+' | '+c; n++; (seen[k]=seen[k]||{n:0,eg:''}).n++; seen[k].eg=nm+': '+h.slice(Math.max(0,i-50),i+nm.length+40).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim() } });
  tot[where]=[links,n] }
const tabs=k=>[...new Set([...html().matchAll(new RegExp('data-'+k+'="([a-z]+)"','g'))].map(m=>m[1]))];
(async()=>{ const step=()=>{ A.simAdvance() }; for(let k=0;k<6;k++)step(); A.render(); const T=tabs('v'); console.log(F,'tabs',T.join(' ')||'(none read)');
  const walk=w=>T.forEach(v=>{ try{ ev(`view=${JSON.stringify(v)};playerSel=null;gameSel=null;tacticsOpen=false;render()`); scan(w+' '+v); if(v==='team')tabs('m').forEach(m=>{ ev(`teamTab=${JSON.stringify(m)};render()`); scan(w+' team/'+m) }) }catch(e){ console.log('  could not draw',v,String(e.message).slice(0,80)) } });
  walk('season'); try{ ev('tacticsOpen=true;render()'); scan('season team page'); ev('tacticsOpen=false') }catch(e){}
  let g=0; while(A.SEA.phase!=='done'&&g++<3000)step(); A.render(); scan('season over'); A.openOffseason(); A.render(); scan('summer opens');
  try{ ev("if(S.off&&S.off.meet)S.off.meet.done=1,S.off.full=1;render()"); scan('summer, farewell closed') }catch(e){}
  for(let k=0;k<4;k++){ let on=false; try{ on=ev("typeof signingOn==='function'&&signingOn()"); if(on){ scan('signing day '+k); ev('signingPlay();render()') } }catch(e){} if(!on)break }
  try{ ev("for(let k=0;k<60&&typeof signingOn==='function'&&signingOn();k++)signingPlay();render()"); scan('summer after signing') }catch(e){}
  Object.keys(tot).forEach(w=>{ console.log('  '+w.padEnd(26),tot[w][0]+' links,',tot[w][1]+' plain') });
  Object.entries(seen).sort((a,b)=>b[1].n-a[1].n).slice(0,16).forEach(([k,x])=>console.log('   ',String(x.n).padStart(4),k,'|',x.eg.slice(0,150))) })();
