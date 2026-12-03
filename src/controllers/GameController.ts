
import type { Player } from "../models/Player";
import type { Game, GameResult } from "../models/Game";
import type { Deck } from "../models/Deck";
import type { HandHistory } from "../models/HandHistory";

import { DeckService } from "../services/DeckService";
import { BlackjackService } from "../services/BlackjackService";
import { DealerService } from "../services/DealerService";
import { BettingService } from "../services/BettingService";
import { SettlementService } from "../services/SettlementService";
import {
    StorageService,
    type TableSettings
} from "../storage/StorageService";

export class GameController {

    private player: Player;
    private deck: Deck;
    private currentGame: Game | null = null;
    private history: HandHistory[] = [];

    private settings: TableSettings;

    constructor(
        player: Player,
        minimumBet: number,
        maximumBet: number,
        numberOfDecks: number
    ) {
        this.player = player;

        this.settings = {
            minimumBet,
            maximumBet,
            numberOfDecks
        };

        this.deck = DeckService.createDeck(numberOfDecks);
    }

    // Recupera una partida guardada
    static restore(): GameController | null {

        const savedState = StorageService.loadState();

        if (!savedState) {
            return null;
        }

        const controller = new GameController(
            savedState.player,
            savedState.settings.minimumBet,
            savedState.settings.maximumBet,
            savedState.settings.numberOfDecks
        );

        controller.player = savedState.player;
        controller.deck = savedState.deck;
        controller.currentGame = savedState.currentGame;
        controller.history = savedState.history;

        return controller;
    }

    // Guarda todo el estado del sistema
    private saveProgress(): void {

        StorageService.saveState({
            player: this.player,
            currentGame: this.currentGame,
            deck: this.deck,
            history: this.history,
            settings: this.settings
        });
    }

    // Consulta el jugador
    getPlayer(): Player {
        return { ...this.player };
    }

    // Consulta la partida actual
    getCurrentGame(): Game | null {

        if (!this.currentGame) {
            return null;
        }

        return {
            ...this.currentGame,
            playerCards: [...this.currentGame.playerCards],
            dealerCards: [...this.currentGame.dealerCards]
        };
    }

    // Consulta el historial
    getHistory(): HandHistory[] {

        return this.history.map(hand => ({
            ...hand,
            playerCards: [...hand.playerCards],
            dealerCards: [...hand.dealerCards]
        }));
    }

    // Consulta la configuración de la mesa
    getSettings(): TableSettings {
        return { ...this.settings };
    }

    // Actualiza la configuración de la mesa
    updateSettings(
        minimumBet: number,
        maximumBet: number,
        numberOfDecks: number
    ): void {

        if (
            this.currentGame !== null &&
            this.currentGame.status !== "finished"
        ) {
            throw new Error(
                "No puedes cambiar la configuración durante una partida."
            );
        }

        if (
            !Number.isInteger(minimumBet) ||
            !Number.isInteger(maximumBet) ||
            minimumBet < 1 ||
            maximumBet < minimumBet
        ) {
            throw new Error(
                "Las apuestas mínima y máxima no son válidas."
            );
        }

        if (
            !Number.isInteger(numberOfDecks) ||
            numberOfDecks < 1 ||
            numberOfDecks > 6
        ) {
            throw new Error(
                "Debes seleccionar entre 1 y 6 mazos."
            );
        }

        const decksChanged =
            numberOfDecks !== this.settings.numberOfDecks;

        this.settings = {
            minimumBet,
            maximumBet,
            numberOfDecks
        };

        if (decksChanged) {
            this.deck = DeckService.createDeck(numberOfDecks);
        }

        this.saveProgress();
    }

    // Reinicia el saldo y las estadísticas
    resetBalance(): void {

        if (
            this.currentGame !== null &&
            this.currentGame.status !== "finished"
        ) {
            throw new Error(
                "No puedes reiniciar el saldo durante una partida."
            );
        }

        this.player = {
            ...this.player,
            balance: 1000,
            handsPlayed: 0,
            handsWon: 0,
            handsLost: 0,
            handsTied: 0,
            blackjacks: 0,
            totalWon: 0,
            totalLost: 0,
            currentStreak: 0,
            currentStreakType: "none",
            bestStreak: 0,
            highestBalance: 1000
        };

        this.history = [];

        this.saveProgress();
    }

