// Dice rolling module - formula parser, roller, and Samri presets.
// Supports formulas like: "1d20", "2d6+3", "1d8+5", "4d6+1d4+7", "1d20+10 adv"
// Emits roll objects: { formula, total, breakdown, rolls, mod, advantage, critical }

// ── Pure dice helpers ────────────────────────────────────────────────

function d(sides) {
    return 1 + Math.floor(Math.random() * sides);
}

function rollN(n, sides) {
    const rolls = [];
    for (let i = 0; i < n; i++) rolls.push(d(sides));
    return rolls;
}

// Parses a single formula and returns structured roll info.
// Formula grammar (relaxed):
//   term      := count? 'd' sides
//   expr      := term (('+'|'-') (term | constant))* ( ' adv' | ' dis' )?
// Whitespace ignored. Case-insensitive.
export function rollFormula(rawFormula, { advantage = false, disadvantage = false } = {}) {
    const formula = (rawFormula || '').trim();
    if (!formula) return null;

    // Detect inline 'adv' / 'dis' / 'advantage' / 'disadvantage' suffix
    const lc = formula.toLowerCase();
    let adv = advantage;
    let dis = disadvantage;
    let body = formula;
    if (/\b(adv|advantage)\b/.test(lc)) { adv = true; body = body.replace(/\b(adv|advantage)\b/gi, ''); }
    if (/\b(dis|disadvantage|disadv)\b/.test(lc)) { dis = true; body = body.replace(/\b(dis|disadvantage|disadv)\b/gi, ''); }

    // Tokenize into +/- terms
    const cleaned = body.replace(/\s+/g, '');
    if (!cleaned) return null;
    // Split preserving signs
    const termStrings = cleaned.match(/[+-]?[^+-]+/g);
    if (!termStrings) return null;

    const breakdown = [];
    let total = 0;
    let firstD20 = null;
    const allRolls = [];

    for (const raw of termStrings) {
        const sign = raw.startsWith('-') ? -1 : 1;
        const t = raw.replace(/^[+-]/, '');
        const diceMatch = t.match(/^(\d*)d(\d+)$/i);
        if (diceMatch) {
            const count = parseInt(diceMatch[1] || '1', 10);
            const sides = parseInt(diceMatch[2], 10);
            if (!sides) continue;

            // If this is a d20 (or primary die) and adv/dis is set, roll twice & keep
            let rolls;
            if ((adv || dis) && !firstD20 && sides === 20 && count === 1) {
                const r1 = d(20);
                const r2 = d(20);
                const kept = adv ? Math.max(r1, r2) : Math.min(r1, r2);
                rolls = [kept];
                firstD20 = { r1, r2, kept };
                breakdown.push(`[${r1}, ${r2}]${adv ? '↑' : '↓'}${kept}`);
            } else {
                rolls = rollN(count, sides);
                if (sides === 20 && !firstD20) firstD20 = { r1: rolls[0], r2: rolls[0], kept: rolls[0] };
                breakdown.push(`${count}d${sides}[${rolls.join(',')}]`);
            }
            allRolls.push(...rolls);
            const sum = rolls.reduce((a, b) => a + b, 0);
            total += sign * sum;
        } else {
            const n = parseInt(t, 10);
            if (!Number.isNaN(n)) {
                total += sign * n;
                breakdown.push(`${sign < 0 ? '-' : '+'}${n}`);
            }
        }
    }

    // Crit detection on d20
    let critical = null;
    if (firstD20) {
        if (firstD20.kept === 20) critical = 'hit';
        if (firstD20.kept === 1)  critical = 'miss';
    }

    return {
        formula: rawFormula,
        total,
        breakdown: breakdown.join(' '),
        rolls: allRolls,
        advantage: adv,
        disadvantage: dis,
        critical,
        timestamp: Date.now()
    };
}

// Samri-specific preset rolls (Firbolg, Circle of the Moon, level 13).
// These are exposed as clickable buttons in the dice panel.
// NOTE: Samri's spell attack mod = +10, save DC = 18, WIS +5, Prof +5.
export const SAMRI_PRESETS = [
    // Attacks / saves
    { group: 'd20', label: 'd20',         formula: '1d20' },
    { group: 'd20', label: 'Spell Atk +10', formula: '1d20+10' },
    { group: 'd20', label: 'Initiative +2', formula: '1d20+2' },
    { group: 'd20', label: 'WIS Save +5',   formula: '1d20+5' },
    { group: 'd20', label: 'CON Save +2',   formula: '1d20+2' },

    // Healing spells
    { group: 'heal', label: 'Healing Word',    formula: '1d4+5',  note: 'bonus, 60 ft' },
    { group: 'heal', label: 'Cure Wounds',     formula: '1d8+5',  note: 'touch' },
    { group: 'heal', label: 'Healing Spirit',  formula: '1d6',    note: 'per tick' },
    { group: 'heal', label: 'Mass Cure Wounds (L5)', formula: '3d8+5', note: '6 targets' },
    { group: 'heal', label: 'Heal (L6)',       formula: '70',     note: 'fixed 70 HP' },
    { group: 'heal', label: 'Regenerate (L7)', formula: '4d8+15', note: '+1/round, 1hr' },

    // Damage spells / attacks
    { group: 'damage', label: 'Guiding Bolt',   formula: '4d6', note: 'radiant, adv next atk' },
    { group: 'damage', label: 'Produce Flame',  formula: '1d8', note: 'cantrip' },
    { group: 'damage', label: 'Blight (L4)',    formula: '8d8', note: 'CON save for half' },
    { group: 'damage', label: 'Firestorm (L7)', formula: '7d10', note: 'DEX save for half' },

    // Utility
    { group: 'utility', label: 'Guidance',  formula: '1d4', note: 'ability check boost' },
    { group: 'utility', label: 'Bless ally', formula: '1d4', note: 'not prepared' }
];
