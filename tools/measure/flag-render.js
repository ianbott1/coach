/* Ian: a flag, not "Por". Verify in a real browser at 390px that the glyphs RENDER:
   a tag sequence that the platform cannot draw comes out as a black flag plus visible
   letters, which is much wider than a flag that works. Measured, not eyeballed. */
const path=require('path');
const { chromium } = require('playwright');
(async () => {
  const dist=process.env.DIST||'dist';
  const file='file://'+path.resolve(dist,'soccer-coach.html');
  const b=await chromium.launch();
  const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  const errs=[]; pg.on('pageerror',e=>errs.push(String(e.message).slice(0,120)));
  await pg.goto(file,{waitUntil:'load'});
  await pg.waitForTimeout(1200);
  // measure the glyphs directly, in the page's own font stack
  const m=await pg.evaluate(()=>{
    const mk=t=>{ const s=document.createElement('span'); s.className='nattag'; s.setAttribute('data-flag','1');
      s.textContent=t; s.style.position='fixed'; s.style.left='-9999px'; document.body.appendChild(s);
      const r=s.getBoundingClientRect(); const w=r.width, h=r.height; s.remove(); return {w:Math.round(w*10)/10,h:Math.round(h*10)/10} };
    const ENG="\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
    const SCO="\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";
    const WAL="\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}";
    const PT=String.fromCodePoint(0x1F1F5,0x1F1F9), IE=String.fromCodePoint(0x1F1EE,0x1F1EA);
    const BLACK="\u{1F3F4}";
    return {ENG:mk(ENG),SCO:mk(SCO),WAL:mk(WAL),PT:mk(PT),IE:mk(IE),BLACK:mk(BLACK),NIR:mk("NIR")};
  });
  console.log('  rendered width x height at 390px, in the page\'s own styling:');
  Object.keys(m).forEach(k=>console.log('    '+k.padEnd(6)+m[k].w+' x '+m[k].h));
  const pair=m.PT.w, tag=m.ENG.w, black=m.BLACK.w;
  console.log('  a working pair (Portugal) is '+pair+'px');
  console.log('  England\'s tag sequence is '+tag+'px');
  console.log('  a bare black flag alone is '+black+'px');
  const ok=Math.abs(tag-black)<2 || Math.abs(tag-pair)<4;
  console.log('  VERDICT: England '+(ok?'renders as ONE glyph (the tag sequence collapsed, good)':'renders WIDE, so the tags are showing as letters (BAD)'));
  /* width cannot tell England's flag from a plain black flag: both are one glyph. So draw them big and LOOK. */
  await pg.evaluate(()=>{
    const ENG="\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
    const SCO="\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";
    const WAL="\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}";
    const cp=(a,b)=>String.fromCodePoint(a,b);
    const rows=[["ENG",ENG],["SCO",SCO],["WAL",WAL],["NIR","NIR"],["IRL",cp(0x1F1EE,0x1F1EA)],
      ["POR",cp(0x1F1F5,0x1F1F9)],["GER",cp(0x1F1E9,0x1F1EA)],["NED",cp(0x1F1F3,0x1F1F1)],
      ["black flag","\u{1F3F4}"],["USA",cp(0x1F1FA,0x1F1F8)],["JPN",cp(0x1F1EF,0x1F1F5)],["CUW",cp(0x1F1E8,0x1F1FC)]];
    const d=document.createElement("div");
    d.id="flagproof";
    d.setAttribute("style","position:fixed;inset:0;z-index:99999;background:#111;color:#eee;font:16px/1.9 system-ui;padding:10px");
    d.innerHTML=rows.map(r=>`<div><span style="display:inline-block;width:92px;color:#9aa">${r[0]}</span><span style="font-size:30px">${r[1]}</span></div>`).join("");
    document.body.appendChild(d);
  });
  await pg.waitForTimeout(400);
  await pg.screenshot({path:process.env.SHOT||'/tmp/flags.png'});
  console.log('  page errors: '+(errs.length?errs.join(' | '):'none'));
  await b.close();
})();
