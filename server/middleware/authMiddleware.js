/**
 * Simple auth middleware that extracts user ID from Firebase token.
 * In production, use firebase-admin to verify tokens.
 * Here we do lightweight extraction for development.
 */
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Decode JWT payload (base64) — not cryptographically verified
    // For production, use firebase-admin's verifyIdToken
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64').toString()
    );

    req.userId = payload.user_id || payload.sub;
    req.userEmail = payload.email;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString()
      );
      req.userId = payload.user_id || payload.sub;
      req.userEmail = payload.email;
    } catch (e) {
      // Continue without auth
    }
  }
  next();
}
