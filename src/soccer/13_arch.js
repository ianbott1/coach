/* round 136 (engine 44): archetypes by what the grid shows (core attrArchOf): a label and the attributes it means */
ATTRS.arch={
  GK43:[{l:"Shot-stopper",k:["ref","ooo"]},{l:"Commanding keeper",k:["cmd","han"]},{l:"Sweeper keeper",k:["ooo","dis"]},{l:"Distributor",k:["dis","cmp"]}],
  /* engine 44: the keeper's twenty (distribution is kicking and throwing) */
  GK44:[{l:"Shot-stopper",k:["ref","div","agi"]},{l:"Commanding keeper",k:["cmd","air","com"]},{l:"Sweeper keeper",k:["rsh","ooo","fwk"]},{l:"Distributor",k:["kck","thr","fwk"]},
    {l:"Safe hands",k:["han","cnc"]},{l:"Brave keeper",k:["bra","pun","str"]},{l:"Ice in his veins",k:["cmp","dec","cnc"]}],
  CB:[{l:"Stopper",k:["tck","str","hed"]},{l:"Aerial defender",k:["hed","str"]},{l:"Ball-playing defender",k:["pas","fto","cmp"]},{l:"Reader of the game",k:["pos","ant","mrk"]},
      {l:"Quick centre-back",k:["pac","ant"]},{l:"Man-marker",k:["mrk","tck"]}],
  FB:[{l:"Attacking full-back",k:["crs","pac","sta"]},{l:"Defensive full-back",k:["tck","mrk","pos"]},{l:"Inverted full-back",k:["pas","fto","vis"]},{l:"Wing-back",k:["pac","dri","crs"]},
      {l:"Engine",k:["sta","wrk"]}],
  CM:[{l:"Playmaker",k:["pas","vis","fto"]},{l:"Ball winner",k:["tck","wrk","ant"]},{l:"Box-to-box",k:["sta","wrk","fin"]},{l:"Deep-lying playmaker",k:["pas","pos","cmp"]},
      {l:"Long-range shooter",k:["lsh","fin"]},{l:"Dribbler",k:["dri","fto"]}],
  W:[{l:"Dribbler",k:["dri","fto","pac"]},{l:"Crosser",k:["crs","pas"]},{l:"Inside forward",k:["fin","lsh","cmp"]},{l:"Speedster",k:["pac","sta"]},{l:"Creator",k:["vis","pas"]}],
  ST:[{l:"Poacher",k:["fin","cmp","pos"]},{l:"Target man",k:["hed","str"]},{l:"Runner in behind",k:["pac","ant"]},{l:"Link-up striker",k:["pas","vis","fto"]},
      {l:"Long-range shooter",k:["lsh","fin"]},{l:"Dribbler",k:["dri","fto"]}]};
/* the keeper's list by his engine's attributes (a 43 keeper has seven) */
Object.defineProperty(ATTRS.arch,"GK",{get(){ return typeof scV44==="function"&&scV44()?ATTRS.arch.GK44:ATTRS.arch.GK43 },configurable:true});
