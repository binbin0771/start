const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Tambahkan ini di middleware authenticateToken
const authenticateToken = async (req, res, next) => {
  // Cek header Authorization
  const authHeader = req.headers['authorization'];
  
  // Cek query parameter token jika header tidak ada
  const queryToken = req.query.token;
  
  let token;
  
  if (authHeader) {
    token = authHeader.split(' ')[1];
  } else if (queryToken) {
    token = queryToken;
  }
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }
  
  // Verifikasi token dan validasi user di database
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Validasi apakah user masih ada di database
    let userExists;
    if (decoded.role === 'admin') {
      [userExists] = await db.execute(
        'SELECT id, email, nama_lengkap FROM admin WHERE id = ?',
        [decoded.id]
      );
    } else {
      [userExists] = await db.execute(
        'SELECT id, email, nama_lengkap FROM pengguna WHERE id = ?',
        [decoded.id]
      );
    }
    
    if (userExists.length === 0) {
      console.error('User from token not found in database:', {
        token_user_id: decoded.id,
        token_role: decoded.role
      });
      
      return res.status(401).json({
        success: false,
        message: 'User tidak ditemukan. Silakan login ulang.'
      });
    }
    
    req.user = {
      ...decoded,
      nama_lengkap: userExists[0].nama_lengkap
    };
    
    // Tambahkan logging lebih detail
    console.log('Authenticated user:', {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      endpoint: req.originalUrl,
      method: req.method
    });
    
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Silakan login ulang.'
      });
    }
    
    return res.status(403).json({
      success: false,
      message: 'Invalid token. Silakan login ulang.'
    });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

const userOnly = (req, res, next) => {
  if (req.user.role !== 'pengguna') {
    return res.status(403).json({
      success: false,
      message: 'User access required'
    });
  }
  next();
};

const adminOrOwner = async (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  
  // Check if user is accessing their own data
  // Perbaikan: Gunakan req.params.id jika pengguna_id tidak ada
  const resourceUserId = req.params.pengguna_id || req.params.id || req.body.pengguna_id;
  
  // Tambahkan logging untuk debug
  console.log('User ID:', req.user.id);
  console.log('Resource User ID:', resourceUserId);
  
  if (req.user.role === 'pengguna' && req.user.id == resourceUserId) {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Access denied'
  });
};

module.exports = {
  authenticateToken,
  adminOnly,
  userOnly,
  adminOrOwner
};