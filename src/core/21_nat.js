/* Names by origin (round 115; Ian, Nov 28: "mix like the real leagues", a country code on the roster).
   A league that has its squads on engine 28 (LEAGUE.nat, its mix: country code and weight, from the league's own
   published counts, cited where the mix is set) draws each new man's country from that mix and his name from his
   country's pool. playerName still makes its two draws from the old lists, so no dice move: the country and the name
   are read from them by hash (as wideLast reads a surname). Leagues not yet on it (and any season begun on an older
   engine) name men exactly as before.
   The country is never stored: natOf reads it from the name (a first name and a surname both in one pool name that
   pool's countries, picked by the mix with a hash of the name). A man named before round 115 shows none (his name is
   from the old lists, which fit no country), and a renamed man (a shared name in the league) keeps his. */
/* common given names and surnames of each country (not its famous players: a real man's name is never drawn whole) */
const NAT_POOLS={
  ca:{f:["Connor","Tyler","Brayden","Cole","Ryan","Dylan","Logan","Evan","Mitch","Brady","Jordan","Matt","Nathan","Cam",
    "Owen","Liam","Mason","Carter","Jake","Shea","Travis","Zach","Kyle","Brett","Scott","Mark","Colton","Riley","Sam",
    "Aiden","Jamie","Curtis","Morgan","Nolan","Quinton","Wyatt","Keegan","Garrett","Spencer","Reid"],
    l:["MacDonald","Campbell","Fraser","MacLeod","Robertson","Henderson","Gillis","Chisholm","Stewart","Ross","Murray",
    "Grant","McKay","Ferguson","Sinclair","Lockhart","Dunbar","McIntyre","Reid","Wallace","Bennett","Holt","Parsons",
    "Dawson","Harvey","Kerr","Baird","Cormier","Boyle","Gallant","McNeil","Doucette","Dalton","Pike","Penney","Sheppard",
    "Whelan","Fitzpatrick","Lowe","Brennan","Hollett","Coady","Marsh","Prowse","Tobin","Kelloway","Hynes","Strickland"]},
  qc:{f:["Alexis","Mathieu","Philippe","Jonathan","Samuel","Félix","Gabriel","Olivier","Nicolas","Maxime","Antoine",
    "Zachary","Raphaël","Charles","Thomas","Joël","Louis","Émile","Vincent","Simon","Étienne","Guillaume","Jérémy","Xavier"],
    l:["Tremblay","Gagnon","Roy","Côté","Bouchard","Gauthier","Morin","Lavoie","Fortin","Gagné","Ouellet","Pelletier",
    "Bélanger","Lévesque","Bergeron","Leblanc","Paquette","Girard","Simard","Boucher","Caron","Beaulieu","Cloutier",
    "Dubé","Poirier","Fournier","Lapointe","Leclerc","Lefebvre","Poulin","Thibault","Champagne","Desjardins","Vachon"]},
  us:{f:["Jack","Matthew","Kyle","Brock","Patrick","Johnny","Charlie","Quinn","Adam","Zach","Trevor","Brady","Seth",
    "Dylan","Jason","Thomas","Cutter","Jake","Logan","Brandon","Mike","Chris","Clayton","Will","Luke","Noah",
    "Cole","Erik","Ryan","Kevin","Joey","Max","Jimmy","Drew","Ben","Gavin","Cam","Shane","Tommy","Danny"],
    l:["Sullivan","Murphy","Walsh","Kelly","Novak","Kowalski","Russo","Mancuso","Carlson","Lyons","Burke","Doyle",
    "Callahan","Olson","Peterson","Johnson","Anderson","Hanson","Larson","Schultz","Meyer","Becker","Brennan","Gallagher",
    "Donnelly","Flynn","Keating","Moran","Quinlan","Rooney","Shea","Driscoll","Malone","Costello","Leary","Hogan",
    "Wisniewski","Zielinski","Nowak","Kaminski","Lombardo","DeLuca","Marino","Ferraro","Bauer","Hartman","Kline","Wagner"]},
  sv:{f:["Erik","Victor","Gustav","Elias","William","Rasmus","Oliver","Filip","Lucas","Jesper","Adrian","Mattias","Gabriel",
    "Oscar","Linus","Isak","Anton","Emil","Hampus","Jonathan","Leo","Nils","Axel","Carl","Ludvig","Marcus","Alexander","Joel"],
    l:["Andersson","Johansson","Karlsson","Nilsson","Eriksson","Larsson","Olsson","Persson","Svensson","Gustafsson",
    "Pettersson","Jonsson","Jansson","Hansson","Bengtsson","Lindberg","Lindström","Lindqvist","Lindgren","Berg","Axelsson",
    "Bergström","Lundberg","Lundgren","Mattsson","Berglund","Fredriksson","Sandberg","Henriksson","Forsberg","Sjöberg",
    "Wallin","Engström","Danielsson","Håkansson","Eklund","Lundin","Gunnarsson","Holm","Samuelsson"]},
  ru:{f:["Nikita","Artemi","Andrei","Yevgeni","Kirill","Ilya","Vladimir","Pavel","Sergei","Alexander","Dmitri","Mikhail",
    "Ivan","Vasily","Yegor","Maxim","Denis","Valeri","Igor","Matvei","Arseni","Danila","Fyodor","Daniil"],
    l:["Ivanov","Smirnov","Kuznetsov","Popov","Vasiliev","Petrov","Sokolov","Mikhailov","Novikov","Fyodorov","Morozov",
    "Volkov","Alekseev","Lebedev","Semyonov","Yegorov","Pavlov","Kozlov","Stepanov","Nikolaev","Orlov","Andreev","Makarov",
    "Nikitin","Zakharov","Zaitsev","Solovyov","Borisov","Yakovlev","Grigoriev","Romanov","Vorobyov","Sergeev","Frolov",
    "Belov","Medvedev","Antonov","Tarasov","Zhukov","Baranov"]},
  by:{f:["Aliaksei","Yegor","Vladislav","Ilya","Andrei","Dzmitry","Pavel","Mikhail","Artyom","Ivan","Sergei","Nikita"],
    l:["Kavalenka","Navumenka","Shautsou","Kazlou","Karpovich","Lukashevich","Sidarenka","Klimovich","Savitski","Babenka",
    "Tsikhanovich","Zhuk","Hrytsevich","Martsinkevich","Yarmolenka","Dubovik"]},
  fi:{f:["Mikko","Aleksander","Sebastian","Teuvo","Patrik","Juuse","Kaapo","Eeli","Roope","Joel","Miro","Jesse","Esa",
    "Rasmus","Erik","Ville","Niko","Henri","Kasperi","Urho","Juha","Antti","Otto","Topi","Aatu","Jani","Valtteri","Leevi"],
    l:["Korhonen","Virtanen","Mäkinen","Nieminen","Mäkelä","Hämäläinen","Laine","Heikkinen","Koskinen","Järvinen",
    "Lehtonen","Lehtinen","Saarinen","Salminen","Heinonen","Niemi","Heikkilä","Kinnunen","Salonen","Turunen","Salo",
    "Laitinen","Tuominen","Rantanen","Karjalainen","Jokinen","Mattila","Savolainen","Lahtinen","Ahonen","Hiltunen","Kettunen"]},
  cs:{f:["David","Ondřej","Jakub","Tomáš","Filip","Martin","Radek","Dominik","Lukáš","Jiří","Pavel","Michal","Roman",
    "Jan","Matěj","Vojtěch","Adam","Šimon","Josef","Karel","Petr","Libor"],
    l:["Novák","Svoboda","Novotný","Dvořák","Černý","Procházka","Kučera","Veselý","Horák","Němec","Pokorný","Marek",
    "Pospíšil","Hájek","Jelínek","Král","Růžička","Beneš","Fiala","Sedláček","Doležal","Zeman","Kolář","Navrátil","Čermák",
    "Urban","Vaněk","Blažek","Kříž","Kovář","Bartoš","Vlček"]},
  sk:{f:["Juraj","Martin","Šimon","Tomáš","Marián","Erik","Adam","Dalibor","Richard","Pavol","Samuel","Matej"],
    l:["Horváth","Kováč","Varga","Tóth","Nagy","Baláž","Molnár","Szabó","Lukáč","Polák","Kollár","Oravec","Šimko",
    "Blaho","Gajdoš","Hudák","Mikuš","Kráľ"]},
  de:{f:["Leon","Tim","Moritz","Dominik","Lukas","Nico","Philipp","Tobias","Jonas","Kevin","Marco","Lars","Jan","Fabian",
    "Nino","Roman","Timo","Janis","Sven","Pius","Denis","Florian","Simon","Andreas"],
    l:["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Koch","Richter",
    "Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann","Braun","Krüger","Hofmann","Hartmann","Lange","Werner",
    "Meier","Huber","Keller","Brunner","Baumann","Gerber","Steiner","Moser","Graf","Frei","Gruber","Bauer","Pichler","Hofer"]},
  da:{f:["Frederik","Oliver","Nikolaj","Mads","Jonas","Lars","Mathias","Rasmus","Jesper","Mikkel"],
    l:["Jensen","Nielsen","Hansen","Pedersen","Andersen","Christensen","Larsen","Sørensen","Rasmussen","Jørgensen",
    "Petersen","Madsen","Kristensen","Olsen"]},
  no:{f:["Mats","Andreas","Patrick","Jonas","Ole","Magnus","Sander","Kristian","Even","Tobias"],
    l:["Hansen","Johansen","Olsen","Larsen","Andersen","Pedersen","Nilsen","Kristiansen","Jensen","Karlsen","Haugen","Berg"]},
  lv:{f:["Zemgus","Elvis","Kristians","Uvis","Rihards","Arturs","Kaspars","Rudolfs","Teodors","Janis","Dans","Oskars"],
    l:["Bērziņš","Kalniņš","Ozoliņš","Jansons","Ozols","Liepiņš","Krūmiņš","Balodis","Eglītis","Zariņš","Pētersons",
    "Vītols","Kļaviņš","Kārkliņš"]},
  sl:{f:["Anže","Jan","Žiga","Rok","Luka","Blaž","Tilen","Miha"],l:["Novak","Horvat","Krajnc","Kovačič","Zupančič","Potočnik","Mlakar","Vidmar"]},
  fr:{f:["Alexandre","Pierre","Stéphane","Yohann","Hugo","Louis","Théo","Valentin","Antoine","Nicolas"],
    l:["Martin","Bernard","Dubois","Thomas","Robert","Richard","Petit","Durand","Leroy","Moreau","Simon","Laurent"]},
  au:{f:["Nathan","Jack","Lachlan","Liam","Mitchell","Josh","Brayden","Riley","Cooper","Tom"],
    l:["Walker","Kennedy","Bell","Wilson","Fraser","Doherty","McAllister","Gibson","Murray","Ellis"]},
};
/* round 116: more countries' common names (basketball first; soccer and baseball later). Hockey's pools above are
   unchanged, and a league reads only the pools of the countries in its own mix (natPools), so these move nothing there. */
