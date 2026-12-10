/* Build 2: the clubs of the Europa League and the Conference League.
   Same four fields as EURO_FIELD in 88_euro.js: name, country code, a UEFA-style club coefficient, and the
   country's own coefficient. The club coefficient is the only number that matters to the engine: euroFit
   turns it into a strength per career by least squares against this league's own Elo (correlation 0.957 at
   round 146), so no strength here is chosen by feel and anyone can check a club's number against the real
   table. Clubs that already appear in EURO_FIELD are NOT repeated: a club is in one competition a season,
   and euroEnrol would seat it twice.
   Coefficients lag current form by design, which is the price of a rule anyone can check: a club lately
   returned to Europe reads low. */

/* The Europa League's own field. Strong enough that a fifth-place English club is not favourite. */
const UEL_FIELD=[
  ["Juventus","ITA",1998,144.5],
  ["Sevilla","ESP",1965,144.5],
  ["AC Milan","ITA",1842,144.5],
  ["Olympique Lyonnais","FRA",1826,132.0],
  ["Olympique de Marseille","FRA",1811,132.0],
  ["Eintracht Frankfurt","GER",1795,147.5],
  ["Bayer Leverkusen","GER",1782,147.5],
  ["Lazio","ITA",1761,144.5],
  ["Fiorentina","ITA",1744,144.5],
  ["Real Sociedad","ESP",1733,144.5],
  ["Athletic Bilbao","ESP",1720,144.5],
  ["Ajax","NED",1712,117.0],
  ["Atalanta","ITA",1704,144.5],
  ["Benfica","POR",1690,108.5],
  ["Wolfsburg","GER",1676,147.5],
  ["Braga","POR",1648,108.5],
  ["Rangers","SCO",1631,76.0],
  ["Celtic","SCO",1620,76.0],
  ["Dynamo Kyiv","UKR",1604,73.5],
  ["Red Star Belgrade","SRB",1592,62.0],
  ["Ferencvaros","HUN",1578,61.5],
  ["Hoffenheim","GER",1566,147.5],
  ["Viktoria Plzen","CZE",1554,74.5],
  ["Anderlecht","BEL",1541,84.0],
  ["Twente","NED",1530,117.0],
  ["Gent","BEL",1518,84.0],
  ["Olympiacos","GRE",1506,70.5],
  ["PAOK","GRE",1494,70.5],
  ["Besiktas","TUR",1482,67.5],
  ["Trabzonspor","TUR",1470,67.5],
  ["Young Boys","SUI",1458,69.0],
  ["Basel","SUI",1446,69.0],
  ["Midtjylland","DEN",1434,66.5],
  ["Copenhagen","DEN",1422,66.5],
  ["Nantes","FRA",1410,132.0],
  ["Malmo","SWE",1398,54.0]
];

/* The Conference League: the smallest field, where an English sixth-place side should be a clear favourite
   without the tie being a formality. */
const UECL_FIELD=[
  ["Lugano","SUI",1536,69.0],
  ["Molde","NOR",1512,62.5],
  ["Djurgarden","SWE",1488,54.0],
  ["Nice","FRA",1464,132.0],
  ["Torino","ITA",1440,144.5],
  ["Bologna","ITA",1416,144.5],
  ["Mainz","GER",1392,147.5],
  ["Freiburg","GER",1368,147.5],
  ["Celta Vigo","ESP",1344,144.5],
  ["Rayo Vallecano","ESP",1320,144.5],
  ["Vitoria Guimaraes","POR",1296,108.5],
  ["Rio Ave","POR",1272,108.5],
  ["AZ Alkmaar","NED",1248,117.0],
  ["Utrecht","NED",1224,117.0],
  ["Union Saint-Gilloise","BEL",1200,84.0],
  ["Rapid Vienna","AUT",1176,58.5],
  ["Austria Vienna","AUT",1152,58.5],
  ["Sturm Graz","AUT",1128,58.5],
  ["Legia Warsaw","POL",1104,59.5],
  ["Rakow","POL",1080,59.5],
  ["Dinamo Zagreb","CRO",1056,57.0],
  ["Hajduk Split","CRO",1032,57.0],
  ["Partizan","SRB",1008,62.0],
  ["Ludogorets","BUL",984,47.5],
  ["Steaua Bucharest","ROU",960,45.5],
  ["CFR Cluj","ROU",936,45.5],
  ["Jagiellonia","POL",912,59.5],
  ["Zrinjski","BIH",888,25.5],
  ["Maccabi Tel Aviv","ISR",864,48.0],
  ["Hapoel Beer Sheva","ISR",840,48.0],
  ["APOEL","CYP",816,51.5],
  ["Omonia","CYP",792,51.5],
  ["Lincoln Red Imps","GIB",560,12.0],
  ["The New Saints","WAL",536,16.5],
  ["Shamrock Rovers","IRL",512,26.0],
  ["Larne","NIR",488,15.0]
];

