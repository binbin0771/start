import React, { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import * as Icons from 'lucide-react'
import { useQuery } from 'react-query'
import { pemesananService, documentService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import UserDocumentViewer from '../../components/user/UserDocumentViewer'
import UserHasilAkhirViewer from '../../components/user/UserHasilAkhirViewer'
import UserOrderTracker from '../../components/user/UserOrderTracker'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Skeleton } from '../../components/ui/skeleton'
import { Alert, AlertTitle, AlertDescription } from '../../components/ui/alert'

const UserPemesananPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [selectedPemesanan, setSelectedPemesanan] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [meetingStatus, setMeetingStatus] = useState({})
  const [hasilAkhirStatus, setHasilAkhirStatus] = useState({})
  const [paymentStatus, setPaymentStatus] = useState({})
  
  const { isAuthenticated } = useAuth()
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const ordersRef = useRef(null)
  const isOrdersInView = useInView(ordersRef, { once: true })
  
  // Fetch pemesanan data
  const { data, isLoading, error } = useQuery(
    ['pemesanan', { page, search, status }],
    () => pemesananService.getAll({ page, limit: 10, search, status }),
    {
      keepPreviousData: true,
      select: (data) => data.data.data,
      enabled: isAuthenticated
    }
  )

  // Fetch meeting status for all pemesanan
  const { data: meetingsData } = useQuery(
    ['meetings-status', data?.pemesanan?.map(p => p.id)],
    async () => {
      if (!data?.pemesanan?.length) return {};
      
      const meetingStatuses = {};
      
      // Fetch meeting status for each pemesanan
      for (const pemesanan of data.pemesanan) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/meeting?pemesanan_id=${pemesanan.id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          const result = await response.json();
          
          if (result.success && result.data.meetings.length > 0) {
            meetingStatuses[pemesanan.id] = result.data.meetings[0].status;
          } else {
            meetingStatuses[pemesanan.id] = null;
          }
        } catch (error) {
          console.error(`Error fetching meeting for pemesanan ${pemesanan.id}:`, error);
          meetingStatuses[pemesanan.id] = null;
        }
      }
      
      return meetingStatuses;
    },
    {
      enabled: isAuthenticated && !!data?.pemesanan?.length,
      onSuccess: (data) => {
        setMeetingStatus(data);
      }
    }
  );

  // Fetch hasil akhir status for all pemesanan
  const { data: hasilAkhirData } = useQuery(
    ['hasil-akhir-status', data?.pemesanan?.map(p => p.id)],
    async () => {
      if (!data?.pemesanan?.length) return {};
      
      const hasilAkhirStatuses = {};
      
      // Fetch hasil akhir status for each pemesanan
      for (const pemesanan of data.pemesanan) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/hasil-akhir/pemesanan/${pemesanan.id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          const result = await response.json();
          hasilAkhirStatuses[pemesanan.id] = result.success && result.data ? result.data.status_pengerjaan : null;
        } catch (error) {
          console.error(`Error fetching hasil akhir for pemesanan ${pemesanan.id}:`, error);
          hasilAkhirStatuses[pemesanan.id] = null;
        }
      }
      
      return hasilAkhirStatuses;
    },
    { enabled: isAuthenticated && !!data?.pemesanan?.length }
  );

  // Fetch payment status for all pemesanan
  const { data: paymentsData } = useQuery(
    ['payments-status', data?.pemesanan?.map(p => p.id)],
    async () => {
      if (!data?.pemesanan?.length) return {};
      
      const paymentStatuses = {};
      
      // Fetch payment status for each pemesanan
      for (const pemesanan of data.pemesanan) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/pembayaran/pemesanan/${pemesanan.id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          const result = await response.json();
          
          if (result.success && result.data.length > 0) {
            // Check if any payment is 'lunas'
            const lunasPayment = result.data.find(p => p.status === 'lunas');
            if (lunasPayment) {
              paymentStatuses[pemesanan.id] = 'lunas';
            } else {
              // Get the latest payment status
              paymentStatuses[pemesanan.id] = result.data[0].status;
            }
          } else {
            paymentStatuses[pemesanan.id] = null;
          }
        } catch (error) {
          console.error(`Error fetching payment for pemesanan ${pemesanan.id}:`, error);
          paymentStatuses[pemesanan.id] = null;
        }
      }
      
      return paymentStatuses;
    },
    {
      enabled: isAuthenticated && !!data?.pemesanan?.length,
      onSuccess: (data) => {
        setPaymentStatus(data);
      }
    }
  );

  // Function to check if hasil akhir is available
  const hasHasilAkhir = (pemesananId) => {
    return hasilAkhirStatus[pemesananId] !== null;
  };

  // Function to check if meeting is completed for a pemesanan
  const hasMeetingCompleted = (pemesananId) => {
    return meetingStatus[pemesananId] === 'selesai';
  };

  // Fetch documents for selected pemesanan
  const { data: documents, isLoading: loadingDocuments } = useQuery(
    ['documents', selectedPemesanan?.id],
    () => documentService.getOrderDocuments(selectedPemesanan?.id),
    {
      enabled: !!selectedPemesanan?.id && showModal,
      select: (data) => data.data.data
    }
  )

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount).replace('IDR', 'Rp')
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'menunggu_validasi_admin': { label: 'Menunggu Validasi', class: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' },
      'tervalidasi': { label: 'Tervalidasi', class: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
      'dibatalkan': { label: 'Dibatalkan', class: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' }
    }
    const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    )
  }

  useEffect(() => {
    if (meetingsData) {
      setMeetingStatus(meetingsData);
    }
  }, [meetingsData]);
  
  useEffect(() => {
    if (hasilAkhirData) setHasilAkhirStatus(hasilAkhirData);
  }, [hasilAkhirData]);

  useEffect(() => {
    if (paymentsData) setPaymentStatus(paymentsData);
  }, [paymentsData]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Icons.ShoppingCart className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          Login untuk Melihat Pemesanan
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md px-4">
          Anda perlu login terlebih dahulu untuk melihat dan mengelola pemesanan Anda.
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
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Pemesanan Saya
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
              Kelola dan lacak status pemesanan layanan Anda
            </p>
          </div>
          
          <Link to="/pengguna/pemesanan/baru">
            <Button>
              <Icons.Plus className="w-5 h-5 mr-2" />
              Pesan Layanan
            </Button>
          </Link>
        </motion.div>
      </section>
      
      {/* Process Guide */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-100 dark:border-blue-800">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Icons.Info className="w-5 h-5 mr-2 text-blue-500" />
              Alur Proses Pemesanan
            </h3>
            
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-blue-200 dark:bg-blue-800"></div>
              
              <div className="space-y-6">
                {/* Step 1 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    1
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Pemesanan</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Buat pemesanan dan tunggu validasi dari admin. Setelah divalidasi, Anda dapat melanjutkan ke tahap meeting.
                    </p>
                  </div>
                </div>
                
                {/* Step 2 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    2
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Meeting</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Jadwalkan dan lakukan meeting dengan tim kami. Meeting harus selesai sebelum Anda dapat melanjutkan ke tahap pembayaran.
                    </p>
                  </div>
                </div>
                
                {/* Step 3 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    3
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Pembayaran</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Lakukan pembayaran bertahap: DP 50% dan pelunasan 100%. Pembayaran dapat dilakukan setelah meeting selesai.
                    </p>
                  </div>
                </div>
                
                {/* Step 4 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    4
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Hasil Akhir</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Setelah pembayaran lunas, tim akan memproses dan mengirimkan hasil akhir ke alamat Anda.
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
                Cari Pemesanan
              </label>
              <div className="relative">
                <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Cari berdasarkan kode atau nama acara..."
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
                <option value="menunggu_validasi_admin">Menunggu Validasi</option>
                <option value="tervalidasi">Tervalidasi</option>
                <option value="dibatalkan">Dibatalkan</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Orders List */}
      <section ref={ordersRef}>
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <Skeleton className="h-5 w-1/3" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-1/4" />
                    </div>
                    <Skeleton className="h-10 w-24" />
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
              Gagal memuat data pemesanan. Silakan coba lagi nanti.
            </AlertDescription>
          </Alert>
        ) : data?.pemesanan?.length === 0 ? (
          <Card className="text-center">
            <CardContent className="pt-12 pb-12 flex flex-col items-center">
              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <Icons.ShoppingCart className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                Belum Ada Pemesanan
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                Anda belum memiliki pemesanan. Mulai dengan memesan layanan yang Anda butuhkan.
              </p>
              <Link to="/pengguna/layanan">
                <Button>
                  <Icons.ArrowRight className="w-4 h-4 mr-2" />
                  Lihat Layanan
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isOrdersInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="space-y-6"
          >
            {data?.pemesanan?.map((pemesanan, index) => (
              <motion.div
                key={pemesanan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={isOrdersInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                className="overflow-hidden"
              >
                <Card className="overflow-hidden border-l-4 hover:shadow-md transition-shadow" 
                  style={{
                    borderLeftColor: pemesanan.status === 'tervalidasi' ? '#10b981' : 
                                    pemesanan.status === 'menunggu_validasi_admin' ? '#f59e0b' : 
                                    '#ef4444'
                  }}
                >
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {pemesanan.nama_acara}
                            </h3>
                            {pemesanan.status === 'menunggu_validasi_admin' && (
                              <Badge variant="warning">Menunggu Validasi</Badge>
                            )}
                            {pemesanan.status === 'tervalidasi' && (
                              <Badge variant="success">Tervalidasi</Badge>
                            )}
                            {pemesanan.status === 'dibatalkan' && (
                              <Badge variant="danger">Dibatalkan</Badge>
                            )}
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">
                            Kode Pemesanan: <span className="font-medium">{pemesanan.kode_pemesanan}</span>
                          </p>
                          
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Kode Tracking: <span className="font-medium">{pemesanan.kode_tracking}</span>
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-primary-600 dark:text-primary-400 font-semibold mb-1">
                            {formatCurrency(pemesanan.total_tagihan)}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(pemesanan.dibuat_pada)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center">
                          <Icons.Tag className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {pemesanan.nama_layanan}
                          </span>
                        </div>
                        
                        <div className="flex items-center">
                          <Icons.Calendar className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {formatDate(pemesanan.tanggal_pelaksanaan)}
                          </span>
                        </div>
                        
                        <div className="flex items-center">
                          <Icons.MapPin className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600 dark:text-gray-400 truncate">
                            {pemesanan.lokasi_acara}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress Tracker */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-700">
                      <UserOrderTracker 
                        status={pemesanan.status}
                        createdAt={pemesanan.dibuat_pada}
                        validatedAt={pemesanan.status === 'tervalidasi' ? pemesanan.diperbarui_pada : null}
                        cancelledAt={pemesanan.status === 'dibatalkan' ? pemesanan.diperbarui_pada : null}
                        meetingStatus={meetingStatus[pemesanan.id]}
                        hasilAkhirStatus={hasilAkhirStatus[pemesanan.id]}
                        paymentStatus={paymentStatus[pemesanan.id]}
                      />
                      
                      <div className="flex justify-end space-x-3 mt-4">
                        <Button 
                          variant="secondary"
                          onClick={() => {
                            setSelectedPemesanan(pemesanan)
                            setShowModal(true)
                          }}
                        >
                          <Icons.Eye className="w-4 h-4 mr-2" />
                          Detail
                        </Button>
                        
                        {pemesanan.status === 'tervalidasi' && (
                          <>
                            <Link to={`/pengguna/meeting`}>
                              <Button 
                                variant="outline"
                                disabled={!pemesanan.status === 'tervalidasi'}
                                title={pemesanan.status !== 'tervalidasi' ? "Pemesanan harus divalidasi terlebih dahulu" : ""}
                              >
                                <Icons.Calendar className="w-4 h-4 mr-2" />
                                Meeting
                              </Button>
                            </Link>
                            
                            <Link to={`/pengguna/pembayaran/${pemesanan.id}`}>
                              <Button 
                                variant="success"
                                disabled={!hasMeetingCompleted(pemesanan.id)}
                                title={!hasMeetingCompleted(pemesanan.id) ? "Meeting harus selesai sebelum melakukan pembayaran" : ""}
                              >
                                <Icons.CreditCard className="w-4 h-4 mr-2" />
                                Bayar
                              </Button>
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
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
        {showModal && selectedPemesanan && (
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
                  Detail Pemesanan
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
                  {/* Order Info */}
                  <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-100 dark:border-blue-800">
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Kode Pemesanan</p>
                          <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.kode_pemesanan}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Kode Tracking</p>
                          <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.kode_tracking}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                          <div>{getStatusBadge(selectedPemesanan.status)}</div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Dibuat Pada</p>
                          <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedPemesanan.dibuat_pada)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Event Details */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Icons.Info className="w-5 h-5 mr-2 text-primary-500" />
                      Detail Acara
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Nama Acara</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.nama_acara}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Layanan</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.nama_layanan}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Tanggal Pelaksanaan</p>
                        <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedPemesanan.tanggal_pelaksanaan)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Jam Mulai</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.jam_mulai}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Lokasi Acara</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.lokasi_acara}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Deskripsi Kebutuhan</p>
                        <p className="font-medium text-gray-900 dark:text-white">{selectedPemesanan.deskripsi_kebutuhan}</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Payment Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Icons.CreditCard className="w-5 h-5 mr-2 text-primary-500" />
                      Informasi Tagihan
                    </h3>
                    
                    <Card className="bg-primary-50 dark:bg-primary-900/20 border-primary-100 dark:border-primary-800">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Tagihan</p>
                            <p className="text-xl font-semibold text-primary-600 dark:text-primary-400">
                              {formatCurrency(selectedPemesanan.total_tagihan)}
                            </p>
                          </div>
                          
                          <div className="flex space-x-3">
                            {selectedPemesanan.status === 'tervalidasi' && (
                              <Link to={`/pengguna/pembayaran/${selectedPemesanan.id}`} className="block">
                                <Button 
                                  variant={hasMeetingCompleted(selectedPemesanan.id) ? "success" : "outline"}
                                  disabled={!hasMeetingCompleted(selectedPemesanan.id)}
                                  title={!hasMeetingCompleted(selectedPemesanan.id) ? "Meeting harus selesai sebelum melakukan pembayaran" : ""}
                                >
                                  <Icons.CreditCard className="w-4 h-4 mr-2" />
                                  {!hasMeetingCompleted(selectedPemesanan.id) ? (
                                    <>
                                      <Icons.Lock className="w-4 h-4 mr-2" />
                                      Terkunci
                                    </>
                                  ) : (
                                    <>
                                      <Icons.CreditCard className="w-4 h-4 mr-2" />
                                      Bayar Sekarang
                                    </>
                                  )}
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Documents */}
                  {/* Document Viewer */}
                  <UserDocumentViewer 
                    documents={
                      documents ? [
                        ...(documents.documents.invoice ? [documents.documents.invoice] : []),
                        ...(documents.documents.mou ? [documents.documents.mou] : []),
                        ...(documents.documents.kwitansi || [])
                      ] : []
                    }
                    title="Dokumen Pemesanan"
                    isLoading={loadingDocuments}
                  />
                  
                  {/* Hasil Akhir Viewer */}
                  <UserHasilAkhirViewer 
                    pemesananId={selectedPemesanan.id}
                    title="Hasil Akhir"
                  />
                  
                  {/* Order Tracker */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <Icons.Activity className="w-5 h-5 mr-2 text-primary-500" />
                      Status Pemesanan
                    </h3>
                    
                    <UserOrderTracker 
                      status={selectedPemesanan.status}
                      createdAt={selectedPemesanan.dibuat_pada}
                      validatedAt={selectedPemesanan.status === 'tervalidasi' ? selectedPemesanan.diperbarui_pada : null}
                      cancelledAt={selectedPemesanan.status === 'dibatalkan' ? selectedPemesanan.diperbarui_pada : null}
                      meetingStatus={meetingStatus[selectedPemesanan.id]}
                      hasilAkhirStatus={hasilAkhirStatus[selectedPemesanan.id]}
                      paymentStatus={paymentStatus[selectedPemesanan.id]}
                    />
                  </div>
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

export default UserPemesananPage