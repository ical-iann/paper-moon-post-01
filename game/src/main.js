// Paper Moon Post — a roguelike deckbuilder.
// Guide a paper courier across twelve floors of floating isles under a paper moon:
// read enemy intents, spend 3 Energy a turn on a hand of letters, stamps and storm-charms,
// draft a stronger deck after every battle, and deliver the last letter to the
// Postmaster of Gales. Everything is deterministic for a given seed; no network, no libraries.

import { CARDS, STARTER_DECK, RELICS, ENEMIES, ENCOUNTERS, ELITES, EVENTS } from './data.js';
import { cardArt, figure } from './art.js';

const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const relicById = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ---------- seeded RNG (mulberry32) ----------
function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed')) || 7;
let rng = makeRng(seed);
const ri = (n) => Math.floor(rng() * n);
const pick = (arr) => arr[ri(arr.length)];
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

let uid = 1;
const inst = (id, up = false) => ({ id, up, uid: uid++ });
function cardDef(c) {
  const base = cardById[c.id];
  if (!c.up) return base;
  const up = base.up ?? {};
  return { ...base, ...up, fx: { ...base.fx, ...(up.fx ?? {}) }, name: `${base.name}+` };
}

// ---------- sound (WebAudio synth, toggleable) ----------
let audioCtx = null;
function beep(freq, dur = 0.09, type = 'sine', gain = 0.05) {
  if (!S.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sfx = {
  card: () => beep(660, 0.08, 'triangle'),
  hit: () => beep(160, 0.12, 'sawtooth', 0.045),
  block: () => beep(320, 0.1, 'square', 0.03),
  gold: () => { beep(990, 0.09, 'sine'); setTimeout(() => beep(1320, 0.12, 'sine'), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle'), i * 110)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle'), i * 140)),
};

// ---------- run state ----------
const FLOORS = 12;
let S;
function newRun(newSeed) {
  seed = newSeed; rng = makeRng(seed); uid = 1;
  S = {
    screen: 'title', sound: S?.sound ?? true, seed,
    hp: 70, maxHp: 70, gold: 60, floor: 0,
    deck: STARTER_DECK.map((id) => inst(id)),
    relics: [], map: genMap(), current: null, visited: new Set(),
    combat: null, reward: null, shop: null, event: null, restMode: null,
    stats: { battles: 0, cardsPlayed: 0, goldEarned: 0, elites: 0 },
    message: '', returnTo: 'map', over: null,
  };
  return S;
}
const hasRelic = (id) => S.relics.includes(id);

function genMap() {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    if (f === FLOORS - 1) { floors.push([{ floor: f, col: 0, type: 'boss', x: 50, next: [] }]); continue; }
    const count = f === 0 ? 3 : 2 + ri(3); // 2..4
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (f > 0) {
        const r = rng();
        if (f === FLOORS - 2) type = r < 0.55 ? 'rest' : 'shop';
        else if (r < 0.52) type = 'battle';
        else if (r < 0.64) type = 'event';
        else if (r < 0.76) type = 'rest';
        else if (r < 0.87) type = 'shop';
        else type = f >= 3 ? 'elite' : 'battle';
      }
      nodes.push({ floor: f, col: i, type, x: ({ 2: [33, 67], 3: [20, 50, 80], 4: [14, 38, 62, 86] })[count][i] + (rng() * 5 - 2.5), next: [] });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const sorted = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].col);
      if (sorted[1] && rng() < 0.45) node.next.push(sorted[1].col);
    }
    for (const nxt of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(nxt.col))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - nxt.x) - Math.abs(b.x - nxt.x))[0];
        nearest.next.push(nxt.col);
      }
    }
  }
  return floors;
}
const nodeAt = (f, c) => S.map[f][c];
function reachable() {
  if (!S.current) return S.map[0].map((n) => `0:${n.col}`);
  return nodeAt(S.current.floor, S.current.col).next.map((c) => `${S.current.floor + 1}:${c}`);
}

// ---------- combat ----------
function makeEnemy(id, floor) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + ri(def.hp[1] - def.hp[0] + 1) + (def.boss || def.elite ? 0 : floor);
  return {
    id, def, name: def.name, kind: def.kind, hp, maxHp: hp, block: 0,
    status: { vuln: hasRelic('inkproof-cloak') ? 1 : 0, weak: 0, poison: 0, str: 0 },
    moveIdx: ri(def.moves.length), intent: null, flash: 0, floatText: '',
  };
}
function chooseIntent(e) { e.intent = e.def.moves[e.moveIdx % e.def.moves.length]; e.moveIdx += 1; }

function startCombat(kind) {
  const floor = S.current.floor;
  let ids;
  if (kind === 'boss') ids = ['postmaster'];
  else if (kind === 'elite') ids = pick(ELITES);
  else ids = pick(ENCOUNTERS.slice(0, 4 + Math.min(9, floor)));
  const enemies = ids.map((id) => makeEnemy(id, floor));
  enemies.forEach(chooseIntent);
  S.combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3,
    hand: [], drawPile: shuffle(S.deck), discard: [], exhausted: [],
    block: hasRelic('tin-whistle') ? 6 : 0,
    status: { weak: 0, vuln: 0, poison: 0, thorns: hasRelic('thorn-twine') ? 2 : 0 },
    powers: {}, selected: null, discount: 0, doubleNext: false, keepBlock: false,
    firstCardFree: hasRelic('kettle-charm'), busy: false,
    log: [`${enemies.map((e) => e.name).join(' & ')} block${enemies.length > 1 ? '' : 's'} the route!`],
  };
  if (hasRelic('moonstone')) S.combat.energy += 1;
  drawCards(5 + (hasRelic('brass-compass') ? 1 : 0));
  S.screen = 'combat';
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(c.discard); c.discard = [];
      log('Discard shuffled back into the draw pile.');
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
}
function log(msg) { S.combat.log.push(msg); if (S.combat.log.length > 5) S.combat.log.shift(); }
const aliveEnemies = () => S.combat.enemies.filter((e) => e.hp > 0);

