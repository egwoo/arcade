/* All of the drawings: crests, hourglasses, the Hat, the Goblet, the Snitch and the night scene. */
(function (root) {
const HOUSES = {
  g: { name: 'Gryffindor', a: '#a3161f', b: '#e9b93c', gem: '#e0313d', gems: 'rubies' },
  h: { name: 'Hufflepuff', a: '#efb71f', b: '#241c17', gem: '#ffce3a', gems: 'topazes' },
  r: { name: 'Ravenclaw', a: '#1f3f8f', b: '#c58b52', gem: '#4a86f0', gems: 'sapphires' },
  s: { name: 'Slytherin', a: '#1a6b42', b: '#d5dbe0', gem: '#2fc27a', gems: 'emeralds' }
};
const star = (cx, cy, n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
  return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1);
}).join(' ');

const BEAST = {
  g: `<polygon points="${star(50, 56, 13, 34, 25)}" fill="#b9781c" stroke="#b9781c" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="${star(50, 56, 11, 28, 21)}" fill="#e9b93c" stroke="#e9b93c" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="35" cy="40" r="6" fill="#d39a2b"/><circle cx="65" cy="40" r="6" fill="#d39a2b"/>
    <path d="M33 50Q34 38 50 38T67 50Q66 60 60 66Q57 76 50 76T40 66Q34 60 33 50Z" fill="#f6d983"/>
    <path d="M37 50l10 3-7 3zM63 50l-10 3 7 3z" fill="#3a1408"/><path d="M44 62h12l-6 7z" fill="#5d1c10"/>
    <path d="M50 69v3M43 74q4 1 7-2q3 3 7 2" stroke="#5d1c10" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  h: `<path d="M24 46Q20 34 29 33T38 38Q50 32 62 38Q63 32 71 33T76 46Q78 62 64 72Q58 86 50 86T36 72Q22 62 24 46Z" fill="#241c17"/>
    <path d="M44 37h12l3 24q-2 14-9 18q-7-4-9-18z" fill="#fbf6ea"/>
    <path d="M27 45q-2 14 10 24q-2-14-3-29zM73 45q2 14-10 24q2-14 3-29z" fill="#fbf6ea"/>
    <circle cx="38" cy="53" r="3" fill="#fff"/><circle cx="62" cy="53" r="3" fill="#fff"/><circle cx="38.5" cy="53.5" r="1.7"/><circle cx="61.5" cy="53.5" r="1.7"/>
    <ellipse cx="50" cy="78" rx="6" ry="4.5" fill="#120d0a"/>`,
  r: `<path d="M50 42Q38 24 16 30Q20 36 17 40Q22 45 20 50Q27 54 27 60Q36 61 42 66L38 84L50 78L62 84L58 66Q64 61 73 60Q73 54 80 50Q78 45 83 40Q80 36 84 30Q62 24 50 42Z" fill="#c58b52"/>
    <path d="M50 46Q38 32 22 34M50 52Q40 42 26 44M50 59Q42 51 32 53M50 46Q62 32 78 34M50 52Q60 42 74 44M50 59Q58 51 68 53" stroke="#70451f" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M43 40Q42 26 51 26Q59 26 60 35L66 38L59 41Q59 52 50 62Q43 52 43 40Z" fill="#e3b27c"/><circle cx="54" cy="34" r="2" fill="#2a160a"/><path d="M60 35l6 3-7 3z" fill="#f4d060"/>`,
  s: `<path d="M34 80Q70 86 69 71T45 60T35 44T58 31" fill="none" stroke="#7f8b93" stroke-width="13" stroke-linecap="round"/>
    <path d="M34 78Q69 84 67 71T44 58T36 44T58 30" fill="none" stroke="#e3e9ed" stroke-width="9" stroke-linecap="round"/>
    <path d="M54 22Q70 18 76 30Q72 38 58 38Q50 30 54 22Z" fill="#e3e9ed"/><circle cx="64" cy="27" r="2.2" fill="#11402a"/>
    <path d="M75 31l8 2M80 32l5-2M80 32l4 4" stroke="#d8323c" stroke-width="2" stroke-linecap="round"/>`
};
function crest(k, label) {
  const h = HOUSES[k], alt = { g: '#7c0e16', h: '#fff0b8', r: '#142c68', s: '#0f4b2d' }[k];
  return `<svg class="crest" viewBox="0 0 100 112" ${label ? `role="img" aria-label="${h.name}"` : 'aria-hidden="true"'}>
  <path d="M8 8Q30 14 50 5Q70 14 92 8V58Q90 92 50 109Q10 92 8 58Z" fill="${h.b}"/>
  <path d="M13 14Q31 19 50 11Q69 19 87 14V58Q85 88 50 103Q15 88 13 58Z" fill="${h.a}"/>
  <path d="M50 11Q69 19 87 14V58Q85 88 50 103Z" fill="${alt}"/>${BEAST[k]}</svg>`;
}
function hourglass(k, frac) {
  const h = HOUSES[k], f = Math.max(0, Math.min(1, frac)), low = 44 * f, top = 38 * (1 - f);
  return `<svg class="glass" viewBox="0 0 64 120" aria-hidden="true"><defs>
  <pattern id="gem-${k}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${h.a}"/><path d="M3.5 0L7 3.5L3.5 7L0 3.5Z" fill="${h.gem}"/><path d="M3.5 0L5 2.6L3.5 3.4L2 2.6Z" fill="#fff" opacity=".65"/></pattern>
  <clipPath id="gl"><path d="M12 14H52V34Q52 50 35 58V62Q52 70 52 86V106H12V86Q12 70 29 62V58Q12 50 12 34Z"/></clipPath></defs>
  <path d="M12 14H52V34Q52 50 35 58V62Q52 70 52 86V106H12V86Q12 70 29 62V58Q12 50 12 34Z" fill="#cfe3ea" opacity=".22"/>
  <g clip-path="url(#gl)"><rect class="gt" x="8" y="${58 - top}" width="48" height="${top}" fill="url(#gem-${k})"/><rect class="gb" x="8" y="${106 - low}" width="48" height="${low}" fill="url(#gem-${k})"/></g>
  <path d="M17 18V34Q17 44 24 50M17 102V88Q17 78 24 72" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
  <rect x="5" y="6" width="54" height="9" rx="3" fill="#c79a45"/><rect x="5" y="105" width="54" height="9" rx="3" fill="#a97a2c"/><rect x="5" y="6" width="54" height="3" rx="1.5" fill="#f1d387"/>
  <path d="M8 15V105M56 15V105" stroke="#a97a2c" stroke-width="3"/></svg>`;
}
const hat = `<svg class="hat" viewBox="0 0 320 300" aria-hidden="true">
  <ellipse cx="160" cy="276" rx="140" ry="14" fill="#000" opacity=".3"/>
  <path d="M10 250Q40 214 100 222Q160 206 222 222Q286 216 312 252Q270 282 160 280T10 250Z" fill="#4a3220"/>
  <path d="M10 250Q40 214 100 222Q160 206 222 222Q286 216 312 252Q230 236 160 238T10 250Z" fill="#7a5636"/>
  <path d="M78 236Q96 170 112 124Q124 84 160 58Q196 30 246 40Q262 44 262 56Q240 58 226 78Q210 104 224 150Q236 190 246 236Q160 256 78 236Z" fill="#6b4a2e"/>
  <path d="M160 58Q196 30 246 40Q262 44 262 56Q240 58 226 78Q210 104 224 150Q236 190 246 236Q216 244 190 246Q196 170 178 120Q168 84 196 60Q176 56 160 58Z" fill="#4a3220"/>
  <path d="M116 122Q150 136 176 116M104 150Q120 146 128 150" stroke="#38230f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g class="eyes"><path d="M106 158Q124 142 142 160Q124 168 106 158Z" fill="#1d1007"/><path d="M164 160Q184 140 206 156Q186 170 164 160Z" fill="#1d1007"/><circle cx="126" cy="157" r="3.5" fill="#f2c65b"/><circle cx="184" cy="156" r="3.5" fill="#f2c65b"/></g>
  <path d="M98 144Q124 126 148 148M160 148Q186 124 214 144" stroke="#8d6743" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path class="mouth" d="M94 192Q126 206 160 201Q196 206 226 190Q204 226 162 224T94 192Z" fill="#1d1007"/>
  <path d="M78 236Q160 256 246 236L243 224Q160 243 81 224Z" fill="#2f1c0d"/><path d="M206 74l20 18-6 12-20-16z" fill="#8d5a3a" stroke="#2f1c0d" stroke-width="2" stroke-dasharray="4 3"/></svg>`;

