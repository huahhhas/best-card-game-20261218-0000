// Emberfall Duel — rendering: element sigils as inline SVG, readable cards, the duel table,
// title and end screens. Pure functions of state; main.js owns input and turn flow.

import { ELEMENTS, cardById } from './cards.js';
import { resonanceBonus } from './rules.js';

// One shape per element, told apart by silhouette and colour, never by text alone.
export function elementIcon(el, size = 46) {
  const paths = {
    ember: '<path d="M24 3 C30 14 40 20 40 31 a16 16 0 1 1 -32 0 C8 20 18 14 24 3 Z" fill="#fff3da"/><path d="M24 18 C27 24 32 27 32 33 a8 8 0 1 1 -16 0 C16 27 21 24 24 18 Z" fill="#ffb35c"/>',
    tide: '<path d="M24 3 C24 3 9 22 9 31 a15 15 0 0 0 30 0 C39 22 24 3 24 3 Z" fill="#eaf7ff"/><path d="M17 33 a7 7 0 0 0 7 7" stroke="#7dd8f0" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    stone: '<path d="M24 4 L42 16 L36 42 L12 42 L6 16 Z" fill="#f3e2c2"/><path d="M24 4 L30 24 L36 42 M24 4 L17 24 L12 42 M6 16 L42 16" stroke="#8a6a34" stroke-width="2.6" fill="none"/>',
    thorn: '<path d="M24 44 C24 30 24 18 24 6" stroke="#eaffea" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 20 L10 10 M24 28 L38 18 M24 36 L12 30" stroke="#eaffea" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="7" r="4.5" fill="#ffd2e8"/>',
    gale: '<path d="M6 18 H30 a8 8 0 1 0 -8 -8 M4 27 H38 a8 8 0 1 1 -8 8 M8 36 H24" stroke="#f3e8ff" stroke-width="4.4" fill="none" stroke-linecap="round"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${paths[el]}</svg>`;
}

function portraitSvg(foe) {
  if (foe) return `<svg width="52" height="52" viewBox="0 0 52 52"><path d="M26 4 L42 16 L38 44 L14 44 L10 16 Z" fill="#3a1c66"/><path d="M26 10 C30 18 36 21 36 29 a10 10 0 1 1 -20 0 C16 21 22 18 26 10Z" fill="#ffb35c"/><circle cx="21" cy="29" r="2.4" fill="#1c0f2e"/><circle cx="31" cy="29" r="2.4" fill="#1c0f2e"/></svg>`;
  return `<svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="20" r="11" fill="#ffe0b8"/><path d="M8 48 C12 34 40 34 44 48 Z" fill="#1478c8"/><path d="M15 14 C20 5 32 5 37 14 L33 18 C29 13 23 13 19 18Z" fill="#f59b3c"/></svg>`;
}

export function cardHtml(card, opts = {}) {
  const el = ELEMENTS[card.el];
  const cls = ['card', opts.cls || ''].join(' ');
  const style = `--el:${el.color};--art:${el.art};${opts.style || ''}`;
  const costCls = opts.unaffordable ? 'cost too-much' : 'cost';
  return `<div class="${cls}" style="${style}" ${opts.attrs || ''} role="button" aria-label="${card.name}, cost ${card.cost}">
    <div class="${costCls}">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="art">${elementIcon(card.el, 62)}<div class="power">${card.power}</div></div>
    <div class="ctext">${card.text}</div>
    <div class="el-tag">${elementIcon(card.el, 16)}${el.name}</div>
    <div class="rarity">${card.rarity}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}

export function cardBackHtml(style = '') {
  return `<div class="card-back" style="${style}"><div class="sigil">${elementIcon('ember', 34)}</div></div>`;
}

function duelistPanel(state, who, isFoe) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  const pips = '◆'.repeat(who.energy) + '◇'.repeat(Math.max(0, who.maxEnergy - who.energy));
  const active = (state.turn === 'foe') === isFoe && !state.over;
  return `<div class="duelist panel ${isFoe ? 'foe' : 'hero'} ${active ? 'turn-glow' : ''}" id="${isFoe ? 'foe-panel' : 'hero-panel'}">
    <div class="who"><div class="portrait">${portraitSvg(isFoe)}</div>
      <div><div class="name">${who.name}</div><div class="title">${who.title}</div></div></div>
    <div class="hp-row"><div class="hp-num">${who.hp}<small>/${who.maxHp} HP</small></div>
      <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div></div>
    <div class="badges">
      <span class="badge energy">ENERGY <span class="pips">${pips}</span> ${who.energy}/${who.maxEnergy}</span>
      ${who.shield > 0 ? `<span class="badge shield">SHIELD ${who.shield}</span>` : ''}
      ${who.burn > 0 ? `<span class="badge burn">BURNING ${who.burn}/turn</span>` : ''}
    </div>
    <div class="deck-info">Deck ${who.deck.length} · Discard ${who.discard.length} · Hand ${who.hand.length}</div>
  </div>`;
}

export function renderTitle(state) {
  const fan = ['meteor-fall', 'moonwell', 'granite-skin', 'bramble-maw', 'storm-herald'];
  const fanHtml = fan.map((id, i) => {
    const rot = (i - 2) * 9, x = (i - 2) * 154, y = Math.abs(i - 2) * 17;
    return cardHtml(cardById(id), { style: `transform:translate(${x}px,${y}px) rotate(${rot}deg);z-index:${i === 2 ? 5 : i}` });
  }).join('');
  const diff = [['apprentice', 'Apprentice'], ['warden', 'Warden'], ['nightmare', 'Nightmare']]
    .map(([v, l]) => `<button class="diff-btn ${state.difficulty === v ? 'sel' : ''}" data-diff="${v}">${l}</button>`).join('');
  return `<div class="title-wrap">
    <div class="game-logo"><div class="over">A TACTICAL CARD DUEL</div>
      <h1>EMBER<span class="fall">FALL</span> DUEL</h1>
      <div class="tagline">Out-chain the Cinder Warden — five elements, one burning table.</div></div>
    <div class="title-fan">${fanHtml}</div>
    <div class="diff-row"><span class="lbl">WARDEN:</span>${diff}</div>
    <div class="howto panel"><h3>HOW TO PLAY</h3>
      Click a card (or press <b>1–7</b>) to play it for energy. <b>Chain cards of one element</b> in a turn:
      the 2nd gains <b>Resonance +2</b>, the 3rd <b>+4</b>. Shield soaks hits, Burn ticks through it.
      Reduce the Warden to <b>0 HP</b> before he does the same to you.</div>
    <div class="title-side panel"><h3>THE FIVE ELEMENTS</h3>
      <b style="color:#ff9a6b">Ember</b> strikes · <b style="color:#7dd8f0">Tide</b> heals &amp; draws<br>
      <b style="color:#d8b878">Stone</b> shields · <b style="color:#8df0b4">Thorn</b> burns over time<br>
      <b style="color:#d8a8ff">Gale</b> bends tempo — energy &amp; extra draws.</div>
    <button class="btn title-start" id="start-btn">▶ &nbsp;START DUEL</button>
    <div class="keys-hint">ENTER start · 1–7 / ← → + ENTER play card · E end turn · M mute · R restart</div>
  </div>`;
}

export function renderDuel(state) {
  const { hero, foe } = state;
  const foeHand = foe.hand.map((_, i) => {
    const rot = (i - (foe.hand.length - 1) / 2) * 5;
    return cardBackHtml(`transform:rotate(${rot}deg) translateY(${Math.abs(i - (foe.hand.length - 1) / 2) * 5}px)`);
  }).join('');
  const heroHand = hero.hand.map((id, i) => {
    const card = cardById(id);
    const affordable = card.cost <= hero.energy && state.turn === 'hero' && !state.busy && !state.over;
    const rot = (i - (hero.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (hero.hand.length - 1) / 2) * 7;
    return cardHtml(card, {
      cls: `${affordable ? 'playable' : ''} ${card.cost > hero.energy ? 'unaffordable' : ''} ${i === state.selected && state.turn === 'hero' ? 'selected' : ''} dealt`,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);animation-delay:${i * 60}ms`,
      attrs: `data-hand-index="${i}"`, keyHint: String(i + 1), unaffordable: card.cost > hero.energy,
    });
  }).join('');
  const slot = (id, whoLabel, flip) => id
    ? cardHtml(cardById(id), { cls: flip ? 'flip-in' : 'played-pop' })
    : `<div class="arena-slot">${whoLabel}<br>PLAYS HERE</div>`;
  const chain = state.resonanceCount >= 1 && state.resonanceEl
    ? `<div class="resonance">${ELEMENTS[state.resonanceEl].name} CHAIN ×${state.resonanceCount} — next ${ELEMENTS[state.resonanceEl].name} card +${state.resonanceCount >= 2 ? 4 : 2}</div>` : '';
  const log = state.log.map((l) => `<div class="log-line">${l}</div>`).join('');
  return `
  <div class="topbar">
    <div class="brand">EMBER<span>FALL</span> DUEL</div>
    <div class="round-pill">ROUND ${state.round} · ${state.over ? 'DUEL OVER' : state.turn === 'hero' ? 'YOUR TURN' : "WARDEN'S TURN"}</div>
    <div class="wins">Wins ${state.wins} · Losses ${state.losses}</div>
    <button class="icon-btn" id="mute-btn">${state.muted ? 'SOUND OFF' : 'SOUND ON'}</button>
    <button class="icon-btn" id="quit-btn">TITLE</button>
  </div>
  ${duelistPanel(state, foe, true)}
  <div class="foe-hand">${foeHand}</div>
  <div class="foe-hand-label">WARDEN'S HAND · ${foe.hand.length} CARDS</div>
  <div class="log-panel panel"><h3>DUEL LOG</h3>${log || '<div class="log-line">The table is set. Your move.</div>'}</div>
  <div class="arena">${slot(state.lastFoeCard, 'WARDEN', true)}<div class="vs-badge">VS</div>${slot(state.lastHeroCard, 'YOU', false)}</div>
  ${chain}
  ${state.banner ? `<div class="banner">${state.banner}</div>` : ''}
  ${duelistPanel(state, hero, false)}
  <div class="hero-hand">${heroHand}</div>
  <button class="btn end-turn" id="end-turn" ${state.turn !== 'hero' || state.busy || state.over ? 'disabled' : ''}>
    END TURN<span class="sub">PRESS E · DRAW +1 ENERGY GROWS</span></button>
  <div class="hint-bar">Chain one element for <b>Resonance +2/+4</b>.<br>Shield soaks hits — Burn ignores it.</div>`;
}

