const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, adminOnly, adminOrOwner } = require('../middlewares/auth');
const { uploadMultiple } = require('../middlewares/upload');
const notificationService = require('../utils/notificationService');

const router = express.Router();

// Get all hasil akhir (admin) or user's hasil akhir (user)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    let query = `
      SELECT ha.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email, u.no_wa as pengguna_no_wa,
             l.nama_layanan, l.kategori,
             a.nama_lengkap as admin_nama
      FROM hasil_akhir ha
      LEFT JOIN pemesanan p ON ha.pemesanan_id = p.id
      LEFT JOIN pengguna u ON ha.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN admin a ON ha.admin_id = a.id
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM hasil_akhir ha';
    const params = [];

    // Filter by user if not admin
    if (req.user.role !== 'admin') {
      query += ' WHERE ha.pengguna_id = ?';
      countQuery += ' WHERE pengguna_id = ?';
      params.push(req.user.id);
    }

    // Add filters
    if (status) {
      const whereClause = params.length > 0 ? ' AND' : ' WHERE';
      query += `${whereClause} ha.status_pengerjaan = ?`;
      countQuery += `${whereClause} status_pengerjaan = ?`;
      params.push(status);
    }

    if (search) {
      const whereClause = params.length > 0 ? ' AND' : ' WHERE';
      query += `${whereClause} (p.kode_pemesanan LIKE ? OR p.nama_acara LIKE ?)`;
      countQuery += `${whereClause} (p.kode_pemesanan LIKE ? OR p.nama_acara LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY ha.dibuat_pada DESC LIMIT ? OFFSET ?';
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
        hasil_akhir: rows,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_items: total,
          items_per_page: limit
        }
      }
    });
  } catch (error) {
    console.error('Get hasil akhir error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single hasil akhir
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT ha.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan, p.lokasi_acara,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email, u.no_wa as pengguna_no_wa,
             l.nama_layanan, l.kategori, l.deskripsi as layanan_deskripsi,
             a.nama_lengkap as admin_nama, a.email as admin_email
      FROM hasil_akhir ha
      LEFT JOIN pemesanan p ON ha.pemesanan_id = p.id
      LEFT JOIN pengguna u ON ha.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN admin a ON ha.admin_id = a.id
      WHERE ha.id = ?
    `;
    const params = [id];

    // Filter by user if not admin
    if (req.user.role !== 'admin') {
      query += ' AND ha.pengguna_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await db.execute(query, params);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hasil akhir tidak ditemukan'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Get hasil akhir error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create hasil akhir (admin only)
router.post('/', authenticateToken, adminOnly, uploadMultiple('file_hasil', 10), [
  body('pemesanan_id').isInt({ min: 1 }).withMessage('Pemesanan ID harus berupa angka'),
  body('pengguna_id').isInt({ min: 1 }).withMessage('Pengguna ID harus berupa angka'),
  body('deskripsi_hasil').trim().isLength({ min: 10 }).withMessage('Deskripsi hasil minimal 10 karakter'),
  body('alamat_pengiriman').trim().isLength({ min: 10 }).withMessage('Alamat pengiriman minimal 10 karakter')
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

    const {
      pemesanan_id,
      pengguna_id,
      deskripsi_hasil,
      catatan_admin,
      alamat_pengiriman,
      metode_pengiriman,
      tanggal_selesai
    } = req.body;

    // Check if pemesanan exists and payment is complete
    const [pemesanan] = await db.execute(`
      SELECT p.*, 
             (SELECT COUNT(*) FROM pembayaran pb WHERE pb.pemesanan_id = p.id AND pb.status = 'lunas') as payment_count,
             (SELECT SUM(pb.total_biaya) FROM pembayaran pb WHERE pb.pemesanan_id = p.id AND pb.status = 'lunas') as total_paid
      FROM pemesanan p 
      WHERE p.id = ? AND p.status = 'tervalidasi'
    `, [pemesanan_id]);

    if (pemesanan.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan atau belum tervalidasi'
      });
    }

    // Check if payment is complete (both DP and final payment)
    const totalTagihan = parseFloat(pemesanan[0].total_tagihan);
    const totalPaid = parseFloat(pemesanan[0].total_paid || 0);
    
    if (totalPaid < totalTagihan) {
      return res.status(400).json({
        success: false,
        message: 'Pembayaran belum lunas. Hasil akhir hanya dapat dibuat setelah pembayaran lengkap.'
      });
    }

    // Check if hasil akhir already exists
    const [existingHasil] = await db.execute(
      'SELECT id FROM hasil_akhir WHERE pemesanan_id = ?',
      [pemesanan_id]
    );

    if (existingHasil.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Hasil akhir untuk pemesanan ini sudah ada'
      });
    }

    // Process uploaded files
    let fileHasil = [];
    if (req.files && req.files.length > 0) {
      fileHasil = req.files.map(file => ({
        filename: file.filename,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      }));
    }

    // Create hasil akhir
    const [result] = await db.execute(`
      INSERT INTO hasil_akhir (
        pemesanan_id, admin_id, pengguna_id, deskripsi_hasil, catatan_admin,
        alamat_pengiriman, metode_pengiriman, tanggal_selesai, file_hasil
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      pemesanan_id,
      req.user.id,
      pengguna_id,
      deskripsi_hasil,
      catatan_admin || null,
      alamat_pengiriman,
      metode_pengiriman || 'flashdisk',
      tanggal_selesai || null,
      JSON.stringify(fileHasil)
    ]);

    // Update pemesanan status
    await db.execute(
      'UPDATE pemesanan SET status_pengerjaan = "selesai" WHERE id = ?',
      [pemesanan_id]
    );

    // Create notification for user
    try {
      await notificationService.createUserNotification(pengguna_id, {
        judul: 'Hasil Akhir Siap',
        pesan: `Hasil akhir untuk pemesanan ${pemesanan[0].kode_pemesanan} telah selesai dan siap untuk pengiriman.`,
        tipe: 'hasil',
        referensi_id: result.insertId,
        pengirim_id: req.user.id
      });
    } catch (notifError) {
      console.error('Error creating notification:', notifError);
    }

    // Get created hasil akhir
    const [created] = await db.execute(`
      SELECT ha.*, 
             p.kode_pemesanan, p.nama_acara,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori
      FROM hasil_akhir ha
      LEFT JOIN pemesanan p ON ha.pemesanan_id = p.id
      LEFT JOIN pengguna u ON ha.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE ha.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Hasil akhir berhasil dibuat',
      data: created[0]
    });
  } catch (error) {
    console.error('Create hasil akhir error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update hasil akhir (admin only)
router.put('/:id', authenticateToken, adminOnly, uploadMultiple('file_hasil', 10), [
  body('deskripsi_hasil').optional().trim().isLength({ min: 10 }).withMessage('Deskripsi hasil minimal 10 karakter'),
  body('alamat_pengiriman').optional().trim().isLength({ min: 10 }).withMessage('Alamat pengiriman minimal 10 karakter')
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

    const { id } = req.params;
    const {
      status_pengerjaan,
      deskripsi_hasil,
      catatan_admin,
      alamat_pengiriman,
      metode_pengiriman,
      tanggal_selesai,
      tanggal_pengiriman,
      resi_pengiriman
    } = req.body;

    // Check if hasil akhir exists
    const [existing] = await db.execute(
      'SELECT * FROM hasil_akhir WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hasil akhir tidak ditemukan'
      });
    }

    // Process uploaded files
    let fileHasil = existing[0].file_hasil ? JSON.parse(existing[0].file_hasil) : [];
    if (req.files && req.files.length > 0) {
      const newFiles = req.files.map(file => ({
        filename: file.filename,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      }));
      fileHasil = [...fileHasil, ...newFiles];
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (status_pengerjaan) {
      updateFields.push('status_pengerjaan = ?');
      updateValues.push(status_pengerjaan);
    }

    if (deskripsi_hasil) {
      updateFields.push('deskripsi_hasil = ?');
      updateValues.push(deskripsi_hasil);
    }

    if (catatan_admin !== undefined) {
      updateFields.push('catatan_admin = ?');
      updateValues.push(catatan_admin);
    }

    if (alamat_pengiriman) {
      updateFields.push('alamat_pengiriman = ?');
      updateValues.push(alamat_pengiriman);
    }

    if (metode_pengiriman) {
      updateFields.push('metode_pengiriman = ?');
      updateValues.push(metode_pengiriman);
    }

    if (tanggal_selesai) {
      updateFields.push('tanggal_selesai = ?');
      updateValues.push(tanggal_selesai);
    }

    if (tanggal_pengiriman) {
      updateFields.push('tanggal_pengiriman = ?');
      updateValues.push(tanggal_pengiriman);
    }

    if (resi_pengiriman !== undefined) {
      updateFields.push('resi_pengiriman = ?');
      updateValues.push(resi_pengiriman);
    }

    if (req.files && req.files.length > 0) {
      updateFields.push('file_hasil = ?');
      updateValues.push(JSON.stringify(fileHasil));
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada field yang diupdate'
      });
    }

    updateValues.push(id);

    const query = `UPDATE hasil_akhir SET ${updateFields.join(', ')} WHERE id = ?`;
    await db.execute(query, updateValues);

    // Create notification if status changed to 'terkirim'
    if (status_pengerjaan === 'terkirim') {
      try {
        await notificationService.createUserNotification(existing[0].pengguna_id, {
          judul: 'Hasil Akhir Terkirim',
          pesan: `Hasil akhir untuk pemesanan telah dikirim ke alamat Anda. ${resi_pengiriman ? `Resi: ${resi_pengiriman}` : ''}`,
          tipe: 'hasil',
          referensi_id: id,
          pengirim_id: req.user.id
        });
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
      }
    }

    // Get updated hasil akhir
    const [updated] = await db.execute(`
      SELECT ha.*, 
             p.kode_pemesanan, p.nama_acara,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori
      FROM hasil_akhir ha
      LEFT JOIN pemesanan p ON ha.pemesanan_id = p.id
      LEFT JOIN pengguna u ON ha.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE ha.id = ?
    `, [id]);

    res.json({
      success: true,
      message: 'Hasil akhir berhasil diperbarui',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update hasil akhir error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete hasil akhir (admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if hasil akhir exists
    const [existing] = await db.execute(
      'SELECT id FROM hasil_akhir WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hasil akhir tidak ditemukan'
      });
    }

    // Delete hasil akhir
    await db.execute('DELETE FROM hasil_akhir WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Hasil akhir berhasil dihapus'
    });
  } catch (error) {
    console.error('Delete hasil akhir error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get hasil akhir by pemesanan (user can access their own)
router.get('/pemesanan/:pemesanan_id', authenticateToken, async (req, res) => {
  try {
    const { pemesanan_id } = req.params;
    
    // Tambahkan logging debug
    console.log('GET /hasil-akhir/pemesanan/:pemesanan_id called');
    console.log('Pemesanan ID:', pemesanan_id);
    console.log('User:', req.user);

    // Check if user can access this pemesanan
    let pemesananQuery = 'SELECT id, pengguna_id FROM pemesanan WHERE id = ?';
    const pemesananParams = [pemesanan_id];

    if (req.user.role !== 'admin') {
      pemesananQuery += ' AND pengguna_id = ?';
      pemesananParams.push(req.user.id);
    }
    
    console.log('Query:', pemesananQuery);
    console.log('Params:', pemesananParams);

    const [pemesanan] = await db.execute(pemesananQuery, pemesananParams);
    
    console.log('Pemesanan result:', pemesanan);

    if (pemesanan.length === 0) {
      console.log('Pemesanan not found or access denied');
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan atau akses ditolak'
      });
    }

    // Get hasil akhir for this pemesanan
    const [rows] = await db.execute(`
      SELECT ha.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori,
             a.nama_lengkap as admin_nama
      FROM hasil_akhir ha
      LEFT JOIN pemesanan p ON ha.pemesanan_id = p.id
      LEFT JOIN pengguna u ON ha.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN admin a ON ha.admin_id = a.id
      WHERE ha.pemesanan_id = ?
    `, [pemesanan_id]);

    res.json({
      success: true,
      data: rows.length > 0 ? rows[0] : null
    });
  } catch (error) {
    console.error('Get hasil akhir by pemesanan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;