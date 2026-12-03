
import type { Player } from "../models/Player";
import type { GameResult } from "../models/Game";

export class StatisticsService {

    static updateStatistics(
        player: Player,
        result: GameResult,
        newBalance: number,
        profit: number = 0,
        loss: number = 0
    ): Player {

        const updatedPlayer: Player = {
            ...player,
            balance: newBalance,
            handsPlayed: player.handsPlayed + 1,
            totalWon: player.totalWon + profit,
            totalLost: player.totalLost + loss,
            highestBalance: Math.max(
                player.highestBalance,
                newBalance
            )
        };

        if (result === "won" || result === "blackjack") {

            updatedPlayer.handsWon++;

            updatedPlayer.currentStreak =
                player.currentStreakType === "win"
                    ? player.currentStreak + 1
                    : 1;

            updatedPlayer.currentStreakType = "win";

            updatedPlayer.bestStreak = Math.max(
                player.bestStreak,
                updatedPlayer.currentStreak
            );
        }

        else if (result === "lost") {

            updatedPlayer.handsLost++;

            updatedPlayer.currentStreak =
                player.currentStreakType === "loss"
                    ? player.currentStreak + 1
                    : 1;

            updatedPlayer.currentStreakType = "loss";
        }

        else if (result === "push") {

            updatedPlayer.handsTied++;
            updatedPlayer.currentStreak = 0;
            updatedPlayer.currentStreakType = "none";
        }

        if (result === "blackjack") {
            updatedPlayer.blackjacks++;
        }

        return updatedPlayer;
    }
}