Object.assign(NAT_POOLS,{
  es:{f:["Pablo","Sergio","Javier","Alejandro","Daniel","Carlos","Hugo","Mario","Adrián","Álvaro","Diego","Jorge","Iván","Rubén","Víctor","Marcos","Raúl","Alberto","Óscar","Miguel","Luis","Francisco","Ángel","Juan"],
    l:["García","Fernández","González","Rodríguez","López","Martínez","Sánchez","Pérez","Gómez","Martín","Jiménez","Ruiz","Hernández","Díaz","Moreno","Muñoz","Álvarez","Romero","Alonso","Gutiérrez","Navarro","Torres","Domínguez","Vázquez","Ramos","Gil","Ramírez","Serrano","Blanco","Molina"]},
  el:{f:["Giorgos","Kostas","Nikos","Dimitris","Vasilis","Panagiotis","Christos","Michalis","Stelios","Alexandros","Ioannis","Lefteris"],
    l:["Papadopoulos","Georgiou","Nikolaou","Papageorgiou","Vlachos","Oikonomou","Dimitriou","Christodoulou","Konstantinou","Makris","Pappas","Karagiannis","Theodorou","Antoniou","Ioannou"]},
  lt:{f:["Mantas","Lukas","Matas","Tomas","Mindaugas","Rokas","Paulius","Ignas","Deividas","Gytis","Justas","Dovydas"],
    l:["Kazlauskas","Jankauskas","Petrauskas","Stankevičius","Vasiliauskas","Žukauskas","Butkus","Paulauskas","Urbonas","Kavaliauskas","Navickas","Ramanauskas"]},
  sr:{f:["Nikola","Marko","Stefan","Luka","Nemanja","Miloš","Aleksandar","Filip","Vuk","Dušan","Ivan","Petar","Mateo","Ante","Dario","Bojan"],
    l:["Jovanović","Petrović","Nikolić","Marković","Đorđević","Stojanović","Ilić","Stanković","Pavlović","Milošević","Popović","Janković","Todorović","Kovačević","Lazić","Kovačić","Babić","Marić","Jurić","Knežević","Vuković","Perić","Tomić"]},
  fa:{f:["Moussa","Mamadou","Ibrahima","Ousmane","Abdoulaye","Cheikh","Boubacar","Aliou","Pape","Serge","Christian","Yves","Patrick","Arnaud","Landry","Hervé","Junior","Jean-Marc"],
    l:["Diallo","Ndiaye","Diop","Sow","Fall","Traoré","Coulibaly","Camara","Keita","Touré","Konaté","Sy","Faye","Cissé","Kouassi","Tchami","Ngando","Kamga","Fotso","Mvondo","Essomba","Tshibangu","Mukendi","Kabongo","Ilunga","Kalonji","Lukusa"]},
  ng:{f:["Chukwuemeka","Obinna","Chinedu","Emeka","Ikenna","Tobi","Femi","Tunde","Segun","Kelechi","Uche","Chidi","Ifeanyi","Oluwaseun","Ayodele","Babatunde"],
    l:["Okafor","Okonkwo","Adeyemi","Okoro","Eze","Nwosu","Okeke","Obi","Ogunleye","Balogun","Ibekwe","Ogbonna","Chukwu","Akinola","Bello","Danjuma","Adeleke","Nwachukwu"]},
  gb:{f:["Oliver","Harry","George","Jack","Tom","James","Sam","Josh","Daniel","Callum","Kieran","Jordan","Tyler","Marcus","Jamal","Nathan","Ethan","Luke","Ben","Joe"],
    l:["Smith","Jones","Williams","Taylor","Brown","Davies","Evans","Wilson","Thomas","Roberts","Johnson","Lewis","Walker","Robinson","Wood","Thompson","White","Watson","Jackson","Wright","Green","Harris","Cooper","King","Clarke","Morgan","Hughes","Edwards","Hill","Moore"]},
  ss:{f:["Majok","Garang","Akec","Mabior","Chol","Makur","Ajak","Mayen","Aguer","Bior"],l:["Deng","Majok","Garang","Chol","Mabior","Kuol","Akot","Mayen","Ajak","Atem"]},
  fr2:{f:["Mathis","Killian","Bastien","Théo","Enzo","Hugo","Louis","Nathan","Lucas","Maxime","Clément","Antoine","Yanis","Axel","Timothé","Nicolas"],
    l:["Martin","Bernard","Dubois","Thomas","Robert","Richard","Petit","Durand","Leroy","Moreau","Simon","Laurent","Lefebvre","Michel","David","Bertrand","Roux","Vincent","Fournier","Girard","Bonnet","Lambert","Fontaine","Rousseau","Mercier"]},
  au2:{f:["Lachlan","Jack","Josh","Mitchell","Cooper","Riley","Liam","Brodie","Harrison","Callum","Jayden","Will"],
    l:["Smith","Jones","Williams","Brown","Wilson","Taylor","Johnson","White","Martin","Anderson","Thompson","Kelly","Ryan","Walsh","O'Brien","Murphy"]},
});
/* full names a draw from these pools would share with a real player (or another well-known person), checked from the
   NHL's players by country and the pools' combinations, Nov 28 2026: a draw that lands on one is read again. Common
   names make a few such men in any league (a real roster has its own "Ryan Murphy"); this keeps the known ones out. */
