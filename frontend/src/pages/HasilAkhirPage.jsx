import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Package, 
  Search, 
  Plus, 
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  FileText,
  Upload,
  Download,
  MapPin,
  User,
  Calendar
} from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { hasilAkhirService, pemesananService } from '../services/api'
import toast from 'react-hot-toast'

const HasilAkhirPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedHasil, setSelectedHasil] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('view')
  const [formData, setFormData] = useState({
    pemesanan_id: '',
    pengguna_id: '',
    deskripsi_hasil: '',
    catatan_admin: '',
    alamat_pengiriman: '',
    metode_pengiriman: 'flashdisk',
    tanggal_selesai: '',
    tanggal_pengiriman: '',
    resi_pengiriman: '',
    file_hasil: []
  })
  
  const queryClient = useQueryClient()

  // Fetch hasil akhir data
  const { data, isLoading, error } = useQuery(
    ['hasil-akhir', { page, search, status }],
    () => hasilAkhirService.getAll({ page, limit: 10, search, status }),
    {
      keepPreviousData: true,
      select: (data) => data.data.data
    }
  )

  // Fetch completed pemesanan for dropdown
  const { data: pemesananList } = useQuery(
    'pemesanan-completed',
    () => pemesananService.getAll({ status_pembayaran: 'lunas', limit: 100 }),
    {
      select: (data) => data.data.data.pemesanan
    }
  )

  // Create mutation
  const createMutation = useMutation(hasilAkhirService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('hasil-akhir')
      toast.success('Hasil akhir berhasil dibuat')
      setShowModal(false)
      resetForm()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat hasil akhir')
    }
  })

  // Update mutation
  const updateMutation = useMutation(
    ({ id, data }) => hasilAkhirService.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('hasil-akhir')
        toast.success('Hasil akhir berhasil diperbarui')
        setShowModal(false)
        resetForm()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Gagal memperbarui hasil akhir')
      }
    }
  )

  // Delete mutation
  const deleteMutation = useMutation(hasilAkhirService.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('hasil-akhir')
      toast.success('Hasil akhir berhasil dihapus')
      setShowModal(false)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus hasil akhir')
    }
  })

  const resetForm = () => {
    setFormData({
      pemesanan_id: '',
      pengguna_id: '',
      deskripsi_hasil: '',
      catatan_admin: '',
      alamat_pengiriman: '',
      metode_pengiriman: 'flashdisk',
      tanggal_selesai: '',
      tanggal_pengiriman: '',
      resi_pengiriman: '',
      file_hasil: []
    })
    setSelectedHasil(null)
  }

  const handleCreate = () => {
    setModalType('create')
    resetForm()
    setShowModal(true)
  }

  const handleView = (hasil) => {
    setSelectedHasil(hasil)
    setModalType('view')
    setShowModal(true)
  }

  const handleEdit = (hasil) => {
    setSelectedHasil(hasil)
    setFormData({
      pemesanan_id: hasil.pemesanan_id || '',
      pengguna_id: hasil.pengguna_id || '',
      deskripsi_hasil: hasil.deskripsi_hasil || '',
      catatan_admin: hasil.catatan_admin || '',
      alamat_pengiriman: hasil.alamat_pengiriman || '',
      metode_pengiriman: hasil.metode_pengiriman || 'flashdisk',
      tanggal_selesai: hasil.tanggal_selesai || '',
      tanggal_pengiriman: hasil.tanggal_pengiriman || '',
      resi_pengiriman: hasil.resi_pengiriman || '',
      file_hasil: []
    })
    setModalType('edit')
    setShowModal(true)
  }

  const handleDelete = (hasil) => {
    setSelectedHasil(hasil)
    setModalType('delete')
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const submitData = new FormData()
    Object.keys(formData).forEach(key => {
      if (key === 'file_hasil' && formData[key].length > 0) {
        formData[key].forEach(file => {
          submitData.append('file_hasil', file)
        })
      } else if (formData[key] !== '') {
        submitData.append(key, formData[key])
      }
    })
    
    if (modalType === 'create') {
      createMutation.mutate(submitData)
    } else if (modalType === 'edit') {
      updateMutation.mutate({ id: selectedHasil.id, data: submitData })
    }
  }

  const confirmDelete = () => {
    if (selectedHasil) {
      deleteMutation.mutate(selectedHasil.id)
    }
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    setFormData({ ...formData, file_hasil: files })
  }

  const handlePemesananChange = (e) => {
    const pemesananId = e.target.value
    const selectedPemesanan = pemesananList?.find(p => p.id == pemesananId)
    
    setFormData({
      ...formData,
      pemesanan_id: pemesananId,
      pengguna_id: selectedPemesanan?.pengguna_id || '',
      alamat_pengiriman: selectedPemesanan?.lokasi_acara || ''
    })
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'dalam_proses': { label: 'Dalam Proses', class: 'badge-warning' },
      'selesai': { label: 'Selesai', class: 'badge-success' },
      'siap_kirim': { label: 'Siap Kirim', class: 'badge-primary' },
      'terkirim': { label: 'Terkirim', class: 'badge-secondary' }
    }
    const statusInfo = statusMap[status] || { label: status, class: 'badge-secondary' }
    return (
      <span className={`badge ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    )
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Package className="w-8 h-8 mr-3 text-primary-600" />
            Hasil Akhir
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Kelola hasil akhir dan pengiriman kepada klien
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          className="btn btn-primary btn-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Tambah Hasil Akhir
        </motion.button>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="card-content">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari hasil akhir..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="select"
            >
              <option value="">Semua Status</option>
              <option value="dalam_proses">Dalam Proses</option>
              <option value="selesai">Selesai</option>
              <option value="siap_kirim">Siap Kirim</option>
              <option value="terkirim">Terkirim</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Hasil Akhir Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="card-content">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : error ? (
          <div className="card">
            <div className="card-content text-center py-8">
              <p className="text-red-600 dark:text-red-400">
                Gagal memuat data hasil akhir
              </p>
            </div>
          </div>
        ) : data?.hasil_akhir?.length === 0 ? (
          <div className="card">
            <div className="card-content text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Belum Ada Hasil Akhir
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Belum ada hasil akhir yang dibuat. Mulai dengan membuat hasil akhir untuk pemesanan yang sudah lunas.
              </p>
              <button
                onClick={handleCreate}
                className="btn btn-primary btn-md"
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Hasil Akhir
              </button>
            </div>
          </div>
        ) : (
          data?.hasil_akhir?.map((hasil, index) => (
            <motion.div
              key={hasil.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="card-content">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {hasil.nama_acara}
                        </h3>
                        {getStatusBadge(hasil.status_pengerjaan)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <FileText className="w-4 h-4 mr-2" />
                            <span>{hasil.kode_pemesanan}</span>
                          </div>
                          <div className="flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            <span>{hasil.pengguna_nama}</span>
                          </div>
                          <div className="flex items-center">
                            <Package className="w-4 h-4 mr-2" />
                            <span>{hasil.nama_layanan}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <Truck className="w-4 h-4 mr-2" />
                            <span className="capitalize">{hasil.metode_pengiriman?.replace('_', ' ')}</span>
                          </div>
                          {hasil.tanggal_selesai && (
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-2" />
                              <span>{formatDate(hasil.tanggal_selesai)}</span>
                            </div>
                          )}
                          {hasil.resi_pengiriman && (
                            <div className="flex items-center">
                              <FileText className="w-4 h-4 mr-2" />
                              <span>Resi: {hasil.resi_pengiriman}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {hasil.deskripsi_hasil && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {hasil.deskripsi_hasil}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleView(hasil)}
                      className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                      title="Lihat Detail"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(hasil)}
                      className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(hasil)}
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Pagination */}
      {data?.pagination && data.pagination.total_pages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Menampilkan {((page - 1) * 10) + 1} - {Math.min(page * 10, data.pagination.total_items)} dari {data.pagination.total_items} hasil akhir
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="btn btn-secondary btn-sm disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === data.pagination.total_pages}
              className="btn btn-secondary btn-sm disabled:opacity-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {modalType === 'view' && selectedHasil && (
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Detail Hasil Akhir
                </h3>
                
                <div className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Kode Pemesanan</label>
                      <p className="text-gray-900 dark:text-white">{selectedHasil.kode_pemesanan}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</label>
                      <div className="mt-1">
                        {getStatusBadge(selectedHasil.status_pengerjaan)}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Nama Acara</label>
                      <p className="text-gray-900 dark:text-white">{selectedHasil.nama_acara}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Layanan</label>
                      <p className="text-gray-900 dark:text-white">{selectedHasil.nama_layanan}</p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">Informasi Pelanggan</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Nama Pelanggan</label>
                        <p className="text-gray-900 dark:text-white">{selectedHasil.pengguna_nama}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
                        <p className="text-gray-900 dark:text-white">{selectedHasil.pengguna_email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Result Details */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">Detail Hasil</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Deskripsi Hasil</label>
                        <p className="text-gray-900 dark:text-white">{selectedHasil.deskripsi_hasil}</p>
                      </div>
                      {selectedHasil.catatan_admin && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Catatan Admin</label>
                          <p className="text-gray-900 dark:text-white">{selectedHasil.catatan_admin}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">Informasi Pengiriman</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Alamat Pengiriman</label>
                        <p className="text-gray-900 dark:text-white">{selectedHasil.alamat_pengiriman}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Metode Pengiriman</label>
                        <p className="text-gray-900 dark:text-white capitalize">{selectedHasil.metode_pengiriman?.replace('_', ' ')}</p>
                      </div>
                      {selectedHasil.tanggal_selesai && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Tanggal Selesai</label>
                          <p className="text-gray-900 dark:text-white">{formatDate(selectedHasil.tanggal_selesai)}</p>
                        </div>
                      )}
                      {selectedHasil.tanggal_pengiriman && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Tanggal Pengiriman</label>
                          <p className="text-gray-900 dark:text-white">{formatDate(selectedHasil.tanggal_pengiriman)}</p>
                        </div>
                      )}
                      {selectedHasil.resi_pengiriman && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Resi Pengiriman</label>
                          <p className="text-gray-900 dark:text-white">{selectedHasil.resi_pengiriman}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Files */}
                  {selectedHasil.file_hasil && (
                    <div>
                      <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">File Hasil</h4>
                      <div className="space-y-2">
                        {JSON.parse(selectedHasil.file_hasil).map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="flex items-center">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" />
                              <span className="text-sm text-gray-900 dark:text-white">{file.originalname}</span>
                            </div>
                            <button
                              onClick={() => window.open(`/uploads/${file.filename}`, '_blank')}
                              className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary btn-md"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            {(modalType === 'create' || modalType === 'edit') && (
              <form onSubmit={handleSubmit} className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {modalType === 'create' ? 'Tambah Hasil Akhir' : 'Edit Hasil Akhir'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Pemesanan *
                    </label>
                    <select
                      value={formData.pemesanan_id}
                      onChange={handlePemesananChange}
                      className="select"
                      required
                      disabled={modalType === 'edit'}
                    >
                      <option value="">Pilih Pemesanan</option>
                      {pemesananList?.map((pemesanan) => (
                        <option key={pemesanan.id} value={pemesanan.id}>
                          {pemesanan.kode_pemesanan} - {pemesanan.nama_acara}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status Pengerjaan
                    </label>
                    <select
                      value={formData.status_pengerjaan || 'dalam_proses'}
                      onChange={(e) => setFormData({ ...formData, status_pengerjaan: e.target.value })}
                      className="select"
                    >
                      <option value="dalam_proses">Dalam Proses</option>
                      <option value="selesai">Selesai</option>
                      <option value="siap_kirim">Siap Kirim</option>
                      <option value="terkirim">Terkirim</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Deskripsi Hasil *
                    </label>
                    <textarea
                      value={formData.deskripsi_hasil}
                      onChange={(e) => setFormData({ ...formData, deskripsi_hasil: e.target.value })}
                      className="textarea"
                      rows={4}
                      placeholder="Jelaskan hasil pekerjaan yang telah diselesaikan..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Catatan Admin
                    </label>
                    <textarea
                      value={formData.catatan_admin}
                      onChange={(e) => setFormData({ ...formData, catatan_admin: e.target.value })}
                      className="textarea"
                      rows={3}
                      placeholder="Catatan tambahan untuk pelanggan..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Alamat Pengiriman *
                    </label>
                    <textarea
                      value={formData.alamat_pengiriman}
                      onChange={(e) => setFormData({ ...formData, alamat_pengiriman: e.target.value })}
                      className="textarea"
                      rows={3}
                      placeholder="Alamat lengkap untuk pengiriman hasil..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Metode Pengiriman
                      </label>
                      <select
                        value={formData.metode_pengiriman}
                        onChange={(e) => setFormData({ ...formData, metode_pengiriman: e.target.value })}
                        className="select"
                      >
                        <option value="flashdisk">Flashdisk</option>
                        <option value="google_drive">Google Drive</option>
                        <option value="email">Email</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tanggal Selesai
                      </label>
                      <input
                        type="date"
                        value={formData.tanggal_selesai}
                        onChange={(e) => setFormData({ ...formData, tanggal_selesai: e.target.value })}
                        className="input"
                      />
                    </div>
                  </div>

                  {(formData.status_pengerjaan === 'terkirim' || modalType === 'edit') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tanggal Pengiriman
                        </label>
                        <input
                          type="date"
                          value={formData.tanggal_pengiriman}
                          onChange={(e) => setFormData({ ...formData, tanggal_pengiriman: e.target.value })}
                          className="input"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Resi Pengiriman
                        </label>
                        <input
                          type="text"
                          value={formData.resi_pengiriman}
                          onChange={(e) => setFormData({ ...formData, resi_pengiriman: e.target.value })}
                          className="input"
                          placeholder="Nomor resi pengiriman..."
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      File Hasil
                    </label>
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" />
                          <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                            <span className="font-semibold">Klik untuk upload</span> file hasil
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            PNG, JPG, PDF, ZIP (Max 10 files)
                          </p>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          multiple
                          accept="image/*,application/pdf,.zip,.rar"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                    {formData.file_hasil.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {formData.file_hasil.length} file dipilih
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    type="submit"
                    disabled={createMutation.isLoading || updateMutation.isLoading}
                    className="btn btn-primary btn-md flex-1"
                  >
                    {createMutation.isLoading || updateMutation.isLoading ? 'Menyimpan...' : 'Simpan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary btn-md flex-1"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {modalType === 'delete' && selectedHasil && (
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Hapus Hasil Akhir
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Apakah Anda yakin ingin menghapus hasil akhir untuk <strong>{selectedHasil.nama_acara}</strong>? 
                  Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={confirmDelete}
                    disabled={deleteMutation.isLoading}
                    className="btn btn-danger btn-md flex-1"
                  >
                    {deleteMutation.isLoading ? 'Menghapus...' : 'Hapus'}
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary btn-md flex-1"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default HasilAkhirPage