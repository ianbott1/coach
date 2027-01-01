/* ============ March (29 December 2026; Instinct's review: "March should feel different") ============
   1. The selection show: the field comes out a region at a time and a game at a time, and you wait for your name with your starting five. On the bubble, you watch the others on it come up first.
   2. The bracket on one page, filling in: while you play, with the scores of the other games of the round as they stand (97_around.js plays them ahead on the season's own dice), and on the Scores page after.
   3. How loud a knockout is (97_crowd.js reads it), and that both schools bring their bands and their end of the hall.
   Nothing here decides anything. The field is picked before the show begins; what is shown beside your match is what goes in the book (test/march.js). */
const SEL_GAP=1.1, SEL_LEAD=0.7, SEL_LEN=(SEL_LEAD+SEL_GAP*7+0.9)*1000;
let SEL={k:null,t0:0,tm:[]};      // the region on screen, when it began, and its timers: never saved
/* the order they are read out in: the best No. 1 seed's region first */
function selOrder(){ return REGIONS.slice().sort((a,b)=>SEA.overall[SEA.bracket[a][1]]-SEA.overall[SEA.bracket[b][1]]) }
/* the last six at-large teams in and the first six out: the men on the line */
function selBubble(){ const F=SEA.field, inn=F.filter(t=>SEA.notes[t]==="At-large").slice(-6), inel=LEAGUE.playoff.ineligible, inF=new Set(F), out=atlOrder(SEA,NAMES.filter(t=>!inF.has(t)&&inel.indexOf(t)<0).sort((a,b)=>SEA.resume(b)-SEA.resume(a))).slice(0,6); return {inn,out,all:inn.concat(out).sort()} }
/* whether there is anything for you to wait for: you are in, or you are on the line. Anybody else goes straight to the field, as ever */
function selOpen(){ if(!S||!S.myTeam||isHotSeat()||!SEA.field||!SEA.field.length)return false; const my=S.myTeam; if(SEA.field.indexOf(my)<0&&selBubble().out.indexOf(my)<0)return false; S.sel={y:SEA.year,k:-1}; SEL={k:null,t0:0,tm:[]}; return true }
function selOn(){ return !!(S&&S.sel&&typeof SEA!=="undefined"&&SEA&&S.sel.y===SEA.year&&SEA.phase==="open"&&SEA.field.length&&!isHotSeat()) }
function selClose(){ SEL.tm.forEach(clearTimeout); SEL={k:null,t0:0,tm:[]}; if(S)delete S.sel }
/* the two sides of a first-round game, each one team or the two who play for the place */
function selSide(r,line){ const og=(SEA.openGames||[]).find(o=>o.region===r&&o.line===line); return og?[og.a,og.b]:[SEA.bracket[r][line]] }
/* where a team comes up: [region, which game of it] */
function selWhere(t){ if(!SEA.region[t])return null; const s=SEA.seeds[t]; return [SEA.region[t],R64_PAIRS.findIndex(p=>p.indexOf(s)>=0)] }
const selAt=i=>(SEL_LEAD+SEL_GAP*i).toFixed(2);
function selHTML(){ const my=S.myTeam, R=selOrder(), k=S.sel.k, inF=SEA.field.indexOf(my)>=0, B=selBubble(), bub=B.all.indexOf(my)>=0, rec=SEA.rec[my][0]+"-"+SEA.rec[my][1], c=CONF[my], tm=teamColor(my);
  const five=(SEA.roster&&SEA.roster[my]||[]).slice(0,5).filter(Boolean), W=inF?selWhere(my):null, at=W?R.indexOf(W[0]):9, now=k===at, been=k>at;
  const room=five.length?`<div class="selroom${been?" up":now?" call":""}"${now?` style="--d:${selAt(W[1])}s"`:""}>${five.map(p=>`<span>${typeof faceSVG==="function"?faceSVG(p.n,tm,52,20):""}<i>${esc(String(p.n).split(" ").slice(1).join(" ")||p.n)}</i></span>`).join("")}</div>`:"";
  const head=s=>`<div class="mtg sel"><div class="dateline"><h2>Selection Sunday</h2><span>${s}</span></div>`;
  if(k<0){ const own=SEA.champs[c]===my, aq=inF&&!own&&SEA.notes[my]!=="At-large";
    return head(String(SEA.year+1))+`<div class="mtline">${own?`You won the ${esc(c)} Tournament, so you are in. Tonight you find out your seed, your region and who you play first.`:aq?`The champion of the ${esc(c)} can't take its place this year, and it has come to you. Tonight you find out your seed, your region and who you play first.`:bub?`You are ${rec} and right on the line. Of the twelve teams there, ${["none","one","two","three","four","five","six"][B.inn.length]} get in. Nobody has told you anything.`:`You are ${rec}, and your staff think you are safely in. Tonight you find out your seed, your region and who you play first.`}</div>${room}
      <div class="mtline mtnum">The field is read out a region at a time. Your players are in front of the television.</div>
      <div class="mtskips"><button class="advance" data-sel="on">Watch the selection show</button></div><div class="mtskips"><button class="skip" data-sel="end">Just show me the bracket</button></div></div>` }
  const r=R[k], nm=t=>`<b class="${t===my?"me":""}" style="--tc:${teamInk(t)}">${esc(t)} <em>${SEA.selRec[t]}</em></b>`, side=l=>{ const T=selSide(r,l); return `<div class="selt${T.indexOf(my)>=0?" me":""}${T.length>1?" two":""}"><i>${l}</i><u>${T.map(nm).join("<s>or</s>")}</u></div>` };
  const games=R64_PAIRS.map(([a,b],i)=>`<div class="selg" style="--d:${selAt(i)}s">${side(a)}${side(b)}</div>`).join("");
  /* the others on the line, as they come up */
  const last=B.inn.map(t=>{ const w=selWhere(t); return [R.indexOf(w[0]),w[1]] }).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0], done=last[0]<k, dnow=last[0]===k;
  const chips=bub?`<div class="selbub"><div class="bkick">On the line: ${B.inn.length} of these ${B.all.length} get in</div>${B.all.map(t=>{ const w=B.inn.indexOf(t)>=0?selWhere(t):null, i=w?R.indexOf(w[0]):9; const cl=w&&i<k?"in":w&&i===k?"in now":!w&&done?"out":!w&&dnow?"out now":""; return `<span class="${cl}${t===my?" me":""}"${/now/.test(cl)?` style="--d:${selAt(w?w[1]:last[1])}s"`:""}>${esc(t)}</span>` }).join("")}</div>`:"";
  const left=3-k, wait=left>0?`No sign of you yet. ${left===1?"One region":left===2?"Two regions":"Three regions"} to come.`:"", got=W?`${SEA.seeds[my]} seed in the ${esc(W[0])}`:"", first=inF?selFirst(my):"";
  const say=been?`<div class="selsay"><p class="got"><b>${got}</b>${first}</p></div>`:now?`<div class="selsay call" style="--d:${selAt(W[1])}s"><p class="wait">${k?"Still waiting.":"Here we go."}</p><p class="got"><b>You're in: ${got}</b>${first}</p></div>`:`<div class="selsay late"><p class="wait">${k===3?"This is the last one.":k?"Still waiting.":"Here we go."}</p><p class="${left?"":"no"}">${left?wait:`<b>That's all of them.</b>Your name was not read out.`}</p></div>`;
  return head(`${k+1} of 4`)+`<div class="selreg"><h3>${r}</h3><div class="selgs">${games}</div></div>${say}${room}${chips}
    <div class="mtskips"><button class="advance" data-sel="on">${SEL.done===k?(k<3?`On to the ${R[k+1]}`:inF?"See the whole field":"See how close it was"):`Show the rest of the ${r}`}</button></div>${k<3||SEL.done!==k?`<div class="mtskips"><button class="skip" data-sel="end">Go straight to the field</button></div>`:""}</div>` }
function selAnswer(id){ if(!selOn())return false; if(id==="end"){ selClose(); view="scores"; postTab="field"; return true } if(id!=="on")return false; const X=S.sel;
  if(X.k>=0&&SEL.done!==X.k){ SEL.done=X.k; return true } if(X.k>=3){ selClose(); view="scores"; postTab="field"; return true } X.k++; return true }
/* on the page: a region begins when it is first drawn, and a redraw in the middle of it picks it up where it was. Its state is told to the style sheet here and not in the markup */
function selBind(){ const X=S.sel, q=document.querySelector(".sel"); if(X.k>=0&&SEL.k!==X.k){ SEL.tm.forEach(clearTimeout); SEL={k:X.k,t0:Date.now(),tm:[],done:SEL.done}; const y=X.y, still=()=>selOn()&&S.sel.y===y&&S.sel.k===SEL.k&&SEL.done!==SEL.k, my=S.myTeam, w=selWhere(my), here=w&&selOrder()[X.k]===w[0];
      if(prefersReduced())SEL.done=X.k; else { if(here)SEL.tm.push(setTimeout(()=>{ if(still()){ sfx("score"); buzz([40,60,90]) } },+selAt(w[1])*1000+150)); SEL.tm.push(setTimeout(()=>{ if(still()){ SEL.done=SEL.k; render() } },SEL_LEN+900)) } if(prefersReduced()){ render(); return } }
  if(q&&q.style&&q.style.setProperty){ q.style.setProperty("--e",(X.k>=0?SEL.done===X.k?-99:-(Date.now()-SEL.t0)/1000:0).toFixed(2)+"s") }
  document.querySelectorAll("[data-sel]").forEach(b=>b.onclick=e=>{ if(strayTap(e))return; const was=S.sel&&S.sel.k; if(!selAnswer(b.dataset.sel))return; save(); render(); if(!S.sel||S.sel.k!==was)try{ window.scrollTo({top:0}) }catch(x){} }) }

/* ---- how much is riding on it ---- */
const MARCH_LV={ct1:0.25,ct2:0.35,ct3:0.45,ct4:0.65,open:0.5,r64:0.6,r32:0.7,s16:0.8,e8:0.9,f4:1,final:1};
LEAGUE.stakesLoud=g=>{ if(!g||typeof SEA==="undefined"||!SEA||typeof MOM!=="undefined"&&MOM)return 0; if(/^NIT/.test(g.label||g.title||""))return 0.4; return MARCH_LV[SEA.phase]||0 };

/* ---- the other games of the round, beside yours ---- */
/* in the order the season plays them, yours left out. A place in the NIT is played after all of these, on dice of its own */
LEAGUE.postAhead=sea=>{ const p=sea.phase; if(NCAA_ROUNDS.indexOf(p)<0||!sea.bracket)return null; return p==="open"?(sea.openGames||[]).map(o=>({home:o.a,away:o.b,neutral:true})):sea._ncaaPairs(p).map(x=>({home:x.h,away:x.a,neutral:true})) };
/* which of them matter most to you: the one whose winner you would play, then your region */
LEAGUE.postAheadW=G=>{ const p=SEA.phase, my=S.myTeam, r=SEA.region[my]; if(p==="week")return 0; let w=0; if(r&&SEA.region[G.home]===r)w+=4; w+=Math.max(0,(SEA.seeds[G.away]||0)-(SEA.seeds[G.home]||0)>=5&&G.a>G.h?3:0);
  if(p!=="open"&&p!=="final"){ const L=SEA._ncaaPairs(p), i=L.findIndex(x=>x.h===my||x.a===my), o=L[i^1]; if(i>=0&&o&&[o.h,o.a].indexOf(G.home)>=0){ w+=12; G.why="You would play the winner" } } return w };

/* ---- the bracket on one page ---- */
const MB_X=[2,35,68,103,138], MB_W=[30,30,32,32,36], MB_H=[5.6,6.4,10.5,11.5,13.5], MB_R=[["East",0,0],["South",0,1],["Midwest",1,0],["West",1,1]], MB_K=["r64","r32","s16","e8","f4","final"], MB_NM={open:"the Opening Round",r64:"the first round",r32:"the second round",s16:"the Sweet 16",e8:"the Elite Eight",f4:"the Final Four",final:"the final"};
let MB_NEW=null, MB_LAST=null;
/* every round's games so far. f: how far through your match is; the round being played is taken as far as that */
function mbRounds(f){ const o={}; ["open"].concat(MB_K).forEach(k=>o[k]=(SEA.rounds[k]||[]).map(g=>({h:g.home,a:g.away,hp:g.hp,ap:g.ap,w:g.winner,r:g.region})));
  if(f!=null&&LGA.G.length){ const p=SEA.phase, L=LEAGUE.postAhead(SEA)||[]; if(o[p]&&!o[p].length)o[p]=L.map(x=>{ const G=LGA.G.find(q=>q.home===x.home&&q.away===x.away), r=SEA.region[x.home]; if(!G){ const m=lgMine(), fin=live&&live.done; return {h:x.home,a:x.away,hp:m.home===x.home?m.h:m.a,ap:m.home===x.home?m.a:m.h,w:fin?((m.home===x.home?m.h>m.a:m.a>m.h)?x.home:x.away):null,r,on:1} } const z=lgAt(G,f); return {h:x.home,a:x.away,hp:z.h,ap:z.a,w:z.fin?(z.h>z.a?x.home:x.away):null,r,on:z.pre?0:1} }) } return o }
/* an upset: the winner was five lines or more below */
function mbUpsets(L){ return L.filter(g=>g.w&&(SEA.seeds[g.w]-SEA.seeds[g.w===g.h?g.a:g.h])>=5).sort((a,b)=>{ const d=g=>SEA.seeds[g.w]-SEA.seeds[g.w===g.h?g.a:g.h]; return d(b)-d(a) }) }
/* o.f: beside your match, how far through it is. o.fill: the round whose results come in one after another */
function mbHTML(o){ o=o||{}; const my=S.myTeam, R=mbRounds(o.f), seed=t=>SEA.seeds[t]||"", bars=[], lines=[], nu=o.nu||{}, fill=o.fill, FL=fill?R[fill]:[], when=t=>{ if(nu[t])return 0; const i=fill?FL.findIndex(g=>g.w===t):-1; return i<0?null:i };
  const lost={}, cur=o.f!=null?SEA.phase:null; ["open"].concat(MB_K).forEach(k=>R[k].forEach(g=>{ if(g.w)lost[g.w===g.h?g.a:g.h]=k })); const onNow={}; if(cur)R[cur].forEach(g=>{ if(g.on&&!g.w){ onNow[g.h]=1; onNow[g.a]=1 } });
  const lv=k=>k==="open"?0:MB_K.indexOf(k), put=(x,y,w,h,t,c,sz)=>{ if(!t){ bars.push(`<rect class="mb0" x="${x}" y="${(y-h/2).toFixed(2)}" width="${w}" height="${h}" rx="1.4"/>`); return }
    const L=lost[t], gone=L!=null&&lv(L)===c&&(L!=="open"), i=c===(fill?lv(fill)+1:-1)||nu[t]===c?when(t):null, gi=gone&&(fill===L||nu[t])?(fill===L?FL.findIndex(g=>g.h===t||g.a===t):0):null, col=teamColor(t), st=i!=null?` style="--i:${i}"`:gi!=null?` style="--i:${gi}"`:"";
    bars.push(`<g class="mbt${gone?" gone":""}${t===my?" me":""}${i!=null?" nu":gi!=null?" go":""}${cur&&c===lv(cur)&&onNow[t]?" on":""}"${st}><title>${esc(t)}, ${seed(t)} seed</title><rect x="${x}" y="${(y-h/2).toFixed(2)}" width="${w}" height="${h}" rx="1.4" fill="${col}"/><text x="${x+w/2}" y="${(y+sz*0.35).toFixed(2)}" font-size="${sz}" fill="${pntOver(col)}" class="${c<2?"sm":""}">${esc(tvAbb(t))}</text></g>`) };
  const wire=(x1,y1,y2,x2,y,me)=>{ const m=(x1+x2)/2; lines.push(`<path d="M${x1} ${y1.toFixed(1)}H${m.toFixed(1)}V${y2.toFixed(1)}H${x1}M${m.toFixed(1)} ${y.toFixed(1)}H${x2}"/>`) };
  MB_R.forEach(([r,rt,lo])=>{ const y0=5+lo*131, X=c=>rt?360-MB_X[c]-MB_W[c]:MB_X[c], Y=(c,i)=>{ const h=124/(16>>c); return y0+h*(i+0.5) };
    const C0=[]; R64_PAIRS.forEach(p=>p.forEach(l=>{ const og=(SEA.openGames||[]).find(q=>q.region===r&&q.line===l), g=og&&R.open.find(q=>q.h===og.a&&q.a===og.b); C0.push(og?(g&&g.w)||null:SEA.bracket[r][l]) }));
    const win=k=>{ const G=R[k].filter(g=>g.r===r), n={r64:8,r32:4,s16:2,e8:1}[k]; return Array.from({length:n},(_,i)=>G[i]&&G[i].w||null) };
    const cols=[C0,win("r64"),win("r32"),win("s16"),win("e8")]; cols.forEach((T,c)=>T.forEach((t,i)=>{ if(c<4&&!(i%2)){ const a=rt?X(c):X(c)+MB_W[c], b=rt?X(c+1)+MB_W[c+1]:X(c+1); wire(a,Y(c,i),Y(c,i+1),b,Y(c+1,i>>1)) } put(X(c),Y(c,i),MB_W[c],MB_H[c],t,c,[4.4,4.8,7.4,8,9][c]) }));
    lines.push(`<text class="mbr" x="${rt?360-MB_X[3]-2:MB_X[3]+2}" y="${y0+8}" text-anchor="${rt?"end":"start"}">${r}</text>`) });
  const f4=R.f4, wf=i=>f4[i]&&f4[i].w||null, fin=R.final[0], ch=fin&&fin.w||null; put(138,130.5,40,14.5,wf(0),5,9.5); put(182,130.5,40,14.5,wf(1),5,9.5);
  bars.push(`<text class="mbr" x="180" y="${ch?88:104}" text-anchor="middle">${ch?"Champions":"Detroit"}</text>`); if(ch)put(147,102,66,20,ch,6,14);
  const hit=o.f!=null?"":MB_R.map(([r,rt,lo])=>`<rect class="subtab mbhit" data-br="${r}" x="${rt?186:0}" y="${lo*131}" width="${rt?174:136}" height="124" role="button" aria-label="${r} region"/>`).join("");
  const last=cur||["open"].concat(MB_K).filter(k=>R[k].length).pop(), U=last&&last!=="open"&&last!=="final"?mbUpsets(R[last]):[], say=g=>{ const l=g.w===g.h?g.a:g.h, x=Math.max(g.hp,g.ap), n=Math.min(g.hp,g.ap); return `<span${g.w===my||l===my?' class="me"':""}><i>${seed(g.w)}</i> ${esc(g.w)} ${x}, <i>${seed(l)}</i> ${esc(l)} ${n}</span>` };
  const live0=NAMES.filter(t=>SEA.region[t]&&!lost[t]).length, alive=SEA.region[my]&&!lost[my];
  return `<div class="mb${fill?" fill":""}"><svg viewBox="0 0 360 262" role="${hit?"group":"img"}" aria-label="The bracket: ${live0===1?"one team":live0+" teams"} left${alive?", you among them":""}"><g class="mbl">${lines.join("")}</g>${bars.join("")}${hit}</svg>${U.length?`<div class="mbup" style="--i:${fill?FL.length:0}"><b>${U.length===1?"One upset":U.length+" upsets"} in ${MB_NM[last]}${cur?" so far":""}</b>${U.slice(0,3).map(say).join("")}</div>`:""}</div>` }
/* beside your match (97_around.js puts it there). What has changed since it was last drawn comes in as it is drawn */
function marchTab(){ return typeof LGA!=="undefined"&&LGA.G.length&&SEA.phase!=="week"&&!!SEA.bracket&&!!LEAGUE.postAhead(SEA) }
function marchTabHTML(f){ const R=mbRounds(f), p=SEA.phase, w={}; R[p].forEach(g=>{ if(g.w)w[g.w]=1 }); const k=LGA.k, old=MB_LAST&&MB_LAST.k===k?MB_LAST.w:null, nu={}; if(old)Object.keys(w).forEach(t=>{ if(!old[t])nu[t]=(p==="open"?0:MB_K.indexOf(p)+1) }); const key=k+"|"+Object.keys(w).join()+"|"+R[p].filter(g=>g.on&&!g.w).length; if(MB_LAST&&MB_LAST.key===key)return null; MB_LAST={k,w,key}; MB_NEW=null; return `<b>The bracket as it stands</b>`+mbHTML({f,nu}) }
/* on the Scores page: a round you have not seen come in comes in now */
function marchBracket(){ const k=MB_NEW&&MB_NEW.k; return mbHTML({fill:k&&(SEA.rounds[k]||[]).length?k:null}) }
/* after each round: your own region first, or the Final Four once it is down to that */
function marchAfter(ph){ if(ph==="selection"){ MB_NEW=null; const r=SEA.region[S.myTeam]; if(r)bracketRegion=r; selOpen(); return } if(NCAA_ROUNDS.indexOf(ph)<0)return; const saw=MB_LAST&&MB_LAST.k===SEA.year+"|"+(SEA.step-1)+"|"+S.myTeam; MB_NEW=ph==="open"||saw?null:{k:ph,t0:0}; if(ph==="e8"||ph==="f4"||ph==="final")bracketRegion="Final Four" }
function marchMount(){ if(typeof document==="undefined"||!document.querySelector)return; const q=document.querySelector(".mb.fill"); if(!q||!MB_NEW||!q.style||!q.style.setProperty)return; if(!MB_NEW.t0)MB_NEW.t0=Date.now(); q.style.setProperty("--e",(-(Date.now()-MB_NEW.t0)/1000).toFixed(2)+"s") }
