/* Names by origin (round 116, engine 29; core 21_nat). Division I men's basketball, 2024-25: 888 international players
   (NCAA, ncaa.org/news/2025/3/18/media-center-march-madness-across-the-world-ncaa-basketballs-global-impact, read Nov 29
   2026): Canada 163, Australia 64, United Kingdom 41, Nigeria 39, France 36; the 2025 tournament field was about 14%
   international, its next countries Serbia and Lithuania. Division I has about 5,400 men (362 programs of about 15: our
   estimate), so the United States about 4,500. The other 545 internationals' countries aren't given: spread over the
   tournament's next countries and Europe's basketball countries by our estimate (marked e). */
LEAGUE.nat={v:29, homeOld:true, home:[["USA",4500],["CAN",163],["GBR",41]],
  pools:{USA:["home"],CAN:["home"],FRA:["fr2","fr2","fa"],AUS:["au2"],NZL:["au2"],GER:["de"],SRB:["sr"],CRO:["sr"],MNE:["sr"],
    CMR:["fa"],COD:["fa"],SEN:["fa"],MLI:["fa"],GBR:["home"],GRE:["el"],LTU:["lt"],ESP:["es"],NGA:["ng"],SSD:["ss"]},
  mix:[["USA",4500],["CAN",163],["AUS",64],["GBR",41],["NGA",39],["FRA",36],
       ["SRB",60],["LTU",50],["ESP",55],["GER",55],["SEN",45],["CMR",40],["GRE",35],["CRO",35],["NZL",30],["MLI",25],["SSD",25],["COD",25],["MNE",20]],   // the last thirteen: e
  real:LEAGUE_REAL_BB()};
function LEAGUE_REAL_BB(){ return new Set(["Moritz Wagner","Hugo González","Sergio Rodríguez","Jaime Fernández","Alberto Díaz","Francisco García",
  "Moussa Cissé","Pape Sy","Cheikh Diallo","Mamadou Ndiaye","Moussa Sow","Moussa Konaté","Emeka Okafor","Chukwuemeka Okafor","Uche Okafor",
  "Luka Babić","Aleksandar Petrović","Stefan Marković","Marko Popović","Mateo Kovačić","Ben White","Callum Wilson","Jamal Lewis","Harry Wilson",
  "Ben Davies","Tom Davies","Jack Harrison","Daniel James","Luke Thomas","Tyler Roberts","Oliver Wood","James Taylor","Tom Jones","Josh Taylor",
  "Daniel Evans","Joe Wilson","Jordan Henderson","Deng Majok","Garang Deng","Garang Kuol","Majok Deng","Kuol Deng","Evan Fournier","Josh Green","Jack White","Harry Brown",
  "James Thompson","Lachlan Smith","Will Smith","Jack Smith","Jack Ryan"]) }
