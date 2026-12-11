const crypto = require('crypto');
const jwt = require('jsonwebtoken');

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

exports.requireAdmin = (req, res, next) => {
  const expected = process.env.ADMIN_KEY;
  const provided = req.get('x-admin-key');
  if (!expected || !provided || !safeEqual(provided, expected)) {
    return res.status(401).send({ message: 'Admin access required' });
  }
  next();
};

exports.requireUser = (req, res, next) => {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ')
    ? header.slice(7)
    : (req.body && req.body.token) || req.query.token;

  if (!token) return res.status(401).send({ message: 'Please log in to continue', red: 1 });

  try {
    req.user = jwt.verify(token, process.env.TOKEN_SECRET);
    next();
  } catch (err) {
    res.status(401).send({ message: 'Session expired. Please log in again', red: 1 });
  }
};
