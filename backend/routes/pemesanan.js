const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, adminOnly, adminOrOwner } = require('../middlewares/auth');
const { generateOrderCode, generateTrackingCode } = require('../utils/codeGenerator');
const notificationService = require('../utils/notificationService'); // Tambahkan import di bagian atas

const router = express.Router();

// Get all pemesanan (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [rows] = await db.execute(`
      SELECT p.*, 
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori, l.harga_minimal
      FROM pemesanan p
      LEFT JOIN pengguna u ON p.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      ORDER BY p.dibuat_pada DESC 
      LIMIT ? OFFSET ?
    `, [parseInt(limit), parseInt(offset)]);

    // Get total count
    const [countRows] = await db.execute('SELECT COUNT(*) as total FROM pemesanan');
    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        pemesanan: rows,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_items: total,
          items_per_page: limit
        }
      }
    });
  } catch (error) {
    console.error('Get pemesanan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single pemesanan
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT p.*, 
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email, u.no_wa as pengguna_no_wa,
             l.nama_layanan, l.kategori, l.harga_minimal, l.deskripsi as layanan_deskripsi
      FROM pemesanan p
      LEFT JOIN pengguna u ON p.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE p.id = ?
    `;
    const params = [id];

    // Filter by user if not admin
    if (req.user.role !== 'admin') {
      query += ' AND p.pengguna_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await db.execute(query, params);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan not found'
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Get pemesanan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create pemesanan (user only)
router.post('/', authenticateToken, [/* validasi */], async (req, res) => {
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
      layanan_id,
      nama_acara,
      tanggal_pelaksanaan,
      tanggal_selesai_pelaksanaan,
      jam_mulai,
      lokasi_acara,
      deskripsi_kebutuhan,
      catatan_pengguna
    } = req.body;

    // Check if layanan exists and is active
    const [layanan] = await db.execute(
      'SELECT id, harga_minimal, aktif FROM layanan WHERE id = ? AND aktif = true',
      [layanan_id]
    );

    if (layanan.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Layanan not found or inactive'
      });
    }

    // Generate codes
    const kode_pemesanan = generateOrderCode();
    const kode_tracking = generateTrackingCode();

    // Create pemesanan
    const [result] = await db.execute(`
      INSERT INTO pemesanan (
        pengguna_id, layanan_id, kode_pemesanan, kode_tracking, 
        nama_acara, tanggal_pelaksanaan, tanggal_selesai_pelaksanaan, 
        jam_mulai, lokasi_acara, deskripsi_kebutuhan, catatan_pengguna, 
        total_tagihan
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.user.id,
      layanan_id,
      kode_pemesanan,
      kode_tracking,
      nama_acara,
      tanggal_pelaksanaan,
      tanggal_selesai_pelaksanaan || null,
      jam_mulai,
      lokasi_acara,
      deskripsi_kebutuhan,
      catatan_pengguna || null,
      layanan[0].harga_minimal
    ]);

    // Buat notifikasi untuk admin
    await notificationService.createAdminNotification({
      judul: 'Pemesanan Baru',
      pesan: `Pemesanan baru dengan kode ${kode_pemesanan} telah dibuat oleh ${req.user.nama_lengkap}`,
      tipe: 'order',
      referensi_id: result.insertId
    });

    // Get created pemesanan
    const [created] = await db.execute(`
      SELECT p.*, 
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori, l.harga_minimal
      FROM pemesanan p
      LEFT JOIN pengguna u ON p.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE p.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Pemesanan created successfully',
      data: created[0]
    });
  } catch (error) {
    console.error('Create pemesanan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}); // End of router.post('/')



// Update pemesanan status (admin only)
router.put('/:id/status', authenticateToken, adminOnly, [
body('status').isIn(['menunggu_validasi_admin', 'tervalidasi', 'dibatalkan']).withMessage('Status tidak valid')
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
const { status } = req.body;

// Check if pemesanan exists
const [existing] = await db.execute(
'SELECT id FROM pemesanan WHERE id = ?',
[id]
);

if (existing.length === 0) {
return res.status(404).json({
success: false,
message: 'Pemesanan not found'
});
}

// Update status
await db.execute(
'UPDATE pemesanan SET status = ? WHERE id = ?',
[status, id]
);

// Get updated pemesanan
const [updated] = await db.execute(`
SELECT p.*, 
u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
l.nama_layanan, l.kategori, l.harga_minimal
FROM pemesanan p
LEFT JOIN pengguna u ON p.pengguna_id = u.id
LEFT JOIN layanan l ON p.layanan_id = l.id
WHERE p.id = ?
`, [id]);

res.json({
success: true,
message: 'Pemesanan status updated successfully',
data: updated[0]
});
} catch (error) {
console.error('Update pemesanan status error:', error);
res.status(500).json({
success: false,
message: 'Internal server error'
});
}
});

// Update pemesanan (admin only)
router.put('/:id', authenticateToken, adminOnly, [
body('total_tagihan').optional().isNumeric().withMessage('Total tagihan harus berupa angka'),
body('tanggal_pelaksanaan').optional().isISO8601().withMessage('Tanggal pelaksanaan harus valid'),
body('jam_mulai').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Format jam harus HH:MM')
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
total_tagihan,
nama_acara,
tanggal_pelaksanaan,
tanggal_selesai_pelaksanaan,
jam_mulai,
lokasi_acara,
deskripsi_kebutuhan,
catatan_pengguna,
path_invoice_pdf
} = req.body;

// Check if pemesanan exists
const [existing] = await db.execute(
'SELECT id FROM pemesanan WHERE id = ?',
[id]
);

if (existing.length === 0) {
return res.status(404).json({
success: false,
message: 'Pemesanan not found'
});
}

// Build update query
const updateFields = [];
const updateValues = [];

if (total_tagihan !== undefined) {
updateFields.push('total_tagihan = ?');
updateValues.push(total_tagihan);
}

if (nama_acara) {
updateFields.push('nama_acara = ?');
updateValues.push(nama_acara);
}

if (tanggal_pelaksanaan) {
updateFields.push('tanggal_pelaksanaan = ?');
updateValues.push(tanggal_pelaksanaan);
}

if (tanggal_selesai_pelaksanaan !== undefined) {
updateFields.push('tanggal_selesai_pelaksanaan = ?');
updateValues.push(tanggal_selesai_pelaksanaan);
}

if (jam_mulai) {
updateFields.push('jam_mulai = ?');
updateValues.push(jam_mulai);
}

if (lokasi_acara) {
updateFields.push('lokasi_acara = ?');
updateValues.push(lokasi_acara);
}

if (deskripsi_kebutuhan) {
updateFields.push('deskripsi_kebutuhan = ?');
updateValues.push(deskripsi_kebutuhan);
}

if (catatan_pengguna !== undefined) {
updateFields.push('catatan_pengguna = ?');
updateValues.push(catatan_pengguna);
}

if (path_invoice_pdf !== undefined) {
updateFields.push('path_invoice_pdf = ?');
updateValues.push(path_invoice_pdf);
}

if (updateFields.length === 0) {
return res.status(400).json({
success: false,
message: 'No fields to update'
});
}

updateValues.push(id);

const query = `UPDATE pemesanan SET ${updateFields.join(', ')} WHERE id = ?`;
await db.execute(query, updateValues);

// Get updated pemesanan
const [updated] = await db.execute(`
SELECT p.*, 
u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
l.nama_layanan, l.kategori, l.harga_minimal
FROM pemesanan p
LEFT JOIN pengguna u ON p.pengguna_id = u.id
LEFT JOIN layanan l ON p.layanan_id = l.id
WHERE p.id = ?
`, [id]);

res.json({
success: true,
message: 'Pemesanan updated successfully',
data: updated[0]
});
} catch (error) {
console.error('Update pemesanan error:', error);
res.status(500).json({
success: false,
message: 'Internal server error'
});
}
});

