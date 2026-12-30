import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePortfolio } from '../src/domain/portfolio.js';

test('calculates quantity and weighted average cost across buys', () => {
  const result = calculatePortfolio([
    { symbol: 'ACME', side: 'buy', quantity: 2, price: 10 },
    { symbol: 'ACME', side: 'buy', quantity: 3, price: 20 }
  ]);
  assert.deepEqual(result, [{ symbol: 'ACME', quantity: 5, costBasis: 80, averageCost: 16 }]);
});

test('reduces cost basis proportionally after a partial sale', () => {
  const result = calculatePortfolio([
    { symbol: 'ACME', side: 'buy', quantity: 4, price: 25 },
    { symbol: 'ACME', side: 'sell', quantity: 1, price: 40 }
  ]);
  assert.equal(result[0].quantity, 3);
  assert.equal(result[0].costBasis, 75);
  assert.equal(result[0].averageCost, 25);
});

test('omits a fully closed position', () => {
  assert.deepEqual(calculatePortfolio([
    { symbol: 'ACME', side: 'buy', quantity: 1, price: 25 },
    { symbol: 'ACME', side: 'sell', quantity: 1, price: 30 }
  ]), []);
});

