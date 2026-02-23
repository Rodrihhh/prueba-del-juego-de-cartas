export class EffectsManager {
    // Función para aplicar daño inmediato y añadir estados
    static applyEffects(enemy, effects, damage) {
        enemy.health -= damage;
        
        if (effects && Array.isArray(effects)) {
            effects.forEach(eff => {
                if (eff.type === "burn") {
                    enemy.effects.burn = (enemy.effects.burn || 0) + eff.value;
                }
                if (eff.type === "poison") {
                    enemy.effects.poison = (enemy.effects.poison || 0) + eff.value;
                }
                if (eff.type === "aoe") {
                    if (window.currentEnemies) {
                        window.currentEnemies.forEach(e => {
                            if (e !== enemy) e.health -= eff.value;
                        });
                    }
                }
            });
        }
        if (enemy.health < 0) enemy.health = 0;
    }

    // NUEVA FUNCIÓN: Procesa el daño acumulado por estados (Fuego/Veneno)
    static processTurn(enemy) {
        if (!enemy || !enemy.effects) return;

        // Daño por quemadura
        if (enemy.effects.burn > 0) {
            enemy.health -= enemy.effects.burn;
            console.log(`${enemy.name} sufre ${enemy.effects.burn} por quemadura`);
            // El fuego se reduce con el tiempo
            enemy.effects.burn = Math.max(0, enemy.effects.burn - 1);
        }

        // Daño por veneno
        if (enemy.effects.poison > 0) {
            enemy.health -= enemy.effects.poison;
            console.log(`${enemy.name} sufre ${enemy.effects.poison} por veneno`);
            // El veneno suele ser permanente o reducirse más lento
        }

        if (enemy.health < 0) enemy.health = 0;
    }
}