'use strict';
// Every postcard uses the same horizon, so the scenery can change mid-round.
const postcards = (() => {
  // Sky, horizon, ground, ink, accent, and the three bonus names.
  const themes = {
    parks:    ['#39badb','#ffedb4','#06788c','#10395a','#006f83','All-Star','Extra Ride','Pit Stop'],
    vacation: ['#48cfcf','#ffebae','#087e9a','#123f58','#007074','Sunshine','Late Checkout','Pool Break'],
    food:     ['#ff8e9e','#ffedc1','#c54a6c','#64273f','#ad3158','Two Scoops','Refill','Brain Freeze'],
    mime:     ['#693eb6','#ef88af','#6c255f','#411c52','#86359b','Spotlight','Encore','Freeze Frame'],
    epcot:    ['#344cb2','#f394bc','#313278','#242256','#5246b0','Orbit','Time Warp','Zero Gravity'],
    kingdom:  ['#a27cde','#ffd7b0','#864997','#492556','#a33878','Fairy Dust','Glass Slipper','Magic Spell'],
    hollywood:['#e76465','#ffd987','#902650','#4e2542','#b53040','Movie Star','Extra Take','Cut!'],
    galaxy:   ['#101638','#51488f','#181436','#161737','#3744a3','Twin Suns','Hyperdrive','Stasis'],
    epic:     ['#11637e','#75ecce','#13445e','#102b4a','#146075','Stardust','Portal','Eclipse'],
    islands:  ['#3ac5af','#fff5a0','#006557','#103f3b','#126443','Lost Treasure','Detour','Lagoon'],
    studios:  ['#3296d5','#ffddad','#234990','#192f59','#165ba0','Blockbuster','Sequel','Slow Motion'],
    magic:    ['#222051','#9b7bcf','#2e2057','#25173d','#58378e','House Cup','Time-Turner','Petrified'],
    movie:    ['#343571','#b96299','#442650','#331c3e','#982f5d','Double Bill','Credits','Intermission'],
    mix:      ['#51bafa','#ccf5fa','#338357','#234362','#147348','Star','1-UP','Ice'],
    race:     ['#514ad4','#fa789c','#393069','#231d54','#4e3bb9','Star','1-UP','Ice'],
    act:      ['#ea5e4b','#ffda78','#80274a','#4e2244','#ab3541','Star','1-UP','Ice']
  };
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const path = (d,c) => `<path d="${d}" fill="${c}"/>`;
  const line = (d,c,w) => `<path fill="none" d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const rect = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const put = (x,y,s,body,angle=0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
  const badge = (id,x,y,size) => `<use href="art.svg#${id}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const gold='#ffd058', paper='#fff6d6', red='#ff604f', navy='#162d52';
  const glint=path('M0 -14Q2 -2 10 0Q2 2 0 14Q-2 2 -10 0Q-2 -2 0 -14',paper);
  const stars='<g class="shimmer">'+repeat(54,i => put((i*223)%809,(i*139)%327,.3+i%5*.15,i%4?dot(0,0,2.7,paper):glint));
  const cloud=path('M0 0Q5 -25 44 -24C50 -63 109 -72 125 -33Q160 -44 168 -15Q207 -17 215 0Z','#ffffffa1');
  const clouds=put(-42,162,.95,cloud)+put(540,225,1.45,cloud)+put(150,235,.75,cloud)+put(701,92,.65,cloud);
  function burst(x,y,s,c) {
    return put(x,y,s,repeat(16,i=>put(0,0,1,line('M0 -24V-'+(i%2?53:72),c,4)+dot(0,i%2?-67:-86,4,paper),i*22.5)));
  }
  const hills = (color) => path('M-5 335Q93 226 211 307T441 311T620 291T805 258V430H-5Z',color);
  const water = color => rect(-2,351,804,80,color)+repeat(34,i=>rect(i*167%800,356+i*47%61,12+i*17%70,3,i%3?'#ffffff42':'#ffe68e90',2));
  const skyline = c => repeat(25,i=>{
    const h=29+i*81%97;
    return rect(i*34-4,359-h,39,h,c)+rect(i*34+6,348-h,19,18,c);
  });
  const palm = (x,y,s,color) => put(x,y,s,path('M-12 0Q10 -97 -19 -162Q22 -110 14 0Z',color)+
    put(-14,-154,1,repeat(7,i=>put(0,0,1,path('M0 0Q48 -58 94 -9L68 -15L74 -7L48 -12L53 -5Q32 -13 0 0',color),-171+i*41))));
  const palms = c => palm(27,433,1.53,c)+palm(762,418,1.24,c)+palm(706,433,.72,c);
  const hedge = c => repeat(33,i=>dot(i*26-7,369+i*13%21,24+i*17%23,c));
  function wheel(x,y,s) {
    const rim = repeat(16,i=>put(0,0,1,line('M0 0V-118',paper,3)+dot(0,-118,12,[red,gold,'#29d7bc',paper][i%4]),i*22.5));
    return put(x,y,s,line('M-61 149L0 0L61 149',navy,13)+
      '<circle r="116" fill="none" stroke="#ba495e" stroke-width="9"/><g class="spin">'+rim+'</g>'+dot(0,0,23,red)+dot(0,0,13,gold));
  }
  const coaster = repeat(35,i=> {
    const x=i*22-23,y=282-65*Math.cos((x-195)/66);
    return line('M'+x+' '+y+'V355','#277592',6);
  })+line('M-14 347C74 353 112 217 195 217S314 347 404 347S519 217 608 217S733 347 815 347',paper,20)+
    line('M-14 347C74 353 112 217 195 217S314 347 404 347S519 217 608 217S733 347 815 347',red,11);
  const balloon = put(0,0,1,rect(-9,46,18,16,navy,3)+path('M-12 41C-89 -47 88 -47 12 41Z',red)+path('M-4 41C-36 -47 36 -47 4 41Z',gold));
  function tower(x,y,s,wall,roof) {
    return put(x,y,s,rect(-25,-99,50,107,wall)+rect(2,-99,23,107,'#56226933')+
      rect(-30,-103,60,14,paper)+path('M-36 -101L0 -186L36 -101Z',roof)+
      path('M0 -186L0 -101H36Z','#1d125533')+rect(-7,-76,14,28,gold,7)+
      line('M0 -178V-209',roof,3)+path('M1 -210L31 -202L1 -193Z',red));
  }
  const castle = (wall,roof) => tower(393,328,1.23,wall,roof)+tower(317,353,.95,wall,roof)+tower(477,353,1,wall,roof)+
    rect(260,284,281,75,wall)+rect(255,279,291,12,roof)+tower(263,365,.64,wall,roof)+tower(537,365,.65,wall,roof)+
    tower(352,304,.5,wall,roof)+tower(435,306,.59,wall,roof)+path('M364 367V334Q394 278 424 334V367Z',roof)+dot(395,247,20,roof)+dot(395,247,13,gold);
  const hillsNight = path('M0 308L89 227L150 270L194 219L322 332L502 327L585 236L626 268L719 167L800 282V427H0Z','#544282');
  const beam = x=>put(x,361,1,path('M0 0L-228 -379H-86Z','#fffbc142')+path('M0 0L170 -354H61Z','#fffbc14f'));
  function marquee(title,x,y,width,c) {
    const bulbs=repeat(18,i=>dot(12+i*(width-24)/17,10,3,paper)+dot(12+i*(width-24)/17,83,3,paper));
    return put(x,y,1,rect(-6,-6,width+12,105,c,18)+rect(0,0,width,93,gold,14)+rect(9,18,width-18,57,paper,9)+bulbs+
      `<text x="${width/2}" y="61" text-anchor="middle" font-family="Lilita" font-size="44" fill="${c}">${title}</text>`);
  }
  function globe(r,color) {
    return dot(0,0,r,color)+repeat(3,i=>`<ellipse rx="${r*(i+1)/4}" ry="${r}" fill="none" stroke="#fff7be" stroke-width="4"/>`)+
      repeat(5,i=>line('M-'+r*Math.sqrt(1-((i-2)*.34)**2)+' '+(i-2)*r*.34+'h'+2*r*Math.sqrt(1-((i-2)*.34)**2),paper,3));
  }
  const shutter = (color) => repeat(2,i=>`<g transform="translate(${i*800} 0) scale(${i?-1:1} 1)">`+
    path('M0 0H185Q191 165 85 253Q127 287 155 430H0Z',color)+
    path('M19 0H89Q107 150 57 246Q106 308 112 430H75L40 266L0 413V180Z','#39072b40')+line('M31 241L89 254',gold,16)+'</g>');
  function scenes(id,ground,ink) {
    switch(id) {
    case 'parks':
      return clouds+dot(553,223,77,'#fff5be')+skyline('#6bc6bd')+coaster+wheel(347,249,.86)+
        '<g class="drift">'+put(612,153,1.13,balloon)+put(123,183,.64,balloon)+'</g>' +hedge('#127f82')+water('#1cacb2')+palms('#07546a');
    case 'vacation':
      return dot(315,269,111,'#fff699')+clouds+hills('#48ac9d')+water('#038eac')+
        path('M-2 335Q213 274 434 373T803 335V433H-2Z','#ffe297')+
        put(534,246,1,rect(-4,0,8,146,ink)+path('M-127 0Q0 -123 127 0Z',red)+path('M-70 0Q0 -123 70 0Z',paper)+path('M-25 0Q0 -123 25 0Z',red),13)+
        badge('vacation',322,254,141)+palm(108,386,1.61,ground)+palm(173,415,1,ink)+palm(788,415,1.65,ink);
    case 'food':
      return repeat(13,i=>rect(i*66,-60,66,193+Math.abs(6-i)*10,i%2?paper:'#ff6481',33))+
        repeat(100,i=>put(i*193%805,154+i*79%238,1,rect(-3,-10,7,22,[paper,red,'#57dacb',gold][i%4],4),i*73))+
        repeat(5,i=>put(i*179+53,i%2?260:319,1,dot(0,0,96,'#a64e45')+dot(0,-10,92,[red,'#58d9c6',gold,paper,'#c794f6'][i])+dot(0,0,38,'#a64e45')+dot(0,7,31,'#f5ba90')+
          repeat(12,j=>put(0,0,1,rect(0,-78,9,23,[red,navy,paper,gold][j%4],5),j*30)),i*41))+
        rect(0,346,800,100,ground)+repeat(18,i=>rect(i*48,352,24,24,paper)+rect(i*48+24,376,24,24,paper))+badge('food',291,155,237);
    case 'mime':
      return beam(310)+beam(492)+stars+rect(0,351,800,70,ground)+shutter('#ab2666')+badge('mime',273,132,255)+
        repeat(16,i=>dot(25+i*50,395,8,gold));
    case 'epcot':
      return stars+burst(150,170,.9,'#ffe1ad')+burst(658,191,.83,'#a3eeff')+skyline('#6f5db2')+
        line('M351 303L318 386M446 303L477 386',ground,26)+
        '<defs><clipPath id="sphere"><circle cx="400" cy="226" r="127"/></clipPath></defs><g clip-path="url(#sphere)">'+
        dot(400,226,127,'#566edb')+repeat(9,j=>repeat(10,i=>put(221+i*35+(j%2)*17.5,97+j*30,1,
          path('M0 30L17.5 0L35 30Z',['#ffffff','#d0f5ff','#9dd7ff','#aaa8f9','#8977d2'][Math.min(4,Math.floor((i+j)/3))])+
          path('M0 30L17.5 0V20Z','#ffffff60')+path('M0 30L17.5 20L35 30Z','#06198943'))))+'</g>'+
        path('M-10 324Q425 398 810 290V308Q425 415 -10 341Z',paper)+
        put(517,302,1,rect(0,0,197,31,paper,15)+rect(12,6,160,12,navy,5)+rect(2,20,186,5,red),-8)+water(ground)+palms(ink);
    case 'kingdom':
      return stars+burst(177,210,1.05,paper)+burst(607,155,.9,'#ffe06c')+hills('#c980b6')+castle('#ffe3c4','#6344a0')+
        hedge('#904786')+water(ground)+repeat(6,i=>put(i<3?i*76:800-(i-3)*76,410,1+i%3*.26,path('M-38 0L0 -104L38 0Z','#592665')));
    case 'hollywood':
      return dot(505,256,127,'#ffef9f')+beam(186)+beam(656)+skyline('#c54a63')+
        repeat(5,i=>rect(193+i*85,259-Math.min(i,4-i)*41,78,218,'#8e2b59')+rect(205+i*85,268-Math.min(i,4-i)*41,53,193,'#ffae61'))+
        marquee('HOLLYWOOD',229,233,348,ink)+rect(0,352,803,78,ground)+path('M321 323H477L646 430H154Z',red)+palms(ink);
    case 'galaxy':
      return stars+dot(607,184,88,'#ff8a63')+dot(648,153,82,'#cd5360')+dot(178,251,42,'#ffefba')+
        path('M-5 299L135 265L149 205L183 202L208 300L348 340L580 306L688 231L751 254L800 176V422H-5Z','#82438f')+
        hills(ground)+put(349,228,1.8,badge('galaxy',-55,-55,110),13)+repeat(9,i=>put(63+i*107,188+i*57%132,1,line('M0 0L59 -28','#9df8ff',4)));
    case 'epic':
      return stars+burst(168,202,.94,gold)+burst(633,152,.73,paper)+skyline('#328991')+
        put(400,247,1,globe(114,'#15828b')+'<ellipse rx="194" ry="48" stroke="#ffca59" stroke-width="17" fill="none" transform="rotate(-24)"/>'+
          '<ellipse rx="69" ry="152" stroke="#f39836" stroke-width="10" fill="none" transform="rotate(34)"/>'+badge('spark',-57,-56,114))+
        hedge('#156779')+water(ground)+palm(74,410,1.2,ink)+palm(767,426,1.6,ink);
    case 'islands':
      return clouds+dot(322,205,87,'#fff4a4')+path('M-5 356L108 203L158 260L226 147L351 333L541 134L622 215L693 135L808 277V403H-5Z','#31a082')+
        path('M455 351L538 152L573 193L533 350Z','#b0fff7')+hedge('#0d7860')+water('#15a8af')+
        put(399,356,1,path('M-84 0L-42 -153H33L76 0Z','#ffe5b3')+path('M-60 -85H51L62 -42H-72Z',red)+rect(-48,-192,89,46,ink)+
          rect(-31,-186,56,33,gold)+path('M-65 -191L-5 -236L59 -191Z',red)+rect(-65,-149,124,17,ink)+rect(-27,-49,45,49,ink,14))+
        palms('#034e43')+palm(139,429,1.33,ink)+palm(633,417,1,ink);
    case 'studios':
      return clouds+beam(117)+beam(670)+skyline('#5289ba')+
        put(402,238,1,globe(128,ground),-18)+marquee('STUDIOS',246,195,310,ink)+water(ground)+palms(ink)+badge('studios',58,219,162);
    case 'magic':
      return stars+dot(567,207,94,'#ffdf97')+hillsNight+castle('#5e4c82',ink)+hedge(ground)+water(ink)+
        repeat(9,i=>put(10+i*93,207+i*53%109,.59+i%4*.16,rect(-6,0,12,41,paper,3)+path('M0 -25Q16 -2 0 -1Q-15 -4 0 -25',gold)));
    case 'movie':
      return stars+beam(174)+beam(580)+skyline(ground)+rect(225,165,350,211,ink,13)+rect(241,181,318,169,paper,6)+
        badge('movie',318,184,161)+repeat(10,i=>rect(i*87-22,338+i%2*20,81,109,'#922d53',27)+rect(i*87-19,345+i%2*20,75,107,ink,27))+
        shutter('#ac2647');
    case 'mix':
      return clouds+hills('#62cf94')+hedge('#259262')+repeat(4,i=>badge('coin',49+i*212,178+i%2*41,64))+
        badge('block',300,157,191)+rect(0,346,802,82,ground)+repeat(14,i=>rect(i*60,346,58,40,'#baff67',15))+badge('mix',562,243,167);
    case 'race':
      return stars+skyline('#684290')+hills(ground)+repeat(6,i=>line('M-11 '+(297+i*18)+'Q195 '+(143+i*18)+' 405 '+(271+i*18)+'T825 '+(233+i*18),[red,gold,'#4ae7c7','#40bfff','#a36cf9',paper][i],18))+
        badge('race',283,133,245)+repeat(17,i=>rect(i*48,379,48,48,i%2?paper:ink));
    case 'act':
      return beam(258)+beam(545)+repeat(6,i=>badge('coin',i*136+25,162+i%2*47,60))+rect(-1,353,802,75,ground)+
        shutter('#bb2842')+badge('act',266,126,257)+badge('mix',456,268,124);
    }
  }
  function render(id) {
    const [sky,horizon,ground,ink] = themes[id];
    return `<svg aria-hidden="true" viewBox="0 0 800 420" preserveAspectRatio="none">
      <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".84" stop-color="${horizon}"/></linearGradient></defs>
      <rect width="800" height="420" fill="url(#sky)"/>${scenes(id,ground,ink)}</svg>`;
  }
  return {themes,render};
})();
if (typeof module !== 'undefined') module.exports = postcards;
