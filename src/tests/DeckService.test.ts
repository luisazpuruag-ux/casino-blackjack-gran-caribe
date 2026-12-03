
import { describe, it, expect } from "vitest";
import { DeckService } from "../services/DeckService";

describe("DeckService", () => {

  it("debe crear un mazo con 52 cartas", () => {
    const deck = DeckService.createDeck(1);

    expect(deck.cards).toHaveLength(52);
    expect(deck.numberOfDecks).toBe(1);
  });

  it("debe crear seis mazos con 312 cartas", () => {
    const deck = DeckService.createDeck(6);

    expect(deck.cards).toHaveLength(312);
    expect(deck.numberOfDecks).toBe(6);
  });

  it("no debe permitir crear menos de un mazo", () => {
    expect(() => DeckService.createDeck(0)).toThrow();
  });

  it("no debe permitir crear más de seis mazos", () => {
    expect(() => DeckService.createDeck(7)).toThrow();
  });

  it("no debe permitir cantidades decimales de mazos", () => {
    expect(() => DeckService.createDeck(2.5)).toThrow();
  });

  it("debe extraer una carta y registrarla como utilizada", () => {
    const deck = DeckService.createDeck(1);
    const initialLength = deck.cards.length;

    const card = DeckService.drawCard(deck);

    expect(deck.cards).toHaveLength(initialLength - 1);
    expect(deck.usedCards).toContainEqual(card);
  });

  it("no debe repetir una carta extraída", () => {
    const deck = DeckService.createDeck(1);
    const extractedCards = new Set<string>();

    for (let i = 0; i < 52; i++) {
      const card = DeckService.drawCard(deck);
      extractedCards.add(card.id);
    }

    expect(extractedCards.size).toBe(52);
    expect(deck.cards).toHaveLength(0);
  });

  it("debe lanzar un error cuando no quedan cartas", () => {
    const deck = DeckService.createDeck(1);

    for (let i = 0; i < 52; i++) {
      DeckService.drawCard(deck);
    }

    expect(() => DeckService.drawCard(deck)).toThrow();
  });

  it("debe conservar todas las cartas al barajar", () => {
    const deck = DeckService.createDeck(1);
    const originalIds = deck.cards.map(card => card.id).sort();

    const shuffled = DeckService.shuffleCards(deck.cards);
    const shuffledIds = shuffled.map(card => card.id).sort();

    expect(shuffled).toHaveLength(52);
    expect(shuffledIds).toEqual(originalIds);
  });
});
