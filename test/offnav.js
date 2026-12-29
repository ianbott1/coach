/* Muse: "Offseason is one very long scroll with no jump links." It is: the screen runs from 23KB of markup in
   college basketball to 72KB in pro football, 7 to 14 sections, and the only way down it was the thumb. The screen
   is read after it is built now and its own headings become a sticky jump bar (core 99_app.js offNav), so all seven
   leagues get it from one place and a league that adds a section gets its link for nothing.
   What is measured here, on the real screen the user sees (render() then app.innerHTML), not on a template:
     1. the bar is drawn, and it is drawn above the first heading;
     2. every heading on the screen has an id and exactly one button, and no heading is left without one;
     3. every button's target id is really on the screen;
     4. the labels are clean: no empty pill, no doubled space, no leftover HTML entity, and each label is text that
        its own heading carries;
     5. a screen with fewer than three headings gets no bar (checked on offNav itself, since no league has one).
   The published build draws no bar at all, so group 1 fails there for all seven, which is the point.
     node test/offnav.js      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const F={cfb:'football-coach.html',nfl:'football-coach-pro.html',ncaab:'basketball-coach.html',
         nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};
function load(lg){ const f=path.join(DIST,F[lg]), tmp=path.join(require('os').tmpdir(),'offnav-'+process.pid+'-'+lg+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const G={};
const ok=(g,c,msg)=>{ G[g]=(G[g]||0)+1; if(!c){bad++;console.log('  FAIL ['+g+'] '+msg)} else console.log('  ok   ['+g+'] '+msg) };
for(const lg of Object.keys(F)){
  const api=load(lg), ev=api.ev; ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T'); ev('S.watchMode="never"; S.guide=false');
  let n=0; for(;n<400;n++){ ev('simAdvance()'); if(ev('!!S.off'))break }
  if(!ev('!!S.off')){ ok('reach',false,`${lg}: never reached the offseason in 400 advances`); continue }
  ev('if(S.off.meet)S.off.meet.done=1,S.off.full=1');   /* the summer's three meetings come first (core 94_meetings): past them, as the skip does */
  ok('reach',true,`${lg}: the offseason after ${n+1} advances`);
  const r=ev(`(()=>{ playerSel=null;gameSel=null;tacticsOpen=false;flash=null; render();
      const h=__nodes.app?__nodes.app.innerHTML:"";
      const bar=h.indexOf('<div class="offnav">'), first=h.indexOf('class="grouphead');
      const heads=[...h.matchAll(/<div class="grouphead([^"]*)"([^>]*)>([\\s\\S]*?)<\\/div>/g)]
        .map(x=>({at:x[2].trim(), txt:x[3].replace(/<[^>]*>/g,' ').replace(/\\s+/g,' ').trim()}));
      const btn=[...h.matchAll(/data-offjump="([^"]+)"[^>]*>([\\s\\S]*?)<\\/button>/g)].map(x=>({id:x[1],lab:x[2]}));
      const ids=heads.filter(x=>/id="offsec\\d+"/.test(x.at)).map(x=>({id:x.at.match(/id="(offsec\\d+)"/)[1],txt:x.txt}));
      return { bar, first, len:h.length, heads, btn, ids,
               targets:btn.map(b=>({id:b.id, on:h.indexOf('id="'+b.id+'"')>=0})) } })()`);
  const noId=r.heads.filter(x=>!/id="offsec\d+"/.test(x.at));
  ok('bar',r.bar>=0,`${lg}: a jump bar on a ${Math.round(r.len/1024)}KB screen of ${r.heads.length} sections${r.bar<0?' (none drawn)':''}`);
  ok('bar',r.bar>=0&&r.bar<r.first,`${lg}: the bar is above the first heading (bar at ${r.bar}, first heading at ${r.first})`);
  ok('one',r.btn.length===r.ids.length&&r.ids.length===r.heads.length,
     `${lg}: ${r.btn.length} buttons for ${r.ids.length} ided headings of ${r.heads.length} on the screen${noId.length?', missed: '+noId.map(x=>JSON.stringify(x.txt)).join(', '):''}`);
  const missT=r.targets.filter(t=>!t.on);
  ok('target',r.targets.length>0&&!missT.length,`${lg}: all ${r.targets.length} buttons point at an id on the screen${missT.length?', missing '+missT.map(t=>t.id).join(', '):''}`);
  const byId={}; r.ids.forEach(x=>byId[x.id]=x.txt);
  const sl=r.btn.filter(b=>!b.lab.trim()||/\s\s/.test(b.lab)||/&[a-z]+;|&#\d+;/.test(b.lab));
  ok('label',!sl.length&&r.btn.length>0,`${lg}: ${r.btn.length} labels clean${sl.length?', bad: '+sl.map(b=>JSON.stringify(b.lab)).join(', '):''}`);
  const un=r.btn.filter(b=>{ const h=byId[b.id]||''; const l=b.lab.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
    return h.replace(/—|–/g,'-').indexOf(l)<0 });
  ok('label',!un.length,`${lg}: every label is text its own heading carries${un.length?', not: '+un.map(b=>JSON.stringify(b.lab)+' vs '+JSON.stringify(byId[b.id])).join('; '):''}`);
  ok('three',r.heads.length>=3,`${lg}: ${r.heads.length} sections, so a bar is wanted here`);
  if(lg==='cfb'){
    const q=ev(`(()=>{ if(typeof offNav!=="function")return "no offNav";
        const two='<div class="grouphead">One</div>x<div class="grouphead">Two</div>';
        const three=two+'<div class="grouphead">Three</div>';
        return { two:offNav(two).indexOf('offnav')>=0, three:offNav(three).indexOf('offnav')>=0,
                 lab:(offNav(three).match(/data-offjump="[^"]+">([^<]*)</)||[])[1] } })()`);
    ok('short',q&&q.two===false&&q.three===true,`offNav: two headings get no bar, three do (${JSON.stringify(q)})`);
  }
}
console.log('  groups: '+Object.keys(G).map(k=>k+' '+G[k]).join(', '));
const empty=['reach','bar','one','target','label','three','short'].filter(k=>!G[k]);
if(empty.length){ console.log('  FAIL empty groups: '+empty.join(', ')); bad++ }
console.log(bad?`MISMATCH ${bad} failed of ${Object.values(G).reduce((a,b)=>a+b,0)}`:`MATCH ${Object.values(G).reduce((a,b)=>a+b,0)} checks`);
process.exit(bad?1:0);
