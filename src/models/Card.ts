
// Palos disponibles en una baraja de Blackjack
export type Suit =
    | "hearts"
    | "diamonds"
    | "clubs"
    | "spades";

// Valores que puede tener una carta
export type Rank =
    | "A"
    | "2"
    | "3"
    | "4"
    | "5"
    | "6"
    | "7"
    | "8"
    | "9"
    | "10"
    | "J"
    | "Q"
    | "K";

// Estructura de una carta
export interface Card {
    id: string;
    suit: Suit;
    rank: Rank;
}
