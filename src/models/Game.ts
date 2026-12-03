
import type { Card } from "./Card";

// Estados posibles de una partida
export type GameStatus =
    | "betting"
    | "playing"
    | "dealer-turn"
    | "finished";

// Resultados posibles
export type GameResult =
    | "blackjack"
    | "won"
    | "lost"
    | "push"
    | "none";

// Información de una partida
export interface Game {
    id: string;

    playerId: string;

    // Cartas de cada participante
    playerCards: Card[];
    dealerCards: Card[];

    // Información de la apuesta
    bet: number;
    doubled: boolean;

    // Estado y resultado
    status: GameStatus;
    result: GameResult;

    // Fecha de creación
    createdAt: string;
}