    // Recarga fichas de cortesía
    requestCourtesyChips(): void {

        if (
            this.currentGame !== null &&
            this.currentGame.status !== "finished"
        ) {
            throw new Error(
                "No puedes solicitar fichas durante una partida."
            );
        }

        if (
            this.player.balance >= this.settings.minimumBet
        ) {
            throw new Error(
                "Todavía tienes saldo suficiente para jugar."
            );
        }

        this.player = {
            ...this.player,
            balance: 1000,
            highestBalance: Math.max(
                this.player.highestBalance,
                1000
            )
        };

        this.saveProgress();
    }

    // Inicia una nueva partida
    startGame(bet: number): Game {

        if (
            this.currentGame !== null &&
            this.currentGame.status !== "finished"
        ) {
            throw new Error(
                "Ya existe una partida en curso."
            );
        }

        BettingService.validateBet(
            bet,
            this.player.balance,
            this.settings.minimumBet,
            this.settings.maximumBet
        );

        // Comprueba si es necesario renovar el mazo
        const totalCards =
            this.deck.cards.length + this.deck.usedCards.length;

        if (
            this.deck.cards.length < totalCards * 0.25
        ) {
            this.deck = DeckService.createDeck(
                this.settings.numberOfDecks
            );
        }

        // Descuenta la apuesta inicial
        this.player = {
            ...this.player,
            balance: this.player.balance - bet
        };

        const game: Game = {
            id: crypto.randomUUID(),
            playerId: this.player.id,
            playerCards: [],
            dealerCards: [],
            bet,
            doubled: false,
            status: "playing",
            result: "none",
            createdAt: new Date().toISOString()
        };

        this.currentGame = game;

        // Reparte dos cartas a cada participante
        game.playerCards.push(
            DeckService.drawCard(this.deck)
        );

        game.dealerCards.push(
            DeckService.drawCard(this.deck)
        );

        game.playerCards.push(
            DeckService.drawCard(this.deck)
        );

        game.dealerCards.push(
            DeckService.drawCard(this.deck)
        );

        // Comprueba Blackjack natural
        this.checkNaturalBlackjack();

        this.saveProgress();

        return this.getCurrentGame()!;
    }

    // Comprueba los Blackjacks naturales
    private checkNaturalBlackjack(): void {

        const game = this.requirePlayerTurn();

        const playerBlackjack =
            BlackjackService.isNaturalBlackjack(
                game.playerCards
            );

        const dealerBlackjack =
            BlackjackService.isNaturalBlackjack(
                game.dealerCards
            );

        if (playerBlackjack && dealerBlackjack) {

            this.finishGame("push");

        } else if (playerBlackjack) {

            this.finishGame("blackjack");

        } else if (dealerBlackjack) {

            this.finishGame("lost");
        }
    }

    // El jugador pide una carta
    hit(): Game {

        const game = this.requirePlayerTurn();

        const card = DeckService.drawCard(this.deck);

        game.playerCards.push(card);

        const total =
            BlackjackService.calculateHandValue(
                game.playerCards
            );

        if (total > 21) {

            this.finishGame("lost");

        } else if (total === 21) {

            this.stand();

        } else {

            this.saveProgress();
        }

        return this.getCurrentGame()!;
    }

    // El jugador se planta
    stand(): Game {

        const game = this.requirePlayerTurn();

        game.status = "dealer-turn";

        this.saveProgress();

        this.playDealerTurn();

        return this.getCurrentGame()!;
    }

