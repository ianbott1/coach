/* Names by origin (round 117, engine 30; core 21_nat). The English pyramid's mix differs by tier: the Premier League's
   men are about a third English, the National League's nearly all from these islands. So a new man's country is drawn
   from the mix of the level he's made at (NAT_LVL, his target rating, set by 26_offseason's nflPlayer):
   - Premier League: English-raised players 35.2% of the minutes in 2025-26 (CIES Football Observatory, "Players origin in
     the English Premier League", football-observatory.com/Players-origin-in-the-English-Premier-League, read Nov 29
     2026); the rest in the proportions of every Premier League player since 1992 by nation (premierleague.com/en/news/
     4353667: France 242, Scotland 218, Ireland 209, Spain 172, Netherlands 155, Wales 135, Brazil 125, Portugal 96, Italy,
     Denmark and Argentina 87, Germany 82 ...).
   - Championship, League One, League Two: FBref's 2024-25 nationality tables (fbref.com/en/comps/10, 15, 16 .../nations):
     the Scots, Welsh, Irish and the rest of the world counted, against squads of about thirty a club. FBref lists only
     some English players, so England's share is the remainder: an estimate (Championship about 35%, League One 64%,
     League Two 73%).
   - The National League and below: no table read; about 80% English, an estimate.
   Surnames are one word (the game's short name is the last word: "de Boer" read as Boer). Countries with no name pool of their own are folded into the nearest (Uruguay and Colombia with Argentina, Belgium with
   the Netherlands, the Caribbean-born with England: a country is read back from the name's pools, so two countries on one
   pool share its names by their weights). Real players' names the pools can draw are kept out (real: the best-known ones, Nov 29 2026). With common English
   names some men will share a name with a real lower-league player, as in any invented pyramid; the list can't hold them all. */
