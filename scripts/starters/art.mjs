/**
 * Original, simple SVG art for the starter projects (made for Giast CodeLab).
 * Every function returns a costume asset via svgAsset().
 */
import { svgAsset } from './lib.mjs';

const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const eyes = (cx, cy, gap = 12, r = 5) =>
  `<circle cx="${cx - gap}" cy="${cy}" r="${r + 3}" fill="#fff"/><circle cx="${cx + gap}" cy="${cy}" r="${r + 3}" fill="#fff"/><circle cx="${cx - gap + 1}" cy="${cy + 1}" r="${r}" fill="#222"/><circle cx="${cx + gap + 1}" cy="${cy + 1}" r="${r}" fill="#222"/>`;
const smile = (cx, cy, w = 12) => `<path d="M${cx - w} ${cy} Q${cx} ${cy + w} ${cx + w} ${cy}" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>`;

/** Friendly round creature. */
export const blob = (name, fill = '#7bc96f', variant = 0) => {
  const legs = variant % 2 ? `<rect x="22" y="78" width="12" height="16" rx="5" fill="${fill}"/><rect x="50" y="72" width="12" height="20" rx="5" fill="${fill}"/>` : `<rect x="22" y="72" width="12" height="20" rx="5" fill="${fill}"/><rect x="50" y="78" width="12" height="16" rx="5" fill="${fill}"/>`;
  return svgAsset(name, wrap(84, 96, `${legs}<ellipse cx="42" cy="44" rx="38" ry="36" fill="${fill}" stroke="#333" stroke-width="3"/>${eyes(42, 36)}${smile(42, 54)}`), 42, 48);
};

export const robot = (name, fill = '#8ecae6') =>
  svgAsset(name, wrap(80, 100, `<line x1="40" y1="4" x2="40" y2="18" stroke="#333" stroke-width="3"/><circle cx="40" cy="6" r="5" fill="#ff006e"/><rect x="10" y="18" width="60" height="44" rx="10" fill="${fill}" stroke="#333" stroke-width="3"/>${eyes(40, 38, 13, 5)}<rect x="28" y="50" width="24" height="5" rx="2" fill="#333"/><rect x="18" y="64" width="44" height="30" rx="6" fill="${fill}" stroke="#333" stroke-width="3"/><circle cx="40" cy="78" r="5" fill="#ffbe0b"/>`), 40, 50);

export const wizard = (name) =>
  svgAsset(name, wrap(80, 110, `<polygon points="40,0 62,40 18,40" fill="#5a189a" stroke="#333" stroke-width="3"/><circle cx="48" cy="18" r="3" fill="#ffd60a"/><circle cx="40" cy="52" r="18" fill="#ffd6a5" stroke="#333" stroke-width="3"/>${eyes(40, 50, 7, 3)}<path d="M26 62 Q40 90 54 62" fill="#ddd" stroke="#333" stroke-width="2"/><rect x="20" y="70" width="40" height="38" rx="8" fill="#7b2cbf" stroke="#333" stroke-width="3"/>`), 40, 55);

export const puppy = (name, variant = 0) =>
  svgAsset(name, wrap(100, 80, `<ellipse cx="45" cy="52" rx="34" ry="20" fill="#c68b59" stroke="#333" stroke-width="3"/><circle cx="78" cy="34" r="18" fill="#c68b59" stroke="#333" stroke-width="3"/><ellipse cx="70" cy="22" rx="7" ry="14" fill="#7f5539" transform="rotate(${variant ? -30 : -10} 70 22)"/><circle cx="83" cy="30" r="4" fill="#222"/><circle cx="94" cy="38" r="4" fill="#222"/><rect x="20" y="64" width="9" height="14" rx="4" fill="#7f5539"/><rect x="58" y="64" width="9" height="14" rx="4" fill="#7f5539"/><path d="M11 48 Q2 ${variant ? 30 : 40} 8 30" stroke="#7f5539" stroke-width="6" fill="none" stroke-linecap="round"/>`), 50, 45);

