
import type { Card } from "./Card";
import type { GameResult } from "./Game";

// Resultados de una mano terminada
export type HandResult = Exclude<GameResult, "none">;

// Información histórica de cada mano
export interface HandHistory {
    id: string;
    playerId: string;

    // Cartas utilizadas
    playerCards: Card[];
    dealerCards: Card[];

    // Información de la apuesta
    bet: number;
    result: HandResult;

    // Saldo después de finalizar
    balanceAfter: number;

    // Fecha de la mano
    playedAt: string;
}
