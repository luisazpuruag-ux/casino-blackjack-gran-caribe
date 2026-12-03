
import type { Card } from "./Card";

// Representa el mazo de cartas del Blackjack
export interface Deck {
    cards: Card[];
    usedCards: Card[];
    numberOfDecks: number;
}
