/* every line one of the eight reporters says in the press room: node tools/voice/phrases4.js <0 to 7> > <work folder>/phrases.json. The same words for America (voice/us/press-<n>.js) and for soccer's British voices (voice/press-<n>.js) */
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'../../src/core/93_press.js'),'utf8'),n=+process.argv[2],o=new Set();
for(const m of s.matchAll(/\bql?:"((?:[^"\\]|\\.)*)"/g))o.add(JSON.parse('"'+m[1]+'"'));
const [,c,t]=/const PC_CALL=(\[.*?\]), PC_TA=(\{.*?\]\});/.exec(s),C=eval(c),A=eval('('+t+')');
const L=[...o].map(x=>({t:`P${n}:${x}`,k:'ask'})).concat(C.map(x=>({t:`P${n}:${x}`,k:'call',e:2})),[...new Set(Object.values(A).flat())].map(x=>({t:`P${n}:${x}`,k:'after'})));
process.stdout.write(JSON.stringify(L));
