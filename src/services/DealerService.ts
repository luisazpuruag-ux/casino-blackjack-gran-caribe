
import type { Card } from "../models/Card";
import type { Deck } from "../models/Deck";
import { BlackjackService } from "./BlackjackService";
import { DeckService } from "./DeckService";

export class DealerService {

    // Determina si el crupier debe pedir otra carta
    static shouldHit(cards: Card[]): boolean {

        const total = BlackjackService.calculateHandValue(cards);

        return total < 17;
    }

    // Ejecuta automáticamente el turno del crupier
    static playTurn(
        dealerCards: Card[],
        deck: Deck
    ): Card[] {

        const cards = [...dealerCards];

        while (this.shouldHit(cards)) {

            const newCard = DeckService.drawCard(deck);

            cards.push(newCard);
        }

        return cards;
    }
}
