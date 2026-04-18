// Wild Shape beast roster - Samri's curated list (Firbolg, Circle of the Moon Druid, level 13)
// Stat blocks derived from D&D 5e Monster Manual + Samri's personal spreadsheet.
// Each beast has an id, CR, quick stats, and attacks with dice formulas so the
// dice roller can fire off rolls directly from a beast card.

export const BEASTS = [
    // ───────────────────────── CR 0 ─────────────────────────
    {
        id: 'rat',
        name: 'Rat',
        cr: '0',
        crValue: 0,
        size: 'Tiny',
        ac: 10,
        hp: 1,
        hpFormula: '1d4-1',
        speed: '20 ft',
        senses: 'Darkvision 30 ft, PP 10',
        str: 2, dex: 11, con: 9,
        traits: ['Keen Smell — advantage on Perception (smell)'],
        attacks: [
            { name: 'Bite', toHit: 0, reach: '5 ft', damage: '1', damageType: 'piercing' }
        ]
    },

    // ───────────────────────── CR 1/4 ─────────────────────────
    {
        id: 'giant-owl',
        name: 'Giant Owl',
        cr: '1/4',
        crValue: 0.25,
        size: 'Large',
        ac: 12,
        hp: 19,
        hpFormula: '3d10+3',
        speed: '5 ft, fly 60 ft',
        senses: 'Darkvision 120 ft, PP 15',
        str: 13, dex: 15, con: 12,
        traits: [
            'Flyby — no opportunity attacks when it flies out of reach',
            'Keen Hearing & Sight — advantage on Perception (hearing/sight)'
        ],
        attacks: [
            { name: 'Talons', toHit: 3, reach: '5 ft', damage: '2d6+1', damageType: 'slashing' }
        ]
    },
    {
        id: 'wolf',
        name: 'Wolf',
        cr: '1/4',
        crValue: 0.25,
        size: 'Medium',
        ac: 13,
        hp: 11,
        hpFormula: '2d8+2',
        speed: '40 ft',
        senses: 'PP 13',
        str: 12, dex: 15, con: 12,
        traits: [
            'Keen Hearing & Smell',
            'Pack Tactics — advantage vs. a creature an ally threatens'
        ],
        attacks: [
            { name: 'Bite', toHit: 4, reach: '5 ft', damage: '2d4+2', damageType: 'piercing', note: 'DC 11 STR or prone' }
        ]
    },

    // ───────────────────────── CR 1/2 ─────────────────────────
    {
        id: 'black-bear',
        name: 'Black Bear',
        cr: '1/2',
        crValue: 0.5,
        size: 'Medium',
        ac: 11,
        hp: 19,
        hpFormula: '3d8+6',
        speed: '40 ft, climb 30 ft',
        senses: 'PP 13',
        str: 15, dex: 10, con: 14,
        traits: ['Keen Smell', 'Multiattack — one Bite + one Claws'],
        attacks: [
            { name: 'Bite',   toHit: 3, reach: '5 ft', damage: '1d6+2',  damageType: 'piercing' },
            { name: 'Claws',  toHit: 3, reach: '5 ft', damage: '2d4+2',  damageType: 'slashing' }
        ]
    },
    {
        id: 'ape',
        name: 'Ape',
        cr: '1/2',
        crValue: 0.5,
        size: 'Medium',
        primalStrike: true,
        ac: 12,
        hp: 19,
        hpFormula: '3d8+6',
        speed: '30 ft, climb 30 ft',
        senses: 'PP 12',
        str: 16, dex: 14, con: 14,
        traits: ['Multiattack — two Fist attacks', 'Primal Strike favorite'],
        attacks: [
            { name: 'Fist', toHit: 5, reach: '5 ft', damage: '1d6+3', damageType: 'bludgeoning' },
            { name: 'Rock (ranged)', toHit: 5, reach: '25/50 ft', damage: '1d6+3', damageType: 'bludgeoning' }
        ]
    },

    // ───────────────────────── CR 1 ─────────────────────────
    {
        id: 'dire-wolf',
        name: 'Dire Wolf',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 14,
        hp: 37,
        hpFormula: '5d10+10',
        speed: '50 ft',
        senses: 'PP 13',
        str: 17, dex: 15, con: 15,
        traits: ['Keen Hearing & Smell', 'Pack Tactics'],
        attacks: [
            { name: 'Bite', toHit: 5, reach: '5 ft', damage: '2d6+3', damageType: 'piercing', note: 'DC 13 STR or prone' }
        ]
    },
    {
        id: 'brown-bear',
        name: 'Brown Bear',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 11,
        hp: 34,
        hpFormula: '4d10+12',
        speed: '40 ft, climb 30 ft',
        senses: 'PP 13',
        str: 19, dex: 10, con: 16,
        traits: ['Keen Smell', 'Multiattack — Bite + Claws'],
        attacks: [
            { name: 'Bite',  toHit: 5, reach: '5 ft', damage: '1d8+4', damageType: 'piercing' },
            { name: 'Claws', toHit: 5, reach: '5 ft', damage: '2d6+4', damageType: 'slashing' }
        ]
    },
    {
        id: 'giant-vulture',
        name: 'Giant Vulture',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 10,
        hp: 22,
        hpFormula: '3d10+6',
        speed: '10 ft, fly 60 ft',
        senses: 'PP 13',
        str: 15, dex: 10, con: 15,
        traits: ['Keen Sight & Smell', 'Pack Tactics', 'Multiattack — Beak + Talons'],
        attacks: [
            { name: 'Beak',   toHit: 4, reach: '5 ft', damage: '2d4+2', damageType: 'piercing' },
            { name: 'Talons', toHit: 4, reach: '5 ft', damage: '2d4+2', damageType: 'slashing' }
        ]
    },
    {
        id: 'giant-octopus',
        name: 'Giant Octopus',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 11,
        hp: 52,
        hpFormula: '8d10+8',
        speed: '10 ft, swim 60 ft',
        senses: 'Darkvision 60 ft, PP 14',
        str: 17, dex: 13, con: 13,
        traits: [
            'Hold Breath — 1 hour out of water',
            'Underwater Camouflage — advantage on Stealth underwater',
            'Water Breathing — can only breathe underwater',
            'Ink Cloud (Recharge after Short/Long Rest) — 20 ft radius heavy obscurement'
        ],
        attacks: [
            { name: 'Tentacles', toHit: 5, reach: '15 ft', damage: '2d6+3', damageType: 'bludgeoning', note: 'grapple DC 16' }
        ]
    },
    {
        id: 'giant-toad',
        name: 'Giant Toad',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 11,
        hp: 39,
        hpFormula: '6d10+6',
        speed: '20 ft, swim 40 ft',
        senses: 'Darkvision 30 ft, PP 10',
        str: 15, dex: 13, con: 13,
        traits: ['Amphibious', 'Standing Leap — 20 ft long / 10 ft high', 'Swallow'],
        attacks: [
            { name: 'Bite', toHit: 4, reach: '5 ft', damage: '1d10+2+1d10', damageType: 'piercing + poison', note: 'grapple DC 13, swallow on crit' }
        ]
    },
    {
        id: 'giant-hyena',
        name: 'Giant Hyena',
        cr: '1',
        crValue: 1,
        size: 'Large',
        ac: 12,
        hp: 45,
        hpFormula: '6d10+12',
        speed: '50 ft',
        senses: 'PP 13',
        str: 16, dex: 14, con: 14,
        traits: ['Rampage — on kill, bonus-action move + Bite'],
        attacks: [
            { name: 'Bite', toHit: 5, reach: '5 ft', damage: '2d6+3', damageType: 'piercing' }
        ]
    },

    // ───────────────────────── CR 2 ─────────────────────────
    {
        id: 'rhinoceros',
        name: 'Rhinoceros',
        cr: '2',
        crValue: 2,
        size: 'Large',
        ac: 11,
        hp: 45,
        hpFormula: '6d10+12',
        speed: '40 ft',
        senses: 'PP 11',
        str: 21, dex: 8, con: 15,
        traits: ['Charge — 20 ft straight line: +2d8 dmg & DC 15 STR or prone'],
        attacks: [
            { name: 'Gore', toHit: 7, reach: '5 ft', damage: '2d8+5', damageType: 'bludgeoning' }
        ]
    },
    {
        id: 'giant-elk',
        name: 'Giant Elk',
        cr: '2',
        crValue: 2,
        size: 'Huge',
        ac: 14,
        hp: 42,
        hpFormula: '5d12+10',
        speed: '60 ft',
        senses: 'PP 16',
        str: 19, dex: 16, con: 14,
        traits: ['Charge — +2d6 dmg, DC 14 STR or prone'],
        attacks: [
            { name: 'Ram',    toHit: 6, reach: '10 ft', damage: '2d6+4', damageType: 'bludgeoning' },
            { name: 'Hooves (prone target)', toHit: 6, reach: '5 ft', damage: '4d8+4', damageType: 'bludgeoning' }
        ]
    },
    {
        id: 'giant-constrictor-snake',
        name: 'Giant Constrictor Snake',
        cr: '2',
        crValue: 2,
        size: 'Huge',
        ac: 12,
        hp: 60,
        hpFormula: '8d12+8',
        speed: '30 ft, swim 30 ft',
        senses: 'Blindsight 10 ft, PP 12',
        str: 19, dex: 14, con: 12,
        traits: ['Multiattack style — Bite, then Constrict'],
        attacks: [
            { name: 'Bite',      toHit: 6, reach: '10 ft', damage: '2d6+4', damageType: 'piercing' },
            { name: 'Constrict', toHit: 6, reach: '5 ft',  damage: '2d8+4', damageType: 'bludgeoning', note: 'grapple/restrain DC 16' }
        ]
    },
    {
        id: 'cave-bear',
        name: 'Cave Bear',
        cr: '2',
        crValue: 2,
        size: 'Large',
        ac: 12,
        hp: 42,
        hpFormula: '5d10+15',
        speed: '40 ft, swim 30 ft',
        senses: 'PP 13',
        str: 20, dex: 10, con: 16,
        traits: ['Keen Smell', 'Multiattack — Bite + Claws'],
        attacks: [
            { name: 'Bite',  toHit: 7, reach: '5 ft', damage: '1d8+5', damageType: 'piercing' },
            { name: 'Claws', toHit: 7, reach: '5 ft', damage: '2d6+5', damageType: 'slashing' }
        ]
    },
    {
        id: 'saber-toothed-tiger',
        name: 'Saber-Toothed Tiger',
        cr: '2',
        crValue: 2,
        size: 'Large',
        ac: 12,
        hp: 52,
        hpFormula: '7d10+14',
        speed: '40 ft',
        senses: 'PP 13',
        str: 18, dex: 14, con: 15,
        traits: ['Keen Smell', 'Pounce — 20 ft straight + hit = DC 14 STR or prone; bonus-action Bite'],
        attacks: [
            { name: 'Bite',  toHit: 6, reach: '5 ft', damage: '1d10+5', damageType: 'piercing' },
            { name: 'Claws', toHit: 6, reach: '5 ft', damage: '2d6+5',  damageType: 'slashing' }
        ]
    },
    {
        id: 'cheetah',
        name: 'Cheetah',
        cr: '2',
        crValue: 2,
        size: 'Medium',
        ac: 13,
        hp: 45,
        hpFormula: '6d10+12',
        speed: '60 ft',
        senses: 'PP 15',
        str: 16, dex: 18, con: 14,
        traits: ['Keen Sight', 'Running Leap — 30 ft bonus action', 'Trip (on charge) — DC 13 STR or prone'],
        attacks: [
            { name: 'Bite', toHit: 6, reach: '5 ft', damage: '2d6+3', damageType: 'piercing' }
        ]
    },
    {
        id: 'polar-bear',
        name: 'Polar Bear',
        cr: '2',
        crValue: 2,
        size: 'Large',
        ac: 12,
        hp: 42,
        hpFormula: '5d10+15',
        speed: '40 ft, swim 30 ft',
        senses: 'PP 13',
        str: 20, dex: 10, con: 16,
        traits: ['Keen Smell', 'Multiattack — Bite + Claws'],
        attacks: [
            { name: 'Bite',  toHit: 7, reach: '5 ft', damage: '1d8+5', damageType: 'piercing' },
            { name: 'Claws', toHit: 7, reach: '5 ft', damage: '2d6+5', damageType: 'slashing' }
        ]
    }
];

export const BEASTS_BY_ID = Object.fromEntries(BEASTS.map(b => [b.id, b]));

export const BEASTS_GROUPED = BEASTS.reduce((acc, beast) => {
    if (!acc[beast.cr]) acc[beast.cr] = [];
    acc[beast.cr].push(beast);
    return acc;
}, {});

// CR order for display
export const CR_ORDER = ['0', '1/4', '1/2', '1', '2'];
