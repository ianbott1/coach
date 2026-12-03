/* round 136 (engine 44): archetypes by what the grid shows (core attrArchOf): a label and the attributes it means */
(()=>{ const H=[{l:"Power bat",k:["pow","pul","gap"]},{l:"Contact hitter",k:["con","ld","avk"]},{l:"Patient hitter",k:["eye","dis"]},{l:"Spray hitter",k:["opp","ld","con"]},
    {l:"Clutch hitter",k:["clu","con"]},{l:"Gap hitter",k:["gap","ld"]}];
  ATTRS.arch={
    C:H.concat([{l:"Defensive catcher",k:["frm","blk","cal"]},{l:"Cannon arm",k:["arm","blk"]}]),
    IF:H.concat([{l:"Glove first",k:["fld","rng","err"]},{l:"Double-play man",k:["dp","tha","err"]},{l:"Base stealer",k:["stl","spd","bsr"]}]),
    OF:H.concat([{l:"Glove first",k:["fld","rng","rte"]},{l:"Cannon arm",k:["tha","fld"]},{l:"Base stealer",k:["stl","spd","bsr"]}]),
    DH:H.concat([{l:"Pure hitter",k:["bsp","prc","con"]},{l:"Base stealer",k:["stl","spd","bsr"]}]),
    P:[{l:"Power arm",k:["vel","fbl","stf"]},{l:"Control artist",k:["ctl","cmd"]},{l:"Groundballer",k:["gbr","mov"]},{l:"Breaking-ball artist",k:["brk","spn","put"]},
       {l:"Changeup artist",k:["chg","dec"]},{l:"Workhorse",k:["sta","eff","rec"]},{l:"Quick to the plate",k:["hld","pko"]},{l:"Bulldog",k:["cmp","put"]}]} })();
