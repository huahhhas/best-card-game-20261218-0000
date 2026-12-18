// Emberfall Duel — the rules: paying energy, Resonance chains, shield, burn ticks, winning.
// Every effect returns a list of events so the renderer can float numbers and shake the table.

import { cardById } from './cards.js';
import { drawCards, pushLog } from './state.js';

export const other = (state, who) => (who === state.hero ? state.foe : state.hero);
export const label = (state, who) => (who === state.hero ? 'You' : 'Warden');

// Chain two or more cards of one element in a turn and each later card hits harder:
// the 2nd gains +2, the 3rd +4. Reading the chain is the heart of the game.
export function resonanceBonus(state, card) {
  if (state.resonanceEl !== card.el) return 0;
  return state.resonanceCount >= 2 ? 4 : state.resonanceCount === 1 ? 2 : 0;
}

function dealDamage(state, target, amount, events, pierce = false) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const soaked = Math.min(target.shield, left);
    target.shield -= soaked; left -= soaked;
    if (soaked > 0) events.push({ type: 'shield-soak', who: target, amount: soaked });
  }
  target.hp = Math.max(0, target.hp - left);
  if (left > 0) events.push({ type: 'damage', who: target, amount: left });
  return left;
}

function heal(state, who, amount, events) {
  const healed = Math.min(who.maxHp - who.hp, amount);
  who.hp += healed;
  if (healed > 0) events.push({ type: 'heal', who, amount: healed });
  return healed;
}

export function canPlay(state, who, card) {
  return !state.over && state.turn === (who === state.hero ? 'hero' : 'foe') && who.energy >= card.cost;
}

// Play hand[index] for `who`. Returns events; the caller animates, then checks for a winner.
export function playCard(state, who, index) {
  const foe = other(state, who);
  const card = cardById(who.hand[index]);
  const bonus = resonanceBonus(state, card);
  who.energy -= card.cost;
  who.hand.splice(index, 1);
  who.discard.push(card.id);
  if (state.resonanceEl === card.el) state.resonanceCount++;
  else { state.resonanceEl = card.el; state.resonanceCount = 1; }
  if (who === state.hero) {
    state.lastHeroCard = card.id; state.stats.cardsPlayed++;
    state.stats.bestChain = Math.max(state.stats.bestChain, state.resonanceCount);
  } else state.lastFoeCard = card.id;

  const p = card.power + bonus;
  const events = [{ type: 'played', who, card, bonus }];
  let dealt = 0;
  switch (card.kind) {
    case 'hit': dealt = dealDamage(state, foe, p, events); break;
    case 'pierce': dealt = dealDamage(state, foe, p, events, true); break;
    case 'burn': {
      const tick = card.id === 'venom-kiss' ? 0 : card.id === 'bramble-maw' ? 2 : card.id === 'ember-brand' ? 1 : 0;
      if (tick) dealt = dealDamage(state, foe, tick + bonus, events);
      foe.burn += card.power;
      events.push({ type: 'burn-applied', who: foe, amount: card.power });
      if (card.id === 'venom-kiss') drawCards(state, who, 1);
      break;
    }
    case 'nova':
      dealt = dealDamage(state, foe, p, events);
      if (foe.burn > 0) dealt += dealDamage(state, foe, 3, events, true);
      break;
    case 'shield': who.shield += p; events.push({ type: 'shield', who, amount: p }); break;
    case 'bulwark':
      who.shield += p; events.push({ type: 'shield', who, amount: p });
      heal(state, who, 3 + bonus, events); break;
    case 'heal':
      heal(state, who, p, events);
      if (card.id === 'moonwell') drawCards(state, who, 1);
      break;
    case 'draw': drawCards(state, who, card.power); events.push({ type: 'draw', who, amount: card.power }); break;
    case 'drain': dealt = dealDamage(state, foe, p, events); heal(state, who, p, events); break;
    case 'freeze':
      dealt = dealDamage(state, foe, p, events);
      foe.frozen += 1; events.push({ type: 'freeze', who: foe, amount: 1 }); break;
    case 'energy':
      who.energy += 1; drawCards(state, who, 1);
      events.push({ type: 'energy', who, amount: 1 }); break;
    case 'hitdraw': dealt = dealDamage(state, foe, p, events); drawCards(state, who, 1); break;
    case 'storm':
      dealt = dealDamage(state, foe, p, events);
      who.energy += 1; drawCards(state, who, 1);
      events.push({ type: 'energy', who, amount: 1 }); break;
  }
  if (who === state.hero) {
    state.stats.heroDamage += dealt;
    state.stats.biggestHit = Math.max(state.stats.biggestHit, dealt);
  } else state.stats.foeDamage += dealt;

  const chain = bonus > 0 ? ` <span class="good">Resonance +${bonus}!</span>` : '';
  const hurt = dealt > 0 ? ` <span class="dmg">-${dealt} HP</span>` : '';
  pushLog(state, `<b>${label(state, who)}</b> played <b>${card.name}</b>.${hurt}${chain}`);
  checkWinner(state);
  return events;
}

// Start of a duelist's turn: burn ticks through shield, energy refills and grows, draw one.
export function beginTurn(state, who) {
  const events = [];
  state.resonanceEl = null; state.resonanceCount = 0;
  if (who.burn > 0 && !state.over) {
    const tick = who.burn;
    who.burn = Math.max(0, who.burn - 1);
    const dealt = dealDamage(state, who, tick, events, true);
    pushLog(state, `<b>${label(state, who)}</b> burns for <span class="dmg">${dealt}</span>.`);
    if (who === state.hero) state.stats.foeDamage += dealt; else state.stats.heroDamage += dealt;
    checkWinner(state);
    if (state.over) return events;
  }
  who.maxEnergy = Math.min(6, 2 + state.round);
  who.energy = Math.max(0, who.maxEnergy - who.frozen);
  who.frozen = 0;
  drawCards(state, who, 1);
  return events;
}

export function checkWinner(state) {
  if (state.over) return state.over;
  if (state.foe.hp <= 0) state.over = 'win';
  else if (state.hero.hp <= 0) state.over = 'loss';
  return state.over;
}