export const sun = (name) => {
  let rays = '';
  for (let i = 0; i < 12; i++) rays += `<line x1="50" y1="50" x2="${50 + 46 * Math.cos((i * Math.PI) / 6)}" y2="${50 + 46 * Math.sin((i * Math.PI) / 6)}" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/>`;
  return svgAsset(name, wrap(100, 100, `${rays}<circle cx="50" cy="50" r="28" fill="#ffd60a" stroke="#fb8500" stroke-width="3"/>${eyes(50, 46, 9, 3)}${smile(50, 58, 8)}`), 50, 50);
};

export const butterfly = (name, open = true) =>
  svgAsset(name, wrap(80, 70, `<ellipse cx="${open ? 22 : 32}" cy="25" rx="${open ? 20 : 10}" ry="18" fill="#ff70a6" stroke="#333" stroke-width="2"/><ellipse cx="${open ? 58 : 48}" cy="25" rx="${open ? 20 : 10}" ry="18" fill="#ff70a6" stroke="#333" stroke-width="2"/><ellipse cx="${open ? 26 : 34}" cy="50" rx="${open ? 14 : 8}" ry="12" fill="#ffd670" stroke="#333" stroke-width="2"/><ellipse cx="${open ? 54 : 46}" cy="50" rx="${open ? 14 : 8}" ry="12" fill="#ffd670" stroke="#333" stroke-width="2"/><rect x="36" y="14" width="8" height="46" rx="4" fill="#333"/>`), 40, 35);

export const frog = (name, jump = false) =>
  svgAsset(name, wrap(90, 70, `<ellipse cx="45" cy="${jump ? 36 : 44}" rx="36" ry="22" fill="#38b000" stroke="#333" stroke-width="3"/><circle cx="28" cy="${jump ? 16 : 24}" r="11" fill="#38b000" stroke="#333" stroke-width="3"/><circle cx="62" cy="${jump ? 16 : 24}" r="11" fill="#38b000" stroke="#333" stroke-width="3"/><circle cx="28" cy="${jump ? 16 : 24}" r="5" fill="#222"/><circle cx="62" cy="${jump ? 16 : 24}" r="5" fill="#222"/>${smile(45, jump ? 42 : 50, 14)}${jump ? '<path d="M14 52 L4 68 M76 52 L86 68" stroke="#333" stroke-width="5"/>' : ''}`), 45, 40);

export const card = (name, colour = '#ffafcc', label = 'Happy Day!') =>
  svgAsset(name, wrap(160, 110, `<rect x="4" y="4" width="152" height="102" rx="12" fill="${colour}" stroke="#333" stroke-width="3"/><path d="M80 34 C70 18 44 26 56 46 L80 70 L104 46 C116 26 90 18 80 34Z" fill="#e63946"/><text x="80" y="96" font-family="Sans Serif" font-size="16" text-anchor="middle" fill="#333">${label}</text>`), 80, 55);

export const envelope = (name, open = false) =>
  svgAsset(name, wrap(140, 100, `<rect x="4" y="20" width="132" height="76" rx="6" fill="#ffe8a3" stroke="#333" stroke-width="3"/>${open ? '<polygon points="4,20 70,-14 136,20" fill="#ffd166" stroke="#333" stroke-width="3"/>' : '<polygon points="4,20 70,64 136,20" fill="#ffd166" stroke="#333" stroke-width="3"/>'}<circle cx="70" cy="${open ? 10 : 56}" r="8" fill="#e63946"/>`), 70, 55);

export const balloon = (name, fill = '#e63946') =>
  svgAsset(name, wrap(60, 120, `<ellipse cx="30" cy="34" rx="26" ry="32" fill="${fill}" stroke="#333" stroke-width="2"/><ellipse cx="22" cy="22" rx="6" ry="9" fill="#fff" opacity="0.5"/><polygon points="26,66 34,66 30,72" fill="${fill}"/><path d="M30 72 Q20 92 30 118" stroke="#555" stroke-width="2" fill="none"/>`), 30, 60);

export const star = (name, fill = '#ffd60a', r = 30) => {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts += `${(r + 4 + rr * Math.cos(a)).toFixed(1)},${(r + 4 + rr * Math.sin(a)).toFixed(1)} `;
  }
  return svgAsset(name, wrap(2 * r + 8, 2 * r + 8, `<polygon points="${pts}" fill="${fill}" stroke="#b08900" stroke-width="3" stroke-linejoin="round"/>`), r + 4, r + 4);
};

