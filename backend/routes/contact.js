const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Endpoint untuk mengirim pesan kontak ke WhatsApp
router.post('/send-whatsapp', [
  body('nama').trim().isLength({ min: 2 }).withMessage('Nama minimal 2 karakter'),
  body('email').isEmail().withMessage('Email tidak valid'),
  body('subjek').trim().isLength({ min: 3 }).withMessage('Subjek minimal 3 karakter'),
  body('pesan').trim().isLength({ min: 10 }).withMessage('Pesan minimal 10 karakter')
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

    const { nama, email, subjek, pesan } = req.body;
    
    // Format pesan untuk WhatsApp
    const whatsappMessage = `*Pesan Kontak Baru*\n\n*Nama:* ${nama}\n*Email:* ${email}\n*Subjek:* ${subjek}\n\n*Pesan:*\n${pesan}`;
    
    // Nomor WhatsApp admin (gunakan nomor yang ada di UserBantuanPage)
    const adminWhatsApp = '6285894036266';
    
    // Buat URL untuk membuka WhatsApp dengan pesan yang sudah diformat
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${adminWhatsApp}&text=${encodeURIComponent(whatsappMessage)}`;
    
    res.status(200).json({
      success: true,
      message: 'Pesan berhasil dikirim',
      whatsappUrl
    });
  } catch (error) {
    console.error('Send WhatsApp message error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;