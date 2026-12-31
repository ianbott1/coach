/* ===== A CALL ON A PHONE =====
   Ian, 30 December 2026 (yes to it): when a match asks for a call at 390 wide, the answers and the number that matters are on the first screen, and the rest folds away under them. Before this the answers began a screen
   and a half down in every game. The call page is drawn as it always was (the golden walk reads the same words) and put in this order afterwards, on a small screen only:
     the score, the win chance, the question, the numbers that stand out (all of them when none does), the answers; then the coach's note, all the numbers, the staff, the run of play, and the ways out.
   What you open stays open for the next call (S.cpo). */
function cpSmall(){ return typeof window!=="undefined"&&typeof document!=="undefined"&&!!document.querySelector&&(window.innerWidth<=620||window.innerHeight<=520) }
/* the rows that bear on the call: the ones marked as standing out, two at most; with none marked, every row, so nothing is left out unsaid */
function cpRows(E){ const all=[]; E.forEach(e=>e.querySelectorAll(".evr").forEach(r=>all.push([e,r]))); if(E[0]&&E[0].classList.contains('tnlk'))return all.filter(x=>x[0]===E[0]); const hi=all.filter(x=>x[1].classList.contains("hi")||x[1].classList.contains("lo")); return hi.length?hi.slice(0,2):all.filter(x=>x[0]===all[0][0]).slice(0,4) }
function cpLay(){ if(!live||!live.ask||!cpSmall())return; const A=document.getElementById("app"), W=A&&A.querySelector(".watchwrap"), B=W&&W.querySelector(".callbox"), O=W&&W.querySelector(".callopts"); if(!B||!O||W.classList.contains("callph"))return;
  const E=[...W.querySelectorAll(".evid,.legs")], open=S.cpo||{}, mk=(c,h)=>{ const d=document.createElement("div"); d.className=c; d.innerHTML=h||""; return d };
  const fold=(k,t,els)=>{ els=els.filter(Boolean); if(!els.length)return null; const d=document.createElement("details"); d.className="cpd"; d.dataset.cp=k; d.open=!!open[k]; d.innerHTML=`<summary>${t}</summary>`; els.forEach(e=>d.appendChild(e)); d.ontoggle=()=>{ S.cpo=Object.assign({},S.cpo,{[k]:d.open?1:0}); try{ save() }catch(e){} }; return d };
  const K=mk("cpk"), R=cpRows(E.filter(e=>e.classList.contains("evid"))); let last=null;
  R.forEach(([e,r])=>{ if(e!==last){ const h=e.querySelector(".evh"); if(h)K.appendChild(h.cloneNode(true)); last=e } K.appendChild(r.cloneNode(true)) });
  W.querySelectorAll(".evid .flankbar,.legs .legh,.legs .legrow").forEach(x=>K.appendChild(x.cloneNode(true)));
  const heads=[...W.querySelectorAll(".grouphead")], sh=W.querySelector(".staffhead"), sr=W.querySelector(".staffroom"), ph=heads.filter(h=>h!==sh).pop(), pl=W.querySelector(".plays"), nt=W.querySelector(".callnote"), pt=ph?ph.textContent:"Run of play";
  const extra=[...W.querySelectorAll(".guide,.filmmem")], hv=W.querySelector(".hlview"), lb=A.querySelector(".leavebar");
  if(sh)sh.remove(); if(ph)ph.remove(); W.classList.add("callph");
  if(K.firstChild)B.after(K,O); else B.after(O);
  const fs=[fold("n","All the numbers",E.concat([nt])),fold("s","What the staff say",[sr]),fold("p",esc(pt),pl&&pl.children.length?[pl]:[])].filter(Boolean);
  O.after(...extra,...fs,...[hv,lb].filter(Boolean)); cpFit() }
/* as roomy as the screen allows: each step takes a little more away until the last answer is on it */
function cpFit(){ const W=document.querySelector(".watchwrap.callph"), O=W&&W.querySelector(".callopts"); if(!O)return; const H=window.innerHeight-10; for(let i=0;i<=4;i++){ W.dataset.cp=i; const r=O.getBoundingClientRect(); if(r.bottom+window.scrollY<=H)break } }
if(typeof window!=="undefined"&&window.addEventListener)window.addEventListener("resize",()=>{ try{ cpFit() }catch(e){} });
