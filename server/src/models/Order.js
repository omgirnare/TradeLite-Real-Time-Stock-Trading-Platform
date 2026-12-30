import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  symbol: { type: String, required: true, uppercase: true, trim: true, match: /^[A-Z][A-Z0-9.-]{0,9}$/ },
  side: { type: String, required: true, enum: ['buy', 'sell'] },
  quantity: { type: Number, required: true, min: 0.000001 },
  price: { type: Number, required: true, min: 0.000001 },
  executedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);

