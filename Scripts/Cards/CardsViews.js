import {CardsSpecial} from "./CardsSpecial.js";
import {PlayerView} from "../Player/PlayerView.js";
import {EnemyViews} from "../Enemy/EnemyViews.js";
import {Enemy} from "../Enemy/Enemy.js";
import { MapLogic } from "../move/move.js";
import { MoveViews } from "../move/MoveViews.js";

export class CardsView {
    constructor(player, container) {
        this.player = player;
        this.container = container;
    }

    async renderDeck() {
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        this.deckContainer = document.getElementById("cards") || document.createElement('div');
     this.deckContainer.className = 'deck-container';
        this.deckContainer.innerHTML = '';  // Limpiar contenedor

        // Si el deck está vacío, agregar las cartas iniciales
        if (this.player.cards.length === 0) {
            const deck = [];
            
            // Agregar cartas de la sección Cards
            const allCards = (jsonData && jsonData[0] && jsonData[0].Cards) ? jsonData[0].Cards : [];
            allCards.forEach(c => {
                if (c.owner === this.player.name) {
                    deck.push(new CardsSpecial(c.name, c.rarity, c.damage, c.owner));
                }
            });

            // Agregar cartas del deck_start
            const deckStarts = (jsonData && jsonData[0] && jsonData[0].deck_start) ? jsonData[0].deck_start : [];
            deckStarts.forEach(deckStart => {
                if (Array.isArray(deckStart.cards)) {
                    deckStart.cards.forEach(c => {
                        if (c.owner === this.player.name) {
                            deck.push(new CardsSpecial(c.name, c.rarity, c.damage, c.owner));
                        }
                    });
                }
            });

            // Asignar el deck inicial al jugador
            this.player.cards = deck;
        }

        // Ahora renderizar TODAS las cartas del player (iniciales + añadidas)
        const title = document.createElement('h2');
        title.textContent = `Deck de ${this.player.name} (${this.player.cards.length} cartas)`;
        this.deckContainer.appendChild(title);

        const list = document.createElement('ul');
        list.className = 'deck-list';
        // Dentro de la lógica de creación del elemento visual de la carta
        
        this.cardElement = document.createElement('div');
        this.cardElement.className = 'card';
        this.cardElement.draggable = true; // Hacer que la carta se pueda arrastrar

         this.cardElement.addEventListener('dragstart', (e) => {
         // Guardamos el daño y el ID de la carta para usarlo al soltarla
        e.dataTransfer.setData('cardDamage', this.card.damage);
         e.dataTransfer.setData('cardId', this.card.id);
         });
        
        
        this.player.cards.forEach((card, index) => {
            const li = document.createElement('li');
            li.className = 'deck-item';
            li.innerHTML = `
                <strong>${index + 1}. ${card.name}</strong>
                <span class="rarity">${card.rarity}</span>
                <span class="damage">DMG: ${card.damage}</span>
                
            `;
            
            list.appendChild(li);
        });

      const btnRemovePlayers = document.createElement("button");
      btnRemovePlayers.textContent = "Continuar";
      btnRemovePlayers.id = "remove-players";
        btnRemovePlayers.style.display = "block";
       btnRemovePlayers.style.marginTop = "10px";
       const submit = document.getElementById("submit");

    btnRemovePlayers.addEventListener("click", () => {
    const playersContainer = document.getElementById("players");
    if (playersContainer) {
        playersContainer.remove(); // Elimina todos los elementos de los players
        this.deckContainer.remove(); // Limpia el deck también
        btnRemovePlayers.remove(); // Elimina el botón después de hacer clic
        submit.remove();

        // Usamos el GameContainer para renderizar el mapa
            const containerMapa = document.getElementById("GameContainer"); 
            const mapa = new MapLogic();
            const vistaMapa = new MoveViews(mapa, containerMapa, this.player);
            window.vistaMapaGlobal = vistaMapa;
            vistaMapa.render();

        const playerView = new PlayerView(this.player, null);
        playerView.start(); // Llama al método start para mostrar la vida del jugador
       
        

        const mazo = document.getElementById("mazo");
        mazo.addEventListener("click", () => {
            let protectContainer = document.getElementById("protect-cards");

            // 1. Si no existe el contenedor, lo creamos
            if (!protectContainer) {
                protectContainer = document.createElement("div");
                protectContainer.id = "protect-cards";
                document.body.appendChild(protectContainer);
            }

            // 2. Limpiamos cualquier carta vieja que estuviera mostrándose
            protectContainer.innerHTML = '';

            // 3. Le damos estilo de ventana flotante en el centro de la pantalla
            protectContainer.style.display = "block";
            protectContainer.style.position = "absolute";
            protectContainer.style.top = "10%";
            protectContainer.style.left = "50%";
            protectContainer.style.transform = "translateX(-50%)";
            protectContainer.style.backgroundColor = "white";
            protectContainer.style.padding = "20px";
            protectContainer.style.border = "4px solid #333";
            protectContainer.style.borderRadius = "10px";
            protectContainer.style.zIndex = "2000";
            protectContainer.style.maxHeight = "80vh"; // Para que no se salga de la pantalla si hay muchas cartas
            protectContainer.style.overflowY = "auto"; // Añade barra de desplazamiento si es necesario
            protectContainer.style.minWidth = "350px";
            protectContainer.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";

            // 4. Creamos una cabecera con el Título y un botón para Cerrar
            const header = document.createElement("div");
            header.style.display = "flex";
            header.style.justifyContent = "space-between";
            header.style.alignItems = "center";
            header.style.borderBottom = "2px solid #ccc";
            header.style.marginBottom = "15px";
            header.style.paddingBottom = "10px";

            const title = document.createElement("h2");
            title.textContent = `Tu Mazo (${window.selectedPlayer.cards.length} cartas)`;
            title.style.margin = "0";

            const btnClose = document.createElement("button");
            btnClose.textContent = "X";
            btnClose.style.cursor = "pointer";
            btnClose.style.backgroundColor = "#cc0000";
            btnClose.style.color = "white";
            btnClose.style.fontWeight = "bold";
            btnClose.style.border = "none";
            btnClose.style.borderRadius = "5px";
            btnClose.style.padding = "8px 15px";
            
            // Lógica para cerrar la ventana del mazo
            btnClose.addEventListener("click", () => {
                protectContainer.style.display = "none";
            });

            header.appendChild(title);
            header.appendChild(btnClose);
            protectContainer.appendChild(header);

            // 5. Generamos la lista de cartas LEYENDO EL ARRAY ACTUALIZADO
            const list = document.createElement("ul");
            list.className = "deck-list";

            // Usamos window.selectedPlayer.cards para ver TODAS las cartas, incluyendo las nuevas
            window.selectedPlayer.cards.forEach((card, index) => {
                const li = document.createElement("li");
                li.className = "deck-item";
                li.innerHTML = `
                    <strong>${index + 1}. ${card.name}</strong>
                    <span class="rarity">${card.rarity}</span>
                    <span class="damage">DMG: ${card.damage}</span>
                `;
                list.appendChild(li);
            });

            protectContainer.appendChild(list);
        });
        

       
    }
    });

    const pan = document.getElementById("deck");
    pan.addEventListener("click", () => {
        console.log(this.deckContainer);
    });
    // 1. Insertamos la lista de cartas primero
        this.deckContainer.appendChild(list);

        // 2. Le damos un estilo más de botón principal al "Continuar"
        btnRemovePlayers.style.margin = "30px auto 10px auto"; // Margen para separarlo
        btnRemovePlayers.style.padding = "10px 30px";
        btnRemovePlayers.style.fontSize = "18px";
        btnRemovePlayers.style.backgroundColor = "#28a745";
        btnRemovePlayers.style.color = "white";
        btnRemovePlayers.style.border = "none";
        btnRemovePlayers.style.borderRadius = "8px";
        btnRemovePlayers.style.cursor = "pointer";

        // 3. Lo insertamos ordenadamente dentro del contenedor del mazo
        this.deckContainer.appendChild(btnRemovePlayers);

        console.log("Deck del jugador:", this.player.name);
        console.log("Total de cartas:", this.player.cards.length);
        console.log("Cartas del deck:", this.player.cards);
    } // <- Fin de renderDeck()

    

    async renderStartDeck() {
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        const deckContainer = document.createElement('div');
        deckContainer.className = 'deck-start-container';

        const startCards = [];
        const allDeckStarts = (jsonData && jsonData[0] && jsonData[0].deck_start) ? jsonData[0].deck_start : [];
        allDeckStarts.forEach(deck => {
            if (Array.isArray(deck.cards)) {
                deck.cards.forEach(c => {
                    if (c.owner === this.player.name) {
                        startCards.push(c);
                    }
                });
            }
        });

        if (startCards.length === 0) {
            deckContainer.innerHTML = '<p>No hay cartas iniciales para este jugador.</p>';
        } else {
            const list = document.createElement('ul');
            startCards.forEach(c => {
                const li = document.createElement('li');
                li.textContent = c.name;
                list.appendChild(li);
            });
            deckContainer.appendChild(list);
        }
        console.log(allDeckStarts);

        // Remove any existing deck-start for this player
        const existing = this.container.querySelector('.deck-start-container');
        if (existing) existing.remove();

        this.container.appendChild(deckContainer);
    }

    
}