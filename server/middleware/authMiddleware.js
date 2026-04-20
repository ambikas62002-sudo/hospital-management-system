const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token = req.cookies?.token;

  // Also support Authorization: Bearer <token>
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token expired or invalid' });
  }
};

module.exports = { protect };
