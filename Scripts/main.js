import { MapLogic } from "./move/move.js";
import { MoveViews } from "./move/MoveViews.js";
import { PlayerView } from "./Player/PlayerView.js";
import { Player } from "./Player/player.js";
import { CardsView } from "./Cards/CardsViews.js";
import { Chest } from "./Chest/Chest.js";
import { ChestView } from "./Chest/ChestViews.js";
import { Enemy } from "./Enemy/Enemy.js";
import { EnemyViews } from "./Enemy/EnemyViews.js";
import { CardsSpecial } from "./Cards/CardsSpecial.js";
import { EffectsManager } from "./Cards/effects.js"; // <-- AÑADIDO EL IMPORT QUE FALTABA







window.allCardsGlobal = [];
window.selectedPlayer = null;
window.deck = [];
window.hand = [];

fetch('data.json')
    .then(response => response.json())
    .then(data => {
        window.allCardsGlobal = data.cards;
    });

// Esta función debe ser llamada por MoveViews al entrar en pelea
window.prepareCombat = function() {
    if (!window.selectedPlayer) return;
    
    // 1. Crear mazo desde las cartas del jugador
    window.deck = [...window.selectedPlayer.cards];
    // 2. Mezclar
    window.deck.sort(() => Math.random() - 0.5);
    // 3. Limpiar mano visual y lógica
    const handContainer = document.getElementById('hand');
    if (handContainer) handContainer.innerHTML = '';
    window.hand = [];
    
    // 4. Robar cartas iniciales
    window.drawCard(3);
};

window.drawCard = function(amount) {
    const handContainer = document.getElementById('hand');
    if (!handContainer) return;

    for (let i = 0; i < amount; i++) {
        if (window.deck.length === 0) break;
        const card = window.deck.pop();
        window.hand.push(card);

        const cardElement = document.createElement('div');
        cardElement.className = `card ${card.rarity.toLowerCase()}`;
        cardElement.draggable = true;
        cardElement.id = `card-${Math.random().toString(36).substr(2, 9)}`;

        cardElement.innerHTML = `
            <strong>${card.name}</strong>
            <p>DMG: ${card.damage}</p>
        `;

        cardElement.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('cardDamage', card.damage);
            e.dataTransfer.setData('cardEffects', JSON.stringify(card.effects || []));
            e.dataTransfer.setData('cardId', cardElement.id);
        });

        handContainer.appendChild(cardElement);
    }
};

const data = await fetch("data.json");
const jsonData = await data.json();
const rarityWeights = {
    "Común": 60,
    "Rara": 25,
    "Épica": 10,
    "Legendaria": 5
};

window.allCardsGlobal = jsonData[0].Cards;
console.log(jsonData);

const container = document.getElementById("GameContainer");
const constainerPlayer = document.getElementById("players");
const Deck = document.getElementById("cards");
const containerChest = document.getElementById("chests");

const playersList = (jsonData && jsonData[0] && jsonData[0].player) ? jsonData[0].player : [];
const deckStarts = (jsonData && jsonData[0] && jsonData[0].deck_start) ? jsonData[0].deck_start : [];

window.selectedPlayer = null;  
let moveViews;  

playersList.forEach((p, idx) => {
    const deckStartCount = (deckStarts[idx] && Array.isArray(deckStarts[idx].cards)) ? deckStarts[idx].cards.length : 0;
    const player = new Player(p.name, p.health, p.description, p.pasivas, deckStartCount);
    const playerView = new PlayerView(player, constainerPlayer);
    
    playerView.renderPlayerInfo();
    
    const cardElement = document.getElementById(player.name.toLowerCase() + "-card");
    cardElement.addEventListener('click', () => {
        selectedPlayer = player;
        window.selectedPlayer = player; 

        if (moveViews) {
            moveViews.player = selectedPlayer;
        }

        document.querySelectorAll('#players > div').forEach(el => {
            el.classList.remove('selected-player-card');
        });
        
        cardElement.classList.add('selected-player-card');
    });
});

