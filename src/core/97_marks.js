/* ===== MARKS OUT OF TEN, LIVE =====
   29 December 2026 (note 25: "It would be cool if you could see player ratings in real time. Like right now when you show players it doesn't show everyone or all the stats and how they are performing"). Beside every man in the match's own stats, how he
   is doing out of ten, the way a paper marks a side the next morning: six is a man doing his job, and what he does moves it. Show more players lists everybody who started, not only the ones who have done something.
   Worked out from the lines on the page and nothing else, so it never knows a goal before you have seen it, and nothing in a match, a season or a rating reads it. */
function lrMark(r,tm){ const n=k=>+(r&&r[k])||0, sp=SPORT.id; let v=6; if(r&&r.mk!=null)return r.mk; if(r){
    if(sp==="soccer")v+=r.gk?n("sv")*0.3-n("ga")*0.6+(n("ga")?0:0.2):n("g")*1.2+n("s")*0.12;
    else if(sp==="hockey")v+=r.gk?n("sv")*0.075-n("ga")*0.55:n("g")*1.1+n("a")*0.7+n("s")*0.12;
    else if(sp==="basketball")v+=n("pts")*0.068+n("reb")*0.07+n("ast")*0.12+(n("stl")+n("blk"))*0.2+n("tpm")*0.04-(n("fta")-n("ftm"))*0.12;
    else if(sp==="baseball")v+=r.pit?n("outs")*0.1+n("k")*0.1-n("er")*0.75-n("h")*0.12-n("bb")*0.12:n("h")*0.75+n("hr")*0.9+n("rbi")*0.35+n("bb")*0.3-Math.max(0,n("ab")-n("h"))*0.22;
    else v+=n("att")?(n("py")-n("att")*6.200)*0.012+Math.min(n("att"),30)*0.01+n("ptd")*0.65:0, v+=n("car")?(n("ry")-n("car")*4)*0.035+n("ry")*0.009+n("rtd")*0.8:0, v+=n("rec")*0.05+n("cy")*0.015+n("ctd")*0.8+n("sck")*0.8+n("ints")*1.2+n("pd")*0.3+n("tk")*0.09+n("tfl")*0.25-n("mt")*0.4 }
  return Math.max(3,Math.min(10,Math.round(v*10)/10)) }
function lrChip(v,best){ return `<em class="lrm${best?" top":v>=7.5?" up":v<5.4?" dn":""}" title="${best?"The best on the field so far":"How he is doing, out of ten"}">${v.toFixed(1)}</em>` }
/* everybody who started and has no line yet, with his job */
function lrRest(tm,L){ try{ const R=(SEA.roster&&SEA.roster[tm])||[]; let X=null; try{ X=typeof sportXISlots==="function"?sportXISlots(tm):null }catch(e){} const I=X&&X.men?X.men.map(m=>[m.j,m.lab]).filter(z=>z[0]!=null):POS.map((P,i)=>[i,P.p]), sn=n=>String(n).split(" ").slice(-1)[0], out=new Set(SEA.talent.active(tm).map(e=>e.idx));
  return I.filter(([j])=>R[j]&&!out.has(j)&&(SPORT.id!=="baseball"||!/^(SP|CL|RP)/.test(POS[j%POS.length].p))&&!L.some(r=>r.full?r.full===R[j].n:String(r.nm).split(" ").slice(-1)[0]===sn(R[j].n))).map(([j,l])=>({nm:sn(R[j].n),full:R[j].n,line:String(l||POS[j%POS.length].p).replace(/2$/,""),r:null})) }catch(e){ return [] } }