/* Countries the core NAT_NAME map does not hold. Kept here and not in NAT_NAME, because that map also names
   players' nationalities in all seven games, so adding to it would move screens in sports Build 2 is not
   touching. Round 146 did the same for TUR, UKR and AZE. */
const UEL_NAT={SRB:"Serbia",HUN:"Hungary",CZE:"Czechia",GRE:"Greece",BEL:"Belgium",POL:"Poland",
  CRO:"Croatia",BUL:"Bulgaria",ROU:"Romania",SVK:"Slovakia",BIH:"Bosnia",ISR:"Israel",CYP:"Cyprus",
  GIB:"Gibraltar",NIR:"Northern Ireland",SCO:"Scotland",WAL:"Wales",IRL:"Ireland",SWE:"Sweden",
  NED:"Netherlands",POR:"Portugal"};

/* Which competition a club has earned, from the season just finished. This is the piece the design names as
   the one that must be MEASURED rather than assumed: a Conference League the player can never enter is not
   worth its code, and the only way to know is to count how often 24 careers reach each one.
   The rule, in the order real European football applies it:
     - the top four league places: Champions League
     - fifth: Europa League
     - the FA Cup winner: Europa League. If they already qualified by league place, the place passes DOWN to
       the next club not yet qualified, which is why this is a pass over a list and not four ifs.
     - sixth (or seventh, if the cup winner came from the top six): Conference League
   Returns a map of club to "ucl" | "uel" | "uecl". Reads only a finished table and the cup winner, so it can
   be run on any season's record without a season in progress. */
function euro2Qualified(order,cupWinner){
  const out={};
  if(!order||!order.length)return out;
  const place=t=>order.indexOf(t);
  /* the Champions League places first, so the cup winner's pass-down can see them */
  /* FIVE, not four. England gets a fifth Champions League place by coefficient and Build 1 already ships it:
     euroQual banks ord.slice(0,5), the written-down season-one five are five, and the field is 5 English plus
     31 continental. Written as four, a career that finished FIFTH had the Champions League in Build 1 and would
     be moved DOWN to the Europa League by Build 2, which is a regression and not a feature. */
  order.slice(0,5).forEach(t=>{ out[t]="ucl" });
  const taken=()=>Object.keys(out);
  /* the Europa League: fifth place, and the cup winner */
  const next=()=>{ for(let i=0;i<order.length;i++){ if(!out[order[i]])return order[i] } return null };
  if(order[5])out[order[5]]="uel";
  if(cupWinner&&place(cupWinner)>=0){
    if(!out[cupWinner])out[cupWinner]="uel";
    else { const d=next(); if(d)out[d]="uel" }          // already in: the place passes down
  } else { const d=next(); if(d)out[d]="uel" }           // a cup winner outside this league, or none
  /* the Conference League: the best club not yet in anything */
  const c=next(); if(c)out[c]="uecl";
  return out;
}

/* A self-check that runs without the game: the rule has to hold for every shape of cup winner, and the
   pass-down is the part I would get wrong. Run with: node -e "..." over this file, or from a probe. */
