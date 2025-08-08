const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Get all notifications for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filter = req.query.filter || 'all';
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE penerima_id = ?';
    const queryParams = [req.user.id];
    
    if (filter === 'read') {
      whereClause += ' AND dibaca = 1';
    } else if (filter === 'unread') {
      whereClause += ' AND dibaca = 0';
    }
    
    // Get total count
    const [countResult] = await db.execute(
      `SELECT COUNT(*) as total FROM notifikasi ${whereClause}`,
      queryParams
    );
    
    // Get notifications
    const [notifications] = await db.execute(
      `SELECT * FROM notifikasi ${whereClause} ORDER BY dibuat_pada DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );
    
    // Transformasi data sebelum mengirim ke frontend
    const transformedNotifications = notifications.map(notification => {
      const transformed = {
        id: notification.id,
        title: notification.judul,
        message: notification.pesan,
        read: notification.dibaca,
        type: notification.tipe,
        reference_id: notification.referensi_id,
        created_at: notification.dibuat_pada,
        updated_at: notification.diperbarui_pada
      };
      console.log('Original notification:', notification);
      console.log('Transformed notification:', transformed);
      return transformed;
    });
    
    res.json({
      success: true,
      data: {
        data: transformedNotifications,
        pagination: {
          total: countResult[0].total,
          page,
          limit,
          pages: Math.ceil(countResult[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil notifikasi'
    });
  }
});

// Get unread notification count
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const [result] = await db.execute(
      'SELECT COUNT(*) as count FROM notifikasi WHERE penerima_id = ? AND dibaca = 0',
      [req.user.id]
    );
    
    res.json({
      success: true,
      data: {
        count: result[0].count
      }
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil jumlah notifikasi belum dibaca'
    });
  }
});

// Mark notification as read
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.id;
    
    // Check if notification exists and belongs to user
    const [notification] = await db.execute(
      'SELECT * FROM notifikasi WHERE id = ? AND penerima_id = ?',
      [notificationId, req.user.id]
    );
    
    if (notification.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notifikasi tidak ditemukan'
      });
    }
    
    // Update notification
    await db.execute(
      'UPDATE notifikasi SET dibaca = 1, diperbarui_pada = NOW() WHERE id = ?',
      [notificationId]
    );
    
    res.json({
      success: true,
      message: 'Notifikasi ditandai sebagai dibaca'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menandai notifikasi sebagai dibaca'
    });
  }
});

// Mark all notifications as read
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    await db.execute(
      'UPDATE notifikasi SET dibaca = 1, diperbarui_pada = NOW() WHERE penerima_id = ? AND dibaca = 0',
      [req.user.id]
    );
    
    res.json({
      success: true,
      message: 'Semua notifikasi ditandai sebagai dibaca'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menandai semua notifikasi sebagai dibaca'
    });
  }
});

// Delete notification
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.id;
    
    // Check if notification exists and belongs to user
    const [notification] = await db.execute(
      'SELECT * FROM notifikasi WHERE id = ? AND penerima_id = ?',
      [notificationId, req.user.id]
    );
    
    if (notification.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notifikasi tidak ditemukan'
      });
    }
    
    // Delete notification
    await db.execute(
      'DELETE FROM notifikasi WHERE id = ?',
      [notificationId]
    );
    
    res.json({
      success: true,
      message: 'Notifikasi berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus notifikasi'
    });
  }
});

// Tambahkan ini di bagian atas file, setelah import yang sudah ada
const { adminOnly } = require('../middlewares/auth');
const notificationService = require('../utils/notificationService');

// Tambahkan endpoint ini sebelum module.exports

// Create test notification for current user (for testing)
router.post('/test', authenticateToken, async (req, res) => {
  try {
    const notificationId = await notificationService.createNotification({
      penerima_id: req.user.id,
      pengirim_id: req.user.id,
      judul: 'Notifikasi Test',
      pesan: 'Ini adalah notifikasi test untuk menguji fitur notifikasi',
      tipe: 'system',
      referensi_id: null
    });

    res.status(201).json({
      success: true,
      message: 'Notifikasi test berhasil dibuat',
      data: { id: notificationId }
    });
  } catch (error) {
    console.error('Error creating test notification:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat notifikasi test'
    });
  }
});

// Create notification (admin only)
router.post('/', authenticateToken, adminOnly, [
  body('penerima_id').isInt().withMessage('ID penerima harus berupa angka'),
  body('judul').isString().notEmpty().withMessage('Judul tidak boleh kosong'),
  body('pesan').isString().notEmpty().withMessage('Pesan tidak boleh kosong'),
  body('tipe').optional().isIn(['order', 'payment', 'meeting', 'system']).withMessage('Tipe tidak valid'),
  body('referensi_id').optional().isInt().withMessage('ID referensi harus berupa angka')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { penerima_id, judul, pesan, tipe, referensi_id } = req.body;

    const notificationId = await notificationService.createNotification({
      penerima_id,
      pengirim_id: req.user.id,
      judul,
      pesan,
      tipe: tipe || 'system',
      referensi_id: referensi_id || null
    });

    res.status(201).json({
      success: true,
      message: 'Notifikasi berhasil dibuat',
      data: { id: notificationId }
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat notifikasi'
    });
  }
});

// Create notification for all admins (admin only)
router.post('/admin', authenticateToken, adminOnly, [
  body('judul').isString().notEmpty().withMessage('Judul tidak boleh kosong'),
  body('pesan').isString().notEmpty().withMessage('Pesan tidak boleh kosong'),
  body('tipe').optional().isIn(['order', 'payment', 'meeting', 'system']).withMessage('Tipe tidak valid'),
  body('referensi_id').optional().isInt().withMessage('ID referensi harus berupa angka')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { judul, pesan, tipe, referensi_id } = req.body;

    const notificationIds = await notificationService.createAdminNotification({
      pengirim_id: req.user.id,
      judul,
      pesan,
      tipe: tipe || 'system',
      referensi_id: referensi_id || null
    });

    res.status(201).json({
      success: true,
      message: 'Notifikasi untuk admin berhasil dibuat',
      data: { ids: notificationIds }
    });
  } catch (error) {
    console.error('Error creating admin notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat notifikasi untuk admin'
    });
  }
});

module.exports = router;