function damageEnemy(e, raw, source = 'card') {
  if (e.hp <= 0) return;
  let dmg = raw;
  if (e.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp = Math.max(0, e.hp - dmg);
  e.flash = Date.now(); e.floatText = dmg > 0 ? `-${dmg}` : 'Blocked';
  if (source === 'card') sfx.hit();
  log(`${e.name} takes ${dmg} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (e.hp <= 0) log(`${e.name} is scattered to the winds!`);
}
function damagePlayer(raw, attacker) {
  const c = S.combat;
  let dmg = raw;
  if (c.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  S.hp = Math.max(0, S.hp - dmg);
  log(`You take ${dmg} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (attacker && c.status.thorns > 0 && attacker.hp > 0) {
    attacker.hp = Math.max(0, attacker.hp - c.status.thorns);
    log(`Bramble pricks ${attacker.name} for ${c.status.thorns}.`);
  }
  sfx.hit();
}

function cardCost(c) {
  const comp = S.combat;
  if (comp?.firstCardFree) return 0;
  return Math.max(0, cardDef(c).cost - (comp?.discount ?? 0));
}
function needsTarget(def) {
  const fx = def.fx;
  return Boolean((fx.dmg && !fx.all && !fx.random) || fx.poison || (fx.weak && !fx.dmg) || (fx.vuln && !fx.dmg));
}

function playCard(handIdx, targetIdx = null) {
  const c = S.combat;
  if (!c || c.busy) return;
  const card = c.hand[handIdx];
  if (!card) return;
  const def = cardDef(card);
  const cost = cardCost(card);
  if (cost > c.energy) { log('Not enough Energy.'); render(); return; }
  const alive = aliveEnemies();
  if (needsTarget(def) && targetIdx === null && alive.length > 1) {
    c.selected = c.selected === handIdx ? null : handIdx;
    render(); return;
  }
  const target = targetIdx !== null ? c.enemies[targetIdx] : alive[0];
  c.energy -= cost;
  c.firstCardFree = false;
  c.discount = 0;
  c.hand.splice(handIdx, 1);
  c.selected = null;
  S.stats.cardsPlayed += 1;
  sfx.card();
  log(`You play ${def.name}.`);
  const times = def.type === 'attack' && c.doubleNext ? 2 : 1;
  if (def.type === 'attack') c.doubleNext = false;
  for (let t = 0; t < times; t++) applyFx(def, target);
  if (def.type === 'skill' && c.powers.starmap) {
    const foes = aliveEnemies();
    if (foes.length) damageEnemy(pick(foes), c.powers.starmap);
  }
  if (def.fx.exhaust || def.type === 'power') c.exhausted.push(card);
  else c.discard.push(card);
  afterAction();
}

function applyFx(def, target) {
  const c = S.combat; const fx = def.fx;
  if (fx.dmg) {
    const bonus = def.type === 'attack' ? (c.powers.tailwind ?? 0) : 0;
    const hits = fx.hits ?? 1;
    for (let h = 0; h < hits; h++) {
      if (fx.all) aliveEnemies().forEach((e) => damageEnemy(e, fx.dmg + bonus));
      else if (fx.random) { const foes = aliveEnemies(); if (foes.length) damageEnemy(pick(foes), fx.dmg + bonus); }
      else if (target && target.hp > 0) damageEnemy(target, fx.dmg + bonus);
      else { const foes = aliveEnemies(); if (foes.length) damageEnemy(foes[0], fx.dmg + bonus); }
    }
  }
  const tgt = target && target.hp > 0 ? target : aliveEnemies()[0];
  if (tgt) {
    if (fx.vuln) { tgt.status.vuln += fx.vuln; log(`${tgt.name} is Soggy ${fx.vuln}.`); }
    if (fx.weak) { tgt.status.weak += fx.weak; log(`${tgt.name} is Tangled ${fx.weak}.`); }
    if (fx.poison) { tgt.status.poison += fx.poison; log(`${tgt.name} gains ${fx.poison} Inkrot.`); }
  }
  if (fx.block) { c.block += fx.block; sfx.block(); log(`You gain ${fx.block} Block.`); }
  if (fx.thorns) { c.status.thorns += fx.thorns; log(`Bramble rises to ${c.status.thorns}.`); }
  if (fx.draw) drawCards(fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { S.hp = Math.min(S.maxHp, S.hp + fx.heal); log(`You heal ${fx.heal} HP.`); }
  if (fx.discount) c.discount += fx.discount;
  if (fx.doubleNext) c.doubleNext = true;
  if (fx.keepBlock) c.keepBlock = true;
  if (fx.power) {
    c.powers[fx.power] = (c.powers[fx.power] ?? 0) + (fx.powerAmt ?? 1);
    log(`${def.name} takes effect for the rest of the combat.`);
  }
}

function afterAction() {
  if (aliveEnemies().length === 0) { winCombat(); return; }
  if (S.hp <= 0) { endRun(false); return; }
  render();
}

function endTurn() {
  const c = S.combat;
  if (!c || c.busy) return;
  c.busy = true; c.selected = null;
  c.discard.push(...c.hand); c.hand = [];
  render();
  let delay = 350;
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    setTimeout(() => { enemyAct(e); render(); }, delay);
    delay += 620;
  }
  setTimeout(() => {
    if (S.hp <= 0) { endRun(false); return; }
    if (aliveEnemies().length === 0) { winCombat(); return; }
    startPlayerTurn();
  }, delay + 150);
}

function enemyAct(e) {
  const c = S.combat; const m = e.intent;
  e.block = 0;
  if (e.status.poison > 0) {
    e.hp = Math.max(0, e.hp - e.status.poison);
    e.flash = Date.now(); e.floatText = `-${e.status.poison}`;
    log(`Inkrot eats ${e.name} for ${e.status.poison}.`);
    if (e.hp <= 0) { log(`${e.name} dissolves into ink!`); return; }
  }
  const phase2 = e.def.boss && e.hp <= e.maxHp / 2;
  if (m.kind === 'atk' || m.kind === 'atkdebuff') {
    const hits = m.hits ?? 1;
    for (let h = 0; h < hits; h++) {
      let dmg = m.dmg + e.status.str + (phase2 ? 2 : 0);
      if (e.status.weak > 0) dmg = Math.floor(dmg * 0.75);
      log(`${e.name} uses ${m.label} for ${dmg}.`);
      damagePlayer(dmg, e);
      if (S.hp <= 0) return;
    }
    if (m.weak) { c.status.weak += m.weak; log(`You are Tangled ${m.weak}.`); }
    if (m.vuln) { c.status.vuln += m.vuln; log(`You are Soggy ${m.vuln}.`); }
  } else if (m.kind === 'def') {
    e.block += m.block; log(`${e.name} uses ${m.label}: +${m.block} Block.`);
  } else if (m.kind === 'buff') {
    e.status.str += m.str; log(`${e.name} uses ${m.label}: +${m.str} Strength.`);
  } else if (m.kind === 'debuff') {
    if (m.weak) c.status.weak += m.weak;
    if (m.vuln) c.status.vuln += m.vuln;
    log(`${e.name} uses ${m.label}.`);
  }
  for (const k of ['vuln', 'weak']) if (e.status[k] > 0) e.status[k] -= 1;
  chooseIntent(e);
}

function startPlayerTurn() {
  const c = S.combat;
  c.turn += 1;
  if (c.status.poison > 0) S.hp = Math.max(0, S.hp - c.status.poison);
  if (!c.keepBlock) c.block = 0;
  c.keepBlock = false;
  c.energy = c.maxEnergy;
  if (c.powers.brasskey) c.block += 2 * c.powers.brasskey;
  if (c.powers.papermoon) { c.energy += 1; drawCards(1); }
  for (const k of ['vuln', 'weak']) if (c.status[k] > 0) c.status[k] -= 1;
  drawCards(5);
  c.busy = false;
  log(`— Turn ${c.turn}: your move, courier. —`);
  if (S.hp <= 0) { endRun(false); return; }
  render();
}

function draftChoices(n) {
  const pool = CARDS.filter((c) => !STARTER_DECK.includes(c.id) || c.rarity === 'common');
  const out = [];
  while (out.length < n) {
    const r = rng();
    const rarity = r < 0.58 ? 'common' : r < 0.88 ? 'uncommon' : 'rare';
    const options = pool.filter((c) => c.rarity === rarity && !out.includes(c.id));
    if (options.length) out.push(pick(options).id);
  }
  return out;
}
function relicChoices(n) {
  const pool = RELICS.filter((r) => !S.relics.includes(r.id)).map((r) => r.id);
  return shuffle(pool).slice(0, n);
}
function gainRelic(id) {
  S.relics.push(id);
  if (id === 'heavy-boots') { S.maxHp += 10; S.hp = Math.min(S.maxHp, S.hp + 10); }
}

function winCombat() {
  const c = S.combat;
  S.stats.battles += 1;
  if (c.kind === 'elite') S.stats.elites += 1;
  if (hasRelic('padded-satchel')) S.hp = Math.min(S.maxHp, S.hp + 4);
  sfx.win();
  if (c.kind === 'boss') { endRun(true); return; }
  let gold = c.kind === 'elite' ? 55 + ri(26) : 18 + ri(18) + S.current.floor * 2;
  if (hasRelic('spare-stamps')) gold = Math.round(gold * 1.25);
  S.gold += gold; S.stats.goldEarned += gold; sfx.gold();
  S.reward = {
    gold, kind: c.kind,
    cards: draftChoices(hasRelic('lucky-postmark') ? 4 : 3),
    relics: c.kind === 'elite' ? relicChoices(2) : [],
    pickedCard: false, pickedRelic: c.kind !== 'elite',
  };
  S.combat = null;
  S.screen = 'reward';
  render();
}

function endRun(won) {
  S.over = { won, floor: S.current ? S.current.floor + 1 : 0 };
  S.combat = null;
  S.screen = 'end';
  if (won) sfx.win(); else sfx.lose();
  render();
}

// ---------- map / rooms ----------
function enterNode(f, col) {
  const node = nodeAt(f, col);
  S.current = { floor: f, col };
  S.floor = f;
  S.visited.add(`${f}:${col}`);
  S.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') { S.restMode = null; S.screen = 'rest'; }
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') { S.event = pick(EVENTS); S.screen = 'event'; }
  render();
}
function openShop() {
  S.shop = {
    cards: draftChoices(3).map((id) => ({ id, price: { common: 45, uncommon: 75, rare: 130 }[cardById[id].rarity] + ri(11), sold: false })),
    relics: relicChoices(2).map((id) => ({ id, price: 140 + ri(41), sold: false })),
    removePrice: 75, removed: false,
  };
  S.screen = 'shop';
}
function toMap(msg = '') { S.message = msg; S.screen = 'map'; render(); }

function eventChoice(act) {
  const done = (msg) => toMap(msg);
  if (act === 'leave') return done('You walk on under the paper moon.');
  if (act === 'shrine-gold') {
    if (S.gold < 30) return done('The postbox stays dark — you cannot afford the offering.');
    S.gold -= 30; const r = relicChoices(1)[0];
    if (r) { gainRelic(r); return done(`The slot glows: you receive the ${relicById[r].name}.`); }
    return done('The postbox hums, but gives nothing new.');
  }
  if (act === 'shrine-heal') { S.hp = Math.min(S.maxHp, S.hp + 12); return done('Your wish is stamped and returned as warmth. +12 HP.'); }
  if (act === 'crow-trade') {
    const idx = ri(S.deck.length); const [gone] = S.deck.splice(idx, 1);
    S.gold += 60; S.stats.goldEarned += 60;
    return done(`The crows take your ${cardDef(gone).name} and pay 60 gold.`);
  }
  if (act === 'crow-buy') {
    if (S.gold < 40) return done('The crows laugh at your empty purse.');
    S.gold -= 40;
    const rare = pick(CARDS.filter((c) => c.rarity === 'rare'));
    S.deck.push(inst(rare.id));
    return done(`Inside the parcel: ${rare.name}, added to your deck.`);
  }
  if (act === 'fountain-up') {
    const plain = S.deck.filter((c) => !c.up);
    if (plain.length) { const c = pick(plain); c.up = true; return done(`The ink sharpens ${cardDef(c).name}.`); }
    return done('Every card already gleams.');
  }
  if (act === 'fountain-relic') {
    S.hp = Math.max(1, S.hp - 6); const r = relicChoices(1)[0];
    if (r) { gainRelic(r); return done(`You drink deep (-6 HP) and surface holding the ${relicById[r].name}.`); }
    return done('You drink deep (-6 HP). The route looks different now.');
  }
  if (act === 'fountain-heal') { S.hp = Math.min(S.maxHp, S.hp + 8); return done('Midnight ink, surprisingly minty. +8 HP.'); }
  if (act === 'courier-help') {
    if (S.gold < 25) return done('You have little to share, but she smiles anyway.');
    S.gold -= 25; S.maxHp += 8; S.hp += 8;
    return done('She teaches you to breathe with the wind. +8 Max HP.');
  }
  if (act === 'courier-card') {
    const c = pick(CARDS.filter((x) => x.rarity === 'uncommon'));
    S.deck.push(inst(c.id));
    return done(`Her shortcut comes with a technique: ${c.name} joins your deck.`);
  }
  return done('');
}

// ---------- rendering ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const NODE_META = {
  battle: ['✉️', 'Battle'], elite: ['⚔️', 'Elite'], rest: ['🛏️', 'Rest'],
  shop: ['🏪', 'Shop'], event: ['❓', 'Event'], boss: ['👑', 'Boss'],
};

function hud() {
  if (S.screen === 'title') return '';
  const pct = Math.max(0, Math.round((S.hp / S.maxHp) * 100));
  return `<header class="hud">
    <span class="brand">🌙 Paper Moon Post</span>
    <span class="stat">❤️ <b>${S.hp}/${S.maxHp}</b><span class="hpbar"><i style="width:${pct}%"></i></span></span>
    <span class="stat">🪙 <b>${S.gold}</b> gold</span>
    <span class="stat">🗺️ Floor <b>${(S.current ? S.current.floor : 0) + 1}/${FLOORS}</b></span>
    <span class="stat">🎴 Deck <b>${S.deck.length}</b></span>
    <span class="relicrow">${S.relics.map((id) => `<span class="relic" title="${esc(relicById[id].name)} — ${esc(relicById[id].desc)}">${relicById[id].icon}</span>`).join('')}</span>
    <span class="spacer"></span>
    <button data-act="deck">View deck</button>
    <button data-act="sound">${S.sound ? '🔊 Sound on' : '🔇 Sound off'}</button>
  </header>`;
}

function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const cost = opts.cost ?? def.cost;
  return `<button class="card ${def.rarity} ${card.up ? 'upgraded' : ''} ${opts.cls ?? ''}"
      ${opts.act ? `data-act="${opts.act}" data-i="${opts.i}"` : ''} ${opts.disabled ? 'disabled' : ''}
      title="${esc(def.name)}">
    <span class="cost">${cost}</span>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
    <span class="cname">${esc(def.name)}</span>
    <span class="ctype">${def.type}</span>
    <span class="art">${cardArt(def.art)}</span>
    <span class="ctext">${def.desc}</span>
    <span class="rarity">${def.rarity}${def.fx.exhaust ? ' · exhaust' : ''}</span>
  </button>`;
}

