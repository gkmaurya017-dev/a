import { Router } from 'express';
import axios from 'axios';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { query } from '../config/db.js';

const router = Router();
const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// ─── Run risk analysis ──────────────────────────────
router.post('/:ticker', authMiddleware, asyncHandler(async (req, res) => {
  const { ticker } = req.params;
  const userId = req.userId;

  try {
    // Call Python ML service
    const { data: mlResult } = await axios.post(`${ML_URL}/analyze`, {
      ticker: ticker.toUpperCase(),
    }, { timeout: 60000 });

    // Store in MySQL
    try {
      // Upsert company
      await query(
        `INSERT INTO companies (ticker, name, sector, industry) 
         VALUES (?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE name=VALUES(name), sector=VALUES(sector), industry=VALUES(industry)`,
        [ticker.toUpperCase(), mlResult.companyName || '', mlResult.sector || '', mlResult.industry || '']
      );

      const [company] = await query('SELECT id FROM companies WHERE ticker = ?', [ticker.toUpperCase()]);

      // Insert assessment
      await query(
        `INSERT INTO risk_assessments 
         (company_id, ticker, company_name, user_id, risk_score, risk_class, factors_json, ratios_json, recommendations_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          company?.id || null,
          ticker.toUpperCase(),
          mlResult.companyName || '',
          userId,
          mlResult.riskScore,
          mlResult.riskClass,
          JSON.stringify(mlResult.factors || []),
          JSON.stringify(mlResult.ratios || {}),
          JSON.stringify(mlResult.recommendations || []),
        ]
      );
    } catch (dbErr) {
      console.warn('MySQL save failed (continuing):', dbErr.message);
    }

    res.json(mlResult);
  } catch (err) {
    console.error('ML service error:', err.message);

    // Fallback: if ML service is down, return a basic error
    res.status(503).json({
      error: 'ML service unavailable. Make sure the Python service is running on port 5001.',
      hint: 'Run: cd ml-service && python app.py',
    });
  }
}));

// ─── Get analysis history ───────────────────────────
router.get('/history', authMiddleware, asyncHandler(async (req, res) => {
  try {
    const assessments = await query(
      `SELECT id, ticker, company_name, risk_score, risk_class, created_at 
       FROM risk_assessments 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [req.userId]
    );
    res.json({ assessments });
  } catch (err) {
    console.warn('History query failed:', err.message);
    res.json({ assessments: [] });
  }
}));

// ─── Get specific analysis ──────────────────────────
router.get('/:id', authMiddleware, asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Skip if id looks like 'history'
  if (id === 'history') return;

  try {
    const [assessment] = await query(
      `SELECT * FROM risk_assessments WHERE id = ? AND user_id = ?`,
      [id, req.userId]
    );

    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    res.json({
      ...assessment,
      factors: JSON.parse(assessment.factors_json || '[]'),
      ratios: JSON.parse(assessment.ratios_json || '{}'),
      recommendations: JSON.parse(assessment.recommendations_json || '[]'),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
}));

export default router;
