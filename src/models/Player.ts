
export type StreakType = "win" | "loss" | "none";

export interface Player {
    id: string;
    name: string;

    // Saldo de fichas ficticias
    balance: number;

    // Estadísticas de juego
    handsPlayed: number;
    handsWon: number;
    handsLost: number;
    handsTied: number;
    blackjacks: number;
    
    // Dinero ficticio acumulado
    totalWon: number;
    totalLost: number;

    // Rachas
    currentStreak: number;
    currentStreakType: StreakType;
    bestStreak: number;

    // Saldo máximo alcanzado
    highestBalance: number;
}