const wing = `<path d="M0 0Q-18-34-62-36Q-56-28-48-26Q-62-26-70-20Q-60-14-50-14Q-60-10-64-4Q-34 6 0 0Z" fill="#f4ecd2"/><path d="M-4-3Q-24-24-54-30M-6-2Q-30-14-60-19M-6-1Q-30-6-56-6" stroke="#b99a50" stroke-width="2" fill="none"/>`;
const snitch = `<svg viewBox="-80 -50 160 100" aria-hidden="true"><defs><radialGradient id="sg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#e8b52f"/><stop offset="1" stop-color="#8a5a0c"/></radialGradient></defs>
  <g class="wl">${wing}</g><g transform="scale(-1 1)"><g class="wr">${wing}</g></g>
  <circle r="19" fill="url(#sg)"/><path d="M-18-4Q0 6 18-4M-6-18Q-12 0-6 18M6-18Q12 0 6 18" stroke="#80540e" stroke-width="1.6" fill="none"/></svg>`;

const owl = `<svg class="bird" viewBox="-110 -80 220 170" aria-hidden="true"><g class="ow"><path d="M-14-4Q-50-62-104-54Q-96-42-100-34Q-90-24-90-14Q-78-8-74 2Q-44 14-14 14Z" fill="#f7f3e8"/><path d="M-22-2Q-56-40-92-42M-22 4Q-56-20-86-22M-22 10Q-50-2-74-4" stroke="#c9bfa6" stroke-width="3" fill="none"/></g>
  <g transform="scale(-1 1)"><g class="ow"><path d="M-14-4Q-50-62-104-54Q-96-42-100-34Q-90-24-90-14Q-78-8-74 2Q-44 14-14 14Z" fill="#e6dfcd"/><path d="M-22-2Q-56-40-92-42M-22 4Q-56-20-86-22" stroke="#b9ae94" stroke-width="3" fill="none"/></g></g>
  <g transform="rotate(-6 0 62)"><rect x="-30" y="46" width="60" height="38" rx="2" fill="#ecd9ab"/><path d="M-30 46L0 68L30 46" fill="none" stroke="#a5824d" stroke-width="2.5"/><circle cy="67" r="8" fill="#8e1b1e"/></g>
  <path d="M-10 42v8M10 42v8" stroke="#d99a2b" stroke-width="5" stroke-linecap="round"/><ellipse cy="14" rx="25" ry="32" fill="#fffdf5"/><path d="M-12 12l4 4 4-4M4 12l4 4 4-4M-6 24l4 4 4-4M-14 30l4 4M8 30l4 4" stroke="#b9ae94" stroke-width="2.4" fill="none"/>
  <ellipse cy="-24" rx="27" ry="23" fill="#fffdf5"/><circle cx="-10" cy="-25" r="8" fill="#f2b62f"/><circle cx="10" cy="-25" r="8" fill="#f2b62f"/><circle cx="-9" cy="-25" r="4" fill="#1b130b"/><circle cx="9" cy="-25" r="4" fill="#1b130b"/><path d="M-4-18h8l-4 9z" fill="#4a3a28"/></svg>`;
