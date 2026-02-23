import { Enemy } from "../Enemy/Enemy.js";
import { EnemyViews } from "../Enemy/EnemyViews.js";
import { Chest } from "../Chest/Chest.js";
import { ChestView } from "../Chest/ChestViews.js";


export class MoveViews {
    constructor(mapLogic, container, player = null) {
        this.mapLogic = mapLogic;
        this.container = container;
        this.player = player;
        this.currentRow = 0; // Para controlar que el jugador avance en orden
    }

    render() {
        this.container.innerHTML = '<h2>Elige tu Camino</h2>';
        const mapDiv = document.createElement('div');
        mapDiv.className = 'map-container';
        mapDiv.style.display = 'flex';
        mapDiv.style.flexDirection = 'column';
        mapDiv.style.alignItems = 'center';
        mapDiv.style.gap = '20px';

        // 1. Renderizar Jefe (Arriba del todo)
        const bossDiv = this.createNodeElement(this.mapLogic.bossNode);
        mapDiv.appendChild(bossDiv);

        // 2. Renderizar las filas de rutas
        // Si pusiste 5 nodos en move.js (j < 5), aquí debes empezar desde el máximo menos 1: nodeIndex = 4
        for (let nodeIndex = 6; nodeIndex >= 0; nodeIndex--) { //Filas
            const rowDiv = document.createElement('div');
            rowDiv.style.display = 'flex';
            rowDiv.style.gap = '40px';

            // Si pusiste 4 rutas en move.js (i < 4), aquí debes poner routeIndex < 4
            for (let routeIndex = 0; routeIndex < 3; routeIndex++) { //Columnas
                const node = this.mapLogic.routes[routeIndex][nodeIndex];
                const nodeDiv = this.createNodeElement(node);
                rowDiv.appendChild(nodeDiv);
            }
            mapDiv.appendChild(rowDiv);
        }

        this.container.appendChild(mapDiv);
    }

    createNodeElement(node) {
        const div = document.createElement('div');
        div.className = `map-node node-${node.type.toLowerCase()}`;
        div.textContent = node.type;
        div.style.padding = '20px';
        div.style.border = '2px solid black';
        div.style.borderRadius = '50%';
        div.style.cursor = 'pointer';
        div.style.backgroundColor = node.completed ? 'gray' : 'white';

        div.addEventListener('click', () => {
            if (node.completed) return;
            
            // Aquí puedes añadir validaciones para que solo haga clic en la fila actual
            this.handleNodeClick(node);
            node.completed = true;
            div.style.backgroundColor = 'gray'; // Marcar como visitado
        });

        return div;
    }

    // ¡SISTEMA ALTAMENTE ESCALABLE!
    // Si añades una "Tienda", solo creas un 'case "Shop":' aquí.
    handleNodeClick(node) {
        this.container.innerHTML = ''; // Limpiar mapa
        
        switch(node.type) {
            case "Enemy":
                this.startEnemyEncounter();
                break;
            case "shop":
                this.startShopEncounter();
                break;
            case "Chest":
                this.startChestEncounter();
                break;
                case "event": 
                this.startEventEncounter();
                break;
            case "Boss":
                this.startBossEncounter();
                break;
            default:
                console.log("Ubicación no reconocida");
        }
    }

    async startEnemyEncounter() {
        console.log("¡Iniciando Combate!");
        
        // 1. Borramos el mapa para que deje espacio al combate
        this.container.innerHTML = ''; 

        // 2. Traemos los datos de los enemigos
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        const enemiesData = jsonData[0].enemy || [];

        // 3. Preparamos y mostramos los contenedores de combate
        const containerEnemy = document.getElementById("enemy-container");
        const handContainer = document.getElementById("player-hand");
        
        containerEnemy.style.display = "flex";
        handContainer.style.display = "flex";
        containerEnemy.innerHTML = ''; 
        handContainer.innerHTML = '';  

        // 4. Generamos los enemigos
        const numEnemies = Math.floor(Math.random() * 3) + 1;
        window.currentEnemies = [];
        window.currentEnemyViews = []; // <--- 1. AÑADE ESTA LÍNEA AQUÍ
        
        for (let i = 0; i < numEnemies; i++) {
            const randomEnemy = enemiesData[Math.floor(Math.random() * enemiesData.length)];
            // Cambia la línea donde haces 'new Enemy(...)' por esta:
            const enemy = new Enemy(randomEnemy.name, randomEnemy.health, randomEnemy.damage, randomEnemy.drop);
            window.currentEnemies.push(enemy);
            
            const enemyView = new EnemyViews(enemy, containerEnemy);
            enemyView.render();
        }

        // 5. Preparamos el mazo del jugador y robamos cartas
        if (window.initCombatDeck) {
            window.initCombatDeck();
        }
        if (window.drawCard) {
            window.drawCard(7);
        }
    }

