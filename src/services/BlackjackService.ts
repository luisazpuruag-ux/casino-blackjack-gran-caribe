
import type { Card } from "../models/Card";

// Convierte una carta en su valor numérico
export class BlackjackService {

    static getCardValue(card: Card): number {

        if (card.rank === "A") {
            return 11;
        }

        if (
            card.rank === "J" ||
            card.rank === "Q" ||
            card.rank === "K"
        ) {
            return 10;
        }

        return Number(card.rank);
    }

    // Calcula los puntos totales de una mano
    static calculateHandValue(cards: Card[]): number {

        let total = 0;
        let aces = 0;

        for (const card of cards) {

            total += this.getCardValue(card);

            if (card.rank === "A") {
                aces++;
            }
        }

        // Cada As puede convertirse de 11 a 1
        while (total > 21 && aces > 0) {
            total -= 10;
            aces--;
        }

        return total;
    }

    // Comprueba si existe Blackjack natural
    static isNaturalBlackjack(cards: Card[]): boolean {

        if (cards.length !== 2) {
            return false;
        }

        const hasAce = cards.some(card => card.rank === "A");

        const hasTenValue = cards.some(card =>
            ["10", "J", "Q", "K"].includes(card.rank)
        );

        return hasAce && hasTenValue;
    }

    // Comprueba si una mano superó los 21 puntos
    static isBust(cards: Card[]): boolean {
        return this.calculateHandValue(cards) > 21;
    }
}
