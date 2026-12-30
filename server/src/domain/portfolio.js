export function calculatePortfolio(orders) {
  const positions = new Map();
  for (const order of orders) {
    const position = positions.get(order.symbol) ?? { symbol: order.symbol, quantity: 0, costBasis: 0 };
    const delta = order.side === 'buy' ? Number(order.quantity) : -Number(order.quantity);
    const price = Number(order.price);
    if (delta > 0) position.costBasis += delta * price;
    else if (position.quantity > 0) position.costBasis *= Math.max(0, (position.quantity + delta) / position.quantity);
    position.quantity += delta;
    if (Math.abs(position.quantity) < 1e-9) { position.quantity = 0; position.costBasis = 0; }
    positions.set(order.symbol, position);
  }
  return [...positions.values()].filter(p => p.quantity > 1e-9)
    .map(p => ({ ...p, averageCost: p.costBasis / p.quantity }));
}

