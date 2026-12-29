/* The game preview (95_gamepreview): a fixture not played yet, pressed in the schedule or in Scores, opens a page with both
   clubs, the chance, team stats, key players, form, meetings and injuries, and Back returns to the screen it came from.
   Everything is pressed through the handlers the app binds: this loader's querySelectorAll hands back the buttons that are
   in the drawn markup. (test/preview.js is another thing: the season preview, 97_preview.)
     node test/game-preview.js [lg ...]            last line: MATCH or MISMATCH
     DIST=<dir> node test/game-preview.js          a build from before the page: no fixture can be pressed, so it fails
   Groups, counted per sport, and an empty one fails:
     press    an unplayed fixture is a button (yours and another club's schedule, and a card in Scores) and opens the page
     clubs    both names on it, linked           chance   whole per cents that add to 100
     hub      your next game's chance is the hub card's own
     week1    before a game: the no-stats line, no table, no zero stat lines
     stats    a stat row equals the standings screen's own figure, divided by games where the row is per game
     rank     the rank beside a scoring row is the club's place counted off the standings figures
     men      key players for both sides, each line the one his own roster entry gives
     words    no undefined, NaN, null or em dash
     back     Back draws the same screen again, to the character
     still    opening and leaving changes nothing in the save or the season's dice
     nested   a result opened from the preview comes back to the preview
     post     in the playoffs the next game is on the club's schedule, and opens the same page
     old      in year two, a meeting out of the archive is on the page, its button opens that season's game, Back returns
     same     a season played with previews opened all through it is the season played without */
const fs=require('fs'), path=require('path'), crypto=require('crypto');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const GAMES={nfl:['football-coach-pro.html','Kansas City',8],cfb:['football-coach.html','Alabama',6],nba:['basketball-coach-pro.html','Boston',14],ncaab:['basketball-coach.html','Duke',14],
  nhl:['hockey-coach-pro.html','Boston',20],epl:['soccer-coach.html','Arsenal',14],mlb:['baseball-coach-pro.html','Seattle',24]};
const GROUPS=['press','clubs','chance','hub','week1','stats','rank','men','words','back','still','nested','post','old','same'];
const ONLY=process.argv.slice(2).filter(x=>GAMES[x]), LGS=ONLY.length?ONLY:Object.keys(GAMES);
const h=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0,16);
function load(file){
  const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  const mem={}; global.setTimeout=()=>0; global.clearTimeout=()=>{};
  global.window={storage:{get:async k=>mem[k]!==undefined?{key:k,value:mem[k]}:null,set:async(k,v)=>{mem[k]=v;return {}},delete:async k=>{delete mem[k];return {}},list:async()=>({keys:Object.keys(mem)})},
    addEventListener(){},innerWidth:390,matchMedia:()=>({matches:false}),scrollTo(){},scrollY:0};
  const nodes={}, mk=()=>({innerHTML:'',onclick:null,oninput:null,value:'1',dataset:{},style:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}});
  const node=id=>typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk();
  const un=s=>s.replace(/&lt;/g,'<').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
  let bound={};
  const WANT={'[data-preview]':'preview','[data-gameback]':'gameback','[data-gamepage]':'gamepage'};
  const all=q=>{ const k=WANT[q]; if(!k)return []; const H=nodes.app?nodes.app.innerHTML:'', out=[];
    for(const m of H.matchAll(new RegExp('<(\\w+)([^>]*\\sdata-'+k+'(?:="([^"]*)")?[^>]*)>','g'))){ const d={}; d[k]=un(m[3]||''); const y=/data-gpyear="([^"]*)"/.exec(m[2]); if(y)d.gpyear=y[1];
      out.push(Object.assign(mk(),{tagName:m[1].toUpperCase(),dataset:d,attrs:m[2]})) }
    return bound[k]=out };
  const doc={getElementById:node,querySelector:node,querySelectorAll:all,createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
  global.document=doc;
  const A=new Function('window','document',js+`
    return { get S(){return S}, get SEA(){return SEA}, get U(){return U}, get live(){return live}, NAMES, POS, LEAGUE, SPORT, get CONF(){return CONF},
      newDynasty, doAdvance, liveTick, answerLive, statLine, openOffseason, commitOffseason, winProb, planFree, pctShown, findPl,
      start(t,s){ newDynasty(t,s,'T'); S.title=false; S.guide=false; S.watchMode='never'; render() },
      show(v,sub,wk){ gameSel=null; playerSel=null; archSel=null; tacticsOpen=false; flash=null; reveal=null; view=v; if(v==='team')teamTab=sub; if(v==='dyn'){dynTab='teams';} if(wk!==undefined)scoreWk=wk; if(v==='dyn'&&sub)openTeam(sub); render() },
      scoreWeek(w){ scoreWk=w }, stand(t){ return LEAGUE.ui.standingsCols.map(c=>[c.label,c.val(t)]) },
      signing(){ for(let k=0;k<60&&typeof signingOn==='function'&&signingOn();k++){ signingPlay(); render() } for(let n=0;n<4&&typeof mtOn==='function'&&mtOn();n++){ mtSkip(false); render() } } };`)(global.window,doc);
  A.html=()=>nodes.app?nodes.app.innerHTML:'';
  /* the app binds inside render: the last list handed out for a kind is the one that carries the handlers */
  A.press=(k,i)=>{ const L=(bound[k]||[]).filter(x=>x.onclick); const x=typeof i==='function'?L.find(i):L[i||0]; if(!x)return null; x.onclick({stopPropagation(){},preventDefault(){},target:x}); return x };
  A.list=k=>(bound[k]||[]).filter(x=>x.onclick);
  return A }
