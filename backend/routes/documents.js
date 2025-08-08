const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, adminOnly } = require('../middlewares/auth');
const path = require('path'); // Pastikan ini ada
const fs = require('fs'); // Pastikan ini ada
const { 
  generateKwitansi, 
  generateInvoice, 
  generateMou 
} = require('../utils/documentGenerator');

const router = express.Router();

// Generate Kwitansi (admin only)
router.post('/kwitansi/:pembayaran_id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { pembayaran_id } = req.params;

    // Get payment data with related information
    const [paymentData] = await db.execute(`
      SELECT pb.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan, p.lokasi_acara,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori, l.deskripsi as layanan_deskripsi,
             m.nama_client, m.pekerjaan_client
      FROM pembayaran pb
      LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
      LEFT JOIN pengguna u ON pb.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      LEFT JOIN meeting m ON m.pemesanan_id = p.id
      WHERE pb.id = ?
    `, [pembayaran_id]);

    if (paymentData.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pembayaran tidak ditemukan'
      });
    }

    // Generate kwitansi
    const result = await generateKwitansi(paymentData[0]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Gagal membuat kwitansi',
        error: result.error
      });
    }

    // Update payment record with kwitansi path
    await db.execute(
      'UPDATE pembayaran SET path_kwitansi_pdf = ? WHERE id = ?',
      [result.data.filename, pembayaran_id]
    );

    // Log successful generation
    console.log(`✅ Kwitansi generated: ${result.data.filename}`);

    res.json({
      success: true,
      message: 'Kwitansi berhasil dibuat',
      data: result.data
    });
  } catch (error) {
    console.error('Generate kwitansi error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Generate Invoice (admin only)
router.post('/invoice/:pemesanan_id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { pemesanan_id } = req.params;

    // Get order data with related information
    const [orderData] = await db.execute(`
      SELECT p.*, 
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori, l.deskripsi as layanan_deskripsi, l.durasi_pengerjaan
      FROM pemesanan p
      LEFT JOIN pengguna u ON p.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE p.id = ?
    `, [pemesanan_id]);

    if (orderData.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan'
      });
    }

    // Generate invoice
    const result = await generateInvoice(orderData[0]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Gagal membuat invoice',
        error: result.error
      });
    }

    // Update order record with invoice path
    await db.execute(
      'UPDATE pemesanan SET path_invoice_pdf = ? WHERE id = ?',
      [result.data.filename, pemesanan_id]
    );

    // Log successful generation
    console.log(`✅ Invoice generated: ${result.data.filename}`);

    res.json({
      success: true,
      message: 'Invoice berhasil dibuat',
      data: result.data
    });
  } catch (error) {
    console.error('Generate invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// Generate MoU (admin only)
router.post('/mou/:meeting_id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { meeting_id } = req.params;

    // Get meeting data with related information
    const [meetingData] = await db.execute(`
      SELECT m.*, 
             p.kode_pemesanan, p.nama_acara, p.total_tagihan, p.lokasi_acara,
             u.nama_lengkap as pengguna_nama, u.email as pengguna_email,
             l.nama_layanan, l.kategori, l.deskripsi as layanan_deskripsi, l.durasi_pengerjaan
      FROM meeting m
      LEFT JOIN pemesanan p ON m.pemesanan_id = p.id
      LEFT JOIN pengguna u ON m.pengguna_id = u.id
      LEFT JOIN layanan l ON p.layanan_id = l.id
      WHERE m.id = ?
    `, [meeting_id]);

    if (meetingData.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Meeting tidak ditemukan'
      });
    }

    // Generate MoU
    const result = await generateMou(meetingData[0]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Gagal membuat MoU',
        error: result.error
      });
    }

    // Update meeting record with MoU path
    await db.execute(
      'UPDATE meeting SET path_mou_pdf = ? WHERE id = ?',
      [result.data.filename, meeting_id]
    );

    // Log successful generation
    console.log(`✅ MoU generated: ${result.data.filename}`);

    res.json({
      success: true,
      message: 'MoU berhasil dibuat',
      data: result.data
    });
  } catch (error) {
    console.error('Generate MoU error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server internal'
    });
  }
});

