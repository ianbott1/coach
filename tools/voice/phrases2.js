/* the analyst's and the host's recordings, from src/core/97_showdata.js: node tools/voice/phrases2.js <A|W> <us|uk> > <work folder>/phrases.json
   Soccer has the British pair, the other games the American one. The key carries the voice ("A:", "W:"), so none can stand in for a line of the commentator's */
const fs=require('fs'),path=require('path'),vm=require('vm'),c={};vm.runInNewContext(['97_showdata.js','97_showdata2.js','97_taledata.js'].map(f=>fs.readFileSync(path.join(__dirname,'../../src/core',f),'utf8')).join(';')+';this.S=SHOWL',c);
const [,,v,ac]=process.argv,out=[],calm=/^(desk\d|adjust|numbers|after|third|corner|jam|card|line|foul|tov|miss|block|face|pick|wide|ice|pp|off|win|free|cross|inc|loss|fd|punt|flag|full|bb|fly|gr|err|[tx][A-Z]\w+|[pr]k[A-Z]\w*)$/;
for(const sp in c.S[v]){ if(sp!=='all'&&(sp==='soccer'||sp==='uk')!==(ac==='uk'))continue; for(const k in c.S[v][sp])c.S[v][sp][k].forEach(t=>out.push({t:v+':'+t,e:v==='W'||calm.test(k)?0:1,l:0,sp:[sp]})) }
process.stdout.write(JSON.stringify(out));
