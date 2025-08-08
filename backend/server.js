const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const db = require('./config/database');
const { createDefaultAdmin } = require('./config/defaultAdmin');

// Import routes
const authRoutes = require('./routes/auth');
const penggunaRoutes = require('./routes/pengguna');
const layananRoutes = require('./routes/layanan');
const layananMediaRoutes = require('./routes/layananMedia');
const pemesananRoutes = require('./routes/pemesanan');
const meetingRoutes = require('./routes/meeting');
const pembayaranRoutes = require('./routes/pembayaran');
const rekapRoutes = require('./routes/rekap');
const hasilAkhirRoutes = require('./routes/hasilAkhir');
const uploadRoutes = require('./routes/upload');
const documentsRoutes = require('./routes/documents');
const notificationsRoutes = require('./routes/notifications'); // Tambahkan ini
const contactRoutes = require('./routes/contact');
const analyticsRoutes = require('./routes/analytics'); // Tambahkan ini

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:", "http://localhost:5000"],
      mediaSrc: ["'self'", "data:", "blob:", "http://localhost:5000"],
      connectSrc: ["'self'", "http://localhost:5000"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 menit
  max: 200 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '250mb' }));
app.use(express.urlencoded({ extended: true, limit: '250mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
const documentsDir = path.join(__dirname, 'uploads/documents');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(documentsDir)) {
  fs.mkdirSync(documentsDir, { recursive: true });
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pengguna', penggunaRoutes);
app.use('/api/layanan', layananRoutes);
app.use('/api/layanan-media', layananMediaRoutes);
app.use('/api/pemesanan', pemesananRoutes);
app.use('/api/meeting', meetingRoutes);
app.use('/api/pembayaran', pembayaranRoutes);
app.use('/api/rekap', rekapRoutes);
app.use('/api/hasil-akhir', hasilAkhirRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/notifications', notificationsRoutes); // Tambahkan ini
app.use('/api/contact', contactRoutes);
app.use('/api/analytics', analyticsRoutes); // Tambahkan ini

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'MKVI Backend API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

// Initialize database and start server
const startServer = async () => {
  try {
    // Test database connection
    await db.execute('SELECT 1');
    console.log('✅ Database connected successfully');

    // Create default admin
    await createDefaultAdmin();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📝 API Documentation: http://localhost:${PORT}/api/health`);
      console.log(`📁 Upload directory: ${uploadsDir}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Menangani kesalahan yang tidak tertangkap
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // Mencatat kesalahan tetapi tidak menghentikan server
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Mencatat kesalahan tetapi tidak menghentikan server
});

startServer();