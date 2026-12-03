
import type { GameResult } from "../models/Game";

export interface Settlement {
    result: GameResult;
    amountWon: number;
    amountReturned: number;
    balanceChange: number;
}

export class SettlementService {

    // Calcula el pago correspondiente a una mano
    static calculatePayout(
        bet: number,
        result: GameResult
    ): Settlement {

        if (!Number.isInteger(bet) || bet <= 0) {
            throw new Error(
                "La apuesta debe ser un número entero positivo."
            );
        }

        switch (result) {

            case "blackjack": {
                const profit = bet * 1.5;

                return {
                    result,
                    amountWon: profit,
                    amountReturned: bet,
                    balanceChange: profit + bet
                };
            }

            case "won": {
                return {
                    result,
                    amountWon: bet,
                    amountReturned: bet,
                    balanceChange: bet * 2
                };
            }

            case "push": {
                return {
                    result,
                    amountWon: 0,
                    amountReturned: bet,
                    balanceChange: bet
                };
            }

            case "lost": {
                return {
                    result,
                    amountWon: 0,
                    amountReturned: 0,
                    balanceChange: 0
                };
            }

            default:
                throw new Error(
                    "No se puede liquidar una mano sin resultado."
                );
        }
    }
}
