
import type { Player } from "../models/Player";
import type { Game, GameResult, GameStatus } from "../models/Game";
import type { Card, Suit, Rank } from "../models/Card";
import type { Deck } from "../models/Deck";
import type { HandHistory } from "../models/HandHistory";

// Configuración de la mesa
export interface TableSettings {
  minimumBet: number;
  maximumBet: number;
  numberOfDecks: number;
}

// Información completa que guardaremos
export interface AppState {
  player: Player;
  currentGame: Game | null;
  deck: Deck;
  history: HandHistory[];
  settings: TableSettings;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCard(value: unknown): value is Card {
  if (!isRecord(value)) return false;

  const validSuits: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
  const validRanks: Rank[] = [
    "A", "2", "3", "4", "5", "6", "7",
    "8", "9", "10", "J", "Q", "K"
  ];

  return (
    typeof value.id === "string" &&
    validSuits.includes(value.suit as Suit) &&
    validRanks.includes(value.rank as Rank)
  );
}

function isPlayer(value: unknown): value is Player {
  if (!isRecord(value)) return false;

  const numericFields = [
    "balance",
    "handsPlayed",
    "handsWon",
    "handsLost",
    "handsTied",
    "blackjacks",
    "totalWon",
    "totalLost",
    "currentStreak",
    "bestStreak",
    "highestBalance"
  ];

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    numericFields.every(field => isNumber(value[field])) &&
    ["win", "loss", "none"].includes(String(value.currentStreakType))
  );
}

function isGame(value: unknown): value is Game {
  if (!isRecord(value)) return false;

  const validStatuses: GameStatus[] = [
    "betting", "playing", "dealer-turn", "finished"
  ];

  const validResults: GameResult[] = [
    "blackjack", "won", "lost", "push", "none"
  ];

  return (
    typeof value.id === "string" &&
    typeof value.playerId === "string" &&
    Array.isArray(value.playerCards) &&
    value.playerCards.every(isCard) &&
    Array.isArray(value.dealerCards) &&
    value.dealerCards.every(isCard) &&
    isNumber(value.bet) &&
    typeof value.doubled === "boolean" &&
    validStatuses.includes(value.status as GameStatus) &&
    validResults.includes(value.result as GameResult) &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt))
  );
}

function isHandHistory(value: unknown): value is HandHistory {
  if (!isRecord(value)) return false;

  const validResults = ["blackjack", "won", "lost", "push"];

  return (
    typeof value.id === "string" &&
    typeof value.playerId === "string" &&
    Array.isArray(value.playerCards) &&
    value.playerCards.every(isCard) &&
    Array.isArray(value.dealerCards) &&
    value.dealerCards.every(isCard) &&
    isNumber(value.bet) &&
    validResults.includes(String(value.result)) &&
    isNumber(value.balanceAfter) &&
    typeof value.playedAt === "string" &&
    !Number.isNaN(Date.parse(value.playedAt))
  );
}

function isDeck(value: unknown): value is Deck {
  if (!isRecord(value)) return false;

  return (
    Array.isArray(value.cards) &&
    value.cards.every(isCard) &&
    Array.isArray(value.usedCards) &&
    value.usedCards.every(isCard) &&
    Number.isInteger(value.numberOfDecks) &&
    Number(value.numberOfDecks) >= 1 &&
    Number(value.numberOfDecks) <= 6
  );
}

function isTableSettings(value: unknown): value is TableSettings {
  if (!isRecord(value)) return false;

  return (
    Number.isInteger(value.minimumBet) &&
    Number(value.minimumBet) > 0 &&
    Number.isInteger(value.maximumBet) &&
    Number(value.maximumBet) >= Number(value.minimumBet) &&
    Number.isInteger(value.numberOfDecks) &&
    Number(value.numberOfDecks) >= 1 &&
    Number(value.numberOfDecks) <= 6
  );
}

function isAppState(value: unknown): value is AppState {
  if (!isRecord(value)) return false;

  return (
    isPlayer(value.player) &&
    (value.currentGame === null || isGame(value.currentGame)) &&
    isDeck(value.deck) &&
    Array.isArray(value.history) &&
    value.history.every(isHandHistory) &&
    isTableSettings(value.settings) &&
    value.settings.numberOfDecks === value.deck.numberOfDecks
  );
}

export class StorageService {

  private static readonly STORAGE_KEY = "blackjack-data";

  // Guarda toda la información del sistema
  static saveState(state: AppState): void {
    try {
      if (!isAppState(state)) {
        throw new Error("Los datos del juego no son válidos.");
      }

      const data = JSON.stringify(state);
      localStorage.setItem(this.STORAGE_KEY, data);

    } catch {
      throw new Error(
        "No se pudieron guardar los datos del juego."
      );
    }
  }

  // Recupera la información guardada
  static loadState(): AppState | null {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);

      if (data === null) {
        return null;
      }

      const parsed: unknown = JSON.parse(data);

      if (!isAppState(parsed)) {
        this.clearState();
        return null;
      }

      return parsed;

    } catch {
      return null;
    }
  }

  // Elimina los datos guardados
  static clearState(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);

    } catch {
      throw new Error(
        "No se pudieron eliminar los datos guardados."
      );
    }
  }

  // Comprueba si existen datos guardados
  static hasSavedData(): boolean {
    try {
      return localStorage.getItem(this.STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  }
}
