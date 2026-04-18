// State Management Module - The App of the Eternal Shield
// Centralized state with pub/sub pattern for UI updates

class StateManager {
    constructor() {
        this.state = this.getInitialState();
        this.subscribers = [];
    }

    getInitialState() {
        return {
            party: [
                {
                    id: 'samri',
                    name: 'Samri',
                    ancestry: 'Firbolg',
                    class: 'Druid (Circle of the Moon)',
                    level: 13,
                    ac: 16,
                    maxHp: 52,
                    currentHp: 52,
                    flavor: 'Healer and protector of the wild, shapeshifter with deep connection to nature.',
                    present: true
                },
                {
                    id: 'nym',
                    name: 'Nym Curandor',
                    ancestry: 'Half-Elf',
                    class: 'Paladin',
                    level: 14,
                    ac: 19,
                    maxHp: 58,
                    currentHp: 58,
                    flavor: 'Devoted protector and warrior of justice, wields divine power.',
                    present: true
                },
                {
                    id: 'oftan',
                    name: 'Oftan Greybottle',
                    ancestry: 'Halfling',
                    class: 'Ranger',
                    level: 12,
                    ac: 16,
                    maxHp: 45,
                    currentHp: 45,
                    flavor: 'Swift and nimble tracker, expert with a bow and keen senses.',
                    present: true
                },
                {
                    id: 'torndal',
                    name: 'Torndal Pridebinger',
                    ancestry: 'Half-Orc',
                    class: 'Fighter',
                    level: 14,
                    ac: 18,
                    maxHp: 65,
                    currentHp: 65,
                    flavor: 'Brutish warrior with a heart of gold, always first into battle.',
                    present: true
                },
                {
                    id: 'torquenuts',
                    name: 'Torquenuts Sparklebolt',
                    ancestry: 'Rock Gnome',
                    class: 'Tinkerer Wizard',
                    level: 14,
                    ac: 14,
                    maxHp: 38,
                    currentHp: 38,
                    flavor: 'Brilliant inventor and spellcaster, always tinkering with something.',
                    present: true
                },
                {
                    id: 'groonhaj',
                    name: 'Groonhaj',
                    ancestry: 'Dragonborn',
                    class: 'Sorcerer',
                    level: 12,
                    ac: 13,
                    maxHp: 42,
                    currentHp: 42,
                    flavor: 'Raw magical power flows through draconic blood, unpredictable and powerful.',
                    present: false
                }
            ],
            wealth: {
                gold: 1250,
                silver: 340,
                copper: 87
            },
            lootLog: [
                {
                    id: 'loot1',
                    session: 'Session 12',
                    description: 'Found: 150 gp, 2x Potion of Healing in the goblin cave',
                    date: new Date().toISOString()
                },
                {
                    id: 'loot2',
                    session: 'Session 11',
                    description: 'Looted: 200 gp, +1 Longsword from the bandit leader',
                    date: new Date(Date.now() - 86400000).toISOString()
                }
            ],
            inventory: {
                samri: [
                    { id: 'item7', name: 'Druidic Focus', category: 'miscellaneous', description: 'Sprig of mistletoe' },
                    { id: 'item8', name: 'Potion of Healing', category: 'potion', description: 'Restores 2d4+2 HP' },
                    { id: 'item9', name: 'Staff of the Woodlands', category: 'weapon', description: '+2 to spell attack rolls' }
                ],
                nym: [
                    { id: 'item10', name: 'Longsword', category: 'weapon', description: 'Divine weapon of justice' },
                    { id: 'item11', name: 'Shield', category: 'armor', description: '+2 AC' },
                    { id: 'item12', name: 'Holy Symbol', category: 'miscellaneous', description: 'Paladin focus' }
                ],
                oftan: [
                    { id: 'item13', name: 'Longbow', category: 'weapon', description: '1d8 piercing damage, range 150/600' },
                    { id: 'item14', name: 'Leather Armor', category: 'armor', description: 'AC 11 + Dex' },
                    { id: 'item15', name: 'Hunting Trap', category: 'miscellaneous', description: 'Mechanical trap for catching prey' }
                ],
                torndal: [
                    { id: 'item1', name: 'Greatsword', category: 'weapon', description: 'Two-handed weapon, deals 2d6 slashing' },
                    { id: 'item2', name: 'Plate Armor', category: 'armor', description: 'Heavy armor, AC 18' },
                    { id: 'item3', name: 'Potion of Healing', category: 'potion', description: 'Restores 2d4+2 HP' }
                ],
                torquenuts: [
                    { id: 'item4', name: 'Arcane Focus', category: 'miscellaneous', description: 'Crystal orb for spellcasting' },
                    { id: 'item5', name: 'Scroll of Fireball', category: 'scroll', description: 'One-time use, 3rd level spell' },
                    { id: 'item6', name: 'Wand of Magic Missiles', category: 'weapon', description: '1d4+1 force damage, 7 charges' }
                ],
                groonhaj: [
                    { id: 'item16', name: 'Dagger', category: 'weapon', description: '1d4 piercing, finesse' },
                    { id: 'item17', name: 'Sorcerer\'s Robe', category: 'armor', description: 'Lightweight, +1 to spell saves' },
                    { id: 'item18', name: 'Scroll of Shield', category: 'scroll', description: '1st level defensive spell' }
                ]
            },
            combat: {
                combatants: [],
                isActive: false,
                currentTurn: 0,  // Index of current combatant in sorted initiative list
                round: 1  // Current round number
            },
            lore: {
                sessions: [
                    {
                        id: 'session1',
                        title: 'Welcome to Vertal',
                        date: new Date().toISOString(),
                        summary: 'The beginning of our adventure in Vertal...',
                        keyEvents: ['Arrived in Vertal', 'Met key NPCs', 'Received first quest'],
                        notes: 'This is where our story began.'
                    }
                ],
                npcs: [],
                locations: [],
                quests: [],
                timeline: []
            },
            keep: {
                name: 'The Eternal Shield Keep',
                rooms: [],
                features: [],
                storedItems: []
            },
            spells: {
                slots: {
                    1: { total: 4, spent: [] },
                    2: { total: 3, spent: [] },
                    3: { total: 3, spent: [] },
                    4: { total: 3, spent: [] },
                    5: { total: 2, spent: [] },
                    6: { total: 1, spent: [] },
                    7: { total: 1, spent: [] }
                },
                wildShape: {
                    current: 2,
                    max: 2,
                    // Active transformation (null when in Samri's normal form)
                    activeForm: null,        // beast id from beasts.js
                    beastCurrentHp: 0,       // HP while in beast form
                    beastMaxHp: 0,
                    samriHpBeforeShift: null // HP to restore on revert
                },
                diceHistory: [],             // most recent rolls (max 20)
                prepared: [
                    // Cantrips (Level 0)
                    {
                        name: 'Druidcraft',
                        level: 0,
                        school: 'Transmutation',
                        range: '30 feet',
                        castingTime: '1 action',
                        description: 'You create a harmless sensory effect, predict weather, make a flower bloom, or create a small trinket.',
                        tags: ['utility']
                    },
                    {
                        name: 'Guidance',
                        level: 0,
                        school: 'Divination',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'You touch one willing creature. Once before the spell ends, the target can roll a d4 and add the number rolled to one ability check of its choice.',
                        tags: ['buff']
                    },
                    {
                        name: 'Produce Flame',
                        level: 0,
                        school: 'Conjuration',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'A flickering flame appears in your hand. You can hurl it at a creature within 30 feet, dealing 1d8 fire damage.',
                        tags: ['damage']
                    },
                    {
                        name: 'Shape Water',
                        level: 0,
                        school: 'Transmutation',
                        range: '30 feet',
                        castingTime: '1 action',
                        description: 'You choose an area of water and animate it, freeze it, change its color, or move it.',
                        tags: ['utility']
                    },
                    // Level 1 Spells
                    {
                        name: 'Cure Wounds',
                        level: 1,
                        school: 'Evocation',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'A creature you touch regains a number of hit points equal to 1d8 + your spellcasting ability modifier.',
                        tags: ['heal']
                    },
                    {
                        name: 'Detect Magic',
                        level: 1,
                        school: 'Divination',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'For the duration, you sense the presence of magic within 30 feet. You learn the school of magic, if any.',
                        tags: ['utility']
                    },
                    {
                        name: 'Disguise Self',
                        level: 1,
                        school: 'Illusion',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'You make yourself appear as a different creature. You can\'t change your body type, only your appearance.',
                        tags: ['utility']
                    },
                    {
                        name: 'Faerie Fire',
                        level: 1,
                        school: 'Evocation',
                        range: '60 feet',
                        castingTime: '1 action',
                        description: 'Each object in a 20-foot cube is outlined in light. Attack rolls against affected creatures have advantage.',
                        tags: ['buff', 'control']
                    },
                    {
                        name: 'Guiding Bolt',
                        level: 1,
                        school: 'Evocation',
                        range: '120 feet',
                        castingTime: '1 action',
                        description: 'A flash of light streaks toward a creature. Make a ranged spell attack. On hit, deals 4d6 radiant damage and the next attack roll against the target has advantage.',
                        tags: ['damage', 'buff']
                    },
                    {
                        name: 'Healing Word',
                        level: 1,
                        school: 'Evocation',
                        range: '60 feet',
                        castingTime: '1 bonus action',
                        description: 'A creature of your choice that you can see within range regains hit points equal to 1d4 + your spellcasting ability modifier.',
                        tags: ['heal']
                    },
                    // Level 2 Spells
                    {
                        name: 'Healing Spirit',
                        level: 2,
                        school: 'Conjuration',
                        range: '60 feet',
                        castingTime: '1 bonus action',
                        description: 'You call forth a nature spirit to soothe the wounded. The spirit appears in a space you choose and heals creatures that enter its space.',
                        tags: ['heal']
                    },
                    {
                        name: 'Lesser Restoration',
                        level: 2,
                        school: 'Abjuration',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'You touch a creature and can end either one disease or one condition afflicting it.',
                        tags: ['heal', 'utility']
                    },
                    {
                        name: 'Pass Without Trace',
                        level: 2,
                        school: 'Abjuration',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'A veil of shadows and silence radiates from you. You and any creatures within 30 feet have a +10 bonus to Dexterity (Stealth) checks.',
                        tags: ['buff', 'utility']
                    },
                    // Level 3 Spells
                    {
                        name: 'Conjure Animals',
                        level: 3,
                        school: 'Conjuration',
                        range: '60 feet',
                        castingTime: '1 action',
                        description: 'You summon fey spirits that take the form of beasts. They appear in unoccupied spaces within range.',
                        tags: ['control', 'utility']
                    },
                    {
                        name: 'Dispel Magic',
                        level: 3,
                        school: 'Abjuration',
                        range: '120 feet',
                        castingTime: '1 action',
                        description: 'Choose one creature, object, or magical effect within range. Any spell of 3rd level or lower ends.',
                        tags: ['utility']
                    },
                    // Level 4 Spells
                    {
                        name: 'Blight',
                        level: 4,
                        school: 'Necromancy',
                        range: '30 feet',
                        castingTime: '1 action',
                        description: 'Necromantic energy withers a creature. The target must make a Constitution save or take 8d8 necrotic damage.',
                        tags: ['damage']
                    },
                    {
                        name: 'Stone Shape',
                        level: 4,
                        school: 'Transmutation',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'You touch a stone object and reshape it into any form you choose.',
                        tags: ['utility']
                    },
                    // Level 5 Spells
                    {
                        name: 'Conjure Elemental',
                        level: 5,
                        school: 'Conjuration',
                        range: '90 feet',
                        castingTime: '1 minute',
                        description: 'You call forth an elemental spirit. It manifests in an unoccupied space you can see within range.',
                        tags: ['control', 'utility']
                    },
                    {
                        name: 'Dispel Evil and Good',
                        level: 5,
                        school: 'Abjuration',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'Shimmering energy surrounds and protects you from aberrations, celestials, elementals, fey, fiends, and undead.',
                        tags: ['buff', 'utility']
                    },
                    {
                        name: 'Greater Restoration',
                        level: 5,
                        school: 'Abjuration',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'You imbue a creature with positive energy to undo a debilitating effect. You can reduce the target\'s exhaustion level, end one effect, or restore ability scores.',
                        tags: ['heal', 'utility']
                    },
                    {
                        name: 'Mass Cure Wounds',
                        level: 5,
                        school: 'Evocation',
                        range: '60 feet',
                        castingTime: '1 action',
                        description: 'A wave of healing energy washes out from a point you choose. Up to six creatures regain hit points equal to 3d8 + your spellcasting ability modifier.',
                        tags: ['heal']
                    },
                    {
                        name: 'Wall of Stone',
                        level: 5,
                        school: 'Evocation',
                        range: '120 feet',
                        castingTime: '1 action',
                        description: 'A nonmagical wall of solid stone springs into existence. The wall is 6 inches thick and can be up to 30 feet long, 10 feet high, and 10 feet thick.',
                        tags: ['control', 'utility']
                    },
                    // Level 6 Spells
                    {
                        name: 'Heal',
                        level: 6,
                        school: 'Evocation',
                        range: '60 feet',
                        castingTime: '1 action',
                        description: 'Choose a creature you can see. The target regains 70 hit points and is cured of blindness, deafness, and any diseases.',
                        tags: ['heal']
                    },
                    {
                        name: 'Wall of Thorns',
                        level: 6,
                        school: 'Conjuration',
                        range: '120 feet',
                        castingTime: '1 action',
                        description: 'You create a wall of tough, pliable, tangled brush. The wall is 5 feet thick and can be up to 60 feet long, 10 feet high, and 5 feet thick.',
                        tags: ['control', 'damage']
                    },
                    // Level 7 Spells
                    {
                        name: 'Draconic Transformation',
                        level: 7,
                        school: 'Transmutation',
                        range: 'Self',
                        castingTime: '1 action',
                        description: 'With a roar, you transform into a Large dragon. You gain a flying speed, blindsight, and a breath weapon.',
                        tags: ['buff', 'damage']
                    },
                    {
                        name: 'Firestorm',
                        level: 7,
                        school: 'Evocation',
                        range: '150 feet',
                        castingTime: '1 action',
                        description: 'A storm made up of sheets of roaring flame appears in a location you choose. Each creature in the area takes 7d10 fire damage.',
                        tags: ['damage']
                    },
                    {
                        name: 'Mirage Arcane',
                        level: 7,
                        school: 'Illusion',
                        range: 'Sight',
                        castingTime: '10 minutes',
                        description: 'You make terrain in an area up to 1 mile square look, sound, smell, and even feel like some other sort of terrain.',
                        tags: ['utility', 'control']
                    },
                    {
                        name: 'Plane Shift',
                        level: 7,
                        school: 'Conjuration',
                        range: 'Touch',
                        castingTime: '1 action',
                        description: 'You and up to eight willing creatures are transported to another plane of existence.',
                        tags: ['utility']
                    },
                    {
                        name: 'Regenerate',
                        level: 7,
                        school: 'Transmutation',
                        range: 'Touch',
                        castingTime: '1 minute',
                        description: 'You touch a creature and stimulate its natural healing ability. The target regains 4d8 + 15 hit points and regrows any missing body parts.',
                        tags: ['heal']
                    },
                    {
                        name: 'Reverse Gravity',
                        level: 7,
                        school: 'Transmutation',
                        range: '100 feet',
                        castingTime: '1 action',
                        description: 'This spell reverses gravity in a 50-foot-radius, 100-foot-high cylinder centered on a point within range.',
                        tags: ['control']
                    },
                    {
                        name: 'Whirlwind',
                        level: 7,
                        school: 'Evocation',
                        range: '300 feet',
                        castingTime: '1 action',
                        description: 'A whirlwind howls down to a point you choose. The whirlwind is a 10-foot-radius, 30-foot-high cylinder centered on that point.',
                        tags: ['control', 'damage']
                    }
                ]
            }
        };
    }