function statusChips(st, block) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip block">🛡️ ${block} Block</span>`);
  if (st.vuln > 0) chips.push(`<span class="chip vuln">💧 Soggy ${st.vuln}</span>`);
  if (st.weak > 0) chips.push(`<span class="chip weak">🧶 Tangled ${st.weak}</span>`);
  if (st.poison > 0) chips.push(`<span class="chip poison">🖋️ Inkrot ${st.poison}</span>`);
  if (st.str > 0) chips.push(`<span class="chip str">💪 Strength ${st.str}</span>`);
  if (st.thorns > 0) chips.push(`<span class="chip thorns">🌿 Bramble ${st.thorns}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function intentHtml(e) {
  const m = e.intent;
  const phase2 = e.def.boss && e.hp <= e.maxHp / 2;
  if (m.kind === 'atk' || m.kind === 'atkdebuff') {
    let dmg = m.dmg + e.status.str + (phase2 ? 2 : 0);
    if (e.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = m.hits ?? 1;
    const extra = m.weak || m.vuln ? ' + debuff' : '';
    return `<div class="intent atk"><span class="ic">⚔️</span> ${esc(m.label)}: ${dmg}${hits > 1 ? ` ×${hits}` : ''}${extra}</div>`;
  }
  if (m.kind === 'def') return `<div class="intent"><span class="ic">🛡️</span> ${esc(m.label)}: +${m.block} Block</div>`;
  if (m.kind === 'buff') return `<div class="intent"><span class="ic">💪</span> ${esc(m.label)}: +${m.str} Strength</div>`;
  return `<div class="intent"><span class="ic">🧶</span> ${esc(m.label)}: debuff</div>`;
}

function screenTitle() {
  return `<main><div class="title">
    <div class="route">✉️ &nbsp;FLOATING ISLES · TWELVE FLOORS · ONE LAST LETTER&nbsp; ✉️</div>
    <h1>Paper <span class="moonword">Moon</span> Post</h1>
    <p class="sub">You are the last courier of the Paper Moon Post. Cross the floating isles,
      build a deck of letters, stamps and storm-charms, read every enemy's intent —
      and deliver the final letter to the Postmaster of Gales.</p>
    <button class="bigbtn" data-act="start">📮 Start the route</button>
    <div class="seedline">Run seed <input id="seedInput" value="${S.seed}" inputmode="numeric">
      <button class="btn" data-act="reseed">Use seed</button> — same seed, same route.</div>
    <div class="howto">
      <div><h3>🗺️ Choose your route</h3>Climb a branching map of battles, elites, rests, shops and strange events. The boss waits on floor 12.</div>
      <div><h3>⚔️ Read the intent</h3>Every enemy telegraphs its next move. Spend 3 Energy per turn: click a card, then click a target. Keys 1–9 play cards, E ends the turn.</div>
      <div><h3>🎴 Build the deck</h3>Draft a card after each battle, upgrade at rests, buy relics, thin the deck at shops. Soggy, Tangled and Inkrot do the rest.</div>
    </div>
  </div></main>`;
}

function screenMap() {
  const open = new Set(reachable());
  const y = (f) => 94 - f * (88 / (FLOORS - 1));
  let edges = '';
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of S.map[f]) {
      for (const c of node.next) {
        const nxt = S.map[f + 1][c];
        const hot = S.current && S.current.floor === f && S.current.col === node.col;
        edges += `<line x1="${node.x}%" y1="${y(f)}%" x2="${nxt.x}%" y2="${y(f + 1)}%"
          stroke="${hot ? '#e8bc55' : 'rgba(243,229,195,.45)'}" stroke-width="${hot ? 3.5 : 2}" stroke-dasharray="6 5"/>`;
      }
    }
  }
  let nodes = '';
  for (let f = 0; f < FLOORS; f++) {
    for (const node of S.map[f]) {
      const key = `${f}:${node.col}`;
      const [icon, label] = NODE_META[node.type];
      const cls = ['node', node.type,
        S.visited.has(key) ? 'done' : '',
        S.current && S.current.floor === f && S.current.col === node.col ? 'current' : '',
        open.has(key) ? 'open' : 'locked'].join(' ');
      nodes += `<button class="${cls}" style="left:${node.x}%;top:${y(f)}%"
        ${open.has(key) ? `data-act="node" data-f="${f}" data-c="${node.col}"` : 'disabled'}
        title="Floor ${f + 1}: ${label}">${icon}<small>${label}</small></button>`;
    }
  }
  return `<main><div class="mapwrap">
    <h2>🗺️ The Route of Floating Isles</h2>
    <p class="hint">${S.message ? esc(S.message) : 'Choose a glowing stop. Every road climbs toward the Postmaster of Gales on floor 12.'}</p>
    <div class="mapboard"><svg class="edges">${edges}</svg>${nodes}</div>
    <div class="legend">${Object.values(NODE_META).map(([i, l]) => `<span>${i} ${l}</span>`).join('')}
      <span>· Seed ${S.seed}</span></div>
  </div></main>`;
}

function screenCombat() {
  const c = S.combat;
  const targetMode = c.selected !== null;
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="fighter enemy" style="opacity:.25">${figure(e.kind, e.def.boss ? 216 : 172)}
      <div class="nameplate"><div class="nm">${esc(e.name)} — scattered</div></div></div>`;
    const pct = Math.round((e.hp / e.maxHp) * 100);
    const recent = Date.now() - e.flash < 1100;
    return `<div class="fighter enemy ${targetMode ? 'targetable' : ''} ${recent ? 'hit' : ''}"
        ${targetMode ? `data-act="target" data-i="${i}"` : ''} title="${esc(e.name)}">
      ${intentHtml(e)}
      ${figure(e.kind, e.def.boss ? 222 : 178)}
      ${recent && e.floatText ? `<div class="dmgfloat">${esc(e.floatText)}</div>` : ''}
      <div class="nameplate"><div class="nm">${esc(e.name)}${e.def.boss && e.hp <= e.maxHp / 2 ? ' — the storm rises!' : ''}</div>
        <div class="bar"><i style="width:${pct}%"></i><span>${e.hp} / ${e.maxHp} HP</span></div></div>
      ${statusChips(e.status, e.block)}
    </div>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const cost = cardCost(card);
    const playable = cost <= c.energy && !c.busy;
    return cardHtml(card, {
      act: 'play', i, cost, key: i + 1,
      cls: `${playable ? 'playable' : 'unplayable'} ${c.selected === i ? 'selected' : ''}`,
      disabled: !playable,
    });
  }).join('');
  const powers = Object.keys(c.powers).length
    ? `<span class="chip str">✨ Powers: ${Object.entries(c.powers).map(([k, v]) => `${k}${v > 1 ? ` ×${v}` : ''}`).join(', ')}</span>` : '';
  return `<main>
    <div class="turnbanner">Turn ${c.turn} · Floor ${S.current.floor + 1} · ${c.kind === 'boss' ? '👑 The final delivery' : c.kind === 'elite' ? '⚔️ Elite encounter' : '✉️ Battle'}
      ${targetMode ? ' · <span class="targethint">Choose a target!</span>' : ''}</div>
    <div class="log"><b>Route log</b><br>${c.log.map(esc).join('<br>')}</div>
    <div class="arena">
      <div class="isle" style="left:3%"></div><div class="isle" style="right:2%;width:520px"></div>
      <div class="fighter">
        ${figure('courier', 178)}
        <div class="nameplate"><div class="nm">You, the Courier</div>
          <div class="bar"><i style="width:${Math.round((S.hp / S.maxHp) * 100)}%"></i><span>${S.hp} / ${S.maxHp} HP</span></div></div>
        ${statusChips(c.status, c.block)}${powers}
      </div>
      <div class="vs">— versus —</div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combatbar">
      <div class="pile draw"><div class="stack">${c.drawPile.length}</div>Draw pile</div>
      <div class="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div><small>Energy</small></div>
      <div class="hand">${hand || '<p style="font-style:italic;color:#cfe3d4;padding-bottom:80px">Hand empty — end the turn.</p>'}</div>
      <div class="pile discard"><div class="stack">${c.discard.length}</div>Discard</div>
      <button class="endturn" data-act="endturn" ${c.busy ? 'disabled' : ''}>End turn ⏭️<br><small>(E)</small></button>
    </div>
  </main>`;
}

function screenReward() {
  const r = S.reward;
  const cardPart = r.pickedCard
    ? '<p class="goldline">Card added to your deck. 🎴</p>'
    : `<p class="hint" style="color:#d9e8dd;font-style:italic">Draft one card for your deck — or skip and keep it lean.</p>
       <div class="choices">${r.cards.map((id, i) => cardHtml(inst(id), { act: 'reward-card', i })).join('')}</div>
       <div class="btnrow"><button class="btn" data-act="reward-skip">Skip card</button></div>`;
  const relicPart = r.relics.length && !r.pickedRelic
    ? `<p class="goldline">Elite spoils: choose a relic</p>
       <div class="choices">${r.relics.map((id, i) => `<button class="reliccard" data-act="reward-relic" data-i="${i}">
         <span class="ric">${relicById[id].icon}</span><h3>${esc(relicById[id].name)}</h3><p>${esc(relicById[id].desc)}</p></button>`).join('')}</div>`
    : '';
  const canLeave = r.pickedCard && r.pickedRelic;
  return `<main><div class="panel">
    <h2>🏆 Route cleared!</h2>
    <p class="goldline">+${r.gold} gold 🪙 &nbsp;·&nbsp; Deck now ${S.deck.length} cards</p>
    ${relicPart}${cardPart}
    ${canLeave ? '<button class="bigbtn" data-act="to-map">Back to the map 🗺️</button>' : ''}
  </div></main>`;
}

function screenRest() {
  if (S.restMode === 'upgrade') {
    const plain = S.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up);
    return `<main><div class="panel"><h2>🔨 Mend a card</h2>
      <p class="hint" style="color:#d9e8dd;font-style:italic">Choose a card to upgrade permanently.</p>
      <div class="deckgrid">${plain.map(({ c, i }) => cardHtml(c, { act: 'rest-upgrade', i })).join('') || '<p>Every card is already upgraded.</p>'}</div>
      <button class="btn" data-act="rest-back">Back</button></div></main>`;
  }
  const heal = Math.round(S.maxHp * 0.3);
  return `<main><div class="panel">
    <div class="sheet"><h2>🛏️ A Rooftop Rest Stop</h2>
      <p>Laundry lines, warm tea, and a view of the paper moon. The route can wait one quiet hour.</p></div>
    <div class="btnrow">
      <button class="btn primary" data-act="rest-heal">🍵 Rest — heal ${heal} HP</button>
      <button class="btn" data-act="rest-mend">🔨 Mend — upgrade a card</button>
    </div></div></main>`;
}

function screenShop() {
  const sh = S.shop;
  const cardItems = sh.cards.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
    ${cardHtml(inst(item.id), { act: 'shop-card', i, disabled: item.sold || S.gold < item.price })}
    <span class="price">${item.sold ? 'Sold' : `🪙 ${item.price}`}</span></div>`).join('');
  const relicItems = sh.relics.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
    <button class="reliccard" data-act="shop-relic" data-i="${i}" ${item.sold || S.gold < item.price ? 'disabled' : ''}>
      <span class="ric">${relicById[item.id].icon}</span><h3>${esc(relicById[item.id].name)}</h3>
      <p>${esc(relicById[item.id].desc)}</p></button>
    <span class="price">${item.sold ? 'Sold' : `🪙 ${item.price}`}</span></div>`).join('');
  let removePart;
  if (S.restMode === 'remove') {
    removePart = `<p class="goldline">Choose a card to remove from your deck:</p>
      <div class="deckgrid">${S.deck.map((c, i) => cardHtml(c, { act: 'shop-remove-card', i })).join('')}</div>`;
  } else {
    removePart = `<button class="btn" data-act="shop-remove" ${sh.removed || S.gold < sh.removePrice ? 'disabled' : ''}>
      🗑️ Remove a card — 🪙 ${sh.removePrice}${sh.removed ? ' (done)' : ''}</button>`;
  }
  return `<main><div class="panel">
    <h2>🏪 The Night Post Office</h2>
    <p class="goldline">You carry 🪙 ${S.gold} gold · Deck ${S.deck.length} cards</p>
    <div class="shopgrid">${cardItems}${relicItems}</div>
    ${removePart}
    <button class="bigbtn" data-act="to-map">Leave shop 🗺️</button>
  </div></main>`;
}

function screenEvent() {
  const ev = S.event;
  return `<main><div class="panel">
    <div class="sheet"><div style="font-size:56px">${ev.icon}</div><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p></div>
    <div class="btnrow">${ev.choices.map((ch, i) => `<button class="btn" data-act="event" data-i="${i}">
      ${esc(ch.label)}<br><small>${esc(ch.sub)}</small></button>`).join('')}</div>
  </div></main>`;
}

function screenDeck() {
  const sorted = [...S.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  return `<main><div class="panel">
    <h2>🎴 Your deck (${S.deck.length} cards)</h2>
    <div class="deckgrid">${sorted.map((c) => cardHtml(c)).join('')}</div>
    <button class="bigbtn" data-act="deck-close">Close</button>
  </div></main>`;
}

function screenEnd() {
  const won = S.over.won;
  return `<main><div class="panel">
    <div style="font-size:76px">${won ? '🌕' : '🌧️'}</div>
    <h2 style="font-size:46px">${won ? 'The last letter is delivered!' : 'The route ends here…'}</h2>
    <div class="sheet"><p>${won
      ? 'The Postmaster of Gales stamps the final letter, bows, and lets the storm settle. Under the paper moon, every isle lights its postbox lamp for you.'
      : 'Your satchel spills across the rooftops. Somewhere below, a crow is already reading your mail. The paper moon, patient as ever, waits for the next courier.'}</p></div>
    <div class="endstats">
      <span><b>${S.over.floor}/${FLOORS}</b>floor reached</span>
      <span><b>${S.stats.battles}</b>battles won</span>
      <span><b>${S.stats.elites}</b>elites beaten</span>
      <span><b>${S.stats.cardsPlayed}</b>cards played</span>
      <span><b>${S.deck.length}</b>cards in deck</span>
      <span><b>${S.relics.length}</b>relics</span>
      <span><b>${S.gold}</b>gold left</span>
    </div>
    <button class="bigbtn" data-act="again">📮 Run the route again</button>
    <p class="seedline">Seed ${S.seed} — share it to replay this exact route.</p>
  </div></main>`;
}

function render() {
  const screens = {
    title: screenTitle, map: screenMap, combat: screenCombat, reward: screenReward,
    rest: screenRest, shop: screenShop, event: screenEvent, deck: screenDeck, end: screenEnd,
  };
  document.getElementById('app').innerHTML =
    `<div class="stars"></div><div class="bigmoon"></div>${hud()}${screens[S.screen]()}`;
}

// ---------- input ----------
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act; const i = Number(el.dataset.i);
  if (act === 'start') { S.screen = 'map'; sfx.card(); render(); }
  else if (act === 'reseed') {
    const v = Number(document.getElementById('seedInput').value);
    newRun(Number.isFinite(v) && v !== 0 ? Math.floor(Math.abs(v)) : 7); render();
  }
  else if (act === 'again') { newRun(seed + 1); S.screen = 'map'; render(); }
  else if (act === 'sound') { S.sound = !S.sound; render(); }
  else if (act === 'deck') { S.returnTo = S.screen; S.screen = 'deck'; render(); }
  else if (act === 'deck-close') { S.screen = S.returnTo; render(); }
  else if (act === 'node') enterNode(Number(el.dataset.f), Number(el.dataset.c));
  else if (act === 'play') playCard(i);
  else if (act === 'target') { if (S.combat.selected !== null) playCard(S.combat.selected, i); }
  else if (act === 'endturn') endTurn();
  else if (act === 'to-map') { S.restMode = null; toMap(); }
  else if (act === 'reward-card') {
    S.deck.push(inst(S.reward.cards[i])); S.reward.pickedCard = true; sfx.gold(); render();
  }
  else if (act === 'reward-skip') { S.reward.pickedCard = true; render(); }
  else if (act === 'reward-relic') { gainRelic(S.reward.relics[i]); S.reward.pickedRelic = true; sfx.gold(); render(); }
  else if (act === 'rest-heal') {
    S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * 0.3));
    toMap('Rested and warm. The route calls again.');
  }
  else if (act === 'rest-mend') { S.restMode = 'upgrade'; render(); }
  else if (act === 'rest-back') { S.restMode = null; render(); }
  else if (act === 'rest-upgrade') {
    S.deck[i].up = true; S.restMode = null;
    toMap(`${cardDef(S.deck[i]).name} mended and gleaming.`);
  }
  else if (act === 'shop-card') {
    const item = S.shop.cards[i];
    if (!item.sold && S.gold >= item.price) { S.gold -= item.price; item.sold = true; S.deck.push(inst(item.id)); sfx.gold(); render(); }
  }
  else if (act === 'shop-relic') {
    const item = S.shop.relics[i];
    if (!item.sold && S.gold >= item.price) { S.gold -= item.price; item.sold = true; gainRelic(item.id); sfx.gold(); render(); }
  }
  else if (act === 'shop-remove') { S.restMode = 'remove'; render(); }
  else if (act === 'shop-remove-card') {
    const [gone] = S.deck.splice(i, 1);
    S.gold -= S.shop.removePrice; S.shop.removed = true; S.restMode = null;
    S.message = `${cardDef(gone).name} removed from your deck.`;
    render();
  }
  else if (act === 'event') eventChoice(S.event.choices[i].act);
});

document.addEventListener('keydown', (ev) => {
  if (S.screen !== 'combat' || !S.combat) return;
  if (ev.key >= '1' && ev.key <= '9') playCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
  else if (ev.key === 'Escape' && S.combat.selected !== null) { S.combat.selected = null; render(); }
});

// ---------- deterministic screenshot states (?shot=...&seed=7) ----------
function setupShot(name) {
  newRun(seed);
  S.sound = false;
  if (name === 'map') {
    S.hp = 52; S.gold = 143;
    S.deck.push(inst('stampede'), inst('ink-splash', true), inst('night-sort'), inst('crane-flock'));
    S.relics = ['tin-whistle', 'brass-compass'];
    // Walk a plausible route to floor 5 so part of the map reads as explored.
    let col = S.map[0][1] ? 1 : 0;
    for (let f = 0; f <= 4; f++) {
      S.visited.add(`${f}:${col}`);
      S.current = { floor: f, col }; S.floor = f;
      if (f < 4) col = nodeAt(f, col).next[0];
    }
    S.message = 'Four floors delivered. Choose a glowing stop — elites guard relics, rests mend cards.';
    S.screen = 'map';
  } else if (name === 'reward') {
    S.hp = 47; S.gold = 128; S.current = { floor: 3, col: 0 }; S.floor = 3;
    S.deck.push(inst('stampede'), inst('wax-seal'));
    S.relics = ['padded-satchel'];
    S.reward = { gold: 37, kind: 'battle', cards: ['crane-flock', 'paper-moon', 'ink-splash'], relics: [], pickedCard: false, pickedRelic: true };
    S.screen = 'reward';
  } else if (name === 'combat' || name === 'boss') {
    const boss = name === 'boss';
    S.hp = boss ? 58 : 54; S.maxHp = 78; S.gold = boss ? 96 : 121;
    S.current = { floor: boss ? 11 : 4, col: 0 }; S.floor = S.current.floor;
    S.deck.push(inst('stampede'), inst('ink-splash', true), inst('night-sort'), inst('crane-flock'), inst('return-to-sender'));
    S.relics = boss ? ['tin-whistle', 'moonstone', 'inkproof-cloak'] : ['tin-whistle', 'brass-compass'];
    startCombat(boss ? 'boss' : 'battle');
    const c = S.combat;
    if (!boss) {
      c.enemies = [makeEnemy('rain-wraith', 4), makeEnemy('ink-crow', 4)];
      c.enemies[0].hp = 27; c.enemies[0].intent = ENEMIES['rain-wraith'].moves[0]; // Drench 6 + Soggy
      c.enemies[1].hp = 21; c.enemies[1].block = 5; c.enemies[1].status.vuln = 2;
      c.enemies[1].intent = ENEMIES['ink-crow'].moves[2]; // Dive 9
      c.hand = [inst('paper-cut', true), inst('stampede'), inst('folded-shield'), inst('ink-splash'), inst('night-sort')];
      c.block = 8; c.turn = 3; c.energy = 3;
      c.log = ['Rain Wraith uses Drench for 6.', 'You gain 8 Block.', 'Ink Crow is Soggy 2.', '— Turn 3: your move, courier. —'];
    } else {
      c.enemies[0].hp = 104;
      c.enemies[0].intent = ENEMIES.postmaster.moves[2]; // Cyclone of Parcels 6x3
      c.enemies[0].status.str = 2;
      c.hand = [inst('last-letter'), inst('crane-flock'), inst('unbreakable-seal'), inst('moonlit-route'), inst('paper-cut', true)];
      c.block = 11; c.turn = 6; c.energy = 3;
      c.powers = { tailwind: 1 };
      c.log = ['Postmaster of Gales uses Raise the Postage: +2 Strength.', 'You play Tailwind.', '— Turn 6: deliver the last letter. —'];
    }
    // Keep pile counts honest-looking and stable for the shot.
    c.drawPile = S.deck.slice(0, boss ? 6 : 7);
    c.discard = S.deck.slice(0, boss ? 5 : 3);
    S.screen = 'combat';
  }
}

newRun(seed);
if (shot && ['combat', 'map', 'reward', 'boss'].includes(shot)) setupShot(shot);
render();
