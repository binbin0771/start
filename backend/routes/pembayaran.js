const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, adminOnly, adminOrOwner } = require('../middlewares/auth');
const { uploadSingle } = require('../middlewares/upload');
const { generatePaymentCode } = require('../utils/codeGenerator');
const notificationService = require('../utils/notificationService');

const router = express.Router();

// Get all pembayaran (admin) or user's pembayaran (user)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const jenis_pembayaran = req.query.jenis_pembayaran || '';
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    let query = `
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori,
             a.nama_lengkap as admin_nama
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN admin a ON pb.admin_id = a.id
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM pembayaran pb';
    const params = [];

    // Filter by user if not admin
    if (req.user.role !== 'admin') {
      query += ' WHERE pb.pengguna_id = ?';
      countQuery += ' WHERE pengguna_id = ?';
      params.push(req.user.id);
    }

    // Add filters
    if (status) {
      const whereClause = params.length > 0 ? ' AND' : ' WHERE';
      query += `${whereClause} pb.status = ?`;
      countQuery += `${whereClause} status = ?`;
      params.push(status);
    }

    if (jenis_pembayaran) {
      const whereClause = params.length > 0 ? ' AND' : ' WHERE';
      query += `${whereClause} pb.jenis_pembayaran = ?`;
      countQuery += `${whereClause} jenis_pembayaran = ?`;
      params.push(jenis_pembayaran);
    }

    if (search) {
      const whereClause = params.length > 0 ? ' AND' : ' WHERE';
      query += `${whereClause} (p.kode_pemesanan LIKE ? OR p.nama_acara LIKE ?)`;
      countQuery += `${whereClause} (p.kode_pemesanan LIKE ? OR p.nama_acara LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY pb.dibuat_pada DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.execute(query, params);
    
    // Get count with same filters
    const countParams = params.slice(0, -2); // Remove limit and offset
    const [countRows] = await db.execute(countQuery, countParams);

    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        pembayaran: rows,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_items: total,
          items_per_page: limit
        }
      }
    });
  } catch (error) {
    console.error('Get pembayaran error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Get single pembayaran
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email, u.no_wa as pengguna_no_wa,
             l.nama_layanan, l.kategori, l.deskripsi as layanan_deskripsi,
             a.nama_lengkap as admin_nama, a.email as admin_email
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN admin a ON pb.admin_id = a.id
      WHERE pb.id = ?
    `;
    const params = [id];

    // Filter by user if not admin
    if (req.user.role !== 'admin') {
      query += ' AND pb.pengguna_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await db.execute(query, params);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pembayaran tidak ditemukan'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Get pembayaran error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Create pembayaran (user only)
router.post('/', authenticateToken, uploadSingle('bukti_pembayaran'), [
  body('pemesanan_id').isInt({ min: 1 }).withMessage('ID Pemesanan harus berupa angka'),
  body('jenis_pembayaran').isIn(['dp', 'pelunasan']).withMessage('Jenis pembayaran hanya boleh dp atau pelunasan'),
  body('total_biaya').isNumeric().withMessage('Total biaya harus berupa angka'),
  body('metode').isIn(['transfer melalui BCA DENGAN NO REKENING 1234567890']).withMessage('Metode pembayaran tidak valid')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors: errors.array()
      });
    }

    const {
      pemesanan_id,
      jenis_pembayaran,
      total_biaya,
      metode
    } = req.body;

    // Enhanced logging untuk debugging
    console.log('Payment request data:', {
      user_id: req.user.id,
      user_role: req.user.role,
      pemesanan_id,
      jenis_pembayaran,
      total_biaya
    });

    // Validasi pengguna dengan error handling yang lebih baik
    let userExists;
    try {
      [userExists] = await db.execute(
        'SELECT id, nama_lengkap, email FROM pengguna WHERE id = ?',
        [req.user.id]
      );
      
      console.log('User validation result:', {
        found: userExists.length > 0,
        user_data: userExists[0] || null
      });
    } catch (dbError) {
      console.error('Database error during user validation:', dbError);
      return res.status(500).json({
        success: false,
        message: 'Kesalahan database saat validasi pengguna'
      });
    }

    if (userExists.length === 0) {
      console.error('User not found in database:', {
        requested_user_id: req.user.id,
        token_payload: req.user
      });
      
      return res.status(400).json({
        success: false,
        message: 'ID Pengguna tidak valid atau tidak ditemukan. Silakan login ulang.'
      });
    }
    
    // Check if pemesanan exists and is validated
    const [pemesanan] = await db.execute(
      'SELECT id, pengguna_id, total_tagihan, status FROM pemesanan WHERE id = ?',
      [pemesanan_id]
    );

    if (pemesanan.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan'
      });
    }
    
    // Verify that pemesanan is validated
    if (pemesanan[0].status !== 'tervalidasi') {
      return res.status(400).json({
        success: false,
        message: 'Pemesanan harus divalidasi terlebih dahulu sebelum melakukan pembayaran'
      });
    }
    
    // Check if meeting exists for this pemesanan
    const [meeting] = await db.execute(
      'SELECT id, status FROM meeting WHERE pemesanan_id = ?',
      [pemesanan_id]
    );
    
    if (meeting.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Meeting harus dijadwalkan dan diselesaikan sebelum melakukan pembayaran'
      });
    }
    
    // Verify that meeting is completed
    if (meeting[0].status !== 'selesai') {
      return res.status(400).json({
        success: false,
        message: 'Meeting harus diselesaikan sebelum melakukan pembayaran'
      });
    }

    // Check if user owns this pemesanan
    if (req.user.role !== 'admin' && pemesanan[0].pengguna_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak'
      });
    }

    // Calculate payment details for 2-stage payment system
    const totalTagihan = parseFloat(pemesanan[0].total_tagihan);
    const dpAmount = totalTagihan * 0.5; // 50% DP
    const pelunasanAmount = totalTagihan * 0.5; // 50% Pelunasan
    
    // Get existing payments for this pemesanan
    const [existingPayments] = await db.execute(
      'SELECT * FROM pembayaran WHERE pemesanan_id = ? ORDER BY urutan ASC',
      [pemesanan_id]
    );
    
    console.log('Existing payments:', existingPayments);
    
    // Check payment stage logic
    const dpPayment = existingPayments.find(p => p.jenis_pembayaran === 'dp');
    const pelunasanPayment = existingPayments.find(p => p.jenis_pembayaran === 'pelunasan');
    
    console.log('Payment validation:', {
      dpPayment,
      pelunasanPayment,
      jenis_pembayaran,
      dpStatus: dpPayment?.status
    });
    
    let tahap_pembayaran = 1;
    let expectedAmount = dpAmount;
    let persentase_bayar = 50;
    
    // Validate payment stage
    if (jenis_pembayaran === 'dp') {
      if (dpPayment && dpPayment.status === 'lunas') {
        return res.status(400).json({
          success: false,
          message: 'DP sudah dibayar. Silakan lakukan pelunasan.'
        });
      }
      tahap_pembayaran = 1;
      expectedAmount = dpAmount;
      persentase_bayar = 50;
    } else if (jenis_pembayaran === 'pelunasan') {
      if (!dpPayment || dpPayment.status !== 'lunas') {
        return res.status(400).json({
          success: false,
          message: 'DP harus dibayar dan lunas terlebih dahulu sebelum pelunasan.'
        });
      }
      if (pelunasanPayment && pelunasanPayment.status === 'lunas') {
        return res.status(400).json({
          success: false,
          message: 'Pelunasan sudah dibayar. Pemesanan sudah lunas.'
        });
      }
      tahap_pembayaran = 2;
      expectedAmount = pelunasanAmount;
      persentase_bayar = 50;
    }
    
    // Validate payment amount
    const submittedAmount = parseFloat(total_biaya);
    if (Math.abs(submittedAmount - expectedAmount) > 1000) { // Allow 1000 rupiah tolerance
      return res.status(400).json({
        success: false,
        message: `Jumlah pembayaran tidak sesuai. ${jenis_pembayaran === 'dp' ? 'DP' : 'Pelunasan'} harus sebesar ${formatCurrency(expectedAmount)}`
      });
    }
  
    // Calculate remaining amount
    const sisaSetelahBayar = totalTagihan - (dpPayment && dpPayment.status === 'lunas' ? dpAmount : 0) - submittedAmount;
  
    const urutan = tahap_pembayaran;
  
    // Create pembayaran
    const [result] = await db.execute(`
      INSERT INTO pembayaran (
        pemesanan_id, pengguna_id, admin_id, jenis_pembayaran, urutan, tahap_pembayaran,
        sisa_tagihan, total_biaya, persentase_bayar, metode,
        url_bukti_pembayaran, tanggal_pembayaran
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [
      pemesanan_id,
      req.user.id,
      1, // Default admin ID
      jenis_pembayaran,
      urutan,
      tahap_pembayaran,
      sisaSetelahBayar,
      total_biaya,
      persentase_bayar,
      metode,
      req.file ? req.file.filename : null
    ]);

    // Update pemesanan payment status
    let statusPembayaran = 'belum_bayar';
    if (jenis_pembayaran === 'dp') {
      statusPembayaran = 'dp_dibayar';
    } else if (jenis_pembayaran === 'pelunasan') {
      statusPembayaran = 'lunas';
    }
    
    await db.execute('UPDATE pemesanan SET status_pembayaran = ? WHERE id = ?', [statusPembayaran, pemesanan_id]);

    // Get created pembayaran
    const [created] = await db.execute(`
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE pb.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Pembayaran berhasil dibuat',
      data: created[0]
    });
  } catch (error) {
    console.error('Create pembayaran error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Helper function to format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Update pembayaran status (admin only)
router.put('/:id/status', authenticateToken, adminOnly, [
  body('status').isIn(['pending', 'lunas', 'gagal']).withMessage('Status tidak valid'),
  body('diverifikasi').optional().isBoolean().withMessage('Diverifikasi harus boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { status, diverifikasi } = req.body;

    // Check if pembayaran exists
    const [existing] = await db.execute(
      'SELECT * FROM pembayaran WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pembayaran tidak ditemukan'
      });
    }

    // Build update query
    const updateFields = ['status = ?'];
    const updateValues = [status];

    if (diverifikasi !== undefined) {
      updateFields.push('diverifikasi = ?');
      updateValues.push(diverifikasi);
    }

    updateValues.push(id);

    const query = `UPDATE pembayaran SET ${updateFields.join(', ')} WHERE id = ?`;
    await db.execute(query, updateValues);

    // Get updated pembayaran
    const [updated] = await db.execute(`
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE pb.id = ?
    `, [id]);
    
    // Update pemesanan payment status when payment is verified
    if (status === 'lunas') {
      const pembayaran = updated[0];
      
      // Check if this completes the payment cycle
      const [allPayments] = await db.execute(
        'SELECT * FROM pembayaran WHERE pemesanan_id = ? AND status = "lunas"',
        [pembayaran.pemesanan_id]
      );
      
      let statusPembayaran = 'dp_dibayar';
      if (allPayments.length >= 2 || allPayments.some(p => p.jenis_pembayaran === 'pelunasan')) {
        statusPembayaran = 'lunas';
      }
      
      await db.execute(
        'UPDATE pemesanan SET status_pembayaran = ? WHERE id = ?',
        [statusPembayaran, pembayaran.pemesanan_id]
      );
    }
    
    // Create notification for user if payment is verified
    if (diverifikasi === true) {
      try {
        await notificationService.createUserNotification(updated[0].pengguna_id, {
          judul: 'Pembayaran Diverifikasi',
          pesan: `Pembayaran ${updated[0].jenis_pembayaran.toUpperCase()} untuk pemesanan ${updated[0].kode_pemesanan} telah diverifikasi`,
          tipe: 'payment',
          referensi_id: id,
          pengirim_id: req.user.id
        });
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
      }
    }

    res.json({
      success: true,
      message: 'Status pembayaran berhasil diperbarui',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update pembayaran status error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Get pembayaran by pemesanan (user can access their own)
router.get('/pemesanan/:pemesanan_id', authenticateToken, async (req, res) => {
  try {
    const { pemesanan_id } = req.params;

    // Check if user can access this pemesanan
    let pemesananQuery = 'SELECT id, pengguna_id FROM pemesanan WHERE id = ?';
    const pemesananParams = [pemesanan_id];

    if (req.user.role !== 'admin') {
      pemesananQuery += ' AND pengguna_id = ?';
      pemesananParams.push(req.user.id);
    }

    const [pemesanan] = await db.execute(pemesananQuery, pemesananParams);

    if (pemesanan.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan atau akses ditolak'
      });
    }

    // Get pembayaran for this pemesanan
    const [rows] = await db.execute(`
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE pb.pemesanan_id = ?
      ORDER BY pb.urutan ASC, pb.dibuat_pada ASC
    `, [pemesanan_id]);

    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Get pembayaran by pemesanan error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Get payment summary for pemesanan
router.get('/summary/:pemesanan_id', authenticateToken, async (req, res) => {
  try {
    const { pemesanan_id } = req.params;

    // Check access
    let pemesananQuery = 'SELECT * FROM pemesanan WHERE id = ?';
    const pemesananParams = [pemesanan_id];

    if (req.user.role !== 'admin') {
      pemesananQuery += ' AND pengguna_id = ?';
      pemesananParams.push(req.user.id);
    }

    const [pemesanan] = await db.execute(pemesananQuery, pemesananParams);
    if (pemesanan.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan'
      });
    }

    const totalTagihan = parseFloat(pemesanan[0].total_tagihan);
    const dpAmount = totalTagihan * 0.5;
    const pelunasanAmount = totalTagihan * 0.5;

    res.json({
      success: true,
      data: {
        total_tagihan: totalTagihan,
        dp_amount: dpAmount,
        pelunasan_amount: pelunasanAmount,
        status_pembayaran: pemesanan[0].status_pembayaran
      }
    });
  } catch (error) {
    console.error('Get payment summary error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Terjadi kesalahan server internal' 
    });
  }
});

// Delete pembayaran (admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if pembayaran exists
    const [existing] = await db.execute(
      'SELECT id FROM pembayaran WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pembayaran tidak ditemukan'
      });
    }

    // Delete pembayaran
    await db.execute('DELETE FROM pembayaran WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Pembayaran berhasil dihapus'
    });
  } catch (error) {
    console.error('Delete pembayaran error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

module.exports = router;