export const coin = (name, fill = '#ffd60a', label = '') =>
  svgAsset(name, wrap(44, 44, `<circle cx="22" cy="22" r="19" fill="${fill}" stroke="#8a6d00" stroke-width="3"/><circle cx="22" cy="22" r="12" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>${label ? `<text x="22" y="27" font-family="Sans Serif" font-size="13" text-anchor="middle" fill="#333">${label}</text>` : ''}`), 22, 22);

export const box = (name, fill, w = 60, h = 60, label = '', textColour = '#fff') =>
  svgAsset(name, wrap(w, h, `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="8" fill="${fill}" stroke="#333" stroke-width="3"/>${label ? `<text x="${w / 2}" y="${h / 2 + 6}" font-family="Sans Serif" font-size="${Math.min(18, h / 2.5)}" text-anchor="middle" fill="${textColour}">${label}</text>` : ''}`), w / 2, h / 2);

export const ball = (name, fill = '#4cc9f0', r = 14) => svgAsset(name, wrap(2 * r + 4, 2 * r + 4, `<circle cx="${r + 2}" cy="${r + 2}" r="${r}" fill="${fill}" stroke="#333" stroke-width="2"/>`), r + 2, r + 2);

export const drop = (name, fill = '#4895ef') => svgAsset(name, wrap(24, 34, `<path d="M12 2 C12 2 22 18 22 23 A10 10 0 0 1 2 23 C2 18 12 2 12 2Z" fill="${fill}" stroke="#1d3557" stroke-width="2"/>`), 12, 20);

export const spark = (name, fill = '#ff006e') => {
  let rays = '';
  for (let i = 0; i < 8; i++) rays += `<line x1="20" y1="20" x2="${20 + 18 * Math.cos((i * Math.PI) / 4)}" y2="${20 + 18 * Math.sin((i * Math.PI) / 4)}" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>`;
  return svgAsset(name, wrap(40, 40, rays), 20, 20);
};

export const pencil = (name) => svgAsset(name, wrap(60, 20, `<rect x="10" y="4" width="40" height="12" fill="#ffbe0b" stroke="#333" stroke-width="2"/><polygon points="50,4 60,10 50,16" fill="#f4d58d" stroke="#333" stroke-width="2"/><rect x="2" y="4" width="8" height="12" fill="#ff70a6" stroke="#333" stroke-width="2"/>`), 59, 10);

export const turtle = (name) => svgAsset(name, wrap(60, 50, `<ellipse cx="28" cy="25" rx="20" ry="16" fill="#2d6a4f" stroke="#333" stroke-width="2"/><path d="M16 25 L28 13 L40 25 L28 37Z" fill="#52b788"/><circle cx="52" cy="25" r="7" fill="#74c69d" stroke="#333" stroke-width="2"/><circle cx="54" cy="23" r="2" fill="#222"/><rect x="12" y="6" width="8" height="8" rx="3" fill="#74c69d"/><rect x="34" y="6" width="8" height="8" rx="3" fill="#74c69d"/><rect x="12" y="36" width="8" height="8" rx="3" fill="#74c69d"/><rect x="34" y="36" width="8" height="8" rx="3" fill="#74c69d"/>`), 30, 25);

export const rocket = (name) => svgAsset(name, wrap(50, 90, `<path d="M25 2 C40 16 42 40 40 62 L10 62 C8 40 10 16 25 2Z" fill="#e5e5e5" stroke="#333" stroke-width="3"/><circle cx="25" cy="30" r="8" fill="#4cc9f0" stroke="#333" stroke-width="2"/><polygon points="10,48 0,72 10,64" fill="#e63946" stroke="#333" stroke-width="2"/><polygon points="40,48 50,72 40,64" fill="#e63946" stroke="#333" stroke-width="2"/><polygon points="16,62 25,88 34,62" fill="#ffb703"/>`), 25, 45);

