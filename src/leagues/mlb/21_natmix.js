/* Names by origin (round 118, engine 31; core 21_nat). MLB's 2025 Opening Day: 265 internationally born players of 954
   on the rosters and injured lists, 27.8% (MLB, "Opening Day Rosters Feature 265 Internationally Born Players",
   mlb.com/press-release/press-release-opening-day-rosters-feature-265-internationally-born-players, read Nov 29 2026):
   Dominican Republic 100, Venezuela 63, Cuba 26, Puerto Rico 16, Canada 13, Japan 13, Mexico 11, Curaçao 4, Panama 4,
   South Korea 3, Aruba 2, Australia 2, Colombia 2, and one each from the Bahamas, Germany, Honduras, Nicaragua, Peru and
   South Africa. The ones are left with the United States (689 and those six); Aruba is folded into Curaçao. Americans keep
   the game's own name lists ("home", as basketball's); the Spanish-speaking countries, Curaçao among them, draw from a
   Latin American baseball pool (lat), so their names are alike and a man's flag is read from his name by the countries'
   weights. Real players' names the pools can draw are kept out (real: the best-known, Nov 29 2026). */
Object.assign(NAT_POOLS,{
  lat:{f:["José","Luis","Juan","Carlos","Miguel","Pedro","Rafael","Ramón","Francisco","Manuel","Jorge","Héctor","Ronald","Wilmer","Freddy","Eduardo",
      "Andrés","Jesús","Víctor","Ángel","Julio","Edwin","Elvis","Yoan","Yordan","Wander","Starling","Jeimer","Deivi","Yonny","Odalis","Raúl"],
    l:["Rodríguez","Pérez","Martínez","García","Hernández","González","Díaz","Ramírez","Sánchez","Reyes","Cruz","Gómez","Torres","Rivera","Castillo","Peña",
      "Jiménez","Mejía","Santana","Suárez","Guerrero","Rosario","Tejada","Vargas","Ortiz","Méndez","Polanco","Encarnación","Batista","Abreu","Arias","Familia",
      "Valdez","Féliz","Marte","Almonte","Paulino","Lugo","Frías","Contreras"]},
  jp:{f:["Haruto","Yuto","Sota","Ren","Daiki","Kenta","Shota","Yuki","Ryo","Kazuki","Takumi","Kaito","Hiroto","Sho","Tatsuya"],
    l:["Sato","Takahashi","Tanaka","Watanabe","Ito","Nakamura","Kobayashi","Kato","Yamada","Sasaki","Matsumoto","Inoue","Kimura","Hayashi","Shimizu"]},
  ko:{f:["Min-jun","Seo-jun","Ji-hoon","Hyun-woo","Jae-won","Dong-hyun","Sung-min","Joon-ho","Woo-jin","Tae-yang"],
    l:["Kim","Lee","Park","Choi","Jung","Kang","Cho","Yoon","Jang","Lim"]}
});
LEAGUE.nat={v:31, homeOld:true, home:[["USA",695]],
  pools:{USA:["home"],DOM:["lat"],VEN:["lat"],CUB:["lat"],PUR:["lat"],MEX:["lat"],CUW:["lat"],PAN:["lat"],COL:["lat"],CAN:["ca"],JPN:["jp"],KOR:["ko"],AUS:["au2"]},
  mix:[["USA",695],["DOM",100],["VEN",63],["CUB",26],["PUR",16],["CAN",13],["JPN",13],["MEX",11],["CUW",6],["PAN",4],["KOR",3],["AUS",2],["COL",2]],
  real:new Set(["José Ramírez","Luis García","Carlos Martínez","Pedro Martínez","José Abreu","Carlos Santana","Eduardo Rodríguez","Julio Rodríguez","Luis Castillo",
    "Jorge Polanco","José Reyes","Edwin Díaz","Víctor Martínez","Pedro Guerrero","Ángel Hernández","Francisco Rodríguez","Rafael Palmeiro","Raúl Ibáñez","Juan Gómez",
    "Jesús Sánchez","Ronald Torres","Freddy García","Miguel Rojas","Andrés Torres","Ramón Hernández","Héctor Rodríguez","José Valdez","Raúl Mondesí","Starling Marte",
    "Jeurys Familia","Odalis Pérez","Wander Franco","Juan Soto","José Castillo","Elvis Andrus","Luis Rodríguez","Manuel Rodríguez","José Contreras","Jesús Castillo",
    "Carlos Pérez","Rafael Montero","José Cruz","Jorge Mejía","Miguel Sánchez","José Peña","Luis Valdez","Jesús Lugo","Raúl Valdez","Pedro Féliz","Francisco Liriano",
    "Juan Encarnación","Edwin Encarnación","Miguel Batista","Yordan Álvarez","Luis Ortiz","Héctor Pérez","Jesús Tejada","Víctor Reyes","Ángel Pérez","Ramón Ramírez",
    "Kenta Tanaka","Yuki Kimura","Kazuki Kato","Daiki Ito","Shota Sato","Hyun-woo Kim","Ji-hoon Park","Jae-won Lee"])};
Object.assign(NAT_NAME,{DOM:"Dominican Republic",VEN:"Venezuela",CUB:"Cuba",PUR:"Puerto Rico",MEX:"Mexico",CUW:"Curaçao",PAN:"Panama",COL:"Colombia",JPN:"Japan",KOR:"South Korea"});
