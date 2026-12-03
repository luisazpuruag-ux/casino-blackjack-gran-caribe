
import { describe, it, expect, vi, afterEach } from "vitest";
import { StorageService } from "../storage/StorageService";
import type { AppState } from "../storage/StorageService";

function createMockStorage(): Storage {
  const data = new Map<string, string>();

  return {
    get length() {
      return data.size;
    },

    clear() {
      data.clear();
    },

    getItem(key: string) {
      return data.get(key) ?? null;
    },

    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },

    removeItem(key: string) {
      data.delete(key);
    },

    setItem(key: string, value: string) {
      data.set(key, String(value));
    }
  };
}

function createValidState(): AppState {
  return {
    player: {
      id: "player-1",
      name: "Jugador",
      balance: 1000,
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
      highestBalance: 1000
    },

    currentGame: null,

    deck: {
      cards: [
        {
          id: "0-hearts-A",
          suit: "hearts",
          rank: "A"
        }
      ],
      usedCards: [],
      numberOfDecks: 1
    },

    history: [],

    settings: {
      minimumBet: 10,
      maximumBet: 500,
      numberOfDecks: 1
    }
  };
}

describe("StorageService", () => {

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("debe guardar correctamente los datos del juego", () => {
    vi.stubGlobal("localStorage", createMockStorage());

    const state = createValidState();

    StorageService.saveState(state);

    expect(StorageService.hasSavedData()).toBe(true);
  });

  it("debe recuperar correctamente los datos guardados", () => {
    vi.stubGlobal("localStorage", createMockStorage());

    const state = createValidState();

    StorageService.saveState(state);

    const recoveredState = StorageService.loadState();

    expect(recoveredState).toEqual(state);
  });

  it("debe devolver null cuando no existen datos guardados", () => {
    vi.stubGlobal("localStorage", createMockStorage());

    const recoveredState = StorageService.loadState();

    expect(recoveredState).toBeNull();
  });

  it("debe rechazar datos JSON corruptos", () => {
    const storage = createMockStorage();
    vi.stubGlobal("localStorage", storage);

    storage.setItem("blackjack-data", "{json-invalido");

    expect(StorageService.loadState()).toBeNull();
  });

  it("debe eliminar los datos guardados correctamente", () => {
    vi.stubGlobal("localStorage", createMockStorage());

    StorageService.saveState(createValidState());

    StorageService.clearState();

    expect(StorageService.hasSavedData()).toBe(false);
    expect(StorageService.loadState()).toBeNull();
  });

});
