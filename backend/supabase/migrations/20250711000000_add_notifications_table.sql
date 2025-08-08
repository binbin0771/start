-- Table: notifikasi
CREATE TABLE IF NOT EXISTS notifikasi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    penerima_id INT NOT NULL,
    pengirim_id INT,
    judul VARCHAR(255) NOT NULL,
    pesan TEXT NOT NULL,
    tipe ENUM('order', 'payment', 'meeting', 'system') NOT NULL DEFAULT 'system',
    referensi_id INT COMMENT 'ID referensi ke entitas terkait (pemesanan, pembayaran, meeting)',
    dibaca BOOLEAN DEFAULT FALSE,
    dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (penerima_id) REFERENCES pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (pengirim_id) REFERENCES admin(id) ON DELETE SET NULL,
    INDEX idx_penerima_id (penerima_id),
    INDEX idx_dibaca (dibaca),
    INDEX idx_tipe (tipe)
);