function euro2QualSelfCheck(){
  const T=["A","B","C","D","E","F","G","H"];
  const cases=[
    ["cup winner already in the top five","A"],
    ["cup winner is fifth","E"],
    ["cup winner is sixth","F"],
    ["cup winner is well down the table","H"],
    ["no cup winner",null],
    ["cup winner outside this league","Zzz"]
  ];
  const rows=cases.map(([what,w])=>{
    const q=euro2Qualified(T,w);
    const by=c=>T.filter(t=>q[t]===c).join(",");
    const n=Object.keys(q).length;
    return {what:what,ucl:by("ucl"),uel:by("uel"),uecl:by("uecl"),clubs:n,
      ok:(by("ucl")==="A,B,C,D,E")&&by("uel").split(",").length===2&&by("uecl").split(",").length===1&&n===8};
  });
  return rows;
}

/* The fixture key, generalised to three competitions.
   Round 146 keys a fixture's `euro` field two ways: a NUMBER for a league-phase tie (its index in E.fix) and
   the string "ko:<round>:<tie>:<leg>" for a knockout leg. With three competitions a fixture must also say
   WHICH one it belongs to, or every consumer has to guess, and the guess would be wrong exactly once: the
   season a club plays in the Conference League while its record still holds last season's Champions League.
   The shape chosen, and why it is a string in both cases now: "ucl:7" and "ucl:ko:qf:2:1". One parser serves
   both, a fixture is self-describing, and the old number form is still read so a save written by round 146
   keeps working. That last part is the whole reason not to invent a tidier scheme. */
function euro2Key(comp,ix){ return comp+":"+ix }
function euro2KoKey(comp,round,tie,leg){ return comp+":ko:"+round+":"+tie+":"+leg }

/* Returns {comp,kind,ix} for a league-phase tie, or {comp,kind,round,tie,leg} for a knockout leg, or null if
   the value is not a European key at all. A bare number or a bare "ko:..." is round 146's own form and means
   the Champions League, which is the only competition that existed when it was written. */
function euro2Parse(v){
  if(v===undefined||v===null)return null;
  if(typeof v==="number")return {comp:"ucl",kind:"league",ix:v,legacy:true};
  const s=String(v);
  if(s.indexOf("ko:")===0){ const b=s.split(":");
    return {comp:"ucl",kind:"ko",round:b[1],tie:+b[2],leg:+b[3],legacy:true} }
  const b=s.split(":");
  if(b.length<2)return null;
  const comp=b[0];
  if(comp!=="ucl"&&comp!=="uel"&&comp!=="uecl")return null;
  if(b[1]==="ko"){
    if(b.length<5)return null;
    return {comp:comp,kind:"ko",round:b[2],tie:+b[3],leg:+b[4],legacy:false} }
  const ix=+b[1];
  if(!isFinite(ix))return null;
  return {comp:comp,kind:"league",ix:ix,legacy:false};
}

/* The parser's self-check. The legacy cases are the ones that matter: a round 146 save must keep working, and
   a key that is not European at all must come back null rather than a confident wrong answer. */
function euro2ParseSelfCheck(){
  const t=[];
  const eq=(what,got,want)=>t.push({what:what,got:JSON.stringify(got),want:JSON.stringify(want),
    ok:JSON.stringify(got)===JSON.stringify(want)});
  eq("round 146 league-phase number",euro2Parse(7),{comp:"ucl",kind:"league",ix:7,legacy:true});
  eq("round 146 knockout string",euro2Parse("ko:qf:2:1"),{comp:"ucl",kind:"ko",round:"qf",tie:2,leg:1,legacy:true});
  eq("round 146 final",euro2Parse("ko:f:0:0"),{comp:"ucl",kind:"ko",round:"f",tie:0,leg:0,legacy:true});
  eq("new Champions League league phase",euro2Parse(euro2Key("ucl",7)),{comp:"ucl",kind:"league",ix:7,legacy:false});
  eq("new Europa League league phase",euro2Parse(euro2Key("uel",3)),{comp:"uel",kind:"league",ix:3,legacy:false});
  eq("new Conference League knockout",euro2Parse(euro2KoKey("uecl","r16",5,0)),
    {comp:"uecl",kind:"ko",round:"r16",tie:5,leg:0,legacy:false});
  eq("not European at all",euro2Parse("fa:3"),null);
  eq("undefined",euro2Parse(undefined),null);
  eq("a bare word",euro2Parse("ucl"),null);
  return t;
}