const boton = document.getElementById("submit");

boton.addEventListener("click", () => {
    if (window.selectedPlayer) {
        
        const playersContainer = document.getElementById("players");
        if (playersContainer) playersContainer.remove();
        boton.remove(); 

        if (window.selectedPlayer.cards.length === 0) {
            const deck = [];
            const allCards = jsonData[0].Cards || [];
            const deckStarts = jsonData[0].deck_start || [];

            allCards.forEach(c => {
                if (c.owner === window.selectedPlayer.name) {
                    deck.push(new CardsSpecial(c.name, c.rarity, c.damage, c.owner));
                }
            });

            deckStarts.forEach(deckStart => {
                if (Array.isArray(deckStart.cards)) {
                    deckStart.cards.forEach(c => {
                        if (c.owner === window.selectedPlayer.name) {
                            deck.push(new CardsSpecial(c.name, c.rarity, c.damage, c.owner));
                        }
                    });
                }
            });
            window.selectedPlayer.cards = deck; 
        }

        const playerView = new PlayerView(window.selectedPlayer, null);
        playerView.start();

        const containerMapa = document.getElementById("GameContainer");
        const mapa = new MapLogic();
        const vistaMapa = new MoveViews(mapa, containerMapa, window.selectedPlayer);
        window.vistaMapaGlobal = vistaMapa;
        vistaMapa.render();

    } else {
        alert("Selecciona un personaje primero");
    }
});

// --- TRADUCTOR VISUAL DE EFECTOS ---
window.getCardSymbols = function(cardName) {
    const baseCardData = window.allCardsGlobal.find(c => c.name === cardName);
    if (!baseCardData || !baseCardData.effects) return ""; // Si no tiene efectos, no devuelve nada
    
    let symbols = [];
    baseCardData.effects.forEach(eff => {
        if (eff.type === "aoe") symbols.push("💥 Área");
        if (eff.type === "burn") symbols.push(`🔥(${eff.value})`);
        if (eff.type === "poison") symbols.push(`☠️(${eff.value})`);
        if (eff.type === "heal") symbols.push(`💖(${eff.value})`);
    });
    
    // Devuelve los símbolos formateados en una cajita de texto pequeña
    return symbols.length > 0 ? `<span style="display:block; font-size: 13px; color: #333; margin-top: 8px; font-weight:bold; background:#eee; padding:2px; border-radius:4px; text-align:center;">${symbols.join(" ")}</span>` : "";
};

// --- LÓGICA GLOBAL DEL BOTÓN MAZO ---
const mazoBtn = document.getElementById("mazo");
mazoBtn.addEventListener("click", () => {
    if (!window.selectedPlayer) {
        alert("Debes empezar la partida primero.");
        return;
    }

    let protectContainer = document.getElementById("protect-cards");
    if (!protectContainer) {
        protectContainer = document.createElement("div");
        protectContainer.id = "protect-cards";
        document.body.appendChild(protectContainer);
    }

    protectContainer.innerHTML = '';
    protectContainer.style.display = "block";
    protectContainer.style.position = "fixed"; 
    protectContainer.style.top = "50%";        
    protectContainer.style.left = "50%";
    protectContainer.style.transform = "translate(-50%, -50%)"; 
    protectContainer.style.backgroundColor = "white";
    protectContainer.style.padding = "20px";
    protectContainer.style.border = "4px solid #333";
    protectContainer.style.borderRadius = "10px";
    protectContainer.style.zIndex = "2000";
    protectContainer.style.maxHeight = "80vh"; 
    protectContainer.style.overflowY = "auto"; 
    protectContainer.style.minWidth = "400px";
    protectContainer.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";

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
    
    btnClose.addEventListener("click", () => {
        protectContainer.style.display = "none";
    });

    header.appendChild(title);
    header.appendChild(btnClose);
    protectContainer.appendChild(header);

    const list = document.createElement("ul");
    list.style.display = "grid";
    list.style.gridTemplateColumns = "repeat(auto-fit, minmax(180px, 1fr))";
    list.style.gap = "10px";
    list.style.listStyle = "none";
    list.style.padding = "0";

    window.selectedPlayer.cards.forEach((card, index) => {
        const li = document.createElement("li");
        li.style.border = "1px solid #ccc";
        li.style.padding = "10px";
        li.style.borderRadius = "5px";
        li.style.backgroundColor = "#f9f9f9";
        
       const symbolsHtml = window.getCardSymbols(card.name); // Buscamos los símbolos
        
        li.innerHTML = `
            <strong>${index + 1}. ${card.name}</strong><br>
            <span style="font-size: 12px; color: gray;">${card.rarity}</span><br>
            <span style="color: #cc0000; font-weight: bold;">DMG: ${card.damage}</span>
            ${symbolsHtml}
        `;
        list.appendChild(li);
    });

    protectContainer.appendChild(list);
});

