const crypto = require('crypto');

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY || '';
  const supplied = req.get('x-admin-key') || '';
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  if (!expected) return res.status(503).json({ message: 'Admin access is not configured' });
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  return next();
}

module.exports = requireAdmin;
