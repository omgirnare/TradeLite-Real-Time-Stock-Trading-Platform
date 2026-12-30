import mongoose from 'mongoose';

const watchlistItemSchema = new mongoose.Schema({
  symbol: { type: String, required: true, uppercase: true, trim: true, match: /^[A-Z][A-Z0-9.-]{0,9}$/ }
}, { timestamps: true });
watchlistItemSchema.index({ symbol: 1 }, { unique: true });

export default mongoose.model('WatchlistItem', watchlistItemSchema);

