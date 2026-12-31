/* The home screen icons, drawn from the site's own icon in src/_head.html: node tools/app-icons.js */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), R=path.join(__dirname,'..');
const svg=decodeURIComponent(/<link rel="icon" href="data:image\/svg\+xml,([^"]*)"/.exec(fs.readFileSync(path.join(R,'src/_head.html'),'utf8'))[1]).replace(/<rect width='72' height='72'[^>]*>/,'');
(async()=>{ const b=await chromium.launch();
 for(const [n,s,k] of [['icon-180',180,1.12],['icon-192',192,1.15],['icon-512',512,1.15],['icon-maskable-512',512,.86]]){ const p=await b.newPage({viewport:{width:s,height:s}});
  await p.setContent(`<body style="margin:0;background:radial-gradient(circle at 50% 38%,#2C3C6E,#10131C 75%);height:${s}px;display:flex;align-items:center;justify-content:center">${svg.replace('<svg ',`<svg width="${s*k}" height="${s*k}" style="overflow:visible;transform:translateY(${s*k*.07}px)" `)}`);
  await p.screenshot({path:path.join(R,'media/app',n+'.png')}); await p.close() }
 await b.close() })();