const NAT_REAL=new Set(["Erik Karlsson","William Karlsson","Elias Pettersson","Marcus Pettersson","Filip Forsberg","Rasmus Andersson",
  "Erik Gustafsson","Filip Gustafsson","Oscar Lindberg","Carl Gunnarsson","Marcus Johansson","Mikko Rantanen","Patrik Laine","Antti Niemi",
  "Mikko Lehtonen","Mikko Koskinen","Dmitri Orlov","Alexander Romanov","Nikita Zaitsev","Yevgeni Kuznetsov","Sergei Fyodorov",
  "Alexander Frolov","Nikita Nikitin","Ivan Morozov","Mikhail Vorobyov","Alexander Volkov","Yevgeni Medvedev","Andrei Makarov",
  "Daniil Tarasov","Frederik Andersen","Radek Dvořák","Jiří Novotný","Filip Novák","Šimon Němec","Timo Meier","Janis Moser","Simon Moser",
  "Jonas Müller","Moritz Müller","Nathan Walker","Sam Bennett","Ryan Murray","Matt Murray","Mark Fraser","Brady Murray","Jordan Henderson",
  "Mitch Marsh","Logan Henderson","Jamie Murray","Ryan Murphy","Jack Johnson","Erik Johnson","Ryan Callahan","Chris Kelly","Mike Sullivan",
  "Tommy Novak","Joey Anderson","Chris Wagner","Kevin Rooney","Mathieu Roy","Samuel Girard","Nicolas Roy","Louis Leblanc","Simon Gagné",
  "Xavier Ouellet","Raphaël Lavoie","Gabriel Fortier","Émile Poirier","Samuel Poulin","Philippe Boucher","Samuel Morin","Joël Bouchard"]);