const wand = `<svg viewBox="0 0 150 60" aria-hidden="true"><path d="M8 8L96 40L92 48L6 13Z" fill="#8a5a34"/><path d="M90 36L140 54L136 60L86 48Z" fill="#4a2c16"/><path d="M92 34l8 3-6 14-8-3zM112 42l5 2-5 13-5-2z" fill="#c99a5b"/></svg>`;
const goblet = `<svg class="goblet" viewBox="0 0 300 420" aria-hidden="true"><defs><linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#8a5f36"/><stop offset=".4" stop-color="#6a4424"/><stop offset="1" stop-color="#38210f"/></linearGradient><linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eaffff"/><stop offset=".4" stop-color="#59c4f5"/><stop offset="1" stop-color="#2a57d0"/></linearGradient></defs>
  <g class="fire"><path d="M70 196Q40 130 88 84Q86 118 108 124Q96 60 150 6Q150 62 184 90Q196 74 192 52Q246 112 232 196Z" fill="url(#fl)"/><path d="M104 196Q88 150 122 122Q126 146 140 148Q138 104 162 82Q168 122 190 142Q208 166 196 196Z" fill="#dffaff" opacity=".75"/></g>
  <path d="M54 188H246Q246 288 168 306V350Q206 360 222 392H78Q94 360 132 350V306Q54 288 54 188Z" fill="url(#wd)"/>
  <ellipse cx="150" cy="188" rx="96" ry="17" fill="#2a1609"/><ellipse cx="150" cy="190" rx="82" ry="11" fill="#7fd8ff"/>
  <path d="M60 220Q150 252 240 220M70 252Q150 284 230 252" stroke="#2a1609" stroke-width="4" fill="none"/><path d="M84 232l12 12 12-6M126 244l12 12 12-10M172 246l12 8 12-14M212 234l8 8" stroke="#c8965a" stroke-width="3" fill="none"/>
  <ellipse cx="150" cy="328" rx="26" ry="10" fill="#4c2d15"/><ellipse cx="150" cy="394" rx="76" ry="11" fill="#38210f"/></svg>`;

