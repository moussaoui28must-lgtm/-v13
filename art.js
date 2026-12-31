const icons = {
  trophy: '<path d="M8 3h8v5a4 4 0 0 1-8 0V3Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v5m-4 3h8m-6-3h4l2 3H8l2-3Z"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4Zm12-1a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4Zm12 1 5 5m0-5-5 5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2H3Zm13-14a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
  arrow: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  spark: '<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  back: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="currentColor"/><circle cx="15" cy="17" r="3" fill="currentColor"/>',
  play: '<path d="m8 4 12 8-12 8Z"/>',
  shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c5 0 7-12 12-12h3m-4-4 4 4-4 4"/>',
  refresh: '<path d="M20 8a9 9 0 0 0-15-2L3 9m0-5v5h5m-4 7a9 9 0 0 0 15 2l2-3m0 5v-5h-5"/>'
};
function icon(name, size=20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]||''}</svg>`;
}
const art = {
  mosaic: `<g transform="rotate(-8 110 65)"><rect x="61" y="24" width="98" height="86" rx="10" fill="#8e5132"/><rect x="61" y="19" width="98" height="86" rx="10" fill="#e1a366"/>${Array.from({length:16},(_,i)=>{const x=68+i%4*21,y=26+Math.floor(i/4)*19;return `<path d="M${x+9} ${y}l9 8-9 8-9-8Z" fill="${['#ffe3a0','#a84f47','#648f87','#76559a'][(i+Math.floor(i/4))%4]}"/>`;}).join('')}</g>`,
  maze: `<g transform="rotate(-9 110 68)"><rect x="61" y="21" width="98" height="91" rx="13" fill="#235d60"/><rect x="61" y="16" width="98" height="91" rx="13" fill="#65bdb2"/><g stroke="#17494e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M72 31h26v15H83v17h24V31h20v20h19v15h-20v18h20M72 79h24v16m13-33v20h-7m26-51h18"/></g><circle cx="73" cy="94" r="7" fill="#ffe18b"/><path d="m139 87 7 7-7 7-7-7Z" fill="#fff0af"/></g>`,
  sum: `<g transform="rotate(-8 110 68)"><path d="m63 87 46-21 49 22-48 24Z" fill="#387957"/><path d="m63 80 46-21 49 22-48 24Z" fill="#a0e5ae"/><path d="m77 55 27-13 28 13-28 15Z" fill="#d2f5b9"/><path d="m77 55 27 15v21L77 76Z" fill="#65bd7b"/><path d="m104 70 28-15v20l-28 16Z" fill="#39885a"/><path d="m101 29 19-9 20 10-20 10Z" fill="#fff0a7"/><path d="m101 29 19 11v18l-19-11Z" fill="#e3af51"/><path d="m120 40 20-10v17l-20 11Z" fill="#b77c39"/></g>`,
  tap: `<g transform="rotate(-12 110 73)"><ellipse cx="109" cy="101" rx="52" ry="12" fill="#6d39a1" opacity=".22"/><path d="M61 70v16c0 15 22 24 48 24s48-9 48-24V70" fill="#7b4bbd"/><ellipse cx="109" cy="70" rx="48" ry="21" fill="#d0a7ff"/><path d="M69 56v13c0 12 18 19 40 19s40-7 40-19V56" fill="#8b57df"/><ellipse cx="109" cy="56" rx="40" ry="17" fill="#f0ccff"/><ellipse cx="109" cy="55" rx="30" ry="11" fill="#b980ff"/><path d="m109 46 3 6 8 1-6 4 2 6-7-3-7 3 2-6-6-4 8-1Z" fill="#f9e5ff"/></g>`,
  color: `<g transform="translate(56 30) rotate(-12 25 28)"><rect x="0" y="6" width="43" height="49" rx="10" fill="#a44789"/><rect width="43" height="49" rx="10" fill="#ff8cbf"/></g><g transform="translate(95 40) rotate(8 25 28)"><rect y="6" width="43" height="49" rx="10" fill="#b78635"/><rect width="43" height="49" rx="10" fill="#ffd66a"/></g><g transform="translate(133 29) rotate(15 25 28)"><rect y="6" width="37" height="49" rx="10" fill="#4877bd"/><rect width="37" height="49" rx="10" fill="#83baff"/></g><path d="m83 99 7 6 15-15" stroke="#b54f8f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  memory: `<g transform="rotate(-10 110 72)"><rect x="63" y="27" width="91" height="83" rx="13" fill="#387d79"/><rect x="63" y="22" width="91" height="83" rx="13" fill="#8ce0c4"/><g fill="#54bca6"><rect x="74" y="33" width="20" height="19" rx="5"/><rect x="101" y="33" width="20" height="19" rx="5"/><rect x="128" y="33" width="15" height="19" rx="5"/><rect x="74" y="58" width="20" height="19" rx="5"/><rect x="101" y="58" width="20" height="19" rx="5"/><rect x="128" y="58" width="15" height="19" rx="5"/><rect x="74" y="83" width="20" height="12" rx="4"/><rect x="101" y="83" width="20" height="12" rx="4"/></g><rect x="101" y="33" width="20" height="19" rx="5" fill="#fff1a0"/><rect x="74" y="58" width="20" height="19" rx="5" fill="#fff1a0"/><rect x="128" y="58" width="15" height="19" rx="5" fill="#fff1a0"/></g>`,
  math: `<g transform="rotate(-9 110 70)"><rect x="68" y="25" width="84" height="88" rx="13" fill="#b85d40"/><rect x="68" y="20" width="84" height="88" rx="13" fill="#ffae7c"/><rect x="78" y="30" width="64" height="25" rx="6" fill="#ffe4a7"/><g stroke="#954d39" stroke-width="3" stroke-linecap="round"><path d="M90 43h10m-5-5v10m15-5h10"/></g><g fill="#fff0c9"><rect x="79" y="63" width="17" height="15" rx="4"/><rect x="102" y="63" width="17" height="15" rx="4"/><rect x="125" y="63" width="16" height="15" rx="4"/><rect x="79" y="84" width="17" height="15" rx="4"/><rect x="102" y="84" width="17" height="15" rx="4"/></g><rect x="125" y="84" width="16" height="15" rx="4" fill="#e86d45"/></g>`,
  order: `<g transform="rotate(-9 110 70)"><g fill="#527ab7"><rect x="52" y="48" width="34" height="37" rx="8"/><rect x="92" y="36" width="34" height="37" rx="8"/><rect x="132" y="24" width="34" height="37" rx="8"/></g><g fill="#a7d6ff"><rect x="52" y="43" width="34" height="37" rx="8"/><rect x="92" y="31" width="34" height="37" rx="8"/><rect x="132" y="19" width="34" height="37" rx="8"/></g><g fill="#345d9a" font-size="23" font-weight="bold" text-anchor="middle" font-family="Arial"><text x="69" y="69">1</text><text x="109" y="57">2</text><text x="149" y="45">3</text></g><path d="m67 100 70-25m-11-2 13 1-8 10" stroke="#5484bd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  reaction: `<g transform="rotate(10 110 70)"><path d="m116 93 2 20h15l-3-20" fill="#5550a8"/><rect x="78" y="22" width="65" height="79" rx="15" fill="#51488e"/><rect x="78" y="17" width="65" height="79" rx="15" fill="#7771c5"/><circle cx="110" cy="36" r="12" fill="#c05b87"/><circle cx="110" cy="59" r="12" fill="#f4be68"/><circle cx="110" cy="81" r="12" fill="#80e6af"/><circle cx="106" cy="77" r="4" fill="#c2ffd7"/></g>`,
  timing: `<g transform="rotate(-9 110 70)"><rect x="48" y="48" width="126" height="39" rx="13" fill="#ad6e36"/><rect x="48" y="42" width="126" height="39" rx="13" fill="#ffe39a"/><rect x="58" y="52" width="106" height="17" rx="8" fill="#e9ad57"/><rect x="98" y="52" width="26" height="17" rx="4" fill="#78c9a0"/><path d="m87 31 8 10 8-10Z" fill="#9e52a1"/><path d="M95 40v34" stroke="#9e52a1" stroke-width="4" stroke-linecap="round"/></g>`
};
function gameArt(key) {
  return `<svg viewBox="0 0 220 128" aria-hidden="true"><g fill="currentColor" opacity=".25"><path d="m34 29 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm148 44 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><circle cx="178" cy="28" r="2.5"/><circle cx="41" cy="96" r="2"/></g><ellipse cx="110" cy="109" rx="64" ry="8" fill="currentColor" opacity=".10"/>${art[key]}</svg>`;
}
let cupArtSerial=0;
function cupArt(cup){
  const [light,mid,deep]=cup.colors;
  const gid='metal-'+cup.id+'-'+(++cupArtSerial);
  const crown=cup.id==='celestial';
  const ornament=cup.id==='dawn'?
    '<g stroke="#efb66d" stroke-width="2" opacity=".65"><path d="M150 14v18M105 26l9 15M195 26l-9 15M70 56l17 9m143-9-17 9"/></g>':
    cup.id==='orbit'?'<ellipse cx="150" cy="110" rx="107" ry="28" transform="rotate(24 150 110)" fill="none" stroke="#8af4d7" stroke-width="2" opacity=".7"/><circle cx="245" cy="151" r="5" fill="#afffe4"/>':
    cup.id==='prism'?'<path d="m76 50 8-13 8 13-8 13Zm141 0 8-13 8 13-8 13Z" fill="#d2c1ff" opacity=".85"/>':
    cup.id==='horizon'?'<g stroke="#f6be8d" stroke-width="2" fill="none" opacity=".75"><path d="M91 48q59-47 118 0M150 10v13m-39-5 7 12m71-12-7 12"/><path d="M48 153q35-12 70 0m64 0q35-12 70 0"/></g>':
    '<g fill="#f7d98d"><path d="m68 37 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm164 0 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>';
  const shape=cup.id==='dawn'?'M91 57q59-22 118 0l-9 69q-8 32-50 45-42-13-50-45Z':
    cup.id==='prism'?'M92 55l58-13 58 13-12 75-46 42-46-42Z':
    cup.id==='orbit'?'M88 58q62-20 124 0l-13 62q-10 34-49 50-39-16-49-50Z':
    cup.id==='horizon'?'M87 61q63-29 126 0l-12 60q-8 30-51 51-43-21-51-51Z':
    'M88 64l16-15 23 8 23-21 23 21 23-8 16 15-13 61q-9 29-49 46-40-17-49-46Z';
  const detail=cup.id==='orbit'?
    '<g fill="none" stroke="'+light+'" opacity=".6" stroke-width="2"><path d="M95 78q55 22 110 0M103 125q47 21 94 0"/></g>':
    cup.id==='celestial'?
    '<g fill="none" stroke="'+light+'" opacity=".7" stroke-width="2"><path d="M95 76q55 15 110 0M103 124q47 23 94 0M108 88q-6 15 9 26m75-26q6 15-9 26"/></g>'+
    '<g fill="'+light+'"><circle cx="110" cy="92" r="3"/><circle cx="190" cy="92" r="3"/><circle cx="122" cy="128" r="2.5"/><circle cx="178" cy="128" r="2.5"/></g>':
    cup.id==='horizon'?
    '<g fill="none" stroke="'+light+'" stroke-width="2.5" opacity=".8"><path d="M92 74q58 21 116 0M102 120q48 28 96 0M108 131q42 25 84 0"/><path d="M108 85q-10 15 9 28l14 7m61-35q10 15-9 28l-14 7"/><path d="M115 92l12 16-9 6m67-22-12 16 9 6"/></g>'+
    '<g fill="'+light+'"><circle cx="108" cy="80" r="3"/><circle cx="128" cy="85" r="3"/><circle cx="172" cy="85" r="3"/><circle cx="192" cy="80" r="3"/><path d="m118 121 4 5-4 5-4-5Zm64 0 4 5-4 5-4-5Z"/></g>':'';
  const crest=cup.id==='horizon'?
    '<g stroke="'+light+'" stroke-width="2" stroke-linejoin="round"><path d="m93 62 8-21 17 11 10-23 15 16 7-27 8 27 15-16 10 23 17-11 8 21q-58 24-115 0Z" fill="url(#'+gid+')"/><path d="M99 61q51 20 102 0" fill="none"/><path d="m150 30 6 10-6 10-6-10Z" fill="'+deep+'"/><g fill="'+light+'"><circle cx="101" cy="41" r="3"/><circle cx="128" cy="29" r="3"/><circle cx="150" cy="18" r="3"/><circle cx="173" cy="29" r="3"/><circle cx="200" cy="41" r="3"/></g></g>':
    crown?'<path d="m112 61 15 7 23-19 23 19 15-7-8 18h-60Z" fill="#fff2b0"/>':
    '<ellipse cx="150" cy="56" rx="51" ry="10" fill="#fff" opacity=".42"/>';
  return `<svg viewBox="0 0 300 240" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".42" stop-color="${mid}"/><stop offset=".72" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
      <linearGradient id="${gid}-shine"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff9da" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${gid}-clip"><path d="${shape}"/></clipPath>
    </defs>
    <g fill="none" stroke="${mid}" opacity=".42"><circle cx="150" cy="108" r="87"/><circle cx="150" cy="108" r="96" stroke-dasharray="2 6"/><ellipse cx="150" cy="110" rx="117" ry="36" transform="rotate(-18 150 110)"/></g>
    <g fill="${light}"><path d="m42 50 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm212 80 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><circle cx="237" cy="41" r="3"/></g>
    ${ornament}
    <ellipse cx="150" cy="220" rx="73" ry="10" fill="${deep}" opacity=".24"/>
    <path d="m87 198 63-19 63 19-63 21Z" fill="${light}"/><path d="m87 198 63 21v12l-63-20Z" fill="${mid}"/><path d="m150 219 63-21v13l-63 20Z" fill="${deep}"/>
    <path d="m112 188 38-12 38 12-38 14Z" fill="${mid}"/><path d="m112 188 38 14v7l-38-13Zm38 14 38-14v8l-38 13Z" fill="${deep}"/>
    <path d="M98 70c-35-17-48 0-37 26 8 20 22 32 43 35l-2-12c-15-4-25-14-30-30-4-12 5-14 23-7Zm104 0c35-17 48 0 37 26-8 20-22 32-43 35l2-12c15-4 25-14 30-30 4-12-5-14-23-7Z" fill="url(#${gid})"/>
    <path d="${shape}" fill="url(#${gid})" stroke="${light}" stroke-width="2"/>
    ${detail}
    <g clip-path="url(#${gid}-clip)"><path class="cup-glint" d="M100 38h24L70 178H46Z" fill="url(#${gid}-shine)"/></g>
    ${cup.id==='prism'?'<path d="m92 55 58 22 58-22-30 68-28 47-28-47Z" fill="#fff" opacity=".17"/><path d="M150 77v89m-28-43 28-46 28 46" stroke="#eee1ff" stroke-width="2" opacity=".7"/>':''}
    <path d="M137 164v18l-14 8 27 9 27-9-14-8v-18Z" fill="url(#${gid})"/>
    ${crest}
    <path d="m150 83 11 18-11 22-11-22Z" fill="${deep}" stroke="${light}" stroke-width="2"/>
    <path d="m150 83 0 40-11-22Z" fill="${light}" opacity=".8"/>
  </svg>`;
}
function cupDisplay(cup,place='card'){
  const points={
    dawn:[[22,32],[78,42]],
    prism:[[20,30],[79,27],[85,61]],
    orbit:[[14,46],[81,26],[77,74],[25,75]],
    celestial:[[15,28],[82,22],[86,55],[72,80],[23,73],[32,17]],
    horizon:[[12,35],[22,19],[43,12],[72,16],[87,31],[89,60],[76,79],[49,86],[18,68]]
  }[cup.id]||[];
  return `<span class="trophy-scene trophy-${cup.id} trophy-${place}" aria-hidden="true"
    style="--spark-light:${cup.colors[0]};--spark-mid:${cup.colors[1]}">
    <span class="trophy-halo"></span><span class="trophy-ring orbit-one"></span><span class="trophy-ring orbit-two"></span>
    <span class="trophy-body">${cupArt(cup)}</span>
    ${points.map(([x,y],i)=>`<i class="trophy-spark" style="--x:${x}%;--y:${y}%;--delay:${-i*.47}s;--size:${i%3===0?11:7}px"></i>`).join('')}
  </span>`;
}