/* a country's pool(s) (two for Switzerland's languages, a French-Canadian share of Canada) */
const NAT_POOL_OF={CAN:["ca","ca","ca","qc"],USA:["us"],SWE:["sv"],RUS:["ru"],BLR:["by"],FIN:["fi"],CZE:["cs"],SVK:["sk"],
  SUI:["de","de","fr"],GER:["de"],AUT:["de"],DEN:["da"],NOR:["no"],LAT:["lv"],SLO:["sl"],FRA:["fr"],AUS:["au"]};
/* the pools a country draws from in this league (a league can map a country its own way: basketball's Canadians and
   Americans keep the game's own lists, "home") */
function natPoolsOf(c){ const P=LEAGUE.nat&&LEAGUE.nat.pools; return (P&&P[c])||NAT_POOL_OF[c] }
/* the pools of the countries in this league's mix (what natOf and a rename read: another league's pools never reach it) */
function natMixPools(){ const M=LEAGUE.nat; if(!M)return new Set(); if(M._mp)return M._mp; const s=new Set(); M.mix.forEach(x=>(natPoolsOf(x[0])||[]).forEach(k=>s.add(k)));
  Object.defineProperty(M,"_mp",{value:s,enumerable:false}); return s }
/* a known real man's full name in this league (hockey's list, and the league's own) */
function natReal(n){ return NAT_REAL.has(n)||!!(LEAGUE.nat&&LEAGUE.nat.real&&LEAGUE.nat.real.has(n)) }
let NAT_ENG=0;   // the engine a new career is being made for (newUniverse), before its season sets ENGINE_V
function natOn(){ return typeof LEAGUE!=="undefined"&&!!LEAGUE.nat&&((NAT_ENG||(typeof ENGINE_V!=="undefined"?ENGINE_V:0))>=LEAGUE.nat.v) }
function natPickW(list,h){ const T=list.reduce((t,x)=>t+x[1],0); let v=h%T; for(const x of list){ if(v<x[1])return x[0]; v-=x[1] } return list[0][0] }
/* a new man's name: his country from the league's mix, his name from its pool, all from the two draws by hash */
let NAT_LVL=null;   // round 117: the level a new man is made at (soccer: the pyramid's mix by tier, LEAGUE.nat.mixAt)
function natName(f,l,base){ const h=strHash(f+"/"+l+"/nat"), mix=(LEAGUE.nat.mixAt&&LEAGUE.nat.mixAt())||LEAGUE.nat.mix, c=natPickW(mix,h), P=natPoolsOf(c)||["us"],
    pk=P[(h>>>3)%P.length];
  if(pk==="home")return f+" "+wideLast(f,l,base);   // round 116: the game's own lists (basketball's Americans and Canadians)
  const pool=NAT_POOLS[pk];
  for(let k=0;;k++){ const h2=strHash(l+"|"+f+"|nm"+(k?"|"+k:"")), n=pool.f[h2%pool.f.length]+" "+pool.l[(h2>>>7)%pool.l.length];
    if(!natReal(n)||k>=20)return n } }
