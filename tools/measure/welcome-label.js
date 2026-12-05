/* guideWelcome names the advance button inside a sentence about coaching a game ("then <b>Play Oct 1</b> to coach
   it yourself"). Round 137 made advLabel able to return "Pass it over" and "Sim Oct 1", so the note now keeps a
   Play label and falls back to the bare word "Play". That fallback was written on two of the seven buttonLabel
   implementations read, which is not a measurement. This prints, for a fresh solo career in all seven, the label and
   the name the note uses, so the two builds can be compared line for line.
     DIST=<dir> node tools/measure/welcome-label.js */
const path=require('path'); const {load}=require('./../../test/harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const GAMES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Orlando'],
  ['nhl','hockey-coach-pro.html','Vegas'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
for(const [id,f,team] of GAMES){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','advLabel','guideWelcome']});
  A.newDynasty(team,5,'T');
  let lab='',note='';
  try{ lab=strip(A.advLabel()) }catch(e){ lab='(threw: '+e.message+')' }
  try{ note=strip(A.guideWelcome()) }catch(e){ note='(threw: '+e.message+')' }
  // the words the note uses for the button: between "then" and "to coach it yourself"
  const m=/then (.+?) to coach it yourself/.exec(note);
  console.log(`${id}: advLabel "${lab}" | the note says "${m?m[1]:'(not found)'}"`);
}
