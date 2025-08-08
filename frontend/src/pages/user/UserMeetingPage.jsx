import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import * as Icons from 'lucide-react'
import { useQuery } from 'react-query'
import { meetingService, documentService, pemesananService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import UserDocumentViewer from '../../components/user/UserDocumentViewer'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Skeleton } from '../../components/ui/skeleton'
import { Alert, AlertTitle, AlertDescription } from '../../components/ui/alert'

const UserMeetingPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedMeeting, setSelectedMeeting] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [pemesananStatus, setPemesananStatus] = useState({})
  
  const { isAuthenticated } = useAuth()
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const meetingsRef = useRef(null)
  const isMeetingsInView = useInView(meetingsRef, { once: true })
  
  // Fetch meeting data
  const { data, isLoading, error } = useQuery(
    ['meeting', { page, search, status }],
    () => meetingService.getAll({ page, limit: 10, search, status }),
    {
      keepPreviousData: true,
      select: (data) => data.data.data,
      enabled: isAuthenticated
    }
  )

  // Fetch pemesanan status for validation check
  const { data: pemesananData } = useQuery(
    ['pemesanan-status', data?.meetings?.map(m => m.pemesanan_id)],
    async () => {
      if (!data?.meetings?.length) return {};
      
      const statuses = {};
      
      // Fetch status for each pemesanan
      for (const meeting of data.meetings) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/pemesanan/${meeting.pemesanan_id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          const result = await response.json();
          
          if (result.success) {
            statuses[meeting.pemesanan_id] = result.data.status;
          } else {
            statuses[meeting.pemesanan_id] = null;
          }
        } catch (error) {
          console.error(`Error fetching pemesanan ${meeting.pemesanan_id}:`, error);
          statuses[meeting.pemesanan_id] = null;
        }
      }
      
      return statuses;
    },
    {
      enabled: isAuthenticated && !!data?.meetings?.length,
      onSuccess: (data) => {
        setPemesananStatus(data);
      }
    }
  );

  // Function to check if pemesanan is validated
  const isPemesananValidated = (pemesananId) => {
    return pemesananStatus[pemesananId] === 'tervalidasi';
  };

  // Fetch documents for selected meeting
  const { data: documents, isLoading: loadingDocuments } = useQuery(
    ['documents', selectedMeeting?.pemesanan_id],
    () => documentService.getOrderDocuments(selectedMeeting?.pemesanan_id),
    {
      enabled: !!selectedMeeting?.pemesanan_id && showModal,
      select: (data) => data.data.data
    }
  )

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'dijadwalkan': { label: 'Dijadwalkan', class: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
      'selesai': { label: 'Selesai', class: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
      'dibatalkan': { label: 'Dibatalkan', class: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' }
    }
    const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Icons.Calendar className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          Login untuk Melihat Meeting
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md px-4">
          Anda perlu login terlebih dahulu untuk melihat dan mengelola jadwal meeting Anda.
        </p>
        <div className="flex space-x-4">
          <Link to="/pengguna/login">
            <Button variant="default" size="lg">
              Login
            </Button>
          </Link>
          <Link to="/pengguna/register">
            <Button variant="outline" size="lg">
              Register
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section ref={headerRef}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Meeting Saya
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
            Kelola jadwal meeting dengan tim MKVI
          </p>
        </motion.div>
      </section>
      
      {/* Process Guide */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border-purple-100 dark:border-purple-800">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Icons.Info className="w-5 h-5 mr-2 text-purple-500" />
              Alur Proses Meeting
            </h3>
            
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-purple-200 dark:bg-purple-800"></div>
              
              <div className="space-y-6">
                {/* Step 1 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    1
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Pemesanan Divalidasi</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Pemesanan Anda harus divalidasi oleh admin terlebih dahulu sebelum Anda dapat menjadwalkan meeting.
                    </p>
                  </div>
                </div>
                
                {/* Step 2 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    2
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Jadwalkan Meeting</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Pilih jadwal meeting yang tersedia melalui Calendly. Admin akan menyediakan link Calendly untuk Anda.
                    </p>
                  </div>
                </div>
                
                {/* Step 3 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    3
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Lakukan Meeting</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Hadiri meeting sesuai jadwal yang telah ditentukan. Meeting harus selesai sebelum Anda dapat melanjutkan ke tahap pembayaran.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
      {/* Filters and Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Cari Meeting
              </label>
              <div className="relative">
                <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Cari berdasarkan nama acara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="w-full md:w-64 space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Filter Status
              </label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">Semua Status</option>
                <option value="dijadwalkan">Dijadwalkan</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Meetings List */}
      <section ref={meetingsRef}>
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="w-12 h-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <Icons.AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Gagal memuat data meeting. Silakan coba lagi nanti.
            </AlertDescription>
          </Alert>
        ) : data?.meetings?.length === 0 ? (
          <Card className="text-center">
            <CardContent className="pt-12 pb-12 flex flex-col items-center">
              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <Icons.Calendar className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                Belum Ada Meeting
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                Anda belum memiliki jadwal meeting. Meeting akan dijadwalkan oleh admin setelah pemesanan Anda divalidasi.
              </p>
              <Link to="/pengguna/pemesanan">
                <Button>
                  <Icons.ArrowRight className="w-4 h-4 mr-2" />
                  Lihat Pemesanan Saya
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isMeetingsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="space-y-6"
          >
            {data?.meetings?.map((meeting, index) => (
              <motion.div
                key={meeting.id}
                initial={{ opacity: 0, y: 20 }}
                animate={isMeetingsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                className="overflow-hidden"
              >
                <Card className="overflow-hidden border-l-4 hover:shadow-md transition-shadow" 
                  style={{
                    borderLeftColor: meeting.status === 'selesai' ? '#10b981' : 
                                    meeting.status === 'dijadwalkan' ? '#3b82f6' : 
                                    '#ef4444'
                  }}
                >
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {meeting.nama_acara}
                            </h3>
                            {meeting.status === 'dijadwalkan' && (
                              <Badge variant="info">Dijadwalkan</Badge>
                            )}
                            {meeting.status === 'selesai' && (
                              <Badge variant="success">Selesai</Badge>
                            )}
                            {meeting.status === 'dibatalkan' && (
                              <Badge variant="danger">Dibatalkan</Badge>
                            )}
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
                            Kode Pemesanan: <span className="font-medium">{meeting.kode_pemesanan}</span>
                          </p>
                          
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Layanan: <span className="font-medium">{meeting.nama_layanan}</span>
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <Button
                            onClick={() => {
                              setSelectedMeeting(meeting)
                              setShowModal(true)
                            }}
                            variant="outline"
                          >
                            <Icons.Info className="w-4 h-4 mr-2" />
                            Detail Meeting
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center">
                          <Icons.Video className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600 dark:text-gray-400 capitalize">
                            Platform: {meeting.platform?.replace('_', ' ')}
                          </span>
                        </div>
                        
                        {meeting.waktu_mulai && (
                          <div className="flex items-center">
                            <Icons.Clock className="w-5 h-5 text-gray-400 mr-2" />
                            <span className="text-gray-600 dark:text-gray-400">
                              {formatDateTime(meeting.waktu_mulai)}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center">
                          <Icons.User className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {meeting.nama_client || 'Belum ada data client'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Calendly Section */}
                    {meeting.calendly_link && (
                      <div className="bg-gray-50 dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-700">
                        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800">
                          <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                              <div className="flex items-center">
                                <Icons.Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
                                <div>
                                  <span className="text-gray-900 dark:text-white font-medium">
                                    Jadwalkan Meeting
                                  </span>
                                  {!isPemesananValidated(meeting.pemesanan_id) && (
                                    <p className="text-xs text-red-500 mt-1">
                                      Pemesanan harus divalidasi terlebih dahulu oleh admin
                                    </p>
                                  )}
                                </div>
                              </div>
                              
                              <motion.a 
                                whileHover={isPemesananValidated(meeting.pemesanan_id) ? { scale: 1.05 } : {}}
                                whileTap={isPemesananValidated(meeting.pemesanan_id) ? { scale: 0.95 } : {}}
                                href={meeting.calendly_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center justify-center px-4 py-2 rounded-md font-medium transition-colors ${
                                  isPemesananValidated(meeting.pemesanan_id)
                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                    : "bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400"
                                }`}
                                onClick={(e) => {
                                  if (!isPemesananValidated(meeting.pemesanan_id)) {
                                    e.preventDefault();
                                  }
                                }}
                              >
                                {isPemesananValidated(meeting.pemesanan_id) ? (
                                  <>
                                    <Icons.ExternalLink className="w-4 h-4 mr-2" />
                                    Pilih Jadwal
                                  </>
                                ) : (
                                  <>
                                    <Icons.Lock className="w-4 h-4 mr-2" />
                                    Terkunci
                                  </>
                                )}
                              </motion.a>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {/* Pagination */}
            {data?.pagination && data.pagination.total_pages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <Button
                    variant="secondary"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    <Icons.ChevronLeft className="w-4 h-4 mr-2" />
                    Sebelumnya
                  </Button>
                  
                  {[...Array(data.pagination.total_pages)].map((_, i) => (
                    <Button
                      variant={page === i + 1 ? "default" : "secondary"}
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className="w-10 h-10 p-0"
                    >
                      {i + 1}
                    </Button>
                  ))}
                  
                  <Button
                    variant="secondary"
                    onClick={() => setPage(page + 1)}
                    disabled={page === data.pagination.total_pages}
                  >
                    Selanjutnya
                    <Icons.ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </section>
      
      {/* Detail Modal */}
      <AnimatePresence>
        {showModal && selectedMeeting && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", damping: 20 }}
              className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Detail Meeting
                </h2>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setShowModal(false)}
                  className="h-8 w-8"
                >
                  <Icons.X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  {/* Meeting Info */}
                  <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border-purple-100 dark:border-purple-800">
                    <CardContent className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Kode Pemesanan</p>
                          <p className="font-medium text-gray-900 dark:text-white">{selectedMeeting.kode_pemesanan}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                          <div>{getStatusBadge(selectedMeeting.status)}</div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Nama Acara</p>
                          <p className="font-medium text-gray-900 dark:text-white">{selectedMeeting.nama_acara}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Layanan</p>
                          <p className="font-medium text-gray-900 dark:text-white">{selectedMeeting.nama_layanan}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Meeting Schedule */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Icons.Calendar className="w-5 h-5 mr-2 text-purple-500" />
                      Jadwal Meeting
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Platform</p>
                        <p className="font-medium text-gray-900 dark:text-white capitalize">
                          {selectedMeeting.platform?.replace('_', ' ')}
                        </p>
                      </div>
                      
                      {selectedMeeting.waktu_mulai && (
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Waktu Mulai</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {formatDateTime(selectedMeeting.waktu_mulai)}
                          </p>
                        </div>
                      )}
                      
                      {selectedMeeting.waktu_selesai && (
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Waktu Selesai</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {formatDateTime(selectedMeeting.waktu_selesai)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Calendly Link */}
                  {selectedMeeting.calendly_link && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        <Icons.Link className="w-5 h-5 mr-2 text-purple-500" />
                        Jadwalkan Meeting
                      </h3>
                      
                      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800 overflow-hidden">
                        <CardContent className="p-0">
                          <div className="p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                                  Pilih Jadwal yang Tersedia
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  Klik tombol di bawah untuk memilih jadwal meeting yang tersedia
                                </p>
                              </div>
                              
                              <motion.a 
                                whileHover={isPemesananValidated(selectedMeeting.pemesanan_id) ? { scale: 1.05 } : {}}
                                whileTap={isPemesananValidated(selectedMeeting.pemesanan_id) ? { scale: 0.95 } : {}}
                                href={selectedMeeting.calendly_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center justify-center px-4 py-2 rounded-md font-medium transition-colors ${
                                  isPemesananValidated(selectedMeeting.pemesanan_id)
                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                    : "bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400"
                                }`}
                                onClick={(e) => {
                                  if (!isPemesananValidated(selectedMeeting.pemesanan_id)) {
                                    e.preventDefault();
                                    toast.error("Pemesanan harus divalidasi terlebih dahulu");
                                  }
                                }}
                              >
                                {isPemesananValidated(selectedMeeting.pemesanan_id) ? (
                                  <>
                                    <Icons.ExternalLink className="w-4 h-4 mr-2" />
                                    Pilih Jadwal
                                  </>
                                ) : (
                                  <>
                                    <Icons.Lock className="w-4 h-4 mr-2" />
                                    Terkunci
                                  </>
                                )}
                              </motion.a>
                            </div>
                          </div>
                          
                          {!isPemesananValidated(selectedMeeting.pemesanan_id) && (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 border-t border-yellow-100 dark:border-yellow-800">
                              <div className="flex items-start">
                                <Icons.AlertCircle className="w-5 h-5 text-yellow-500 mr-2 mt-0.5" />
                                <p className="text-sm text-yellow-700 dark:text-yellow-400">
                                  Pemesanan Anda harus divalidasi oleh admin terlebih dahulu sebelum Anda dapat menjadwalkan meeting.
                                </p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  )}
                  
                  {/* Client Info */}
                  {(selectedMeeting.nama_client || selectedMeeting.email_client || selectedMeeting.no_wa_client) && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        <Icons.User className="w-5 h-5 mr-2 text-purple-500" />
                        Informasi Client
                      </h3>
                      
                      <Card className="bg-gray-50 dark:bg-gray-700 border-none">
                        <CardContent className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {selectedMeeting.nama_client && (
                              <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Nama Client</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {selectedMeeting.nama_client}
                                </p>
                              </div>
                            )}
                            
                            {selectedMeeting.email_client && (
                              <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Email Client</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {selectedMeeting.email_client}
                                </p>
                              </div>
                            )}
                            
                            {selectedMeeting.no_wa_client && (
                              <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">No. WhatsApp Client</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {selectedMeeting.no_wa_client}
                                </p>
                              </div>
                            )}
                            
                            {selectedMeeting.pekerjaan_client && (
                              <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Pekerjaan Client</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {selectedMeeting.pekerjaan_client}
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                  
                  {/* Documents */}
                  {/* Document Viewer */}
                  <UserDocumentViewer 
                    documents={
                      documents ? [
                        ...(documents.documents.mou ? [documents.documents.mou] : [])
                      ] : []
                    }
                    title="Dokumen Meeting"
                    isLoading={loadingDocuments}
                  />
                  
                  {/* Notes */}
                  {selectedMeeting.catatan && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                        <Icons.FileText className="w-5 h-5 mr-2 text-purple-500" />
                        Catatan
                      </h3>
                      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <p className="text-gray-600 dark:text-gray-400">
                          {selectedMeeting.catatan}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end mt-8">
                  <Button variant="secondary" onClick={() => setShowModal(false)}>
                    Tutup
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default UserMeetingPage