Object.assign(NAT_POOLS,{
  /* round 145: the real European field needs Turkish and Ukrainian names, which no pool had. Without them
     Fenerbahce, Galatasaray, Shakhtar and Sabah would be squadded from the wrong countries entirely. */
  tr:{f:["Mehmet","Mustafa","Ahmet","Ali","Huseyin","Hasan","Ibrahim","Osman","Yusuf","Murat","Omer","Ramazan",
      "Halil","Suleyman","Abdullah","Fatih","Emre","Burak","Serkan","Kerem","Cem","Can","Deniz","Baris","Okan",
      "Volkan","Arda","Caglar","Kaan","Taylan","Umut","Yunus","Berkay","Enes","Tolga","Hakan","Selcuk","Gokhan",
      "Caner","Oguzhan"],
    l:["Yilmaz","Kaya","Demir","Sahin","Celik","Yildiz","Yildirim","Ozturk","Aydin","Ozdemir","Arslan","Dogan",
      "Kilic","Aslan","Cetin","Kara","Koc","Kurt","Ozkan","Simsek","Polat","Korkmaz","Cakir","Erdogan","Gunes",
      "Bulut","Keskin","Avci","Turk","Tekin","Ates","Sezer","Gul","Acar","Bozkurt","Unal","Sen","Toprak","Yavuz",
      "Baran"]},
  ua:{f:["Oleksandr","Andriy","Serhiy","Dmytro","Vitaliy","Mykola","Ivan","Yuriy","Volodymyr","Oleh","Ruslan",
      "Taras","Bohdan","Artem","Maksym","Denys","Yevhen","Roman","Vadym","Pavlo","Ihor","Viktor","Anatoliy",
      "Stanislav","Valeriy","Kostyantyn","Mykhailo","Petro","Vasyl","Danylo"],
    l:["Shevchenko","Kovalenko","Bondarenko","Tkachenko","Kravchenko","Oliynyk","Shevchuk","Koval","Polishchuk",
      "Bondar","Tkachuk","Marchenko","Moroz","Lysenko","Rudenko","Savchenko","Petrenko","Melnyk","Kostenko",
      "Pavlenko","Yaremchuk","Zinchenko","Sydorchuk","Stepanenko","Hutsulyak","Kharatin","Zubkov","Mykhaylichenko",
      "Bezborodko","Chaikovskyi"]},
  en:{f:["Jack","Harry","Oliver","George","Charlie","James","Thomas","William","Joe","Sam","Ben","Tom","Josh","Daniel","Callum","Ryan","Lewis","Matthew","Luke","Adam",
      "Jake","Connor","Liam","Alfie","Archie","Freddie","Max","Kieran","Jordan","Tyler","Nathan","Ethan","Owen","Reece","Bradley","Jamie","Ashley","Lee","Craig","Scott",
      "Dominic","Elliot","Kyle","Dean","Mason","Louie","Theo","Toby","Isaac","Jacob","Zak","Kai","Ollie","Rhys","Aaron","Marcus","Jamal","Tyrese","Kane","Ellis"],
    l:["Smith","Jones","Taylor","Brown","Williams","Wilson","Johnson","Davies","Robinson","Wright","Thompson","Evans","Walker","White","Roberts","Green","Hall","Wood","Jackson","Clarke",
      "Harris","Lewis","Turner","Martin","Cooper","Hill","Ward","Hughes","Moore","Clark","King","Harrison","Lee","Baker","Morgan","Allen","Edwards","Mitchell","Anderson","Parker",
      "Young","Bennett","Watson","Kelly","Carter","Phillips","Shaw","Collins","Bailey","Cook","Richardson","Bell","Marshall","Simpson","Ellis","Chapman","Webb","Mason","Holmes","Barker",
      "Pearson","Lloyd","Hunt","Fletcher","Gray","Dixon","Mills","Atkinson","Burton","Fox","Lawrence","Butler","Hudson","Pearce","Marsh","Holt","Barnes","Field","Rowe","Hart",
      "Booth","Fisher","Sutton","Gibson","Spencer","Kirby","Lambert","Saunders","Ashton","Bradley","Dawson","Hammond","Gill","Kemp","Lowe","Moss","Nash","Payne","Pratt","Riley",
      "Sharp","Slater","Stone","Tucker","Walsh","Whitehead","Wilkinson","Yates","Bolton","Bryant","Dennis","Dodd","Fowler","Gardner","Goodwin","Hargreaves","Haynes","Higgins","Holland","Howard",
      "Jarvis","Kent","Knowles","Lane","Lucas","Marriott","Mellor","Naylor","Norton","Osborne","Palmer","Parsons","Potter","Randall","Rhodes","Sherwood","Stevens","Swift","Thornton","Tyler",
      "Vickers","Wade","Wainwright","Warren","Waters","Weston","Wheeler","Whitaker","Wilde","Winter","Brooks","Bishop","Coates","Crossley","Dunn","Farrell","Garner","Hewitt","Hopkins","Ingram"]},
  sco:{f:["Callum","Ross","Scott","Craig","Lewis","Jamie","Kieran","Fraser","Euan","Lewis","Andrew","Ryan","Liam","Kyle","Greg","Stuart","Calum","Murray","Blair","Grant"],
    l:["McGregor","McLean","Robertson","Campbell","Stewart","Paterson","Ross","Fraser","Hamilton","Graham","Kerr","Cameron","McKenzie","Murray","Reid","Sinclair","Ferguson","Henderson","MacLeod","Crawford",
      "Docherty","McAllister","McKay","Gilmour","Dougall","Lindsay","McPhail","Cunningham","Baird","Munro"]},
  wal:{f:["Rhys","Dylan","Gareth","Owen","Ieuan","Gethin","Cai","Dafydd","Aled","Ryan","Lewis","Joe","Tom","Ben","Jac","Iwan","Tomos","Elis"],
    l:["Jones","Davies","Williams","Evans","Thomas","Roberts","Hughes","Lewis","Morgan","Griffiths","Owen","Jenkins","Price","Lloyd","Rees","Powell","Morris","Pritchard","Vaughan","Parry",
      "Howells","Bevan","Prosser","Llewellyn","Probert","Watkins","Gwynne","Pugh","Bowen","Meredith"]},
  ie:{f:["Sean","Conor","Cian","Darragh","Eoin","Ciaran","Niall","Shane","Padraig","Ronan","Aidan","Dylan","Oisin","Fionn","Killian","Cathal","Declan","Kevin","Mark","Gavin"],
    l:["Murphy","Kelly","O'Brien","Byrne","Ryan","O'Connor","Doyle","McCarthy","Gallagher","Kennedy","Lynch","Quinn","Brennan","Boyle","Dunne","Nolan","Keane","Hegarty","Flanagan","Cullen",
      "Moran","Fitzgerald","O'Neill","Kavanagh","Daly","Duffy","Whelan","Sheridan","Mulligan","Corcoran"]},
  pt:{f:["João","Pedro","Tiago","Rafael","Gonçalo","Diogo","Bruno","Rui","André","Miguel","Lucas","Gabriel","Matheus","Felipe","Vinícius","Thiago","Rodrigo","Gustavo","Caio","Danilo","Igor","Renan"],
    l:["Silva","Santos","Ferreira","Pereira","Oliveira","Costa","Rodrigues","Martins","Sousa","Carvalho","Almeida","Lopes","Gomes","Ribeiro","Moreira","Teixeira","Barbosa","Cardoso","Rocha","Monteiro","Nunes","Batista","Freitas","Araújo","Correia","Pinto"]},
  nl:{f:["Daan","Bram","Thijs","Lars","Ruben","Sem","Jesse","Stijn","Niels","Jordy","Bart","Joris","Teun","Wout","Milan","Koen","Sven","Jelle"],
    l:["Jansen","Bakker","Visser","Smit","Meijer","Mulder","Bos","Vos","Peters","Hendriks","Dekker","Brouwer","Dijkstra","Janssens","Maes","Claes","Wouters","Kuipers","Vermeulen","Willems","Koster","Prins","Huisman","Kok","Veenstra","Postma","Scholten"]},
  it:{f:["Lorenzo","Matteo","Alessandro","Andrea","Federico","Riccardo","Davide","Simone","Luca","Marco","Giacomo","Tommaso","Nicolò","Pietro","Gabriele","Filippo"],
    l:["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","Fabbri","Mancini","Costa","Giordano","Rizzo","Lombardi","Moretti","Barbieri","Fontana"]}
});
LEAGUE.nat={v:30,
  pools:{ENG:["en"],SCO:["sco"],WAL:["wal"],IRL:["ie"],NIR:["ie"],FRA:["fr2"],ESP:["es"],ARG:["es"],BRA:["pt"],POR:["pt"],NED:["nl"],
    GER:["de"],AUT:["de"],SUI:["de","fr2"],DEN:["da"],NOR:["no"],SWE:["sv"],ITA:["it"],NGA:["ng"],GHA:["ng"],SEN:["fa"],CIV:["fa"],CMR:["fa"],COD:["fa"],MLI:["fa"],
    SRB:["sr"],CRO:["sr"],USA:["us"],AUS:["au2"],NZL:["au2"],
    /* round 145, for the real European field: Greek had a pool and no country pointing at it; Belgium splits
       Flemish and French the way the country does; Azerbaijan has no pool of its own and Turkish is the closest
       the game has, which is an approximation and is written down as one. */
    GRE:["el"],BEL:["nl","nl","fr2"],TUR:["tr"],AZE:["tr"],UKR:["ua"],
     /* round 146 Build 2: the Europa and Conference fields bring nine more countries. Three are honest matches
        (Bosnia and Czechia and Poland are Slavic, and the game's "sr" pool already serves Croatia; Cyprus is
        Greek; Romania is Romance, so Italian). Three are APPROXIMATIONS and are written down as such, the way
        round 145 wrote down Azerbaijan: Hungarian is related to nothing the game has, Hebrew likewise, and
        Gibraltar is English with Spanish around it. Bulgaria is Slavic and takes "sr". Without these, 55% of
        such a club's players were named by the fallback rather than by their own country. */
     HUN:["sr"],CZE:["sr"],POL:["sr"],BUL:["sr"],ROU:["it"],BIH:["sr"],ISR:["el"],CYP:["el"],GIB:["en","es"]},
  /* by tier (weights a hundred): see above */
  tiers:{
    PL:[["ENG",36],["SCO",2],["WAL",2],["IRL",2],["FRA",7],["ESP",6],["BRA",6],["POR",5],["NED",7],["ARG",4],["GER",3],["DEN",3],["NOR",2],["SWE",2],["ITA",2],["NGA",2],["SEN",2],["GHA",1],["CIV",1],["CMR",1],["SRB",1],["CRO",1],["USA",1],["AUS",1]],
    CH:[["ENG",37],["SCO",6],["WAL",7],["IRL",9],["NIR",3],["NED",6],["FRA",4],["DEN",3],["AUS",3],["NOR",2],["USA",2],["NGA",2],["SWE",2],["BRA",2],["CIV",2],["ESP",2],["ITA",1],["CRO",1],["POR",1],["GHA",1],["SEN",1],["GER",1],["SRB",1],["CMR",1]],
    L1:[["ENG",66],["SCO",6],["WAL",4],["IRL",5],["NIR",3],["AUS",2],["NGA",2],["USA",1],["SWE",1],["POR",1],["GHA",1],["COD",1],["CIV",1],["FRA",1],["NED",2],["NOR",1],["DEN",1],["SEN",1]],
    L2:[["ENG",77],["IRL",7],["WAL",6],["SCO",3],["NIR",2],["NGA",1],["GHA",1],["CMR",1],["USA",1],["FRA",1]],
    NL:[["ENG",82],["IRL",5],["WAL",5],["SCO",3],["NIR",2],["NGA",1],["FRA",1],["SEN",1]]},
  /* a level (rating) to its tier's mix: the tiers' clubs sit about PL 68, Championship 55, League One 50, League Two 45,
     National League 39 */
  /* round 145: a continental club's squad leans on its own country, so 88_euro sets EURO_MIX around the draw.
     Nothing else sets it, and with it null this reads exactly as it did before. */
  mixAt(){ if(typeof EURO_MIX!=="undefined"&&EURO_MIX)return EURO_MIX;
    const T=LEAGUE.nat.tiers, r=typeof NAT_LVL==="number"?NAT_LVL:null; if(r==null)return null; return r>=62?T.PL:r>=53?T.CH:r>=48?T.L1:r>=42?T.L2:T.NL },
  real:new Set(["Kyle Walker", "Ashley Young", "Luke Shaw", "Joe Hart", "Ben White", "Callum Wilson", "Jack Harrison", "Tom Davies", "Harry Wilson", "Joe Allen", "Ben Davies", "Jack Robinson", "Josh King", "Lewis Cook", "Craig Dawson", "Scott Parker", "Ryan Mason", "Dean Smith", "Scott Brown", "Liam Cooper", "Liam Kelly", "Tom Lawrence", "Connor Roberts", "Jamie Ward", "Jordan Rhodes", "Ben Gibson", "Adam Smith", "Callum Robinson", "Lewis Baker", "Jack Hunt", "Liam Moore", "Jack Marriott", "Sam Field", "James Collins", "Tyler Roberts", "Jordan Thompson", "Ben Marshall", "James Wilson", "Kyle Edwards", "Charlie Taylor", "Jack Simpson", "Max Lowe", "Jordan Clark", "Joe Ward", "Ryan Kent", "Jake Cooper", "Ben Thompson", "Tom Holmes", "Liam Walsh", "Ben Pearson", "Harry Chapman", "Jack Payne", "Joe Mason", "Matthew Lowe", "Ryan Taylor", "Jamie Paterson", "Callum McGregor", "Andrew Robertson", "Lewis Ferguson", "Ross Stewart", "Ryan Fraser", "Greg Docherty", "Liam Lindsay", "Calum Paterson", "Liam Henderson", "Euan Henderson", "Scott Robertson", "Grant Hamilton", "Lewis Morgan", "Ryan Kerr", "Gethin Jones", "Rhys Williams", "Ryan Hughes", "Tom Bradshaw", "Lewis Evans", "Dylan Williams", "Rhys Jones", "Shane Duffy", "Kevin Doyle", "Niall Quinn", "Conor Gallagher", "Mark Kennedy", "Kevin Moran", "Eoin Doyle", "Sean Murphy", "Cian Kavanagh", "Mark Byrne", "Gavin Whelan", "André Silva", "Thiago Silva", "Danilo Pereira", "Diogo Costa", "Rui Silva", "André Gomes", "Rafael Silva", "Bruno Costa", "Pedro Santos", "Rafael Santos", "Tiago Gomes", "Miguel Almeida", "João Pereira", "Bruno Alves", "Pedro Martins", "Rui Costa", "Lucas Silva", "Felipe Santos", "Gabriel Silva", "Danilo Barbosa", "Igor Rocha", "Matheus Pereira", "Gustavo Gomes", "Rodrigo Rocha", "Diogo Silva", "João Silva", "Pedro Pereira", "Bruno Moreira", "Rafael Lopes", "Rodrigo Pinto", "Tiago Silva", "Gonçalo Oliveira", "Andrea Conti", "Marco Rossi", "Matteo Ricci", "Lorenzo Colombo", "Andrea Costa", "Luca Rossi", "Andrea Ricci", "Marco Conti", "Federico Ricci", "Davide Moretti", "Alessandro Romano", "Riccardo Marino", "Simone Romano", "Andrea Rossi", "Davide Bianchi", "Sergio Ramos", "Javier Hernández", "Raúl García", "Marcos Alonso", "Víctor Ruiz", "Luis García", "Jorge Molina", "Alberto Moreno", "Javier Martínez", "Diego López", "Sergio Gómez", "Miguel Gutiérrez", "Álvaro Fernández", "Raúl Jiménez", "Pablo Hernández", "Iván Ramos", "Hugo Torres", "Daniel Gómez", "Mario Gil", "Carlos Martínez", "Juan Torres", "Diego Martínez", "Pablo Martín", "Jorge Sánchez", "Álvaro González", "Iván Alonso", "Óscar García", "Javier Fernández", "Luis Hernández", "Ángel Martín", "Ibrahima Konaté", "Ibrahima Diallo", "Aliou Cissé", "Moussa Konaté", "Cheikh Diallo", "Mamadou Diallo", "Moussa Sow", "Pape Cissé", "Moussa Diop", "Ousmane Diallo", "Abdoulaye Diallo", "Pape Sy", "Mamadou Ndiaye", "Moussa Cissé", "Ibrahima Cissé", "Cheikh Ndiaye", "Moussa Traoré", "Mamadou Sow", "Uche Okafor", "Emeka Okafor", "Chidi Okeke", "Tobi Adeyemi", "Obinna Nwosu", "Femi Balogun"])};
/* the league's mix for natOf (every country any tier draws, at its widest weight) */
LEAGUE.nat.mix=(()=>{ const m={}; Object.values(LEAGUE.nat.tiers).forEach(L=>L.forEach(([c,w])=>{ m[c]=Math.max(m[c]||0,w) })); return Object.keys(m).map(c=>[c,m[c]]) })();
Object.assign(NAT_NAME,{ENG:"England",SCO:"Scotland",WAL:"Wales",IRL:"Ireland",NIR:"Northern Ireland",ESP:"Spain",ARG:"Argentina",BRA:"Brazil",POR:"Portugal",NED:"Netherlands",
  ITA:"Italy",GHA:"Ghana",CIV:"Côte d'Ivoire",JAM:"Jamaica"});
