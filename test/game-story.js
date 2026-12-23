/* Ian: "Game summaries are too thin. 'Fischer throws three touchdowns as Louisiana Tech edge Auburn 48-45' should be
   a short paragraph with the key takeaways." gameStory (core/96_moments.js) writes that paragraph under the
   headline, on the game page and on the result card, and it holds to the headline's rule: every figure comes out of
   the box score or the game record and nothing is inferred.
   What this checks, per league, over every finished game of a season: a paragraph exists; it carries the game's own
   score; it is two to four sentences; every man it names has a line in that game's box score; and where the
   headline names a man, the paragraph names him too (they ranked performances separately at first and disagreed).
     node test/game-story.js     last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const F={cfb:'football-coach.html',nfl:'football-coach-pro.html',nba:'basketball-coach-pro.html',
         ncaab:'basketball-coach.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};
function load(lg){ const f=path.join(DIST,F[lg]), tmp=path.join(require('os').tmpdir(),'story-'+process.pid+'-'+lg+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0, checks=0;
const ok=(c,msg)=>{ checks++; if(!c){bad++;console.log('  FAIL '+msg)} else console.log('  ok   '+msg) };
for(const lg of Object.keys(F)){
  const api=load(lg), ev=api.ev; ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T'); ev('S.watchMode="never"; S.guide=false');
  for(let i=0;i<14;i++){ ev('simAdvance()'); if(ev('SEA.phase!=="week"'))break }
  const r=ev(`(()=>{ const out={games:0,none:0,bad:[],sent:{},nameBad:0,scoreBad:0,headNamed:0,headMissed:0,art:0};
      const sur=n=>String(n||"").split(" ").slice(-1)[0];
      for(let w=0;w<SEA.weeks.length;w++){ const W=SEA.weeks[w];
        (W.games||[]).forEach(g=>{ if(g.hp===undefined)return; out.games++;
          const st=String(gameStory(g,w)||""), hl=String(gameHeadline(g,w)||"");
          if(!st){ out.none++; if(out.bad.length<4)out.bad.push("no paragraph: "+g.away+" at "+g.home); return }
          const txt=st.replace(/<[^>]*>/g,"");
          /* the score, as the paragraph writes it */
          const hi=Math.max(g.hp,g.ap), lo=Math.min(g.hp,g.ap);
          if(txt.indexOf(hi+"–"+lo)<0&&txt.indexOf("&ndash;")<0&&txt.indexOf(hi+"-"+lo)<0){ out.scoreBad++; if(out.bad.length<4)out.bad.push("no score in: "+txt.slice(0,70)) }
          /* "St. Louis" and "N. Y." carry a full stop that is not a sentence end: drop the abbreviations first,
             or a club's own name counts as two sentences (14 of baseball's 220 read as six) */
          const flat=txt.replace(/\\b(St|Mt|Ft|Jr|Sr|LA|NY)\\.\\s/g,"$1 ").replace(/\\b[A-Z]\\.\\s*/g,"");
          const n=(flat.match(/\\.(?:\\s|$)/g)||[]).length; out.sent[n]=(out.sent[n]||0)+1;
          if(n<2||n>4){ if(out.bad.length<4)out.bad.push(n+" sentences: "+txt.slice(0,80)) }
          if(/undefined|NaN|null|\\band and\\b|  |, ,/.test(txt)){ out.art++; if(out.bad.length<4)out.bad.push("artefact: "+txt.slice(0,80)) }
          /* every man it names has a line in this game */
          const BL=boxLines(g,w)||{home:[],away:[]}, names=new Set([].concat(BL.home||[],BL.away||[]).map(x=>sur(x.n)));
          const said=(txt.match(/(?:^|\\. |, )([A-Z][A-Za-z'À-ɏ-]+) (?:completed|ran|caught|made|scored|set|had|went|allowed|threw)/g)||[])
            .map(x=>x.replace(/^(?:\\. |, )?/,"").split(" ")[0]);
          /* a club is not a man: the team fact says "Carolina had the shots", and the clubs of this game are the
             two the record names (NAMES covers the league, and a club name can be two words) */
          const clubs=new Set(); [g.home,g.away].concat(NAMES).forEach(t=>{ clubs.add(String(t));
            String(t).split(/[ .]+/).forEach(w=>{ if(w)clubs.add(w) }) });   /* every word: "St. Louis" gives St and Louis */
          said.filter(s2=>!clubs.has(s2)).forEach(s2=>{ if(!names.has(s2)){ out.nameBad++; if(out.bad.length<4)out.bad.push("names "+s2+", who has no line: "+txt.slice(0,70)) } });
          /* the headline's man is in the paragraph */
          const hm=(hl.replace(/<[^>]*>/g,"").match(/^([A-Z][A-Za-z'À-ɏ-]+) /)||[])[1];
          if(hm&&names.has(hm)){ out.headNamed++; if(txt.indexOf(hm)<0){ out.headMissed++; if(out.bad.length<4)out.bad.push("headline says "+hm+", paragraph does not: "+txt.slice(0,70)) } }
        }) }
      return out })()`);
  console.log(`  ${lg}: ${r.games} finished games, sentences ${JSON.stringify(r.sent)}, headline named a man in ${r.headNamed}`);
  ok(r.games>40,`${lg}: ${r.games} finished games read`);
  ok(!r.none,`${lg}: every game has a paragraph (${r.none} without)`);
  ok(!r.scoreBad,`${lg}: every paragraph carries the game's score (${r.scoreBad} without)`);
  ok(Object.keys(r.sent).every(k=>+k>=2&&+k<=4),`${lg}: every paragraph is two to four sentences (${JSON.stringify(r.sent)})`);
  ok(!r.art,`${lg}: ${r.art} paragraphs with an artefact (undefined, NaN, a doubled word)`);
  ok(!r.nameBad,`${lg}: ${r.nameBad} men named who have no line in that game`);
  ok(r.headNamed>5&&!r.headMissed,`${lg}: the headline's man is in the paragraph (${r.headNamed} games named one, ${r.headMissed} missed)`);
  if(r.bad.length)r.bad.forEach(x=>console.log('      - '+x));
  /* the paragraph on the screen, not only out of the function. The golden walk draws neither the game page nor the
     result card (0 gstory in the whole fast walk of all seven), so without this the test would say nothing about
     whether the thing is ever seen. Both surfaces are opened the way the app opens them: gameSel is the descriptor
     the card's own handler builds, {w,home,away,cup,...}, and not the game object, and the result card comes up in
     its half-reveal state, which carries neither the headline nor the paragraph by design until the reveal ends. */
  const scr=ev(`(()=>{ const out={};
      /* the result card FIRST, while flash is still as the advance left it. heroGame() is the app's own answer to
         whether there is a card at all: college football has bye weeks and draws none on those. */
      playerSel=null;gameSel=null;tacticsOpen=false;
      let g=typeof heroGame==="function"?heroGame():null, tries=0;
      while(!g&&tries<12&&SEA.phase==="week"){ simAdvance(); tries++; g=heroGame() }
      out.tries=tries; out.heroG=!!g;
      if(g){ try{ reveal=null }catch(e){}
        render(); const h2=__nodes.app?__nodes.app.innerHTML:"";
        out.hero=/class="hero/.test(h2); out.half=/hero[^"]*half/.test(h2);
        out.head=/class="hhead/.test(h2); out.card=((h2.match(/class="gstory">([^]*?)<[/]div>/)||[])[1]||"").replace(/<[^>]*>/g,"").length }
      /* then the game page, opened with the descriptor the card's own handler builds */
      let G=null, wi=0;
      for(let w=0;w<SEA.weeks.length&&!G;w++)((SEA.weeks[w]||{}).games||[]).forEach(x=>{ if(!G&&x.hp!==undefined){G=x;wi=w} });
      if(!G)return Object.assign(out,{no:"no played game"});
      flash=null; gameSel={w:wi,home:G.home,away:G.away,cup:!!G.cup,series:null,no:null}; render();
      const h=__nodes.app?__nodes.app.innerHTML:"";
      out.stub=/isn't in this season's record/.test(h);
      /* names in it are links now: read it to its end */ out.page=((h.match(/class="gstory">([^]*?)<[/]div>/)||[])[1]||"").replace(/<[^>]*>/g,"").length;
      return out })()`);
  ok(!scr.no&&!scr.stub&&scr.page>40,`${lg}: the paragraph is on the game page (${scr.page} characters of it${scr.stub?', but the page said the game is not in the record':''}${scr.no?', '+scr.no:''})`);
    ok(scr.heroG&&scr.hero&&!scr.half&&scr.head&&scr.card>40,
     `${lg}: the paragraph is on the result card once it has revealed (${scr.card} characters, headline ${scr.head}, half ${scr.half}, card reached after ${scr.tries} more advance(s)${scr.heroG?'':', heroGame() never gave a card'})`);
}
console.log(`${bad?'MISMATCH':'MATCH'} the game summary is a paragraph the box score can carry: ${checks} checks, ${bad} failed`);
process.exit(bad?1:0);
