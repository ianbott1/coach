/* ============ league: pro football ============ */
/* Thirty-two franchises, named by city, in eight divisions of four. Players
   are fictional. The structure is the real league's: a 17-game schedule over
   18 weeks built by the league's rotation formula, fourteen playoff teams,
   a draft run in reverse order of finish, contracts and a salary cap. */
const LEAGUE={
  id:"nfl",
  rankAll:true,                                 // a power ranking numbers every team
  name:"Pro Football",

  /* [franchise, starting strength, division] */
  teams:[
["Buffalo",1761,"AE"],["Miami",1670,"AE"],["New England",1684,"AE"],["NY Jets",1628,"AE"],
["Baltimore",1768,"AN"],["Cincinnati",1691,"AN"],["Cleveland",1628,"AN"],["Pittsburgh",1691,"AN"],
["Houston",1712,"AS"],["Indianapolis",1677,"AS"],["Jacksonville",1684,"AS"],["Tennessee",1614,"AS"],
["Denver",1726,"AW"],["Kansas City",1747,"AW"],["Las Vegas",1621,"AW"],["LA Chargers",1719,"AW"],
["Dallas",1670,"NE"],["NY Giants",1628,"NE"],["Philadelphia",1775,"NE"],["Washington",1698,"NE"],
["Chicago",1691,"NN"],["Detroit",1761,"NN"],["Green Bay",1733,"NN"],["Minnesota",1712,"NN"],
["Atlanta",1663,"NS"],["Carolina",1642,"NS"],["New Orleans",1621,"NS"],["Tampa Bay",1712,"NS"],
["Arizona",1649,"NW"],["LA Rams",1740,"NW"],["San Francisco",1726,"NW"],["Seattle",1733,"NW"]
  ],

  colors:{"Buffalo":"#00338D","Miami":"#008E97","New England":"#002244","NY Jets":"#125740",
    "Baltimore":"#241773","Cincinnati":"#FB4F14","Cleveland":"#FF3C00","Pittsburgh":"#FFB612",
    "Houston":"#03202F","Indianapolis":"#002C5F","Jacksonville":"#006778","Tennessee":"#4B92DB",
    "Denver":"#FB4F14","Kansas City":"#E31837","Las Vegas":"#A5ACAF","LA Chargers":"#0080C6",
    "Dallas":"#003594","NY Giants":"#0B2265","Philadelphia":"#004C54","Washington":"#5A1414",
    "Chicago":"#0B162A","Detroit":"#0076B6","Green Bay":"#203731","Minnesota":"#4F2683",
    "Atlanta":"#A71930","Carolina":"#0085CA","New Orleans":"#D3BC8D","Tampa Bay":"#D50A0A",
    "Arizona":"#97233F","LA Rams":"#003594","San Francisco":"#AA0000","Seattle":"#69BE28"},

  conf:{
    names:{AE:"AFC East",AN:"AFC North",AS:"AFC South",AW:"AFC West",
           NE:"NFC East",NN:"NFC North",NS:"NFC South",NW:"NFC West"},
    order:["AE","AN","AS","AW","NE","NN","NS","NW"],
    display:["AE","AN","AS","AW","NE","NN","NS","NW"],
    autoBidPool:[],
    divisions:{},                              // a division is already the group
    /* the two conferences, each four divisions */
    sides:{AFC:["AE","AN","AS","AW"], NFC:["NE","NN","NS","NW"]}
  },

  /* 18 weeks, 17 games, one bye each */
  weeks:18,

  /* round 172 (Grokbot: "A big game is next" fired almost every week from week 12). Pro football was the only pro
     league that never got this number, so weekWeight (99_app.js:4487) fell through to RANK_TOP, the college 25, and
     called 25 of 32 clubs a top team. Measured on the published build, Kansas City 2026: the big-game stop fired on
     16 of its 17 games, all of them on "a top-25 opponent". The other pro leagues set 5 over 82 and 162 games; the
     comment at 4495 says the pros should get the top ten, and 17 games is too few for 5 to be met often.
     rankTop is deliberately NOT set here: RANK_TOP also prints the rank numbers across every screen. */
  bigTop:10,
  dates:["Sep 10","Sep 17","Sep 24","Oct 1","Oct 8","Oct 15","Oct 22","Oct 29","Nov 5",
    "Nov 12","Nov 19","Nov 26","Dec 3","Dec 10","Dec 17","Dec 24","Dec 31","Jan 7"],

  classes:[],                                  // players have ages, not class years
  classTag:c=>"Age "+c,

  bowls:[],
  /* where drafted players played in college, for flavour */
  draftTeams:["Alabama","Georgia","Ohio State","Michigan","LSU","Texas","Oregon","USC",
    "Clemson","Penn State","Notre Dame","Florida","Oklahoma","Tennessee","Miami","Washington",
    "Iowa","Wisconsin","Utah","Auburn","Florida State","Texas A&M","TCU","Kansas State",
    "Missouri","Ole Miss","South Carolina","Arizona State","Boise State","Toledo","Tulane","Houston"],

  awards:{mvp:"MVP",
    /* MVP voters care about quarterbacks above everything */
    weights:{QB:2.2,RB:1.05,WR:0.95,WR2:0.35,OT:0.15,TE:0.35,OG:0.15,C:0.15,EDGE:0.8,DT:0.35,LB:0.35,CB:0.4,S:0.3},
    /* the MVP race compares each player with his position; this is the voters' premium on top */
    premium:{QB:+((typeof process!=="undefined"&&process.env&&process.env.QBP)||1.12),RB:1,WR:0.97,EDGE:0.95,WR2:0.8,CB:0.85,S:0.8,LB:0.8,DT:0.8,OT:0.6,TE:0.85,OG:0.6,C:0.6},
    /* engine 26: grouped by the slot he played (86_awards), the backs' scale is wider than the passers'; a quarterback
       has won the AP MVP in 21 of the 25 seasons since 2000, a back the other four */
    premium26:{QB:1.12,RB:0.93,WR:0.9,EDGE:0.88,WR2:0.75,CB:0.8,S:0.75,LB:0.75,DT:0.75,OT:0.55,TE:0.75,OG:0.5,C:0.5}},

  tuning:{wpK:{safe:257,balanced:300,aggressive:393}, softDrive:[100,0.5], softWp:[100,0.5],   /* round 39: gapScale 2.2 -> 1.6 and a big mismatch softened past 100: favourites 73.5% -> 66% (NFL ~66%), margin 14.0 -> 11.9, best records 13-16 over 16 seasons (17-0 before), top chance shown ~94%; refit 210 -> 300, the plans in proportion */   /* the engine's own win chance per rating gap, by your gameplan (measured Nov 2026: p=1/(1+10^(-gap/k))) */
    wpK14:{safe:265,balanced:309,aggressive:405},
    get wpK25(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.99998?{safe:187,balanced:218,aggressive:285}:{safe:249,balanced:290,aggressive:380} },   // engine 25 (review round): with gap25 1.2 (below), refit on 80 seasons (22,800 games, test/realism.js + likelihood, k 288 best); the plans in proportion to wpK14
    get gap25(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.99998?1.6:1.2 },   /* 60.99998: 1.6: clubs still finished too close together (a spread of 2.8 wins; the real league's 3.4 to 3.6) */   /* engine 25 (review round): a rating gap counts 1.2 of itself on a drive (core gapScale25). Pro football played too even: favourites won 64.4% (NFL ~66%), wins sd 2.7 (2024: 3.65), home 52.3% (2024: 53.3%); now 65.7%, 2.9, 53.1%, margin 11.5 -> 11.8 */
     hfa:20, drives:10, gapScale:1.6, gameState:true, fb14g:0.962,
     /* round 154 (engine 54): the NFL overtime. A kickoff starts it, the other side is guaranteed its possession
        (only a safety ends it sooner) and then it is sudden death. otTie would allow the ten-minute regular-season
        tie and is OFF, because core cannot record a level game outside soccer: see FB_OT_TIE in football/50_drives. */
     otStyle:"pro", otTie:true},   // round 91 (engine 14): scoring held where it was once computer clubs pick plans                  // less home field than on campus; fewer, longer drives
  venues:{"Seattle":10,"Kansas City":9,"Green Bay":9,"Buffalo":8,"Denver":8,"Philadelphia":7,
    "New Orleans":7,"Baltimore":6,"Pittsburgh":6,"Minnesota":5,"LA Chargers":-6,"LA Rams":-4,
    "Las Vegas":-3,"Jacksonville":-2,"Tampa Bay":-2,"Arizona":-2},

  schedule:{games:17},

  playoff:{size:14, perSide:7, byes:1},

  /* the baby owl, suited up for the pros */
  art:{owlExtra:`
      <!-- pro: a helmet. Shell over the crown, ear tufts through it, a centre
           stripe, an ear hole each side and a face mask below the eyes. -->
      <path d="M18.6 22 C17.6 10.8 25.4 3.2 36 3.2 C46.6 3.2 54.4 10.8 53.4 22
               C50.8 17.6 44.6 14.6 36 14.6 C27.4 14.6 21.2 17.6 18.6 22 Z" fill="#3A6FB8"/>
      <path d="M33.6 3.4 C34.4 3.25 35.2 3.2 36 3.2 C36.8 3.2 37.6 3.25 38.4 3.4 L38.4 14.7 L33.6 14.7 Z" fill="#F2F2F2"/>
      <circle cx="19.6" cy="22.6" r="2.3" fill="#3A6FB8"/>
      <circle cx="52.4" cy="22.6" r="2.3" fill="#3A6FB8"/>
      <circle cx="19.6" cy="22.6" r="0.9" fill="#14171F"/>
      <circle cx="52.4" cy="22.6" r="0.9" fill="#14171F"/>
      <path d="M20.6 24.8 C24.6 31.6 30 33.6 36 33.6 C42 33.6 47.4 31.6 51.4 24.8" fill="none" stroke="#C9CDD6" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M24.4 29.6 C28 31.4 31.6 31.9 36 31.9 C40.4 31.9 44 31.4 47.6 29.6" fill="none" stroke="#C9CDD6" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M31 30.9 V33.3 M41 30.9 V33.3" stroke="#C9CDD6" stroke-width="1.3" stroke-linecap="round"/>
      <!-- the tufts come through the shell -->
      <path d="M24 14 C22.6 7.6 24 4.8 26.4 4.2 C28.5 6.9 30 10 30.8 12.9 Z" fill="#C98A63"/>
      <path d="M48 14 C49.4 7.6 48 4.8 45.6 4.2 C43.5 6.9 42 10 41.2 12.9 Z" fill="#C98A63"/>`},

  text:{groupWord:"DIVISION",unit:"team",
    rankedWin:["A win over one of the league's best. That tells you something.","Beat a good team. That's how contenders are made.","A statement win over a real team."],
    badLoss:["That's a loss you can't afford in this league.","Beaten by a team you should handle. It will cost you in the standings.","The kind of loss that decides tiebreakers."],
    champions:"Super Bowl champions",
    org:"Franchise", orgs:"teams", group:"Division", rank:"Power rank",   // by strength, not record (Muse: #21 for a team 15th by record)
    groupShort:"Div",
    standingsNote:`<div class="note">Overall record, then division record. Amber marks the division leader.
      <b>z</b> clinched the bye &middot; <b>y</b> clinched the division &middot; <b>x</b> clinched
      a playoff spot &middot; <b>e</b> eliminated.</div>`,
    ranking:"the rankings", top:"the rankings", entered:"Up to No. ", dropped:"Out of the rankings",
    orgNote:base=>`Franchise strength is the slow-moving baseline &mdash; ownership, facilities,
      front office. Measured against where each franchise stood in ${base}.`,
    pickIntro:"Every franchise is a different job with different expectations. Win with a contender and it's what they pay you for; win with a rebuild and you'll have your pick of the jobs.",
    tagline:"Build a franchise. Win it all.",
    gameName:"Crunch Time Coach: Pro Football", eyebrow:"Pro",
    site:"Crunch Time Coach: crunchtimecoach.com",
    tiers:[
      {max:5,  l:"Contender",  d:"The roster is built to win now. Anything short of a deep run is a failure.",c:"flag"},
      {max:12, l:"Playoff team",d:"Get in, win a game in January, and keep the owner happy.",c:"sod"},
      {max:20, l:"Middle of the pack",d:"Win the close ones and sneak into a wild card spot. A good place to learn.",c:"turf",rec:true},
      {max:27, l:"Rebuild",    d:"Draft well, spend wisely, and show progress. Eight wins would be a statement.",c:"vote"},
      {max:99, l:"Start over", d:"The bottom of the league. Six wins would be real movement.",c:"muted"}
    ],
    intro:[
      {h:"The job is yours until it isn't",
       b:"You have a record, a franchise, and an owner who is watching. Miss expectations two "+
         "years running and you're fired \u2014 then you pick from whatever will still take you."},
      {h:"Two decisions that matter",
       b:"<b>Every week</b> you set a gameplan. Playing it safe protects a lead; taking risks is "+
         "how an underdog steals a game. <b>Every offseason</b> you decide who to re-sign, how "+
         "to spend in free agency, and how to draft \u2014 all under a hard salary cap."},
      {h:"Everything carries over",
       b:"Players age: they improve into their late twenties and decline after thirty. "+
         "Contracts run out. The worst teams pick first in the draft. Your career record "+
         "follows you wherever you go next."}
    ],
    glossary:[
      ["Franchise strength","The slow-moving baseline of an organisation \u2014 ownership, facilities, "+
       "reputation. It moves over years and sets what's expected of you."],
      ["Rating (player)","0\u201399 scale. A starter's rating drives how much he's worth to the team. "+
       "Quarterbacks matter far more than safeties, and are paid like it."],
      ["Age","Players improve until about 27, hold for a few years, and decline after 30. "+
       "Quarterbacks last longer."],
      ["Salary cap","A hard limit on what you pay the players who matter. Stars are expensive; "+
       "rookie contracts are the cheapest good players in the league."],
      ["Chance to win","The game's own chance, before it starts, from the strengths it will be played with: your lineup and injuries, featuring, staff and home field. Your gameplan is in it too: a plan that suits your roster, or a risky one when you're the underdog, raises it, and one that doesn't lowers it, so it moves as you try the plans (the plan rows say which suits you). The result card judges the choice."],
      ["Replays (on the result card)","After a call, the rest of the game is replayed many times with each option. Each option's percentage is its own win rate from that moment, so the figures don't add up to 100: 62% and 55% means going for it won 62% of its replays and the kick won 55% of its own."],   // Muse: a card's pair summed to 162%
      ["Hot seat","Measured against your franchise's own expectations, not raw wins."],
      ["Reputation","What other front offices think of you. It decides which jobs open up when "+
       "you're fired."]
    ]
  }
};

