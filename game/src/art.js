// Paper Moon Post — inline SVG art. No images, no network: every figure is drawn here.

const P = {
  letter: '<rect x="14" y="26" width="72" height="48" rx="5" fill="#f3e5c3"/><path d="M14 30 L50 56 L86 30" fill="none" stroke="#b3402e" stroke-width="5"/><circle cx="50" cy="56" r="8" fill="#b3402e"/>',
  shield: '<path d="M50 12 L84 24 V52 C84 74 68 86 50 92 C32 86 16 74 16 52 V24 Z" fill="#e8bc55" stroke="#8a6414" stroke-width="4"/><path d="M50 24 V80 M28 34 H72" stroke="#8a6414" stroke-width="4"/>',
  seal: '<circle cx="50" cy="50" r="32" fill="#b3402e"/><circle cx="50" cy="50" r="23" fill="none" stroke="#f3e5c3" stroke-width="3" stroke-dasharray="5 5"/><path d="M38 50 l8 8 l16 -18" fill="none" stroke="#f3e5c3" stroke-width="6" stroke-linecap="round"/>',
  bolt: '<path d="M56 6 L24 56 H46 L38 94 L78 40 H54 Z" fill="#e8bc55" stroke="#c9962e" stroke-width="3"/>',
  ink: '<path d="M50 10 C50 10 22 46 22 64 a28 24 0 0 0 56 0 C78 46 50 10 50 10Z" fill="#3a2e5e"/><ellipse cx="40" cy="62" rx="8" ry="12" fill="#8a7ac0" opacity=".7"/>',
  wind: '<path d="M14 36 H62 a14 14 0 1 0 -14 -14 M10 56 H76 a14 14 0 1 1 -14 14 M22 76 H52" fill="none" stroke="#bfe3d8" stroke-width="7" stroke-linecap="round"/>',
  stamp: '<rect x="24" y="16" width="52" height="68" rx="4" fill="#f3e5c3" stroke="#c9962e" stroke-width="4" stroke-dasharray="6 5"/><circle cx="50" cy="44" r="14" fill="#e8bc55"/><path d="M34 72 H66" stroke="#14655f" stroke-width="5" stroke-linecap="round"/>',
  parcel: '<rect x="18" y="30" width="64" height="52" rx="4" fill="#c99a5b"/><path d="M18 30 L50 14 L82 30 M50 14 V82 M18 56 H82" fill="none" stroke="#8a6414" stroke-width="5"/>',
  moon: '<path d="M68 12 a40 40 0 1 0 20 66 A46 46 0 0 1 68 12Z" fill="#f3dfae"/><circle cx="76" cy="26" r="5" fill="#ffe9b0"/><circle cx="86" cy="48" r="4" fill="#ffe9b0"/>',
  twine: '<circle cx="50" cy="52" r="30" fill="none" stroke="#c99a5b" stroke-width="7"/><path d="M26 38 q24 18 48 0 M24 58 q26 -16 52 0 M38 26 q10 30 24 52" fill="none" stroke="#a97c3f" stroke-width="5"/><path d="M74 74 q16 8 10 20" fill="none" stroke="#c99a5b" stroke-width="6" stroke-linecap="round"/>',
  steam: '<path d="M34 84 q-10 -16 0 -28 q10 -12 0 -26 M54 84 q-10 -16 0 -28 q10 -12 0 -26 M74 84 q-10 -16 0 -28 q10 -12 0 -26" fill="none" stroke="#dfeeea" stroke-width="7" stroke-linecap="round"/>',
  book: '<path d="M26 14 h44 a8 8 0 0 1 8 8 v64 h-44 a8 8 0 0 1 -8 -8 Z" fill="#14655f"/><path d="M26 14 v64 a8 8 0 0 0 8 8" fill="none" stroke="#0d3b3e" stroke-width="5"/><rect x="38" y="30" width="28" height="20" fill="#f3e5c3"/>',
  tile: '<path d="M16 78 L50 18 L84 78 Z" fill="#b3402e"/><path d="M30 78 L50 42 L70 78" fill="none" stroke="#7c2415" stroke-width="5"/>',
  crane: '<path d="M12 62 L44 44 L34 78 L52 52 L90 30 L58 66 L70 84 L44 68 L24 84 Z" fill="#fdf6dd" stroke="#c9b98a" stroke-width="3"/><circle cx="86" cy="32" r="4" fill="#2b2118"/>',
  key: '<circle cx="34" cy="36" r="20" fill="none" stroke="#e8bc55" stroke-width="9"/><path d="M48 50 L84 86 M72 74 l12 -12 M60 62 l10 -10" stroke="#e8bc55" stroke-width="9" stroke-linecap="round"/>',
  tea: '<path d="M20 44 h52 v18 a20 20 0 0 1 -20 20 h-12 a20 20 0 0 1 -20 -20Z" fill="#f3e5c3"/><path d="M72 50 q18 2 12 16 q-4 10 -16 8" fill="none" stroke="#f3e5c3" stroke-width="6"/><path d="M36 34 q-6 -10 0 -18 M54 34 q-6 -10 0 -18" fill="none" stroke="#bfe3d8" stroke-width="5" stroke-linecap="round"/>',
  star: '<path d="M50 8 l11 28 30 3 -22 20 6 30 -25 -16 -25 16 6 -30 L9 39 l30 -3Z" fill="#e8bc55" stroke="#c9962e" stroke-width="3"/>',
};

