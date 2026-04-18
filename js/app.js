// Main Application - The App of the Eternal Shield
import { stateManager } from './state.js';
import { BEASTS, BEASTS_BY_ID, BEASTS_GROUPED, CR_ORDER } from './beasts.js';
import { rollFormula, SAMRI_PRESETS } from './dice.js';

// Initialize app
class App {
    constructor() {
        this.currentTab = 'home';
        this.crFilter = 'all';       // wild shape CR filter
        this.diceAdvState = 'none';  // 'none' | 'adv' | 'dis'
        this.init();
    }

    init() {
        // Set up tab navigation
        this.setupTabs();

        // Set up event listeners
        this.setupEventListeners();

        // Dice roller wiring (separate for clarity)
        this.setupDiceRoller();

        // Subscribe to state changes
        stateManager.subscribe((state) => this.render(state));

        // Initial render
        this.render(stateManager.getState());
    }

    setupTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');

        if (tabButtons.length === 0 || tabPanels.length === 0) {
            console.error('Tab buttons or panels not found');
            return;
        }

        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetTab = button.dataset.tab;
                
                if (!targetTab) {
                    console.error('No tab data attribute found');
                    return;
                }
                
                // Update active states
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabPanels.forEach(panel => panel.classList.remove('active'));
                
                button.classList.add('active');
                const targetPanel = document.getElementById(`${targetTab}-tab`);
                if (targetPanel) {
                    targetPanel.classList.add('active');
                } else {
                    console.error(`Tab panel not found: ${targetTab}-tab`);
                }
                
                this.currentTab = targetTab;
                
