/* ---- round 121: a face for every player (Ian, Nov 30: "drawn faces unique to each player") ----
   Drawn, not photographs: an SVG made from the player's name, so the same man has the same face on every screen,
   every season, on every device, and nothing is stored. Skin tone follows where he comes from (core 21_nat) and, for a
   home player, the make-up of his sport's real league; hair, brows, eyes, nose, mouth, ears, facial hair and build are
   the name's own hash. Age greys and thins the hair. His collar is his club's colour. Nothing here moves a game. */
const FACE_TONES=["#F6D7C3","#EBC0A0","#D9A27E","#C08460","#9A6340","#6F4429","#4E2E1C"];
// a home player's tone, by the sport's real league (light .. dark weights over the seven tones; NBA about seven in ten
// Black players, the NFL about half and more, MLB and the NHL mostly white, English football about a quarter Black)
const FACE_HOME={basketball:[6,6,5,8,18,30,27],football:[10,10,6,10,18,26,20],baseball:[22,20,14,16,12,9,7],
  hockey:[38,32,14,9,4,2,1],soccer:[24,20,12,12,12,12,8]};
const FACE_BY_NAT={NGA:[0,0,0,0,10,45,45],GHA:[0,0,0,0,10,45,45],CIV:[0,0,0,0,10,45,45],CMR:[0,0,0,0,10,45,45],COD:[0,0,0,0,10,45,45],
  SEN:[0,0,0,0,10,40,50],MLI:[0,0,0,0,10,40,50],GUI:[0,0,0,0,10,45,45],SSD:[0,0,0,0,5,35,60],JAM:[0,0,0,5,20,45,30],BAH:[0,0,0,5,20,45,30],
  DOM:[0,4,10,26,30,20,10],CUB:[4,8,14,24,24,16,10],PUR:[6,10,18,28,22,10,6],PAN:[2,6,14,26,26,16,10],CUW:[0,2,8,20,30,26,14],
  VEN:[4,10,24,32,18,8,4],COL:[4,10,24,32,18,8,4],MEX:[4,10,26,34,18,6,2],ARG:[22,28,24,16,6,3,1],BRA:[10,14,18,22,16,12,8],
  JPN:[30,40,20,10,0,0,0],KOR:[34,40,18,8,0,0,0],AUS:[40,30,14,8,4,2,2],NZL:[34,28,16,12,6,2,2],
  FRA:[22,18,12,12,12,14,10],BEL:[28,22,12,10,10,10,8],NED:[32,24,12,10,8,8,6],ENG:[26,22,12,12,10,10,8],GBR:[26,22,12,12,10,10,8],
  POR:[18,24,22,16,10,6,4],ESP:[18,26,26,18,8,3,1],ITA:[20,28,26,18,6,1,1],GRE:[18,28,28,20,6,0,0]};
const FACE_LIGHT=[46,34,12,6,2,0,0];   // the rest of Europe and North America's hockey countries
function faceW(w,h){ let t=w.reduce((a,b)=>a+b,0)||1, x=h%1000/1000*t; for(let i=0;i<w.length;i++){ if(x<w[i])return i; x-=w[i] } return w.length-1 }
/* one man, one face: a college player has no age in the game, so a page that gives one (20 in the March bracket and the portal) gave him another beard. Only a grown man's age counts there: coaches and the hall */
function faceAge(age){ return age==null||!(age>0)||age<30&&typeof pplCollege==="function"&&pplCollege()?null:age }
function faceOf(n,age){ age=faceAge(age); const H=k=>strHash(n+"|face|"+k)>>>0, nat=typeof natOf==="function"?natOf(n):null;
  const sp=typeof SPORT!=="undefined"?SPORT.id:"football";
  const home=!nat||nat==="USA"||nat==="CAN"&&sp!=="hockey";
  const tw=nat&&FACE_BY_NAT[nat]?FACE_BY_NAT[nat]:home?(FACE_HOME[sp]||FACE_HOME.football):FACE_LIGHT;
  const tone=faceW(tw,H("tone")), dark=tone>=4;
  // hair: colour by tone (blond and red only on lighter skin), greying from the early thirties, thinning a little
  const hcW=dark?[0,0,0,2,98]:tone<=1?[18,6,30,22,24]:[3,1,20,30,46];   // blond, red, light brown, brown, black
  const grey=age!=null?Math.max(0,Math.min(0.9,(age-31)/14)):0, gr=(H("grey")%100)/100<grey;
  const HC=["#D8B56A","#A4532B","#7A5434","#4B3322","#1E1712"][faceW(hcW,H("hc"))], hairC=gr?"#9C9A96":HC;
  const styles=dark?["buzz","fade","afro","twists","bald","short","cornrows"]:["short","side","buzz","curly","long","bald","fade","quiff"];
  const bald=age!=null&&age>=32&&(H("bald")%100)<(age-30)*3;
  const style=bald?"bald":styles[H("style")%styles.length];
  const beardW=age!=null&&age<22?[70,22,6,2]:[46,24,20,10];   // none, stubble, beard, moustache
  const beard=faceW(beardW,H("beard"));
  return {tone:FACE_TONES[tone],hair:hairC,style,beard,eye:H("eye")%3,brow:H("brow")%3,nose:H("nose")%3,mouth:H("mouth")%3,jaw:H("jaw")%3,ear:H("ear")%2,
    eyeC:dark||tone>=3?"#2B1C12":["#2B1C12","#3E6E8E","#5A7A3A","#6B4A2A"][H("eyec")%4]} }
