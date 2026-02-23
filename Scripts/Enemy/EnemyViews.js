import { EffectsManager } from "../Cards/effects.js";

export class EnemyViews {
    constructor(enemy, container) {
        this.enemy = enemy;
        this.container = container;
        this.element = null;
    }

    render() {
        const enemyDiv = document.createElement("div");
        enemyDiv.className = "enemy-card";
        enemyDiv.innerHTML = `
            <h3>${this.enemy.name}</h3>
            <p class="hp">Vida: ${this.enemy.health}</p>
            <p>Atk: ${this.enemy.damage}</p>
            <div class="enemy-status-icons"></div>
        `;

        enemyDiv.addEventListener('dragover', (e) => e.preventDefault());

        enemyDiv.addEventListener('drop', (e) => {
            e.preventDefault();
            
            // Extraer datos del drag & drop
            const damage = parseInt(e.dataTransfer.getData('cardDamage')) || 0;
            const effectsRaw = e.dataTransfer.getData('cardEffects');
            const cardId = e.dataTransfer.getData('cardId');
            
            let effects = [];
            try {
                effects = JSON.parse(effectsRaw || "[]");
            } catch (err) {
                console.error("Error al procesar efectos de la carta:", err);
            }

            // LLAMADA CORREGIDA
            EffectsManager.applyEffects(this.enemy, effects, damage);

            // Eliminar la carta física
            const cardEl = document.getElementById(cardId);
            if (cardEl) cardEl.remove();

            this.updateUI();

            // Actualizar todas las barras de vida
            if (window.currentEnemyViews) {
                window.currentEnemyViews.forEach(view => view.updateUI());
            }

            // Notificar fin de acción del jugador
            window.dispatchEvent(new CustomEvent('playerUsedCard'));
        });

        this.element = enemyDiv;
        this.container.appendChild(enemyDiv);
        this.updateUI();
    }

    updateUI() {
        if (!this.element) return;
        const hpText = this.element.querySelector('.hp');
        const iconsDiv = this.element.querySelector('.enemy-status-icons');

        hpText.textContent = `Vida: ${this.enemy.health}`;
        
        let statusHtml = "";
        if (this.enemy.effects?.burn > 0) statusHtml += `🔥${this.enemy.effects.burn} `;
        if (this.enemy.effects?.poison > 0) statusHtml += `☠️${this.enemy.effects.poison} `;
        iconsDiv.innerHTML = statusHtml;

        if (this.enemy.health <= 0) {
            this.element.style.opacity = "0.5";
            this.element.style.filter = "grayscale(1)";
            this.element.style.pointerEvents = "none";
            hpText.textContent = "DERROTADO";
        }
    }
}