    async startChestEncounter() {
        console.log("¡Has encontrado un cofre!");

        // 1. Limpiar el mapa de la pantalla
        this.container.innerHTML = ''; 

        // 2. Traer los datos (cartas y cofres)
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        const allCards = jsonData[0].Cards;
        const chests = jsonData[0].chests;

        // --- LÓGICA DE PROBABILIDAD DEL COFRE ---
        const rarityWeights = {
            "Común": 60,
            "Rara": 25,
            "Épica": 10,
            "Legendaria": 5,
            "Mistica": 1
        };

        const calculateChestWeight = (chest) => {
            let totalWeight = 0;
            chest.cards.forEach(cardId => {
                const card = allCards[cardId - 1];
                if (card && rarityWeights[card.rarity]) {
                    totalWeight += rarityWeights[card.rarity];
                }
            });
            return totalWeight;
        };

        const weightedChests = chests.map(chest => ({
            chest,
            weight: calculateChestWeight(chest)
        }));

        const totalWeight = weightedChests.reduce((sum, c) => sum + c.weight, 0);
        let random = Math.random() * totalWeight;
        let randomChestData = weightedChests[0].chest;

        for (let wc of weightedChests) {
            if (random < wc.weight) {
                randomChestData = wc.chest;
                break;
            }
            random -= wc.weight;
        }
        // -----------------------------------------

        // 3. Crear un contenedor temporal para mostrar el cofre
        const chestContainerElement = document.createElement('div');
        chestContainerElement.style.textAlign = 'center';
        chestContainerElement.style.marginTop = '50px';
        this.container.appendChild(chestContainerElement);

        // 4. Usar tu clase ChestView para renderizarlo
        const chest = new Chest(randomChestData.name, randomChestData.cards);
        const chestView = new ChestView(chest, chestContainerElement);
        
        chestView.render();
    }

    startBossEncounter() {
        console.log("¡Jefe Final!");
        alert("En progreso...");
        // Lógica de aparición del jefe
    }
    
    async startShopEncounter() {
        console.log("¡Bienvenido a la Tienda!");
        this.container.innerHTML = ''; // Limpiar la pantalla

        // Traer todas las cartas de data.json
        // Traer todas las cartas de data.json
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        
        // FILTRO: Guardamos solo las cartas que NO tengan rareza "Event"
        const shopCards = jsonData[0].Cards.filter(card => card.rarity !== "Event");

        // Crear la UI principal de la Tienda
        const shopDiv = document.createElement('div');
        shopDiv.style.textAlign = 'center';
        shopDiv.style.marginTop = '20px';
        
        // Mostrar Oro Actual
        const titleInfo = document.createElement('div');
        titleInfo.innerHTML = `<h2>Mercader Misterioso</h2><h3 style="color:#ff9800;">Tu Oro: <span id="shop-gold">${window.selectedPlayer.gold}</span> 💰</h3>`;
        shopDiv.appendChild(titleInfo);

        const itemsContainer = document.createElement('div');
        itemsContainer.style.display = 'flex';
        itemsContainer.style.justifyContent = 'center';
        itemsContainer.style.gap = '20px';
        itemsContainer.style.marginTop = '20px';

        
        // Generar 3 cartas aleatorias a la venta
        for (let i = 0; i < 3; i++) {
            // CAMBIAR allCards por shopCards aquí:
            const randomCard = shopCards[Math.floor(Math.random() * shopCards.length)];
            
            // El precio puede basarse en el daño de la carta (ej. Daño x 3)
            const price = randomCard.damage * 3;

            const cardDiv = document.createElement('div');
            cardDiv.className = 'card';
            cardDiv.style.flexDirection = 'column';
            cardDiv.style.width = '150px';
            cardDiv.style.textAlign = 'center';

            cardDiv.innerHTML = `
                <strong>${randomCard.name}</strong>
                <p class="rarity">${randomCard.rarity}</p>
                <p class="damage">DMG: ${randomCard.damage}</p>
            `;

            // Botón de compra
            const btnBuy = document.createElement('button');
            btnBuy.textContent = `Comprar (${price} Oro)`;
            btnBuy.style.marginTop = '10px';
            btnBuy.style.cursor = 'pointer';

            btnBuy.addEventListener('click', async () => {
                if (window.selectedPlayer.gold >= price) {
                    // Restar oro
                    window.selectedPlayer.gold -= price;
                    
                    // 1. Actualiza el oro del menú de la tienda (el del centro)
                    document.getElementById('shop-gold').textContent = window.selectedPlayer.gold;
                    
                    // 2. Actualiza el oro general del jugador (el de abajo a la izquierda)
                    const goldElement = document.getElementById("gold");
                    if (goldElement) {
                        goldElement.textContent = `Oro: ${window.selectedPlayer.gold} 💰`;
                    }

                

                    
                    // Importar la clase y añadir carta al mazo
                    const { CardsSpecial } = await import("../Cards/CardsSpecial.js");
                    const newCard = new CardsSpecial(randomCard.name, randomCard.rarity, randomCard.damage, window.selectedPlayer.name);
                    window.selectedPlayer.cards.push(newCard);

                    // Desactivar el botón para no comprarla dos veces
                    btnBuy.textContent = "Comprada";
                    btnBuy.disabled = true;
                    btnBuy.style.backgroundColor = "gray";
                    
                    alert(`¡Has añadido ${randomCard.name} a tu mazo!`);
                } else {
                    alert("No tienes suficiente oro.");
                }
            });

            cardDiv.appendChild(btnBuy);
            itemsContainer.appendChild(cardDiv);
        }

        shopDiv.appendChild(itemsContainer);

        // Botón para salir de la tienda y volver al mapa
        const btnLeave = document.createElement('button');
        btnLeave.textContent = "Volver al Mapa";
        btnLeave.style.marginTop = "40px";
        btnLeave.style.padding = "10px 20px";
        btnLeave.addEventListener('click', () => {
            this.render(); // Dibuja el mapa de nuevo
        });

        shopDiv.appendChild(btnLeave);
        this.container.appendChild(shopDiv);
    }

