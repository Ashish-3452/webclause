const jwt = require('jsonwebtoken');
const User = require('../models/User');

/*
 * Bearer-token auth. The token alone is not trusted for long-lived facts:
 * the account must still exist, the role comes from the database (so a demoted or
 * deleted user loses access immediately), and tokens issued before the last
 * password change are rejected (a reset logs out every other device).
 */
module.exports = async (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Token is not valid' });
  }
  try {
    const user = decoded && typeof decoded.id === 'string' && /^[a-f0-9]{24}$/i.test(decoded.id) ? await User.findById(decoded.id).select('role passwordChangedAt').lean() : null;
    if (!user) return res.status(401).json({ message: 'Session expired. Please log in again.' });
    if (user.passwordChangedAt && (decoded.iat || 0) * 1000 < new Date(user.passwordChangedAt).getTime() - 1000) {
      return res.status(401).json({ message: 'Your password was changed. Please log in again.' });
    }
    req.user = { id: String(user._id), role: user.role };
    next();
  } catch (err) {
    console.error('[auth]', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
