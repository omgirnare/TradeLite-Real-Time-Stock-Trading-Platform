import { Router } from 'express';
import mongoose from 'mongoose';
import WatchlistItem from '../models/WatchlistItem.js';
import Order from '../models/Order.js';
import { calculatePortfolio } from '../domain/portfolio.js';

const router = Router();
const validSymbol = value => typeof value === 'string' && /^[A-Za-z][A-Za-z0-9.-]{0,9}$/.test(value.trim());

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.get('/watchlist', async (_req, res, next) => {
  try { res.json(await WatchlistItem.find().sort({ symbol: 1 })); } catch (error) { next(error); }
});
router.post('/watchlist', async (req, res, next) => {
  try {
    const symbol = req.body?.symbol;
    if (!validSymbol(symbol)) return res.status(400).json({ error: 'Enter a valid ticker symbol (1–10 letters, numbers, dots or hyphens).' });
    const item = await WatchlistItem.create({ symbol: symbol.trim().toUpperCase() });
    res.status(201).json(item);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'That symbol is already on the watchlist.' });
    next(error);
  }
});
router.delete('/watchlist/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid watchlist item ID.' });
    const item = await WatchlistItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Watchlist item not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
});
router.get('/orders', async (_req, res, next) => {
  try { res.json(await Order.find().sort({ executedAt: -1 })); } catch (error) { next(error); }
});
router.post('/orders', async (req, res, next) => {
  try {
    const { symbol, side, quantity, price } = req.body ?? {};
    if (!validSymbol(symbol) || !['buy', 'sell'].includes(side) || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Provide a valid symbol, buy/sell side, and positive quantity and price.' });
    }
    if (side === 'sell') {
      const orders = await Order.find({ symbol: symbol.trim().toUpperCase() });
      const held = orders.reduce((sum, order) => sum + (order.side === 'buy' ? order.quantity : -order.quantity), 0);
      if (quantity > held + 1e-9) return res.status(400).json({ error: `Cannot sell ${quantity}; only ${Math.max(0, held)} shares are held.` });
    }
    res.status(201).json(await Order.create({ symbol: symbol.trim().toUpperCase(), side, quantity, price }));
  } catch (error) { next(error); }
});
router.get('/portfolio', async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ executedAt: 1 });
    res.json(calculatePortfolio(orders));
  } catch (error) { next(error); }
});

export default router;

