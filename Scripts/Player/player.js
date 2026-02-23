export class Player {
    constructor(name, health, description, pasivas, deckStartCount = 0, gold = 100) {
        this.name = name;
        this.health = health;
        this.description = description;
        this.pasivas = pasivas;
        this.deckStartCount = deckStartCount;
        this.cards = [];
        this.gold = 100; // Nueva propiedad para el oro del jugador
        }
    }
    
