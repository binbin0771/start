import React from 'react'
import { motion } from 'framer-motion'
import { 
  Package, 
  Download, 
  Eye, 
  Calendar,
  MapPin,
  Truck,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { useQuery } from 'react-query'
import { hasilAkhirService } from '../../services/api'

const UserHasilAkhirViewer = ({ pemesananId, title = 'Hasil Akhir', className = '' }) => {
  // Fetch hasil akhir data
  const { data: hasilAkhir, isLoading, error } = useQuery(
    ['hasil-akhir', pemesananId],
    () => hasilAkhirService.getByPemesanan(pemesananId),
    {
      enabled: !!pemesananId,
      select: (data) => data.data.data
    }
  )

  const getStatusIcon = (status) => {
    switch (status) {
      case 'dalam_proses':
        return <Clock className="w-5 h-5 text-yellow-500" />
      case 'selesai':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'siap_kirim':
        return <Package className="w-5 h-5 text-blue-500" />
      case 'terkirim':
        return <Truck className="w-5 h-5 text-purple-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'dalam_proses':
        return 'Dalam Proses'
      case 'selesai':
        return 'Selesai'
      case 'siap_kirim':
        return 'Siap Kirim'
      case 'terkirim':
        return 'Terkirim'
      default:
        return 'Tidak Diketahui'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'dalam_proses':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
      case 'selesai':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
      case 'siap_kirim':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
      case 'terkirim':
        return 'border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20'
      default:
        return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/20'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <Package className="w-5 h-5 mr-2 text-primary-500" />
          {title}
        </h3>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`space-y-4 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <Package className="w-5 h-5 mr-2 text-primary-500" />
          {title}
        </h3>
        <div className="text-center py-8 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-red-600 dark:text-red-400">
            Gagal memuat data hasil akhir
          </p>
        </div>
      </div>
    )
  }

  if (!hasilAkhir) {
    return (
      <div className={`space-y-4 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <Package className="w-5 h-5 mr-2 text-primary-500" />
          {title}
        </h3>
        <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400 mb-1">
            Hasil akhir belum tersedia
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Hasil akhir akan tersedia setelah pembayaran lunas dan pengerjaan selesai
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
        <Package className="w-5 h-5 mr-2 text-primary-500" />
        {title}
      </h3>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border rounded-lg overflow-hidden ${getStatusColor(hasilAkhir.status_pengerjaan)}`}
      >
        <div className="p-4">
          {/* Status Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              {getStatusIcon(hasilAkhir.status_pengerjaan)}
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {getStatusLabel(hasilAkhir.status_pengerjaan)}
              </span>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatDate(hasilAkhir.diperbarui_pada)}
            </span>
          </div>

          {/* Description */}
          <div className="mb-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Deskripsi Hasil</h4>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {hasilAkhir.deskripsi_hasil}
            </p>
          </div>

          {/* Admin Notes */}
          {hasilAkhir.catatan_admin && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Catatan Admin</h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {hasilAkhir.catatan_admin}
              </p>
            </div>
          )}

          {/* Delivery Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                Alamat Pengiriman
              </h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {hasilAkhir.alamat_pengiriman}
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                <Truck className="w-4 h-4 mr-1" />
                Metode Pengiriman
              </h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm capitalize">
                {hasilAkhir.metode_pengiriman?.replace('_', ' ')}
              </p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {hasilAkhir.tanggal_selesai && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Tanggal Selesai
                </h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {formatDate(hasilAkhir.tanggal_selesai)}
                </p>
              </div>
            )}
            
            {hasilAkhir.tanggal_pengiriman && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                  <Truck className="w-4 h-4 mr-1" />
                  Tanggal Pengiriman
                </h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {formatDate(hasilAkhir.tanggal_pengiriman)}
                </p>
              </div>
            )}
          </div>

          {/* Tracking Number */}
          {hasilAkhir.resi_pengiriman && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                <FileText className="w-4 h-4 mr-1" />
                Resi Pengiriman
              </h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-mono">
                {hasilAkhir.resi_pengiriman}
              </p>
            </div>
          )}

          {/* Files */}
          {hasilAkhir.file_hasil && JSON.parse(hasilAkhir.file_hasil).length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                <FileText className="w-4 h-4 mr-1" />
                File Hasil
              </h4>
              <div className="space-y-2">
                {JSON.parse(hasilAkhir.file_hasil).map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded border">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="text-sm text-gray-900 dark:text-white truncate">
                        {file.originalname}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => window.open(`/uploads/${file.filename}`, '_blank')}
                        className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300"
                        title="Lihat File"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = `/uploads/${file.filename}`;
                          link.download = file.originalname;
                          link.click();
                        }}
                        className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                        title="Download File"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default UserHasilAkhirViewer