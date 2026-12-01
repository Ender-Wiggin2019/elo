import {expect} from 'chai';
import {Tag} from '../../../src/common/cards/Tag';
import {QuantumPreview} from '../../../src/server/cards/commission/QuantumPreview';
import {testGame} from '../../TestGame';
import {fakeCard} from '../../TestingUtils';

describe('QuantumPreview', () => {
  const card = new QuantumPreview();

  it('costs 9 M€, requires a science tag and scores 1 VP', () => {
    const [, player] = testGame(1);
    player.megaCredits = 9;
    expect(card.canPlay(player)).to.be.false;
    player.tagsForTest = {[Tag.SCIENCE]: 1};
    expect(card.canPlay(player)).to.be.true;
    expect(card.cost).to.eq(9);
    expect(card.tags).to.deep.eq([Tag.SCIENCE, Tag.MARS]);
    expect(card.getVictoryPoints(player)).to.eq(1);
  });

  it('returns a privately viewed card to the top without drawing it into hand', () => {
    const [game, player] = testGame(2);
    const top = fakeCard();
    const earlierDiscard = fakeCard();
    game.projectDeck.drawPile.length = 0;
    game.projectDeck.discard(earlierDiscard);
    game.projectDeck.drawPile.push(top);
    const hand = [...player.cardsInHand];
    const logLength = game.gameLog.length;
    const choice = card.action(player);
    expect(choice.cards).to.deep.eq([top]);
    choice.process({type: 'card', cards: []});
    expect(game.resettable).to.be.false;
    expect(game.cardDrew).to.be.true;
    expect(game.gameLog).to.have.length(logLength);
    expect(game.projectDeck.discardPile).to.include(earlierDiscard);
    expect(game.projectDeck.drawOrThrow(game)).to.equal(top);
    expect(player.cardsInHand).to.deep.eq(hand);
  });

  it('discards only the viewed card and leaves the next card on top', () => {
    const [game, player] = testGame(2);
    const next = fakeCard();
    const top = fakeCard();
    game.projectDeck.drawPile.push(next, top);
    card.action(player).process({type: 'card', cards: [top.name]});
    expect(game.projectDeck.discardPile).to.include(top);
    expect(game.projectDeck.drawOrThrow(game)).to.equal(next);
  });

  it('can look after reshuffling discards, and cannot act if both piles are empty', () => {
    const [game, player] = testGame(1);
    game.projectDeck.drawPile.length = 0;
    game.projectDeck.discardPile.length = 0;
    expect(card.canAct(player)).to.be.false;
    const top = fakeCard();
    game.projectDeck.discard(top);
    expect(card.canAct(player)).to.be.true;
    const choice = card.action(player);
    expect(choice.cards).to.deep.eq([top]);
    choice.cb([]);
    expect(game.projectDeck.size()).to.eq(1);
    expect(game.projectDeck.drawOrThrow(game)).to.equal(top);
  });
});