/* Round 153, engine 53: weather. Zones are one letter per city (core 16_weather.js): N cold north, M mild,
   S warm south, D desert, W wet maritime, C dry continental. Roofed grounds get no weather at all, which is
   why the dome list is separate rather than a zone. */
/* Round 154: the ten-minute regular-season tie. LEAGUE.ties says only that a level score stands (core
   80_season.js:287); none of soccer's settlement comes with it. A tie is kept in sea.drw, outside the won-lost
   record, so the record needs its third column here and the tiebreakers need to count a tie as half a win
   (85_postseason _tb). Measured: about 20 of 188 overtimes, which is half a percent of all games, the real rate. */
LEAGUE.ties=true;
LEAGUE.recText=function(t,sea,r){ const R=r||(sea.regRec||sea.rec)[t]||[0,0], d=(sea.drw&&sea.drw[t])||0;
  return d?`${R[0]}-${R[1]}-${d}`:`${R[0]}-${R[1]}` };
LEAGUE.outdoor=true;
LEAGUE.domes=["Minnesota","Detroit","New Orleans","Atlanta","Houston","Dallas","Arizona","Las Vegas","Indianapolis","LA Chargers","LA Rams"];
LEAGUE.climate={
  "Buffalo":"N","New England":"N","Cleveland":"N","Pittsburgh":"N","Chicago":"N","Green Bay":"N",
  "NY Jets":"M","NY Giants":"M","Philadelphia":"M","Washington":"M","Baltimore":"M","Cincinnati":"M",
  "Kansas City":"M","Tennessee":"M","Carolina":"M",
  "Miami":"S","Jacksonville":"S","Tampa Bay":"S",
  "Denver":"C","Seattle":"W","San Francisco":"W" };
