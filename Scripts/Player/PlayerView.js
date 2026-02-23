import { CardsView } from "../Cards/CardsViews.js";

export class PlayerView {
    constructor(player, constainer) {
        this.player = player;
        this.constainer = constainer;
    }
    

    renderPlayerInfo() {
        const playerInfo = this.constainer || document.getElementById("player-info");
        
        if (!playerInfo) {
            console.warn("PlayerView.renderPlayerInfo: container element not found");
            return;
        }
        
        const card = document.createElement('div');
        card.id = this.player.name.toLowerCase() + "-card";
        card.innerHTML = `
            <h2>${this.player.name}</h2>
            <p>${this.player.description}</p>
            <p>${this.player.pasivas}</p>
            <p>Salud: ${this.player.health}</p>
            <p>Cartas iniciales: ${this.player.deckStartCount}</p>
    
        `;


        playerInfo.appendChild(card);

        // Attach click handler to show starting deck under this player card
        // Attach click handler to show starting deck under this player card
        card.addEventListener('click', (e) => {
            // 1. Evitamos que hacer clic en el texto de las cartas cierre la ventana por accidente
            if (e.target.closest('.deck-start-container')) return;

            const existingDeck = card.querySelector('.deck-start-container');

            // 2. Cerramos las listas de los DEMÁS personajes para no llenar la pantalla
            document.querySelectorAll('.deck-start-container').forEach(el => {
                if (el !== existingDeck) el.remove();
            });

            // 3. Efecto Toggle: Si ya estaba abierta, la borramos. Si no, la creamos.
            if (existingDeck) {
                existingDeck.remove(); // Desaparece
            } else {
                const cardsView = new CardsView(this.player, card);
                cardsView.renderStartDeck(); // Aparece
            }
        });
        
    }

   start(){
        const life = document.getElementById("life");
        life.textContent = `Vida: ${this.player.health}`;
        
        // Añadir esto para mostrar el oro
        const goldElement = document.getElementById("gold");
        if (goldElement) {
            goldElement.textContent = `Oro: ${this.player.gold} 💰`;
        }
        return;
    }
}