/* The three competitions' own identity. Round 146 tags every European night "EUROPE", which is right while
   there is one competition and wrong the moment there are three: a Conference League night calling itself
   EUROPE tells the player nothing about what they are in, and the trophy and history entry would be
   indistinguishable. Each competition gets its own tag, name, short name and the words for lifting it.
   Field sizes follow the real competitions: 36 in the league phase of each, 8 nights for the Champions and
   Europa Leagues and 6 for the Conference League. */
const EURO2_COMPS={
  ucl:{ key:"ucl", tag:"CHAMPIONS", name:"the Champions League", short:"Champions League",
        nights:8, won:"CHAMPIONS OF EUROPE", out:"out of the Champions League", rank:3 },
  uel:{ key:"uel", tag:"EUROPA", name:"the Europa League", short:"Europa League",
        nights:8, won:"EUROPA LEAGUE WINNERS", out:"out of the Europa League", rank:2 },
  uecl:{ key:"uecl", tag:"CONFERENCE", name:"the Conference League", short:"Conference League",
        nights:6, won:"CONFERENCE LEAGUE WINNERS", out:"out of the Conference League", rank:1 }
};

/* The hooks round 146 added to LEAGUE.cup are all per-GAME and default to the old behaviour when a league
   answers null, which is what makes three competitions a generalisation rather than a rewrite. Each of these
   answers from the fixture's own key, so nothing has to look at the season to know what it is showing. */
function euro2CompOf(g){ const p=(g&&g.euro!==undefined)?euro2Parse(g.euro):null;
  return p?(EURO2_COMPS[p.comp]||null):null }
function euro2TagFor(g){ const C=euro2CompOf(g); return C?C.tag:null }
/* C.name carries its own article, so this reads "in the Conference League" and not "in Conference League",
   which is the same fault round 146 fixed as "in the Europe". */
function euro2InPhrase(g){ const C=euro2CompOf(g); return C?("in "+C.name):null }
function euro2ViewLabelFor(g){ const C=euro2CompOf(g); return C?("See the "+C.short+" table"):null }
/* which games the engine may settle: the league phase and both legs may end level, the final is one match.
   Identical in all three competitions, so it reads the parser rather than the competition. */
function euro2KnockFor(g){ const p=(g&&g.euro!==undefined)?euro2Parse(g.euro):null;
  if(!p)return null; return p.kind==="ko"&&p.round==="f" }

function euro2CompsSelfCheck(){
  const t=[]; const eq=(what,got,want)=>t.push({what:what,got:String(got),want:String(want),ok:String(got)===String(want)});
  const lg=c=>({euro:euro2Key(c,3),cup:true});
  const fin=c=>({euro:euro2KoKey(c,"f",0,0),cup:true});
  const leg=c=>({euro:euro2KoKey(c,"qf",1,1),cup:true});
  eq("ucl league tag",euro2TagFor(lg("ucl")),"CHAMPIONS");
  eq("uel league tag",euro2TagFor(lg("uel")),"EUROPA");
  eq("uecl league tag",euro2TagFor(lg("uecl")),"CONFERENCE");
  eq("no tag is longer than round 146's badge can take",
    Math.max.apply(null,Object.keys(EURO2_COMPS).map(k=>EURO2_COMPS[k].tag.length))<=10,"true");
  eq("round 146 key still tags as the Champions League",euro2TagFor({euro:3,cup:true}),"CHAMPIONS");
  eq("uecl phrase",euro2InPhrase(lg("uecl")),"in the Conference League");
  eq("ucl phrase",euro2InPhrase(lg("ucl")),"in the Champions League");
  eq("uel view label",euro2ViewLabelFor(lg("uel")),"See the Europa League table");
  eq("a league-phase night is not a knockout",euro2KnockFor(lg("uel")),"false");
  eq("a second leg is not a knockout either",euro2KnockFor(leg("uel")),"false");
  eq("the final is",euro2KnockFor(fin("uecl")),"true");
  eq("a non-European game answers null",String(euro2KnockFor({cup:true})),"null");
  eq("an FA Cup tie answers null",String(euro2TagFor({cup:true,title:"FA Cup"})),"null");
  return t;
}
