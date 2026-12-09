/* Two Dec-4 triage claims whose code says they were fixed in rounds 136 and 137. A comment is not a
   measurement, so this reads the screens the app draws.
   1. Hockey's goal log: the CLOCK the box prints, not the minute it sorts by. The minute sort was never
      wrong; the fault was the seconds inside a shared minute, so parse the printed clock and require it to
      run DOWN inside each period, which is how a hockey clock runs.
   2. "Out for the season" against a count of days: per MAN, not per page. Two different men may honestly
      carry one wording each; the reported fault is one man carrying both.
   A case never reached FAILs rather than passing on nothing.
     DIST=dist/site node tools/measure/triage-closed.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'tri-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{
  /* 1. hockey: the printed clock runs down inside each period */
  {
    const api=load('hockey-coach-pro.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty('Boston',4,'T'); ev('S.watchMode="never"; S.guide=false');
    let pairs=0,boxes=0,wrong=0,shared=0,worst='';
    for(let w=0;w<40&&boxes<40;w++){
      ev('simAdvance()'); if(ev('SEA.phase!=="week"'))break;
      /* open every game of the week the way the card's own handler does, and read its box */
      const got=ev(`(()=>{ const W=SEA.weeks[SEA.weeks.length-1]||{games:[]}; const out=[];
        for(const g of (W.games||[])){
          playerSel=null; tacticsOpen=false; flash=null;
          gameSel={w:SEA.weeks.length-1,home:g.home,away:g.away,cup:!!g.cup,series:g.series||null,no:g.no||0};
          let h=""; try{ render(); h=__nodes.app?__nodes.app.innerHTML:"" }catch(e){ h="ERR "+e.message }
          out.push(h) }
        gameSel=null; return out })()`)||[];
      for(const html of got){
        if(typeof html!=='string'||html.indexOf('>Goals<')<0)continue; boxes++;
        const rows=[...html.slice(html.indexOf('>Goals<')).matchAll(/>\s*(\d(?:st|nd|rd|th)|OT|SO)\s+(\d+):(\d\d)\s*</g)]
          .map(m=>({p:m[1],s:+m[2]*60+ +m[3],t:m[1]+' '+m[2]+':'+m[3]}));
        for(let k=1;k<rows.length;k++){ if(rows[k].p!==rows[k-1].p)continue; pairs++;
          if(rows[k].s===rows[k-1].s)shared++;
          if(rows[k].s>rows[k-1].s){ wrong++; if(!worst)worst=rows[k-1].t+' then '+rows[k].t } }
      }
    }
    ok(boxes>0&&pairs>0, `hockey: ${pairs} goal pairs inside a period, read off ${boxes} box screens`);
    if(pairs)ok(wrong===0, `hockey: ${wrong} of ${pairs} pairs show more time left than the row above${worst?' ('+worst+')':''}; ${shared} share a clock exactly`);
  }
  /* 2. one man, two wordings */
  for(const [file,team,seed] of [['football-coach.html','Clemson',5],['football-coach-pro.html','Detroit',3],['hockey-coach-pro.html','Boston',4]]){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    let men=0,season=0,clash=0,pages=0,eg='';
    for(let w=0;w<34;w++){
      ev('simAdvance()'); if(ev('SEA.phase==="done"'))break;
      const h=ev(`(()=>{ view="dyn"; dynTab="roster"; gameSel=null; playerSel=null; tacticsOpen=false; flash=null;
        try{ render(); return __nodes.app?__nodes.app.innerHTML:"" }catch(e){ return "" } })()`);
      if(!h)continue; pages++;
      const blocks=h.split(/<div class="(?:injrow|prow2|rrow)\b/).slice(1);
      for(const b of blocks){ const t=strip(b.slice(0,600)); if(!/\bout\b/i.test(t))continue;
        men++;
        const isSeason=/out for the season/i.test(t);
        const hasCount=/out \d+ more (game days|weeks|games|matches)/i.test(t)||/OUT \d+/.test(t);
        if(isSeason)season++;
        if(isSeason&&hasCount){ clash++; if(!eg)eg=t.slice(0,110) } }
    }
    ok(pages>0&&men>0, `${file}: ${men} blocks about an absent man over ${pages} roster pages, ${season} saying out for the season`);
    ok(clash===0, `${file}: ${clash} men carry both wordings at once${eg?' ('+eg+')':''}`);
  }
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
  process.exit(bad?1:0);
})();
