import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  ShoppingCart, 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  XCircle, 
  ChevronRight,
  ChevronLeft,
  Lock,
  AlertCircle
} from 'lucide-react'
import { useQuery } from 'react-query'
import { pemesananService, meetingService, pembayaranService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const UserTrackingPanel = ({ isOpen, onClose }) => {
  const { isAuthenticated, user } = useAuth()
  const [activeTab, setActiveTab] = useState('all')
  
  // Fetch pemesanan data
  const { data: pemesananData } = useQuery(
    ['user-tracking-pemesanan'],
    () => pemesananService.getAll({ limit: 5 }),
    {
      enabled: isAuthenticated && isOpen,
      select: (data) => data.data.data.pemesanan,
      refetchInterval: 30000 // Refresh every 30 seconds for real-time updates
    }
  )

  // Fetch meeting data
  const { data: meetingData } = useQuery(
    ['user-tracking-meeting'],
    () => meetingService.getAll({ limit: 5 }),
    {
      enabled: isAuthenticated && isOpen,
      select: (data) => data.data.data.meetings,
      refetchInterval: 30000
    }
  )

  // Fetch pembayaran data
  const { data: pembayaranData } = useQuery(
    ['user-tracking-pembayaran'],
    () => pembayaranService.getAll({ limit: 5 }),
    {
      enabled: isAuthenticated && isOpen,
      select: (data) => data.data.data.pembayaran,
      refetchInterval: 30000
    }
  )

  const getStatusIcon = (type, status) => {
    if (type === 'pemesanan') {
      if (status === 'tervalidasi') return <CheckCircle className="w-5 h-5 text-green-500" />
      if (status === 'menunggu_validasi_admin') return <Clock className="w-5 h-5 text-yellow-500" />
      if (status === 'dibatalkan') return <XCircle className="w-5 h-5 text-red-500" />
    } else if (type === 'meeting') {
      if (status === 'selesai') return <CheckCircle className="w-5 h-5 text-green-500" />
      if (status === 'dijadwalkan') return <Clock className="w-5 h-5 text-blue-500" />
      if (status === 'dibatalkan') return <XCircle className="w-5 h-5 text-red-500" />
    } else if (type === 'pembayaran') {
      if (status === 'lunas') return <CheckCircle className="w-5 h-5 text-green-500" />
      if (status === 'pending') return <Clock className="w-5 h-5 text-yellow-500" />
      if (status === 'gagal') return <XCircle className="w-5 h-5 text-red-500" />
    }
    return <AlertCircle className="w-5 h-5 text-gray-500" />
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatTime = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Calculate overall progress
  const calculateProgress = () => {
    if (!pemesananData || !meetingData || !pembayaranData) return 0
    
    let totalSteps = 0
    let completedSteps = 0
    
    // Check pemesanan
    pemesananData.forEach(item => {
      totalSteps++
      if (item.status === 'tervalidasi') completedSteps++
    })
    
    // Check meeting
    meetingData.forEach(item => {
      totalSteps++
      if (item.status === 'selesai') completedSteps++
    })
    
    // Check pembayaran
    pembayaranData.forEach(item => {
      totalSteps++
      if (item.status === 'lunas') completedSteps++
    })
    
    return totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={onClose}
          />
          
          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white dark:bg-gray-800 shadow-xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Progress Tracking
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            {!isAuthenticated ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <Lock className="w-16 h-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Login untuk Melihat Progress
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Silakan login untuk melihat progress pemesanan, meeting, dan pembayaran Anda.
                </p>
                <Link
                  to="/pengguna/login"
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                  onClick={onClose}
                >
                  Login Sekarang
                </Link>
              </div>
            ) : (
              <>
                {/* Progress Overview */}
                <div className="p-4 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Progress Keseluruhan</h3>
                    <span className="text-sm">{calculateProgress()}%</span>
                  </div>
                  <div className="w-full h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${calculateProgress()}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-white rounded-full"
                    />
                  </div>
                </div>
                
                {/* Tabs */}
                <div className="flex border-b border-gray-200 dark:border-gray-700">
                  {[
                    { id: 'all', label: 'Semua', icon: null },
                    { id: 'pemesanan', label: 'Pemesanan', icon: ShoppingCart },
                    { id: 'meeting', label: 'Meeting', icon: Calendar },
                    { id: 'pembayaran', label: 'Pembayaran', icon: CreditCard }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center justify-center flex-1 py-3 text-sm font-medium transition-colors relative ${
                        activeTab === tab.id
                          ? 'text-primary-600 dark:text-primary-400'
                          : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                      }`}
                    >
                      {tab.icon && <tab.icon className="w-4 h-4 mr-1" />}
                      {tab.label}
                      {activeTab === tab.id && (
                        <motion.div
                          layoutId="activeTrackingTab"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400"
                        />
                      )}
                    </button>
                  ))}
                </div>
                
                {/* Content */}
                <div className="p-4">
                  {/* Pemesanan Items */}
                  {(activeTab === 'all' || activeTab === 'pemesanan') && (
                    <div className={activeTab !== 'pemesanan' ? "mb-6" : ""}>
                      {activeTab !== 'all' && (
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                          Pemesanan Terbaru
                        </h3>
                      )}
                      
                      {!pemesananData || pemesananData.length === 0 ? (
                        <div className="text-center py-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <ShoppingCart className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-600 dark:text-gray-400">
                            Belum ada pemesanan
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {pemesananData.map((item) => (
                            <motion.div
                              key={item.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-3 bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-100 dark:border-gray-600"
                            >
                              <div className="flex items-start">
                                <div className="mr-3 mt-1">
                                  {getStatusIcon('pemesanan', item.status)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                      {item.nama_acara}
                                    </h4>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                      item.status === 'tervalidasi' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                      item.status === 'menunggu_validasi_admin' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                    }`}>
                                      {item.status === 'tervalidasi' ? 'Tervalidasi' :
                                       item.status === 'menunggu_validasi_admin' ? 'Menunggu' :
                                       'Dibatalkan'}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    {item.kode_pemesanan}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {formatDate(item.dibuat_pada)}
                                    </span>
                                    <Link
                                      to={`/pengguna/pemesanan`}
                                      onClick={onClose}
                                      className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                                    >
                                      Detail
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                          
                          {activeTab === 'pemesanan' && (
                            <div className="text-center mt-4">
                              <Link
                                to="/pengguna/pemesanan"
                                onClick={onClose}
                                className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                              >
                                Lihat Semua Pemesanan
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Meeting Items */}
                  {(activeTab === 'all' || activeTab === 'meeting') && (
                    <div className={activeTab !== 'meeting' ? "mb-6" : ""}>
                      {activeTab !== 'all' && (
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                          Meeting Terbaru
                        </h3>
                      )}
                      
                      {!meetingData || meetingData.length === 0 ? (
                        <div className="text-center py-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <Calendar className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-600 dark:text-gray-400">
                            Belum ada meeting
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {meetingData.map((item) => (
                            <motion.div
                              key={item.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-3 bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-100 dark:border-gray-600"
                            >
                              <div className="flex items-start">
                                <div className="mr-3 mt-1">
                                  {getStatusIcon('meeting', item.status)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                      {item.nama_acara}
                                    </h4>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                      item.status === 'selesai' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                      item.status === 'dijadwalkan' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                    }`}>
                                      {item.status === 'selesai' ? 'Selesai' :
                                       item.status === 'dijadwalkan' ? 'Dijadwalkan' :
                                       'Dibatalkan'}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    {item.platform === 'google_meet' ? 'Google Meet' : item.platform}
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {item.waktu_mulai ? `${formatDate(item.waktu_mulai)} ${formatTime(item.waktu_mulai)}` : 'Belum dijadwalkan'}
                                    </span>
                                    <Link
                                      to={`/pengguna/meeting`}
                                      onClick={onClose}
                                      className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                                    >
                                      Detail
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                          
                          {activeTab === 'meeting' && (
                            <div className="text-center mt-4">
                              <Link
                                to="/pengguna/meeting"
                                onClick={onClose}
                                className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                              >
                                Lihat Semua Meeting
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Pembayaran Items */}
                  {(activeTab === 'all' || activeTab === 'pembayaran') && (
                    <div>
                      {activeTab !== 'all' && (
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                          Pembayaran Terbaru
                        </h3>
                      )}
                      
                      {!pembayaranData || pembayaranData.length === 0 ? (
                        <div className="text-center py-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <CreditCard className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-600 dark:text-gray-400">
                            Belum ada pembayaran
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {pembayaranData.map((item) => (
                            <motion.div
                              key={item.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-3 bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-100 dark:border-gray-600"
                            >
                              <div className="flex items-start">
                                <div className="mr-3 mt-1">
                                  {getStatusIcon('pembayaran', item.status)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                      {item.kode_pemesanan}
                                    </h4>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                      item.status === 'lunas' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                      item.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                    }`}>
                                      {item.status === 'lunas' ? 'Lunas' :
                                       item.status === 'pending' ? 'Pending' :
                                       'Gagal'}
                                    </span>
                                  </div>
                                  <p className="text-xs font-medium text-gray-900 dark:text-white mb-1">
                                    {formatCurrency(item.total_biaya)}
                                    <span className="ml-1 text-gray-500 dark:text-gray-400 font-normal">
                                      ({item.jenis_pembayaran === 'dp' ? 'DP 50%' : 
                                        item.jenis_pembayaran === 'pelunasan' ? 'Pelunasan 100%' : 
                                        'Full 100%'})
                                    </span>
                                  </p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {formatDate(item.tanggal_pembayaran || item.dibuat_pada)}
                                    </span>
                                    <Link
                                      to={`/pengguna/pembayaran/${item.pemesanan_id}`}
                                      onClick={onClose}
                                      className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                                    >
                                      Detail
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                          
                          {activeTab === 'pembayaran' && (
                            <div className="text-center mt-4">
                              <Link
                                to="/pengguna/pemesanan"
                                onClick={onClose}
                                className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                              >
                                Lihat Semua Pembayaran
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default UserTrackingPanel