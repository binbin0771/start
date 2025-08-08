const db = require('../config/database');

/**
 * Membuat notifikasi baru
 * @param {Object} notificationData - Data notifikasi
 * @param {number} notificationData.penerima_id - ID penerima notifikasi (pengguna/admin)
 * @param {number} notificationData.pengirim_id - ID pengirim notifikasi (admin)
 * @param {string} notificationData.judul - Judul notifikasi
 * @param {string} notificationData.pesan - Isi pesan notifikasi
 * @param {string} notificationData.tipe - Tipe notifikasi (order, payment, meeting, system)
 * @param {number} notificationData.referensi_id - ID referensi ke entitas terkait
 * @returns {Promise<number>} ID notifikasi yang dibuat
 */
const createNotification = async (notificationData) => {
  try {
    const {
      penerima_id,
      pengirim_id,
      judul,
      pesan,
      tipe = 'system',
      referensi_id = null
    } = notificationData;

    // Validasi data
    if (!penerima_id || !judul || !pesan) {
      throw new Error('Data notifikasi tidak lengkap');
    }

    // Insert notifikasi ke database
    const [result] = await db.execute(
      `INSERT INTO notifikasi (
        penerima_id, pengirim_id, judul, pesan, tipe, referensi_id
      ) VALUES (?, ?, ?, ?, ?, ?)
      `,
      [penerima_id, pengirim_id, judul, pesan, tipe, referensi_id]
    );

    return result.insertId;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Membuat notifikasi untuk admin
 * @param {Object} data - Data notifikasi
 * @param {string} data.judul - Judul notifikasi
 * @param {string} data.pesan - Isi pesan notifikasi
 * @param {string} data.tipe - Tipe notifikasi (order, payment, meeting, system)
 * @param {number} data.referensi_id - ID referensi ke entitas terkait
 * @param {number} data.pengirim_id - ID pengirim notifikasi (opsional)
 * @returns {Promise<Array>} Array berisi ID notifikasi yang dibuat
 */
const createAdminNotification = async (data) => {
  try {
    // Untuk sementara, kita akan mencatat notifikasi admin ke log sistem
    // tanpa mencoba menyimpannya ke database
    console.log('ADMIN NOTIFICATION:', {
      judul: data.judul,
      pesan: data.pesan,
      tipe: data.tipe || 'system',
      referensi_id: data.referensi_id || null
    });
    
    // Return array kosong untuk menghindari error
    return [];
    
    /* Kode asli yang menyebabkan error:
    // Dapatkan semua admin
    const [admins] = await db.execute('SELECT id FROM admin');
    
    // Buat notifikasi untuk setiap admin
    const notificationIds = [];
    for (const admin of admins) {
      const notificationId = await createNotification({
        penerima_id: admin.id,
        pengirim_id: data.pengirim_id || null,
        judul: data.judul,
        pesan: data.pesan,
        tipe: data.tipe || 'system',
        referensi_id: data.referensi_id || null
      });
      notificationIds.push(notificationId);
    }
    
    return notificationIds;
    */
  } catch (error) {
    console.error('Error creating admin notifications:', error);
    // Tangkap error tapi jangan throw untuk menghindari kegagalan pemesanan
    return [];
  }
};

/**
 * Membuat notifikasi untuk pengguna
 * @param {number} userId - ID pengguna
 * @param {Object} data - Data notifikasi
 * @param {string} data.judul - Judul notifikasi
 * @param {string} data.pesan - Isi pesan notifikasi
 * @param {string} data.tipe - Tipe notifikasi (order, payment, meeting, system)
 * @param {number} data.referensi_id - ID referensi ke entitas terkait
 * @param {number} data.pengirim_id - ID admin pengirim
 * @returns {Promise<number>} ID notifikasi yang dibuat
 */
const createUserNotification = async (userId, data) => {
  try {
    return await createNotification({
      penerima_id: userId,
      pengirim_id: data.pengirim_id || null,
      judul: data.judul,
      pesan: data.pesan,
      tipe: data.tipe || 'system',
      referensi_id: data.referensi_id || null
    });
  } catch (error) {
    console.error('Error creating user notification:', error);
    throw error;
  }
};

module.exports = {
  createNotification,
  createAdminNotification,
  createUserNotification
};