export function cardArt(kind, size = 58) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${P[kind] ?? P.letter}</svg>`;
}

const FIG = {
  courier: `<ellipse cx="100" cy="196" rx="62" ry="12" fill="rgba(0,0,0,.3)"/>
    <path d="M100 62 L64 188 q36 14 72 0 Z" fill="#14655f"/>
    <path d="M100 62 L82 188 h36 Z" fill="#1b7a6e"/>
    <rect x="66" y="118" width="68" height="46" rx="8" fill="#8a5a2e"/>
    <rect x="66" y="118" width="68" height="16" rx="8" fill="#a97c3f"/>
    <rect x="88" y="104" width="30" height="22" rx="3" fill="#f3e5c3" transform="rotate(-8 103 115)"/>
    <circle cx="100" cy="46" r="26" fill="#f0c8a0"/>
    <path d="M70 40 a30 22 0 0 1 60 0 l8 4 q-38 10 -76 0 Z" fill="#c9962e"/>
    <circle cx="91" cy="48" r="3.4" fill="#2b2118"/><circle cx="109" cy="48" r="3.4" fill="#2b2118"/>
    <path d="M92 60 q8 6 16 0" fill="none" stroke="#2b2118" stroke-width="3" stroke-linecap="round"/>
    <path d="M64 96 q-26 18 -20 44 M136 96 q26 18 20 44" fill="none" stroke="#14655f" stroke-width="15" stroke-linecap="round"/>
    <path d="M74 30 q26 -18 52 0" fill="none" stroke="#b3402e" stroke-width="7" stroke-linecap="round"/>`,
  storm: `<ellipse cx="100" cy="198" rx="58" ry="11" fill="rgba(0,0,0,.3)"/>
    <path d="M40 128 a34 30 0 0 1 6 -66 a40 36 0 0 1 76 -8 a32 28 0 0 1 38 34 a30 26 0 0 1 -14 40 Z" fill="#7d94a8"/>
    <path d="M52 128 a26 22 0 0 1 4 -50 a32 28 0 0 1 62 -6 a24 20 0 0 1 26 30 a22 18 0 0 1 -12 26Z" fill="#9db4c6"/>
    <circle cx="84" cy="92" r="6" fill="#16303c"/><circle cx="118" cy="92" r="6" fill="#16303c"/>
    <path d="M88 116 q14 10 28 0" fill="none" stroke="#16303c" stroke-width="5" stroke-linecap="round"/>
    <path d="M104 128 L82 168 h16 L88 198 L126 152 h-18 L118 128Z" fill="#e8bc55"/>`,
  crow: `<ellipse cx="100" cy="198" rx="54" ry="11" fill="rgba(0,0,0,.3)"/>
    <path d="M52 176 q-6 -78 44 -104 q40 -20 62 6 q14 18 2 34 l-34 6 q10 44 -18 66 q-30 22 -56 -8Z" fill="#2e2a4a"/>
    <path d="M66 168 q-2 -58 36 -82 q-6 52 -16 78 q-12 12 -20 4Z" fill="#453d6e"/>
    <path d="M156 92 l40 12 -38 14Z" fill="#c9962e"/>
    <circle cx="140" cy="92" r="7" fill="#f3e5c3"/><circle cx="141" cy="93" r="3.4" fill="#14102a"/>
    <path d="M60 176 l-30 22 M84 184 l-14 18" stroke="#2e2a4a" stroke-width="9" stroke-linecap="round"/>
    <rect x="104" y="150" width="34" height="24" rx="3" fill="#f3e5c3" transform="rotate(14 121 162)"/>`,
  golem: `<ellipse cx="100" cy="198" rx="60" ry="11" fill="rgba(0,0,0,.3)"/>
    <rect x="46" y="66" width="108" height="118" rx="10" fill="#c99a5b"/>
    <path d="M46 66 L100 40 L154 66 M100 40 v144 M46 122 h108" fill="none" stroke="#8a6414" stroke-width="7"/>
    <rect x="66" y="84" width="68" height="26" rx="4" fill="#f3e5c3"/>
    <circle cx="84" cy="97" r="5" fill="#2b2118"/><circle cx="116" cy="97" r="5" fill="#2b2118"/>
    <path d="M46 92 q-34 14 -30 52 M154 92 q34 14 30 52" fill="none" stroke="#a97c3f" stroke-width="18" stroke-linecap="round"/>
    <path d="M70 140 h60" stroke="#b3402e" stroke-width="6" stroke-dasharray="9 7"/>`,
  wraith: `<ellipse cx="100" cy="198" rx="52" ry="11" fill="rgba(0,0,0,.3)"/>
    <path d="M100 26 q52 10 50 78 q-1 44 -14 82 l-14 -20 l-12 22 l-12 -22 l-12 20 l-14 -20 q-14 -38 -14 -78 q-2 -52 42 -62Z" fill="#4a7d94" opacity=".92"/>
    <circle cx="84" cy="84" r="7" fill="#eaf6ff"/><circle cx="118" cy="84" r="7" fill="#eaf6ff"/>
    <ellipse cx="101" cy="112" rx="9" ry="14" fill="#16303c"/>
    <path d="M52 108 q-30 8 -34 38 M150 108 q30 8 34 38" fill="none" stroke="#4a7d94" stroke-width="14" stroke-linecap="round"/>
    <path d="M74 150 v18 M100 158 v18 M126 150 v18" stroke="#bfe3f2" stroke-width="5" stroke-linecap="round"/>`,
  bat: `<ellipse cx="100" cy="198" rx="46" ry="10" fill="rgba(0,0,0,.3)"/>
    <path d="M100 84 q-52 -44 -88 -18 q18 8 16 26 q16 -6 24 8 q14 -4 20 10Z" fill="#5b4a8a"/>
    <path d="M100 84 q52 -44 88 -18 q-18 8 -16 26 q-16 -6 -24 8 q-14 -4 -20 10Z" fill="#5b4a8a"/>
    <ellipse cx="100" cy="118" rx="34" ry="44" fill="#6e5aa8"/>
    <path d="M76 84 l-6 -28 l24 16 M124 84 l6 -28 l-24 16" fill="#6e5aa8"/>
    <circle cx="88" cy="112" r="6" fill="#ffe9b0"/><circle cx="112" cy="112" r="6" fill="#ffe9b0"/>
    <path d="M90 134 q10 8 20 0 l-4 12 l-6 -8 l-6 8Z" fill="#fdf6dd"/>
    <rect x="82" y="146" width="36" height="26" rx="3" fill="#f3e5c3" stroke="#c9962e" stroke-width="3" stroke-dasharray="5 4"/>`,
  warden: `<ellipse cx="100" cy="198" rx="60" ry="11" fill="rgba(0,0,0,.3)"/>
    <path d="M100 58 L58 190 h84Z" fill="#3d4a63"/>
    <rect x="58" y="58" width="84" height="132" rx="10" fill="#46536e"/>
    <path d="M58 92 h84 M58 128 h84 M58 164 h84" stroke="#2e3850" stroke-width="7"/>
    <circle cx="100" cy="40" r="24" fill="#d9b48c"/>
    <path d="M72 34 a28 24 0 0 1 56 0 l4 14 h-64Z" fill="#c9962e"/>
    <circle cx="91" cy="44" r="3.4" fill="#2b2118"/><circle cx="109" cy="44" r="3.4" fill="#2b2118"/>
    <path d="M90 58 h20" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/>
    <circle cx="160" cy="120" r="17" fill="none" stroke="#e8bc55" stroke-width="8"/>
    <path d="M160 137 v34 M160 156 h14 M160 170 h12" stroke="#e8bc55" stroke-width="8" stroke-linecap="round"/>
    <path d="M142 96 q22 8 20 26" fill="none" stroke="#46536e" stroke-width="15" stroke-linecap="round"/>`,
  herald: `<ellipse cx="100" cy="198" rx="58" ry="11" fill="rgba(0,0,0,.3)"/>
    <path d="M36 140 a36 32 0 0 1 8 -70 a42 38 0 0 1 80 -10 a34 30 0 0 1 40 38 a32 28 0 0 1 -16 42Z" fill="#5a6e8c"/>
    <path d="M50 140 a27 24 0 0 1 5 -54 a33 30 0 0 1 64 -7 a25 22 0 0 1 28 32 a23 20 0 0 1 -13 29Z" fill="#7d94b8"/>
    <circle cx="82" cy="98" r="6.5" fill="#ffe9b0"/><circle cx="120" cy="98" r="6.5" fill="#ffe9b0"/>
    <path d="M84 126 l12 -8 l10 10 l12 -8" fill="none" stroke="#16303c" stroke-width="5" stroke-linecap="round"/>
    <path d="M66 140 L44 182 h16 L52 202 L88 160 h-17 L82 140Z" fill="#e8bc55"/>
    <path d="M140 140 L120 180 h15 L126 200 L160 160 h-16 L154 140Z" fill="#e8bc55"/>`,
  boss: `<ellipse cx="110" cy="206" rx="72" ry="12" fill="rgba(0,0,0,.35)"/>
    <path d="M110 74 L58 202 q52 16 104 0Z" fill="#27354f"/>
    <path d="M110 74 L88 202 h44Z" fill="#33466a"/>
    <path d="M58 202 q-38 -8 -44 -44 q30 4 44 20 M162 202 q38 -8 44 -44 q-30 4 -44 20" fill="#46536e"/>
    <circle cx="110" cy="52" r="30" fill="#e8c9a0"/>
    <path d="M76 46 a34 26 0 0 1 68 0 l10 6 q-44 12 -88 0Z" fill="#1d2942"/>
    <circle cx="110" cy="26" r="13" fill="#f3dfae"/>
    <circle cx="99" cy="54" r="3.8" fill="#2b2118"/><circle cx="121" cy="54" r="3.8" fill="#2b2118"/>
    <path d="M84 78 q26 16 52 0 l-6 26 q-20 10 -40 0Z" fill="#dfe6ee"/>
    <rect x="78" y="118" width="64" height="44" rx="7" fill="#8a5a2e"/>
    <circle cx="110" cy="140" r="13" fill="#b3402e"/>
    <path d="M60 104 q-32 20 -26 52 M160 104 q32 20 26 52" fill="none" stroke="#27354f" stroke-width="17" stroke-linecap="round"/>
    <path d="M30 60 q20 -16 40 -4 M150 56 q20 -12 40 4" fill="none" stroke="#bfe3d8" stroke-width="6" stroke-linecap="round"/>`,
};

export function figure(kind, size = 210) {
  const vb = kind === 'boss' ? '0 0 220 220' : '0 0 200 210';
  return `<svg class="figure" width="${size}" height="${Math.round(size * 1.02)}" viewBox="${vb}" aria-hidden="true">${FIG[kind] ?? FIG.storm}</svg>`;
}
