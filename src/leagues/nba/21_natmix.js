/* Names by origin (round 116, engine 29; core 21_nat). The NBA's 2025-26 opening-night rosters: a record 135
   international players (NBA communications, pr.nba.com/international-players-2025-26-nba-rosters, read Nov 29 2026):
   Canada 23, France 19, Australia 13, Germany 7, Serbia 6, Cameroon 4, United Kingdom 4, Bahamas, Croatia, DR Congo,
   Greece, Lithuania and Switzerland 3 each, Belgium, Dominican Republic, Nigeria, Senegal, South Sudan, Spain 2 each and
   one each from fifteen more. The release gives no roster total: about 530 (30 clubs of 15 plus two-way deals) is our
   estimate, so the United States about 395. Countries with one man are folded into the nearest pool (Montenegro and
   Bosnia with Serbia, Guinea and Mali with Senegal, New Zealand with Australia); the rest of the ones are left out.
   Americans, Canadians, Britons, Bahamians and Jamaicans keep the game's own name lists ("home": an English pool drew real
   NBA names, George Hill, Joe Johnson, Josh Smith). */
LEAGUE.nat={v:29, homeOld:true, home:[["USA",395],["CAN",23],["GBR",4],["BAH",3],["JAM",1]],
  pools:{USA:["home"],CAN:["home"],BAH:["home"],JAM:["home"],FRA:["fr2","fr2","fa"],AUS:["au2"],NZL:["au2"],GER:["de"],SUI:["de","fr2"],
    SRB:["sr"],CRO:["sr"],MNE:["sr"],BIH:["sr"],CMR:["fa"],COD:["fa"],SEN:["fa"],GUI:["fa"],MLI:["fa"],GBR:["home"],GRE:["el"],LTU:["lt"],
    ESP:["es"],DOM:["es"],NGA:["ng"],SSD:["ss"],BEL:["fr2"]},
  mix:[["USA",395],["CAN",23],["FRA",19],["AUS",13],["GER",7],["SRB",6],["CMR",4],["GBR",4],["BAH",3],["CRO",3],["COD",3],["GRE",3],
       ["LTU",3],["SUI",3],["BEL",2],["DOM",2],["NGA",2],["SEN",2],["SSD",2],["ESP",2],["MNE",1],["BIH",1],["GUI",1],["MLI",1],["NZL",1],["JAM",1]],
  /* real players' full names these pools can draw (checked against the release's list and well-known names) */
  real:new Set(["Moritz Wagner","Hugo González","Sergio Rodríguez","Jaime Fernández","Alberto Díaz","Francisco García","Luis Flores",
    "Moussa Cissé","Pape Sy","Cheikh Diallo","Mamadou Ndiaye","Moussa Sow","Moussa Konaté","Emeka Okafor","Chukwuemeka Okafor","Uche Okafor",
    "Luka Babić","Aleksandar Petrović","Stefan Marković","Marko Popović","Mateo Kovačić","Ben White","Callum Wilson","Jamal Lewis",
    "Harry Wilson","Ben Davies","Tom Davies","Jack Harrison","Daniel James","Luke Thomas","Tyler Roberts","Oliver Wood","James Taylor",
    "Tom Jones","Josh Taylor","Daniel Evans","Joe Wilson","Jordan Henderson","Deng Majok","Garang Deng","Garang Kuol","Majok Deng","Kuol Deng","Evan Fournier","Josh Green",
    "Jack White","Harry Brown","James Thompson","Lachlan Smith","Will Smith","Jack Smith","Jack Ryan"])};
