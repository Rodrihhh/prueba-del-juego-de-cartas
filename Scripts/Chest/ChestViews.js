export class ChestView {
    constructor(chest, container) {
        this.chest = chest;
        this.container = container;
    }

    render() {
        const chestElement = document.createElement('div');
        chestElement.className = 'chest';

        chestElement.innerHTML = `
            <h3>${this.chest.name}</h3>
            <p>Click para abrir</p>
            <div class="chest-cards-container" style="display: none;"></div>
        `;

        chestElement.addEventListener("click", () => {
            this.openChest(chestElement);
        });

        this.container.appendChild(chestElement);
    }

    openChest(element) {
     if (this.isOpened) return;
    this.isOpened = true;

     const allCards = window.allCardsGlobal;
     const selectedCards = this.getThreeWeightedCards(allCards);

     const cardsContainer = document.createElement("div");
     cardsContainer.className = "chest-cards";

     let chosenCard = null;

     selectedCards.forEach(card => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <strong>${card.name}</strong>
            <p class="rarity">${card.rarity}</p>
            <p class="damage">DMG: ${card.damage}</p>
        `;
        div.addEventListener("click", () => {
            // Marcar visualmente
            cardsContainer.querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
            div.classList.add("selected");
            chosenCard = card;
        });

        cardsContainer.appendChild(div);
    });

    element.appendChild(cardsContainer);

    // Botón para elegir la carta
    // Botón para elegir la carta
    const btnSelect = document.createElement("button");
    btnSelect.textContent = "Seleccionar carta";
    
    btnSelect.addEventListener("click", () => {
        if (!chosenCard) {
            alert("Selecciona una carta primero");
            return;
        }

        // 1. Agregar la carta al deck del jugador
        this.addCardToPlayerDeck(chosenCard);

        // 2. Remover el chest del DOM (limpiamos la pantalla)
        element.remove();

        // --- NUEVO: CARTEL DE ÉXITO Y VOLVER AL MAPA ---
        const chestSuccessDiv = document.createElement("div");
        chestSuccessDiv.id = "chest-success-screen";
        chestSuccessDiv.style.position = "fixed";
        chestSuccessDiv.style.top = "50%";
        chestSuccessDiv.style.left = "50%";
        chestSuccessDiv.style.transform = "translate(-50%, -50%)";
        chestSuccessDiv.style.backgroundColor = "white";
        chestSuccessDiv.style.padding = "40px";
        chestSuccessDiv.style.border = "4px solid #ff9800"; // Borde naranja (cofre)
        chestSuccessDiv.style.borderRadius = "10px";
        chestSuccessDiv.style.textAlign = "center";
        chestSuccessDiv.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";
        chestSuccessDiv.style.zIndex = "1000";

        chestSuccessDiv.innerHTML = `
            <h2 style="color: #ff9800; font-size: 30px; margin-top: 0;">¡Nueva Carta Conseguida!</h2>
            <p style="font-size: 18px;">Has añadido <strong>${chosenCard.name}</strong> a tu mazo.</p>
        `;

        // Crear el botón de volver al mapa
        const btnReturnMap = document.createElement("button");
        btnReturnMap.textContent = "Volver al Mapa";
        btnReturnMap.style.marginTop = "20px";
        btnReturnMap.style.padding = "10px 20px";
        btnReturnMap.style.fontSize = "16px";
        btnReturnMap.style.cursor = "pointer";
        btnReturnMap.style.backgroundColor = "#007bff";
        btnReturnMap.style.color = "white";
        btnReturnMap.style.border = "none";
        btnReturnMap.style.borderRadius = "5px";

        // Lógica del botón: Borrar el cartel y renderizar el mapa
        btnReturnMap.addEventListener("click", () => {
            chestSuccessDiv.remove(); // Borra el cartel
            
            // Usamos la variable global del mapa que creamos en el paso anterior
            if (window.vistaMapaGlobal) {
                window.vistaMapaGlobal.render(); 
            }
        });

        chestSuccessDiv.appendChild(btnReturnMap);
        document.body.appendChild(chestSuccessDiv);
    });

    element.appendChild(btnSelect);

    element.appendChild(btnSelect);
}


    getThreeWeightedCards(allCards) {
        const weightedPool = [];

        const rarityWeights = {
            "Común": 60,
            "Rara": 25,
            "Épica": 10,
            "Legendaria": 5,
            "Mistica": 1,
            "Event": 0

        };

        this.chest.cards.forEach(cardId => {
            const card = allCards[cardId - 1];
            if (!card) return;

            const weight = rarityWeights[card.rarity] || 1;

            for (let i = 0; i < weight; i++) {
                weightedPool.push(card);
            }
        });

        const result = [];
        for (let i = 0; i < 3; i++) {
            const randomIndex = Math.floor(Math.random() * weightedPool.length);
            result.push(weightedPool[randomIndex]);
        }

        return result;
    }

    async addCardToPlayerDeck(card) {
    if (!window.selectedPlayer) {
        alert("Selecciona un jugador primero");
        return;
    }

    const { CardsSpecial } = await import("../Cards/CardsSpecial.js");

    const newCard = new CardsSpecial(
        card.name,
        card.rarity,
        card.damage,
        window.selectedPlayer.name
    );

    window.selectedPlayer.cards.push(newCard);

    console.log(`Carta "${card.name}" añadida al deck de ${window.selectedPlayer.name}`);
    console.table("Deck actual:", window.selectedPlayer.cards);
    
}

}
