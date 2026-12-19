#!/usr/bin/env node
/* round 172. Three times now (11 Dec, 13 Dec, 19 Dec) an unattended night has been lost because docs/RESUME.md's
   "Next action" held a question for Ian instead of work. The heartbeat's rule is right: it stops when the next
   action waits on him. The input was wrong each time, and I wrote the input each time, with the memory note in
   place and read. So this check does not depend on me remembering.
     node tools/resume-guard.js          -> exits 1 and says why, if RESUME could stall a night
   Run it before ending any unattended working session, and from the heartbeat if you like. */
const fs=require('fs'), path=require('path');
const P=path.join(__dirname,'..','docs','RESUME.md');
if(!fs.existsSync(P)){ console.log('FAIL docs/RESUME.md is missing'); process.exit(1) }
const text=fs.readFileSync(P,'utf8');
const lines=text.split('\n');

/* The queue: the section that guarantees there is always something to take. */
const qStart=lines.findIndex(l=>/^#+\s*THE UNBLOCKED QUEUE/i.test(l));
let queue=[];
if(qStart>=0){ for(let i=qStart+1;i<lines.length;i++){ const l=lines[i];
    if(/^#+\s/.test(l))break; if(/^\s*[-*]\s+\S/.test(l))queue.push(l.trim()) } }

/* Anything that reads as a question put to Ian rather than work to do. */
const asksIan=(s)=>/\?/.test(s) || /\b(ask|waiting on|waits on|needs?)\s+ian\b/i.test(s) || /\bIan('s)? (call|decision|answer|say-so)\b/i.test(s);

const problems=[];
if(qStart<0)problems.push('there is no "THE UNBLOCKED QUEUE" section, so a heartbeat has nothing to fall back on');
else if(!queue.length)problems.push('"THE UNBLOCKED QUEUE" is empty, so a heartbeat has nothing to take');
else { const bad=queue.filter(asksIan);
  if(bad.length===queue.length)problems.push('every item in the unblocked queue reads as a question for Ian: '+bad[0].slice(0,80)); }

/* "Next action", wherever it is written, must not be a question. */
/* Must be the FIELD, not prose. The first version of this check matched a line of my own write-up that began
   "Next action as a QUESTION FOR IAN", i.e. it fired on the description of the bug instead of the bug. So the
   field has to be followed by a colon, and a line inside a fenced block or a quote does not count. */
const naIdx=lines.findIndex(l=>/^#*\s*\**\s*Next action\s*\**\s*:/i.test(l));
if(naIdx>=0){ const body=[];
  for(let i=naIdx;i<lines.length&&body.length<12;i++){ const l=lines[i];
    if(i>naIdx&&(/^#+\s/.test(l)||/^\s*\**\s*(Done|Running)\b/i.test(l)))break; if(l.trim())body.push(l.trim()) }
  const joined=body.join(' ');
  if(asksIan(joined))problems.push('"Next action" reads as a question for Ian, which is what stalled 11 Dec, 13 Dec and 19 Dec: '+joined.slice(0,90));
}

if(problems.length){ console.log('FAIL RESUME could stall an unattended night:');
  problems.forEach(p=>console.log('  - '+p));
  console.log('  Fix: put questions under "WAITING ON IAN", and leave real work at the top of the queue.');
  process.exit(1); }
console.log(`MATCH RESUME is safe for an unattended night (${queue.length} unblocked item${queue.length===1?'':'s'} in the queue)`);
