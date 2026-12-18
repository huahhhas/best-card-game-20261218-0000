// Emberfall Duel — the Cinder Warden's brain. It scores every affordable card in context:
// lethal first, healing when hurt, shield against your burn, chains when they pay.

import { cardById } from './cards.js';
import { resonanceBonus } from './rules.js';

function scoreCard(state, card) {
  const foe = state.foe, hero = state.hero;
  const bonus = resonanceBonus(state, card);
  const p = card.power + bonus;
  let score = bonus * 1.6; // chaining the same element is usually right
  switch (card.kind) {
    case 'hit': case 'pierce': case 'hitdraw': case 'storm': case 'nova': {
      const through = card.kind === 'pierce' ? p : Math.max(0, p - hero.shield);
      score += through * 1.15 + (through >= hero.hp ? 100 : 0); // take lethal
      if (card.kind === 'storm') score += 2.2;
      if (card.kind === 'hitdraw') score += 1.2;
      break;
    }
    case 'burn': score += card.power * 1.5 + (hero.burn === 0 ? 1 : 0); break;
    case 'shield': case 'bulwark':
      score += Math.min(p, 12 - foe.shield) * 0.62 + (foe.hp <= 12 ? 2.4 : 0);
      break;
    case 'heal': {
      const missing = foe.maxHp - foe.hp;
      score += Math.min(p, missing) * (foe.hp <= 12 ? 1.25 : 0.55);
      break;
    }
    case 'drain': score += p * 1.35; break;
    case 'freeze': score += p + 2.6; break;
    case 'draw': score += foe.hand.length <= 3 ? 3.4 : 1.4; break;
    case 'energy': score += 2.8; break;
  }
  score -= card.cost * 0.35; // prefer efficient lines, keep options open
  if (state.difficulty === 'apprentice') score += state.rng() * 5; // sloppier play
  if (state.difficulty === 'nightmare') score += bonus * 0.8;
  return score;
}

// Index of the next card the Warden plays, or -1 to end its turn.
export function chooseAiCard(state) {
  const foe = state.foe;
  let best = -1, bestScore = 0.4; // pass rather than waste a card for nothing
  foe.hand.forEach((id, i) => {
    const card = cardById(id);
    if (card.cost > foe.energy) return;
    const s = scoreCard(state, card);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}