    // Ejecuta el turno automático del crupier
    private playDealerTurn(): void {

        const game = this.currentGame;

        if (
            !game ||
            game.status !== "dealer-turn"
        ) {
            throw new Error(
                "No se puede ejecutar el turno del crupier."
            );
        }

        game.dealerCards = DealerService.playTurn(
            game.dealerCards,
            this.deck
        );

        const playerTotal =
            BlackjackService.calculateHandValue(
                game.playerCards
            );

        const dealerTotal =
            BlackjackService.calculateHandValue(
                game.dealerCards
            );

        if (dealerTotal > 21) {

            this.finishGame("won");

        } else if (playerTotal > dealerTotal) {

            this.finishGame("won");

        } else if (playerTotal < dealerTotal) {

            this.finishGame("lost");

        } else {

            this.finishGame("push");
        }
    }

    // El jugador dobla su apuesta
    double(): Game {

        const game = this.requirePlayerTurn();

        if (
            game.playerCards.length !== 2 ||
            game.doubled
        ) {
            throw new Error(
                "Solo puedes doblar con las dos cartas iniciales."
            );
        }

        if (this.player.balance < game.bet) {

            throw new Error(
                "No tienes saldo suficiente para doblar."
            );
        }

        // Descuenta la apuesta adicional
        this.player = {
            ...this.player,
            balance: this.player.balance - game.bet
        };

        game.bet *= 2;
        game.doubled = true;

        // Recibe una única carta adicional
        game.playerCards.push(
            DeckService.drawCard(this.deck)
        );

        if (
            BlackjackService.isBust(game.playerCards)
        ) {

            this.finishGame("lost");

        } else {

            this.stand();
        }

        return this.getCurrentGame()!;
    }

    // Finaliza y liquida una partida
    private finishGame(result: GameResult): void {

        const game = this.currentGame;

        if (
            !game ||
            game.status === "finished"
        ) {
            throw new Error(
                "La partida ya terminó o no existe."
            );
        }

        if (result === "none") {

            throw new Error(
                "El resultado de la partida no es válido."
            );
        }

        // Calcula el pago
        const settlement =
            SettlementService.calculatePayout(
                game.bet,
                result
            );

        // Calcula el nuevo saldo
        const newBalance =
            this.player.balance +
            settlement.balanceChange;

        // Actualiza las estadísticas
        this.updateStatistics(
            result,
            newBalance,
            settlement.amountWon,
            result === "lost" ? game.bet : 0
        );

        // Actualiza el resultado de la partida
        game.result = result;
        game.status = "finished";

        // Registra la mano en el historial
        const historyEntry: HandHistory = {

            id: crypto.randomUUID(),

            playerId: this.player.id,

            playerCards: [...game.playerCards],

            dealerCards: [...game.dealerCards],

            bet: game.bet,

            result,

            balanceAfter: this.player.balance,

            playedAt: new Date().toISOString()
        };

        this.history.push(historyEntry);

        // Guarda los datos automáticamente
        this.saveProgress();
    }

    // Comprueba que exista una partida en turno del jugador
    private requirePlayerTurn(): Game {

        if (
            !this.currentGame ||
            this.currentGame.status !== "playing"
        ) {
            throw new Error(
                "No hay una partida activa para el jugador."
            );
        }

        return this.currentGame;
    }

    private updateStatistics(
        result: GameResult,
        newBalance: number,
        amountWon: number,
        amountLost: number
    ): void {
        const won = result === "won" || result === "blackjack";
        const lost = result === "lost";

        const streakType = won ? "win" : lost ? "loss" : "none";
        const currentStreak =
            streakType === "none"
                ? 0
                : this.player.currentStreakType === streakType
                    ? this.player.currentStreak + 1
                    : 1;

        this.player = {
            ...this.player,
            balance: newBalance,
            handsPlayed: this.player.handsPlayed + 1,
            handsWon: this.player.handsWon + (won ? 1 : 0),
            handsLost: this.player.handsLost + (lost ? 1 : 0),
            handsTied: this.player.handsTied + (result === "push" ? 1 : 0),
            blackjacks: this.player.blackjacks + (result === "blackjack" ? 1 : 0),
            totalWon: this.player.totalWon + amountWon,
            totalLost: this.player.totalLost + amountLost,
            currentStreak,
            currentStreakType: streakType,
            bestStreak: Math.max(this.player.bestStreak, currentStreak),
            highestBalance: Math.max(this.player.highestBalance, newBalance)
        };
    }
}
