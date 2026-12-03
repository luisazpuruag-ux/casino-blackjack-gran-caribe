
import { describe, it, expect } from "vitest";
import { SettlementService } from "../services/SettlementService";

describe("SettlementService", () => {

    it("debe pagar correctamente una victoria", () => {

        const result = SettlementService.calculatePayout(
            100,
            "won"
        );

        expect(result.amountWon).toBe(100);
        expect(result.amountReturned).toBe(100);
        expect(result.balanceChange).toBe(200);
    });

    it("debe pagar correctamente un Blackjack", () => {

        const result = SettlementService.calculatePayout(
            100,
            "blackjack"
        );

        expect(result.amountWon).toBe(150);
        expect(result.amountReturned).toBe(100);
        expect(result.balanceChange).toBe(250);
    });

    it("debe devolver la apuesta en un empate", () => {

        const result = SettlementService.calculatePayout(
            100,
            "push"
        );

        expect(result.amountWon).toBe(0);
        expect(result.amountReturned).toBe(100);
        expect(result.balanceChange).toBe(100);
    });

    it("no debe devolver dinero en una derrota", () => {

        const result = SettlementService.calculatePayout(
            100,
            "lost"
        );

        expect(result.balanceChange).toBe(0);
    });

    it("debe rechazar apuestas negativas", () => {

        expect(() =>
            SettlementService.calculatePayout(-100, "won")
        ).toThrow();
    });

});