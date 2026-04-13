import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { initializeDatabase } from './config/db.js';
import stocksRouter from './routes/stocks.js';
import analysisRouter from './routes/analysis.js';
import watchlistRouter from './routes/watchlist.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// ─── Routes ─────────────────────────────────────────
app.use('/api/stocks', stocksRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/watchlist', watchlistRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────
async function start() {
  try {
    await initializeDatabase();
    console.log('✅ MySQL database initialized');
  } catch (err) {
    console.warn('⚠️  MySQL connection failed:', err.message);
    console.warn('   Running without MySQL — assessment history will not persist.');
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 StockRiskAI API Server running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
  });
}

start();
