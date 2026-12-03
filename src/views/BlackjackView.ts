
import type { Player } from "../models/Player";
import type { Game } from "../models/Game";
import type { Card } from "../models/Card";
import type { HandHistory } from "../models/HandHistory";
import type { TableSettings } from "../storage/StorageService";
import { BlackjackService } from "../services/BlackjackService";

export interface BlackjackActions {
  onStart: (bet: number) => void;
  onHit: () => void;
  onStand: () => void;
  onDouble: () => void;
  onUpdateSettings: (
    minimumBet: number,
    maximumBet: number,
    numberOfDecks: number
  ) => void;
  onResetBalance: () => void;
  onCourtesyChips: () => void;
}

function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, character => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function getSuitSymbol(suit: Card["suit"]): string {
  const symbols = {
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
    spades: "♠"
  };

  return symbols[suit];
}

function renderCard(card: Card): string {
  const red = card.suit === "hearts" || card.suit === "diamonds";

  return `
    <div class="playing-card ${red ? "red" : "black"}">
      <span class="card-rank">${card.rank}</span>
      <span class="card-suit">${getSuitSymbol(card.suit)}</span>
    </div>
  `;
}

function renderCardBack(): string {
  return `
    <div class="playing-card card-back">
      <div class="card-back-pattern">♠</div>
    </div>
  `;
}

function renderCards(cards: Card[]): string {
  return cards.map(renderCard).join("");
}

function getResultMessage(result: Game["result"]): string {
  const messages = {
    blackjack: "¡BLACKJACK! Ganaste 3:2",
    won: "¡FELICIDADES! Has ganado",
    lost: "Esta vez gana la casa",
    push: "Empate: apuesta devuelta",
    none: ""
  };

  return messages[result];
}

function getHistoryResult(result: HandHistory["result"]): string {
  return getResultMessage(result);
}

