/* ===== ROOMS OFF THE MATCH, IN THE COLLEGE GAMES =====
   1 January 2027. Ian said yes to Selection Sunday as a live show and to cutting down the nets. Both are drawn by the road the press room made (M3.ask.press, 97_pressroom.js): a room R brings its own walls (draw), people
   (men, pose), camera (cam) and words over the picture (hud); this runs it on the page. tick says when something in it has changed, which is when a machine without a graphics chip draws it again.
   Without 3D, or with reduced motion, rmGo says no and the page does without. Drawing only: nothing in a room decides anything. */
const RMS={o:null,err:null};
function rmEnd(){ const O=RMS.o; RMS.o=null; if(O){ if(M3.ask===O){ M3.ask=null; cancelAnimationFrame(M3A.raf); m3AskReset() } m3HudOff(O.k) } }
function rmGo(k,box,R){ if(!box||!box.classList||RMS.err||!prCan())return false; const Z=m3HudCv(k,box); if(!Z)return false; let O=RMS.o;
  if(!O||O.k!==k||M3.ask!==O){ if(O&&O.k!==k)rmEnd(); const op=R.op||Object.keys(SEA.roster).find(t=>t!==S.myTeam&&SEA.roster[t]&&SEA.roster[t].length), g={home:S.myTeam,away:op||S.myTeam}, [W,H]=m3HudWH(g); M3.rp=null; M3.op=null; m3AskReset(); O=RMS.o=M3.ask={A:{dp:{}},s:0,press:1,k,g,W,H,Z,t0:Date.now(),men:[[],[]],sf:1,real:R.real||0} }
  O.Z=Z; O.rm=R; R.fail=e=>{ RMS.err=e||"?"; RMS.o=null; m3HudOff(k); setTimeout(()=>{ try{ render() }catch(x){} },0) };
  if(!O.go){ O.go=1; const lp=t=>{ if(M3.ask!==O){ O.go=0; return } if(!O.Z.cv.isConnected){ O.go=0; if(RMS.o===O)rmEnd(); return } const c=O.rm.tick?O.rm.tick(O):0; if(c!==O.tk){ O.tk=c; O.nd=0; if(M3.soft)M3A.t=0 } if(M3.ask===O&&m3AskDue(O,t,24)){ M3A.t=t; m3AskDraw() } if(M3.ask===O)M3A.raf=requestAnimationFrame(lp); else O.go=0 }; if(O.rm.tick)O.tk=O.rm.tick(O); m3AskDraw(); if(M3.ask===O)M3A.raf=requestAnimationFrame(lp); else O.go=0 }
  return M3.ask===O }
/* ---- what the rooms are built from ---- */
const rmFam="'Barlow Condensed',Impact,sans-serif";
function rmFit(x,t,w,s,wt){ x.font=`${wt||800} ${s}px ${rmFam}`; const m=x.measureText(t).width; if(m>w)x.font=`${wt||800} ${Math.floor(s*w/m)}px ${rmFam}` }
function rmSheet(X,Y){ const c=document.createElement("canvas"); c.width=X; c.height=Y; const x=c.getContext("2d"); x.textAlign="center"; x.textBaseline="middle"; return {c,x,X,Y,U:(a,b,w,h)=>[[a/X,1-(b+h)/Y],[(a+w)/X,1-(b+h)/Y],[(a+w)/X,1-b/Y],[a/X,1-b/Y]]} }
function rmMesh(k){ const m=m3Mesh(); return {m,q:(p,n,u)=>m3Quad(m,p.map(v=>[v[0]*k,v[1]*k,v[2]*k]),n,u,2)} }
function rmDraw(g,set,L){ const u=set(M3.P.stand); g.uniform1f(u.uGain,1); g.uniform1f(u.uLamp,1); g.activeTexture(g.TEXTURE0); g.uniform1i(u.uT,0); L.forEach(([m,t])=>{ g.bindTexture(g.TEXTURE_2D,t); g.bindVertexArray(m.v); g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_INT,0) }) }
function rmOne(w,T,dt,b,o){ const k=w.C.men||1, q=Object.assign({ext:"off",boss:1,prs:1,o:{},v:null,cap:false,pv:null,nd:9,kit:{fill:o.fill||"#1B2740"}},o,{x:o.x*k,z:o.z*k}); M3.xp[q.id]=[q.x,q.z,(o.vx||0)*k,(o.vz||0)*k]; m3Man(q,w,T,dt,b,null); return q }
/* your players, as they are off the court: the faces they have in a match, in the club's tops */
function rmTeam(n){ const R=SEA.roster[S.myTeam]||[], o=[], c={}; R.forEach((p,i)=>{ if(!p||!p.n||o.length>=n)return; const ps=typeof POS!=="undefined"&&POS[i%POS.length]?POS[i%POS.length].p:""; if(LEAGUE.id==="cfb"&&(c[ps]||0)>=1)return; c[ps]=(c[ps]||0)+1; o.push({p,i,ps}) }); if(o.length<n)R.forEach((p,i)=>{ if(p&&p.n&&o.length<n&&!o.some(z=>z.i===i))o.push({p,i,ps:typeof POS!=="undefined"&&POS[i%POS.length]?POS[i%POS.length].p:""}) }); return o }
function rmLook(z){ return m3Look(z.p.n,z.p.age||null,z.ps) }
function rmTop(z){ const h=strHash("top|"+z.p.n)>>>0; const v={c:["hood","hood","jumper","quarter"][h%4],cc:(h>>>5)%4===0?["black","grey"][(h>>>8)%2]:"club",h:0}; v.pc=v.cc==="black"?"charcoal":"black"; return v }