function calculateChestWeight(chest, allCards) {
    let totalWeight = 0;
    chest.cards.forEach(cardId => {
        const card = allCards[cardId - 1];
        if (card && rarityWeights[card.rarity]) {
            totalWeight += rarityWeights[card.rarity];
        }
    });
    return totalWeight;
}

function getRandomChestWeighted(chests, allCards) {
    const weightedChests = chests.map(chest => ({
        chest,
        weight: calculateChestWeight(chest, allCards)
    }));

    const totalWeight = weightedChests.reduce((sum, c) => sum + c.weight, 0);
    let random = Math.random() * totalWeight;

    for (let wc of weightedChests) {
        if (random < wc.weight) {
            return wc.chest;
        }
        random -= wc.weight;
    }
}

// --- LÓGICA DE TURNOS Y EFECTOS (CORREGIDA) ---
window.addEventListener('playerUsedCard', () => {
    // 1. LOS ENEMIGOS SUFREN VENENO/QUEMADURAS ANTES DE ATACAR
    EffectsManager.processTurn();
    if (window.currentEnemyViews) {
        window.currentEnemyViews.forEach(v => v.updateUI());
    }

    const todosMuertos = window.currentEnemies.every(enemy => enemy.health <= 0);
    if (todosMuertos) {
        mostrarPantallaVictoria();
        return; 
    }

    // 2. Turno Enemigo (Atacan)
    window.currentEnemies.forEach(enemy => {
        if (enemy.health > 0 && !enemy.isDead) {
            window.selectedPlayer.health -= enemy.damage;
        }
    });

    // Actualizamos UI tras el golpe recibido
    const lifeElement = document.getElementById("life");
    if (lifeElement) {
        lifeElement.textContent = `Vida: ${window.selectedPlayer.health}`;
    }

    if (window.selectedPlayer.health <= 0) {
        alert("¡Has sido derrotado!");
        location.reload();
        return;
    }

    // 3. Robar carta
    window.drawCard(1); 
});

window.initCombatDeck = function() {
    window.combatDeck = [...window.selectedPlayer.cards];
    for (let i = window.combatDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [window.combatDeck[i], window.combatDeck[j]] = [window.combatDeck[j], window.combatDeck[i]];
    }
    console.log("Mazo de combate preparado y barajado:", window.combatDeck);
};

window.drawCard = function(amount) {
    const handContainer = document.getElementById("player-hand");
    
    for(let i = 0; i < amount; i++) {
        if (!window.combatDeck || window.combatDeck.length === 0) {
            console.log("Mazo vacío. ¡Barajando de nuevo!");
            window.initCombatDeck();
        }

        const card = window.combatDeck.pop(); 
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.draggable = true;
        
        const uniqueId = 'card-' + Math.random().toString(36).substr(2, 9);
        cardElement.id = uniqueId;
        
        const symbolsHtml = window.getCardSymbols(card.name); // Buscamos los símbolos
        
        cardElement.innerHTML = `
            <strong>${card.name}</strong>
            <p class="rarity">${card.rarity}</p>
            <p class="damage">DMG: ${card.damage}</p>
            ${symbolsHtml}
        `;
        
        cardElement.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('cardDamage', card.damage);
            e.dataTransfer.setData('cardId', uniqueId);

            const baseCardData = window.allCardsGlobal.find(c => c.name === card.name) || {};
            e.dataTransfer.setData('cardEffects', JSON.stringify(baseCardData.effects || []));
        });
        
        handContainer.appendChild(cardElement);
    }
}

