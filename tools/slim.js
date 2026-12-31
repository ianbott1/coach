/* The pages people download, made from the pages the tests ran (31 December 2026): node tools/slim.js <dir> <page.html ...>
   build.py site runs it on dist/site; dist/*.html stay whole, one file each, which is what the tests and test builds use.
   1. The comments and the spare spaces come out of the script (every token stays as it was written, and in its order; that is
      read back and checked on every build).
   2. The data only a match needs (heads, faces, crowd recordings, real men's runs) goes to data/<name>-<hash>.js, fetched as
      soon as the title is up. Something that needs it sooner gets it on the spot (a request that waits), so nothing is ever
      drawn differently for being early. If it can't be had at all, the flat picture and the made crowd stand in, as they
      already did for a device without them.
   Old data files must stay published for a while: a page a browser kept asks for the names it was built with. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'), acorn=require('./vendor/acorn.js');
const [,,dir,...files]=process.argv, data=path.join(dir,'data');
fs.rmSync(data,{recursive:true,force:true}); fs.mkdirSync(data,{recursive:true});
const SHARED=['M3FD','M3HD','CROWD_FX'], OWN=['CROWD_SND','BBRD'];
/* in the page, before the game: small, plain and without the bare script tag the tests look for */
const loader=(list)=>`<script data-heavy>
var HV={in:false,d:{},f:${JSON.stringify(list)},t:0,
 put:function(o){ for(var k in o)HV.d[k]=o[k]; for(var k in HV.d)if(k!=="SCRD_R")Object.defineProperty(window,k,{value:HV.d[k],writable:true,configurable:true}); if(HV.n.every(function(k){ return k in HV.d })&&!HV.in){ HV.in=true; try{ m3TitleMount() }catch(e){} } },
 get:function(k){ if(!(k in HV.d)&&Date.now()-HV.t>4000){ for(var i=0;i<HV.f.length;i++){ if(HV.f[i].k.indexOf(k)<0)continue; try{ var x=new XMLHttpRequest(); x.open("GET",HV.f[i].u,false); x.send(); if(x.status===200)(0,eval)(x.responseText); else HV.t=Date.now() }catch(e){ HV.t=Date.now() } } } return HV.d[k] },
 go:function(n){ HV.f.forEach(function(f){ if(f.k.every(function(k){ return k in HV.d }))return; var s=document.createElement("script"); s.src=f.u; s.async=true; s.onerror=function(){ s.remove(); if(n<6)setTimeout(function(){ HV.go(n+1) },2000<<n) }; document.head.appendChild(s) }) }};
HV.n=[].concat.apply([],HV.f.map(function(f){ return f.k }));
HV.n.forEach(function(k){ if(k!=="SCRD_R")Object.defineProperty(window,k,{get:function(){ return HV.get(k) },configurable:true}) });
if(location.protocol==="file:")HV.f.forEach(function(f){ document.write('<script src="'+f.u+'"><\\/script>') });
else addEventListener("load",function(){ setTimeout(function(){ HV.go(0) },50) });
</script>`;
const write=(name,keys,o,note)=>{ const js=`${note||''}HV.put({${keys.map(k=>k+':'+o[k]).join(',\n')}});\n`, u='data/'+name+'-'+crypto.createHash('sha1').update(js).digest('hex').slice(0,8)+'.js'; fs.writeFileSync(path.join(dir,u),js); return {u,k:keys} };
/* the code without its comments: between two tokens stays a line break where there was one, a space where two words would
   run together, and otherwise nothing */
const toks=js=>{ const T=[]; acorn.parse(js,{ecmaVersion:2024,onToken:t=>{ T.push([t.start,t.end]) }}); return T.filter(t=>t[1]>t[0]) };
const strip=js=>{ const T=toks(js), O=[]; let e=0; for(const [a,b] of T){ const g=js.slice(e,a); if(g&&e){ if(/[\n\r\u2028\u2029]/.test(g))O.push('\n'); else if(/[\w$\u0080-\uffff+\-\/<.]$/.test(js[e-1])&&/^[\w$\u0080-\uffff+\-\/!.\\#]/.test(js.slice(a,a+1)))O.push(' ') } O.push(js.slice(a,b)); e=b }
  const o=O.join('');
  const U=toks(o); if(U.length!==T.length)throw new Error('strip: '+T.length+' tokens became '+U.length); for(let i=0;i<T.length;i++)if(js.slice(T[i][0],T[i][1])!==o.slice(U[i][0],U[i][1]))throw new Error('strip: token '+i+' changed'); return o };
let tot=[0,0]; const zlib=require('zlib'), gz=s=>zlib.gzipSync(s).length;
for(const f of files){ const p=path.join(dir,f), s=fs.readFileSync(p,'utf8'), i=s.indexOf('<script>'), j=s.indexOf('</script>',i); if(i<0||j<0)throw new Error(f+': no game script');
  let js=s.slice(i+8,j); const o={}, notes={};
  for(const k of SHARED.concat(OWN)){ const at=js.indexOf('\nconst '+k+'='); if(at<0){ if(k==='BBRD')continue; throw new Error(f+': '+k+' not found') }
    /* the object runs to the first "};" at the end of a line; it is data, and it is read back below to be sure */
    const a=at+7+k.length+1, e=js.indexOf('};\n',a)+1; o[k]=js.slice(a,e); const v=new Function('return '+o[k])(); if(!v||!Object.keys(v).length)throw new Error(f+': '+k+' read badly');
    const c=js.lastIndexOf('/*',at); if(js.slice(c,at).trimEnd().endsWith('*/'))notes[k]=js.slice(c,at).trim()+'\n'; js=js.slice(0,at+1)+js.slice(e+1) }
  const note=ks=>ks.map(k=>notes[k]||'').join(''), list=[write('men',SHARED,o,note(SHARED))], own=OWN.filter(k=>o[k]);
  const m=/\nconst SCRD=\{[\s\S]*?\nR:("[A-Za-z0-9+/=]+")\};\n/.exec(js); let lic='';
  if(m){ const c=js.lastIndexOf('/*',m.index); lic=js.slice(c,m.index).trim()+'\n'; if(!/MIT License/.test(lic))throw new Error('SCRD: licence not found'); o.SCRD_R=m[1]; own.push('SCRD_R'); js=js.replace(m[1]+'};','0,get R(){ return HV.get("SCRD_R")||"A".repeat('+(m[1].length-2)+') }};').replace('\nR:0,get R','\nget R') }
  else if(/\nconst SCRD=/.test(js))throw new Error('SCRD: not the shape expected');
  list.push(write('sport',own,o,note(own)+lic));
  js=lic+strip(js);
  if(/<\/script/i.test(js))throw new Error(f+': a script end tag inside the script'); const id=/const BUILD_ID="[0-9a-f]+"/; if(!id.test(js))throw new Error(f+': build stamp lost');
  const out=s.slice(0,i)+loader(list)+'<script>'+js+'</script>'+s.slice(j+9); fs.writeFileSync(p,out); const A=gz(s), B=gz(out); tot[0]+=A; tot[1]+=B; console.log('slim: '+f+' '+(A>>10)+' KB sent -> '+(B>>10)+' KB, then '+list.map(l=>(gz(fs.readFileSync(path.join(dir,l.u)))>>10)+' KB').join(' + ')) }
console.log('slim: all '+(tot[0]>>10)+' KB -> '+(tot[1]>>10)+' KB');
