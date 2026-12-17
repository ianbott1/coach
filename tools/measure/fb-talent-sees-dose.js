/* THE CAVEAT THAT COULD OVERTURN EVERYTHING. calibrate.js reads sea.talent.eff(t,w), described there as the
   effective rating "as the game engine reads it". If talent is built from player ratings at career creation and
   then cached, my whole-roster dose landed AFTER it and would show nothing even if ratings matter in normal play.
   That is the classic false negative. Measure it: read talent.eff before and after the dose. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
['football-coach-pro.html','baseball-coach-pro.html'].forEach(page=>{
  const dist=page.indexOf('football')>=0?DIST:'/private/tmp/claude-501/s/085514742691/scratchpad/frozen2';
  try{
    const A=load({file:path.resolve(dist,page),
      expose:['newDynasty','SEA','attrOf','attrKeys','attrGrp','teamRating']});
    A.newDynasty(page.indexOf('football')>=0?'Denver':'Seattle',5,'T');
    const my=A.SEA.userTeam, R=A.SEA.roster[my];
    const eff0=A.SEA.talent?A.SEA.talent.eff(my,1):null;
    const tr0=A.teamRating?A.teamRating(R):null;
    R.forEach(p=>{ if(!p||p.r==null)return;
      const K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p); if(!K.length||!base)return;
      const b4=p.r; p.r=Math.min(99,b4+20); p.at=K.map(k=>base[k]+(p.r-b4)); p.ar=p.r });
    const eff1=A.SEA.talent?A.SEA.talent.eff(my,1):null;
    const tr1=A.teamRating?A.teamRating(R):null;
    console.log('    '+page.replace('-coach-pro.html','')+':');
    console.log('      teamRating        '+(tr0==null?'n/a':(+tr0).toFixed(2))+'  ->  '+(tr1==null?'n/a':(+tr1).toFixed(2)));
    console.log('      talent.eff(my,1)  '+(eff0==null?'n/a':(+eff0).toFixed(2))+'  ->  '+(eff1==null?'n/a':(+eff1).toFixed(2))
      +'   '+(eff0!=null&&eff1!=null&&Math.abs(eff1-eff0)>0.01
        ?'MOVES with the dose, so the engine DOES see it'
        :'DOES NOT MOVE: the dose never reached what the engine reads'));
  }catch(e){ console.log('    '+page+' failed: '+e.message.slice(0,90)) }
});