const btnDeck = document.getElementById("deck");
btnDeck.textContent = "Nueva Pelea"; 

btnDeck.addEventListener("click", () => {
    if (!window.selectedPlayer || !document.getElementById("player-hand")) {
        alert("Primero debes elegir un jugador y empezar la partida.");
        return;
    }

    const containerEnemy = document.getElementById("enemy-container");
    const handContainer = document.getElementById("player-hand");
    
    containerEnemy.innerHTML = '';
    handContainer.innerHTML = '';
    window.currentEnemies = [];
    window.currentEnemyViews = []; 

    const enemiesData = jsonData[0].enemy || [];
    const numEnemies = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < numEnemies; i++) {
        const randomEnemy = enemiesData[Math.floor(Math.random() * enemiesData.length)];
        const enemy = new Enemy(randomEnemy.name, randomEnemy.health, randomEnemy.damage, randomEnemy.drop);
        window.currentEnemies.push(enemy);
        const view = new EnemyViews(enemy, containerEnemy);
        window.currentEnemyViews.push(view);
        view.render();
    }

    if (window.initCombatDeck) {
        window.initCombatDeck();
    }

    if (window.drawCard) {
        window.drawCard(7);
    }
});

const btnTestEvent = document.getElementById("btn-test-event");

if (btnTestEvent) {
    btnTestEvent.addEventListener("click", () => {
        if (!window.selectedPlayer) {
            alert("Primero debes elegir un jugador y empezar la partida.");
            return;
        }

        const containerEnemy = document.getElementById("enemy-container");
        const handContainer = document.getElementById("player-hand");
        
        if (containerEnemy) {
            containerEnemy.style.display = "none";
            containerEnemy.innerHTML = '';
        }
        if (handContainer) {
            handContainer.style.display = "none";
            handContainer.innerHTML = '';
        }

        if (window.vistaMapaGlobal) {
            window.vistaMapaGlobal.startEventEncounter();
        } else {
            alert("El mapa no ha cargado correctamente.");
        }
    });
}

const btnAddCards = document.getElementById("btn-add-cards");

