// Configuración de probabilidades para cada tipo de casilla (puedes cambiar los números como quieras)
const LOCATION_WEIGHTS = {
    "Enemy": 50,  // 50% de probabilidad (El más común)
    "event": 25,  // 25% de probabilidad
    "Chest": 15,  // 15% de probabilidad
    "shop": 10    // 10% de probabilidad (El más raro)
};

// Función para elegir ubicación basada en los porcentajes anteriores
function getRandomLocation() {
    const totalWeight = Object.values(LOCATION_WEIGHTS).reduce((sum, weight) => sum + weight, 0);
    let random = Math.random() * totalWeight;

    for (const [type, weight] of Object.entries(LOCATION_WEIGHTS)) {
        if (random < weight) {
            return type;
        }
        random -= weight;
    }
}

export class MapLogic {
    constructor() {
        this.routes = [];
        this.bossNode = { type: "Boss", id: "boss_final", completed: false };
        this.generateMap();
    }

    generateMap() {
        this.routes = [];
        // Crear 3 rutas (columnas)
        for (let i = 0; i < 3; i++) {
            let route = [];
            // Crear 7 ubicaciones por ruta (filas) para que coincida con tu MoveViews
            for (let j = 0; j < 7; j++) {
                
                const randomType = getRandomLocation(); // <-- Usa el nuevo sistema de porcentajes
                
                route.push({
                    id: `r${i}_n${j}`, 
                    routeIndex: i,
                    nodeIndex: j,
                    type: randomType,
                    completed: false
                });
            }
            this.routes.push(route);
        }
    }
}