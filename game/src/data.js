// Paper Moon Post — all card, relic, enemy and event definitions.
// Every name here is original to this game. A card's `fx` is read by the combat engine in
// main.js; `up` overrides fields when the card is upgraded at a rest stop (desc included).

export const CARDS = [
  // ---- starter deck pieces (also in the reward pool at common) ----
  { id: 'paper-cut', name: 'Paper Cut', cost: 1, type: 'attack', rarity: 'common', art: 'letter',
    desc: 'Deal <b>6</b> damage.', fx: { dmg: 6 },
    up: { desc: 'Deal <b>9</b> damage.', fx: { dmg: 9 } } },
  { id: 'folded-shield', name: 'Folded Shield', cost: 1, type: 'skill', rarity: 'common', art: 'shield',
    desc: 'Gain <b>5</b> Block.', fx: { block: 5 },
    up: { desc: 'Gain <b>8</b> Block.', fx: { block: 8 } } },
  { id: 'wax-seal', name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'common', art: 'seal',
    desc: 'Gain <b>4</b> Block. Draw <b>1</b> card.', fx: { block: 4, draw: 1 },
    up: { desc: 'Gain <b>6</b> Block. Draw <b>1</b> card.', fx: { block: 6, draw: 1 } } },
  { id: 'urgent-post', name: 'Urgent Post', cost: 0, type: 'attack', rarity: 'common', art: 'bolt',
    desc: 'Deal <b>4</b> damage.', fx: { dmg: 4 },
    up: { desc: 'Deal <b>7</b> damage.', fx: { dmg: 7 } } },

  // ---- commons ----
  { id: 'ink-splash', name: 'Ink Splash', cost: 1, type: 'attack', rarity: 'common', art: 'ink',
    desc: 'Deal <b>5</b> damage. Apply <b>1</b> Soggy (takes +50% damage).', fx: { dmg: 5, vuln: 1 },
    up: { desc: 'Deal <b>7</b> damage. Apply <b>2</b> Soggy.', fx: { dmg: 7, vuln: 2 } } },
  { id: 'gust-step', name: 'Gust Step', cost: 1, type: 'skill', rarity: 'common', art: 'wind',
    desc: 'Gain <b>6</b> Block. The next card you play costs <b>1</b> less this turn.', fx: { block: 6, discount: 1 },
    up: { cost: 0, desc: 'Gain <b>6</b> Block. The next card you play costs <b>1</b> less this turn.' } },
  { id: 'stampede', name: 'Stampede of Stamps', cost: 2, type: 'attack', rarity: 'common', art: 'stamp',
    desc: 'Deal <b>4</b> damage <b>3</b> times.', fx: { dmg: 4, hits: 3 },
    up: { desc: 'Deal <b>5</b> damage <b>3</b> times.', fx: { dmg: 5, hits: 3 } } },
  { id: 'parcel-toss', name: 'Parcel Toss', cost: 1, type: 'attack', rarity: 'common', art: 'parcel',
    desc: 'Deal <b>7</b> damage. Gain <b>3</b> Block.', fx: { dmg: 7, block: 3 },
    up: { desc: 'Deal <b>10</b> damage. Gain <b>4</b> Block.', fx: { dmg: 10, block: 4 } } },
  { id: 'night-sort', name: 'Night Sort', cost: 1, type: 'skill', rarity: 'common', art: 'moon',
    desc: 'Draw <b>2</b> cards.', fx: { draw: 2 },
    up: { desc: 'Draw <b>3</b> cards.', fx: { draw: 3 } } },
  { id: 'twine-wrap', name: 'Twine Wrap', cost: 1, type: 'skill', rarity: 'common', art: 'twine',
    desc: 'Apply <b>2</b> Tangled (deals 25% less damage). Gain <b>3</b> Block.', fx: { weak: 2, block: 3 },
    up: { desc: 'Apply <b>3</b> Tangled. Gain <b>5</b> Block.', fx: { weak: 3, block: 5 } } },
  { id: 'kettle-steam', name: 'Kettle Steam', cost: 1, type: 'attack', rarity: 'common', art: 'steam',
    desc: 'Deal <b>6</b> damage to ALL enemies.', fx: { dmg: 6, all: true },
    up: { desc: 'Deal <b>9</b> damage to ALL enemies.', fx: { dmg: 9, all: true } } },
  { id: 'second-wind', name: 'Second Wind', cost: 0, type: 'skill', rarity: 'common', art: 'wind',
    desc: 'Gain <b>1</b> Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    up: { desc: 'Gain <b>2</b> Energy. Exhaust.', fx: { energy: 2, exhaust: true } } },
  { id: 'heavy-ledger', name: 'Heavy Ledger', cost: 2, type: 'attack', rarity: 'common', art: 'book',
    desc: 'Deal <b>14</b> damage.', fx: { dmg: 14 },
    up: { desc: 'Deal <b>19</b> damage.', fx: { dmg: 19 } } },
  { id: 'roof-tile', name: 'Roof Tile', cost: 1, type: 'skill', rarity: 'common', art: 'tile',
    desc: 'Gain <b>9</b> Block. Exhaust.', fx: { block: 9, exhaust: true },
    up: { desc: 'Gain <b>13</b> Block. Exhaust.', fx: { block: 13, exhaust: true } } },

  // ---- uncommons ----
  { id: 'crane-flock', name: 'Crane Flock', cost: 2, type: 'attack', rarity: 'uncommon', art: 'crane',
    desc: 'Deal <b>3</b> damage <b>4</b> times to a random enemy each hit.', fx: { dmg: 3, hits: 4, random: true },
    up: { desc: 'Deal <b>4</b> damage <b>4</b> times to a random enemy each hit.', fx: { dmg: 4, hits: 4, random: true } } },
  { id: 'soggy-ink', name: 'Soggy Inkwell', cost: 1, type: 'skill', rarity: 'uncommon', art: 'ink',
    desc: 'Apply <b>3</b> Inkrot (loses that much HP each turn).', fx: { poison: 3 },
    up: { desc: 'Apply <b>5</b> Inkrot.', fx: { poison: 5 } } },
  { id: 'brass-key', name: 'Brass Key', cost: 1, type: 'power', rarity: 'uncommon', art: 'key',
    desc: 'Power: at the start of your turn, gain <b>2</b> Block.', fx: { power: 'brasskey' },
    up: { cost: 0, desc: 'Power: at the start of your turn, gain <b>2</b> Block.' } },
  { id: 'tail-wind', name: 'Tailwind', cost: 1, type: 'power', rarity: 'uncommon', art: 'wind',
    desc: 'Power: your attacks deal <b>+1</b> damage.', fx: { power: 'tailwind' },
    up: { desc: 'Power: your attacks deal <b>+2</b> damage.', fx: { power: 'tailwind', powerAmt: 2 } } },
  { id: 'moonlit-route', name: 'Moonlit Route', cost: 2, type: 'skill', rarity: 'uncommon', art: 'moon',
    desc: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.', fx: { draw: 3, energy: 1 },
    up: { cost: 1, desc: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.' } },
  { id: 'return-to-sender', name: 'Return to Sender', cost: 2, type: 'skill', rarity: 'uncommon', art: 'letter',
    desc: 'Gain <b>8</b> Block and <b>3</b> Bramble (attackers take 3).', fx: { block: 8, thorns: 3 },
    up: { desc: 'Gain <b>11</b> Block and <b>4</b> Bramble.', fx: { block: 11, thorns: 4 } } },
  { id: 'postmark', name: 'Postmark Slam', cost: 2, type: 'attack', rarity: 'uncommon', art: 'stamp',
    desc: 'Deal <b>11</b> damage. Apply <b>2</b> Soggy.', fx: { dmg: 11, vuln: 2 },
    up: { desc: 'Deal <b>15</b> damage. Apply <b>2</b> Soggy.', fx: { dmg: 15, vuln: 2 } } },
  { id: 'tea-break', name: 'Tea Break', cost: 1, type: 'skill', rarity: 'uncommon', art: 'tea',
    desc: 'Heal <b>5</b> HP. Exhaust.', fx: { heal: 5, exhaust: true },
    up: { desc: 'Heal <b>8</b> HP. Exhaust.', fx: { heal: 8, exhaust: true } } },
  { id: 'gale-rider', name: 'Gale Rider', cost: 2, type: 'attack', rarity: 'uncommon', art: 'wind',
    desc: 'Deal <b>9</b> damage to ALL enemies. Draw <b>1</b> card.', fx: { dmg: 9, all: true, draw: 1 },
    up: { desc: 'Deal <b>12</b> damage to ALL enemies. Draw <b>1</b> card.', fx: { dmg: 12, all: true, draw: 1 } } },
  { id: 'double-postage', name: 'Double Postage', cost: 1, type: 'skill', rarity: 'uncommon', art: 'stamp',
    desc: 'The next Attack you play this turn hits <b>twice</b>.', fx: { doubleNext: true },
    up: { cost: 0, desc: 'The next Attack you play this turn hits <b>twice</b>. Draw <b>1</b> card.', fx: { doubleNext: true, draw: 1 } } },

  // ---- rares ----
  { id: 'last-letter', name: 'The Last Letter', cost: 3, type: 'attack', rarity: 'rare', art: 'letter',
    desc: 'Deal <b>26</b> damage. Exhaust.', fx: { dmg: 26, exhaust: true },
    up: { desc: 'Deal <b>34</b> damage. Exhaust.', fx: { dmg: 34, exhaust: true } } },
  { id: 'paper-moon', name: 'Paper Moon', cost: 2, type: 'power', rarity: 'rare', art: 'moon',
    desc: 'Power: at the start of your turn, gain <b>1</b> Energy and draw <b>1</b> card.', fx: { power: 'papermoon' },
    up: { cost: 1, desc: 'Power: at the start of your turn, gain <b>1</b> Energy and draw <b>1</b> card.' } },
  { id: 'storm-in-envelope', name: 'Storm in an Envelope', cost: 2, type: 'attack', rarity: 'rare', art: 'bolt',
    desc: 'Deal <b>8</b> damage to ALL enemies <b>twice</b>.', fx: { dmg: 8, hits: 2, all: true },
    up: { desc: 'Deal <b>11</b> damage to ALL enemies <b>twice</b>.', fx: { dmg: 11, hits: 2, all: true } } },
  { id: 'golden-satchel', name: 'Golden Satchel', cost: 1, type: 'skill', rarity: 'rare', art: 'parcel',
    desc: 'Gain <b>2</b> Energy. Draw <b>2</b> cards. Exhaust.', fx: { energy: 2, draw: 2, exhaust: true },
    up: { cost: 0, desc: 'Gain <b>2</b> Energy. Draw <b>2</b> cards. Exhaust.' } },
  { id: 'constellation-map', name: 'Constellation Map', cost: 1, type: 'power', rarity: 'rare', art: 'star',
    desc: 'Power: whenever you play a Skill, deal <b>3</b> damage to a random enemy.', fx: { power: 'starmap' },
    up: { desc: 'Power: whenever you play a Skill, deal <b>5</b> damage to a random enemy.', fx: { power: 'starmap', powerAmt: 5 } } },
  { id: 'unbreakable-seal', name: 'Unbreakable Seal', cost: 2, type: 'skill', rarity: 'rare', art: 'seal',
    desc: 'Gain <b>16</b> Block. Your Block is not removed next turn.', fx: { block: 16, keepBlock: true },
    up: { desc: 'Gain <b>22</b> Block. Your Block is not removed next turn.', fx: { block: 22, keepBlock: true } } },
];

export const STARTER_DECK = [
  'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut',
  'folded-shield', 'folded-shield', 'folded-shield', 'folded-shield',
  'wax-seal', 'urgent-post',
];

export const RELICS = [
  { id: 'tin-whistle', name: 'Tin Whistle', icon: '🎺', desc: 'Start each combat with 6 Block.' },
  { id: 'spare-stamps', name: 'Spare Stamps', icon: '🏷️', desc: 'Gain 25% more gold from battles.' },
  { id: 'padded-satchel', name: 'Padded Satchel', icon: '🎒', desc: 'Heal 4 HP after each battle.' },
  { id: 'brass-compass', name: 'Brass Compass', icon: '🧭', desc: 'Draw 1 extra card on the first turn of combat.' },
  { id: 'inkproof-cloak', name: 'Inkproof Cloak', icon: '🧥', desc: 'Enemies start combat with 1 Soggy.' },
  { id: 'kettle-charm', name: 'Kettle Charm', icon: '🫖', desc: 'The first card you play each combat costs 0.' },
  { id: 'moonstone', name: 'Moonstone', icon: '🌙', desc: 'Gain 1 extra Energy on the first turn of combat.' },
  { id: 'thorn-twine', name: 'Thorn Twine', icon: '🌿', desc: 'Start each combat with 2 Bramble.' },
  { id: 'lucky-postmark', name: 'Lucky Postmark', icon: '🍀', desc: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'heavy-boots', name: 'Heavy Boots', icon: '🥾', desc: '+10 Max HP (heal 10 now).' },
];

// Enemy moves: {kind:'atk'|'def'|'buff'|'debuff'|'atkdebuff', dmg, hits, block, str, weak, vuln, label}
export const ENEMIES = {
  'gust-imp': { name: 'Gust Imp', kind: 'storm', hp: [24, 30], moves: [
    { kind: 'atk', dmg: 6, label: 'Puff' }, { kind: 'atk', dmg: 4, hits: 2, label: 'Twin Gusts' },
    { kind: 'def', block: 7, label: 'Curl Up' } ] },
  'ink-crow': { name: 'Ink Crow', kind: 'crow', hp: [26, 33], moves: [
    { kind: 'atk', dmg: 7, label: 'Beak Jab' }, { kind: 'debuff', weak: 1, label: 'Scold' },
    { kind: 'atk', dmg: 9, label: 'Dive' } ] },
  'parcel-golem': { name: 'Parcel Golem', kind: 'golem', hp: [38, 46], moves: [
    { kind: 'atk', dmg: 9, label: 'Box Slam' }, { kind: 'def', block: 10, label: 'Re-tape' },
    { kind: 'buff', str: 2, label: 'Fragile: Handle Roughly' } ] },
  'rain-wraith': { name: 'Rain Wraith', kind: 'wraith', hp: [30, 37], moves: [
    { kind: 'atkdebuff', dmg: 6, vuln: 1, label: 'Drench' }, { kind: 'atk', dmg: 8, label: 'Cold Snap' },
    { kind: 'def', block: 8, label: 'Mist Veil' } ] },
  'stamp-bat': { name: 'Stamp Bat', kind: 'bat', hp: [20, 25], moves: [
    { kind: 'atk', dmg: 4, hits: 2, label: 'Flutter Stamps' }, { kind: 'atk', dmg: 6, label: 'Lick & Stick' } ] },
  'gate-warden': { name: 'Gate Warden', kind: 'warden', hp: [52, 60], elite: true, moves: [
    { kind: 'atk', dmg: 11, label: 'Gate Slam' }, { kind: 'def', block: 14, label: 'Bar the Gate' },
    { kind: 'atk', dmg: 6, hits: 2, label: 'Twin Keys' }, { kind: 'buff', str: 3, label: 'Oath of the Post' } ] },
  'storm-herald': { name: 'Storm Herald', kind: 'herald', hp: [58, 66], elite: true, moves: [
    { kind: 'atk', dmg: 13, label: 'Thunderclap' }, { kind: 'debuff', weak: 2, label: 'Headwind' },
    { kind: 'atk', dmg: 7, hits: 3, label: 'Hail of Letters' } ] },
  'postmaster': { name: 'Postmaster of Gales', kind: 'boss', hp: [150, 150], boss: true, moves: [
    { kind: 'atk', dmg: 14, label: 'Dead-Letter Drop' },
    { kind: 'def', block: 16, label: 'Sort the Storm' },
    { kind: 'atk', dmg: 6, hits: 3, label: 'Cyclone of Parcels' },
    { kind: 'buff', str: 2, label: 'Raise the Postage' },
    { kind: 'atkdebuff', dmg: 10, weak: 1, vuln: 1, label: 'Final Notice' } ] },
};

export const ENCOUNTERS = [
  ['gust-imp'], ['ink-crow'], ['stamp-bat', 'stamp-bat'], ['gust-imp', 'ink-crow'],
  ['parcel-golem'], ['rain-wraith'], ['ink-crow', 'stamp-bat'], ['gust-imp', 'gust-imp'],
  ['rain-wraith', 'stamp-bat'], ['parcel-golem', 'ink-crow'], ['rain-wraith', 'gust-imp'],
  ['ink-crow', 'ink-crow'], ['parcel-golem', 'stamp-bat', 'stamp-bat'],
];
export const ELITES = [['gate-warden'], ['storm-herald'], ['gate-warden', 'stamp-bat']];

export const EVENTS = [
  { id: 'shrine', title: 'Shrine of the Ninth Postbox', icon: '📮',
    text: 'A postbox older than the isles hums under the paper moon. A slot glows, waiting for an offering — or a wish.',
    choices: [
      { label: 'Offer 30 gold', sub: 'Gain a random relic', act: 'shrine-gold' },
      { label: 'Post a wish', sub: 'Heal 12 HP', act: 'shrine-heal' },
      { label: 'Walk on', sub: 'Nothing happens', act: 'leave' } ] },
  { id: 'crow-market', title: 'The Crow Market', icon: '🐦‍⬛',
    text: 'Ink crows haggle over shiny things on a rooftop of undelivered parcels. One eyes your deck hungrily.',
    choices: [
      { label: 'Trade a card away', sub: 'Remove a random card, gain 60 gold', act: 'crow-trade' },
      { label: 'Buy a mystery parcel (40 gold)', sub: 'Gain a random rare card', act: 'crow-buy' },
      { label: 'Shoo them off', sub: 'Nothing happens', act: 'leave' } ] },
  { id: 'fountain', title: 'Inkwell Fountain', icon: '⛲',
    text: 'The fountain runs with midnight ink. Couriers say a sip sharpens the mind; a gulp rewrites the route.',
    choices: [
      { label: 'Take a sip', sub: 'Upgrade a random card', act: 'fountain-up' },
      { label: 'Drink deep', sub: 'Lose 6 HP, gain a random relic', act: 'fountain-relic' },
      { label: 'Fill your flask', sub: 'Heal 8 HP', act: 'fountain-heal' } ] },
  { id: 'stranded', title: 'A Stranded Courier', icon: '🧑‍✈️',
    text: 'An old courier sits on a broken bridge, satchel empty, route long finished. She offers to teach you her shortcuts.',
    choices: [
      { label: 'Share your rations', sub: 'Lose 25 gold, +8 Max HP', act: 'courier-help' },
      { label: 'Ask for a shortcut', sub: 'Gain a random uncommon card', act: 'courier-card' },
      { label: 'Wish her well', sub: 'Nothing happens', act: 'leave' } ] },
];