if (btnAddCards) {
    btnAddCards.addEventListener("click", () => {
        if (!window.selectedPlayer) {
            alert("Primero debes elegir un jugador y empezar la partida.");
            return;
        }

        let catalogContainer = document.getElementById("catalog-cards");
        if (!catalogContainer) {
            catalogContainer = document.createElement("div");
            catalogContainer.id = "catalog-cards";
            document.body.appendChild(catalogContainer);
        }

        catalogContainer.innerHTML = '';
        catalogContainer.style.display = "block";
        catalogContainer.style.position = "fixed";
        catalogContainer.style.top = "50%";
        catalogContainer.style.left = "50%";
        catalogContainer.style.transform = "translate(-50%, -50%)";
        catalogContainer.style.backgroundColor = "white";
        catalogContainer.style.padding = "20px";
        catalogContainer.style.border = "4px solid #28a745"; 
        catalogContainer.style.borderRadius = "10px";
        catalogContainer.style.zIndex = "2000";
        catalogContainer.style.maxHeight = "80vh"; 
        catalogContainer.style.overflowY = "auto"; 
        catalogContainer.style.minWidth = "500px";
        catalogContainer.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";

        const header = document.createElement("div");
        header.style.display = "flex";
        header.style.justifyContent = "space-between";
        header.style.alignItems = "center";
        header.style.borderBottom = "2px solid #ccc";
        header.style.marginBottom = "15px";
        header.style.paddingBottom = "10px";

        const title = document.createElement("h2");
        title.textContent = "Catálogo de Cartas (Modo Prueba)";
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
        
        btnClose.addEventListener("click", () => {
            catalogContainer.style.display = "none";
        });

        header.appendChild(title);
        header.appendChild(btnClose);
        catalogContainer.appendChild(header);

        const list = document.createElement("ul");
        list.style.display = "grid";
        list.style.gridTemplateColumns = "repeat(auto-fit, minmax(200px, 1fr))";
        list.style.gap = "15px";
        list.style.listStyle = "none";
        list.style.padding = "0";

        // Iterar sobre TODAS las cartas cargadas
        window.allCardsGlobal.forEach((card) => {
            const li = document.createElement("li");
            li.style.border = "1px solid #ccc";
            li.style.padding = "10px";
            li.style.borderRadius = "5px";
            li.style.backgroundColor = "#f9f9f9";
            li.style.display = "flex";
            li.style.flexDirection = "column";
            li.style.justifyContent = "space-between";
            
            // --- AQUÍ LLAMAMOS A LOS SÍMBOLOS ---
            const symbolsHtml = window.getCardSymbols(card.name);

            li.innerHTML = `
                <div>
                    <strong style="font-size: 16px;">${card.name}</strong><br>
                    <span style="font-size: 12px; color: gray;">Rareza: ${card.rarity}</span><br>
                    <span style="color: #cc0000; font-weight: bold;">DMG: ${card.damage}</span>
                    ${symbolsHtml} </div>
            `;

            const btnAdd = document.createElement("button");
            btnAdd.textContent = "+ Añadir";
            btnAdd.style.marginTop = "10px";
            btnAdd.style.padding = "8px";
            btnAdd.style.backgroundColor = "#28a745";
            btnAdd.style.color = "white";
            btnAdd.style.border = "none";
            btnAdd.style.borderRadius = "5px";
            btnAdd.style.cursor = "pointer";
            btnAdd.style.fontWeight = "bold";

            btnAdd.addEventListener("click", () => {
                const newCard = new CardsSpecial(card.name, card.rarity, card.damage, window.selectedPlayer.name);
                window.selectedPlayer.cards.push(newCard);
                
                btnAdd.textContent = "¡Añadida!";
                btnAdd.style.backgroundColor = "#17a2b8";
                setTimeout(() => {
                    btnAdd.textContent = "+ Añadir";
                    btnAdd.style.backgroundColor = "#28a745";
                }, 1000);
            });

            li.appendChild(btnAdd);
            list.appendChild(li);
        });

        catalogContainer.appendChild(list);
    });
}

function mostrarPantallaVictoria() {
    const containerEnemy = document.getElementById("enemy-container");
    const handContainer = document.getElementById("player-hand");
    containerEnemy.style.display = "none";
    handContainer.style.display = "none";
    containerEnemy.innerHTML = '';
    handContainer.innerHTML = '';

    const victoryDiv = document.createElement("div");
    victoryDiv.id = "victory-screen";
    victoryDiv.style.position = "fixed";
    victoryDiv.style.top = "50%";
    victoryDiv.style.left = "50%";
    victoryDiv.style.transform = "translate(-50%, -50%)";
    victoryDiv.style.backgroundColor = "white";
    victoryDiv.style.padding = "40px";
    victoryDiv.style.border = "4px solid #28a745"; 
    victoryDiv.style.borderRadius = "10px";
    victoryDiv.style.textAlign = "center";
    victoryDiv.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";
    victoryDiv.style.zIndex = "1000";

    victoryDiv.innerHTML = `
        <h2 style="color: #28a745; font-size: 30px; margin-top: 0;">¡Victoria!</h2>
        <p style="font-size: 18px;">Has derrotado a todos los enemigos.</p>
    `;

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

    btnReturnMap.addEventListener("click", () => {
        victoryDiv.remove(); 
        if (window.vistaMapaGlobal) {
            window.vistaMapaGlobal.render(); 
        }
    });

    victoryDiv.appendChild(btnReturnMap);
    document.body.appendChild(victoryDiv);
}