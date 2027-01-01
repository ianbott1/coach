/* 31 December 2026: "Call every play" changed while a call is waiting, in the middle of a possession: the match finishes, and played again from what is saved (a reload) it is the same match.
     node test/fb-every-press.js [page.html] [games]     DIST=<dir>     last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path'),os=require('os');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8'),m={exports:{}};
new Function('require','module','__dirname',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m,__dirname);
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), ONE=process.argv[2], G=+(process.argv[3]||3); let fail=0;
for(const [pg,tm] of [['football-coach.html','Alabama'],['football-coach-pro.html','Denver']]){ if(ONE&&ONE!==pg)continue;
  const s=fs.readFileSync(path.join(DIST,pg),'utf8').split('<script>'), js=s[1].split('</script>'), t=path.join(os.tmpdir(),'fbep-'+process.pid+'.html');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n'; fs.writeFileSync(t,s[0]+'<script>'+js.join('</script>')); m.exports.load(t); fs.unlinkSync(t); const ev=globalThis.__ev;
  for(const [from,to] of [['none','both'],['both','none'],['off','def'],['def','off']]){ ev(`newDynasty(${JSON.stringify(tm)},5,"T");S.watchMode="always";S.highlights="full"`); let n=0, same=0, pressed=0, tries=0; const ex=[];
    for(let i=0;i<40&&n<G;i++){ ev(`S.snapPref=${JSON.stringify(from)};try{doAdvance()}catch(e){}`); if(!ev('!!live'))continue; if(++tries>G*4)break; n++;
      const r=JSON.parse(ev(`(function(){ const at=${from==="none"?1+n%2:3+n*4}; let k=0,q=0,p=0; const o={};
        try{ while(live&&!live.done&&k++<5000){ if(live.ask){ if(!p&&++q>=at){ const A=live.ask; live.ask=null; live.askPend={r:{ask:A}}; const b=live.pm.length; setActMidGame("snaps:${to}"); p=live.pm.length>b?1:0; live.askPend=null; live.ask=A }
            const d=live.ask.dp; answerLive(d.every?(d.opts[k%Math.max(1,d.opts.length)]||["auto"])[0]:d.opts[0][0]); continue }
          if(live.timer){clearTimeout(live.timer);live.timer=null} live.pb=null; liveTick() } }catch(e){ o.err=String(e) }
        o.p=p; if(!live||!live.done&&!o.err){ o.err="never finished" } if(!live)return JSON.stringify(o);
        const C=(S.calls[live.ckey]||[]).slice(), pm=((S.planMid||{})[live.ckey]||[]).map(x=>x.slice()), a=live.args.slice(); a[a.length-1]=pm; o.live=live.drives.map(d=>d.kind+d.h+"-"+d.a).join();
        try{ const e=makeLiveGame(new RNG(liveSeed(live.step)),...a); e.plog=true; const D=[]; let ri=0, z=0, r; while(z++<5000){ r=e.next(); if(r.done){ (r.drives||[]).slice(D.length).forEach(d=>D.push(d)); break } if(r.ask){ if(ri>=C.length){ o.more=1; break } e.reply(C[ri++]); continue } if(r.drive)D.push(r.drive) } o.again=D.map(d=>d.kind+d.h+"-"+d.a).join(); o.left=C.length-ri }catch(e){ o.err2=String(e) }
        return JSON.stringify(o) })()`));
      if(!r.p&&!r.err){ n--; ev('try{live=null}catch(e){}'); continue } /* no call came: another game */ if(r.p)pressed++; if(!r.err&&!r.err2&&!r.more&&!r.left&&r.live&&r.live===r.again)same++; else if(ex.length<2)ex.push(r.err||r.err2||(r.more?'asks more than was answered':r.left?r.left+' answers left over':'another match')); ev('try{live=null}catch(e){}') }
    const ok=n===G&&pressed===n&&same===n; if(!ok)fail++; console.log(`${ok?'ok  ':'FAIL'} ${pg} ${from} to ${to}: ${n} games, pressed in ${pressed}, finished and the same again ${same}${ex.length?' ('+ex.join('; ')+')':''}`) } }
console.log(fail?'MISMATCH '+fail:'MATCH the change is kept as it was played'); process.exit(fail?1:0);