// PENTING: Endpoint spesifik harus didefinisikan SEBELUM endpoint generik
// List documents for a specific order (user can access their own)
router.get('/order/:pemesanan_id', authenticateToken, async (req, res) => {
  try {
    const { pemesanan_id } = req.params;
    const userId = req.user.id;
    
    // Verify order exists and belongs to user (unless admin)
    let orderQuery = 'SELECT id, kode_pemesanan, pengguna_id FROM pemesanan WHERE id = ?';
    let orderParams = [pemesanan_id];
    
    // Add user filter if not admin
    if (req.user.role !== 'admin') {
      orderQuery += ' AND pengguna_id = ?';
      orderParams.push(userId);
    }
    
    const [orderRows] = await db.execute(orderQuery, orderParams);
    
    if (orderRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or access denied'
      });
    }
    
    // Get invoice document
    const [invoiceRows] = await db.execute(
      'SELECT path_invoice_pdf, kode_pemesanan FROM pemesanan WHERE id = ?',
      [pemesanan_id]
    );
    
    // Get meeting for this order
    const [meetingRows] = await db.execute(
      'SELECT id, path_mou_pdf FROM meeting WHERE pemesanan_id = ?',
      [pemesanan_id]
    );
    
    // Get payments for this order
    const [paymentRows] = await db.execute(
      'SELECT id, path_kwitansi_pdf FROM pembayaran WHERE pemesanan_id = ?',
      [pemesanan_id]
    );
    
    // Prepare response data dengan validasi filename
    const documents = {
      invoice: (invoiceRows[0]?.path_invoice_pdf && invoiceRows[0].path_invoice_pdf !== 'undefined') ? {
        type: 'invoice',
        filename: invoiceRows[0].path_invoice_pdf,
        url: `/uploads/documents/${invoiceRows[0].path_invoice_pdf}`,
        kode_pemesanan: invoiceRows[0].kode_pemesanan
      } : null,
      mou: (meetingRows[0]?.path_mou_pdf && meetingRows[0].path_mou_pdf !== 'undefined') ? {
        type: 'mou',
        filename: meetingRows[0].path_mou_pdf,
        url: `/uploads/documents/${meetingRows[0].path_mou_pdf}`,
        kode_pemesanan: invoiceRows[0]?.kode_pemesanan
      } : null,
      kwitansi: paymentRows.length > 0 ? paymentRows
        .filter(row => row.path_kwitansi_pdf && row.path_kwitansi_pdf !== 'undefined')
        .map(row => ({
          type: 'kwitansi',
          filename: row.path_kwitansi_pdf,
          url: `/uploads/documents/${row.path_kwitansi_pdf}`,
          kode_pemesanan: invoiceRows[0]?.kode_pemesanan
        })) : []
    };
    
    res.json({
      success: true,
      data: {
        pemesanan_id,
        kode_pemesanan: invoiceRows[0]?.kode_pemesanan,
        documents
      }
    });
  } catch (error) {
    console.error('Get order documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// SETELAH endpoint spesifik, baru definisikan endpoint generik
// Get document by type and ID
router.get('/:type/:id', authenticateToken, async (req, res) => {
  try {
    const { type, id } = req.params;
    
    let query = '';
    let tableName = '';
    let pathColumn = '';

    switch (type) {
      case 'kwitansi':
        tableName = 'pembayaran';
        pathColumn = 'path_kwitansi_pdf';
        query = `
          SELECT pb.${pathColumn}, p.kode_pemesanan
          FROM ${tableName} pb
          LEFT JOIN pemesanan p ON pb.pemesanan_id = p.id
          WHERE pb.id = ?
        `;
        break;
      case 'invoice':
        tableName = 'pemesanan';
        pathColumn = 'path_invoice_pdf';
        query = `
          SELECT ${pathColumn}, kode_pemesanan
          FROM ${tableName}
          WHERE id = ?
        `;
        break;
      case 'mou':
        tableName = 'meeting';
        pathColumn = 'path_mou_pdf';
        query = `
          SELECT m.${pathColumn}, p.kode_pemesanan
          FROM ${tableName} m
          LEFT JOIN pemesanan p ON m.pemesanan_id = p.id
          WHERE m.id = ?
        `;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid document type'
        });
    }

    // Add user filter if not admin
    if (req.user.role !== 'admin') {
      if (type === 'kwitansi') {
        query += ' AND pb.pengguna_id = ?';
      } else if (type === 'invoice') {
        query += ' AND pengguna_id = ?';
      } else if (type === 'mou') {
        query += ' AND m.pengguna_id = ?';
      }
    }

    const params = req.user.role === 'admin' ? [id] : [id, req.user.id];
    const [rows] = await db.execute(query, params);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    const documentPath = rows[0][pathColumn];
    if (!documentPath) {
      return res.status(404).json({
        success: false,
        message: 'Document file not found'
      });
    }

    res.json({
      success: true,
      data: {
        type,
        filename: documentPath,
        url: `/uploads/documents/${documentPath}`,
        kode_pemesanan: rows[0].kode_pemesanan
      }
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Download document
router.get('/download/:folder/:filename', authenticateToken, async (req, res) => {
  try {
    console.log('Download request received:');
    console.log('- Folder:', req.params.folder);
    console.log('- Filename:', req.params.filename);
    console.log('- Token present:', !!req.query.token);
    
    const { folder, filename } = req.params;
    
    // Validasi filename tidak undefined atau null
    if (!filename || filename === 'undefined' || filename === 'null') {
      console.error('Invalid filename:', filename);
      return res.status(400).json({
        success: false,
        message: 'Invalid filename provided'
      });
    }
    
    const filePath = path.join(__dirname, `../uploads/${folder}`, filename);
    
    console.log('- File path:', filePath);
    console.log('- File exists:', fs.existsSync(filePath));
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Determine content type based on file extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = 'application/octet-stream';
    
    if (ext === '.pdf') {
      contentType = 'application/pdf';
    } else if (ext === '.html') {
      // Selalu konversi HTML ke PDF untuk download
      if (req.query.format === 'pdf' || req.query.download === 'true') {
        try {
          // Konversi HTML ke PDF menggunakan Puppeteer langsung
          const html = fs.readFileSync(filePath, 'utf8');
          const puppeteer = require('puppeteer');
          
          // Buat nama file PDF baru
          const pdfFilename = filename.replace('.html', '.pdf');
          const pdfPath = path.join(__dirname, `../uploads/${folder}`, pdfFilename);
          
          // Pastikan direktori ada
          const dir = path.dirname(pdfPath);
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          
          // Luncurkan browser dengan opsi untuk Windows
          const browser = await puppeteer.launch({
            headless: true,
            args: [
              '--no-sandbox',
              '--disable-setuid-sandbox',
              '--disable-dev-shm-usage',
              '--disable-gpu'
            ]
          });
          
          const page = await browser.newPage();
          await page.setContent(html, { waitUntil: 'networkidle0' });
          
          // Simpan sebagai PDF
          await page.pdf({
            path: pdfPath,
            format: 'A4',
            printBackground: true,
            margin: {
              top: '1cm',
              right: '1cm',
              bottom: '1cm',
              left: '1cm'
            }
          });
          
          await browser.close();
          
          // Kirim file PDF
          contentType = 'application/pdf';
          res.setHeader('Content-Type', contentType);
          res.setHeader('Content-Disposition', `attachment; filename="${pdfFilename}"`);
          return res.sendFile(pdfPath);
        } catch (error) {
          console.error('Error converting HTML to PDF:', error);
          return res.status(500).json({
            success: false,
            message: 'Error converting HTML to PDF',
            error: error.message
          });
        }
      } else {
        contentType = 'text/html';
      }
    }
    
    // Set headers for viewing or download based on query param
    const disposition = req.query.download === 'true' ? 'attachment' : 'inline';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);
    
    // Send file
    res.sendFile(filePath);
  } catch (error) {
    console.error('Download document error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error downloading document',
      error: error.message
    });
  }
});

// Hapus duplikasi endpoint berikut
// router.get('/:type/:id', authenticateToken, async (req, res) => {
//   // Implementasi yang sudah ada
// });

module.exports = router;