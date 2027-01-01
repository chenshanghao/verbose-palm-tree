'use strict';

function wave() {
  return (
    '<span class="wave">' +
    [7, 14, 21, 10, 18, 12, 6]
      .map((h, i) => '<i style="height:' + h + 'px;animation-delay:-' + i * 0.17 + 's"></i>')
      .join('') +
    '</span>'
  );
}
function trace() {
  return '<svg class="trace" viewBox="0 0 132 32" aria-hidden="true"><path d="M0 18H12L16 15 20 18H25L29 24 34 3 39 28 44 13 47 18H54Q60 7 66 18H80L84 15 88 18H93L97 24 102 3 107 28 112 13 115 18H122Q127 10 132 18"/><path class="sweep" d="M0 18H12L16 15 20 18H25L29 24 34 3 39 28 44 13 47 18H54Q60 7 66 18H80L84 15 88 18H93L97 24 102 3 107 28 112 13 115 18H122Q127 10 132 18"/></svg>';
}
function diagram(type, c) {
  const n = c.id + 1;
  const pulse = (x, y) =>
    `<g transform="translate(${x} ${y})"><circle r="6" fill="#ff967f" stroke="white"/><circle r="8" class="sonar" stroke="#ffc098"/></g>`;
  const tubes = Array.from(
    { length: 3 },
    (_, i) =>
      `<g transform="translate(${112 + i * 38},36)"><rect x="-12" y="0" width="24" height="98" rx="12" fill="#3c8d9f"/><path class="fillTube" style="animation-delay:${i * 0.18}s" d="M-8 90V${20 + i * 16}H8V90Q0 101 -8 90" fill="${['#ff9589', '#74ead6', '#fcc874'][i]}" stroke="none"/><rect x="-16" y="-2" rx="3" width="32" height="12" fill="#8eecde"/><path d="M-5 48h10m-10 10h7m-7 10h10"/></g>`,
  ).join('');
  const parts = {
    lungs: `<g class="breath"><path fill="#478999" d="M136 43C111 15 73 103 85 130Q89 141 110 132L132 123Q143 120 141 94L140 52Z M164 43C189 15 227 103 215 130Q211 141 190 132L168 123Q157 120 159 94L160 52Z"/><path d="M146 18V50L135 69 115 78M154 18V50L165 69 185 78M150 51L131 83 103 101M131 83L125 110M150 51L169 83 197 101M169 83L175 110" stroke-width="4" stroke="#adf6ed"/>${n === 1 ? pulse(105, 119) : ''}</g>`,
    heart: `<path d="M25 88H46Q53 70 60 88H79L88 100 98 33 109 128 119 73 128 88H141Q154 61 168 88H184Q193 70 199 88H209L218 100 228 33 239 128 249 73 258 88H275" stroke="#6bf0d0" stroke-width="3" class="draw"/>`,
    eye: `<path fill="#4f899a" d="M56 78 Q150 -18 244 78 Q150 177 56 78Z"/><path d="M69 53Q150 -18 231 53 M69 104Q150 176 231 104" opacity=".45"/><g class="look"><circle cx="150" cy="78" r="36" fill="#62d7d3"/><circle cx="150" cy="78" r="${n === 13 ? 27 : 18}" fill="#15415a"/><circle cx="138" cy="68" r="6" fill="white"/></g>`,
    spine: `<path d="M120 16Q163 46 129 96Q120 123 148 144M178 16Q214 46 177 96Q166 123 195 144" opacity=".6"/>${Array.from({ length: 8 }, (_, j) => `<rect x="${133 + Math.sin(j * 0.87) * 10}" y="${16 + 16 * j}" width="34" height="12" rx="4" fill="${j === 5 && n === 17 ? '#eb8a7e' : '#519eaf'}"/>`).join('')}${pulse(143, 106)}`,
    abd: `<path fill="#498fa4" d="M90 16Q120 67 95 112L96 144H204L205 112Q180 67 210 16"/><path d="M150 22V137M102 64H198M102 100H198" stroke-dasharray="4 5"/><circle cx="150" cy="82" r="3"/>${pulse(n === 5 ? 121 : 150, n === 8 ? 47 : 117)}`,
    renal: `<path fill="#4e9aab" d="M119 77C152 69 123 20 94 43S78 140 113 114Q125 105 114 90Q105 85 119 77Z M181 77C148 69 177 20 206 43S222 140 187 114Q175 105 186 90Q195 85 181 77Z"/><path d="M115 75Q143 72 142 139M185 75Q157 72 158 139"/>`,
    skin: `<path fill="#408494" d="M49 58Q78 50 86 57T110 54T146 56T185 53T221 55L251 55V121H49Z"/><path d="M49 78Q65 69 83 78T117 78T151 78T185 78T219 78L251 76"/>${[0, 1, 2, 3].map((i) => `<ellipse class="beat" cx="${110 + i * 23}" cy="${55 - (i % 2) * 3}" rx="${n === 15 ? 8 : 15}" ry="${7 + (i % 2) * 3}" fill="#ffad95"/>`).join('')}`,
    throat: `<ellipse cx="150" cy="80" rx="75" ry="61" fill="#507882"/><path d="M88 54Q123 9 146 40V50Q152 64 156 50V40Q186 16 212 54M98 116Q150 88 202 116"/><ellipse cx="112" cy="77" rx="13" ry="20" fill="#ff9487"/><ellipse cx="188" cy="77" rx="13" ry="20" fill="#ff9487"/>${n === 3 ? pulse(112, 76) : ''}`,
    lab: tubes,
    rx: `<g class="dropRx"><rect x="96" y="51" width="62" height="85" rx="11" fill="#ecfffb"/><rect x="92" y="30" width="70" height="25" rx="5" fill="#29b5a0"/><path stroke="#2ab197" stroke-width="10" d="M113 93H141M127 79V107"/></g><g transform="translate(202 95) rotate(32)"><g class="bob"><rect x="-14" y="-41" width="28" height="70" rx="14" fill="white"/><path d="M-14 -6V-26 Q-14 -41 0 -41T14 -26V-6Z" fill="#fa956a"/></g></g>`,
    dx: `<rect x="86" y="23" width="102" height="117" rx="8" fill="#397d92"/><path d="M107 50H163M107 70H157M107 92H145M107 113H165"/><g class="look"><circle cx="180" cy="86" r="34" fill="#1b5067"/><path d="M204 111L229 136" stroke-width="9"/><path class="draw" d="M163 87L174 98L196 74" stroke-width="5" stroke="#71edd7"/></g>`,
  };
  const icons = {
    brain: 'Brain',
    face: 'ScanFace',
    ambulance: 'Ambulance',
    pulse: 'Activity',
    none: 'ClipboardCheck',
    scan: 'Scan',
  };
  return `<svg viewBox="0 0 300 160" class="art" fill="none" stroke="#def9f8" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path opacity=".44" d="M12 30V10H32M268 10H288V30M12 130V150H32M268 150H288V130"/>${parts[type] || `<g transform="translate(95,25) scale(4.6)" stroke-width="1" class="float"><g class="draw">${ICONS[icons[type] || 'Activity']}</g></g>`}${['rx', 'dx', 'lab', 'heart', 'none', 'ambulance'].includes(type) ? '' : '<path class="scan" d="M38 12H262" stroke="#55ffdf" stroke-width="2"/>'}</svg>`;
}

function animPanel(t, headline, subtitle = '动态示意图') {
  return `<div class="animPanel">${diagram(t, c)}<b>${headline}</b><small>${subtitle}</small></div>`;
}
