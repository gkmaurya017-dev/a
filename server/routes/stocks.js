import { Router } from 'express';
import axios from 'axios';
import { asyncHandler } from '../middleware/errorHandler.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();
const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// ─── Search stocks (via Python ML service) ──────────
router.get('/search', optionalAuth, asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ results: [] });

  try {
    const { data } = await axios.get(`${ML_URL}/stock/search`, {
      params: { q },
      timeout: 10000,
    });
    res.json(data);
  } catch (err) {
    console.error('Search error:', err.message);
    res.json({ results: [] });
  }
}));

// ─── Get company overview (via Python ML service) ───
router.get('/:ticker', optionalAuth, asyncHandler(async (req, res) => {
  const { ticker } = req.params;

  try {
    const { data } = await axios.get(`${ML_URL}/stock/${ticker.toUpperCase()}`, {
      timeout: 60000,
    });
    res.json(data);
  } catch (err) {
    console.error('Overview error:', err.message);
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.status(500).json({ error: 'Failed to fetch company data' });
  }
}));

// ─── Get stock price history (via Python ML service) ─
router.get('/:ticker/price', optionalAuth, asyncHandler(async (req, res) => {
  const { ticker } = req.params;

  try {
    const { data } = await axios.get(`${ML_URL}/stock/${ticker.toUpperCase()}/price`, {
      timeout: 60000,
    });
    res.json(data);
  } catch (err) {
    console.error('Price error:', err.message);
    res.json({ prices: [] });
  }
}));

// ─── Get financial statements (via Python ML service) ─
router.get('/:ticker/financials', optionalAuth, asyncHandler(async (req, res) => {
  const { ticker } = req.params;

  try {
    const { data } = await axios.get(`${ML_URL}/stock/${ticker.toUpperCase()}/financials`, {
      timeout: 60000,
    });
    res.json(data);
  } catch (err) {
    console.error('Financials error:', err.message);
    res.json({ financials: [] });
  }
}));

export default router;