                // Re-render current tab
                this.render(stateManager.getState());
            });
        });
    }

    setupEventListeners() {
        // Party tab - presence toggles
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('presence-checkbox')) {
                const characterId = e.target.dataset.characterId;
                stateManager.togglePresence(characterId);
            }
        });
        
        // Party tab - HP controls (already handled in renderParty, but adding here as backup)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('hp-btn-small')) {
                const characterId = e.target.dataset.characterId;
                const amount = parseInt(e.target.dataset.amount);
                stateManager.updateHP(characterId, amount);
                
                // Also update combat tracker if character is in combat
                const state = stateManager.getState();
                const combatant = state.combat.combatants.find(c => c.characterId === characterId);
                if (combatant) {
                    stateManager.updateCombatantHP(combatant.id, amount);
                }
            }
        });

        // Inventory - wealth controls
        document.addEventListener('click', (e) => {
            if (e.target.dataset.currency && e.target.dataset.action) {
                const currency = e.target.dataset.currency;
                const action = e.target.dataset.action;
                const input = document.getElementById(`${currency}-input`);
                const amount = parseInt(input.value) || 0;
                
                if (action === 'add') {
                    stateManager.updateWealth(currency, amount);
                } else {
                    stateManager.updateWealth(currency, -amount);
                }
                input.value = '';
            }
        });

        // Loot log form
        const lootForm = document.getElementById('loot-log-form');
        if (lootForm) {
            lootForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const session = document.getElementById('loot-session').value;
                const description = document.getElementById('loot-description').value;
                stateManager.addLootEntry(session, description);
                lootForm.reset();
            });
        }

        // Add item modal
        const addItemModal = document.getElementById('add-item-modal');
        const addItemForm = document.getElementById('add-item-form');
        const addItemBtn = document.querySelector('[data-action="add-item"]');
        
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-item') {
                addItemModal.classList.add('active');
                // Populate character select
                const charSelect = document.getElementById('item-character');
                const state = stateManager.getState();
                charSelect.innerHTML = '<option value="">Select character</option>';
                state.party.forEach(char => {
                    const option = document.createElement('option');
                    option.value = char.id;
                    option.textContent = char.name;
                    charSelect.appendChild(option);
                });
            }
        });

        if (addItemForm) {
            addItemForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const characterId = document.getElementById('item-character').value;
                const item = {
                    name: document.getElementById('item-name').value,
                    category: document.getElementById('item-category').value,
                    description: document.getElementById('item-description').value || ''
                };
                stateManager.addItem(characterId, item);
                addItemForm.reset();
                addItemModal.classList.remove('active');
            });
        }

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('active');
            });
        });

        // Combat - HP controls
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('hp-btn')) {
                const combatantId = e.target.dataset.combatantId;
                const amount = parseInt(e.target.dataset.amount);
                stateManager.updateCombatantHP(combatantId, amount);
            }
        });

        // Combat - Turn controls
        const nextTurnBtn = document.getElementById('next-turn-btn');
        const previousTurnBtn = document.getElementById('previous-turn-btn');
        if (nextTurnBtn) {
            nextTurnBtn.addEventListener('click', () => {
                stateManager.nextTurn();
            });
        }
        if (previousTurnBtn) {
            previousTurnBtn.addEventListener('click', () => {
                stateManager.previousTurn();
            });
        }

        // Combat - Click on initiative entry to set current turn
        document.addEventListener('click', (e) => {
            if (e.target.closest('.initiative-entry')) {
                const entry = e.target.closest('.initiative-entry');
                // Only set turn if clicking on the entry itself, not buttons
                if (!e.target.classList.contains('hp-btn') && !e.target.classList.contains('condition-btn')) {
                    const combatantId = entry.dataset.combatantId;
                    stateManager.setCurrentTurn(combatantId);
                }
            }
        });

        // Combat - Condition toggles
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('condition-btn')) {
                const combatantId = e.target.dataset.combatantId;
                const condition = e.target.dataset.condition;
                stateManager.toggleCondition(combatantId, condition);
            }
        });

        // Add enemy
        const addEnemyBtn = document.getElementById('add-enemy-btn');
        const addEnemyModal = document.getElementById('add-enemy-modal');
        const addEnemyForm = document.getElementById('add-enemy-form');

        if (addEnemyBtn) {
            addEnemyBtn.addEventListener('click', () => {
                addEnemyModal.classList.add('active');
            });
        }

        if (addEnemyForm) {
            addEnemyForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const enemy = {
                    name: document.getElementById('enemy-name').value,
                    maxHp: parseInt(document.getElementById('enemy-hp').value),
                    currentHp: parseInt(document.getElementById('enemy-hp').value),
                    ac: parseInt(document.getElementById('enemy-ac').value),
                    initiative: parseInt(document.getElementById('enemy-initiative').value),
                    isEnemy: true
                };
                stateManager.addCombatant(enemy);
                addEnemyForm.reset();
                addEnemyModal.classList.remove('active');
            });
        }

        // Spell slots
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('spell-slot')) {
                const level = parseInt(e.target.dataset.level);
                const slotIndex = parseInt(e.target.dataset.slotIndex);
                stateManager.toggleSpellSlot(level, slotIndex);
            }
        });

        // Wild Shape
        document.addEventListener('click', (e) => {
            if (e.target.dataset.resource === 'wildshape') {
                const action = e.target.dataset.action;
                if (action === 'spend') {
                    stateManager.updateWildShape(-1);
                } else if (action === 'restore') {
                    stateManager.updateWildShape(1);
                }
            }
        });

        // Rest buttons
        const shortRestBtn = document.getElementById('short-rest-btn');
        const longRestBtn = document.getElementById('long-rest-btn');

        if (shortRestBtn) {
            shortRestBtn.addEventListener('click', () => {
                if (confirm('Take a Short Rest? This will restore Wild Shape uses.')) {
                    stateManager.shortRest();
                }
            });
        }

        if (longRestBtn) {
            longRestBtn.addEventListener('click', () => {
                if (confirm('Take a Long Rest? This will restore all spell slots and Wild Shape uses.')) {
                    stateManager.longRest();
                }
            });
        }

        // Spell search
        const spellSearch = document.getElementById('spell-search');
        if (spellSearch) {
            spellSearch.addEventListener('input', () => {
                this.render(stateManager.getState());
            });
        }

        // Inventory filters
        const charFilter = document.getElementById('char-filter');
        const categoryFilter = document.getElementById('category-filter');
        
        if (charFilter) {
            charFilter.addEventListener('change', () => {
                this.render(stateManager.getState());
            });
        }
        
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                this.render(stateManager.getState());
            });
        }

        // Lore - Add Session
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-session') {
                document.getElementById('add-session-modal').classList.add('active');
            }
        });

        const addSessionForm = document.getElementById('add-session-form');
        if (addSessionForm) {
            addSessionForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const keyEvents = document.getElementById('session-key-events').value
                    .split('\n')
                    .filter(line => line.trim());
                stateManager.addSession({
                    title: document.getElementById('session-title').value,
                    date: document.getElementById('session-date').value,
                    summary: document.getElementById('session-summary').value,
                    keyEvents: keyEvents,
                    notes: document.getElementById('session-notes').value || ''
                });
                addSessionForm.reset();
                document.getElementById('add-session-modal').classList.remove('active');
            });
        }

        // Lore - Add NPC
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-npc') {
                document.getElementById('add-npc-modal').classList.add('active');
            }
        });

        const addNPCForm = document.getElementById('add-npc-form');
        if (addNPCForm) {
            addNPCForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addNPC({
                    name: document.getElementById('npc-name').value,
                    role: document.getElementById('npc-role').value || '',
                    location: document.getElementById('npc-location').value || '',
                    description: document.getElementById('npc-description').value || '',
                    notes: document.getElementById('npc-notes').value || ''
                });
                addNPCForm.reset();
                document.getElementById('add-npc-modal').classList.remove('active');
            });
        }

        // Lore - Add Location
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-location') {
                document.getElementById('add-location-modal').classList.add('active');
            }
        });

        const addLocationForm = document.getElementById('add-location-form');
        if (addLocationForm) {
            addLocationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addLocation({
                    name: document.getElementById('location-name').value,
                    type: document.getElementById('location-type').value || '',
                    description: document.getElementById('location-description').value,
                    features: document.getElementById('location-features').value || ''
                });
                addLocationForm.reset();
                document.getElementById('add-location-modal').classList.remove('active');
            });
        }

        // Lore - Add Quest
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-quest') {
                document.getElementById('add-quest-modal').classList.add('active');
            }
        });

        const addQuestForm = document.getElementById('add-quest-form');
        if (addQuestForm) {
            addQuestForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addQuest({
                    title: document.getElementById('quest-title').value,
                    status: document.getElementById('quest-status').value,
                    description: document.getElementById('quest-description').value,
                    objectives: document.getElementById('quest-objectives').value || ''
                });
                addQuestForm.reset();
                document.getElementById('add-quest-modal').classList.remove('active');
            });
        }

        // Lore - Add Timeline Event
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-timeline-event') {
                document.getElementById('add-timeline-modal').classList.add('active');
            }
        });

        const addTimelineForm = document.getElementById('add-timeline-form');
        if (addTimelineForm) {
            addTimelineForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const eventDate = new Date(document.getElementById('timeline-date').value);
                stateManager.addTimelineEvent({
                    title: document.getElementById('timeline-title').value,
                    date: eventDate.toISOString(),
                    description: document.getElementById('timeline-description').value
                });
                addTimelineForm.reset();
                document.getElementById('add-timeline-modal').classList.remove('active');
            });
        }

        // Keep - Add Room
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-room') {
                document.getElementById('add-room-modal').classList.add('active');
            }
        });

        const addRoomForm = document.getElementById('add-room-form');
        if (addRoomForm) {
            addRoomForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addRoom({
                    name: document.getElementById('room-name').value,
                    type: document.getElementById('room-type').value || '',
                    description: document.getElementById('room-description').value,
                    contents: document.getElementById('room-contents').value || ''
                });
                addRoomForm.reset();
                document.getElementById('add-room-modal').classList.remove('active');
            });
        }

        // Keep - Add Feature
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-feature') {
                document.getElementById('add-feature-modal').classList.add('active');
            }
        });

        const addFeatureForm = document.getElementById('add-feature-form');
        if (addFeatureForm) {
            addFeatureForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addFeature({
                    name: document.getElementById('feature-name').value,
                    location: document.getElementById('feature-location').value || '',
                    description: document.getElementById('feature-description').value
                });
                addFeatureForm.reset();
                document.getElementById('add-feature-modal').classList.remove('active');
            });
        }

        // ─── Wild Shape — CR filter chips ───
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.cr-filter-btn');
            if (!btn) return;
            this.crFilter = btn.dataset.crFilter;
            document.querySelectorAll('.cr-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
            this.render(stateManager.getState());
        });

        // ─── Wild Shape — Transform / Revert ───
        document.addEventListener('click', (e) => {
            const transformBtn = e.target.closest('[data-action="transform"]');
            if (transformBtn) {
                const beast = BEASTS_BY_ID[transformBtn.dataset.beastId];
                if (!beast) return;
                const ok = stateManager.transformIntoBeast(beast);
                if (!ok) alert('No Wild Shape uses remaining. Take a short or long rest.');
                else this.switchToTab('spells');
                return;
            }
            const revertBtn = e.target.closest('[data-action="revert-wildshape"]');
            if (revertBtn) {
                stateManager.revertFromBeast();
                return;
            }
            const beastHpBtn = e.target.closest('[data-action="beast-hp"]');
            if (beastHpBtn) {
                stateManager.updateBeastHp(parseInt(beastHpBtn.dataset.amount, 10));
                return;
            }
            const moonHealBtn = e.target.closest('[data-action="moon-heal"]');
            if (moonHealBtn) {
                const level = parseInt(moonHealBtn.dataset.level, 10);
                this.moonDruidHeal(level);
                return;
            }
            const rollAttackBtn = e.target.closest('[data-action="roll-attack"]');
            if (rollAttackBtn) {
                const formula = rollAttackBtn.dataset.formula;
                this.executeRoll(formula, rollAttackBtn.dataset.label);
                return;
            }
        });

        // Keep - Add Stored Item
        document.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'add-stored-item') {
                document.getElementById('add-stored-item-modal').classList.add('active');
            }
        });

        const addStoredItemForm = document.getElementById('add-stored-item-form');
        if (addStoredItemForm) {
            addStoredItemForm.addEventListener('submit', (e) => {
                e.preventDefault();
                stateManager.addStoredItem({
                    name: document.getElementById('stored-item-name').value,
                    location: document.getElementById('stored-item-location').value,
                    description: document.getElementById('stored-item-description').value || '',
                    quantity: parseInt(document.getElementById('stored-item-quantity').value) || 1
                });
                addStoredItemForm.reset();
                document.getElementById('add-stored-item-modal').classList.remove('active');
            });
        }
    }

    // ─────────────────────────── Dice roller ───────────────────────────

    setupDiceRoller() {
        const fab = document.getElementById('dice-fab');
        const panel = document.getElementById('dice-panel');
        const backdrop = document.getElementById('dice-backdrop');
        const closeBtn = panel.querySelector('.dice-panel-close');
        const formulaForm = document.getElementById('dice-formula-form');
        const formulaInput = document.getElementById('dice-formula');
        const advBtn = document.getElementById('dice-adv');
        const modInput = document.getElementById('dice-mod');
        const clearBtn = document.getElementById('dice-clear-history');

        const openPanel = () => {
            panel.classList.add('open');
            backdrop.classList.add('open');
            panel.setAttribute('aria-hidden', 'false');
            fab.setAttribute('aria-expanded', 'true');
        };
        const closePanel = () => {
            panel.classList.remove('open');
            backdrop.classList.remove('open');
            panel.setAttribute('aria-hidden', 'true');
            fab.setAttribute('aria-expanded', 'false');
        };

        fab.addEventListener('click', () => {
            if (panel.classList.contains('open')) closePanel();
            else openPanel();
        });
        closeBtn.addEventListener('click', closePanel);
        backdrop.addEventListener('click', closePanel);

        // Quick dice
        panel.querySelectorAll('[data-quick-die]').forEach(btn => {
            btn.addEventListener('click', () => {
                const sides = parseInt(btn.dataset.quickDie, 10);
                const mod = parseInt(modInput.value, 10) || 0;
                let formula = `1d${sides}`;
                if (mod > 0) formula += `+${mod}`;
                else if (mod < 0) formula += `${mod}`;
                this.executeRoll(formula, `d${sides}`);
            });
        });

        // Adv/dis toggle (cycles none → adv → dis → none)
        advBtn.addEventListener('click', () => {
            this.diceAdvState = this.diceAdvState === 'none'
                ? 'adv'
                : (this.diceAdvState === 'adv' ? 'dis' : 'none');
            advBtn.dataset.state = this.diceAdvState;
            advBtn.textContent = this.diceAdvState === 'adv'
                ? '▲ Advantage'
                : this.diceAdvState === 'dis' ? '▼ Disadvantage' : 'Normal';
        });

        // Custom formula
        formulaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const raw = formulaInput.value.trim();
            if (!raw) return;
            this.executeRoll(raw, raw);
        });

        clearBtn.addEventListener('click', () => stateManager.clearRollHistory());

        // Populate presets
        const presets = document.getElementById('dice-presets');
        presets.innerHTML = SAMRI_PRESETS.map(p => `
            <button class="dice-preset" data-preset-formula="${p.formula}" data-preset-label="${p.label}" title="${p.note || ''}">
                <span class="dice-preset-label">${p.label}</span>
                <span class="dice-preset-formula">${p.formula}</span>
            </button>
        `).join('');
        presets.querySelectorAll('.dice-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                this.executeRoll(btn.dataset.presetFormula, btn.dataset.presetLabel);
            });
        });
    }

    executeRoll(formula, label = '') {
        const opts = {
            advantage: this.diceAdvState === 'adv',
            disadvantage: this.diceAdvState === 'dis'
        };
        const result = rollFormula(formula, opts);
        if (!result) return;
        result.label = label || formula;
        stateManager.pushRoll(result);
    }

    // Moon Druid feature: spend a spell slot while transformed to regain 1d8/level HP in beast form.
    moonDruidHeal(level) {
        const state = stateManager.getState();
        const slot = state.spells.slots[level];
        if (!slot) return;
        const firstUnspent = Array.from({ length: slot.total }, (_, i) => i).find(i => !slot.spent.includes(i));
        if (firstUnspent === undefined) {
            alert(`No level ${level} spell slots remaining.`);
            return;
        }
        const result = rollFormula(`${level}d8`);
        if (!result) return;
        result.label = `Moon Druid heal (L${level} slot)`;
        stateManager.pushRoll(result);
        stateManager.toggleSpellSlot(level, firstUnspent);
        stateManager.updateBeastHp(result.total);
    }

    render(state) {
        this.renderDashboard(state);
        this.renderParty(state);
        this.renderInventory(state);
        this.renderCombat(state);
        this.renderSpells(state);
        this.renderLore(state);
        this.renderKeep(state);
        this.renderDiceRoller(state);
        this.renderWildShape(state);
    }

    renderDiceRoller(state) {
        const history = state.spells.diceHistory || [];
        const historyEl = document.getElementById('dice-history');
        const resultEl = document.getElementById('dice-result');
        const fabTotal = document.getElementById('dice-fab-total');

        if (history.length === 0) {
            if (historyEl) historyEl.innerHTML = '<li class="dice-history-empty">No rolls yet.</li>';
            if (resultEl) resultEl.innerHTML = `
                <div class="dice-result-total">—</div>
                <div class="dice-result-detail">Tap a die or enter a formula</div>
            `;
            if (fabTotal) fabTotal.textContent = 'Roll';
            return;
        }

        const latest = history[0];
        if (resultEl) {
            let critClass = '';
            if (latest.critical === 'hit')  critClass = ' crit-hit';
            if (latest.critical === 'miss') critClass = ' crit-miss';
            resultEl.innerHTML = `
                <div class="dice-result-total${critClass}">${latest.total}${latest.critical === 'hit' ? ' ★' : latest.critical === 'miss' ? ' ✖' : ''}</div>
                <div class="dice-result-label">${latest.label || latest.formula}</div>
                <div class="dice-result-detail">${latest.breakdown}${latest.advantage ? ' • adv' : latest.disadvantage ? ' • dis' : ''}</div>
            `;
        }
        if (fabTotal) fabTotal.textContent = latest.total;

        if (historyEl) {
            historyEl.innerHTML = history.map(r => {
                const critClass = r.critical === 'hit' ? ' crit-hit' : r.critical === 'miss' ? ' crit-miss' : '';
                return `
                    <li class="dice-history-item${critClass}">
                        <div class="dice-history-total">${r.total}</div>
                        <div class="dice-history-meta">
                            <div class="dice-history-label">${r.label || r.formula}</div>
                            <div class="dice-history-detail">${r.breakdown}</div>
                        </div>
                    </li>
                `;
            }).join('');
        }
    }

    renderWildShape(state) {
        const ws = state.spells.wildShape;
        const banner = document.getElementById('wildshape-active-banner');
        const roster = document.getElementById('wildshape-roster');

        // Active-form banner
        if (banner) {
            if (ws.activeForm) {
                const beast = BEASTS_BY_ID[ws.activeForm];
                const hpPct = Math.max(0, (ws.beastCurrentHp / (ws.beastMaxHp || 1)) * 100);
                const slotButtons = Object.keys(state.spells.slots).sort((a, b) => +a - +b).map(level => {
                    const slot = state.spells.slots[level];
                    const remaining = slot.total - (slot.spent?.length || 0);
                    const disabled = remaining <= 0 ? 'disabled' : '';
                    return `<button class="btn-small moon-heal-btn" data-action="moon-heal" data-level="${level}" ${disabled}>L${level} → ${level}d8 <span class="slot-remaining">(${remaining})</span></button>`;
                }).join('');

                banner.hidden = false;
                banner.innerHTML = `
                    <div class="wildshape-banner-top">
                        <div>
                            <div class="wildshape-banner-eyebrow">Currently Wild-Shaped</div>
                            <div class="wildshape-banner-name">${beast.name} <span class="cr-tag">CR ${beast.cr}</span></div>
                        </div>
                        <button class="btn-primary" data-action="revert-wildshape">Revert to Samri</button>
                    </div>

                    <div class="wildshape-banner-hp">
                        <div class="wildshape-hp-numbers">
                            <span class="hp-current">${ws.beastCurrentHp}</span>
                            <span class="hp-sep">/</span>
                            <span class="hp-max">${ws.beastMaxHp}</span>
                            <span class="hp-label">HP in form</span>
                        </div>
                        <div class="hp-bar">
                            <div class="hp-fill" style="width:${hpPct}%"></div>
                        </div>
                        <div class="wildshape-hp-controls">
                            <button class="hp-btn damage" data-action="beast-hp" data-amount="-10">-10</button>
                            <button class="hp-btn damage" data-action="beast-hp" data-amount="-5">-5</button>
                            <button class="hp-btn damage" data-action="beast-hp" data-amount="-1">-1</button>
                            <button class="hp-btn"        data-action="beast-hp" data-amount="1">+1</button>
                            <button class="hp-btn"        data-action="beast-hp" data-amount="5">+5</button>
                            <button class="hp-btn"        data-action="beast-hp" data-amount="10">+10</button>
                        </div>
                    </div>

                    <div class="wildshape-banner-moonheal">
                        <div class="moon-heal-label">Moon Druid heal (bonus action, spend a slot):</div>
                        <div class="moon-heal-buttons">${slotButtons}</div>
                    </div>

                    <div class="wildshape-banner-attacks">
                        ${beast.attacks.map(a => this.renderBeastAttack(a)).join('')}
                    </div>
                    ${beast.traits.length ? `<ul class="wildshape-banner-traits">${beast.traits.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
                `;
            } else {
                banner.hidden = true;
                banner.innerHTML = '';
            }
        }

        // Beast roster
        if (!roster) return;
        const crToShow = this.crFilter === 'all' ? CR_ORDER : [this.crFilter];
        roster.innerHTML = crToShow.map(cr => {
            const group = BEASTS_GROUPED[cr];
            if (!group || group.length === 0) return '';
            return `
                <div class="beast-cr-group">
                    <div class="beast-cr-header">CR ${cr}</div>
                    <div class="beast-grid">
                        ${group.map(beast => this.renderBeastCard(beast, ws)).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    renderBeastCard(beast, ws) {
        const isActive = ws.activeForm === beast.id;
        const noUses = ws.current <= 0 && !ws.activeForm;
        const buttonText = isActive ? 'Active Form' : (noUses ? 'No uses left' : 'Transform');
        const buttonClass = isActive ? 'beast-transform-btn active' : (noUses ? 'beast-transform-btn disabled' : 'beast-transform-btn');
        const btnDisabled = noUses && !isActive ? 'disabled' : '';

        return `
            <div class="beast-card ${isActive ? 'active' : ''}" data-beast-id="${beast.id}">
                <div class="beast-card-header">
                    <div>
                        <div class="beast-name">${beast.name}${beast.primalStrike ? ' <span class="primal-strike">Primal Strike!</span>' : ''}</div>
                        <div class="beast-sub">${beast.size} beast</div>
                    </div>
                    <div class="beast-cr-badge">CR ${beast.cr}</div>
                </div>

                <div class="beast-stat-grid">
                    <div class="beast-stat"><span class="stat-label">AC</span><span class="stat-value">${beast.ac}</span></div>
                    <div class="beast-stat"><span class="stat-label">HP</span><span class="stat-value">${beast.hp}</span></div>
                    <div class="beast-stat"><span class="stat-label">Speed</span><span class="stat-value small">${beast.speed}</span></div>
                    <div class="beast-stat"><span class="stat-label">STR</span><span class="stat-value">${beast.str}</span></div>
                    <div class="beast-stat"><span class="stat-label">DEX</span><span class="stat-value">${beast.dex}</span></div>
                    <div class="beast-stat"><span class="stat-label">CON</span><span class="stat-value">${beast.con}</span></div>
                </div>

                <div class="beast-senses">${beast.senses}</div>

                ${beast.traits.length ? `
                    <ul class="beast-traits">
                        ${beast.traits.map(t => `<li>${t}</li>`).join('')}
                    </ul>
                ` : ''}

                <div class="beast-attacks">
                    ${beast.attacks.map(a => this.renderBeastAttack(a)).join('')}
                </div>

                <button class="${buttonClass}" data-action="transform" data-beast-id="${beast.id}" ${btnDisabled}>${buttonText}</button>
            </div>
        `;
    }

    renderBeastAttack(attack) {
        const toHitStr = attack.toHit >= 0 ? `+${attack.toHit}` : `${attack.toHit}`;
        const attackFormula = `1d20+${attack.toHit}`;
        return `
            <div class="beast-attack">
                <div class="beast-attack-row">
                    <div class="beast-attack-name">${attack.name}</div>
                    <div class="beast-attack-meta">${toHitStr} • ${attack.reach}</div>
                </div>
                <div class="beast-attack-row">
                    <button class="attack-roll-btn attack-roll-hit" data-action="roll-attack"
                            data-formula="${attackFormula}"
                            data-label="${attack.name} attack">
                        Attack (${toHitStr})
                    </button>
                    <button class="attack-roll-btn attack-roll-dmg" data-action="roll-attack"
                            data-formula="${attack.damage}"
                            data-label="${attack.name} damage">
                        ${attack.damage} ${attack.damageType}
                    </button>
                </div>
                ${attack.note ? `<div class="beast-attack-note">${attack.note}</div>` : ''}
            </div>
        `;
    }

    renderDashboard(state) {
        // Render compact party view
        const dashboardParty = document.getElementById('dashboard-party');
        if (dashboardParty) {
            const sortedParty = [...state.party].sort((a, b) => {
                if (a.present && !b.present) return -1;
                if (!a.present && b.present) return 1;
                return 0;
            });

            dashboardParty.innerHTML = sortedParty.map(character => {
                const hpPercent = (character.currentHp / character.maxHp) * 100;
                const lowHp = hpPercent < 30;
                
                return `
                    <div class="dashboard-party-card ${lowHp ? 'low-hp' : ''} ${!character.present ? 'absent' : ''}" 
                         data-character-id="${character.id}" 
                         data-nav="party">
                        <div class="dashboard-party-name">${character.name}</div>
                        <div class="dashboard-party-class">${character.ancestry} ${character.class}</div>
                        <div class="dashboard-party-stats">
                            <span>Lv.${character.level}</span>
                            <span>AC ${character.ac}</span>
                            <span class="dashboard-party-hp">${character.currentHp}/${character.maxHp} HP</span>
                        </div>
                        <div class="dashboard-hp-bar-compact">
                            <div class="dashboard-hp-fill-compact" style="width: ${hpPercent}%"></div>
                        </div>
                    </div>
                `;
            }).join('');

            // Add click handlers to party cards
            dashboardParty.querySelectorAll('.dashboard-party-card').forEach(card => {
                card.addEventListener('click', () => {
                    const targetTab = card.dataset.nav;
                    this.switchToTab(targetTab);
                });
            });
        }

        // Render quick stats
        const dashboardStats = document.getElementById('dashboard-stats');
        if (dashboardStats) {
            const presentCount = state.party.filter(c => c.present).length;
            const totalGold = state.wealth.gold + (state.wealth.silver / 10) + (state.wealth.copper / 100);
            const activeQuests = state.lore.quests.filter(q => q.status === 'active').length;
            
            dashboardStats.innerHTML = `
                <div class="dashboard-stat-item">
                    <div class="dashboard-stat-label">Present</div>
                    <div class="dashboard-stat-value">${presentCount}/${state.party.length}</div>
                </div>
                <div class="dashboard-stat-item">
                    <div class="dashboard-stat-label">Total Gold</div>
                    <div class="dashboard-stat-value">${Math.floor(totalGold)}</div>
                </div>
                <div class="dashboard-stat-item">
                    <div class="dashboard-stat-label">Active Quests</div>
                    <div class="dashboard-stat-value">${activeQuests}</div>
                </div>
            `;
        }

        // Render recent sessions
        const dashboardSessions = document.getElementById('dashboard-sessions');
        if (dashboardSessions) {
            const recentSessions = [...state.lore.sessions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 5);

            if (recentSessions.length === 0) {
                dashboardSessions.innerHTML = '<div style="color: var(--text-muted); font-style: italic; padding: 10px;">No sessions yet</div>';
            } else {
                dashboardSessions.innerHTML = recentSessions.map(session => {
                    const date = new Date(session.date);
                    return `
                        <div class="dashboard-session-item" data-nav="lore">
                            <div class="dashboard-session-title">${session.title}</div>
                            <div class="dashboard-session-date">${date.toLocaleDateString()}</div>
                            <div class="dashboard-session-summary">${session.summary}</div>
                        </div>
                    `;
                }).join('');

                dashboardSessions.querySelectorAll('.dashboard-session-item').forEach(item => {
                    item.addEventListener('click', () => {
                        this.switchToTab(item.dataset.nav);
                    });
                });
            }
        }

        // Render active quests
        const dashboardQuests = document.getElementById('dashboard-quests');
        if (dashboardQuests) {
            const activeQuests = state.lore.quests
                .filter(q => q.status === 'active')
                .slice(0, 5);

            if (activeQuests.length === 0) {
                dashboardQuests.innerHTML = '<div style="color: var(--text-muted); font-style: italic; padding: 10px;">No active quests</div>';
            } else {
                dashboardQuests.innerHTML = activeQuests.map(quest => {
                    return `
                        <div class="dashboard-quest-item ${quest.status}" data-nav="lore">
                            <div class="dashboard-quest-title">
                                ${quest.title}
                                <span class="dashboard-quest-status ${quest.status}">${quest.status}</span>
                            </div>
                            <div class="dashboard-quest-description">${quest.description}</div>
                        </div>
                    `;
                }).join('');

                dashboardQuests.querySelectorAll('.dashboard-quest-item').forEach(item => {
                    item.addEventListener('click', () => {
                        this.switchToTab(item.dataset.nav);
                    });
                });
            }
        }

        // Render party wealth
        const dashboardWealth = document.getElementById('dashboard-wealth');
        if (dashboardWealth) {
            dashboardWealth.innerHTML = `
                <div class="dashboard-wealth-item">
                    <span class="dashboard-wealth-label">Gold</span>
                    <span class="dashboard-wealth-value">${state.wealth.gold}</span>
                </div>
                <div class="dashboard-wealth-item">
                    <span class="dashboard-wealth-label">Silver</span>
                    <span class="dashboard-wealth-value">${state.wealth.silver}</span>
                </div>
                <div class="dashboard-wealth-item">
                    <span class="dashboard-wealth-label">Copper</span>
                    <span class="dashboard-wealth-value">${state.wealth.copper}</span>
                </div>
            `;
        }

        // Add click handler to map
        const dashboardMap = document.querySelector('.dashboard-map-container');
        if (dashboardMap) {
            dashboardMap.addEventListener('click', () => {
                this.switchToTab('maps');
            });
        }

        // Add click handlers to dashboard links
        document.querySelectorAll('.dashboard-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetTab = link.dataset.nav;
                if (targetTab) {
                    this.switchToTab(targetTab);
                }
            });
        });
    }

    switchToTab(tabName) {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');

        tabButtons.forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        tabPanels.forEach(panel => {
            if (panel.id === `${tabName}-tab`) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });

        this.currentTab = tabName;
        this.render(stateManager.getState());
    }

    renderParty(state) {
        const partyCards = document.getElementById('party-cards');
        const presenceCount = document.getElementById('presence-count');
        
        if (!partyCards) return;

        // Update presence counter
        const presentCount = state.party.filter(c => c.present).length;
        presenceCount.textContent = `${presentCount} of ${state.party.length} adventurers present`;

        // Sort party: present members first, then absent members
        const sortedParty = [...state.party].sort((a, b) => {
            if (a.present && !b.present) return -1;
            if (!a.present && b.present) return 1;
            return 0;
        });

        // Render character cards
        partyCards.innerHTML = sortedParty.map(character => {
            const hpPercent = (character.currentHp / character.maxHp) * 100;
            const lowHp = hpPercent < 30;
            
            return `
                <div class="character-card ${lowHp ? 'low-hp' : ''} ${!character.present ? 'absent' : ''}">
                    <div class="character-header">
                        <div>
                            <div class="character-name">${character.name}</div>
                            <div class="character-class">${character.ancestry} ${character.class}</div>
                        </div>
                    </div>
                    <div class="character-stats">
                        <div class="stat-item">
                            <span class="stat-label">Level</span>
                            <span class="stat-value">${character.level}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">AC</span>
                            <span class="stat-value">${character.ac}</span>
                        </div>
                        <div class="stat-item hp-stat-item">
                            <span class="stat-label">HP</span>
                            <span class="stat-value hp-value-display">${character.currentHp}/${character.maxHp}</span>
                            <div class="hp-quick-controls">
                                <button class="hp-btn-small damage" data-character-id="${character.id}" data-amount="-1" title="Take 1 damage">-1</button>
                                <button class="hp-btn-small" data-character-id="${character.id}" data-amount="+1" title="Heal 1 HP">+1</button>
                            </div>
                        </div>
                    </div>
                    <div class="hp-bar">
                        <div class="hp-fill" style="width: ${hpPercent}%"></div>
                    </div>
                    <div class="character-flavor">${character.flavor}</div>
                    <div class="present-toggle">
                        <input type="checkbox" 
                               id="present-${character.id}" 
                               class="presence-checkbox" 
                               data-character-id="${character.id}"
                               ${character.present ? 'checked' : ''}>
                        <label for="present-${character.id}">Present tonight</label>
                    </div>
                </div>
            `;
        }).join('');

        // Add HP control handlers to character cards
        partyCards.querySelectorAll('.hp-btn-small').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const characterId = btn.dataset.characterId;
                const amount = parseInt(btn.dataset.amount);
                stateManager.updateHP(characterId, amount);
                
                // Also update combat tracker if character is in combat
                const state = stateManager.getState();
                const combatant = state.combat.combatants.find(c => c.characterId === characterId);
                if (combatant) {
                    stateManager.updateCombatantHP(combatant.id, amount);
                }
            });
        });
    }

    renderInventory(state) {
        // Update wealth display
        const goldAmount = document.getElementById('gold-amount');
        const silverAmount = document.getElementById('silver-amount');
        const copperAmount = document.getElementById('copper-amount');
        
        if (goldAmount) goldAmount.textContent = state.wealth.gold;
        if (silverAmount) silverAmount.textContent = state.wealth.silver;
        if (copperAmount) copperAmount.textContent = state.wealth.copper;

        // Render loot log
        const lootLogList = document.getElementById('loot-log-list');
        if (lootLogList) {
            lootLogList.innerHTML = state.lootLog.map(entry => `
                <div class="loot-entry">
                    <button class="loot-entry-delete" data-entry-id="${entry.id}">&times;</button>
                    <div class="loot-entry-header">${entry.session}</div>
                    <div class="loot-entry-description">${entry.description}</div>
                </div>
            `).join('');

            // Add delete handlers
            lootLogList.querySelectorAll('.loot-entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    stateManager.removeLootEntry(btn.dataset.entryId);
                });
            });
        }

        // Render character inventories
        const charInventories = document.getElementById('character-inventories');
        const charFilter = document.getElementById('char-filter');
        const categoryFilter = document.getElementById('category-filter');
        
        if (!charInventories) return;

        // Update character filter
        if (charFilter) {
            const currentValue = charFilter.value;
            charFilter.innerHTML = '<option value="">All Characters</option>';
            state.party.forEach(char => {
                const option = document.createElement('option');
                option.value = char.id;
                option.textContent = char.name;
                if (option.value === currentValue) option.selected = true;
                charFilter.appendChild(option);
            });
        }

        const selectedChar = charFilter?.value || '';
        const selectedCategory = categoryFilter?.value || '';

        charInventories.innerHTML = state.party
            .filter(char => !selectedChar || char.id === selectedChar)
            .map(character => {
                const items = (state.inventory[character.id] || [])
                    .filter(item => !selectedCategory || item.category === selectedCategory);

                if (items.length === 0 && selectedChar) return '';

                return `
                    <div class="character-inventory">
                        <div class="character-inventory-header">
                            <div class="character-inventory-name">${character.name}</div>
                            <button class="btn-small" data-action="add-item" data-character-id="${character.id}">Add Item</button>
                        </div>
                        <div class="items-list">
                            ${items.map(item => `
                                <div class="item-entry">
                                    <div class="item-info">
                                        <div class="item-name">${item.name}</div>
                                        <div class="item-category">${item.category}</div>
                                        ${item.description ? `<div class="item-description">${item.description}</div>` : ''}
                                    </div>
                                    <button class="item-delete" data-character-id="${character.id}" data-item-id="${item.id}">Remove</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }).join('');

        // Add item delete handlers
        charInventories.querySelectorAll('.item-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                stateManager.removeItem(btn.dataset.characterId, btn.dataset.itemId);
            });
        });
    }

    renderCombat(state) {
        // Initialize combatants from party if empty
        if (state.combat.combatants.length === 0 && this.currentTab === 'combat') {
            state.party.filter(c => c.present).forEach(char => {
                stateManager.addCombatant({
                    name: char.name,
                    maxHp: char.maxHp,
                    currentHp: char.currentHp,
                    ac: char.ac,
                    initiative: 10, // Default initiative
                    isEnemy: false,
                    characterId: char.id
                });
            });
        }

        // Update round counter
        const roundNumber = document.getElementById('round-number');
        if (roundNumber) {
            roundNumber.textContent = state.combat.round;
        }

        // Update current turn display
        const currentTurnDisplay = document.getElementById('current-turn-display');
        if (currentTurnDisplay && state.combat.combatants.length > 0) {
            const currentCombatant = state.combat.combatants[state.combat.currentTurn];
            if (currentCombatant) {
                currentTurnDisplay.textContent = `It's ${currentCombatant.name}'s turn!`;
            } else {
                currentTurnDisplay.textContent = 'No active turn';
            }
        }

        // Render initiative list with turn highlighting and health bars
        const initiativeList = document.getElementById('initiative-list');
        if (initiativeList) {
            initiativeList.innerHTML = state.combat.combatants.map((combatant, index) => {
                const hpPercent = (combatant.currentHp / combatant.maxHp) * 100;
                const isDown = combatant.currentHp <= 0;
                const lowHp = hpPercent < 30 && !isDown;
                const isAlly = !combatant.isEnemy;
                const isCurrentTurn = index === state.combat.currentTurn;
                const isCritical = hpPercent < 25 && !isDown && isAlly;

                // Common conditions for quick toggle
                const commonConditions = ['Blessed', 'Poisoned', 'Blinded', 'Stunned', 'Incapacitated', 'Concentrating'];

                return `
                    <div class="initiative-entry ${isDown ? 'down' : ''} ${lowHp && isAlly ? 'low-hp' : ''} ${isCurrentTurn ? 'current-turn' : ''} ${isCritical ? 'critical-hp' : ''}" 
                         data-combatant-id="${combatant.id}">
                        <div class="initiative-info">
                            <div class="initiative-name">
                                ${isCurrentTurn ? '▶ ' : ''}${combatant.name} ${isDown ? '💀' : ''}
                                ${isCurrentTurn ? '<span class="turn-indicator">ACTIVE TURN</span>' : ''}
                            </div>
                            <div class="initiative-stats">
                                AC: ${combatant.ac} | 
                                <span class="initiative-hp">HP: ${combatant.currentHp}/${combatant.maxHp}</span>
                            </div>
                            <div class="initiative-hp-bar">
                                <div class="initiative-hp-fill" style="width: ${hpPercent}%"></div>
                            </div>
                            ${combatant.conditions.length > 0 ? `
                                <div class="initiative-conditions">
                                    ${combatant.conditions.map(c => `<span class="condition-tag">${c}</span>`).join('')}
                                </div>
                            ` : ''}
                            <div class="condition-buttons">
                                ${commonConditions.map(condition => {
                                    const isActive = combatant.conditions.includes(condition);
                                    return `<button class="condition-btn ${isActive ? 'active' : ''}" 
                                                   data-combatant-id="${combatant.id}" 
                                                   data-condition="${condition}"
                                                   title="${condition}">${condition.substring(0, 2)}</button>`;
                                }).join('')}
                            </div>
                        </div>
                        <div class="hp-controls">
                            <button class="hp-btn damage" data-combatant-id="${combatant.id}" data-amount="-5">-5</button>
                            <button class="hp-btn damage" data-combatant-id="${combatant.id}" data-amount="-1">-1</button>
                            <button class="hp-btn" data-combatant-id="${combatant.id}" data-amount="+1">+1</button>
                            <button class="hp-btn" data-combatant-id="${combatant.id}" data-amount="+5">+5</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Render injured allies (top 2-3 most injured)
        const injuredList = document.getElementById('injured-allies');
        if (injuredList) {
            const injuredAllies = state.combat.combatants
                .filter(c => !c.isEnemy && c.currentHp > 0)
                .map(c => ({
                    ...c,
                    hpPercent: (c.currentHp / c.maxHp) * 100
                }))
                .sort((a, b) => a.hpPercent - b.hpPercent)
                .slice(0, 3);  // Show top 3 most injured

            if (injuredAllies.length === 0) {
                injuredList.innerHTML = '<div style="color: var(--text-muted); font-style: italic; padding: 10px;">All allies are healthy!</div>';
            } else {
                injuredList.innerHTML = injuredAllies.map(ally => {
                    const isCritical = ally.hpPercent < 25;
                    const hpPercent = Math.round(ally.hpPercent);
                    return `
                        <div class="injured-entry ${isCritical ? 'critical' : ''}">
                            <div class="injured-name">
                                ${ally.name}
                                ${isCritical ? '<span class="critical-warning">⚠ CRITICAL</span>' : ''}
                            </div>
                            <div class="injured-hp">${ally.currentHp}/${ally.maxHp} HP (${hpPercent}%)</div>
                            <div class="injured-hp-bar">
                                <div class="injured-hp-fill" style="width: ${ally.hpPercent}%"></div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        // Render battlefield zones
        const zones = ['frontline', 'mid', 'backline'];
        zones.forEach(zoneName => {
            const zoneContent = document.getElementById(`zone-${zoneName}`);
            if (zoneContent) {
                const combatantsInZone = state.combat.combatants.filter(c => c.zone === zoneName);
                zoneContent.innerHTML = combatantsInZone.map(combatant => {
                    const isDown = combatant.currentHp <= 0;
                    return `
                        <div class="combatant-token ${combatant.isEnemy ? 'enemy' : ''} ${isDown ? 'down' : ''}" 
                             draggable="true"
                             data-combatant-id="${combatant.id}">
                            <div class="token-name">${combatant.name} ${isDown ? '💀' : ''}</div>
                            <div class="token-hp">${combatant.currentHp}/${combatant.maxHp}</div>
                        </div>
                    `;
                }).join('');

                // Set up drag and drop
                zoneContent.querySelectorAll('.combatant-token').forEach(token => {
                    token.addEventListener('dragstart', (e) => {
                        e.dataTransfer.setData('combatant-id', token.dataset.combatantId);
                        token.classList.add('dragging');
                    });

                    token.addEventListener('dragend', () => {
                        token.classList.remove('dragging');
                    });
                });
            }
        });

        // Set up zone drop targets
        document.querySelectorAll('.zone').forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                zone.style.borderColor = 'var(--accent-light)';
            });

            zone.addEventListener('dragleave', () => {
                zone.style.borderColor = 'var(--border)';
            });

            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                const combatantId = e.dataTransfer.getData('combatant-id');
                const zoneName = zone.dataset.zone;
                stateManager.updateCombatantZone(combatantId, zoneName);
                zone.style.borderColor = 'var(--border)';
            });
        });
    }

    renderSpells(state) {
        // Render spell slots
        const spellSlotsContainer = document.getElementById('spell-slots');
        if (spellSlotsContainer) {
            spellSlotsContainer.innerHTML = Object.keys(state.spells.slots)
                .sort((a, b) => parseInt(a) - parseInt(b))
                .map(level => {
                    const levelData = state.spells.slots[level];
                    const spent = levelData.spent || [];
                    const total = levelData.total;
                    const remaining = total - spent.length;

                    return `
                        <div class="spell-level-row">
                            <div class="spell-level-header">
                                <span class="spell-level-title">Level ${level}</span>
                                <span class="spell-level-count">${remaining} / ${total} remaining</span>
                            </div>
                            <div class="spell-slots">
                                ${Array.from({ length: total }, (_, i) => `
                                    <div class="spell-slot ${spent.includes(i) ? 'spent' : ''}"
                                         data-level="${level}"
                                         data-slot-index="${i}">
                                        ${spent.includes(i) ? '✕' : '✓'}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('');
        }

        // Render Wild Shape
        const wildShapeCurrent = document.getElementById('wildshape-current');
        const wildShapeMax = document.getElementById('wildshape-max');
        if (wildShapeCurrent) wildShapeCurrent.textContent = state.spells.wildShape.current;
        if (wildShapeMax) wildShapeMax.textContent = state.spells.wildShape.max;

        // Render prepared spells
        const preparedSpells = document.getElementById('prepared-spells');
        const spellSearch = document.getElementById('spell-search');
        if (preparedSpells) {
            const searchTerm = spellSearch?.value.toLowerCase() || '';
            const filteredSpells = state.spells.prepared.filter(spell => {
                if (!searchTerm) return true;
                const nameMatch = spell.name.toLowerCase().includes(searchTerm);
                const tagMatch = spell.tags.some(tag => tag.toLowerCase().includes(searchTerm));
                return nameMatch || tagMatch;
            });

            preparedSpells.innerHTML = filteredSpells.map(spell => `
                <div class="spell-card">
                    <div class="spell-header">
                        <div class="spell-name">${spell.name}</div>
                        <div class="spell-level-badge">Level ${spell.level}</div>
                    </div>
                    <div class="spell-meta">
                        <span><strong>School:</strong> ${spell.school}</span>
                        <span><strong>Range:</strong> ${spell.range}</span>
                        <span><strong>Casting Time:</strong> ${spell.castingTime}</span>
                    </div>
                    <div class="spell-description">${spell.description}</div>
                    <div class="spell-tags">
                        ${spell.tags.map(tag => `<span class="spell-tag">${tag}</span>`).join('')}
                    </div>
                </div>
            `).join('');
        }
    }

    renderLore(state) {
        // Render sessions
        const sessionsList = document.getElementById('sessions-list');
        if (sessionsList) {
            sessionsList.innerHTML = state.lore.sessions.map(session => {
                const date = new Date(session.date);
                const keyEvents = session.keyEvents || [];
                return `
                    <div class="session-entry">
                        <button class="entry-delete" data-type="session" data-id="${session.id}">&times;</button>
                        <div class="entry-header">
                            <div>
                                <div class="entry-title">${session.title}</div>
                                <div class="entry-date">${date.toLocaleDateString()}</div>
                            </div>
                        </div>
                        <div class="entry-content">${session.summary}</div>
                        ${keyEvents.length > 0 ? `
                            <div class="key-events-list">
                                <strong>Key Events:</strong>
                                <ul>
                                    ${keyEvents.map(event => `<li>${event}</li>`).join('')}
                                </ul>
                            </div>
                        ` : ''}
                        ${session.notes ? `<div class="entry-content" style="font-style: italic; margin-top: 10px;">${session.notes}</div>` : ''}
                    </div>
                `;
            }).join('');

            // Add delete handlers
            sessionsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this session?')) {
                        stateManager.removeSession(btn.dataset.id);
                    }
                });
            });
        }

        // Render timeline
        const timelineList = document.getElementById('timeline-list');
        if (timelineList) {
            timelineList.innerHTML = state.lore.timeline.map(event => {
                const date = new Date(event.date);
                return `
                    <div class="timeline-entry">
                        <button class="entry-delete" data-type="timeline" data-id="${event.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${event.title}</div>
                            <div class="entry-date">${date.toLocaleDateString()}</div>
                        </div>
                        <div class="entry-content">${event.description}</div>
                    </div>
                `;
            }).join('');

            timelineList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this event?')) {
                        stateManager.removeTimelineEvent(btn.dataset.id);
                    }
                });
            });
        }

        // Render NPCs
        const npcsList = document.getElementById('npcs-list');
        if (npcsList) {
            npcsList.innerHTML = state.lore.npcs.map(npc => {
                return `
                    <div class="npc-entry">
                        <button class="entry-delete" data-type="npc" data-id="${npc.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${npc.name}</div>
                        </div>
                        <div class="entry-meta">
                            ${npc.role ? `<span class="meta-tag">${npc.role}</span>` : ''}
                            ${npc.location ? `<span class="meta-tag">${npc.location}</span>` : ''}
                        </div>
                        ${npc.description ? `<div class="entry-content">${npc.description}</div>` : ''}
                        ${npc.notes ? `<div class="entry-content" style="font-style: italic; margin-top: 10px; color: var(--text-muted);">${npc.notes}</div>` : ''}
                    </div>
                `;
            }).join('');

            npcsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this NPC?')) {
                        stateManager.removeNPC(btn.dataset.id);
                    }
                });
            });
        }

        // Render locations
        const locationsList = document.getElementById('locations-list');
        if (locationsList) {
            locationsList.innerHTML = state.lore.locations.map(location => {
                return `
                    <div class="location-entry">
                        <button class="entry-delete" data-type="location" data-id="${location.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${location.name}</div>
                            ${location.type ? `<span class="meta-tag">${location.type}</span>` : ''}
                        </div>
                        <div class="entry-content">${location.description}</div>
                        ${location.features ? `
                            <div class="entry-content" style="margin-top: 10px;">
                                <strong>Notable Features:</strong> ${location.features}
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');

            locationsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this location?')) {
                        stateManager.removeLocation(btn.dataset.id);
                    }
                });
            });
        }

        // Render quests
        const questsList = document.getElementById('quests-list');
        if (questsList) {
            questsList.innerHTML = state.lore.quests.map(quest => {
                const objectives = quest.objectives ? quest.objectives.split('\n').filter(o => o.trim()) : [];
                return `
                    <div class="quest-entry">
                        <button class="entry-delete" data-type="quest" data-id="${quest.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${quest.title}</div>
                            <span class="quest-status ${quest.status}">${quest.status}</span>
                        </div>
                        <div class="entry-content">${quest.description}</div>
                        ${objectives.length > 0 ? `
                            <div class="key-events-list" style="margin-top: 10px;">
                                <strong>Objectives:</strong>
                                <ul>
                                    ${objectives.map(obj => `<li>${obj}</li>`).join('')}
                                </ul>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');

            questsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this quest?')) {
                        stateManager.removeQuest(btn.dataset.id);
                    }
                });
            });
        }
    }

    renderKeep(state) {
        // Render rooms
        const roomsList = document.getElementById('rooms-list');
        if (roomsList) {
            roomsList.innerHTML = state.keep.rooms.map(room => {
                return `
                    <div class="room-entry">
                        <button class="entry-delete" data-type="room" data-id="${room.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${room.name}</div>
                            ${room.type ? `<span class="meta-tag">${room.type}</span>` : ''}
                        </div>
                        <div class="entry-content">${room.description}</div>
                        ${room.contents ? `
                            <div class="entry-content" style="margin-top: 10px;">
                                <strong>Contents:</strong> ${room.contents}
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');

            roomsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this room?')) {
                        stateManager.removeRoom(btn.dataset.id);
                    }
                });
            });
        }

        // Render features
        const featuresList = document.getElementById('features-list');
        if (featuresList) {
            featuresList.innerHTML = state.keep.features.map(feature => {
                return `
                    <div class="feature-entry">
                        <button class="entry-delete" data-type="feature" data-id="${feature.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${feature.name}</div>
                            ${feature.location ? `<span class="meta-tag">${feature.location}</span>` : ''}
                        </div>
                        <div class="entry-content">${feature.description}</div>
                    </div>
                `;
            }).join('');

            featuresList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this feature?')) {
                        stateManager.removeFeature(btn.dataset.id);
                    }
                });
            });
        }

        // Render stored items
        const storedItemsList = document.getElementById('stored-items-list');
        if (storedItemsList) {
            storedItemsList.innerHTML = state.keep.storedItems.map(item => {
                return `
                    <div class="stored-item-entry">
                        <button class="entry-delete" data-type="stored-item" data-id="${item.id}">&times;</button>
                        <div class="entry-header">
                            <div class="entry-title">${item.name} ${item.quantity > 1 ? `(${item.quantity})` : ''}</div>
                            <span class="meta-tag">${item.location}</span>
                        </div>
                        ${item.description ? `<div class="entry-content">${item.description}</div>` : ''}
                    </div>
                `;
            }).join('');

            storedItemsList.querySelectorAll('.entry-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Delete this stored item?')) {
                        stateManager.removeStoredItem(btn.dataset.id);
                    }
                });
            });
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new App());
} else {
    new App();
}

