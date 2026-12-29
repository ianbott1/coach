/* a built page's script in node with an eval of its own (golden.js's loader): evalPage(file) gives (code)=>result */
const fs=require('fs'), path=require('path'), os=require('os');
exports.evalPage=file=>{ const T=path.join(__dirname,'..','test'), src=fs.readFileSync(path.join(T,'golden.js'),'utf8'), m={exports:{}};
  new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(n=>n[0]==='.'?require(path.resolve(T,n)):require(n),m);
  const s=fs.readFileSync(file,'utf8').split('<script>'), js=s[1].split('</script>'); js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>(0,eval)?eval(c):0;\n';
  const tmp=path.join(os.tmpdir(),'evp-'+process.pid+'-'+Date.now()+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>')); m.exports.load(tmp); fs.unlinkSync(tmp); return globalThis.__ev };
