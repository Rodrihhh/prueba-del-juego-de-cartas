 export class Enemy {
        constructor(name, health, damage, drop) {
        this.name = name;
        this.health = health;
        this.maxHealth = health; // Para futuras mejoras como barras de vida
        this.damage = damage;
        this.drop = drop; // dinero que suelta al morir
        this.statuses = []; // Aquí guardaremos los estados activos (Ej: burn, poison)
        this.effects = {
            burn: 0,
            poison: 0
        };
        }
}