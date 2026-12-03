# Casino Blackjack – Gran Caribe

## 1. Descripción del proyecto

Casino Blackjack – Gran Caribe es una aplicación web desarrollada con TypeScript que simula una mesa de Blackjack de casino.

El sistema permite al jugador realizar apuestas utilizando fichas ficticias, recibir cartas, solicitar cartas adicionales, plantarse o doblar su apuesta. También permite consultar estadísticas, revisar el historial de partidas y configurar las reglas de la mesa.

El proyecto fue desarrollado como parte de la asignatura **Programación II**, aplicando principios de programación modular, separación de responsabilidades, estructuras de datos y pruebas automatizadas.

**Importante:** las fichas utilizadas en el juego son ficticias y no tienen valor monetario.

## 2. Tecnologías utilizadas

- TypeScript.
- HTML5.
- CSS3.
- Vite.
- Vitest.
- LocalStorage.
- JavaScript Crypto API.

## 3. Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js.
- npm.
- Visual Studio Code (recomendado).
- Un navegador web moderno.

## 4. Instalación y ejecución

Clonar el repositorio o descargar el proyecto.

Abrir una terminal en la carpeta principal y ejecutar:

```bash
npm install
```

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

Vite mostrará una dirección local que se puede abrir desde el navegador.

## 5. Compilación del proyecto

Para comprobar que el proyecto compila correctamente:

```bash
npm run build
```

Este comando genera la versión de producción y permite verificar los errores de compilación y tipado.

## 6. Ejecución de pruebas automatizadas

El proyecto utiliza Vitest para comprobar el funcionamiento de las reglas principales del juego.

Para ejecutar todas las pruebas:

```bash
npx vitest run
```

Actualmente, el proyecto cuenta con **23 pruebas automatizadas aprobadas**, distribuidas de la siguiente manera:

| Archivo de pruebas | Cantidad |
|---|---:|
| BlackjackService.test.ts | 4 |
| SettlementService.test.ts | 5 |
| DeckService.test.ts | 9 |
| StorageService.test.ts | 5 |
| **Total** | **23** |

Las pruebas verifican cálculos de cartas, pagos, creación y extracción de cartas, validaciones de mazos y almacenamiento de información.

## 7. Arquitectura del proyecto

El sistema utiliza una arquitectura modular que separa las responsabilidades de la aplicación.

### Estructura de carpetas

```text
src/
│
├── controllers/
│   └── GameController.ts
│
├── models/
│   ├── Card.ts
│   ├── Deck.ts
│   ├── Game.ts
│   ├── HandHistory.ts
│   └── Player.ts
│
├── services/
│   ├── BettingService.ts
│   ├── BlackjackService.ts
│   ├── DealerService.ts
│   ├── DeckService.ts
│   ├── SettlementService.ts
│   └── StatisticsService.ts
│
├── storage/
│   └── StorageService.ts
│
├── styles/
│   └── blackjack.css
│
├── tests/
│   ├── BlackjackService.test.ts
│   ├── DeckService.test.ts
│   ├── SettlementService.test.ts
│   └── StorageService.test.ts
│
├── views/
│   └── BlackjackView.ts
│
├── main.ts
└── style.css
```

### Responsabilidades de cada módulo

**Controllers**

- `GameController.ts`: coordina el desarrollo de las partidas, las acciones del jugador, el crupier, los resultados y la actualización del estado del juego.

**Models**

- `Card.ts`: define la estructura de una carta.
- `Deck.ts`: define la estructura del mazo y las cartas utilizadas.
- `Game.ts`: representa una partida y su estado.
- `HandHistory.ts`: representa el historial de una mano finalizada.
- `Player.ts`: define la información y estadísticas del jugador.

**Services**

- `BettingService.ts`: valida las apuestas.
- `BlackjackService.ts`: calcula los valores de las cartas y las manos.
- `DealerService.ts`: controla las decisiones automáticas del crupier.
- `DeckService.ts`: crea, baraja y distribuye las cartas.
- `SettlementService.ts`: calcula los pagos según el resultado.
- `StatisticsService.ts`: actualiza las estadísticas del jugador.

**Storage**

- `StorageService.ts`: administra el guardado, recuperación, validación y eliminación de los datos mediante LocalStorage.