const cup = `<svg class="cup" viewBox="0 0 220 260" aria-hidden="true"><defs><linearGradient id="sv" x1="0" x2="1"><stop offset="0" stop-color="#fffdf2"/><stop offset=".45" stop-color="#d9dee2"/><stop offset="1" stop-color="#7f8a94"/></linearGradient></defs>
  <path d="M58 40Q6 34 14 84Q22 124 70 126M162 40Q214 34 206 84Q198 124 150 126" fill="none" stroke="#aab4bc" stroke-width="12" stroke-linecap="round"/>
  <path d="M48 24H172Q174 128 122 156V196Q152 202 160 224H60Q68 202 98 196V156Q46 128 48 24Z" fill="url(#sv)"/><ellipse cx="110" cy="24" rx="62" ry="11" fill="#68737c"/><ellipse cx="110" cy="26" rx="52" ry="7" fill="#3d454c"/>
  <polygon points="${star(110, 86, 5, 28, 12)}" fill="#e9b93c" stroke="#94681a" stroke-width="2"/><rect x="50" y="222" width="120" height="26" rx="4" fill="#2c1c12"/><rect x="50" y="222" width="120" height="6" rx="3" fill="#6b4a2e"/></svg>`;

/* The castle over the lake. The seeded generator keeps the stars in the same places every time. */
function scene() {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 150 }, () => `<circle cx="${(R() * 1600).toFixed(0)}" cy="${(R() * 560).toFixed(0)}" r="${(R() * 1.6 + .5).toFixed(1)}" opacity="${(R() * .6 + .3).toFixed(2)}"/>`).join('');
  const win = (x, y, w = 5) => `<path d="M${x - w} ${y + w * 2.6}V${y}Q${x} ${y - w * 1.8} ${x + w} ${y}V${y + w * 2.6}Z"/>`;
  let lights = '';
  const tower = (x, w, top, base, roof, rows, cols = 1) => {
    for (let i = 0; i < rows; i++) for (let c = 0; c < cols; c++) if (R() > .22) lights += win(x + w * (c + 1) / (cols + 1), top + 26 + i * 36, Math.min(5, w / 12));
    return `<path d="M${x} ${top}H${x + w}V${base}H${x}Z" fill="#22354a"/><path d="M${x + w * .56} ${top}H${x + w}V${base}H${x + w * .56}Z" fill="#17263a"/><path d="M${x} ${top}h4V${base}h-4z" fill="#58789a"/>
    <path d="M${x - 6} ${top}h${w + 12}v8h-${w + 12}z" fill="#101c2c"/>${roof ? `<path d="M${x - 9} ${top}Q${x + w * .4} ${top - roof * .4} ${x + w / 2} ${top - roof}Q${x + w * .6} ${top - roof * .4} ${x + w + 9} ${top}Z" fill="#1b2b41"/><path d="M${x + w / 2} ${top - roof}Q${x + w * .6} ${top - roof * .4} ${x + w + 9} ${top}H${x + w / 2}Z" fill="#101b2b"/><path d="M${x + w / 2} ${top - roof}v-14" stroke="#101b2b" stroke-width="2"/>` : ''}`;
  };
  const back = [[560, 44, 500, 690, 90, 3], [690, 50, 430, 690, 110, 4], [1010, 46, 470, 690, 90, 4], [900, 40, 400, 690, 100, 5]].map(a => tower(...a)).join('');
  const front = tower(610, 100, 590, 720, 0, 2, 3) + tower(706, 200, 560, 730, 0, 3, 6) + `<path d="M698 560L730 506H882L914 560Z" fill="#14233a"/><path d="M730 506H882l8 13H722z" fill="#2c425b"/>` +
    tower(790, 62, 372, 730, 150, 6, 1) + tower(600, 48, 520, 730, 96, 4) + tower(930, 70, 520, 740, 120, 5, 2) + tower(1000, 110, 610, 740, 0, 2, 3) + tower(1096, 44, 560, 760, 86, 3) + tower(500, 38, 610, 770, 72, 2);
  const arches = Array.from({ length: 7 }, (_, i) => `<path d="M${1150 + i * 58} 790v-60q0-26 22-26t22 26v60z" fill="#33506a"/>`).join('');
  const castle = `${back}<path d="M1128 678H1580V700H1128Z" fill="#1c2d42"/><path d="M1128 690H1580V800H1128Z" fill="#16253a"/>${arches}${front}
    <path d="M400 812Q440 770 480 764Q500 726 560 722Q640 700 760 716Q900 700 1010 722Q1100 722 1140 760Q1180 776 1210 812Z" fill="#101c2b"/><path d="M400 812Q440 770 480 764Q500 726 560 722Q600 714 640 712Q560 748 540 780Q520 800 500 812Z" fill="#294058"/><path d="M700 740l40 30-20 42M860 736l-16 34 30 42M1010 744l30 40" stroke="#294058" stroke-width="5" fill="none"/>`;
  const boat = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="30" rx="120" ry="9" fill="#f7cf7a" opacity=".22"/><circle cx="56" cy="-34" r="34" fill="#ffd98a" opacity=".25"/>
    <path d="M-34 2q2-26 12-26t12 26zM-8 2q2-30 13-30t13 30zM20 2q1-22 10-22t10 22z" fill="#0a111b"/><circle cx="-22" cy="-28" r="8" fill="#0a111b"/><circle cx="5" cy="-33" r="9" fill="#0a111b"/><circle cx="30" cy="-25" r="7" fill="#0a111b"/>
    <path d="M56 2v-34" stroke="#0a111b" stroke-width="4"/><path d="M50-44h12v16H50z" fill="#ffe3a0"/><path d="M-70-2H74Q62 26 36 26H-36Q-60 24-70-2Z" fill="#1c120c"/><path d="M-70-2H74l-3 7H-66z" fill="#7a5330"/></g>`;
  return `<svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424"/><stop offset=".55" stop-color="#1d3a57"/><stop offset="1" stop-color="#6d93a3"/></linearGradient>
  <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6377"/><stop offset=".35" stop-color="#142a3e"/><stop offset="1" stop-color="#070d17"/></linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#f6eccb" stop-opacity=".5"/><stop offset="1" stop-color="#f6eccb" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="820" fill="url(#sky)"/><g fill="#f5efda">${stars}</g>
  <circle cx="960" cy="410" r="260" fill="url(#halo)"/><circle cx="960" cy="410" r="84" fill="#f6eccb"/><path d="M930 372q20-14 34 4t-12 22-30-6zM986 430q16-6 18 10t-18 8zM934 446q12-2 12 8t-14 4z" fill="#ddcf9f"/>
  <path d="M0 470q160-34 330-10t300-8q-190 44-350 30T0 500zM1120 330q180-26 300 0t180-14v26q-140 26-240 8t-240-20z" fill="#9db7c0" opacity=".16"/>
  <path d="M0 700Q140 560 300 650T620 690T1000 680T1330 610T1600 700V820H0Z" fill="#33536a"/><path d="M0 760Q180 650 380 740T820 770T1260 720T1600 740V820H0Z" fill="#20384f"/>
  <g transform="translate(96 97.4) scale(.88)"><g>${castle}</g><g fill="#ffd27a">${lights}</g></g>
  <rect y="810" width="1600" height="190" fill="url(#lake)"/><g transform="translate(96 1522.6) scale(.88 -.88)" opacity=".2"><g>${castle}</g><g fill="#ffd27a">${lights}</g></g>
  <path d="M900 832h130M880 850h170M910 872h110M890 900h150M930 930h80" stroke="#f6eccb" stroke-width="4" opacity=".35" stroke-linecap="round"/>
  <path d="M0 812h1600v5H0z" fill="#86a9b4" opacity=".35"/>
  <g class="boats">${boat(660, 872, .62)}${boat(1180, 868, .55)}${boat(400, 880, .7)}${boat(1420, 925, .9)}${boat(180, 940, 1.05)}</g></svg>`;
}
/* The Great Hall: tall windows, an enchanted ceiling and four long tables running to the staff table. */
function hall() {
  const arch = (x, w, y, h) => `<path d="M${x} ${y + h}V${y + w * .7}Q${x} ${y + w * .2} ${x + w / 2} ${y}Q${x + w} ${y + w * .2} ${x + w} ${y + w * .7}V${y + h}Z"/>`;
  const side = [[20, 120, 210, 420], [200, 92, 270, 336], [340, 70, 316, 270], [448, 52, 352, 218]].map(([x, w, y, h]) =>
    `<g><g fill="#0c1826" transform="translate(-8 -10)">${arch(x, w + 16, y, h + 18)}</g><g fill="url(#pane)">${arch(x, w, y, h)}</g><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * .45}H${x + w}M${x} ${y + h * .72}H${x + w}" stroke="#0c1826" stroke-width="${w / 20}"/></g>`).join('');
  const table = (a, b, c, d, col) => `<path d="M${c} 640H${d}L${b} 1000H${a}Z" fill="#5a3a20"/><path d="M${c + (d - c) * .36} 640H${c + (d - c) * .64}L${a + (b - a) * .64} 1000H${a + (b - a) * .36}Z" fill="${col}"/>
    ${[660, 700, 760, 850, 960].map(y => { const t = (y - 640) / 360, x = (c + d) / 2 + ((a + b) / 2 - (c + d) / 2) * t, k = .35 + t * 1.1; return `<circle cx="${x}" cy="${y - 16 * k}" r="${26 * k}" fill="#ffd873" opacity=".13"/><path d="M${x - 2.5 * k} ${y}v${-16 * k}h${5 * k}v${16 * k}z" fill="#f4e6c0"/><circle cx="${x}" cy="${y - 20 * k}" r="${4 * k}" fill="#ffd873"/>`; }).join('')}`;
  return `<svg class="hallbg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424"/><stop offset="1" stop-color="#2b5170"/></linearGradient>
  <linearGradient id="pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7f9c"/><stop offset="1" stop-color="#d9b16a"/></linearGradient>
  <linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3b30"/><stop offset="1" stop-color="#1c1510"/></linearGradient></defs>
  <rect width="1600" height="660" fill="url(#ceil)"/><path d="M0 120L560 400V640H0Z" fill="#1c2c3b"/><path d="M1600 120L1040 400V640H1600Z" fill="#16242f"/><path d="M0 120L560 400M1600 120L1040 400" stroke="#4d6578" stroke-width="7"/>
  <path d="M560 400L800 250L1040 400V640H560Z" fill="#24384a"/><path d="M560 400L800 250L1040 400" stroke="#4d6578" stroke-width="7" fill="none"/>${side}<g transform="translate(1600 0) scale(-1 1)">${side}</g>
  <g fill="#101c29">${arch(716, 168, 318, 262)}</g><g fill="url(#pane)">${arch(726, 148, 330, 246)}</g><path d="M800 330V576M726 440H874M726 510H874M763 350V576M837 350V576" stroke="#101c29" stroke-width="5"/>
  <path d="M0 640H1600V1000H0Z" fill="url(#flr)"/><path d="M590 600H1010V644H590Z" fill="#6b4526"/><path d="M580 594H1020V606H580Z" fill="#8a5f36"/>
  ${table(-230, 60, 596, 640, '#a3161f')}${table(330, 600, 706, 750, '#efb71f')}${table(1000, 1270, 850, 894, '#1f3f8f')}${table(1540, 1830, 960, 1004, '#1a6b42')}</svg>`;
}
const feet = `<svg viewBox="0 0 40 26" aria-hidden="true"><g fill="currentColor"><path d="M1 6q0-3 3-3t3 3-3 3-3-3zM8.500 6q0-4 7-4 5 0 5 4t-5 4q-7 0-7-4z"/><path d="M20 20q0-3 3-3t3 3-3 3-3-3zM27.500 20q0-4 7-4 5 0 5 4t-5 4q-7 0-7-4z"/></g></svg>`; // heel behind, sole in front, walking right
const ART = { HOUSES, crest, hourglass, hat, snitch, owl, wand, goblet, cup, scene, hall, feet, star };
if (typeof module !== 'undefined') module.exports = ART; else root.ART = ART;
})(this);
