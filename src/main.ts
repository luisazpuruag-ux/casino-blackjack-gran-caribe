
import "./style.css";
import "./styles/blackjack.css";

import type { Player } from "./models/Player";
import { GameController } from "./controllers/GameController";
import { renderBlackjackView } from "./views/BlackjackView";
import type { BlackjackActions } from "./views/BlackjackView";
import { StorageService } from "./storage/StorageService";

const root = document.querySelector<HTMLDivElement>("#app");

if (root === null) {
  throw new Error("No se encontró el contenedor principal.");
}

const INITIAL_BALANCE = 1000;
const MINIMUM_BET = 10;
const MAXIMUM_BET = 500;
const NUMBER_OF_DECKS = 6;

function createPlayer(): Player {
  return {
    id: crypto.randomUUID(),
    name: "Jugador",
    balance: INITIAL_BALANCE,
    handsPlayed: 0,
    handsWon: 0,
    handsLost: 0,
    handsTied: 0,
    blackjacks: 0,
    totalWon: 0,
    totalLost: 0,
    currentStreak: 0,
    currentStreakType: "none",
    bestStreak: 0,
    highestBalance: INITIAL_BALANCE
  };
}

const savedState = StorageService.loadState();

const controller = savedState
  ? GameController.restore() ??
    new GameController(
      createPlayer(),
      MINIMUM_BET,
      MAXIMUM_BET,
      NUMBER_OF_DECKS
    )
  : new GameController(
      createPlayer(),
      MINIMUM_BET,
      MAXIMUM_BET,
      NUMBER_OF_DECKS
    );

let message = "Bienvenido a la mesa. ¡Buena suerte!";

const actions: BlackjackActions = {
  onStart(bet: number): void {
    try {
      controller.startGame(bet);
      message = "¡Las cartas han sido repartidas!";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo iniciar la partida.";
      render();
    }
  },

  onHit(): void {
    try {
      controller.hit();

      const game = controller.getCurrentGame();

      message = game?.status === "finished"
        ? "La mano ha terminado."
        : "Has recibido una nueva carta.";

      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo pedir una carta.";
      render();
    }
  },

  onStand(): void {
    try {
      controller.stand();
      message = "El crupier ha terminado su turno.";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo finalizar el turno.";
      render();
    }
  },

  onDouble(): void {
    try {
      controller.double();
      message = "La apuesta se ha duplicado.";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo doblar la apuesta.";
      render();
    }
  },

  onUpdateSettings(
    minimumBet: number,
    maximumBet: number,
    numberOfDecks: number
  ): void {
    try {
      controller.updateSettings(
        minimumBet,
        maximumBet,
        numberOfDecks
      );

      message = "La configuración de la mesa se actualizó correctamente.";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo actualizar la configuración.";
      render();
    }
  },

  onResetBalance(): void {
    try {
      controller.resetBalance();
      message = "El saldo y las estadísticas se reiniciaron correctamente.";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudo reiniciar el saldo.";
      render();
    }
  },

  onCourtesyChips(): void {
    try {
      controller.requestCourtesyChips();
      message = "Se han agregado fichas de cortesía a tu saldo.";
      render();
    } catch (error) {
      message = error instanceof Error
        ? error.message
        : "No se pudieron entregar las fichas de cortesía.";
      render();
    }
  }
};

function render(): void {
  renderBlackjackView(
    root!,
    controller.getPlayer(),
    controller.getCurrentGame(),
    controller.getHistory(),
    message,
    actions,
    controller.getSettings()
  );
}

render();