/* which pools a name is in (first name and surname both), read once */
let NAT_IDX=null;
function natIdx(){ if(NAT_IDX)return NAT_IDX; NAT_IDX={f:{},l:{}};
  Object.keys(NAT_POOLS).forEach(k=>{ NAT_POOLS[k].f.forEach(x=>(NAT_IDX.f[x]=NAT_IDX.f[x]||new Set()).add(k)); NAT_POOLS[k].l.forEach(x=>(NAT_IDX.l[x]=NAT_IDX.l[x]||new Set()).add(k)) });
  return NAT_IDX }
/* a man's country, from his name (null where the league has no mix) */
function natOf(n){ if(typeof LEAGUE==="undefined"||!LEAGUE.nat||!n)return null; const sp=n.indexOf(" "); if(sp<0)return null;
  const I=natIdx(), F=I.f[n.slice(0,sp)], L=I.l[n.slice(sp+1)], mix=LEAGUE.nat.mix, h=strHash(n+"|c");
  if(F&&L){ const both=[...F].filter(k=>L.has(k)); if(both.length){ const cs=mix.filter(x=>(natPoolsOf(x[0])||[]).some(k=>both.indexOf(k)>=0)); if(cs.length)return natPickW(cs,h) } }
  if(LEAGUE.nat.home&&LEAGUE.nat.homeOld)return natPickW(LEAGUE.nat.home,h);   // round 116: a name from the game's own lists is a home name (basketball)
  return null }   // a name from before names by origin: no country shown (one guessed from the hash would contradict him)