export const tree = (name, scale = 1) => svgAsset(name, wrap(100 * scale, 140 * scale, `<g transform="scale(${scale})"><rect x="42" y="80" width="16" height="58" fill="#7f5539"/><circle cx="50" cy="56" r="40" fill="#2d6a4f" stroke="#1b4332" stroke-width="3"/><circle cx="34" cy="48" r="8" fill="#e63946"/><circle cx="64" cy="64" r="8" fill="#e63946"/></g>`), 50 * scale, 70 * scale);

export const deer = (name) => svgAsset(name, wrap(90, 90, `<ellipse cx="42" cy="54" rx="28" ry="14" fill="#b07d48" stroke="#333" stroke-width="2"/><rect x="62" y="20" width="10" height="34" fill="#b07d48"/><ellipse cx="72" cy="20" rx="12" ry="9" fill="#b07d48" stroke="#333" stroke-width="2"/><path d="M68 12 L62 0 M74 12 L80 0" stroke="#7f5539" stroke-width="3"/><circle cx="76" cy="18" r="2" fill="#222"/><rect x="20" y="64" width="6" height="22" fill="#7f5539"/><rect x="54" y="64" width="6" height="22" fill="#7f5539"/>`), 45, 50);

export const mountains = (name) => svgAsset(name, wrap(480, 200, `<polygon points="0,200 120,40 240,200" fill="#6c757d"/><polygon points="160,200 300,20 440,200" fill="#495057"/><polygon points="300,20 330,60 270,60" fill="#fff"/><polygon points="320,200 420,80 480,140 480,200" fill="#868e96"/>`), 240, 100);

export const door = (name, open = false) => svgAsset(name, wrap(70, 120, open ? `<rect x="4" y="4" width="62" height="112" fill="#222" stroke="#333" stroke-width="3"/><polygon points="4,4 24,14 24,110 4,116" fill="#8d5524"/>` : `<rect x="4" y="4" width="62" height="112" rx="4" fill="#8d5524" stroke="#333" stroke-width="3"/><circle cx="54" cy="64" r="5" fill="#ffd60a"/><rect x="28" y="58" width="12" height="16" rx="3" fill="#333"/>`), 35, 60);

export const key = (name) => svgAsset(name, wrap(70, 34, `<circle cx="16" cy="17" r="12" fill="none" stroke="#ffb703" stroke-width="6"/><rect x="26" y="14" width="40" height="7" fill="#ffb703"/><rect x="54" y="20" width="6" height="10" fill="#ffb703"/><rect x="44" y="20" width="6" height="8" fill="#ffb703"/>`), 35, 17);

export const spikes = (name) => svgAsset(name, wrap(100, 30, `<polygon points="0,30 12,2 25,30 37,2 50,30 62,2 75,30 87,2 100,30" fill="#adb5bd" stroke="#333" stroke-width="2"/>`), 50, 15);

export const flagSprite = (name, fill = '#e63946') => svgAsset(name, wrap(40, 70, `<rect x="4" y="4" width="4" height="64" fill="#555"/><polygon points="8,6 38,16 8,28" fill="${fill}" stroke="#333" stroke-width="2"/>`), 6, 66);

export const drone = (name) => svgAsset(name, wrap(80, 40, `<rect x="24" y="14" width="32" height="16" rx="6" fill="#6c757d" stroke="#333" stroke-width="2"/><circle cx="40" cy="22" r="4" fill="#e63946"/><line x1="4" y1="8" x2="30" y2="8" stroke="#333" stroke-width="3"/><line x1="50" y1="8" x2="76" y2="8" stroke="#333" stroke-width="3"/><rect x="14" y="8" width="4" height="8" fill="#333"/><rect x="62" y="8" width="4" height="8" fill="#333"/>`), 40, 20);

export const rock = (name) => svgAsset(name, wrap(50, 40, `<path d="M6 30 L12 10 L28 4 L44 14 L46 32 L28 38Z" fill="#8d8d8d" stroke="#444" stroke-width="3"/>`), 25, 20);