**Views**

- `BlackjackView.ts`: construye y presenta la interfaz visual de la mesa, las cartas, los controles, las estadísticas y el historial.

**Main**

- `main.ts`: inicializa la aplicación, conecta el controlador con la interfaz y coordina las acciones del usuario.

## 8. Flujo general del sistema

1. Se inicializa la aplicación.
2. Se comprueba si existen datos guardados.
3. Se recupera el estado anterior o se crea un nuevo jugador.
4. El jugador selecciona la cantidad de fichas que desea apostar.
5. El sistema valida la apuesta.
6. El controlador solicita las cartas al servicio del mazo.
7. Se desarrolla el turno del jugador.
8. El crupier juega automáticamente cuando corresponde.
9. Se determina el resultado de la partida.
10. Se calculan los pagos y se actualizan las estadísticas.
11. Se registra la partida en el historial.
12. Se guarda el estado actualizado en LocalStorage.

## 9. Modelo de datos

El proyecto utiliza los siguientes modelos principales:

### Card

Representa una carta mediante:

- Identificador.
- Palo.
- Valor o rango.

Los palos disponibles son corazones, diamantes, tréboles y picas.

### Deck

Representa el mazo mediante:

- Cartas disponibles.
- Cartas utilizadas.
- Cantidad de mazos.

### Player

Almacena:

- Identificador y nombre.
- Saldo disponible.
- Manos jugadas.
- Victorias, derrotas y empates.
- Blackjacks.
- Ganancias y pérdidas acumuladas.
- Rachas de resultados.
- Saldo máximo alcanzado.

### Game

Representa una partida mediante:

- Identificador.
- Jugador.
- Cartas del jugador.
- Cartas del crupier.
- Apuesta.
- Estado de la partida.
- Resultado.
- Indicador de apuesta duplicada.

### HandHistory

Registra las partidas finalizadas, incluyendo las cartas de ambos participantes, la apuesta, el resultado, el saldo final y la fecha.

### TableSettings

Almacena la configuración de la mesa:

- Apuesta mínima.
- Apuesta máxima.
- Número de mazos.

## 10. Reglas principales del Blackjack

El sistema implementa las siguientes reglas:

- Se permite configurar entre 1 y 6 mazos.
- Cada mazo contiene 52 cartas.
- Las cartas se barajan utilizando Fisher-Yates y números aleatorios seguros.
- Las cartas extraídas se registran para evitar repetirlas durante el mismo ciclo del mazo.
- Las figuras J, Q y K tienen valor de 10.
- El As puede valer 1 u 11.
- El Blackjack natural se obtiene con un As y una carta de valor 10 en las dos primeras cartas.
- El Blackjack natural paga 3:2.
- Una victoria normal paga 1:1.
- En caso de empate, se devuelve la apuesta.
- Si el jugador supera 21 puntos, pierde automáticamente.
- El crupier solicita cartas hasta alcanzar al menos 17 puntos.
- El crupier se planta con 17 suave.
- El jugador puede doblar su apuesta únicamente bajo las condiciones permitidas.
- El mazo se vuelve a barajar cuando quedan menos del 25 % de las cartas disponibles, sin interrumpir una partida en curso.

## 11. Persistencia de datos

La aplicación utiliza LocalStorage para conservar la información del juego cuando el navegador se recarga.

Se almacenan:

- Información del jugador.
- Saldo disponible.
- Partida actual.
- Mazo y cartas utilizadas.
- Historial.
- Configuración de la mesa.

El servicio de almacenamiento valida los datos recuperados para evitar utilizar información incompleta o corrupta.

## 12. Pruebas y validaciones

Se utilizan pruebas automatizadas con Vitest para verificar el comportamiento de los servicios principales.

Las pruebas comprueban:

- Cálculo de valores de las manos.
- Resultados y pagos.
- Creación de mazos.
- Extracción de cartas.
- Ausencia de repetición de cartas extraídas.
- Validación de cantidades de mazos.
- Guardado y recuperación de información.
- Rechazo de datos JSON corruptos.

## 13. Autor

Proyecto académico desarrollado para la asignatura **Programación II**.

**Proyecto:** Casino Blackjack – Gran Caribe.

**Tecnología principal:** TypeScript.