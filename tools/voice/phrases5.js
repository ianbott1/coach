/* what the two at the desk say on selection day (SEL_SAY, src/college/97_selshow.js): node tools/voice/phrases5.js <cfb-W|cfb-A|ncaab-W|ncaab-A> > <work folder>/phrases.json
   They go in voice/us/desk-<league>.js beside that pair's other lines. Until they are recorded the words are put on the screen. */
const fs=require('fs'),path=require('path'),vm=require('vm'),[lg,v]=process.argv[2].split('-'),s=fs.readFileSync(path.join(__dirname,'../../src/college/97_selshow.js'),'utf8'),i=s.indexOf('const SEL_SAY='),c={};
vm.runInNewContext('this.S='+s.slice(i+14,s.indexOf('\n/* the same line every time',i)).replace(/;\s*$/,''),c);
const out=[];[lg,'all'].forEach(k=>Object.values((c.S[k]||{})[v]||{}).forEach(L=>L.forEach(t=>out.push({t:v+':'+t,e:v==='A'?1:0,l:0,sp:[lg]}))));process.stdout.write(JSON.stringify(out));