export const speaker = (name, lit = false) => svgAsset(name, wrap(80, 100, `<rect x="6" y="4" width="68" height="92" rx="10" fill="#343a40" stroke="#111" stroke-width="3"/><circle cx="40" cy="62" r="22" fill="${lit ? '#ff006e' : '#6c757d'}" stroke="#111" stroke-width="3"/><circle cx="40" cy="24" r="10" fill="${lit ? '#ffbe0b' : '#6c757d'}" stroke="#111" stroke-width="3"/>`), 40, 50);

export const eye = (name) => svgAsset(name, wrap(80, 80, `<circle cx="40" cy="40" r="36" fill="#fff" stroke="#333" stroke-width="4"/><circle cx="64" cy="40" r="12" fill="#3a86ff"/><circle cx="66" cy="40" r="6" fill="#111"/>`), 40, 40);

export const dot = (name, fill = '#ff70a6', r = 6) => svgAsset(name, wrap(2 * r + 2, 2 * r + 2, `<circle cx="${r + 1}" cy="${r + 1}" r="${r}" fill="${fill}"/>`), r + 1, r + 1);

export const magnifier = (name) => svgAsset(name, wrap(70, 70, `<circle cx="28" cy="28" r="20" fill="#caf0f8" stroke="#333" stroke-width="5"/><rect x="42" y="40" width="10" height="28" rx="4" fill="#8d5524" transform="rotate(-45 47 54)"/>`), 28, 28);

export const lava = (name) => svgAsset(name, wrap(120, 40, `<rect x="2" y="8" width="116" height="30" rx="12" fill="#e85d04" stroke="#9d0208" stroke-width="3"/><circle cx="30" cy="16" r="5" fill="#ffba08"/><circle cx="80" cy="20" r="6" fill="#ffba08"/>`), 60, 20);

export const gold = (name) => svgAsset(name, wrap(60, 40, `<polygon points="6,36 16,8 44,8 54,36" fill="#ffd60a" stroke="#b08900" stroke-width="3"/><line x1="20" y1="14" x2="26" y2="28" stroke="#fff" stroke-width="3"/>`), 30, 22);

export const spinnerStar = star;

