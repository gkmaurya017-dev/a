import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { query } from '../config/db.js';

const router = Router();

// ─── Get user's watchlist ───────────────────────────
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  try {
    const watchlist = await query(
      'SELECT * FROM watchlist WHERE user_id = ? ORDER BY created_at DESC',
      [req.userId]
    );
    res.json({ watchlist });
  } catch (err) {
    console.warn('Watchlist query failed:', err.message);
    res.json({ watchlist: [] });
  }
}));

// ─── Add to watchlist ───────────────────────────────
router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { ticker, companyName } = req.body;

  if (!ticker) {
    return res.status(400).json({ error: 'Ticker is required' });
  }

  try {
    await query(
      `INSERT INTO watchlist (user_id, ticker, company_name) 
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE company_name = VALUES(company_name)`,
      [req.userId, ticker.toUpperCase(), companyName || '']
    );

    res.json({ success: true, message: `${ticker.toUpperCase()} added to watchlist` });
  } catch (err) {
    console.error('Watchlist add error:', err.message);
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
}));

// ─── Remove from watchlist ──────────────────────────
router.delete('/:id', authMiddleware, asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    await query(
      'DELETE FROM watchlist WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
}));

export default router;
