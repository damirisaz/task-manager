const jwt = require('jsonwebtoken');
const users = require('../store/users');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Токен не предоставлен' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await users.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Недействительный токен' });
    }

    // strip password if present
    const { password, ...safe } = user;
    req.user = safe;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Недействительный токен' });
  }
};

module.exports = auth;
