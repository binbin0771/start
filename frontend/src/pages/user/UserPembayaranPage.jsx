import React, { useState, useRef, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import * as Icons from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { pembayaranService, pemesananService, documentService, meetingService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import UserDocumentViewer from '../../components/user/UserDocumentViewer'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Textarea } from '../../components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Skeleton } from '../../components/ui/skeleton'
import { Alert, AlertTitle, AlertDescription } from '../../components/ui/alert'

const UserPembayaranPage = () => {
  const { pemesananId } = useParams()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [jenisPembayaran, setJenisPembayaran] = useState('dp')
  const [kekuranganPembayaran, setKekuranganPembayaran] = useState(0)
  const [paymentSummary, setPaymentSummary] = useState(null)
  const queryClient = useQueryClient()
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const formRef = useRef(null)
  const isFormInView = useInView(formRef, { once: true })
  
  const historyRef = useRef(null)
  const isHistoryInView = useInView(historyRef, { once: true })
  
  const { isAuthenticated } = useAuth()
  
  // Fetch pemesanan detail
  const { data: pemesanan, isLoading: loadingPemesanan } = useQuery(
    ['pemesanan', pemesananId],
    () => pemesananService.getById(pemesananId),
    {
      enabled: !!pemesananId && isAuthenticated,
      select: (data) => data.data.data
    }
  )

  // Fetch meeting status
  const { data: meetingData, isLoading: loadingMeeting } = useQuery(
    ['meeting-status', pemesananId],
    async () => {
      if (!pemesananId) return null;
      
      try {
        const response = await meetingService.getAll({ pemesanan_id: pemesananId });
        if (response.data.data.meetings.length > 0) {
          return response.data.data.meetings[0];
        }
        return null;
      } catch (error) {
        console.error('Error fetching meeting status:', error);
        return null;
      }
    },
    {
      enabled: !!pemesananId && isAuthenticated
    }
  );

  // Fetch payment summary
  const { data: paymentSummaryData } = useQuery(
    ['payment-summary', pemesananId],
    () => pembayaranService.getByPemesanan(pemesananId).then(res => {
      // Calculate payment summary
      const payments = res.data;
      return payments;
    }),
    { enabled: !!pemesananId && isAuthenticated }
  );

  // Check if meeting is completed
  const isMeetingCompleted = meetingData?.status === 'selesai';

  // Fetch pembayaran history
  const { data: pembayaranHistory, isLoading: loadingHistory } = useQuery(
    ['pembayaran-history', pemesananId],
    () => pembayaranService.getByPemesanan(pemesananId),
    {
      enabled: !!pemesananId && isAuthenticated,
      select: (data) => data.data.data
    }
  )
  
  // Fetch documents
  const { data: documents, isLoading: loadingDocuments } = useQuery(
    ['documents', pemesananId],
    () => documentService.getOrderDocuments(pemesananId),
    {
      enabled: !!pemesananId && isAuthenticated,
      select: (data) => data.data.data
    }
  )

  // Auto-set jenis pembayaran based on payment status
  useEffect(() => {
    if (pembayaranHistory) {
      const { canPayDP, canPayPelunasan } = getPaymentInfo();
      
      if (!canPayDP && canPayPelunasan) {
        setJenisPembayaran('pelunasan');
      }
      else if (canPayDP) {
        setJenisPembayaran('dp');
      }
      else if (!canPayDP && !canPayPelunasan) {
        setJenisPembayaran('');
      }
    }
  }, [pembayaranHistory]);

  // Create pembayaran mutation
  const createPembayaranMutation = useMutation(pembayaranService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries(['pembayaran-history', pemesananId])
      toast.success('Pembayaran berhasil dibuat')
      setFile(null)
      setPreview(null)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat pembayaran')
    }
  })

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  // Calculate payment amounts and status
  const getPaymentInfo = () => {
    if (!pemesanan || !pembayaranHistory) return { dpAmount: 0, pelunasanAmount: 0, canPayDP: false, canPayPelunasan: false };
    
    const totalTagihan = parseFloat(pemesanan.total_tagihan);
    const dpAmount = totalTagihan * 0.5;
    const pelunasanAmount = totalTagihan * 0.5;
    
    const dpPayment = pembayaranHistory?.find(p => p.jenis_pembayaran === 'dp' && p.status === 'lunas');
    const pelunasanPayment = pembayaranHistory?.find(p => p.jenis_pembayaran === 'pelunasan' && p.status === 'lunas');
    
    // Debug logging
    console.log('Payment Debug Info:', {
      totalTagihan,
      dpAmount,
      pelunasanAmount,
      dpPayment,
      pelunasanPayment,
      pembayaranHistory
    });
    
    return {
      dpAmount,
      pelunasanAmount,
      canPayDP: !dpPayment,
      canPayPelunasan: dpPayment && !pelunasanPayment
    };
  };

  // Modifikasi handleSubmit function (sekitar baris 155)
  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!file) {
      toast.error('Bukti pembayaran harus diupload')
      return
    }
    
    // Validasi jenis pembayaran
    const { canPayDP, canPayPelunasan } = getPaymentInfo();
    
    if (jenisPembayaran === 'dp' && !canPayDP) {
      toast.error('DP sudah dibayar. Silakan pilih pelunasan.')
      setJenisPembayaran('pelunasan')
      return
    }
    
    if (jenisPembayaran === 'pelunasan' && !canPayPelunasan) {
      toast.error('Pelunasan tidak dapat dilakukan saat ini.')
      return
    }
    
    const formData = new FormData()
    formData.append('pemesanan_id', pemesananId)
    formData.append('jenis_pembayaran', jenisPembayaran)
    formData.append('total_biaya', calculateAmount())
    formData.append('metode', 'transfer melalui BCA DENGAN NO REKENING 1234567890')
    formData.append('bukti_pembayaran', file)
    
    createPembayaranMutation.mutate(formData)
  }

  const calculateAmount = () => {
    if (!pemesanan) return 0
    
    const { dpAmount, pelunasanAmount } = getPaymentInfo();
    
    if (jenisPembayaran === 'dp') {
      return dpAmount;
    } else if (jenisPembayaran === 'pelunasan') {
      return pelunasanAmount;
    }
    return 0
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount).replace('IDR', 'Rp')
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status, jenis_pembayaran) => {
    const statusMap = {
      'pending': { label: 'Menunggu Verifikasi', class: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' },
      'lunas': { 
        label: jenis_pembayaran === 'dp' ? 'DP Terbayarkan' : 'Lunas', 
        class: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
      },
      'cicilan': { label: 'Cicilan', class: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
      'gagal': { label: 'Gagal', class: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' }
    }
    const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    )
  }

  const getJenisBadge = (jenis) => {
    const jenisMap = {
      'dp': { label: 'DP (50%)', class: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
      'pelunasan': { label: 'Pelunasan (100%)', class: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
      'full': { label: 'Pelunasan (100%)', class: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
      'kekurangan': { label: 'Kekurangan', class: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' }
    }
    const jenisInfo = jenisMap[jenis] || { label: jenis, class: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${jenisInfo.class}`}>
        {jenisInfo.label}
      </span>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Icons.CreditCard className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          Login untuk Melakukan Pembayaran
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md px-4">
          Anda perlu login terlebih dahulu untuk melakukan pembayaran.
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
      {/* Back button */}
      <div>
        <Link 
          to="/pengguna/pemesanan" 
          className="inline-flex items-center text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors mb-6"
        >
          <Icons.ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Pemesanan
        </Link>
      </div>
      
      {/* Header */}
      <section ref={headerRef}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Pembayaran
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
            Lakukan pembayaran untuk pemesanan Anda
          </p>
        </motion.div>
      </section>
      
      {/* Process Guide */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-100 dark:border-green-800">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Icons.Info className="w-5 h-5 mr-2 text-green-500" />
              Alur Proses Pembayaran
            </h3>
            
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-green-200 dark:bg-green-800"></div>
              
              <div className="space-y-6">
                {/* Step 1 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    1
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Pemesanan Divalidasi</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Pemesanan Anda harus divalidasi oleh admin terlebih dahulu.
                    </p>
                  </div>
                </div>
                
                {/* Step 2 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    2
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Meeting Selesai</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Meeting dengan tim kami harus selesai sebelum Anda dapat melakukan pembayaran.
                    </p>
                  </div>
                </div>
                
                {/* Step 3 */}
                <div className="flex">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 z-10 flex items-center justify-center text-white text-xs font-bold">
                    3
                  </div>
                  <div className="ml-4">
                    <h4 className="text-base font-medium text-gray-900 dark:text-white">Lakukan Pembayaran</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Lakukan pembayaran bertahap: DP 50% terlebih dahulu, kemudian pelunasan 50%.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
      {/* Payment Summary */}
      {pemesanan && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-6">
            <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
              <CardTitle className="text-xl flex items-center">
                <Icons.Calculator className="w-5 h-5 mr-2 text-blue-500" />
                Ringkasan Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {(() => {
                const { dpAmount, pelunasanAmount, canPayDP, canPayPelunasan } = getPaymentInfo();
                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="font-medium text-gray-900 dark:text-white">Total Tagihan</h4>
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                        {formatCurrency(pemesanan.total_tagihan)}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h4 className="font-medium text-gray-900 dark:text-white">DP (50%)</h4>
                      <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(dpAmount)}
                      </p>
                      <p className="text-sm text-gray-500">{canPayDP ? 'Belum dibayar' : 'Sudah dibayar'}</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <h4 className="font-medium text-gray-900 dark:text-white">Pelunasan (50%)</h4>
                      <p className="text-xl font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(pelunasanAmount)}
                      </p>
                      <p className="text-sm text-gray-500">{canPayPelunasan ? 'Dapat dibayar' : !canPayDP ? 'Sudah dibayar' : 'Menunggu DP'}</p>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </motion.div>
      )}
      
      {loadingPemesanan || loadingMeeting ? (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      ) : !pemesanan ? (
        <Card className="text-center">
          <CardContent className="pt-12 pb-12 flex flex-col items-center">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-6">
              <Icons.AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
              Pemesanan Tidak Ditemukan
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
              Pemesanan yang Anda cari tidak ditemukan atau Anda tidak memiliki akses.
            </p>
            <Link to="/pengguna/pemesanan">
              <Button>
                <Icons.ArrowLeft className="w-4 h-4 mr-2" />
                Lihat Pemesanan Saya
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Status Check */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="mb-6 overflow-hidden">
            <CardHeader className="bg-gray-50 dark:bg-gray-800">
              <CardTitle className="text-xl">Status Prasyarat Pembayaran</CardTitle>
              <CardDescription>
                Pembayaran hanya dapat dilakukan jika semua prasyarat terpenuhi
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Pemesanan Status */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                      pemesanan.status === 'tervalidasi' 
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : 'bg-yellow-100 dark:bg-yellow-900/30'
                    }`}>
                      {pemesanan.status === 'tervalidasi' ? (
                        <Icons.CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <Icons.Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Pemesanan</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {pemesanan.status === 'tervalidasi' 
                          ? 'Pemesanan telah divalidasi' 
                          : 'Menunggu validasi admin'}
                      </p>
                    </div>
                  </div>
                  <div>
                    {pemesanan.status === 'tervalidasi' ? (
                      <Badge variant="success">Terpenuhi</Badge>
                    ) : (
                      <Badge variant="warning">Menunggu</Badge>
                    )}
                  </div>
                </div>
                
                {/* Meeting Status */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                      isMeetingCompleted 
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : !meetingData 
                          ? 'bg-gray-100 dark:bg-gray-700' 
                          : 'bg-yellow-100 dark:bg-yellow-900/30'
                    }`}>
                      {isMeetingCompleted ? (
                        <Icons.CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : !meetingData ? (
                        <Icons.Calendar className="w-5 h-5 text-gray-400" />
                      ) : (
                        <Icons.Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Meeting</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {isMeetingCompleted 
                          ? 'Meeting telah selesai' 
                          : !meetingData 
                            ? 'Belum ada meeting' 
                            : 'Meeting belum selesai'}
                      </p>
                    </div>
                  </div>
                  <div>
                    {isMeetingCompleted ? (
                      <Badge variant="success">Terpenuhi</Badge>
                    ) : !meetingData ? (
                      <Badge variant="secondary">Belum Ada</Badge>
                    ) : (
                      <Badge variant="warning">Menunggu</Badge>
                    )}
                  </div>
                </div>
                
                {/* Payment Eligibility */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                      pemesanan.status === 'tervalidasi' && isMeetingCompleted
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : 'bg-red-100 dark:bg-red-900/30'
                    }`}>
                      {pemesanan.status === 'tervalidasi' && isMeetingCompleted ? (
                        <Icons.Unlock className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <Icons.Lock className="w-5 h-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Status Pembayaran</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {pemesanan.status === 'tervalidasi' && isMeetingCompleted
                          ? 'Anda dapat melakukan pembayaran' 
                          : 'Pembayaran belum dapat dilakukan'}
                      </p>
                    </div>
                  </div>
                  <div>
                    {pemesanan.status === 'tervalidasi' && isMeetingCompleted ? (
                      <Badge variant="success">Tersedia</Badge>
                    ) : (
                      <Badge variant="danger">Terkunci</Badge>
                    )}
                  </div>
                </div>
              </div>
              
              {!(pemesanan.status === 'tervalidasi' && isMeetingCompleted) && (
                <Alert variant="warning" className="mt-4">
                  <Icons.AlertCircle className="h-4 w-4" />
                  <AlertTitle>Pembayaran Belum Tersedia</AlertTitle>
                  <AlertDescription>
                    {!pemesanan.status === 'tervalidasi' 
                      ? 'Pemesanan Anda harus divalidasi oleh admin terlebih dahulu.' 
                      : 'Meeting harus selesai sebelum Anda dapat melakukan pembayaran.'}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
          </motion.div>

          {/* Order Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>
                Informasi Pemesanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Kode Pemesanan</p>
                  <p className="font-medium text-gray-900 dark:text-white">{pemesanan.kode_pemesanan}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Nama Acara</p>
                  <p className="font-medium text-gray-900 dark:text-white">{pemesanan.nama_acara}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Layanan</p>
                  <p className="font-medium text-gray-900 dark:text-white">{pemesanan.nama_layanan}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Tanggal Pelaksanaan</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatDate(pemesanan.tanggal_pelaksanaan)}</p>
                </div>
                
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Tagihan</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {formatCurrency(pemesanan.total_tagihan)}
                  </p>
                </div>
                
              </div>
            </CardContent>
          </Card>
          </motion.div>
          
          {/* Payment Form */}
          <section ref={formRef}>
            {(() => {
              const { canPayDP, canPayPelunasan } = getPaymentInfo();
              const isFullyPaid = !canPayDP && !canPayPelunasan;
              
              if (isFullyPaid) {
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Card className="text-center mb-6">
                      <CardContent className="pt-12 pb-12 flex flex-col items-center">
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                          <Icons.CheckCircle className="w-10 h-10 text-green-500" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                          Pembayaran Sudah Lunas
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-2 max-w-md">
                          Terima kasih! Pembayaran Anda untuk pemesanan ini sudah lunas.
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 max-w-md">
                          Tim kami akan segera memproses hasil akhir dan mengirimkannya ke alamat Anda.
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              }
              
              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
              <Card className="mb-6 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                  <CardTitle>Form Pembayaran</CardTitle>
                  <CardDescription>
                    Pilih jenis pembayaran dan upload bukti transfer
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Jenis Pembayaran
                      </label>
                      <select
                        value={jenisPembayaran}
                        onChange={(e) => setJenisPembayaran(e.target.value)}
                        className="select"
                        disabled={!(pemesanan.status === 'tervalidasi' && isMeetingCompleted)}
                      >
                        {canPayDP && <option value="dp">DP (50%)</option>}
                        {canPayPelunasan && <option value="pelunasan">Pelunasan (50%)</option>}
                        {!canPayDP && !canPayPelunasan && (
                          <option value="">Tidak ada pembayaran yang tersedia</option>
                        )}
                      </select>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {jenisPembayaran === 'dp' ? 'Pembayaran awal sebesar 50% dari total tagihan' : 
                         jenisPembayaran === 'pelunasan' ? 'Pelunasan sebesar 50% dari total tagihan' : 
                         'Pilih jenis pembayaran'}
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Jumlah Pembayaran
                      </label>
                      <div className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white font-medium">
                        {formatCurrency(calculateAmount())}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {jenisPembayaran === 'dp' ? '50% dari total tagihan' : 
                         jenisPembayaran === 'pelunasan' ? '50% dari total tagihan' : 
                         'Jumlah pembayaran'}
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Metode Pembayaran
                      </label>
                      <div className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                        <div className="flex items-center">
                          <Icons.CreditCard className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                          Transfer BCA - 1234567890
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Bukti Pembayaran
                      </label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-700 border-dashed rounded-md hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                        <div className="space-y-1 text-center">
                          {preview ? (
                            <div className="mb-3">
                              <img src={preview} alt="Preview" className="mx-auto h-32 object-cover rounded-md" />
                            </div>
                          ) : (
                            <Icons.Upload className="mx-auto h-12 w-12 text-gray-400" />
                          )}
                          <div className="flex text-sm text-gray-600 dark:text-gray-400">
                            <label
                              htmlFor="file-upload"
                              className={`relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500 ${
                                !(pemesanan.status === 'tervalidasi' && isMeetingCompleted) ? 'opacity-50 cursor-not-allowed' : ''
                              }`}
                            >
                              <span>Upload bukti pembayaran</span>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                className="sr-only"
                                accept="image/*,application/pdf"
                                onChange={handleFileChange}
                                disabled={!(pemesanan.status === 'tervalidasi' && isMeetingCompleted)}
                              />
                            </label>
                            <p className="pl-1">atau drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, JPEG, PDF hingga 10MB</p>
                        </div>
                      </div>
                    </div>
                    
                    <Alert variant="info">
                      <Icons.Info className="h-4 w-4" />
                      <AlertTitle>Catatan Penting</AlertTitle>
                      <AlertDescription>
                        Pembayaran akan diverifikasi oleh admin dalam 1x24 jam. 
                        Pastikan bukti pembayaran jelas dan sesuai dengan jumlah yang ditransfer.
                      </AlertDescription>
                    </Alert>
                    
                    <Button
                      type="submit"
                      className="w-full"
                      isLoading={createPembayaranMutation.isLoading}
                      disabled={createPembayaranMutation.isLoading || !file || !(pemesanan.status === 'tervalidasi' && isMeetingCompleted) || (!canPayDP && !canPayPelunasan)}
                    >
                      {!(pemesanan.status === 'tervalidasi' && isMeetingCompleted) ? (
                        <>
                          <Icons.Lock className="w-5 h-5 mr-2" />
                          Pembayaran Terkunci
                        </>
                      ) : (
                        <>
                          {!createPembayaranMutation.isLoading && (
                            <Icons.CreditCard className="w-5 h-5 mr-2" />
                          )}
                          Kirim Pembayaran
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
                </motion.div>
              );
            })()}
          </section>
          
          {/* Payment History */}
          <section ref={historyRef}>
            <Card className="mb-6 overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-800">
                <CardTitle>Riwayat Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {loadingHistory ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : !pembayaranHistory || pembayaranHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <Icons.CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-400">
                      Belum ada riwayat pembayaran
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pembayaranHistory.map((pembayaran, index) => (
                      <motion.div
                        key={pembayaran.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="bg-gray-50 dark:bg-gray-700 border-none overflow-hidden">
                          <CardContent className="p-0">
                            <div className="p-4">
                              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <h3 className="font-medium text-gray-900 dark:text-white">
                                      Pembayaran #{pembayaran.urutan}
                                    </h3>
                                    {getStatusBadge(pembayaran.status)}
                                    {getJenisBadge(pembayaran.jenis_pembayaran)}
                                  </div>
                                  
                                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-1">
                                    <Icons.Calendar className="w-4 h-4 mr-1" />
                                    <span>{formatDate(pembayaran.tanggal_pembayaran || pembayaran.dibuat_pada)}</span>
                                  </div>
                                  
                                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-1">
                                    <Icons.CreditCard className="w-4 h-4 mr-1" />
                                    <span>{formatCurrency(pembayaran.total_biaya)}</span>
                                  </div>
                                  
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {pembayaran.jenis_pembayaran === 'dp' ? 'DP (50%)' : 'Pelunasan (50%)'}
                                  </div>
                                </div>
                                
                                <div className="flex space-x-2">
                                  {pembayaran.url_bukti_pembayaran && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => window.open(`${import.meta.env.VITE_API_URL.replace('/api', '')}/uploads/payments/${pembayaran.url_bukti_pembayaran}`, '_blank', 'noopener,noreferrer')}
                                      title="Lihat Bukti Pembayaran"
                                    >
                                      <Icons.Eye className="w-4 h-4 mr-2" />
                                      Lihat Bukti
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {pembayaran.status === 'pending' && (
                              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 border-t border-yellow-100 dark:border-yellow-800">
                                <div className="flex items-center text-yellow-600 dark:text-yellow-400">
                                  <Icons.Clock className="w-4 h-4 mr-2" />
                                  <span className="text-sm">Menunggu verifikasi admin (1x24 jam)</span>
                                </div>
                              </div>
                            )}
                            
                            {pembayaran.status === 'lunas' && (
                              <div className="bg-green-50 dark:bg-green-900/20 p-4 border-t border-green-100 dark:border-green-800">
                                <div className="flex items-center text-green-600 dark:text-green-400">
                                  <Icons.CheckCircle className="w-4 h-4 mr-2" />
                                  <span className="text-sm">Pembayaran telah diverifikasi dan lunas</span>
                                </div>
                              </div>
                            )}
                            
                            {pembayaran.status === 'gagal' && (
                              <div className="bg-red-50 dark:bg-red-900/20 p-4 border-t border-red-100 dark:border-red-800">
                                <div className="flex items-center text-red-600 dark:text-red-400">
                                  <Icons.XCircle className="w-4 h-4 mr-2" />
                                  <span className="text-sm">Pembayaran gagal diverifikasi</span>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
          
          {/* Documents */}
          <section>
            <Card>
              <CardHeader className="bg-gray-50 dark:bg-gray-800">
                <CardTitle>Dokumen</CardTitle>
                <CardDescription>
                  Dokumen terkait pemesanan Anda
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <UserDocumentViewer 
                  documents={
                    documents ? [
                      ...(documents.documents.invoice ? [documents.documents.invoice] : []),
                      ...(documents.documents.mou ? [documents.documents.mou] : []),
                      ...(documents.documents.kwitansi || [])
                    ] : []
                  }
                  title="Dokumen Pembayaran"
                  isLoading={loadingDocuments}
                />
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  )
}

export default UserPembayaranPage
