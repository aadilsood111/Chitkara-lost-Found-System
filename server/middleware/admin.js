const { findUserById } = require('../data/dataService');

const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const user = await findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Administrator privileges are required.'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Authorization check failed: ' + error.message });
  }
};

module.exports = adminMiddleware;
