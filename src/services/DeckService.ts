
import type { Card, Suit, Rank } from "../models/Card";
import type { Deck } from "../models/Deck";

const SUITS: Suit[] = [
  "hearts",
  "diamonds",
  "clubs",
  "spades"
];

const RANKS: Rank[] = [
  "A", "2", "3", "4", "5", "6", "7",
  "8", "9", "10", "J", "Q", "K"
];

export class DeckService {

  // Genera un número aleatorio seguro entre 0 y maxExclusive - 1.
  // Se utiliza rechazo de valores para evitar sesgos.
  private static secureRandomInt(maxExclusive: number): number {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new Error("El límite aleatorio debe ser un entero positivo.");
    }

    const cryptoAPI = globalThis.crypto;

    if (!cryptoAPI || typeof cryptoAPI.getRandomValues !== "function") {
      throw new Error("El navegador no permite generar números aleatorios seguros.");
    }

    const range = 0x100000000;
    const limit = Math.floor(range / maxExclusive) * maxExclusive;
    const randomValues = new Uint32Array(1);

    let randomNumber: number;

    do {
      cryptoAPI.getRandomValues(randomValues);
      randomNumber = randomValues[0];
    } while (randomNumber >= limit);

    return randomNumber % maxExclusive;
  }

  // Crea entre 1 y 6 mazos de 52 cartas.
  static createDeck(numberOfDecks: number): Deck {

    if (
      !Number.isInteger(numberOfDecks) ||
      numberOfDecks < 1 ||
      numberOfDecks > 6
    ) {
      throw new Error("La cantidad de mazos debe estar entre 1 y 6.");
    }

    const cards: Card[] = [];

    for (let deckIndex = 0; deckIndex < numberOfDecks; deckIndex++) {
      for (const suit of SUITS) {
        for (const rank of RANKS) {
          cards.push({
            id: `${deckIndex}-${suit}-${rank}`,
            suit,
            rank
          });
        }
      }
    }

    return {
      cards: DeckService.shuffleCards(cards),
      usedCards: [],
      numberOfDecks
    };
  }

  // Baraja las cartas utilizando Fisher-Yates.
  static shuffleCards(cards: Card[]): Card[] {

    const shuffled = [...cards];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = DeckService.secureRandomInt(i + 1);

      [shuffled[i], shuffled[j]] = [
        shuffled[j],
        shuffled[i]
      ];
    }

    return shuffled;
  }

  // Extrae una carta sin devolverla al mazo.
  static drawCard(deck: Deck): Card {

    const card = deck.cards.pop();

    if (!card) {
      throw new Error("No quedan cartas disponibles en el mazo.");
    }

    deck.usedCards.push(card);

    return card;
  }
}
