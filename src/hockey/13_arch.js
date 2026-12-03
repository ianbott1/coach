/* round 136 (engine 44): archetypes by what the grid shows (core attrArchOf): a label and the attributes it means */
ATTRS.arch={
  F:[{l:"Sniper",k:["sht","one"]},{l:"Playmaker",k:["pas","vis","hnd"]},{l:"Power forward",k:["str","chk","sht"]},{l:"Two-way forward",k:["def","stk","blk"]},
     {l:"Speedster",k:["skt","agi"]},{l:"Faceoff specialist",k:["fac","def"]},{l:"Net-front presence",k:["dfl","str"]},{l:"Grinder",k:["hit","chk","stm"]},{l:"Dangler",k:["hnd","agi"]}],
  D:[{l:"Offensive defenceman",k:["pnt","pas","off"]},{l:"Puck mover",k:["pas","skt","hnd"]},{l:"Shutdown defenceman",k:["def","blk","stk"]},
     {l:"Physical defenceman",k:["hit","chk","str"]},{l:"Shot blocker",k:["blk","def"]},{l:"Point shooter",k:["pnt","sht"]}],
  G43:[{l:"Athletic goalie",k:["rfx","glv"]},{l:"Positional goalie",k:["gpo","rbc"]},{l:"Puck-moving goalie",k:["gph","gpo"]}],
  /* engine 44: the goalie's twenty */
  G44:[{l:"Athletic goalie",k:["rfx","lat","gag"]},{l:"Positional goalie",k:["gpo","ang","rbc"]},{l:"Butterfly goalie",k:["bfy","pst","blo"]},{l:"Quick glove",k:["glv","rfx"]},
     {l:"Big-game goalie",k:["cmp","con"]},{l:"Breakaway specialist",k:["brk","sho"]},{l:"Puck-moving goalie",k:["gph","com"]},{l:"Workhorse",k:["gst","rcv"]},{l:"Sees through traffic",k:["scr","ant"]}]};
/* the goalie's list by his engine's attributes (a 43 goalie has five) */
Object.defineProperty(ATTRS.arch,"G",{get(){ return typeof hkV44==="function"&&hkV44()?ATTRS.arch.G44:ATTRS.arch.G43 },configurable:true});