// ---------- Backdrops (480 × 360) ----------
const bd = (name, body) => svgAsset(name, wrap(480, 360, body), 240, 180);
export const backdrops = {
  plain: (name = 'backdrop1', fill = '#ffffff') => bd(name, `<rect width="480" height="360" fill="${fill}"/>`),
  playground: () => bd('playground', `<rect width="480" height="360" fill="#bde0fe"/><rect y="250" width="480" height="110" fill="#95d5b2"/><rect x="60" y="150" width="12" height="110" fill="#e63946"/><rect x="160" y="150" width="12" height="110" fill="#e63946"/><rect x="50" y="140" width="132" height="14" fill="#e63946"/><line x1="100" y1="154" x2="100" y2="220" stroke="#333" stroke-width="3"/><rect x="88" y="220" width="26" height="6" fill="#333"/><rect x="330" y="170" width="100" height="90" fill="#ffd166"/><polygon points="320,170 380,120 440,170" fill="#ef476f"/><rect x="365" y="215" width="30" height="45" fill="#8d5524"/>`),
  garden: () => bd('garden', `<rect width="480" height="360" fill="#caf0f8"/><rect y="240" width="480" height="120" fill="#80b918"/><circle cx="80" cy="250" r="12" fill="#ff70a6"/><circle cx="140" cy="262" r="10" fill="#ffd60a"/><circle cx="380" cy="256" r="12" fill="#c77dff"/><rect x="0" y="200" width="480" height="10" fill="#b08968"/>`),
  woods: () => bd('woods', `<rect width="480" height="360" fill="#d8f3dc"/><rect y="260" width="480" height="100" fill="#52b788"/>${[40, 130, 230, 330, 420].map((x, i) => `<rect x="${x}" y="${120 + (i % 2) * 20}" width="20" height="150" fill="#6f4518"/><circle cx="${x + 10}" cy="${110 + (i % 2) * 20}" r="48" fill="#2d6a4f"/>`).join('')}`),
  home: () => bd('home', `<rect width="480" height="360" fill="#fff1e6"/><rect y="270" width="480" height="90" fill="#ddbea9"/><rect x="60" y="60" width="120" height="100" fill="#a2d2ff" stroke="#6b705c" stroke-width="8"/><rect x="300" y="190" width="140" height="80" rx="10" fill="#cb997e"/><rect x="310" y="160" width="40" height="40" rx="6" fill="#ffe8d6"/>`),
  meadow: () => bd('meadow', `<rect width="480" height="360" fill="#a2d2ff"/><ellipse cx="120" cy="380" rx="260" ry="140" fill="#70e000"/><ellipse cx="400" cy="390" rx="240" ry="130" fill="#38b000"/>${[60, 150, 260, 340, 430].map((x) => `<circle cx="${x}" cy="300" r="7" fill="#fff"/><circle cx="${x}" cy="300" r="3" fill="#ffd60a"/>`).join('')}`),
  stars: (name = 'space') => {
    let s = '';
    for (let i = 0; i < 60; i++) s += `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 360}" r="${1 + (i % 3)}" fill="#fff"/>`;
    return bd(name, `<rect width="480" height="360" fill="#0b132b"/>${s}`);
  },
  maze: () => bd('maze', `<rect width="480" height="360" fill="#f1faee"/><g fill="#1d3557"><rect x="0" y="0" width="480" height="16"/><rect x="0" y="344" width="480" height="16"/><rect x="0" y="0" width="16" height="360"/><rect x="464" y="0" width="16" height="360"/><rect x="90" y="16" width="16" height="230"/><rect x="190" y="110" width="16" height="234"/><rect x="290" y="16" width="16" height="230"/><rect x="380" y="110" width="16" height="234"/></g><rect x="410" y="30" width="44" height="44" fill="#ffd60a"/>`),
  map: () => bd('harbor map', `<rect width="480" height="360" fill="#90e0ef"/><path d="M40 300 C80 200 60 120 160 80 C260 40 360 90 420 60 L470 360 L40 360Z" fill="#f4d58d" stroke="#b08968" stroke-width="4"/><circle cx="200" cy="200" r="30" fill="#80b918"/><rect x="330" y="230" width="60" height="40" fill="#bc6c25"/><path d="M120 280 L160 250 L210 260 L260 220" stroke="#e63946" stroke-width="4" stroke-dasharray="10 8" fill="none"/><text x="250" y="216" font-family="Sans Serif" font-size="28" fill="#e63946">X</text>`),
  track: () => bd('race track', `<rect width="480" height="360" fill="#95d5b2"/><rect y="120" width="480" height="140" fill="#e76f51"/><g stroke="#fff" stroke-width="3">${[160, 200, 240].map((y) => `<line x1="0" y1="${y}" x2="480" y2="${y}"/>`).join('')}</g><rect x="440" y="120" width="10" height="140" fill="#fff"/>`),
  room: (name, fill) => bd(name, `<rect width="480" height="360" fill="${fill}"/><rect y="300" width="480" height="60" fill="#6c584c"/><rect x="0" y="0" width="480" height="20" fill="#adc178"/>`),
  shop: () => bd('shop', `<rect width="480" height="360" fill="#fefae0"/><rect y="250" width="480" height="110" fill="#dda15e"/><rect x="40" y="40" width="400" height="60" rx="10" fill="#bc6c25"/><text x="240" y="82" font-family="Sans Serif" font-size="30" text-anchor="middle" fill="#fff">UPGRADE SHOP</text>`),
  platforms: () => bd('level', `<rect width="480" height="360" fill="#caf0f8"/><rect x="0" y="320" width="480" height="40" fill="#6a994e"/><rect x="140" y="250" width="100" height="16" fill="#6a994e"/><rect x="300" y="190" width="100" height="16" fill="#6a994e"/><rect x="420" y="130" width="60" height="16" fill="#6a994e"/>`),
  gauntlet: () => bd('gauntlet', `<rect width="480" height="360" fill="#e9ecef"/><rect y="300" width="480" height="60" fill="#495057"/>`),
  menu: (name, text, fill) => bd(name, `<rect width="480" height="360" fill="${fill}"/><text x="240" y="120" font-family="Sans Serif" font-size="40" text-anchor="middle" fill="#fff">${text}</text>`),
};