/* a new roster on names by origin: no surname twice (as distinctSurnames does for the old lists), a repeat given
   another surname from his own country's pool, by hash */
function natDistinct(r){ const seen=new Set(), I=natIdx();
  r.forEach((p,i)=>{ if(!p||!p.n)return; const sp=p.n.indexOf(" "), f=p.n.slice(0,sp); let l=p.n.slice(sp+1);
    if(seen.has(l)){ const MP=natMixPools(), F=I.f[f], L=I.l[l], both=F&&L?[...F].filter(k=>L.has(k)&&MP.has(k)).sort():[], pool=both.length?NAT_POOLS[both[0]].l:null;
      if(pool){ const h=strHash(p.n+"|"+i); for(let k=0;k<pool.length&&(seen.has(l)||natReal(f+" "+l));k++)l=pool[(h+k)%pool.length]; p.n=f+" "+l } }
    seen.add(l) });
  return r }
/* a man's country code beside his name (engine 28 seasons, a league with a mix) */
const NAT_NAME={CAN:"Canada",USA:"United States",SWE:"Sweden",RUS:"Russia",BLR:"Belarus",FIN:"Finland",CZE:"Czechia",SVK:"Slovakia",
  SUI:"Switzerland",GER:"Germany",AUT:"Austria",DEN:"Denmark",NOR:"Norway",LAT:"Latvia",SLO:"Slovenia",FRA:"France",AUS:"Australia",
  SRB:"Serbia",CRO:"Croatia",MNE:"Montenegro",BIH:"Bosnia and Herzegovina",CMR:"Cameroon",COD:"DR Congo",SEN:"Senegal",GUI:"Guinea",MLI:"Mali",
  GBR:"Great Britain",BAH:"Bahamas",JAM:"Jamaica",GRE:"Greece",LTU:"Lithuania",ESP:"Spain",DOM:"Dominican Republic",NGA:"Nigeria",SSD:"South Sudan",
  BEL:"Belgium",NZL:"New Zealand"};
function natTag(n){ if(!natOn())return ""; const c=natOf(n); return c?`<span class="nattag" title="${esc(NAT_NAME[c]||c)}">${c}</span>`:"" }
/* the first names of the surname's pool (a shared name in the league renamed keeps his country) */
/* the first names of every other pool in the league that has the surname (round 117: a rename when the first pool is used up) */
function natFirstPools(n){ const sp=n.indexOf(" "), MP=natMixPools(), L=natIdx().l[n.slice(sp+1)], K=L?[...L].filter(k=>MP.has(k)).sort():[]; return [].concat(...K.slice(1).map(k=>NAT_POOLS[k].f)) }
function natFirstPool(n){ const sp=n.indexOf(" "), MP=natMixPools(), L=natIdx().l[n.slice(sp+1)], K=L?[...L].filter(k=>MP.has(k)).sort():[]; if(!K.length)return null; return NAT_POOLS[K[0]].f }