// Delete pemesanan (admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
try {
const { id } = req.params;

// Check if pemesanan exists
const [existing] = await db.execute(
'SELECT id FROM pemesanan WHERE id = ?',
[id]
);

if (existing.length === 0) {
return res.status(404).json({
success: false,
message: 'Pemesanan not found'
});
}

// Delete pemesanan (cascade will handle related records)
await db.execute('DELETE FROM pemesanan WHERE id = ?', [id]);

res.json({
success: true,
message: 'Pemesanan deleted successfully'
});
} catch (error) {
console.error('Delete pemesanan error:', error);
res.status(500).json({
success: false,
message: 'Internal server error'
});
}
});

// Get pemesanan by tracking code (public)
router.get('/track/:tracking_code', authenticateToken, async (req, res) => {
try {
const { tracking_code } = req.params;

const [rows] = await db.execute(`
SELECT p.id, p.kode_pemesanan, p.kode_tracking, p.status, p.nama_acara, 
p.tanggal_pelaksanaan, p.dibuat_pada, p.pengguna_id,
l.nama_layanan, l.kategori
FROM pemesanan p
LEFT JOIN layanan l ON p.layanan_id = l.id
WHERE p.kode_tracking = ?
${req.user.role !== 'admin' ? 'AND p.pengguna_id = ?' : ''}
`, [tracking_code, ...(req.user.role !== 'admin' ? [req.user.id] : [])]);

if (rows.length === 0) {
return res.status(404).json({
success: false,
message: 'Tracking code not found'
});
}

res.json({
success: true,
data: rows[0]
});
} catch (error) {
console.error('Track pemesanan error:', error);
res.status(500).json({
success: false,
message: 'Internal server error'
});
}
});

module.exports = router;