/* the face as SVG, size in px; ink: his club's colour for the collar */
function faceSVG(n,ink,size,age,fc){ if(!n)return ""; age=faceAge(age); if(typeof M3PH!=="undefined"&&!fc){ const c=/^#[0-9a-f]{6}$/i.test(ink||"")?ink:"#555566"; if(M3PH.reg.size>4000){ let k=2000; for(const q of M3PH.reg.keys()){ M3PH.reg.delete(q); if(!--k)break } } /* the oldest half: clearing all of them left a page's own faces drawn */ M3PH.reg.set(n+"|"+(ink||"#556"),{n,ink:c,age,k:n+"|"+c+"|"+(age==null?"":age)}) }   // what the 3D photo needs (core 97_photo3d); the markup is the same
  const f=fc||faceOf(n,age), s=size||48, sh="rgba(0,0,0,.18)";
  const jw=[[30,58],[28,60],[32,56]][f.jaw];   // jaw width at the chin, the head's widest
  const head=`<path d="M20 34 C20 18 30 12 40 12 C50 12 60 18 60 34 C60 44 ${jw[1]} 54 48 59 C44 62 36 62 32 59 C${jw[0]-2} 54 20 44 20 34 Z" fill="${f.tone}"/>`;
  const ears=f.ear?`<ellipse cx="19.5" cy="37" rx="3.2" ry="5" fill="${f.tone}"/><ellipse cx="60.5" cy="37" rx="3.2" ry="5" fill="${f.tone}"/>`
    :`<ellipse cx="20" cy="37" rx="2.6" ry="4.4" fill="${f.tone}"/><ellipse cx="60" cy="37" rx="2.6" ry="4.4" fill="${f.tone}"/>`;
  const neck=`<rect x="33" y="56" width="14" height="10" fill="${f.tone}"/><path d="M33 61 L47 61 L47 64 L33 64 Z" fill="${sh}"/>`;
  const shirt=`<path d="M8 80 C10 68 22 63 33 62 L40 70 L47 62 C58 63 70 68 72 80 Z" fill="${ink||"#556"}"/><path d="M33 62 L40 70 L47 62" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6"/>`;
  const hc=f.hair;
  const hair={short:`<path d="M20 31 C19 17 30 10 40 10 C51 10 61 17 60 31 C56 23 50 19 40 19 C30 19 24 23 20 31 Z" fill="${hc}"/>`,
    side:`<path d="M20 32 C18 16 31 9 42 10 C53 11 62 18 60 31 C55 22 46 17 34 21 C27 23 22 27 20 32 Z" fill="${hc}"/><path d="M34 21 L44 14" stroke="rgba(0,0,0,.2)" stroke-width="1"/>`,
    buzz:`<path d="M21 30 C21 17 31 12 40 12 C49 12 59 17 59 30 C55 24 48 21 40 21 C32 21 25 24 21 30 Z" fill="${hc}" opacity=".7"/>`,
    fade:`<path d="M22 27 C22 15 31 10 40 10 C49 10 58 15 58 27 C54 21 47 18 40 18 C33 18 26 21 22 27 Z" fill="${hc}"/><path d="M21 31 C21 27 22 25 23 24 L23 33 Z M59 31 C59 27 58 25 57 24 L57 33 Z" fill="${hc}" opacity=".45"/>`,
    curly:`<g fill="${hc}">${[[24,24],[30,17],[38,14],[46,15],[53,19],[57,26],[27,30],[52,27],[34,19],[44,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.4"/>`).join("")}</g>`,
    afro:`<path d="M15 34 C11 14 26 3 40 3 C54 3 69 14 65 34 C62 26 56 21 40 21 C24 21 18 26 15 34 Z" fill="${hc}"/>`,
    twists:`<path d="M20 30 C20 15 30 9 40 9 C50 9 60 15 60 30 C55 22 48 19 40 19 C32 19 25 22 20 30 Z" fill="${hc}"/><g stroke="${hc}" stroke-width="2.4" stroke-linecap="round">${[24,29,34,40,46,51,56].map(x=>`<line x1="${x}" y1="12" x2="${x+(x<40?-1:1)}" y2="6"/>`).join("")}</g>`,
    cornrows:`<path d="M21 30 C21 16 31 11 40 11 C49 11 59 16 59 30 C55 23 48 20 40 20 C32 20 25 23 21 30 Z" fill="${hc}"/><g stroke="rgba(255,255,255,.18)" stroke-width=".8">${[28,34,40,46,52].map(x=>`<line x1="${x}" y1="12" x2="${x}" y2="21"/>`).join("")}</g>`,
    long:`<path d="M18 40 C14 16 29 8 40 8 C51 8 66 16 62 40 C60 30 58 24 52 21 C46 18 34 18 28 21 C22 24 20 30 18 40 Z" fill="${hc}"/>`,
    quiff:`<path d="M20 31 C19 18 28 8 42 7 C54 8 61 17 60 31 C55 22 49 18 40 19 C31 19 24 23 20 31 Z" fill="${hc}"/><path d="M34 12 C40 4 52 6 54 13 C48 10 41 11 34 12 Z" fill="${hc}"/>`,
    bald:`<path d="M21 34 C20 30 21 27 22 26 L22 36 Z M59 34 C60 30 59 27 58 26 L58 36 Z" fill="${hc}" opacity=".5"/>`}[f.style]||"";
  const ey=[36,37,35.5][f.eye], br=[[30,31.5],[29.5,30.5],[31,32.5]][f.brow];
  const eyes=`<ellipse cx="32.5" cy="${ey}" rx="3.1" ry="2.1" fill="#fff"/><ellipse cx="47.5" cy="${ey}" rx="3.1" ry="2.1" fill="#fff"/><circle cx="32.8" cy="${ey}" r="1.5" fill="${f.eyeC}"/><circle cx="47.8" cy="${ey}" r="1.5" fill="${f.eyeC}"/>`;
  const brows=`<path d="M28 ${br[1]} Q32.5 ${br[0]-1.5} 37 ${br[1]}" stroke="${f.style==="bald"&&f.hair==="#9C9A96"?"#777":f.hair==="#9C9A96"?"#8a8884":f.hair}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M43 ${br[1]} Q47.5 ${br[0]-1.5} 52 ${br[1]}" stroke="${f.hair==="#9C9A96"?"#8a8884":f.hair}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
  const nose=[`<path d="M40 38 L38 46 Q40 47.5 42 46" stroke="${sh}" stroke-width="1.4" fill="none"/>`,`<path d="M40 38 Q37 45 38 47 Q40 48.5 43 47" stroke="${sh}" stroke-width="1.5" fill="none"/>`,`<path d="M39.5 39 L39 46 M37 47 Q40 49 43 47" stroke="${sh}" stroke-width="1.4" fill="none"/>`][f.nose];
  const mouth=[`<path d="M35 52 Q40 55 45 52" stroke="#7a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,`<path d="M35.5 52.5 L44.5 52.5" stroke="#7a3b2e" stroke-width="1.6" stroke-linecap="round"/>`,`<path d="M35 51.5 Q40 56 45 51.5 Q40 53.5 35 51.5 Z" fill="#7a3b2e"/>`][f.mouth];
  const bc=f.hair==="#9C9A96"?"#9C9A96":f.hair;
  const beard=[``,`<path d="M27 48 C29 56 34 60 40 60 C46 60 51 56 53 48 C51 54 46 57 40 57 C34 57 29 54 27 48 Z" fill="${bc}" opacity=".35"/>`,
    `<path d="M24 44 C25 56 33 62 40 62 C47 62 55 56 56 44 C53 50 48 55 40 55 C32 55 27 50 24 44 Z" fill="${bc}"/><path d="M35 50 Q40 48 45 50 L45 52 Q40 50 35 52 Z" fill="${bc}"/>`,
    `<path d="M34 50 Q40 47.5 46 50 L46 51.8 Q40 49.8 34 51.8 Z" fill="${bc}"/>`][f.beard];
  return `<svg class="pface" width="${s}" height="${s}" viewBox="0 0 80 80" role="img" aria-label="${esc(n)}" style="width:${s}px;height:${s}px;flex:0 0 auto;border-radius:50%;background:rgba(255,255,255,.06)">${shirt}${neck}${ears}${head}${hair}${beard}${brows}${eyes}${nose}${mouth}</svg>` }