export function renderBlackjackView(
  root: HTMLElement,
  player: Player,
  game: Game | null,
  history: HandHistory[],
  message: string,
  actions: BlackjackActions,
  settings: TableSettings = {
    minimumBet: 10,
    maximumBet: 500,
    numberOfDecks: 1
  }
): void {
  const playing = game?.status === "playing";
  const finished = game?.status === "finished";
  const needsCourtesyChips = player.balance < settings.minimumBet;

  const dealerCards = game
    ? game.status === "playing"
      ? renderCards(game.dealerCards.slice(0, 1)) + renderCardBack()
      : renderCards(game.dealerCards)
    : "";

  const playerCards = game ? renderCards(game.playerCards) : "";

  const playerTotal = game
    ? BlackjackService.calculateHandValue(game.playerCards)
    : 0;

  const dealerTotal = game
    ? game.status === "playing"
      ? BlackjackService.calculateHandValue(game.dealerCards.slice(0, 1))
      : BlackjackService.calculateHandValue(game.dealerCards)
    : 0;

  const historyHTML = history.length === 0
    ? `<p class="empty-cards">Todavía no tienes partidas registradas.</p>`
    : `
      <div class="history-table-wrapper">
        <table class="history-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tus cartas</th>
              <th>Cartas del crupier</th>
              <th>Apuesta</th>
              <th>Resultado</th>
              <th>Saldo final</th>
            </tr>
          </thead>
          <tbody>
            ${[...history].reverse().map(hand => `
              <tr>
                <td>${escapeHTML(new Date(hand.playedAt).toLocaleString("es-ES"))}</td>
                <td>${renderCards(hand.playerCards)}</td>
                <td>${renderCards(hand.dealerCards)}</td>
                <td>${hand.bet.toLocaleString("es-ES")}</td>
                <td>${getHistoryResult(hand.result)}</td>
                <td>${hand.balanceAfter.toLocaleString("es-ES")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

  root.innerHTML = `
    <main class="casino">

      <header class="casino-header">
        <div class="brand">
          <span class="brand-icon">♠</span>
          <div>
            <h1>GRAN CARIBE</h1>
            <p>BLACKJACK TABLE</p>
          </div>
        </div>

        <div class="player-info">
          <span>JUGADOR</span>
          <strong>${escapeHTML(player.name)}</strong>
        </div>

        <div class="balance">
          <span>SALDO DISPONIBLE</span>
          <strong>
            ${player.balance.toLocaleString("es-ES")}
            <small>FICHAS</small>
          </strong>
        </div>
      </header>

      <section class="game-layout">

        <div class="table-area">
          <div class="table-decoration"></div>

          <div class="dealer-area">
            <h2>CRUPIER</h2>
            <div class="cards">
              ${dealerCards || '<span class="empty-cards">Esperando nueva partida</span>'}
            </div>
            ${game ? `<p class="hand-total">Puntos: ${playing ? dealerTotal + " + ?" : dealerTotal}</p>` : ""}
          </div>

          <div class="table-center">
            <span class="casino-emblem">♠</span>
            <p>CASINO GRAN CARIBE</p>
            <span>BUENA SUERTE</span>
          </div>

          <div class="player-area">
            <h2>TU MANO</h2>
            <div class="cards">
              ${playerCards || '<span class="empty-cards">Coloca tu apuesta para comenzar</span>'}
            </div>
            ${game ? `<p class="hand-total">Puntos: ${playerTotal}</p>` : ""}
          </div>

          <div class="bet-display">
            <span>APUESTA ACTUAL</span>
            <strong>${game ? game.bet.toLocaleString("es-ES") : "0"} fichas</strong>
          </div>
        </div>

        <aside class="control-panel">

          <section class="result-panel">
            <span>ESTADO DE LA PARTIDA</span>
            <h2>
              ${finished && game
                ? getResultMessage(game.result)
                : playing
                  ? "Tu turno"
                  : "Mesa disponible"}
            </h2>
            <p>${escapeHTML(message)}</p>
          </section>

          <section class="action-panel">
            ${!playing ? `
              <h3>NUEVA APUESTA</h3>

              ${needsCourtesyChips ? `
                <p>
                  Tu saldo está por debajo de la apuesta mínima.
                  Puedes solicitar fichas de cortesía.
                </p>
                <button id="courtesyButton" class="btn-primary">
                  SOLICITAR FICHAS
                </button>
              ` : `
                <label for="betAmount">Cantidad de fichas</label>
                <input
                  id="betAmount"
                  type="number"
                  min="${settings.minimumBet}"
                  max="${Math.min(settings.maximumBet, player.balance)}"
                  step="1"
                  value="${Math.min(50, settings.maximumBet, player.balance)}"
                />
                <p>
                  Mínimo: ${settings.minimumBet} |
                  Máximo: ${settings.maximumBet}
                </p>
                <button id="startGame" class="btn-primary">
                  REPARTIR CARTAS
                </button>
              `}
            ` : `
              <h3>TU TURNO</h3>
              <button id="hitButton" class="btn-primary">
                PEDIR CARTA
              </button>
              <button id="standButton" class="btn-secondary">
                PLANTARSE
              </button>
              <button
                id="doubleButton"
                class="btn-secondary"
                ${game.doubled || game.playerCards.length !== 2 || player.balance < game.bet ? "disabled" : ""}
              >
                DOBLAR APUESTA
              </button>
            `}
          </section>

          <section class="stats-panel">
            <h3>TUS ESTADÍSTICAS</h3>

            <div class="stat-row">
              <span>Manos jugadas</span>
              <strong>${player.handsPlayed}</strong>
            </div>

            <div class="stat-row">
              <span>Victorias</span>
              <strong>${player.handsWon}</strong>
            </div>

            <div class="stat-row">
              <span>Derrotas</span>
              <strong>${player.handsLost}</strong>
            </div>

            <div class="stat-row">
              <span>Empates</span>
              <strong>${player.handsTied}</strong>
            </div>

            <div class="stat-row">
              <span>Blackjacks</span>
              <strong>${player.blackjacks}</strong>
            </div>

            <div class="stat-row">
              <span>Mejor racha</span>
              <strong>${player.bestStreak}</strong>
            </div>

            <div class="stat-row">
              <span>Saldo máximo</span>
              <strong>${player.highestBalance.toLocaleString("es-ES")}</strong>
            </div>
          </section>

          <section class="money-panel">
            <div>
              <span>Ganancias acumuladas</span>
              <strong class="positive">${player.totalWon.toLocaleString("es-ES")}</strong>
            </div>

            <div>
              <span>Pérdidas acumuladas</span>
              <strong class="negative">${player.totalLost.toLocaleString("es-ES")}</strong>
            </div>
          </section>

          <section class="settings-panel">
            <h3>CONFIGURACIÓN DE LA MESA</h3>

            <label for="minimumBet">Apuesta mínima</label>
            <input
              id="minimumBet"
              type="number"
              min="1"
              step="1"
              value="${settings.minimumBet}"
              ${playing ? "disabled" : ""}
            />

            <label for="maximumBet">Apuesta máxima</label>
            <input
              id="maximumBet"
              type="number"
              min="1"
              step="1"
              value="${settings.maximumBet}"
              ${playing ? "disabled" : ""}
            />

            <label for="numberOfDecks">Número de mazos</label>
            <select id="numberOfDecks" ${playing ? "disabled" : ""}>
              ${[1, 2, 3, 4, 5, 6].map(number => `
                <option
                  value="${number}"
                  ${settings.numberOfDecks === number ? "selected" : ""}
                >
                  ${number} ${number === 1 ? "mazo" : "mazos"}
                </option>
              `).join("")}
            </select>

            <button
              id="saveSettings"
              class="btn-secondary"
              ${playing ? "disabled" : ""}
            >
              GUARDAR CONFIGURACIÓN
            </button>

            <button
              id="resetBalance"
              class="btn-secondary"
              ${playing ? "disabled" : ""}
            >
              REINICIAR SALDO
            </button>
          </section>

        </aside>
      </section>

      <section class="history-panel">
        <h3>HISTORIAL DE PARTIDAS</h3>
        ${historyHTML}
      </section>

      <footer class="casino-footer">
        <p>CASINO GRAN CARIBE · SALA DE PRÁCTICA</p>
        <span>FICHAS FICTICIAS · SIN VALOR MONETARIO</span>
      </footer>

    </main>
  `;

  root.querySelector<HTMLButtonElement>("#startGame")
    ?.addEventListener("click", () => {
      const input = root.querySelector<HTMLInputElement>("#betAmount");

      if (!input) return;

      actions.onStart(Number(input.value));
    });

  root.querySelector<HTMLButtonElement>("#hitButton")
    ?.addEventListener("click", actions.onHit);

  root.querySelector<HTMLButtonElement>("#standButton")
    ?.addEventListener("click", actions.onStand);

  root.querySelector<HTMLButtonElement>("#doubleButton")
    ?.addEventListener("click", actions.onDouble);

  root.querySelector<HTMLButtonElement>("#courtesyButton")
    ?.addEventListener("click", actions.onCourtesyChips);

  root.querySelector<HTMLButtonElement>("#saveSettings")
    ?.addEventListener("click", () => {
      const minimumInput = root.querySelector<HTMLInputElement>("#minimumBet");
      const maximumInput = root.querySelector<HTMLInputElement>("#maximumBet");
      const decksInput = root.querySelector<HTMLSelectElement>("#numberOfDecks");

      if (!minimumInput || !maximumInput || !decksInput) return;

      actions.onUpdateSettings(
        Number(minimumInput.value),
        Number(maximumInput.value),
        Number(decksInput.value)
      );
    });

  root.querySelector<HTMLButtonElement>("#resetBalance")
    ?.addEventListener("click", () => {
      const confirmed = window.confirm(
        "¿Estás seguro de que deseas reiniciar el saldo y las estadísticas?"
      );

      if (confirmed) {
        actions.onResetBalance();
      }
    });
}
