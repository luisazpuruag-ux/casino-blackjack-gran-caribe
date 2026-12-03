
import { describe, it, expect } from "vitest";
import { BlackjackService } from "../services/BlackjackService";
import type { Card } from "../models/Card";

describe("BlackjackService", () => {

    it("debe calcular correctamente una mano de 20", () => {

        const cards: Card[] = [
            { id: "1", suit: "hearts", rank: "K" },
            { id: "2", suit: "spades", rank: "Q" }
        ];

        expect(
            BlackjackService.calculateHandValue(cards)
        ).toBe(20);
    });

    it("debe calcular el As como 1 cuando supera 21", () => {

        const cards: Card[] = [
            { id: "1", suit: "hearts", rank: "A" },
            { id: "2", suit: "spades", rank: "9" },
            { id: "3", suit: "clubs", rank: "5" }
        ];

        expect(
            BlackjackService.calculateHandValue(cards)
        ).toBe(15);
    });

    it("debe reconocer un Blackjack natural", () => {

        const cards: Card[] = [
            { id: "1", suit: "hearts", rank: "A" },
            { id: "2", suit: "spades", rank: "K" }
        ];

        expect(
            BlackjackService.isNaturalBlackjack(cards)
        ).toBe(true);
    });

    it("debe detectar cuando el jugador supera 21", () => {

        const cards: Card[] = [
            { id: "1", suit: "hearts", rank: "K" },
            { id: "2", suit: "spades", rank: "8" },
            { id: "3", suit: "clubs", rank: "5" }
        ];

        expect(
            BlackjackService.isBust(cards)
        ).toBe(true);
    });

});