const main=H=>{ const i=H.indexOf('<main'); return i<0?H:H.slice(i,H.indexOf('</main>',i)) };
const text=H=>H.replace(/<[^>]+>/g,' ').replace(/&middot;/g,'·').replace(/&minus;/g,'-').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const play=A=>{ A.doAdvance(); let g=0; while(A.live&&!A.live.done&&g++<8000){ const L=A.live; if(L.ask)A.answerLive(L.ask.dp.opts[0][0]); else A.liveTick() } };
/* every generator on the season and one level down: their state is a number or an object of numbers */
const dice=A=>JSON.stringify(A.SEA,(k,v)=>/rng|seed|state/i.test(k)&&v&&typeof v==='object'?Object.assign({},v):v&&v instanceof Map?[...v].length:v).length+'|'+h(rngs(A.SEA));
function rngs(o){ const out=[]; const seen=new Set(); const go=(x,d,p)=>{ if(!x||typeof x!=='object'||d>3||seen.has(x))return; seen.add(x); Object.keys(x).forEach(k=>{ const v=x[k]; if(/rng/i.test(k)&&v){ const s={}; Object.keys(v).forEach(q=>{ if(typeof v[q]!=='function')s[q]=v[q] }); out.push(p+k+JSON.stringify(s)) } else if(d<2&&v&&typeof v==='object'&&!Array.isArray(v))go(v,d+1,p+k+'.') }) }; go(o,0,''); return out }
let bad=0; const total={};
function group(lg){ const n={}, f={}; GROUPS.forEach(g=>{ n[g]=0; f[g]=0 }); return {n,f,ok(g,c,m){ n[g]++; total[g]=(total[g]||0)+1; if(!c){ f[g]++; bad++; if(f[g]<=4)console.log(`  FAIL ${lg} ${g}: ${m}`) } return !!c }} }