    // Subscribe to state changes
    subscribe(callback) {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter(cb => cb !== callback);
        };
    }

    // Notify all subscribers
    notify() {
        this.subscribers.forEach(callback => callback(this.state));
    }

    // Get current state
    getState() {
        return this.state;
    }

    // Update character
    updateCharacter(characterId, updates) {
        const character = this.state.party.find(c => c.id === characterId);
        if (character) {
            Object.assign(character, updates);
            this.notify();
        }
    }

    // Toggle character presence
    togglePresence(characterId) {
        const character = this.state.party.find(c => c.id === characterId);
        if (character) {
            character.present = !character.present;
            this.notify();
        }
    }

    // Update HP
    updateHP(characterId, amount) {
        const character = this.state.party.find(c => c.id === characterId);
        if (character) {
            character.currentHp = Math.max(0, Math.min(character.maxHp, character.currentHp + amount));
            this.notify();
        }
    }

    // Update wealth
    updateWealth(currency, amount) {
        this.state.wealth[currency] = Math.max(0, this.state.wealth[currency] + amount);
        this.notify();
    }

    // Add loot log entry
    addLootEntry(session, description) {
        const entry = {
            id: 'loot' + Date.now(),
            session,
            description,
            date: new Date().toISOString()
        };
        this.state.lootLog.unshift(entry);
        this.notify();
    }

    // Remove loot log entry
    removeLootEntry(entryId) {
        this.state.lootLog = this.state.lootLog.filter(entry => entry.id !== entryId);
        this.notify();
    }

    // Add item to character
    addItem(characterId, item) {
        if (!this.state.inventory[characterId]) {
            this.state.inventory[characterId] = [];
        }
        const newItem = {
            id: 'item' + Date.now(),
            ...item
        };
        this.state.inventory[characterId].push(newItem);
        this.notify();
    }

    // Remove item from character
    removeItem(characterId, itemId) {
        if (this.state.inventory[characterId]) {
            this.state.inventory[characterId] = this.state.inventory[characterId].filter(item => item.id !== itemId);
            this.notify();
        }
    }

    // Combat methods
    addCombatant(combatant) {
        const newCombatant = {
            id: 'combatant' + Date.now(),
            ...combatant,
            conditions: [],
            zone: 'mid'
        };
        this.state.combat.combatants.push(newCombatant);
        this.sortInitiative();
        this.notify();
    }

    removeCombatant(combatantId) {
        this.state.combat.combatants = this.state.combat.combatants.filter(c => c.id !== combatantId);
        this.notify();
    }

    updateCombatantHP(combatantId, amount) {
        const combatant = this.state.combat.combatants.find(c => c.id === combatantId);
        if (combatant) {
            combatant.currentHp = Math.max(0, Math.min(combatant.maxHp, combatant.currentHp + amount));
            
            // Sync HP changes back to party member if linked
            if (combatant.characterId) {
                const character = this.state.party.find(c => c.id === combatant.characterId);
                if (character) {
                    character.currentHp = combatant.currentHp;
                }
            }
            
            this.notify();
        }
    }

    updateCombatantZone(combatantId, zone) {
        const combatant = this.state.combat.combatants.find(c => c.id === combatantId);
        if (combatant) {
            combatant.zone = zone;
            this.notify();
        }
    }

    addCondition(combatantId, condition) {
        const combatant = this.state.combat.combatants.find(c => c.id === combatantId);
        if (combatant && !combatant.conditions.includes(condition)) {
            combatant.conditions.push(condition);
            this.notify();
        }
    }

    removeCondition(combatantId, condition) {
        const combatant = this.state.combat.combatants.find(c => c.id === combatantId);
        if (combatant) {
            combatant.conditions = combatant.conditions.filter(c => c !== condition);
            this.notify();
        }
    }

    sortInitiative() {
        this.state.combat.combatants.sort((a, b) => b.initiative - a.initiative);
        // Reset current turn to first combatant after sorting
        if (this.state.combat.combatants.length > 0 && this.state.combat.currentTurn >= this.state.combat.combatants.length) {
            this.state.combat.currentTurn = 0;
        }
    }

    // Advance to next turn
    nextTurn() {
        if (this.state.combat.combatants.length === 0) return;
        this.state.combat.currentTurn = (this.state.combat.currentTurn + 1) % this.state.combat.combatants.length;
        // If we've cycled back to the first combatant, increment round
        if (this.state.combat.currentTurn === 0) {
            this.state.combat.round++;
        }
        this.notify();
    }

    // Go to previous turn
    previousTurn() {
        if (this.state.combat.combatants.length === 0) return;
        if (this.state.combat.currentTurn === 0) {
            // If we're at the first turn, go to last and decrement round (if round > 1)
            this.state.combat.currentTurn = this.state.combat.combatants.length - 1;
            if (this.state.combat.round > 1) {
                this.state.combat.round--;
            }
        } else {
            this.state.combat.currentTurn--;
        }
        this.notify();
    }

    // Set current turn to a specific combatant
    setCurrentTurn(combatantId) {
        const index = this.state.combat.combatants.findIndex(c => c.id === combatantId);
        if (index !== -1) {
            this.state.combat.currentTurn = index;
            this.notify();
        }
    }

    // Toggle condition on a combatant
    toggleCondition(combatantId, condition) {
        const combatant = this.state.combat.combatants.find(c => c.id === combatantId);
        if (combatant) {
            const index = combatant.conditions.indexOf(condition);
            if (index > -1) {
                combatant.conditions.splice(index, 1);
            } else {
                combatant.conditions.push(condition);
            }
            this.notify();
        }
    }

    // Spell methods
    toggleSpellSlot(level, slotIndex) {
        const levelData = this.state.spells.slots[level];
        if (levelData) {
            // For simplicity, we'll track spent slots as an array
            if (!levelData.spent) {
                levelData.spent = [];
            }
            const index = levelData.spent.indexOf(slotIndex);
            if (index > -1) {
                levelData.spent.splice(index, 1);
            } else {
                levelData.spent.push(slotIndex);
            }
            this.notify();
        }
    }

    updateWildShape(amount) {
        const resource = this.state.spells.wildShape;
        resource.current = Math.max(0, Math.min(resource.max, resource.current + amount));
        this.notify();
    }

    shortRest() {
        // Wild Shape recharges on short rest for Moon Druid
        this.state.spells.wildShape.current = this.state.spells.wildShape.max;
        this.notify();
    }

    longRest() {
        // Reset all spell slots
        Object.keys(this.state.spells.slots).forEach(level => {
            this.state.spells.slots[level].spent = [];
        });
        // Reset Wild Shape
        this.state.spells.wildShape.current = this.state.spells.wildShape.max;
        // If currently transformed, revert and heal Samri to full on long rest
        const samri = this.state.party.find(c => c.id === 'samri');
        if (samri) samri.currentHp = samri.maxHp;
        this.state.spells.wildShape.activeForm = null;
        this.state.spells.wildShape.beastCurrentHp = 0;
        this.state.spells.wildShape.beastMaxHp = 0;
        this.state.spells.wildShape.samriHpBeforeShift = null;
        this.notify();
    }

    // Wild Shape: transform into a beast. Uses one use, stores Samri's current HP.
    transformIntoBeast(beast) {
        const ws = this.state.spells.wildShape;
        if (ws.current <= 0 && !ws.activeForm) return false; // out of uses
        const samri = this.state.party.find(c => c.id === 'samri');
        if (!samri) return false;

        // Only consume a use when going from Samri → beast (not swapping forms mid-transformation via long rest etc.)
        if (!ws.activeForm) {
            ws.current = Math.max(0, ws.current - 1);
            ws.samriHpBeforeShift = samri.currentHp;
        }
        ws.activeForm = beast.id;
        ws.beastMaxHp = beast.hp;
        ws.beastCurrentHp = beast.hp;
        this.notify();
        return true;
    }

    // Revert from beast form back to Samri. Restores Samri's HP as it was before shifting.
    revertFromBeast() {
        const ws = this.state.spells.wildShape;
        if (!ws.activeForm) return;
        const samri = this.state.party.find(c => c.id === 'samri');
        if (samri && ws.samriHpBeforeShift !== null) {
            samri.currentHp = ws.samriHpBeforeShift;
        }
        ws.activeForm = null;
        ws.beastCurrentHp = 0;
        ws.beastMaxHp = 0;
        ws.samriHpBeforeShift = null;
        this.notify();
    }

    // HP control while in beast form. If HP drops to 0 (or below), automatically revert
    // and apply any overflow damage to Samri (per Moon Druid rules).
    updateBeastHp(amount) {
        const ws = this.state.spells.wildShape;
        if (!ws.activeForm) return;
        const newHp = ws.beastCurrentHp + amount;
        if (newHp <= 0) {
            const overflow = -newHp; // damage beyond 0
            this.revertFromBeast();
            if (overflow > 0) {
                const samri = this.state.party.find(c => c.id === 'samri');
                if (samri) samri.currentHp = Math.max(0, samri.currentHp - overflow);
            }
            this.notify();
            return;
        }
        ws.beastCurrentHp = Math.min(ws.beastMaxHp, newHp);
        this.notify();
    }

    // Dice roll history
    pushRoll(roll) {
        if (!roll) return;
        this.state.spells.diceHistory.unshift(roll);
        if (this.state.spells.diceHistory.length > 20) {
            this.state.spells.diceHistory.length = 20;
        }
        this.notify();
    }

    clearRollHistory() {
        this.state.spells.diceHistory = [];
        this.notify();
    }

    // Lore methods
    addSession(session) {
        const newSession = {
            id: 'session' + Date.now(),
            date: new Date().toISOString(),
            ...session
        };
        this.state.lore.sessions.unshift(newSession);
        this.notify();
    }

    updateSession(sessionId, updates) {
        const session = this.state.lore.sessions.find(s => s.id === sessionId);
        if (session) {
            Object.assign(session, updates);
            this.notify();
        }
    }

    removeSession(sessionId) {
        this.state.lore.sessions = this.state.lore.sessions.filter(s => s.id !== sessionId);
        this.notify();
    }

    addNPC(npc) {
        const newNPC = {
            id: 'npc' + Date.now(),
            ...npc
        };
        this.state.lore.npcs.push(newNPC);
        this.notify();
    }

    updateNPC(npcId, updates) {
        const npc = this.state.lore.npcs.find(n => n.id === npcId);
        if (npc) {
            Object.assign(npc, updates);
            this.notify();
        }
    }

    removeNPC(npcId) {
        this.state.lore.npcs = this.state.lore.npcs.filter(n => n.id !== npcId);
        this.notify();
    }

    addLocation(location) {
        const newLocation = {
            id: 'location' + Date.now(),
            ...location
        };
        this.state.lore.locations.push(newLocation);
        this.notify();
    }

    updateLocation(locationId, updates) {
        const location = this.state.lore.locations.find(l => l.id === locationId);
        if (location) {
            Object.assign(location, updates);
            this.notify();
        }
    }

    removeLocation(locationId) {
        this.state.lore.locations = this.state.lore.locations.filter(l => l.id !== locationId);
        this.notify();
    }

    addQuest(quest) {
        const newQuest = {
            id: 'quest' + Date.now(),
            status: 'active',
            ...quest
        };
        this.state.lore.quests.push(newQuest);
        this.notify();
    }

    updateQuest(questId, updates) {
        const quest = this.state.lore.quests.find(q => q.id === questId);
        if (quest) {
            Object.assign(quest, updates);
            this.notify();
        }
    }

    removeQuest(questId) {
        this.state.lore.quests = this.state.lore.quests.filter(q => q.id !== questId);
        this.notify();
    }

    addTimelineEvent(event) {
        const newEvent = {
            id: 'event' + Date.now(),
            date: new Date().toISOString(),
            ...event
        };
        this.state.lore.timeline.push(newEvent);
        // Sort timeline by date
        this.state.lore.timeline.sort((a, b) => new Date(a.date) - new Date(b.date));
        this.notify();
    }

    removeTimelineEvent(eventId) {
        this.state.lore.timeline = this.state.lore.timeline.filter(e => e.id !== eventId);
        this.notify();
    }

    // Keep methods
    addRoom(room) {
        const newRoom = {
            id: 'room' + Date.now(),
            ...room
        };
        this.state.keep.rooms.push(newRoom);
        this.notify();
    }

    updateRoom(roomId, updates) {
        const room = this.state.keep.rooms.find(r => r.id === roomId);
        if (room) {
            Object.assign(room, updates);
            this.notify();
        }
    }

    removeRoom(roomId) {
        this.state.keep.rooms = this.state.keep.rooms.filter(r => r.id !== roomId);
        this.notify();
    }

    addFeature(feature) {
        const newFeature = {
            id: 'feature' + Date.now(),
            ...feature
        };
        this.state.keep.features.push(newFeature);
        this.notify();
    }

    updateFeature(featureId, updates) {
        const feature = this.state.keep.features.find(f => f.id === featureId);
        if (feature) {
            Object.assign(feature, updates);
            this.notify();
        }
    }

    removeFeature(featureId) {
        this.state.keep.features = this.state.keep.features.filter(f => f.id !== featureId);
        this.notify();
    }

    addStoredItem(item) {
        const newItem = {
            id: 'stored' + Date.now(),
            ...item
        };
        this.state.keep.storedItems.push(newItem);
        this.notify();
    }

    removeStoredItem(itemId) {
        this.state.keep.storedItems = this.state.keep.storedItems.filter(i => i.id !== itemId);
        this.notify();
    }
}

// Export singleton instance
export const stateManager = new StateManager();

