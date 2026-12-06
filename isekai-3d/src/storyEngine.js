// Story Engine: World God Reincarnation, AI System ARIA-09, Branching Choices, & Infinite Endings

export const ORIGINS = [
  { name: 'Imperial Noble Heir', desc: 'Born into the Solaris Duchy with vast wealth & political pull.', gold: 5000, karma: 10, color: 0xffd76e },
  { name: 'Fallen Clan Survivor', desc: 'Last heir of a destroyed sword-saint bloodline. High combat spirit.', gold: 300, karma: 0, color: 0xef4444 },
  { name: 'Archmage Apprentice', desc: 'Raised in the Astral Tower. Deeply attuned to mana.', gold: 1200, karma: 15, color: 0x38bdf8 },
  { name: 'Merchant Guild Prodigy', desc: 'Silver-tongued trader who can buy kingdoms.', gold: 8000, karma: 5, color: 0x10b981 },
  { name: 'Wandering Outcast', desc: 'Zero status, infinite freedom. Nobody expects you.', gold: 100, karma: -5, color: 0xa855f7 }
];

export const LUCKY_SKILLS = [
  { name: 'Infinite Mana Core', desc: 'Spells & dashes cost almost nothing. Rapid cooldowns.', speedMult: 1.15, atkMult: 1.2 },
  { name: 'God-Tier Swordsmanship', desc: 'Every strike cleaves the air with golden anime slashes.', speedMult: 1.05, atkMult: 1.45 },
  { name: 'Chrono-Step', desc: 'Move and dash 35% faster, bending time around you.', speedMult: 1.35, atkMult: 1.1 },
  { name: 'Absolute Appraisal', desc: 'ARIA-09 reveals hidden truths & boosts gold/affinity gains.', speedMult: 1.1, atkMult: 1.15, affinityBonus: 20 },
  { name: 'Dragon’s Blessing', desc: 'Immense vitality and aura that intimidates foes.', speedMult: 1.1, atkMult: 1.3 }
];

export const RELICS = [
  { name: 'Royal Solaris Crest', desc: '+3,000 Gold & instant respect from nobles.', gold: 3000, affinity: 10 },
  { name: 'Mythril Twin-Blade', desc: 'A gleaming anime blade forged in starlight.', gold: 500, affinity: 5 },
  { name: 'Phoenix Feather', desc: 'A warm, glowing feather that bonds deeply with Lyra.', gold: 800, affinity: 25 },
  { name: 'Ancient Grimoire', desc: 'Contains forbidden World-Line spells.', gold: 1000, affinity: 10 }
];

export function rollFate() {
  const origin = ORIGINS[Math.floor(Math.random() * ORIGINS.length)];
  const skill = LUCKY_SKILLS[Math.floor(Math.random() * LUCKY_SKILLS.length)];
  const relic = RELICS[Math.floor(Math.random() * RELICS.length)];
  return { origin, skill, relic };
}