/* the page that is open now, for the fixture with this key */
function check(A,G,lg,key,phase,what){ const M=main(A.html()), at=M.indexOf('class="gpage gpv"'), T=text(M), [w,home,away,cup,post]=key.split('|'), lab=`${what} ${phase} ${away} at ${home} (${w})`;
  if(!G.ok('press',at>=0,`${lab}: no preview page after the press`))return;
  G.ok('clubs',[home,away].every(t=>M.includes('data-team="'+t.replace(/&/g,'&amp;')+'"')),`${lab}: a club is missing or not a link`);
  const od=M.slice(M.indexOf('gpvodds'),M.indexOf('gpvline')), pc=[...od.matchAll(/<b>(\d+)%<\/b>/g)].map(m=>+m[1]);
  G.ok('chance',pc.length===(A.LEAGUE.wdl?3:2)&&pc.reduce((a,b)=>a+b,0)===100&&pc.every(x=>x>=0&&x<=99),`${lab}: ${pc.join('/')}`);
  /* an archived playoff game has no day, and its key says so as the archive's own list does */
  G.ok('words',!/undefined|\bNaN\b|\bnull\b|\u2014|&mdash;/.test(M.replace(/data-gamepage="null\|/g,'')),`${lab}: ${(/.{30}(undefined|NaN|null|\u2014|&mdash;).{20}/.exec(M)||[''])[0]}`);
  const inL=[home,away].every(t=>A.CONF[t]!==undefined&&A.SEA.rec[t]);
  const homeFirst=!!A.LEAGUE.homeFirst, order=homeFirst?[home,away]:[away,home];
  const rows=[...M.matchAll(/<tr data-gpvrow="([^"]*)">([\s\S]*?)<\/tr>/g)].map(m=>({l:m[1],c:[...m[2].matchAll(/<td class=[^>]*>([\s\S]*?)<\/td>/g)].map(x=>text(x[1]))}));
  if(phase==='week1'){ G.ok('week1',!rows.length&&/No stats yet|not kept for clubs/.test(T)&&(!inL||/Where the strengths lie/.test(T)),`${lab}: ${rows.length} rows before a game`);
    G.ok('week1',!/\b0 (goals|yds|rec|tkl|home runs)|0\.0 ppg/.test(T.replace(/Last season: .*?(?= [A-Z])/g,'')),`${lab}: an empty stat line`) }
  else if(inL){ const g=t=>A.SEA.weeks.reduce((s,W)=>s+W.games.filter(x=>!x.cup&&(x.home===t||x.away===t)).length,0);
    if(g(home)&&g(away)){ G.ok('stats',rows.length>=5,`${lab}: only ${rows.length} rows`);
      const st={}, pool=A.SPORT.id==='soccer'?null:A.NAMES, num=x=>parseFloat(String(x).replace('&minus;','-').replace('+',''));
      const sf=(t,i)=>num(A.stand(t)[i][1]);
      order.forEach((t,ci)=>{
        const see=(ri,want,low,i)=>{ const got=/^([+-]?[\d.]+)\D* (\d+)(st|nd|rd|th)$/.exec(rows[ri].c[ci])||[]; G.ok('stats',got[1]!==undefined&&num(got[1])===num(want),`${lab}: ${t} ${rows[ri].l} ${rows[ri].c[ci]}, the standings say ${want}`);
          const P=(pool||A.NAMES.filter(x=>A.CONF[x]===A.CONF[t])).filter(x=>g1[x]), dp=(String(want).split('.')[1]||'').length, v=x=>+(per?sf(x,i)/g1[x]:sf(x,i)).toFixed(dp);
          G.ok('rank',+got[2]===1+P.filter(x=>low?v(x)<v(t):v(x)>v(t)).length,`${lab}: ${t} ${rows[ri].l} ranked ${got[2]}`) };
        const g1={}; A.SEA.weeks.forEach(W=>W.games.forEach(x=>{ if(!x.cup){ g1[x.home]=(g1[x.home]||0)+1; g1[x.away]=(g1[x.away]||0)+1 } }));
        let per=false;
        if(A.SPORT.id==='soccer')see(2,sf(t,0),false,0);
        else if(A.SPORT.id==='basketball'){ see(0,A.stand(t)[0][1],false,0); see(1,A.stand(t)[1][1],true,1) }
        else { per=true; const d=A.SPORT.id==='football'?1:2; see(0,(sf(t,0)/g1[t]).toFixed(d),false,0); see(1,(sf(t,1)/g1[t]).toFixed(d),true,1) } }) } }
  if(inL){ const men=[...M.matchAll(/<div class="gpvtwo men">([\s\S]*?)(?=<div class="gpvpos">|<div class="grouphead">)/g)];
    G.ok('men',men.length>=3,`${lab}: ${men.length} groups of key players`);
    men.forEach(m=>{ const S2=m[1].split('<div class="gpvman">').slice(1); G.ok('men',S2.length===2,`${lab}: ${S2.length} sides`);
      S2.forEach((x,i)=>{ const nm=/data-player="([^|"]*)\|([^"]*)"/.exec(x); if(!nm){ G.ok('men',/Nobody fit/.test(x),`${lab}: no name`); return }
        const R=A.SEA.roster[order[i]]||[], un=nm[2].replace(/&amp;/g,'&'), c=R.map((p,j)=>p&&p.n===un?[p,A.POS[j%A.POS.length].p]:null).filter(Boolean);
        const lines=c.map(q=>q[0].st2&&q[0].st2.g?A.statLine(q[1],q[0].st2):''), tx=text(x);
        G.ok('men',c.length>0&&(lines.some(l=>l&&tx.includes(l))||(lines.some(l=>!l)&&/Last season|No games yet/.test(tx))),`${lab}: ${un}: ${tx}`) }) }) }
}
function visit(A,G,lg,phase,what,find,wantMine){ const before=main(A.html()), s0=JSON.stringify(A.S), d0=dice(A);
  const btn=A.list('preview').find(find||(()=>true));
  if(!G.ok('press',!!btn,`${what} ${phase}: no unplayed fixture can be pressed`))return false;
  const key=btn.dataset.preview; A.press('preview',x=>x===btn); check(A,G,lg,key,phase,what);
  if(phase!=='week1'){ const page=main(A.html()), n=A.list('gamepage').length;
    if(n){ A.press('gamepage',0); const gp=main(A.html()); G.ok('nested',/class="gphead"/.test(gp)&&!/gpv"/.test(gp),`${what}: the result did not open`); A.press('gameback',0); G.ok('nested',main(A.html())===page,`${what}: back from the result is not the preview`) } }
  A.press('gameback',0);
  G.ok('back',main(A.html())===before,`${what} ${phase} ${key}: the screen after Back is not the one before`);
  G.ok('still',JSON.stringify(A.S)===s0,`${what} ${phase} ${key}: the save changed`); G.ok('still',dice(A)===d0,`${what} ${phase} ${key}: the season or its dice changed`);
  return key }
function screens(A,G,lg,phase){ const my=A.S.myTeam, n=A.SEA.step;
  A.show('team','overview'); const k=visit(A,G,lg,phase,'your schedule');
  if(k){ /* the hub's own card for the same game */ A.show('team','overview'); const H=A.html(), i=H.indexOf('class="nextcard'), card=i<0?'':H.slice(i,i+9000), odds=/class="opct">([^<]*)</.exec(card);
    A.press('preview',0); const M=main(A.html()), od=M.slice(M.indexOf('gpvodds'),M.indexOf('gpvline')), pc=[...od.matchAll(/<b>(\d+)%<\/b><span>([^<]*)</g)].map(m=>[m[2].replace(/&amp;/g,'&'),+m[1]]), mine=(pc.find(x=>x[0]===my)||[])[1];
    const first=k.split('|'), next=A.SEA.sched.filter(x=>!x.cup&&x.week>=n&&(x.home===my||x.away===my)).sort((a,b)=>a.week-b.week)[0];
    if(odds&&next&&+first[0]===next.week&&first[3]==='0'&&next.week===n){ const want=+/(\d+)%/.exec(odds[1])[1]; G.ok('hub',mine===want,`${phase}: the hub says ${odds[1]}, the preview ${mine}`) }
    A.press('gameback',0) }
  /* the last fixture on your list, then another club's schedule against a third club */
  A.show('team','overview'); const L=A.list('preview'); if(L.length>1){ const last=L[L.length-1].dataset.preview; visit(A,G,lg,phase,'your last fixture',x=>x.dataset.preview===last) }
  const f=A.SEA.sched.find(x=>x.week>=n&&!x.cup&&x.home!==my&&x.away!==my&&(A.SPORT.id!=='soccer'||A.CONF[x.home]===A.CONF[my]));   /* soccer's Scores opens on your own division */
  if(f){ A.show('dyn',f.home); visit(A,G,lg,phase,'another club\'s schedule',x=>{ const q=x.dataset.preview.split('|'); return q[1]!==my&&q[2]!==my });
    A.show('scores',null,f.week); visit(A,G,lg,phase,'Scores',x=>{ const q=x.dataset.preview.split('|'); return x.tagName==='ARTICLE'&&q[1]!==my&&q[2]!==my }); A.scoreWeek(null) } }
const posts=(A,t)=>{ const m=A.SEA.postMatchup(t); A.show('dyn',t); return A.list('preview').some(x=>x.dataset.preview.split('|').slice(1).join('|')===m.home+'|'+m.away+'|0|post') };
function season(file,team,open,G,lg){ const A=load(file); A.start(team,1); let n=0, opened=0;
  while(A.SEA.phase!=='done'&&n<600){ if(open&&(n%3===0||A.SEA.phase!=='week')){ [['team','overview'],['scores',null]].forEach(([v,s])=>{ A.show(v,s); const L=A.list('preview'); for(const i of [0,L.length-1]){ if(!L.length)continue; A.press('preview',i); if(/class="gpage gpv"/.test(A.html()))opened++; A.press('gameback',0) } });
      if(A.SEA.phase!=='week'){ const t=A.NAMES.find(x=>A.SEA.postMatchup(x)); if(t){ A.show('dyn',t); visit(A,G,lg,'playoffs','the playoff row',x=>/\|post$/.test(x.dataset.preview)); G.ok('post',posts(A,t),`${lg} ${A.SEA.phase}: ${t}'s next playoff game is not a button on its schedule`) } } }
    else if(!open&&(n%3===0||A.SEA.phase!=='week')){ A.show('team','overview'); A.show('scores',null) }   /* the same screens, no preview */
    play(A); n++ }
  const SEA=A.SEA, o={year:SEA.year,steps:n,games:h([].concat(...SEA.weeks.map(w=>w.games)).map(g=>[g.home,g.away,g.hp,g.ap])),rec:h(SEA.rec),poll:h(SEA.poll.order()),champion:SEA.champion,
    post:h((SEA.postPools?[].concat(...SEA.postPools()):[]).map(g=>g&&[g.home,g.away,g.hp,g.ap])),race:h(((SEA.mvpRace||SEA.heisman).call(SEA,10)||[]).map(x=>[x.n,x.t,x.p])),men:h(A.NAMES.map(t=>(SEA.roster[t]||[]).map(p=>p&&[p.n,p.r,p.st2])))};
  A.openOffseason(); A.signing(); const S=A.S; if(S.off&&S.off.act.userOpen&&S.off.move===null)S.off.move=(S.off.jobs[0]&&S.off.jobs[0].team)||S.myTeam; A.commitOffseason();
  o.history=h(A.S.history[A.S.history.length-1]); o.universe=h(A.S.uStart);
  if(open){ A.signing(); const S2=A.S, my=S2.myTeam, met={}; Object.values(S2.arch||{}).forEach(a=>(a.games||[]).forEach(g=>{ met[g.home===my?g.away:g.home]=1 }));
    A.show('team','overview'); const b=A.list('preview').find(x=>{ const q=x.dataset.preview.split('|'); return q[3]==='0'&&met[q[1]===my?q[2]:q[1]] });
    if(G.ok('old',!!b,'no year-two fixture against a club met last year')){ A.press('preview',x=>x===b); check(A,G,lg,b.dataset.preview,'week1','year two'); const pg=main(A.html()), L=A.list('gamepage').filter(x=>x.dataset.gpyear);
      if(G.ok('old',L.length>0&&/Your record against/.test(pg),'no meeting from last season on the page')){ const [,h1,a1]=L[0].dataset.gamepage.split('|'); A.press('gamepage',x=>x===L[0]); const gp=main(A.html());
        G.ok('old',/class="gphead"/.test(gp)&&gp.includes('data-team="'+h1.replace(/&/g,'&amp;')+'"')&&gp.includes('data-team="'+a1.replace(/&/g,'&amp;')+'"'),'last season\'s game did not open'); A.press('gameback',0); G.ok('old',main(A.html())===pg,'Back from last season\'s game is not the preview') } } }
  return {o,opened} }
const empty=[];
for(const lg of LGS){ const [f,team,mid]=GAMES[lg], file=path.join(DIST,f), G=group(lg), t0=Date.now();
  const A=load(file); A.start(team,5); screens(A,G,lg,'week1');
  let k=0; while(A.SEA.step<mid&&A.SEA.phase==='week'&&k++<200)play(A);
  /* on to a day you play, so the hub's card and the first date are one game */
  while(A.SEA.phase==='week'&&!A.SEA.sched.some(x=>!x.cup&&x.week===A.SEA.step&&(x.home===team||x.away===team))&&k++<230)play(A);
  screens(A,G,lg,'mid');
  if(!process.env.NOTWIN){ const p=season(file,team,false), q=season(file,team,true,G,lg);
    Object.keys(p.o).forEach(x=>G.ok('same',p.o[x]===q.o[x],`${x} differs: ${p.o[x]} without previews, ${q.o[x]} with`)); G.ok('same',q.opened>=10,`only ${q.opened} previews were opened in the season`); console.log(`  ${lg}: ${q.opened} previews opened over ${q.o.steps} advances`) }
  GROUPS.filter(g=>!((g==='same'||g==='post'||g==='old')&&process.env.NOTWIN)).forEach(g=>{ if(!G.n[g])empty.push(lg+' '+g) });
  console.log(`${lg}: `+GROUPS.map(g=>`${g} ${G.n[g]-G.f[g]}/${G.n[g]}`).join(', ')+`  (${Math.round((Date.now()-t0)/1000)}s)`) }
if(empty.length)console.log('EMPTY groups: '+empty.join(', '));
console.log(bad||empty.length?`MISMATCH (${bad} failed, ${empty.length} empty groups)`:`MATCH ${Object.values(total).reduce((a,b)=>a+b,0)} checks`);
process.exit(bad||empty.length?1:0);
