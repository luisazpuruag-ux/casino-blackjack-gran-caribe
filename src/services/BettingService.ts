
export class BettingService {

    // Valida si una apuesta puede realizarse
    static validateBet(
        bet: number,
        balance: number,
        minimumBet: number,
        maximumBet: number
    ): void {

        // Validar que sea un número entero positivo
        if (!Number.isInteger(bet) || bet <= 0) {
            throw new Error(
                "La apuesta debe ser un número entero positivo."
            );
        }

        // Validar configuración de la mesa
        if (
            !Number.isInteger(minimumBet) ||
            !Number.isInteger(maximumBet) ||
            minimumBet <= 0 ||
            maximumBet < minimumBet
        ) {
            throw new Error(
                "La configuración de apuestas no es válida."
            );
        }

        // Validar saldo
        if (!Number.isFinite(balance) || balance < 0) {
            throw new Error(
                "El saldo del jugador no es válido."
            );
        }

        // Validar apuesta mínima
        if (bet < minimumBet) {
            throw new Error(
                `La apuesta mínima es ${minimumBet} fichas.`
            );
        }

        // Validar apuesta máxima
        if (bet > maximumBet) {
            throw new Error(
                `La apuesta máxima es ${maximumBet} fichas.`
            );
        }

        // Validar que no supere el saldo disponible
        if (bet > balance) {
            throw new Error(
                "No tienes suficientes fichas para esta apuesta."
            );
        }
    }
}
