import {expect} from 'chai';
import {SelectCard} from '../../src/server/inputs/SelectCard';
import {AquiferPumping} from '../../src/server/cards/base/AquiferPumping';
import {RoboticWorkforce} from '../../src/server/cards/base/RoboticWorkforce';
import {IoMiningIndustries} from '../../src/server/cards/base/IoMiningIndustries';
import {ICard} from '../../src/server/cards/ICard';
import {CardName} from '../../src/common/cards/CardName';

describe('SelectCard', () => {
  let aquiferPumping: ICard;
  let roboticWorkforce: ICard;
  let ioMiningIndustries: ICard;
  let selected: ReadonlyArray<ICard>;
  const cb = (cards: ReadonlyArray<ICard>) => {
    selected = cards;
    return undefined;
  };

  beforeEach(() => {
    aquiferPumping = new AquiferPumping();
    roboticWorkforce = new RoboticWorkforce();
    ioMiningIndustries = new IoMiningIndustries();
    selected = [];
  });

  it('Simple', () => {
    const selectCards = new SelectCard(
      'Select card',
      'Save',
      [aquiferPumping, ioMiningIndustries])
      .andThen(cb);

    selectCards.process({type: 'card', cards: [CardName.AQUIFER_PUMPING]});
    expect(selected).deep.eq([aquiferPumping]);

    selectCards.process({type: 'card', cards: [CardName.IO_MINING_INDUSTRIES]});
    expect(selected).deep.eq([ioMiningIndustries]);
  });

  it('Cannot select unavailable card', () => {
    const selectCards = new SelectCard(
      'Select card',
      'Save',
      [aquiferPumping, roboticWorkforce])
      .andThen(cb);

    expect(() => selectCards.process({type: 'card', cards: [CardName.DIRECTED_IMPACTORS]}))
      .to.throw(Error, /Card Directed Impactors not found/);
  });

  it('matches each selected name to a separate card before applying the choice', () => {
    const selection = {type: 'card' as const, cards: [CardName.AQUIFER_PUMPING, CardName.AQUIFER_PUMPING]};
    const hand = [aquiferPumping, roboticWorkforce];
    const input = new SelectCard('Discard two cards', 'Discard', hand, {min: 2, max: 2}).andThen(cb);
    expect(() => input.process(selection)).to.throw();
    expect(selected).to.be.empty;

    const secondCopy = new AquiferPumping();
    hand.push(secondCopy);
    input.process(selection);
    expect(selected[0]).to.equal(aquiferPumping);
    expect(selected[1]).to.equal(secondCopy);
  });

  it('Throws error when selected card was not enabled', () => {
    const selectCards = new SelectCard(
      'Select card',
      'Save',
      [aquiferPumping, roboticWorkforce, ioMiningIndustries],
      {enabled: [true, false, true]})
      .andThen(cb);

    selectCards.process({type: 'card', cards: [CardName.AQUIFER_PUMPING]});
    expect(selected).deep.eq([aquiferPumping]);

    selectCards.process({type: 'card', cards: [CardName.IO_MINING_INDUSTRIES]});
    expect(selected).deep.eq([ioMiningIndustries]);

    expect(() => selectCards.process({type: 'card', cards: [CardName.ROBOTIC_WORKFORCE]}))
      .to.throw(Error, /Robotic Workforce is not available/);
  });
});

