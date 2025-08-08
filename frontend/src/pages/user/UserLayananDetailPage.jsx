import React, { useState, useRef, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, useInView, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { 
  ArrowLeft, 
  Clock, 
  CreditCard, 
  Tag, 
  Camera, 
  ShoppingCart,
  Star,
  ChevronLeft,
  ChevronRight,
  Play,
  Calendar,
  CheckCircle,
  Users,
  Award,
  Heart,
  Share,
  Layers,
  Image as ImageIcon,
  Video,
  Info,
  MapPin,
  MessageSquare,
  Zap,
  Shield,
  Headphones,
  Sparkles,
  Eye,
  Download,
  ExternalLink,
  X
} from 'lucide-react'
import { useQuery } from 'react-query'
import { layananService, layananMediaService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import UserScrollReveal from '../../components/user/UserScrollReveal'

const UserLayananDetailPage = () => {
  const { slug } = useParams()
  const [activeTab, setActiveTab] = useState('deskripsi')
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showVideo, setShowVideo] = useState(false)
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%'])
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const galleryRef = useRef(null)
  const isGalleryInView = useInView(galleryRef, { once: true })
  
  const contentRef = useRef(null)
  const isContentInView = useInView(contentRef, { once: true })
  
  const featuresRef = useRef(null)
  const isFeaturesInView = useInView(featuresRef, { once: true })
  
  // Cek apakah slug adalah kategori
  const isCategory = ['prewedding', 'product', 'graduation', 'corporate_event', 'event', 'website'].includes(slug)
  
  // Fetch layanan berdasarkan kategori atau ID/slug
  const { data: layananData, isLoading: loadingLayanan } = useQuery(
    ['layanan', slug],
    () => isCategory 
      ? layananService.getAll({ kategori: slug, limit: 1 }) 
      : layananService.getById(slug),
    {
      select: (data) => {
        if (isCategory) {
          const layananList = data.data.data.layanan
          return layananList && layananList.length > 0 ? { data: { data: layananList[0] } } : null
        }
        return data
      }
    }
  )
  
  const layanan = layananData?.data?.data

  // Fetch layanan media
  const { data: media, isLoading: loadingMedia } = useQuery(
    ['layanan-media', layanan?.id],
    () => layananMediaService.getByLayanan(layanan?.id),
    {
      enabled: !!layanan?.id,
      select: (data) => data.data.data
    }
  )

  // Fetch related layanan
  const { data: relatedLayanan, isLoading: loadingRelated } = useQuery(
    ['layanan-related', layanan?.kategori],
    () => layananService.getAll({ kategori: layanan?.kategori, limit: 3 }),
    {
      enabled: !!layanan?.kategori,
      select: (data) => data.data.data.layanan.filter(item => item.id !== layanan?.id).slice(0, 3)
    }
  )

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
      currencyDisplay: 'code'
    }).format(amount).replace('IDR', 'Rp')
  }

  const getCategoryLabel = (category) => {
    const categoryMap = {
      'prewedding': 'Prewedding',
      'product': 'Product',
      'graduation': 'Graduation',
      'corporate_event': 'Corporate Event',
      'event': 'Event'
    }
    return categoryMap[category] || category
  }

  const nextSlide = () => {
    if (media && media.length > 0) {
      setCurrentSlide((prev) => (prev === media.length - 1 ? 0 : prev + 1))
    }
  }

  const prevSlide = () => {
    if (media && media.length > 0) {
      setCurrentSlide((prev) => (prev === 0 ? media.length - 1 : prev - 1))
    }
  }

  const handleOrder = () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu untuk memesan layanan')
      navigate('/pengguna/login')
      return
    }
    navigate('/pengguna/pemesanan/baru', { state: { layananId: layanan.id } })
  }

  // Fitur-fitur layanan berdasarkan kategori
  const getLayananFeatures = (kategori) => {
    const commonFeatures = [
      { icon: Camera, title: 'Fotografer Profesional', description: 'Tim fotografer berpengalaman dengan peralatan terbaik', color: 'from-blue-500 to-cyan-500' },
      { icon: Clock, title: 'Pengerjaan Cepat', description: `Hasil foto dikirim dalam ${layanan?.durasi_pengerjaan || '3-5 hari'}`, color: 'from-green-500 to-emerald-500' },
      { icon: CheckCircle, title: 'Hasil Berkualitas', description: 'Editing profesional dengan standar kualitas tinggi', color: 'from-purple-500 to-pink-500' },
      { icon: Shield, title: 'Garansi Kepuasan', description: 'Jaminan hasil sesuai ekspektasi atau revisi gratis', color: 'from-orange-500 to-red-500' },
      { icon: Headphones, title: 'Support 24/7', description: 'Tim support siap membantu kapan saja', color: 'from-indigo-500 to-purple-500' },
      { icon: Award, title: 'Berpengalaman', description: 'Lebih dari 8 tahun pengalaman di industri kreatif', color: 'from-yellow-500 to-orange-500' }
    ]
    
    const categoryFeatures = {
      'prewedding': [
        { icon: MapPin, title: 'Lokasi Fleksibel', description: 'Indoor atau outdoor sesuai keinginan Anda', color: 'from-pink-500 to-rose-500' },
        { icon: Layers, title: 'Paket Lengkap', description: 'Termasuk makeup, wardrobe, dan cetak foto', color: 'from-yellow-500 to-amber-500' }
      ],
      'product': [
        { icon: Video, title: 'Aerial Videography', description: 'Pengambilan video dari udara dengan product terbaru', color: 'from-indigo-500 to-blue-500' },
        { icon: ImageIcon, title: 'Foto Panorama', description: 'Hasil foto panorama dari ketinggian', color: 'from-cyan-500 to-teal-500' }
      ],
      'graduation': [
        { icon: Users, title: 'Foto Grup', description: 'Pengambilan foto grup dan keluarga', color: 'from-green-500 to-emerald-500' },
        { icon: Award, title: 'Paket Wisuda', description: 'Termasuk sesi foto toga dan keluarga', color: 'from-yellow-500 to-orange-500' }
      ],
      'corporate_event': [
        { icon: Calendar, title: 'Dokumentasi Acara', description: 'Liputan lengkap seluruh rangkaian acara', color: 'from-teal-500 to-cyan-500' },
        { icon: Users, title: 'Foto Tim', description: 'Sesi foto tim dan individual', color: 'from-orange-500 to-red-500' }
      ],
      'event': [
        { icon: Video, title: 'Video Dokumenter', description: 'Pembuatan video dokumenter berkualitas tinggi', color: 'from-red-500 to-pink-500' },
        { icon: MessageSquare, title: 'Storytelling', description: 'Penyampaian cerita yang menarik dan bermakna', color: 'from-violet-500 to-purple-500' }
      ]
    }
    
    return [...commonFeatures, ...(categoryFeatures[kategori] || [])]
  }

  // Testimonial data
  const testimonials = [
    {
      id: 1,
      name: 'Andi Pratama',
      role: 'Pengantin',
      image: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
      content: 'Hasil foto prewedding kami sangat memuaskan. Tim MKVI sangat profesional dan membantu kami dari awal hingga akhir proses.',
      rating: 5,
      date: '2 bulan lalu'
    },
    {
      id: 2,
      name: 'Rina Wijaya',
      role: 'Wisudawan',
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      content: 'Saya sangat puas dengan hasil foto wisuda saya. Kualitas gambar sangat bagus dan pengambilan gambar yang kreatif.',
      rating: 5,
      date: '3 bulan lalu'
    },
    {
      id: 3,
      name: 'PT Maju Bersama',
      role: 'Corporate Client',
      image: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg',
      content: 'Kami menggunakan jasa MKVI untuk acara corporate event perusahaan. Hasilnya sangat profesional dan tim sangat kooperatif.',
      rating: 5,
      date: '4 bulan lalu'
    }
  ]

  // FAQ data berdasarkan kategori
  const getFAQs = (kategori) => {
    const commonFAQs = [
      {
        question: 'Berapa lama waktu pengerjaan?',
        answer: `Waktu pengerjaan untuk layanan ${layanan?.nama_layanan} adalah ${layanan?.durasi_pengerjaan || '3-5 hari kerja'} setelah sesi pemotretan selesai.`
      },
      {
        question: 'Apakah ada biaya tambahan?',
        answer: 'Harga yang tercantum sudah termasuk semua biaya dasar. Biaya tambahan mungkin berlaku untuk lokasi di luar area, permintaan khusus, atau revisi tambahan.'
      },
      {
        question: 'Bagaimana proses pemesanan?',
        answer: 'Proses pemesanan dimulai dengan mengklik tombol "Pesan Sekarang", mengisi form pemesanan, dan menunggu konfirmasi dari admin.'
      }
    ]
    
    const categoryFAQs = {
      'prewedding': [
        {
          question: 'Apakah termasuk makeup dan wardrobe?',
          answer: 'Tergantung paket yang dipilih. Paket standar tidak termasuk makeup dan wardrobe, tetapi kami memiliki paket premium yang mencakup layanan tersebut.'
        }
      ],
      'product': [
        {
          question: 'Apakah bisa mengambil video dengan product?',
          answer: 'Ya, kami menyediakan layanan pengambilan video dengan product. Hal ini akan disesuaikan dengan kebutuhan dan lokasi.'
        }
      ]
    }
    
    return [...commonFAQs, ...(categoryFAQs[kategori] || [])]
  }

  // Placeholder untuk gambar jika tidak ada media
  const placeholderImages = {
    'prewedding': 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg',
    'product': 'https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg',
    'graduation': 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg',
    'corporate_event': 'https://images.pexels.com/photos/2566581/pexels-photo-2566581.jpeg',
    'event': 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg',
    'default': 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg'
  }

  const getMediaUrl = (mediaItem) => {
    if (!mediaItem || !mediaItem.url_media) return null
    
    const baseUrl = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:5000'
      
    const url = `${baseUrl}/uploads/${mediaItem.tipe === 'gambar' ? 'images' : 'videos'}/${mediaItem.url_media}`
    return url
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-blue-400/20 rounded-full"
            animate={{
              y: [0, -100, 0],
              x: [0, Math.random() * 50 - 25, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: Math.random() * 8 + 6,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "easeInOut"
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      {/* Back button */}
      <div className="container mx-auto px-4 pt-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link 
            to="/pengguna/layanan" 
            className="inline-flex items-center text-gray-600 hover:text-blue-600 transition-all duration-300 group"
          >
            <motion.div
              whileHover={{ x: -5 }}
              className="flex items-center bg-white/70 backdrop-blur-lg px-4 py-2 rounded-full shadow-lg border border-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:text-blue-600 transition-colors" />
              <span className="font-medium">Kembali ke Layanan</span>
            </motion.div>
          </Link>
        </motion.div>
      </div>
      
      {loadingLayanan ? (
        <div className="container mx-auto px-4 space-y-8 pt-16">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
          
          <div className="h-96 bg-gray-200 rounded-3xl animate-pulse"></div>
          
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      ) : !layanan ? (
        <div className="container mx-auto px-4 text-center py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/70 backdrop-blur-lg rounded-3xl p-12 shadow-xl border border-white/20"
          >
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              Layanan tidak ditemukan
            </h3>
            <p className="text-gray-600 mb-6">
              Layanan yang Anda cari tidak tersedia atau telah dihapus
            </p>
            <Link to="/pengguna/layanan">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Lihat Semua Layanan
              </Button>
            </Link>
          </motion.div>
        </div>
      ) : (
        <>
          {/* Hero Section dengan Parallax */}
          <section ref={headerRef} className="relative py-24 overflow-hidden">
            <motion.div 
              className="absolute inset-0 z-0"
              style={{ y }}
            >
              <img 
                src={placeholderImages[layanan.kategori] || placeholderImages.default}
                alt={layanan.nama_layanan}
                className="w-full h-full object-cover scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-900/70 to-purple-900/80" />
            </motion.div>

            <div className="container mx-auto px-4 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8 }}
                className="text-center text-white max-w-4xl mx-auto"
              >
                {/* Premium Badge */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={isHeaderInView ? { scale: 1 } : {}}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="inline-flex items-center px-6 py-3 rounded-full bg-white/20 backdrop-blur-lg border border-white/30 mb-8 shadow-lg"
                >
                  <Sparkles className="w-5 h-5 mr-2 text-yellow-400" />
                  <span className="font-semibold">Layanan Premium</span>
                </motion.div>

                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  <motion.span
                    initial={{ opacity: 0, y: 30 }}
                    animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="block bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
                  >
                    {layanan.nama_layanan}
                  </motion.span>
                </h1>
                
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="flex flex-wrap justify-center items-center gap-4 mb-8"
                >
                  <Badge className="bg-blue-500/20 text-blue-100 border-blue-300/30 px-4 py-2 text-lg">
                    <Tag className="w-4 h-4 mr-2" />
                    {getCategoryLabel(layanan.kategori)}
                  </Badge>
                  
                  <Badge className="bg-green-500/20 text-green-100 border-green-300/30 px-4 py-2 text-lg">
                    <CreditCard className="w-4 h-4 mr-2" />
                    {formatCurrency(layanan.harga_minimal)}
                  </Badge>
                  
                  <Badge className="bg-purple-500/20 text-purple-100 border-purple-300/30 px-4 py-2 text-lg">
                    <Clock className="w-4 h-4 mr-2" />
                    {layanan.durasi_pengerjaan}
                  </Badge>
                  
                  {layanan.unggulan && (
                    <Badge className="bg-yellow-500/20 text-yellow-100 border-yellow-300/30 px-4 py-2 text-lg">
                      <Star className="w-4 h-4 mr-2 fill-current" />
                      Unggulan
                    </Badge>
                  )}
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 30 }}
                  animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="text-xl md:text-2xl text-blue-100 mb-12 leading-relaxed max-w-3xl mx-auto"
                >
                  {layanan.deskripsi || 'Layanan fotografi profesional dengan kualitas terbaik untuk mengabadikan momen berharga Anda dengan sempurna.'}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  className="flex flex-col sm:flex-row gap-6 justify-center"
                >
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(255, 255, 255, 0.3)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleOrder}
                    className="group px-8 py-4 bg-white text-blue-600 font-bold text-lg rounded-full shadow-2xl hover:shadow-white/30 transition-all duration-300"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2 inline group-hover:text-green-500 transition-colors" />
                    Pesan Sekarang
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowVideo(true)}
                    className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold text-lg rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-300 flex items-center justify-center"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Lihat Demo
                  </motion.button>
                </motion.div>
              </motion.div>
            </div>
          </section>
          
          {/* Media Gallery dengan Glassmorphism */}
          <section ref={galleryRef} className="py-24 relative">
            <div className="container mx-auto px-4">
              <UserScrollReveal>
                <div className="text-center mb-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-6 shadow-lg"
                  >
                    <ImageIcon className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Galeri Karya</span>
                  </motion.div>
                  
                  <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-900 bg-clip-text text-transparent mb-4">
                    Hasil Karya Terbaik
                  </h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Lihat koleksi hasil karya kami yang menunjukkan kualitas dan dedikasi dalam setiap proyek
                  </p>
                </div>
              </UserScrollReveal>

              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isGalleryInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                {loadingMedia ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-3xl"></div>
                    ))}
                  </div>
                ) : media && media.length > 0 ? (
                  <div className="space-y-8">
                    {/* Main image/video */}
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[500px] bg-white/70 backdrop-blur-lg border border-white/20">
                      <div className="w-full h-full flex items-center justify-center">
                        <AnimatePresence mode="wait">
                          {media[currentSlide].tipe === 'gambar' ? (
                            <motion.img 
                              key={`img-${currentSlide}`}
                              initial={{ opacity: 0, scale: 1.1 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{ duration: 0.6 }}
                              src={getMediaUrl(media[currentSlide])}
                              alt={media[currentSlide].keterangan || layanan.nama_layanan}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = placeholderImages[layanan.kategori] || placeholderImages.default;
                              }}
                            />
                          ) : (
                            <motion.video 
                              key={`video-${currentSlide}`}
                              initial={{ opacity: 0, scale: 1.1 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{ duration: 0.6 }}
                              src={getMediaUrl(media[currentSlide])}
                              controls
                              className="w-full h-full object-contain"
                            />
                          )}
                        </AnimatePresence>
                      </div>
                      
                      {/* Navigation arrows */}
                      {media.length > 1 && (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.1, x: -5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={prevSlide}
                            className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-lg text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300 border border-white/30"
                          >
                            <ChevronLeft className="w-6 h-6" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1, x: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={nextSlide}
                            className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-lg text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300 border border-white/30"
                          >
                            <ChevronRight className="w-6 h-6" />
                          </motion.button>
                        </>
                      )}
                      
                      {/* Media type indicator */}
                      <div className="absolute top-6 left-6 bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium border border-white/20">
                        {media[currentSlide].tipe === 'gambar' ? (
                          <>
                            <ImageIcon className="w-4 h-4 mr-2 inline" />
                            Foto
                          </>
                        ) : (
                          <>
                            <Video className="w-4 h-4 mr-2 inline" />
                            Video
                          </>
                        )}
                      </div>

                      {/* Share button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute top-6 right-6 bg-white/20 backdrop-blur-lg text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300 border border-white/30"
                      >
                        <Share className="w-5 h-5" />
                      </motion.button>
                    </div>
                    
                    {/* Thumbnails */}
                    {media.length > 1 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                        {media.map((item, index) => (
                          <motion.div
                            key={index}
                            whileHover={{ scale: 1.05, y: -5 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setCurrentSlide(index)}
                            className={`relative rounded-xl overflow-hidden shadow-lg cursor-pointer border-3 transition-all duration-300 ${
                              currentSlide === index 
                                ? 'border-blue-500 shadow-blue-500/50' 
                                : 'border-white/30 hover:border-blue-300'
                            }`}
                          >
                            <div className="aspect-square bg-white/70 backdrop-blur-lg">
                              {item.tipe === 'gambar' ? (
                                <img 
                                  src={getMediaUrl(item)}
                                  alt={item.keterangan || `Thumbnail ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                  <Play className="w-6 h-6 text-gray-600" />
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-3xl overflow-hidden shadow-2xl bg-white/70 backdrop-blur-lg border border-white/20">
                    <div className="h-[500px] bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center relative overflow-hidden">
                      <img 
                        src={placeholderImages[layanan.kategori] || placeholderImages.default}
                        alt={layanan.nama_layanan}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-center justify-center">
                        <div className="text-center text-white p-8 bg-black/20 backdrop-blur-lg rounded-2xl border border-white/20">
                          <Camera className="w-16 h-16 mx-auto mb-4" />
                          <h3 className="text-2xl font-bold mb-2">{layanan.nama_layanan}</h3>
                          <p className="text-lg">
                            {getCategoryLabel(layanan.kategori)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </section>
          
          {/* Content Tabs dengan Modern Design */}
          <section ref={contentRef} className="py-24 relative">
            <div className="container mx-auto px-4">
              <div className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                <div className="border-b border-gray-200/50">
                  <div className="flex overflow-x-auto">
                    {['deskripsi', 'detail', 'ulasan', 'faq'].map((tab) => (
                      <motion.button
                        key={tab}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveTab(tab)}
                        className={`relative py-6 px-8 capitalize font-semibold transition-all duration-300 whitespace-nowrap ${
                          activeTab === tab
                            ? 'text-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab}
                        {activeTab === tab && (
                          <motion.div
                            layoutId="activeTab"
                            className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
                
                <div className="p-8 md:p-12">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                    >
                      {activeTab === 'deskripsi' && (
                        <div className="prose prose-lg max-w-none">
                          {layanan.deskripsi ? (
                            <p className="text-gray-600 leading-relaxed text-lg">
                              {layanan.deskripsi}
                            </p>
                          ) : (
                            <div className="space-y-6 text-gray-600">
                              <p className="text-lg leading-relaxed">
                                Layanan {layanan.nama_layanan} kami menawarkan pengalaman fotografi profesional dengan kualitas terbaik. Tim fotografer berpengalaman kami akan memastikan setiap momen berharga Anda terabadikan dengan sempurna.
                              </p>
                              <p className="text-lg leading-relaxed">
                                Kami menggunakan peralatan fotografi terkini dan teknik editing profesional untuk menghasilkan foto-foto yang memukau. Setiap proyek dikerjakan dengan dedikasi tinggi untuk memenuhi ekspektasi klien.
                              </p>
                              <p className="text-lg leading-relaxed">
                                Dengan harga mulai dari {formatCurrency(layanan.harga_minimal)}, Anda akan mendapatkan layanan fotografi berkualitas tinggi dengan hasil yang memuaskan.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {activeTab === 'detail' && (
                        <div className="space-y-12">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                              <Info className="w-6 h-6 mr-3 text-blue-500" />
                              Spesifikasi Layanan
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {[
                                { icon: Clock, label: 'Durasi Pengerjaan', value: layanan.durasi_pengerjaan, color: 'from-blue-500 to-cyan-500' },
                                { icon: CreditCard, label: 'Harga', value: `Mulai dari ${formatCurrency(layanan.harga_minimal)}`, color: 'from-green-500 to-emerald-500' },
                                { icon: Tag, label: 'Kategori', value: getCategoryLabel(layanan.kategori), color: 'from-purple-500 to-pink-500' },
                                { icon: CheckCircle, label: 'Revisi', value: 'Maksimal 2 kali revisi', color: 'from-orange-500 to-red-500' }
                              ].map((item, index) => (
                                <motion.div
                                  key={index}
                                  whileHover={{ scale: 1.02, y: -5 }}
                                  className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/30"
                                >
                                  <div className="flex items-center mb-4">
                                    <div className={`p-3 rounded-xl bg-gradient-to-r ${item.color} shadow-lg`}>
                                      <item.icon className="w-6 h-6 text-white" />
                                    </div>
                                    <h4 className="font-semibold text-gray-900 ml-4 text-lg">{item.label}</h4>
                                  </div>
                                  <p className="text-gray-600 ml-16 text-lg">
                                    {item.value}
                                  </p>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                              <CheckCircle className="w-6 h-6 mr-3 text-green-500" />
                              Yang Anda Dapatkan
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {[
                                'File digital beresolusi tinggi',
                                'Editing profesional dengan standar industri',
                                'Konsultasi pra-produksi gratis',
                                'Akses ke galeri online pribadi',
                                'Cetak foto premium (ukuran tergantung paket)',
                                'Garansi kepuasan 100%',
                                'Support teknis 24/7',
                                'Backup file aman selama 2 tahun'
                              ].map((item, index) => (
                                <motion.div
                                  key={index}
                                  initial={{ opacity: 0, x: -20 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  viewport={{ once: true }}
                                  className="flex items-start"
                                >
                                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                                  <span className="text-gray-700 text-lg">{item}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {activeTab === 'ulasan' && (
                        <div className="space-y-8">
                          <div className="flex items-center justify-center mb-12">
                            <div className="text-center">
                              <div className="flex justify-center mb-4">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star 
                                    key={star} 
                                    className="w-8 h-8 text-yellow-400 fill-current" 
                                  />
                                ))}
                              </div>
                              <p className="text-2xl font-bold text-gray-900">5.0 dari 5</p>
                              <p className="text-gray-600">(24 ulasan)</p>
                            </div>
                          </div>
                          
                          <div className="space-y-8">
                            {testimonials.map((review, index) => (
                              <motion.div
                                key={review.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.2 }}
                                viewport={{ once: true }}
                                whileHover={{ y: -5 }}
                                className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-lg p-8 rounded-2xl shadow-lg border border-white/30"
                              >
                                <div className="flex justify-between items-start mb-6">
                                  <div className="flex items-center">
                                    <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border-4 border-white shadow-lg">
                                      <img 
                                        src={review.image} 
                                        alt={review.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div>
                                      <h4 className="text-xl font-bold text-gray-900">
                                        {review.name}
                                      </h4>
                                      <p className="text-gray-600 font-medium">
                                        {review.role}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-gray-500 text-sm">
                                    {review.date}
                                  </div>
                                </div>
                                
                                <div className="flex mb-4">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star 
                                      key={star} 
                                      className={`w-5 h-5 ${
                                        star <= review.rating 
                                          ? 'text-yellow-400 fill-current' 
                                          : 'text-gray-300'
                                      }`} 
                                    />
                                  ))}
                                </div>
                                
                                <p className="text-gray-700 text-lg leading-relaxed italic">
                                  "{review.content}"
                                </p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {activeTab === 'faq' && (
                        <div className="space-y-8">
                          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                            Pertanyaan yang Sering Diajukan
                          </h3>
                          
                          <div className="space-y-6">
                            {getFAQs(layanan.kategori).map((faq, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                viewport={{ once: true }}
                                whileHover={{ scale: 1.01 }}
                                className="bg-gradient-to-br from-white/80 to-gray-50/80 backdrop-blur-lg rounded-2xl overflow-hidden shadow-lg border border-white/30"
                              >
                                <div className="p-6 bg-gradient-to-r from-blue-50/50 to-purple-50/50">
                                  <h4 className="font-semibold text-gray-900 flex items-center text-lg">
                                    <span className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center mr-4 text-sm font-bold">
                                      T
                                    </span>
                                    {faq.question}
                                  </h4>
                                </div>
                                <div className="p-6">
                                  <p className="text-gray-700 flex items-start text-lg leading-relaxed">
                                    <span className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center mr-4 text-sm font-bold flex-shrink-0">
                                      J
                                    </span>
                                    <span>{faq.answer}</span>
                                  </p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                          
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-2xl border border-blue-200 mt-12">
                            <div className="flex items-start">
                              <Info className="w-6 h-6 text-blue-600 mt-1 mr-4 flex-shrink-0" />
                              <p className="text-blue-800 leading-relaxed">
                                Punya pertanyaan lain? Jangan ragu untuk menghubungi kami melalui halaman <Link to="/pengguna/bantuan" className="text-blue-600 underline font-semibold">Bantuan</Link> atau WhatsApp di +62 852-8312-5585.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
          
          {/* Features Section dengan Grid Modern */}
          <section ref={featuresRef} className="py-24 relative">
            <div className="container mx-auto px-4">
              <UserScrollReveal>
                <div className="text-center mb-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white mb-6 shadow-lg"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Fitur Unggulan</span>
                  </motion.div>
                  
                  <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-900 bg-clip-text text-transparent mb-4">
                    Mengapa Memilih Kami?
                  </h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Keunggulan dan fitur premium yang membuat layanan kami berbeda dari yang lain
                  </p>
                </div>
              </UserScrollReveal>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {getLayananFeatures(layanan.kategori).map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.6 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -10, scale: 1.02 }}
                    className="group bg-white/70 backdrop-blur-lg p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20"
                  >
                    <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
          
          {/* CTA Section dengan Video Background */}
          <section className="py-24 relative overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
                alt="CTA Background"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-indigo-900/90 to-purple-900/90"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-center text-white max-w-4xl mx-auto"
              >
                <h2 className="text-4xl md:text-6xl font-bold mb-6">
                  Siap Mewujudkan
                  <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                    Visi Kreatif Anda?
                  </span>
                </h2>
                
                <p className="text-xl md:text-2xl text-blue-100 mb-12 leading-relaxed">
                  Bergabunglah dengan ratusan klien yang telah merasakan pengalaman luar biasa bersama MKVI
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(255, 255, 255, 0.3)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleOrder}
                    className="group px-10 py-4 bg-white text-blue-600 font-bold text-xl rounded-full shadow-2xl hover:shadow-white/30 transition-all duration-300"
                  >
                    <Zap className="w-6 h-6 mr-2 inline group-hover:text-yellow-500 transition-colors" />
                    Pesan Sekarang
                  </motion.button>
                  
                  <Link to="/pengguna/bantuan">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-10 py-4 bg-transparent border-2 border-white text-white font-semibold text-xl rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                    >
                      Konsultasi Gratis
                    </motion.button>
                  </Link>
                </div>

                {/* Trust indicators */}
                <div className="flex flex-wrap justify-center items-center gap-8 mt-16 text-blue-200">
                  {[
                    { icon: CheckCircle, text: 'Konsultasi Gratis' },
                    { icon: Shield, text: 'Garansi Kepuasan' },
                    { icon: Award, text: 'Tim Profesional' },
                    { icon: Headphones, text: 'Support 24/7' }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="flex items-center"
                    >
                      <item.icon className="w-5 h-5 mr-2 text-green-400" />
                      <span className="font-medium">{item.text}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>
          
          {/* Related Services */}
          {!loadingRelated && relatedLayanan && relatedLayanan.length > 0 && (
            <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30">
              <div className="container mx-auto px-4">
                <UserScrollReveal>
                  <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                      Layanan Terkait
                    </h2>
                    <p className="text-xl text-gray-600">
                      Eksplorasi layanan lain yang mungkin Anda butuhkan
                    </p>
                  </div>
                </UserScrollReveal>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                  {relatedLayanan.map((related, index) => (
                    <motion.div
                      key={related.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index, duration: 0.6 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -10, scale: 1.02 }}
                    >
                      <Link to={`/pengguna/layanan/${related.slug}`}>
                        <Card className="h-full overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white/70 backdrop-blur-lg border border-white/20">
                          <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 relative overflow-hidden">
                            {related.media_url ? (
                              <img 
                                src={related.media_url}
                                alt={related.nama_layanan}
                                className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Camera className="w-12 h-12 text-gray-400" />
                              </div>
                            )}
                            
                            {/* Category badge */}
                            <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
                              <Tag className="w-3 h-3 mr-1 inline" />
                              {getCategoryLabel(related.kategori)}
                            </div>
                            
                            {related.unggulan && (
                              <div className="absolute top-3 right-3 bg-yellow-500 text-white text-xs px-3 py-1.5 rounded-full flex items-center">
                                <Star className="w-3 h-3 mr-1 fill-current" />
                                Unggulan
                              </div>
                            )}
                          </div>
                          
                          <CardContent className="p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-1">
                              {related.nama_layanan}
                            </h3>
                            
                            <div className="flex items-center text-blue-600 font-semibold">
                              <CreditCard className="w-4 h-4 mr-2" />
                              <span>Mulai dari {formatCurrency(related.harga_minimal)}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Video Modal */}
      <AnimatePresence>
        {showVideo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setShowVideo(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative w-full max-w-6xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <video 
                className="w-full h-full"
                controls
                autoPlay
                poster="https://images.pexels.com/photos/3062541/pexels-photo-3062541.jpeg"
              >
                <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowVideo(false)}
                className="absolute top-6 right-6 bg-black/50 backdrop-blur-sm text-white p-3 rounded-full hover:bg-black/70 transition-all border border-white/20"
              >
                <X className="w-6 h-6" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default UserLayananDetailPage