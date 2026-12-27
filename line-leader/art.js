/* All drawn here: six park posters, 37 pins and the characters. Original shapes only. */
const THEME = {
  epcot: { sky: '#241a5e', b1: '#3a2a8c', b2: '#5a3fb8', far: '#1a1247', near: '#120c36', hot: '#ff6f59', sun: '#ffcf56', tag: 'Tomorrow is right around the lagoon' },
  mk: { sky: '#5b1a5e', b1: '#8a2468', b2: '#c93d6d', far: '#3b1147', near: '#250a33', hot: '#e8396b', sun: '#ffd166', tag: 'Follow the lights to the castle' },
  hs: { sky: '#a8321f', b1: '#cf4a22', b2: '#ee7a2c', far: '#6b1d25', near: '#3c1020', hot: '#d63a26', sun: '#ffd27a', tag: 'Lights, camera, get in line' },
  epic: { sky: '#0c3b46', b1: '#125766', b2: '#1c7f86', far: '#0a2b38', near: '#061d28', hot: '#0f8a83', sun: '#ffd98a', tag: 'Pick a portal' },
  ioa: { sky: '#1791a8', b1: '#35b0bb', b2: '#74cfc6', far: '#0d6b62', near: '#0a4740', hot: '#dd6418', sun: '#ffe08a', tag: 'Adventure is just past the lighthouse' },
  usf: { sky: '#132a6b', b1: '#1d3f97', b2: '#2f62c8', far: '#0e1c4c', near: '#091334', hot: '#2f62d8', sun: '#ffd45c', tag: 'Tonight, everything is a movie' }
}
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296)
const stars = (n, seed, y = 150) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle class="tw" style="animation-delay:${(r() * -4).toFixed(1)}s" cx="${(r() * 400).toFixed()}" cy="${(r() * y).toFixed()}" r="${(.7 + r() * 1.3).toFixed(1)}" fill="#fff"/>`; return s }
const rings = (x, y, t) => `<rect width="400" height="300" fill="${t.sky}"/><g class="pulse" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="190" fill="${t.b1}"/><circle cx="${x}" cy="${y}" r="125" fill="${t.b2}"/></g>`
const burst = (x, y, r, c, d) => { let s = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = k => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`; s += `M${p(.35)}L${p(i % 2 ? .78 : 1)}` } return `<path class="burst" style="transform-origin:${x}px ${y}px;animation-delay:${d}s" d="${s}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` }
const SCENE = {
  epcot(t) {
    let f = ''; const cx = 200, cy = 128, R = 78, n = 9, h = R * 2 / n, w = h * 1.12, r = rng(7)
    for (let j = 0; j < n; j++) for (let i = -9; i < 9; i++) { const x = cx + i * w / 2, y = cy - R + j * h, up = (i + j) & 1, l = r(); f += `<path d="${up ? `M${x} ${y + h}h${w}l${-w / 2} ${-h}z` : `M${x} ${y}h${w}l${-w / 2} ${h}z`}" fill="${['#e9e2ff', '#cfc3f7', '#b3a3ea', '#8d7ad6'][Math.min(3, Math.floor(l * 2 + Math.max(0, (x - cx) / R + (y - cy) / R) * 1.3))]}" stroke="#5a48a8" stroke-width=".7"/>` }
    return rings(200, 128, t) + stars(34, 3) + burst(66, 62, 34, t.sun, 0) + burst(338, 50, 28, t.hot, -1.4) + `<clipPath id="ball"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><path d="M150 176l-16 52h16l18-40zM250 176l16 52h-16l-18-40z" fill="${t.near}"/><g clip-path="url(#ball)">${f}<path d="M200 206a78 78 0 0 0 78-78c0 0-4 62-78 78" fill="#241a5e55"/></g>
    <path d="M0 214h400v6H0z" fill="${t.far}"/><path d="M40 220v30M130 220v30M270 220v30M360 220v30" stroke="${t.far}" stroke-width="6"/><g class="mono"><path d="M0 200h104q16 0 22 14H0z" fill="#fff"/><path d="M0 207h117l3 4H0z" fill="${t.hot}"/><path d="M8 202h12v5H8zM26 202h12v5H26zM44 202h12v5H44zM62 202h12v5H62zM80 202h12v5H80z" fill="${t.sky}"/></g>
    <path d="M0 236q50-22 100 0t100 0 100 0 100 0v64H0z" fill="${t.near}"/>` },
  mk(t) {
    const tw = (x, y, w, h, r) => `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="${t.far}"/><path d="M${x - 4} ${y}h${w + 8}L${x + w / 2} ${y - r}z" fill="${t.near}"/><path d="M${x + w / 2} ${y - r}v-11l10 4-10 4" fill="${t.sun}"/><path d="M${x + w / 2 - 2.5} ${y + 13}a2.5 3 0 0 1 5 0v7h-5z" fill="${t.sun}"/>`
    return rings(200, 120, t) + stars(28, 9) + burst(80, 66, 40, t.sun, 0) + burst(322, 58, 46, '#fff', -.9) + burst(262, 26, 22, t.sun, -1.9) + `<path d="M110 176h180v70H110z" fill="${t.far}"/>${tw(112, 158, 20, 60, 34)}${tw(268, 158, 20, 60, 34)}${tw(140, 132, 20, 60, 40)}${tw(240, 132, 20, 60, 40)}${tw(168, 112, 18, 80, 42)}${tw(214, 112, 18, 80, 42)}${tw(188, 84, 24, 120, 56)}
    <path d="M178 246v-32a22 24 0 0 1 44 0v32z" fill="${t.sun}"/><path d="M186 246v-30a14 16 0 0 1 28 0v30z" fill="${t.hot}"/><path d="M110 176h6v-7h8v7h8v-7h8v7h8v-7h8v7h88v-7h8v7h8v-7h8v7h8v-7h8v7h6v7H110z" fill="${t.near}"/>
    <path d="M0 226q30-26 58-6 24-22 48 6l10 22H0zM400 226q-30-26-58-6-24-22-48 6l-10 22h116z" fill="${t.near}"/><path d="M0 240h400v60H0z" fill="${t.near}"/>` },
  hs(t) { return rings(120, 120, t) + `<circle cx="112" cy="118" r="42" fill="${t.sun}"/><circle cx="176" cy="150" r="22" fill="#fff0c9"/><path d="M0 214q70-44 150-14t250-26v60H0z" fill="${t.far}"/><path d="M24 214v-26a15 15 0 0 1 30 0v26zM62 218v-14a10 10 0 0 1 20 0v14z" fill="${t.near}"/>
    <path d="M268 232V92h20V68h14V44l14-20 14 20v24h14v24h20v140z" fill="${t.near}"/><path class="bolt" d="M352 0l-24 34h14l-22 34 6-26h-12z" fill="#fff6d8"/><path d="M280 104h8v14h-8zM304 104h8v14h-8zM344 104h8v14h-8zM280 132h8v14h-8zM328 132h8v14h-8zM304 160h8v14h-8zM344 160h8v14h-8zM280 188h8v14h-8zM328 188h8v14h-8z" fill="${t.sun}"/><path d="M318 80h-4v152h4z" fill="${t.far}"/><rect class="lift" x="312" y="86" width="9" height="16" fill="#fff6d8"/>
    <g fill="${t.near}"><path d="M226 236q4-50-2-84h6q6 40 4 84z"/><path d="M227 154q-24-14-34 10 16-14 34-6-22 4-20 24 8-18 22-20 18 2 24 20 0-22-18-24 18-8 32 8-8-26-34-14-2-10-16-16 4 8 10 18"/></g><path d="M0 238q100-14 200-4t200-2v70H0z" fill="${t.near}"/>` },
  epic(t) {
    const st = [[36, 40], [78, 26], [104, 58], [146, 44], [178, 74], [262, 34], [300, 62], [342, 40], [366, 84], [322, 104]]
    return rings(200, 140, t) + stars(44, 21) + `<path d="M36 40L78 26l26 32 42-14 32 30M262 34l38 28 42-22 24 44-44 20-22-42" fill="none" stroke="${t.sun}" stroke-width="1.4" stroke-dasharray="3 4"/>${st.map(([x, y], i) => `<path class="tw" style="animation-delay:-${i * .4}s" d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${t.sun}"/>`).join('')}
    <circle cx="200" cy="150" r="74" fill="${t.near}"/><circle cx="200" cy="150" r="60" fill="${t.b2}"/><g class="spin" style="transform-origin:200px 150px"><path d="M200 96a54 54 0 0 1 54 54 40 40 0 0 0-54-32zM200 204a54 54 0 0 1-54-54 40 40 0 0 0 54 32zM146 150a54 54 0 0 1 54-54 40 40 0 0 1-32 54zM254 150a54 54 0 0 1-54 54 40 40 0 0 1 32-54z" fill="#bff0e4" opacity=".75"/></g><circle cx="200" cy="150" r="67" fill="none" stroke="${t.sun}" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
    <path d="M52 236V150l16-34 16 34v86zM96 236v-54l11-22 11 22v54zM316 236V150l16-34 16 34v86zM282 236v-54l11-22 11 22v54z" fill="${t.far}"/><path d="M68 116v120M332 116v120" stroke="${t.sun}" stroke-width="2"/><path d="M0 226h400v74H0z" fill="${t.near}"/><path d="M140 226q60-12 120 0z" fill="${t.sun}"/>` },
  ioa(t) { return rings(286, 86, t) + `<circle cx="286" cy="86" r="36" fill="${t.sun}"/><g fill="#fff" opacity=".9"><path class="drift" d="M40 60h60a12 12 0 0 0-14-14 18 18 0 0 0-32 0 12 12 0 0 0-14 14z"/><path class="drift" style="animation-delay:-16s" d="M190 44h46a10 10 0 0 0-11-11 14 14 0 0 0-25 0 9 9 0 0 0-10 11z"/></g>
    <path d="M196 216l58-94h22l18 28 16-12 60 78z" fill="${t.far}"/><path d="M254 122h22l-7 20-8-8-10 10z" fill="${t.hot}"/><g class="puff" fill="#fff"><circle cx="262" cy="106" r="9"/><circle cx="272" cy="92" r="12"/></g>
    <path d="M0 208h400v40H0z" fill="#0f7f94"/><path class="sea" d="M-40 216q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#bfeee6" stroke-width="3"/>
    <path d="M66 224l9-122h30l9 122z" fill="#fff6e3"/><path d="M73.500 126h33l2 24h-37zM69.500 178h41l2 24h-45z" fill="${t.hot}"/><path d="M70 102h40v-8H70zM78 94V74h24v20zM74 74h32L90 58z" fill="${t.near}"/><path d="M82 78h16v14H82z" fill="${t.sun}"/><path class="beam" d="M98 80l170-44v66L98 90z" fill="${t.sun}" opacity=".4"/>
    <g class="dino"><path d="M322 246q-4-40 4-62 6-20 20-22 16-2 20 8l-16 4q-12 2-14 20-2 24 10 52z" fill="${t.near}"/><circle cx="350" cy="168" r="2" fill="#fff"/></g><path d="M0 240q24-30 50-8 30-24 56 4 60-12 110 2 40-20 80-2 50-26 104 0v64H0z" fill="${t.near}"/>` },
  usf(t) { return rings(200, 130, t) + stars(26, 14, 100) + `<path class="beamA" d="M70 240L30-20h70z" fill="#fff" opacity=".17"/><path class="beamB" d="M330 240L290-20h80z" fill="#fff" opacity=".17"/><circle cx="200" cy="126" r="56" fill="#4f9be8"/><path d="M160 100q16-22 40-22 8 12-4 20t-12 22-20 8-4-28M214 96q20-8 32 14 8 22-6 40-12-4-10-20t-16-34M178 150q18-4 22 12-4 12-14 14-14-10-8-26" fill="#8fe0b0"/><g class="ring"><path d="M116 142q-4-18 24-22l-4 8q-12 4-10 10 10 14 74 10t82-26q0-6-14-8v-8q28 2 24 18-10 30-92 34t-84-16" fill="${t.sun}"/></g>
    <path d="M0 246v-70h30v-26h34v40h20v-64h12l8-16 8 16h12v84h24v36zM400 246v-80h-28v-30h-30v50h-16v-70l-40 10v60h-24v60z" fill="${t.far}"/><path d="M12 188h6v8h-6zM40 162h6v8h-6zM52 176h6v8h-6zM94 140h6v8h-6zM108 156h6v8h-6zM350 148h6v8h-6zM380 180h6v8h-6zM298 142h6v8h-6zM312 164h6v8h-6zM352 176h6v8h-6z" fill="${t.sun}"/>
    <g class="dino"><path d="M286 126q-10-20 6-32 4-14-8-22l20 4q10 4 10 14l24-22q2 18-6 26l16 2q-8 16-24 16l-4 14z" fill="${t.near}"/><circle cx="296" cy="80" r="2" fill="${t.sun}"/></g><path d="M0 236h400v64H0z" fill="${t.near}"/>` }
}
const scene = id => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENE[id](THEME[id])}</svg>`

/* Pins: cream (c) and accent (a) on a colored enamel circle. */
const IC = {
'epcot/gotg':'<path class="c" d="M8 14h32v21H8z"/><path class="a" d="M12 18h24v9H12z"/><circle class="k" cx="18" cy="23" r="3"/><circle class="k" cx="30" cy="23" r="3"/><path class="k" d="M15 35l2-5h14l2 5z"/>',
'epcot/remy':'<path class="c" d="M14 28q-8-2-6-9t9-5q3-6 9-5 5 0 6 5 9-2 9 6 0 7-7 8v5H14z"/><path class="a" d="M14 34h20v6H14z"/>',
'epcot/frozen':'<path class="s" d="M24 7v34M9.300 15.500l29.400 17M38.700 15.500l-29.400 17M19 10l5 5 5-5M19 38l5-5 5 5M9 22l7-2-2-7M39 26l-7 2 2 7M39 22l-7-2 2-7M9 26l7 2-2 7"/>',
'epcot/sea':'<path class="a" d="M6 24q14-17 28 0-14 17-28 0z"/><path class="a" d="M31 24l11-9v18z"/><path class="c" d="M17 16q5 8 0 16l5-1q4-7 0-14z"/><circle class="k" cx="12" cy="22" r="2"/>',
'epcot/world':'<circle class="c" cx="24" cy="24" r="15"/><path class="a" d="M12 19q6-10 13-8 2 6-4 8t-4 8-5-8M27 21q8-5 11 3 0 8-8 11-6-6-3-14"/>',
'epcot/space':'<circle class="a" cx="24" cy="24" r="10"/><path class="s" d="M14 29q-9 6-7 8 4 3 18-7t16-18q-2-3-9 2"/><circle class="c" cx="11" cy="12" r="2"/>',
'mk/pirates':'<path class="s" d="M10 9l24 26M38 9L14 35M9 29l10 10M39 29L29 39"/><circle class="a" cx="24" cy="22" r="5"/>',
'mk/haunted':'<path class="c" d="M11 40V22a13 13 0 0 1 26 0v18l-5-4-4 4-4-4-4 4-4-4z"/><circle class="k" cx="19" cy="22" r="3"/><circle class="k" cx="29" cy="22" r="3"/><ellipse class="k" cx="24" cy="30" rx="2.500" ry="3.500"/>',
'mk/future':'<circle class="c" cx="24" cy="24" r="16"/><circle class="k" cx="24" cy="24" r="11"/><circle class="a" cx="24" cy="24" r="8"/><circle class="k" cx="24" cy="24" r="4"/>',
'mk/princess':'<path class="a" d="M8 34l-2-18 10 8 8-14 8 14 10-8-2 18z"/><circle class="c" cx="24" cy="27" r="3"/><path class="c" d="M8 36h32v4H8z"/>',
'mk/story':'<path class="a" d="M12 16h24q6 12-1 24H13q-7-12-1-24z"/><path class="c" d="M9 11h30v6H9zM15 17h7q1 10-3 10t-4-10z"/>',
'mk/wild':'<path class="c" d="M8 20h32l-4 14H12z"/><path class="a" d="M12 20l5-8 6 5 6-6 7 9z"/><circle class="a" cx="17" cy="38" r="4"/><circle class="a" cx="31" cy="38" r="4"/>',
'mk/mickey':'<path class="c" d="M9 40V22h6v5h4V18h10v9h4v-5h6v18z"/><path class="a" d="M8 22l4-9 4 9zM18 18l6-12 6 12zM32 22l4-9 4 9zM20 40v-6a4 4 0 0 1 8 0v6z"/>',
'hs/sw':'<path class="s" d="M11 9l20 23M37 9L17 32"/><path class="a" d="M30 30l3-3 7 8-4 4zM18 30l-3-3-7 8 4 4z"/>',
'hs/toy':'<circle class="c" cx="24" cy="24" r="16"/><path class="a" d="M24 12l3.500 8 8.500.8-6.500 5.700 2 8.500-7.500-4.500-7.500 4.500 2-8.500L12 20.800l8.500-.8z"/>',
'hs/tower':'<path class="c" d="M14 41V17h5v-6l5-6 5 6v6h5v24z"/><path class="a" d="M26 14l-7 12h5l-3 11 9-14h-5z"/>',
'hs/mickey':'<path class="c" d="M8 34V18h14v8h10v-7h5v7q4 2 4 8z"/><path class="a" d="M11 21h7v6h-7zM33 11h4v5h-4z"/><circle class="a" cx="15" cy="37" r="4"/><circle class="a" cx="26" cy="37" r="4"/><circle class="a" cx="36" cy="37" r="4"/>',
'hs/indy':'<path class="c" d="M4 32q20 10 40 0l-6-2-3-15q-5-4-11 0-6-4-11 0l-3 15z"/><path class="a" d="M11.500 24q12 5 25 0l1 6q-13 5-27 0z"/>',
'hs/muppets':'<path class="c" d="M18 11l20-4v23a5 5 0 1 1-4-5V15l-12 2.500V34a5 5 0 1 1-4-5z"/>',
'epic/mario':'<path class="a" d="M7 26q0-17 17-17t17 17q-17 6-34 0z"/><circle class="c" cx="24" cy="17" r="4.500"/><circle class="c" cx="12.500" cy="22" r="3"/><circle class="c" cx="35.500" cy="22" r="3"/><path class="c" d="M16 29h16q3 11-8 11t-8-11z"/>',
'epic/dk':'<path class="a" d="M12 8q0 20 26 24-6 9-17 6T7 20q0-7 2-11z"/><path class="c" d="M9 6h4v5H9zM36 31l5 0-1 4-4 0z"/>',
'epic/dragon':'<path class="c" d="M6 34Q8 12 30 8q-4 6 0 9 6 1 12-3-3 14-10 16-3-3-7 0-3-1-7 3-4-3-12 1z"/><path class="a" d="M10 30q6-12 18-19-2 8 2 9-10 2-20 10z"/>',
'epic/monsters':'<path class="c" d="M24 18l-3-5v5Q12 10 4 16q7 2 7 11 4-3 7 1 3-2 6 6 3-8 6-6 3-4 7-1 0-9 7-11-8-6-17 2v-5z"/><circle class="a" cx="21.500" cy="21.500" r="1.500"/><circle class="a" cx="26.500" cy="21.500" r="1.500"/>',
'epic/magic':'<path class="c" d="M9 37l18-18 3 3-18 18z"/><path class="a" d="M33 5l2.500 7.500L43 15l-7.500 2.500L33 25l-2.500-7.500L23 15l7.500-2.500zM15 9l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/>',
'epic/sky':'<path class="s thin" d="M10 34l8-14 12 4 8-14"/><circle class="a" cx="10" cy="34" r="4"/><circle class="c" cx="18" cy="20" r="4"/><circle class="a" cx="30" cy="24" r="4"/><circle class="c" cx="38" cy="10" r="4"/>',
'ioa/marvel':'<path class="c" d="M24 6l15 5q1 20-15 31Q8 31 9 11z"/><path class="a" d="M27 12L16 26h7l-3 11 12-15h-7z"/>',
'ioa/jurassic':'<path class="a" d="M24 42q-11 0-8-13L9 16q4-2 11 9V7q4-2 8 0v18q7-11 11-9l-7 13q3 13-8 13z"/>',
'ioa/hogsmeade':'<path class="a" d="M11 18h22v22H11z"/><path class="s" d="M33 22h6v12h-6"/><path class="c" d="M8 18q-1-8 7-7 7-6 13 0 9-1 8 7l-4 1v6q-3 3-5 0v-5H9z"/>',
'ioa/seuss':'<path class="c" d="M14 8h20l1 26H13z"/><path class="a" d="M14 8h20v6H14zM13.600 20h20.800v7H13.300zM6 34h36v6H6z"/>',
'ioa/toon':'<circle class="s" cx="24" cy="11" r="4"/><path class="s" d="M24 15v25M15 20h18M8 28q2 12 16 12t16-12M8 28l-2 6M8 28l6 3M40 28l2 6M40 28l-6 3"/>',
'ioa/kong':'<path class="c" d="M7 41l12-23 5 4 7-13 11 32z"/><path class="a" d="M31 9l-6 11 5 3 4-3 3 4zM7 41h35v3H7z"/>',
'usf/diagon':'<circle class="s" cx="16" cy="16" r="7"/><path class="s" d="M21 21l18 18M33 33l5-5M28 28l4-4"/>',
'usf/minions':'<circle class="c" cx="24" cy="24" r="15"/><circle class="k" cx="24" cy="24" r="10.500"/><circle class="c" cx="24" cy="24" r="8.500"/><circle class="a" cx="24" cy="24" r="5"/><circle class="k" cx="24" cy="24" r="2.500"/><path class="k" d="M3 21h7v6H3zM38 21h7v6h-7z"/>',
'usf/simpsons':'<circle class="c" cx="24" cy="24" r="17"/><circle class="a" cx="24" cy="24" r="14"/><circle class="k" cx="24" cy="24" r="5"/><path class="s thin" d="M15 17l3 2M31 14l-2 3M34 27l-3-1M18 33l2-3M29 34l-1-3M13 25h3"/>',
'usf/aliens':'<path class="a" d="M14 21a10 11 0 0 1 20 0z"/><ellipse class="c" cx="24" cy="24" rx="19" ry="6"/><circle class="k" cx="13" cy="24" r="1.700"/><circle class="k" cx="24" cy="26" r="1.700"/><circle class="k" cx="35" cy="24" r="1.700"/><path class="a" d="M17 32h14l5 10H12z" opacity=".7"/>',
'usf/dreamworks':'<path class="c" d="M24 6q1 7 7 10 9 5 8 13-2 11-15 11T9 29q-1-8 8-13 6-3 7-10z"/><path class="s thin k2" d="M24 14v26M20 17q-8 10-2 22M28 17q8 10 2 22"/>',
'usf/action':'<path class="c" d="M24 8L5 40h38z"/><path class="a" d="M24 8l5 32h14z"/><path class="k" d="M21 40v-6h5v6z"/>'
}
const pin = (k, cls = '') => `<svg class="pin ${cls}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23.500" class="rim"/><circle cx="24" cy="24" r="21.500" class="en"/><g transform="translate(4.800 4.800) scale(.8)">${IC[k]}</g><path class="shine" d="M8 17A18 18 0 0 1 24 5a18 18 0 0 0-16 12"/></svg>`

/* Characters */
const HUES = ['#ff7a45', '#3f8cff', '#a968ff', '#1fb980', '#ff5f9e', '#ffc02e'], HATS = 9
const HAT = [
'<path d="M14 24q0-14 16-14t16 14z" fill="#d63a26"/><path d="M40 20q14 0 16 6H40z" fill="#a8281a"/>',
'<path d="M30 14Q18 2 14 10q-2 12 16 6 18 6 16-6-4-8-16 4" fill="#e8396b"/><circle cx="30" cy="14" r="4" fill="#ffd166"/>',
'<path d="M14 24q0-14 16-14t16 14z" fill="#ffd166"/><path d="M24 11q-4 5-4 13h20q0-8-4-13z" fill="#3f8cff"/><path class="prop" d="M14 6q8-5 16 0 8 5 16 0-8-5-16 0-8 5-16 0" fill="#d63a26"/><path d="M29 6h2v5h-2z" fill="#222"/>',
'<path d="M10 30a20 20 0 0 1 40 0" fill="none" stroke="#222" stroke-width="4"/><rect x="6" y="28" width="8" height="14" rx="4" fill="#e8396b"/><rect x="46" y="28" width="8" height="14" rx="4" fill="#e8396b"/>',
'<path d="M12 22h36l-4-4H16z" fill="#222"/><path d="M18 20L20 2h20l2 18z" fill="#222"/><path d="M19 13h22l.7 6H18.300z" fill="#ffd166"/>',
'<path d="M23 14L17 2M37 14l6-12" stroke="#222" stroke-width="3"/><circle cx="17" cy="3" r="4" fill="#ffd166"/><circle cx="43" cy="3" r="4" fill="#ffd166"/>',
'<path d="M14 22L34-4l10 24q-14 6-30 2" fill="#5a3fb8"/><path d="M8 24q22 6 44-3l-4-5q-18 6-36 3z" fill="#3a2a8c"/><path d="M31 6l1.500 3.500 3.500.5-2.500 2.500.5 3.500-3-1.700-3 1.700.5-3.500L26 10l3.500-.5z" fill="#ffd166"/>',
'<path d="M12 24q18-7 36 0v-6q-18-7-36 0z" fill="#fff"/><path d="M12 21q18-7 36 0" stroke="#d63a26" stroke-width="2" fill="none"/>',
'<circle cx="30" cy="30" r="27" fill="#dff4ff" opacity=".38"/><path d="M9 20q5-12 16-15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>']
const chr = (hue, hat, mood = 'ok', crown) => { const e = mood === 'yay' ? '<path d="M19 34q3-5 6 0M35 34q3-5 6 0" fill="none" stroke="#1c1238" stroke-width="3" stroke-linecap="round"/>' : `<g class="blink"><circle cx="22" cy="33" r="5.500" fill="#fff"/><circle cx="38" cy="33" r="5.500" fill="#fff"/><circle cx="${mood === 'sad' ? 22 : 23.500}" cy="${mood === 'sad' ? 35 : 33}" r="3" fill="#1c1238"/><circle cx="${mood === 'sad' ? 38 : 39.500}" cy="${mood === 'sad' ? 35 : 33}" r="3" fill="#1c1238"/></g>`
  const m = mood === 'yay' ? '<path d="M22 42h16q0 11-8 11t-8-11z" fill="#1c1238"/><path d="M26 50q4-3 8 0-4 4-8 0" fill="#ff7b8a"/>' : mood === 'sad' ? '<path d="M25 48q5-5 10 0" fill="none" stroke="#1c1238" stroke-width="3" stroke-linecap="round"/>' : '<path d="M24 43q6 6 12 0" fill="none" stroke="#1c1238" stroke-width="3" stroke-linecap="round"/>'
  return `<svg viewBox="-4 -14 68 98" aria-hidden="true"><path d="M21 72v9M39 72v9" stroke="#1c1238" stroke-width="5" stroke-linecap="round"/><path class="arms" d="${mood === 'yay' ? 'M12 50L1 36M48 50l11-14' : 'M12 50L3 60M48 50l9 10'}" stroke="${hue}" stroke-width="6" stroke-linecap="round"/><path d="M11 34a19 20 0 0 1 38 0v26q0 15-19 15T11 60z" fill="${hue}"/><path d="M41 18q8 7 8 16v26q0 15-19 15 11-4 12-18t-1-39" fill="#0002"/><ellipse cx="17" cy="42" rx="3" ry="2" fill="#fff5"/><ellipse cx="43" cy="42" rx="3" ry="2" fill="#fff5"/>${e}${m}${HAT[hat % HATS]}${crown ? '<path class="crown" d="M17 3L14-12l8 6 8-8 8 8 8-6-3 15z" fill="#ffcf33" stroke="#b97a00" stroke-width="1.500"/>' : ''}</svg>` }