export const STORY_NODES = {
  shrine: {
    speaker: '✦ World God Aethelgard (Astral Shrine)',
    text: 'The crystal hums with cosmic energy. "Traveler, your choices are rewriting Aetheria’s fate. What path do you claim?"',
    choices: [
      { label: 'Swear to protect this world and its people (+25 Karma, +10 Affinity)', karma: 25, affinity: 10, gold: 0, tag: 'Heroic', ai: 'ARIA-09: Heroic World-Line reinforced. Citizens will rally to your banner.' },
      { label: 'Demand supreme power to rule over gods and mortals (-30 Karma, +500G)', karma: -30, affinity: -5, gold: 500, tag: 'Tyrant', ai: 'ARIA-09: Warning! Demon-Lord resonance detected. You are walking the Conqueror path.' },
      { label: 'Wish only for a peaceful life with Lyra & your companions (+15 Affinity)', karma: 10, affinity: 25, gold: 200, tag: 'Romance', ai: 'ARIA-09: Emotional sync with Lyra at peak levels! Aether-bond strengthened.' }
    ]
  },
  lyra_talk: {
    speaker: '♥ Lyra (Silver-Haired Valkyrie & Your Wife)',
    text: '"No matter how chaotic this world gets, I’m right beside you. Want to spar, or talk about our future?"',
    choices: [
      { label: 'Hold her hand: "When this is over, we’ll build our own sanctuary." (+20 Affinity)', karma: 10, affinity: 20, gold: 0, tag: 'Devoted', ai: 'ARIA-09: Lyra’s blush level: 98%. Combo attack power increased!' },
      { label: 'Train together! Sharpen our blades for the Demon Gate. (+10 Affinity, +15 Karma)', karma: 15, affinity: 10, gold: 300, tag: 'Warrior', ai: 'ARIA-09: Combat synchronization upgraded.' },
      { label: 'Tease her: "Only if you let me carry you back to the castle." (+15 Affinity)', karma: 5, affinity: 15, gold: 0, tag: 'Playful', ai: 'ARIA-09: Morale is sky-high!' }
    ]
  },
  envoy: {
    speaker: '👑 Royal Envoy of Solaris',
    text: '"The Demon Gate in the north is trembling! The King offers 2,500 Gold if you march—or will you seize the throne yourself?"',
    choices: [
      { label: 'Accept the King’s quest and defend the realm (+20 Karma, +2500G)', karma: 20, affinity: 5, gold: 2500, tag: 'Champion', ai: 'ARIA-09: 2,500 Gold deposited. Royal Army respects you.' },
      { label: 'Bribe the Envoy & take control of the borderlands (-20 Karma, +4000G)', karma: -20, affinity: 0, gold: 4000, tag: 'Schemer', ai: 'ARIA-09: Shadow influence expanded. Gold reserves surging.' },
      { label: 'Refuse both—forge an independent Guild of Wanderers (+5 Karma, +10 Affinity)', karma: 5, affinity: 10, gold: 1000, tag: 'FreeSpirit', ai: 'ARIA-09: Independent Guild registered. Infinite possibilities unlocked.' }
    ]
  },
  demon_gate: {
    speaker: '🔥 Crimson Demon Gate',
    text: 'Dark mana swirls from the ancient monolith. You can seal it, absorb its power, or shatter it with Lyra!',
    choices: [
      { label: 'Channel your Lucky Skill to seal the Gate forever (+35 Karma, +15 Affinity)', karma: 35, affinity: 15, gold: 1500, tag: 'Savior', ai: 'ARIA-09: World-Line stabilized! You are hailed as a Legend.' },
      { label: 'Absorb the Demon Core and ascend as the New Demon Lord (-50 Karma)', karma: -50, affinity: -10, gold: 5000, tag: 'DemonLord', ai: 'ARIA-09: Dark Mana overflowing! All monsters now bow to you.' },
      { label: 'Unleash a Dual-Strike with Lyra & Seraphina (+20 Karma, +25 Affinity)', karma: 20, affinity: 25, gold: 2000, tag: 'Bonded', ai: 'ARIA-09: Trinity Resonance achieved! Maximum party synergy.' }
    ]
  }
};

export function generateInfiniteEnding(state) {
  const { fate, karma, affinity, gold, tags } = state;
  let title = 'THE WANDERING LEGEND OF AETHERIA';
  let subtitle = `"A ${fate.origin.name} wielding ${fate.skill.name}"`;

  if (karma <= -40) {
    title = 'THE CRIMSON DEMON EMPEROR';
  } else if (affinity >= 85 && karma >= 0) {
    title = 'ETERNAL LOVERS OF THE ASTRAL SKY';
  } else if (karma >= 50) {
    title = 'THE RADIANT SAVIOR OF AETHERIA';
  } else if (gold >= 10000) {
    title = 'THE GOLDEN MERCHANT SOVEREIGN';
  } else if (tags.includes('FreeSpirit')) {
    title = 'UNCHAINED GOD-SLAYER';
  }

  const romanceLine =
    affinity >= 80
      ? 'By your side, Lyra never let go of your hand—together you built a floating sanctuary above the clouds, celebrated in songs for a thousand years.'
      : affinity >= 50
      ? 'Lyra fought beside you through every storm, your bond forged in starlight and steel.'
      : 'Though your paths diverged at times, your name echoed across every tavern in Aetheria.';

  const originLine = `Born as a ${fate.origin.name} and blessed by World God Aethelgard with ${fate.skill.name} and the ${fate.relic.name}, you amassed ${gold.toLocaleString()} Gold and shifted the World-Line with ${karma} Karma.`;

  const choiceLine =
    tags.length > 0
      ? `Your defining choices (${[...new Set(tags)].join(', ')}) created a completely unique timeline that no prophecy could have predicted.`
      : 'You carved your own path without bowing to fate.';

  return {
    title,
    subtitle,
    body: `${originLine}\n\n${romanceLine}\n\n${choiceLine}\n\nARIA-09 Final Log: "World-Line #${Math.floor(1000 + Math.random() * 9000)} archived. Ready for your next reincarnation whenever you are, Master."`
  };
}
