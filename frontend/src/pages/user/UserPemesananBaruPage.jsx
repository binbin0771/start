import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import * as Icons from 'lucide-react'
import { useQuery, useMutation } from 'react-query'
import { layananService, pemesananService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Textarea } from '../../components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Skeleton } from '../../components/ui/skeleton'
import { Alert, AlertTitle, AlertDescription } from '../../components/ui/alert'

const UserPemesananBaruPage = () => {
  const [formData, setFormData] = useState({
    layanan_id: '',
    nama_acara: '',
    tanggal_pelaksanaan: '',
    tanggal_selesai_pelaksanaan: '',
    jam_mulai: '',
    lokasi_acara: '',
    deskripsi_kebutuhan: '',
    catatan_pengguna: ''
  })
  
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const formRef = useRef(null)
  const isFormInView = useInView(formRef, { once: true })
  
  // Fetch layanan for dropdown
  const { data: layananList, isLoading: loadingLayanan } = useQuery(
    'layanan-list',
    () => layananService.getAll({ limit: 100 }),
    {
      select: (data) => data.data.data.layanan
    }
  )

  // Create pemesanan mutation
  const createPemesananMutation = useMutation(pemesananService.create, {
    onSuccess: (data) => {
      toast.success('Pemesanan berhasil dibuat')
      navigate(`/pengguna/pemesanan`)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat pemesanan')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    createPemesananMutation.mutate(formData)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount)
  }

  // Menggunakan data layanan dari state navigasi
  useEffect(() => {
    if (location.state?.layananId && layananList) {
      setFormData(prev => ({
        ...prev,
        layanan_id: location.state.layananId
      }))
    }
  }, [location.state, layananList])
  
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Icons.ShoppingCart className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          Login untuk Memesan Layanan
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md px-4">
          Anda perlu login terlebih dahulu untuk memesan layanan.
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
    <div className="space-y-8 bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 py-8 px-4 sm:px-6 min-h-screen">
      {/* Back button with improved styling */}
      <div>
        <Link 
          to="/pengguna/pemesanan" 
          className="inline-flex items-center text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors mb-6 hover:scale-105 transform duration-200 ease-in-out"
        >
          <motion.div
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center"
          >
            <Icons.ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Pemesanan
          </motion.div>
        </Link>
      </div>
      
      {/* Header with enhanced animation */}
      <section ref={headerRef}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
          className="mb-8"
        >
          <div className="relative inline-block">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 relative z-10">
              Pesan Layanan
            </h1>
            <div className="absolute -bottom-2 left-0 h-3 bg-blue-200/60 dark:bg-blue-700/40 w-full -z-10 rounded-lg"></div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mt-4 text-lg">
            Isi form di bawah ini untuk memesan layanan yang sesuai dengan kebutuhan Anda
          </p>
        </motion.div>
      </section>
      
      {/* Form and Info Cards - Enhanced Layout */}
      <section ref={formRef} className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isFormInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Form Column with enhanced styling */}
          <div className="lg:col-span-7">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-t-blue-500 dark:border-t-blue-400 rounded-xl overflow-hidden">
              <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-white dark:from-gray-800 dark:to-gray-900">
                <div className="flex items-center space-x-2">
                  <Icons.ClipboardList className="h-6 w-6 text-blue-500" />
                  <CardTitle className="text-xl">Form Pemesanan</CardTitle>
                </div>
                <CardDescription className="mt-2">
                  Isi form berikut untuk memesan layanan
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Form fields with enhanced styling */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.Tag className="w-4 h-4 mr-1.5 text-blue-500" />
                      Layanan <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <Icons.Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Select
                        name="layanan_id"
                        value={formData.layanan_id}
                        onChange={handleChange}
                        className="pl-10 h-10 text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        required
                        disabled={location.state?.layananId}
                      >
                        <option value="">Pilih Layanan</option>
                        {loadingLayanan ? (
                          <option disabled>Loading...</option>
                        ) : (
                          layananList?.map((layanan) => (
                            <option key={layanan.id} value={layanan.id}>
                              {layanan.nama_layanan} - {formatCurrency(layanan.harga_minimal)}
                            </option>
                          ))
                        )}
                      </Select>
                      {location.state?.layananId && (
                        <p className="text-xs text-gray-500 mt-1 flex items-center">
                          <Icons.Info className="w-3 h-3 mr-1" />
                          Layanan sudah dipilih dan tidak dapat diubah
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.FileText className="w-4 h-4 mr-1.5 text-blue-500" />
                      Nama Acara <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative group">
                      <Icons.FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                      <Input
                        type="text"
                        name="nama_acara"
                        value={formData.nama_acara}
                        onChange={handleChange}
                        className="pl-10 h-10 text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        placeholder="Contoh: Pernikahan Andi & Rina"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                        <Icons.Calendar className="w-4 h-4 mr-1.5 text-blue-500" />
                        Tanggal Pelaksanaan <span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="relative group">
                        <Icons.Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                        <Input
                          type="date"
                          name="tanggal_pelaksanaan"
                          value={formData.tanggal_pelaksanaan}
                          onChange={handleChange}
                          className="pl-10 h-10 text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                        <Icons.Calendar className="w-4 h-4 mr-1.5 text-blue-500" />
                        Tanggal Selesai
                      </label>
                      <div className="relative group">
                        <Icons.Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                        <Input
                          type="date"
                          name="tanggal_selesai_pelaksanaan"
                          value={formData.tanggal_selesai_pelaksanaan}
                          onChange={handleChange}
                          className="pl-10 h-10 text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-1">
                        <Icons.Info className="w-3 h-3 mr-1" />
                        Opsional, isi jika acara berlangsung lebih dari 1 hari
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.Clock className="w-4 h-4 mr-1.5 text-blue-500" />
                      Jam Mulai <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative group">
                      <Icons.Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                      <Input
                        type="time"
                        name="jam_mulai"
                        value={formData.jam_mulai}
                        onChange={handleChange}
                        className="pl-10 h-10 text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.MapPin className="w-4 h-4 mr-1.5 text-blue-500" />
                      Lokasi Acara <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative group">
                      <Icons.MapPin className="absolute left-3 top-3 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                      <Textarea
                        name="lokasi_acara"
                        value={formData.lokasi_acara}
                        onChange={handleChange}
                        className="pl-10 min-h-[60px] text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        placeholder="Alamat lengkap lokasi acara"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.FileText className="w-4 h-4 mr-1.5 text-blue-500" />
                      Deskripsi Kebutuhan <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative group">
                      <Icons.FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                      <Textarea
                        name="deskripsi_kebutuhan"
                        value={formData.deskripsi_kebutuhan}
                        onChange={handleChange}
                        className="pl-10 min-h-[80px] text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        placeholder="Jelaskan kebutuhan Anda secara detail"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Icons.FileText className="w-4 h-4 mr-1.5 text-blue-500" />
                      Catatan Tambahan
                    </label>
                    <div className="relative group">
                      <Icons.FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors duration-200" />
                      <Textarea
                        name="catatan_pengguna"
                        value={formData.catatan_pengguna}
                        onChange={handleChange}
                        className="pl-10 min-h-[60px] text-sm border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 focus:ring-opacity-50 rounded-md shadow-sm transition-all duration-200"
                        placeholder="Catatan tambahan (opsional)"
                      />
                    </div>
                  </div>
                  
                  <Alert variant="warning" className="py-3 text-sm bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 rounded-lg">
                    <Icons.AlertCircle className="h-5 w-5 text-amber-500" />
                    <AlertTitle className="text-sm font-semibold text-amber-800 dark:text-amber-400">Informasi Penting</AlertTitle>
                    <AlertDescription className="text-amber-700 dark:text-amber-300">
                      <ul className="list-disc list-inside text-xs mt-2 space-y-1">
                        <li>Pemesanan akan divalidasi oleh admin dalam 1x24 jam</li>
                        <li>Setelah divalidasi, Anda akan menerima invoice untuk pembayaran DP</li>
                        <li>Meeting akan dijadwalkan setelah pembayaran DP diterima</li>
                        <li>Pembatalan pemesanan hanya dapat dilakukan sebelum pembayaran DP</li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                  
                  <div className="flex justify-end space-x-3 pt-3">
                    <Link to="/pengguna/pemesanan">
                      <Button 
                        variant="secondary" 
                        type="button" 
                        size="sm"
                        className="rounded-full px-5 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                      >
                        <Icons.X className="w-4 h-4 mr-1.5" />
                        Batal
                      </Button>
                    </Link>
                    
                    <Button 
                      type="submit"
                      isLoading={createPemesananMutation.isLoading}
                      disabled={createPemesananMutation.isLoading}
                      size="sm"
                      className="rounded-full px-5 bg-blue-600 hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
                    >
                      {!createPemesananMutation.isLoading && (
                        <Icons.ShoppingCart className="w-4 h-4 mr-1.5" />
                      )}
                      Pesan Sekarang
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
          
          {/* Info Cards Column with enhanced styling */}
          <div className="lg:col-span-5">
            <div className="space-y-8">
              {/* Main Service Card with enhanced styling */}
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="overflow-hidden shadow-lg bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-xl transform transition-all duration-300">
                  <div className="relative">
                    <img 
                      src="/images/solusi-kreatif-terlengkap.jpg" 
                      alt="Premium Photography Services" 
                      className="w-full h-56 object-cover opacity-30"
                    />
                    <div className="absolute inset-0 p-6 flex flex-col justify-end bg-gradient-to-t from-blue-900/90 via-blue-800/70 to-transparent">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                      >
                        <Badge className="mb-3 bg-blue-500/80 hover:bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                          Premium
                        </Badge>
                        <h3 className="text-2xl font-bold mb-2 text-white">Premium Photography Services</h3>
                        <p className="text-blue-100">Akses ke fotografer profesional dan peralatan premium</p>
                      </motion.div>
                    </div>
                  </div>
                  <CardContent className="bg-gradient-to-b from-blue-800 to-blue-900">
                    <ul className="space-y-3 py-2">
                      <li className="flex items-center">
                        <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/30 mr-3">
                          <Icons.CheckCircle className="h-4 w-4 text-blue-200" />
                        </div>
                        <span className="text-blue-50">Fotografer Profesional Berpengalaman</span>
                      </li>
                      <li className="flex items-center">
                        <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/30 mr-3">
                          <Icons.CheckCircle className="h-4 w-4 text-blue-200" />
                        </div>
                        <span className="text-blue-50">Pengembangan Website Kustom</span>
                      </li>
                      <li className="flex items-center">
                        <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-500/30 mr-3">
                          <Icons.CheckCircle className="h-4 w-4 text-blue-200" />
                        </div>
                        <span className="text-blue-50">Dukungan Pelanggan 24/7</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
              
              {/* Process Card with enhanced styling */}
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="shadow-lg rounded-xl overflow-hidden border-t-4 border-t-green-500 dark:border-t-green-400">
                  <CardHeader className="pb-3 bg-gradient-to-r from-green-50 to-white dark:from-gray-800 dark:to-gray-900">
                    <div className="flex items-center space-x-2">
                      <Icons.ListChecks className="h-5 w-5 text-green-500" />
                      <CardTitle className="text-lg">Proses Pemesanan</CardTitle>
                    </div>
                    <CardDescription className="mt-1">Langkah-langkah pemesanan layanan</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <ol className="space-y-4">
                      <li className="flex">
                        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 mr-3 font-semibold shadow-sm">
                          1
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-200">Isi Form Pemesanan</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Lengkapi semua detail yang diperlukan</p>
                        </div>
                      </li>
                      <li className="flex">
                        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 mr-3 font-semibold shadow-sm">
                          2
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-200">Validasi Admin</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Pemesanan divalidasi dalam 1x24 jam</p>
                        </div>
                      </li>
                      <li className="flex">
                        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 mr-3 font-semibold shadow-sm">
                          3
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-200">Pembayaran DP</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Bayar DP untuk mengonfirmasi pemesanan</p>
                        </div>
                      </li>
                      <li className="flex">
                        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 mr-3 font-semibold shadow-sm">
                          4
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 dark:text-gray-200">Meeting & Eksekusi</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Diskusi detail dan pelaksanaan layanan</p>
                        </div>
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              </motion.div>
              
              {/* Testimonial Card with enhanced styling */}
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="shadow-lg bg-gradient-to-br from-purple-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl overflow-hidden border-t-4 border-t-purple-500 dark:border-t-purple-400">
                  <CardContent className="pt-6">
                    <div className="flex items-center mb-4">
                      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 text-purple-600 mr-3 shadow-sm">
                        <Icons.Quote className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Testimoni Pelanggan</h3>
                    </div>
                    <blockquote className="italic text-gray-700 dark:text-gray-300 mb-5 bg-white dark:bg-gray-800 p-4 rounded-lg border-l-4 border-purple-400 shadow-sm">
                      "Proses pemesanan yang sangat mudah dan profesional. Hasil fotografi sangat memuaskan dan sesuai dengan ekspektasi kami. Sangat direkomendasikan!"
                    </blockquote>
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold mr-3 shadow-md">
                        A
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-200">Andi Pratama</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                          <Icons.Camera className="w-3.5 h-3.5 mr-1" />
                          Wedding Photography
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}

export default UserPemesananBaruPage