export function renderEnd(state) {
  const win = state.over === 'win';
  const s = state.stats;
  const stat = (v, k) => `<div class="stat-box panel"><div class="v">${v}</div><div class="k">${k}</div></div>`;
  return `<div class="end-wrap ${win ? '' : 'loss'}">
    <div class="end-kicker">${win ? 'THE ASH GATE OPENS' : 'THE EMBERS GO DARK'}</div>
    <div class="end-title">${win ? 'VICTORY!' : 'DEFEAT'}</div>
    <div class="end-sub">${win
      ? 'The Cinder Warden bows, and the table cools to gold.'
      : 'The Cinder Warden keeps his gate — this time. Shuffle up and chain smarter.'}</div>
    <div class="stats-row">
      ${stat(state.round, 'ROUNDS')}${stat(s.heroDamage, 'DAMAGE DEALT')}
      ${stat(s.biggestHit, 'BIGGEST HIT')}${stat('×' + Math.max(1, s.bestChain), 'BEST CHAIN')}
      ${stat(s.cardsPlayed, 'CARDS PLAYED')}
    </div>
    <div class="end-btns">
      <button class="btn" id="rematch-btn" style="font-size:25px;padding:15px 44px">↻ &nbsp;REMATCH</button>
      <button class="btn ghost" id="title-btn" style="font-size:25px;padding:15px 44px">TITLE SCREEN</button>
    </div>
    <div class="keys-hint">ENTER rematch · ESC title · Wins ${state.wins} · Losses ${state.losses}</div>
  </div>`;
}