    async startEventEncounter() {
        console.log("¡Evento aleatorio!");
        this.container.innerHTML = ''; // Limpiar pantalla

        // 1. Cargar datos
        const resp = await fetch("data.json");
        const jsonData = await resp.json();
        const events = jsonData[0].events || [];
        const allCards = jsonData[0].Cards || [];

        if (events.length === 0) return;

        // 2. Elegir un evento al azar
        const randomEvent = events[Math.floor(Math.random() * events.length)];

        // 3. Crear el diseño visual del evento
        const eventDiv = document.createElement('div');
        eventDiv.style.textAlign = 'center';
        eventDiv.style.marginTop = '20px';
        eventDiv.style.backgroundColor = '#fdf5e6';
        eventDiv.style.padding = '30px';
        eventDiv.style.borderRadius = '10px';
        eventDiv.style.border = '3px solid #d2b48c';
        eventDiv.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';

        eventDiv.innerHTML = `
            <h2 style="color: #8b4513; font-size: 28px;">❓ ${randomEvent.title}</h2>
            <p style="font-size: 18px; margin: 20px 0;">${randomEvent.description}</p>
        `;

        const choicesContainer = document.createElement('div');
        choicesContainer.style.display = 'flex';
        choicesContainer.style.flexDirection = 'column';
        choicesContainer.style.gap = '15px';
        choicesContainer.style.alignItems = 'center';

        // 4. Crear los botones para cada opción
        randomEvent.choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.textContent = choice.text;
            btn.style.padding = "10px 20px";
            btn.style.fontSize = "16px";
            btn.style.cursor = "pointer";
            btn.style.borderRadius = "5px";

            let hasRequiredCard = true;

            if (choice.requiredCard) {
                // Buscamos si en el mazo del jugador hay alguna carta con ese nombre
                hasRequiredCard = window.selectedPlayer.cards.some(card => card.name === choice.requiredCard);
                
                // Si no la tiene, ponemos el botón en gris y cambiamos el texto
                if (!hasRequiredCard) {
                    btn.style.backgroundColor = "#cccccc";
                    btn.style.color = "#666666";
                    btn.style.cursor = "not-allowed";
                    btn.textContent += ` 🔒 (Falta: ${choice.requiredCard})`;
                }
            }

            btn.addEventListener('click', async () => {
                
                if (choice.requiredCard && !hasRequiredCard) {
                    alert(`No puedes elegir esta opción. Te falta la carta: ${choice.requiredCard}`);
                    return; // Detiene la ejecución para que no pase nada más
                }
                let resultMessage = "";

                if (choice.requiredCard && choice.consumeRequiredCard) {
                    // Buscamos la posición de la carta en el mazo
                    const cardIndex = window.selectedPlayer.cards.findIndex(card => card.name === choice.requiredCard);
                    
                    if (cardIndex !== -1) { // Si la encontró
                        window.selectedPlayer.cards.splice(cardIndex, 1); // La elimina del array (mazo)
                        resultMessage += `Has entregado la carta: <span style="color:#cc0000; font-weight:bold;">${choice.requiredCard}</span> y la pierdes para siempre. <br>`;
                    }
                }

                // --- COMPROBAR COSTES ---
                if (choice.cost && window.selectedPlayer.gold < choice.cost) {
                    alert("No tienes suficiente oro para esta opción.");
                    return; // Detiene la ejecución si no tiene dinero
                }

                // --- APLICAR EFECTOS ---
                if (choice.cost) {
                    window.selectedPlayer.gold -= choice.cost;
                }
                if (choice.gold) {
                    window.selectedPlayer.gold += choice.gold;
                    resultMessage += `Has ganado ${choice.gold} de oro. <br>`;
                }
                if (choice.damage) {
                    window.selectedPlayer.health -= choice.damage;
                    resultMessage += `Has perdido <span style="color:red; font-weight:bold;">${choice.damage} de vida</span>. <br>`;
                }
                if (choice.heal) {
                    window.selectedPlayer.health += choice.heal;
                    resultMessage += `Te has curado <span style="color:green; font-weight:bold;">${choice.heal} de vida</span>. <br>`;
                }
                if (choice.cardReward) {
                    // Buscar cartas de esa rareza y dar una al azar
                    const possibleCards = allCards.filter(c => c.rarity === choice.cardReward);
                    if (possibleCards.length > 0) {
                        const randomCard = possibleCards[Math.floor(Math.random() * possibleCards.length)];
                        const { CardsSpecial } = await import("../Cards/CardsSpecial.js");
                        const newCard = new CardsSpecial(randomCard.name, randomCard.rarity, randomCard.damage, window.selectedPlayer.name);
                        window.selectedPlayer.cards.push(newCard);
                        resultMessage += `Obtuviste la carta: <strong>${randomCard.name}</strong> (${choice.cardReward}). <br>`;
                    }
                }

                // --- CARTA ESPECÍFICA ---
                if (choice.specificCard) {
                    // Busca exactamente la carta que se llame igual
                    const specificCardData = allCards.find(c => c.name === choice.specificCard);
                    
                    if (specificCardData) {
                        const { CardsSpecial } = await import("../Cards/CardsSpecial.js");
                        const newCard = new CardsSpecial(specificCardData.name, specificCardData.rarity, specificCardData.damage, window.selectedPlayer.name);
                        window.selectedPlayer.cards.push(newCard);
                        resultMessage += `¡Has encontrado una carta única!: <strong>${specificCardData.name}</strong>. <br>`;
                    } else {
                        console.error("No se encontró la carta: " + choice.specificCard);
                    }
                }

                if (choice.nothing) {
                    resultMessage = "Decides no arriesgarte. No ocurre nada.";
                }

                // --- ACTUALIZAR LA INTERFAZ GENERAL (Vida y Oro) ---
                const goldElement = document.getElementById("gold");
                if (goldElement) goldElement.textContent = `Oro: ${window.selectedPlayer.gold} 💰`;
                
                const lifeElement = document.getElementById("life");
                if (lifeElement) lifeElement.textContent = `Vida: ${window.selectedPlayer.health}`;

                // --- COMPROBAR SI MUERE ---
                if (window.selectedPlayer.health <= 0) {
                    alert("¡Has muerto a causa de este evento!");
                    location.reload(); // Reiniciar el juego (puedes cambiar esto por tu pantalla de derrota)
                    return;
                }

                // --- MOSTRAR RESULTADO ---
                eventDiv.innerHTML = `
                    <h2 style="color: #8b4513;">Resultado</h2>
                    <p style="font-size: 18px; line-height: 1.5;">${resultMessage}</p>
                `;
                
                // Botón para volver
                const btnLeave = document.createElement('button');
                btnLeave.textContent = "Volver al Mapa";
                btnLeave.style.marginTop = "20px";
                btnLeave.style.padding = "10px 20px";
                btnLeave.style.backgroundColor = "#007bff";
                btnLeave.style.color = "white";
                btnLeave.style.border = "none";
                btnLeave.style.borderRadius = "5px";
                btnLeave.style.cursor = "pointer";

                btnLeave.addEventListener('click', () => {
                    this.render(); // Redibujar mapa
                });

                eventDiv.appendChild(btnLeave);
            });

            choicesContainer.appendChild(btn);
        });

        eventDiv.appendChild(choicesContainer);
        this.container.appendChild(eventDiv);
    }
}