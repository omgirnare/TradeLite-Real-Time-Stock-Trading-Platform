import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import api from './routes/api.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use('/api', api);
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  if (error.status === 413) return res.status(413).json({ error: 'Request body too large.' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Request validation failed.' });
  res.status(500).json({ error: 'Unexpected server error.' });
});

const port = Number(process.env.PORT) || 5000;
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required. Copy .env.example to .env.');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(port, () => console.log(`TradeLite API listening on ${port}`)))
  .catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });

