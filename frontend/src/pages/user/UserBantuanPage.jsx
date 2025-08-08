import React, { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Mail, 
  Phone, 
  MessageSquare,
  Send,
  Clock,
  CreditCard,
  FileText,
  Camera,
  Calendar,
  ShoppingCart,
  User,
  Zap,
  Sparkles,
  Lightbulb,
  CheckCircle,
  Search,
  Star,
  Award,
  Shield,
  Headphones,
  Globe,
  BookOpen,
  MessageCircle,
  Video,
  Download
} from 'lucide-react'
import { contactService } from '../../services/api'
import toast from 'react-hot-toast'
import UserScrollReveal from '../../components/user/UserScrollReveal'
import UserBlurText from '../../components/user/UserBlurText'
import UserAnimatedFAQ from '../../components/user/UserAnimatedFAQ'
import UserTextTrail from '../../components/user/UserTextTrail'

const UserBantuanPage = () => {
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%'])
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const faqRef = useRef(null)
  const isFaqInView = useInView(faqRef, { once: true })
  
  const contactRef = useRef(null)
  const isContactInView = useInView(contactRef, { once: true })
  
  const guideRef = useRef(null)
  const isGuideInView = useInView(guideRef, { once: true })
  
  const [activeCategory, setActiveCategory] = useState('umum')
  const [expandedFaq, setExpandedFaq] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Form state
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    subjek: '',
    pesan: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  
  const validateField = (name, value) => {
    const errors = { ...formErrors }
    
    switch (name) {
      case 'nama':
        if (!value || value.trim().length < 2) {
          errors.nama = 'Nama minimal 2 karakter'
        } else {
          delete errors.nama
        }
        break
      case 'email':
        if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.email = 'Email tidak valid'
        } else {
          delete errors.email
        }
        break
      case 'subjek':
        if (!value || value.trim().length < 3) {
          errors.subjek = 'Subjek minimal 3 karakter'
        } else {
          delete errors.subjek
        }
        break
      case 'pesan':
        if (!value || value.trim().length < 10) {
          errors.pesan = 'Pesan minimal 10 karakter'
        } else {
          delete errors.pesan
        }
        break
    }
    
    setFormErrors(errors)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Validasi real-time
    validateField(name, value)
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Validasi frontend sebelum mengirim ke backend
    const errors = []
    
    if (!formData.nama || formData.nama.trim().length < 2) {
      errors.push('Nama minimal 2 karakter')
    }
    
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.push('Email tidak valid')
    }
    
    if (!formData.subjek || formData.subjek.trim().length < 3) {
      errors.push('Subjek minimal 3 karakter')
    }
    
    if (!formData.pesan || formData.pesan.trim().length < 10) {
      errors.push('Pesan minimal 10 karakter')
    }
    
    if (errors.length > 0) {
      toast.error(errors.join('\n'))
      setIsSubmitting(false)
      return
    }
    
    try {
      // Trim semua data sebelum dikirim
      const cleanedData = {
        nama: formData.nama.trim(),
        email: formData.email.trim(),
        subjek: formData.subjek.trim(),
        pesan: formData.pesan.trim()
      }
      
      console.log('Data yang dikirim:', cleanedData) // Debug log
      
      const response = await contactService.sendWhatsApp(cleanedData)
      
      if (response.data.success) {
        toast.success('Pesan berhasil dikirim')
        window.open(response.data.whatsappUrl, '_blank')
        
        setFormData({
          nama: '',
          email: '',
          subjek: '',
          pesan: ''
        })
      }
    } catch (error) {
      console.error('Error sending message:', error)
      
      // Tampilkan error yang lebih spesifik
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join('\n')
        toast.error(`Validasi gagal:\n${errorMessages}`)
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error('Gagal mengirim pesan. Silakan coba lagi.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }
  
  // FAQ categories dengan design modern
  const faqCategories = [
    { id: 'umum', name: 'Umum', icon: HelpCircle, count: 8 },
    { id: 'layanan', name: 'Layanan', icon: Camera, count: 12 },
    { id: 'pemesanan', name: 'Pemesanan', icon: ShoppingCart, count: 10 },
    { id: 'pembayaran', name: 'Pembayaran', icon: CreditCard, count: 8 },
    { id: 'meeting', name: 'Meeting', icon: Video, count: 6 },
    { id: 'dokumen', name: 'Dokumen', icon: FileText, count: 5 }
  ]
  
  // FAQ items dengan konten yang lebih lengkap
  const faqItems = {
    umum: [
      {
        id: 'umum-1',
        question: 'Apa itu MKVI dan layanan apa yang ditawarkan?',
        answer: 'MKVI (Myer Kreatif Vision Vibe) adalah penyedia jasa fotografi profesional dan pembuatan website terpercaya. Kami menawarkan berbagai layanan fotografi untuk acara pernikahan, wisuda, acara korporat, product photography, serta jasa pembuatan website modern yang responsif dan SEO-friendly dengan teknologi terkini.'
      },
      {
        id: 'umum-2',
        question: 'Di mana lokasi studio dan kantor MKVI?',
        answer: 'Studio dan kantor kami berlokasi strategis di Perum Telaga Murni Blok E23 No. 25, RT 02 RW 08 Kelurahan Telaga Murni, Kec. Cikarang Barat, Kab. Bekasi, Jawa Barat 17530. Kami memiliki fasilitas lengkap dengan peralatan profesional dan ruang meeting yang nyaman.'
      },
      {
        id: 'umum-3',
        question: 'Bagaimana cara menghubungi tim MKVI?',
        answer: 'Anda dapat menghubungi kami melalui berbagai channel: telepon di +62 852-8312-5585, email ke myerkvi@gmail.com, WhatsApp untuk konsultasi cepat, atau mengisi form kontak di website kami. Tim customer service kami siap membantu Anda 24/7.'
      },
      {
        id: 'umum-4',
        question: 'Apakah MKVI melayani area di luar Bekasi?',
        answer: 'Ya, kami melayani seluruh area Jabodetabek dan sekitarnya. Untuk lokasi di luar area tersebut, kami juga dapat melayani dengan biaya transportasi tambahan yang akan dikomunikasikan terlebih dahulu. Kami telah menangani proyek hingga ke Bandung, Yogyakarta, dan Bali.'
      },
      {
        id: 'umum-5',
        question: 'Berapa lama pengalaman MKVI di industri kreatif?',
        answer: 'MKVI telah berpengalaman lebih dari 8 tahun di industri kreatif dengan tim yang terdiri dari fotografer dan developer berpengalaman. Kami telah menangani lebih dari 500 proyek dengan tingkat kepuasan klien 98%.'
      }
    ],
    layanan: [
      {
        id: 'layanan-1',
        question: 'Apa saja paket fotografi yang tersedia di MKVI?',
        answer: 'Kami menawarkan berbagai paket fotografi: Prewedding Photography (indoor/outdoor), Wedding Photography (full day coverage), Graduation Photography (individual/group), Corporate Event Documentation, Product Photography untuk aerial shots, dan Event Photography. Setiap paket dapat dikustomisasi sesuai kebutuhan Anda.'
      },
      {
        id: 'layanan-2',
        question: 'Apakah MKVI juga menyediakan jasa videografi?',
        answer: 'Ya, kami menyediakan layanan videografi profesional untuk berbagai kebutuhan: video dokumentasi acara, video prewedding cinematic, video corporate profile, video promosi produk, dan video dokumenter. Kami menggunakan peralatan 4K dan teknik editing terkini untuk hasil yang memukau.'
      },
      {
        id: 'layanan-3',
        question: 'Berapa lama waktu pengerjaan untuk setiap layanan?',
        answer: 'Waktu pengerjaan bervariasi: Fotografi acara (3-7 hari kerja), Prewedding photography (1-2 minggu), Website development (2-4 minggu), Video editing (1-3 minggu). Untuk proyek urgent, kami menyediakan layanan express dengan biaya tambahan.'
      },
      {
        id: 'layanan-4',
        question: 'Jenis website apa saja yang bisa dibuat MKVI?',
        answer: 'Kami dapat membuat berbagai jenis website: Company Profile, Portfolio Website, E-commerce Platform, Blog/News Website, Landing Page, Wedding Website, dan Custom Web Application. Semua website yang kami buat responsif, SEO-optimized, dan menggunakan teknologi terkini.'
      }
    ],
    pemesanan: [
      {
        id: 'pemesanan-1',
        question: 'Bagaimana cara memesan layanan MKVI?',
        answer: 'Proses pemesanan sangat mudah: 1) Daftar/login di website kami, 2) Pilih layanan yang diinginkan, 3) Isi form pemesanan dengan detail lengkap, 4) Submit pemesanan, 5) Tunggu konfirmasi dari admin dalam 1x24 jam, 6) Lakukan pembayaran DP setelah dikonfirmasi.'
      },
      {
        id: 'pemesanan-2',
        question: 'Berapa lama waktu konfirmasi setelah pemesanan?',
        answer: 'Tim kami akan mengonfirmasi pemesanan Anda maksimal dalam 1x24 jam pada hari kerja. Setelah dikonfirmasi, Anda akan menerima invoice untuk pembayaran DP dan jadwal konsultasi/meeting untuk membahas detail proyek.'
      },
      {
        id: 'pemesanan-3',
        question: 'Apakah bisa membatalkan atau mengubah pemesanan?',
        answer: 'Pembatalan pemesanan dapat dilakukan sebelum pembayaran DP tanpa biaya. Setelah DP dibayarkan, pembatalan akan dikenakan biaya administrasi 50% dari DP. Perubahan detail pemesanan dapat dilakukan hingga H-7 sebelum pelaksanaan.'
      },
      {
        id: 'pemesanan-4',
        question: 'Bagaimana cara melacak status pemesanan?',
        answer: 'Anda dapat melacak status pemesanan melalui dashboard akun di website kami. Kami juga akan mengirimkan update status via email dan WhatsApp pada setiap tahap: konfirmasi, pembayaran DP, meeting, pelaksanaan, hingga pengiriman hasil akhir.'
      }
    ],
    pembayaran: [
      {
        id: 'pembayaran-1',
        question: 'Metode pembayaran apa saja yang diterima?',
        answer: 'Saat ini kami menerima pembayaran melalui transfer bank (BCA, Mandiri, BNI, BRI), e-wallet (GoPay, OVO, DANA), dan QRIS. Untuk proyek besar, kami juga menerima pembayaran dengan kartu kredit. Semua transaksi aman dan terenkripsi.'
      },
      {
        id: 'pembayaran-2',
        question: 'Berapa besaran DP yang harus dibayarkan?',
        answer: 'DP yang harus dibayarkan adalah 25-50% dari total biaya layanan, tergantung jenis dan kompleksitas proyek. Untuk fotografi acara: 50%, Website development: 50%, Paket lengkap: 30%. Pelunasan dilakukan sebelum pengiriman hasil akhir.'
      },

      
      {
        id: 'pembayaran-3',
        question: 'Kapan waktu pelunasan pembayaran?',
        answer: 'Pelunasan pembayaran dilakukan setelah proyek selesai dan sebelum hasil akhir dikirimkan. Untuk fotografi: setelah editing selesai, untuk website: setelah testing dan approval. Kami memberikan preview hasil sebelum pelunasan.'
      },
      {
        id: 'pembayaran-4',
        question: 'Apakah ada biaya tersembunyi atau tambahan?',
        answer: 'Tidak ada biaya tersembunyi. Semua biaya sudah transparan di awal. Biaya tambahan hanya berlaku untuk: lokasi di luar area Jabodetabek, permintaan revisi berlebihan (>3x), perubahan konsep mendadak, atau permintaan rush/express delivery.'
      }
    ],
    meeting: [
      {
        id: 'meeting-1',
        question: 'Bagaimana proses meeting dengan tim MKVI?',
        answer: 'Setelah pemesanan dikonfirmasi dan DP dibayar, kami akan mengirimkan link Calendly untuk memilih jadwal meeting yang sesuai. Meeting dapat dilakukan secara online (Google Meet/Zoom) atau offline di studio kami. Durasi meeting biasanya 30-90 menit.'
      },
      {
        id: 'meeting-2',
        question: 'Apa yang perlu disiapkan untuk meeting?',
        answer: 'Siapkan: brief detail kebutuhan Anda, referensi visual/inspirasi, timeline proyek, budget yang tersedia, dan daftar pertanyaan. Untuk meeting online, pastikan koneksi internet stabil. Kami akan menyediakan agenda meeting sebelumnya.'
      },
      {
        id: 'meeting-3',
        question: 'Berapa lama durasi meeting konsultasi?',
        answer: 'Durasi meeting bervariasi: Konsultasi awal (30-45 menit), Brief detail proyek (45-60 menit), Review progress (30 menit), Final presentation (60-90 menit). Kami fleksibel menyesuaikan kebutuhan dan kompleksitas proyek Anda.'
      },
      {
        id: 'meeting-4',
        question: 'Bisakah reschedule meeting jika berhalangan?',
        answer: 'Ya, Anda dapat reschedule meeting melalui link Calendly yang kami kirimkan, minimal 24 jam sebelum jadwal. Untuk reschedule mendadak (<24 jam), silakan hubungi kami langsung via WhatsApp untuk koordinasi ulang.'
      }
    ],
    dokumen: [
      {
        id: 'dokumen-1',
        question: 'Dokumen apa saja yang akan diterima klien?',
        answer: 'Anda akan menerima: Invoice (tagihan pembayaran), MoU/Kontrak Kerja (perjanjian detail proyek), Kwitansi (bukti pembayaran), Certificate of Completion (sertifikat penyelesaian), dan Portfolio Documentation (dokumentasi hasil karya untuk portofolio).'
      },
      {
        id: 'dokumen-2',
        question: 'Bagaimana cara mengakses dan download dokumen?',
        answer: 'Semua dokumen tersedia di dashboard akun Anda dan dikirim via email. Anda dapat download kapan saja dalam format PDF. Kami juga menyediakan cloud storage untuk backup dokumen selama 2 tahun.'
      },
      {
        id: 'dokumen-3',
        question: 'Apakah dokumen memiliki kekuatan hukum?',
        answer: 'Ya, MoU/Kontrak yang kami buat memiliki kekuatan hukum sebagai perjanjian resmi. Invoice dan Kwitansi juga merupakan dokumen sah untuk keperluan pembukuan dan pajak. Semua dokumen menggunakan template legal yang telah diverifikasi.'
      },
      {
        id: 'dokumen-4',
        question: 'Berapa lama dokumen tersimpan di sistem?',
        answer: 'Dokumen tersimpan di sistem kami selama minimal 3 tahun untuk keperluan administrasi dan support. Kami juga menyediakan backup cloud storage gratis selama 2 tahun. Setelah itu, Anda dapat request perpanjangan dengan biaya minimal.'
      }
    ]
  }
  
  // User guides dengan design yang lebih menarik
  const userGuides = [
    {
      id: 1,
      title: 'Cara Membuat Akun & Login',
      icon: User,
      color: 'from-blue-500 to-cyan-500',
      difficulty: 'Mudah',
      duration: '2 menit',
      steps: [
        'Klik tombol "Daftar" di pojok kanan atas halaman',
        'Isi form pendaftaran dengan data yang valid dan lengkap',
        'Verifikasi email Anda melalui link yang dikirimkan',
        'Login dengan email dan password yang telah dibuat',
        'Lengkapi profil Anda untuk pengalaman yang lebih personal'
      ]
    },
    {
      id: 2,
      title: 'Cara Memesan Layanan',
      icon: ShoppingCart,
      color: 'from-green-500 to-emerald-500',
      difficulty: 'Mudah',
      duration: '5 menit',
      steps: [
        'Login ke akun Anda terlebih dahulu',
        'Browse dan pilih layanan yang sesuai kebutuhan',
        'Isi form pemesanan dengan detail acara yang lengkap',
        'Review dan konfirmasi detail pemesanan Anda',
        'Submit pemesanan dan tunggu konfirmasi admin',
        'Lakukan pembayaran DP setelah dikonfirmasi'
      ]
    },
    {
      id: 3,
      title: 'Cara Menjadwalkan Meeting',
      icon: Calendar,
      color: 'from-purple-500 to-pink-500',
      difficulty: 'Mudah',
      duration: '3 menit',
      steps: [
        'Masuk ke halaman Meeting di dashboard Anda',
        'Klik link Calendly yang dikirimkan via email',
        'Pilih jadwal yang tersedia sesuai preferensi',
        'Isi form dengan informasi yang diperlukan',
        'Konfirmasi jadwal meeting dan platform (online/offline)',
        'Terima konfirmasi dan link meeting via email/WhatsApp'
      ]
    },
    {
      id: 4,
      title: 'Cara Melakukan Pembayaran',
      icon: CreditCard,
      color: 'from-orange-500 to-red-500',
      difficulty: 'Mudah',
      duration: '5 menit',
      steps: [
        'Masuk ke halaman Pembayaran di dashboard',
        'Pilih jenis pembayaran (DP/Pelunasan/Full)',
        'Pilih metode pembayaran yang tersedia',
        'Transfer ke rekening atau scan QRIS yang tertera',
        'Upload bukti pembayaran dengan jelas',
        'Tunggu verifikasi dari admin (maks 1x24 jam)'
      ]
    },
    {
      id: 5,
      title: 'Cara Mengunduh Dokumen',
      icon: FileText,
      color: 'from-indigo-500 to-purple-500',
      difficulty: 'Sangat Mudah',
      duration: '1 menit',
      steps: [
        'Login dan masuk ke halaman Dokumen',
        'Pilih dokumen yang ingin diunduh (Invoice/MoU/Kwitansi)',
        'Klik tombol "Unduh" atau "Download"',
        'Dokumen akan terunduh dalam format PDF',
        'Simpan dokumen di tempat yang aman untuk referensi'
      ]
    },
    {
      id: 6,
      title: 'Cara Melacak Status Pemesanan',
      icon: Clock,
      color: 'from-teal-500 to-cyan-500',
      difficulty: 'Sangat Mudah',
      duration: '1 menit',
      steps: [
        'Login ke akun Anda',
        'Masuk ke halaman Pemesanan di dashboard',
        'Lihat status real-time pemesanan Anda',
        'Gunakan kode tracking untuk detail lebih lengkap',
        'Terima notifikasi update via email/WhatsApp otomatis'
      ]
    }
  ]

  // Filter FAQ berdasarkan search
  const filteredFAQs = faqItems[activeCategory]?.filter(item =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []
  
  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(25)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
            animate={{
              y: [0, -150, 0],
              x: [0, Math.random() * 100 - 50, 0],
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 2, 1],
            }}
            transition={{
              duration: Math.random() * 10 + 8,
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

      {/* Hero Section dengan Parallax */}
      <section ref={headerRef} className="relative min-h-screen overflow-hidden">
        <motion.div 
          className="absolute inset-0 z-0"
          style={{ y }}
        >
          <img 
            src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
            alt="Help Center Hero"
            className="w-full h-full object-cover scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-900/70 to-purple-900/80" />
        </motion.div>

        {/* Floating help icons */}
        <div className="absolute inset-0 overflow-hidden">
          {[HelpCircle, Lightbulb, MessageSquare, BookOpen, Headphones].map((Icon, i) => (
            <motion.div
              key={i}
              className="absolute text-white/20"
              animate={{
                y: [0, -30, 0],
                x: [0, Math.random() * 20 - 10, 0],
                rotate: [0, 360, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: Math.random() * 8 + 6,
                repeat: Infinity,
                delay: Math.random() * 3,
                ease: "easeInOut"
              }}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${Math.random() * 40 + 20}px`
              }}
            >
              <Icon />
            </motion.div>
          ))}
        </div>
        
        <div className="relative z-10 flex items-center min-h-screen">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="text-center text-white max-w-5xl mx-auto"
            >
              {/* Premium badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isHeaderInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/10 backdrop-blur-lg border border-white/20 mb-8 shadow-2xl"
              >
                <Headphones className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="text-lg font-semibold">Pusat Bantuan 24/7</span>
                <div className="ml-4 px-3 py-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full text-black text-sm font-bold">
                  Online
                </div>
              </motion.div>

              <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
                <UserBlurText 
                  text="Bantuan &" 
                  className="bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent block"
                  blurAmount={10} 
                  duration={1.5} 
                />
                <motion.span
                  initial={{ opacity: 0, y: 50 }}
                  animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="block text-5xl md:text-7xl bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent"
                >
                  Dukungan
                </motion.span>
              </h1>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1 }}
                className="text-2xl md:text-3xl text-blue-100 max-w-4xl mx-auto mb-12 leading-relaxed font-light"
              >
                <UserTextTrail 
                  text="Temukan jawaban untuk pertanyaan Anda dan dapatkan bantuan profesional dari tim ahli kami yang siap membantu 24/7"
                  delay={0.02}
                  tag="span"
                />
              </motion.p>

              {/* Search bar dengan design premium */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.2 }}
                className="max-w-2xl mx-auto mb-12"
              >
                <div className="relative">
                  <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                  <input
                    type="text"
                    placeholder="Cari bantuan, FAQ, atau panduan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-6 py-5 pl-16 pr-32 rounded-full border border-white/30 bg-white/10 backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all text-white placeholder-gray-300 text-lg shadow-2xl"
                  />
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg font-semibold"
                  >
                    Cari
                  </motion.button>
                </div>
              </motion.div>

              {/* Quick stats */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.4 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
              >
                {[
                  { icon: MessageCircle, number: '1000+', label: 'Pertanyaan Terjawab' },
                  { icon: Clock, number: '<1h', label: 'Waktu Respons' },
                  { icon: Star, number: '4.9/5', label: 'Rating Bantuan' },
                  { icon: Globe, number: '24/7', label: 'Support Online' }
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg"
                  >
                    <stat.icon className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
                    <div className="text-2xl font-bold text-white mb-1">{stat.number}</div>
                    <div className="text-blue-100 text-sm font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* FAQ Section dengan Design Modern */}
      <section ref={faqRef} className="py-24 relative">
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
                <BookOpen className="w-5 h-5 mr-2" />
                <span className="font-semibold">FAQ Lengkap</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-pink-900 bg-clip-text text-transparent mb-4 relative inline-block">
                Pertanyaan yang Sering Diajukan
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={isFaqInView ? { width: "100%" } : {}}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Temukan jawaban untuk pertanyaan umum tentang layanan, proses, dan kebijakan kami
              </p>
            </div>
          </UserScrollReveal>
          
          {/* FAQ Categories dengan Glassmorphism */}
          <UserScrollReveal delay={0.2}>
            <div className="flex flex-wrap justify-center gap-4 mb-16">
              {faqCategories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category.id)}
                  className={`group relative overflow-hidden px-6 py-4 rounded-2xl font-semibold transition-all duration-300 ${
                    activeCategory === category.id
                      ? 'bg-white text-purple-600 shadow-xl scale-105'
                      : 'bg-white/70 text-gray-700 hover:bg-white/90 border border-white/30 backdrop-blur-lg'
                  }`}
                >
                  <div className="flex items-center">
                    <category.icon className="w-5 h-5 mr-3" />
                    <span>{category.name}</span>
                    <span className="ml-3 px-2 py-1 bg-black/10 rounded-full text-xs font-bold">
                      {category.count}
                    </span>
                  </div>
                  {activeCategory === category.id && (
                    <motion.div
                      layoutId="activeFaqCategory"
                      className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-10 rounded-2xl"
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </UserScrollReveal>
          
          {/* FAQ Items dengan Animation */}
          <UserScrollReveal delay={0.3}>
            <div className="max-w-4xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  {filteredFAQs.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.01 }}
                      className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleFaq(item.id)}
                        className="w-full flex items-center justify-between p-6 text-left focus:outline-none group"
                      >
                        <span className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors pr-4">
                          {item.question}
                        </span>
                        <motion.div
                          animate={{ rotate: expandedFaq === item.id ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex-shrink-0"
                        >
                          <ChevronDown className="w-6 h-6 text-purple-600" />
                        </motion.div>
                      </button>
                      
                      <AnimatePresence>
                        {expandedFaq === item.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6">
                              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100">
                                <p className="text-gray-700 leading-relaxed text-lg">
                                  {item.answer}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* No results message */}
              {searchQuery && filteredFAQs.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Tidak ada hasil ditemukan
                  </h3>
                  <p className="text-gray-600">
                    Coba kata kunci lain atau hubungi kami langsung untuk bantuan
                  </p>
                </motion.div>
              )}
            </div>
          </UserScrollReveal>
        </div>
      </section>
      
      {/* User Guide Section dengan Grid Modern */}
      <section ref={guideRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-blue-50/30"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 text-white mb-6 shadow-lg"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                <span className="font-semibold">Panduan Lengkap</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-green-800 to-emerald-900 bg-clip-text text-transparent mb-4 relative inline-block">
                Panduan Pengguna
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={isGuideInView ? { width: "100%" } : {}}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Langkah-langkah mudah dan detail untuk menggunakan semua fitur layanan kami
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {userGuides.map((guide, index) => (
              <UserScrollReveal
                key={guide.id}
                delay={0.2 + index * 0.1}
              >
                <motion.div
                  whileHover={{ y: -15, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20 h-full group overflow-hidden"
                >
                  {/* Header dengan gradient */}
                  <div className={`bg-gradient-to-r ${guide.color} p-6 relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                    <div className="relative z-10">
                      <motion.div 
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                        className="w-16 h-16 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                      >
                        <guide.icon className="w-8 h-8 text-white" />
                      </motion.div>
                      
                      <h3 className="text-xl font-bold text-white mb-2">
                        {guide.title}
                      </h3>

                      <div className="flex items-center space-x-4 text-white/80 text-sm">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {guide.duration}
                        </div>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 mr-1" />
                          {guide.difficulty}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <ol className="space-y-4">
                      {guide.steps.map((step, stepIndex) => (
                        <motion.li
                          key={stepIndex}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + index * 0.1 + stepIndex * 0.05, duration: 0.5 }}
                          viewport={{ once: true }}
                          className="flex items-start group-hover:translate-x-1 transition-transform duration-300"
                        >
                          <motion.span 
                            whileHover={{ scale: 1.2 }}
                            className={`w-8 h-8 bg-gradient-to-r ${guide.color} text-white rounded-full flex items-center justify-center text-sm font-bold mr-4 shadow-lg flex-shrink-0`}
                          >
                            {stepIndex + 1}
                          </motion.span>
                          <span className="text-gray-700 leading-relaxed">{step}</span>
                        </motion.li>
                      ))}
                    </ol>

                    {/* Action button */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`w-full mt-6 py-3 bg-gradient-to-r ${guide.color} text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300`}
                    >
                      Mulai Sekarang
                    </motion.button>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>
      
      {/* Contact Section dengan Split Layout */}
      <section ref={contactRef} className="py-24 relative">
        <div className="container mx-auto px-4">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white mb-6 shadow-lg"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                <span className="font-semibold">Hubungi Kami</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-900 bg-clip-text text-transparent mb-4 relative inline-block">
                Butuh Bantuan Lebih?
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={isContactInView ? { width: "100%" } : {}}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Tim support profesional kami siap membantu Anda dengan respons cepat dan solusi terbaik
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form dengan Glassmorphism */}
            <UserScrollReveal direction="left" delay={0.2}>
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Send className="w-6 h-6 mr-3 text-blue-600" />
                  Kirim Pesan Langsung
                </h3>
                
                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        name="nama"
                        value={formData.nama}
                        onChange={handleChange}
                        className="w-full px-4 py-4 pl-12 rounded-xl border border-gray-300 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
                        placeholder="Masukkan nama lengkap Anda"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-4 pl-12 rounded-xl border border-gray-300 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
                        placeholder="Masukkan email Anda"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Subjek
                    </label>
                    <div className="relative">
                      <Lightbulb className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        name="subjek"
                        value={formData.subjek}
                        onChange={handleChange}
                        className="w-full px-4 py-4 pl-12 rounded-xl border border-gray-300 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
                        placeholder="Masukkan subjek pesan"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Pesan
                    </label>
                    <textarea
                      rows="6"
                      name="pesan"
                      value={formData.pesan}
                      onChange={handleChange}
                      className="w-full px-4 py-4 rounded-xl border border-gray-300 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm resize-none"
                      placeholder="Jelaskan pertanyaan atau masalah Anda dengan detail..."
                      required
                    ></textarea>
                  </div>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                        Mengirim...
                      </div>
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2 inline" />
                        Kirim Pesan via WhatsApp
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            </UserScrollReveal>
            
            {/* Contact Info dengan Cards */}
            <UserScrollReveal direction="right" delay={0.3}>
              <div className="space-y-8">
                {/* Contact methods */}
                {[
                  {
                    icon: Phone,
                    title: 'Telepon Langsung',
                    content: '+62 852-8312-5585',
                    description: 'Hubungi kami langsung untuk konsultasi cepat',
                    color: 'from-green-500 to-emerald-500',
                    action: 'tel:+6285283125585'
                  },
                  {
                    icon: Mail,
                    title: 'Email Support',
                    content: 'myerkvi@gmail.com',
                    description: 'Kirim email untuk pertanyaan detail',
                    color: 'from-blue-500 to-cyan-500',
                    action: 'mailto:myerkvi@gmail.com'
                  },
                  {
                    icon: MessageSquare,
                    title: 'WhatsApp Chat',
                    content: '+62 852-8312-5585',
                    description: 'Chat langsung untuk respons instan',
                    color: 'from-green-600 to-green-500',
                    action: 'https://wa.me/6285283125585'
                  }
                ].map((contact, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ y: -5, scale: 1.02 }}
                    className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/20 group cursor-pointer"
                    onClick={() => window.open(contact.action, '_blank')}
                  >
                    <div className="flex items-start">
                      <div className={`w-16 h-16 bg-gradient-to-r ${contact.color} rounded-2xl flex items-center justify-center mr-4 shadow-lg group-hover:scale-110 transition-transform`}>
                        <contact.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-xl mb-1 group-hover:text-blue-600 transition-colors">
                          {contact.title}
                        </h4>
                        <p className="text-gray-600 mb-2 text-lg font-semibold">
                          {contact.content}
                        </p>
                        <p className="text-gray-500 text-sm">
                          {contact.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Operating hours */}
                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/20"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <Clock className="w-6 h-6 mr-3 text-purple-600" />
                    Jam Operasional
                  </h3>
                  
                  <div className="space-y-4">
                    {[
                      { day: 'Senin - Jumat', time: '09:00 - 18:00', status: 'active' },
                      { day: 'Sabtu', time: '09:00 - 15:00', status: 'active' },
                      { day: 'Minggu', time: 'Tutup', status: 'closed' },
                      { day: 'WhatsApp Support', time: '24/7 Online', status: 'online' }
                    ].map((schedule, index) => (
                      <div key={index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                        <span className="text-gray-700 font-medium">{schedule.day}</span>
                        <span className={`font-bold px-3 py-1 rounded-full text-sm ${
                          schedule.status === 'active' ? 'bg-green-100 text-green-800' :
                          schedule.status === 'online' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {schedule.time}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                    <div className="flex items-center text-blue-800">
                      <Shield className="w-5 h-5 mr-2" />
                      <span className="text-sm font-medium">
                        Respons email dan WhatsApp dalam 1 jam pada jam kerja, maksimal 24 jam di luar jam kerja.
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </UserScrollReveal>
          </div>
        </div>
      </section>
      
      {/* Success Stories Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30 relative">
        <div className="container mx-auto px-4">
          <UserScrollReveal>
            <div className="text-center mb-16">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white mb-6 shadow-lg"
              >
                <Award className="w-5 h-5 mr-2" />
                <span className="font-semibold">Testimoni Bantuan</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-yellow-800 to-orange-900 bg-clip-text text-transparent mb-4 relative inline-block">
                Pengalaman Klien Kami
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Bagaimana tim support kami membantu klien mencapai tujuan mereka
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "PT Maju Bersama",
                role: "Corporate Client",
                content: "Tim support MKVI sangat responsif dan membantu kami memahami setiap detail proses pembuatan website company profile. Hasilnya melebihi ekspektasi!",
                image: "https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg",
                rating: 5,
                category: "Website Development"
              },
              {
                name: "Keluarga Budi & Rina",
                role: "Wedding Client",
                content: "Dari konsultasi awal hingga hasil akhir, tim MKVI selalu siap membantu dan menjawab semua pertanyaan kami dengan sabar dan profesional.",
                image: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg",
                rating: 5,
                category: "Wedding Photography"
              },
              {
                name: "Sarah Wijaya",
                role: "Individual Client",
                content: "Proses pemesanan sangat mudah berkat panduan yang jelas dan tim support yang selalu siap membantu via WhatsApp 24/7.",
                image: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg",
                rating: 5,
                category: "Graduation Photography"
              }
            ].map((story, index) => (
              <UserScrollReveal key={index} delay={0.2 + index * 0.1}>
                <motion.div 
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl overflow-hidden h-full border border-white/20 group"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={story.image} 
                      alt={story.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-800">
                        <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                        {story.category}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-5 h-5 ${
                            star <= story.rating 
                              ? 'text-yellow-400 fill-current' 
                              : 'text-gray-300'
                          }`} 
                        />
                      ))}
                    </div>
                    
                    <p className="text-gray-700 mb-6 leading-relaxed italic">
                      "{story.content}"
                    </p>
                    
                    <div>
                      <h4 className="font-bold text-gray-900 text-lg">
                        {story.name}
                      </h4>
                      <p className="text-gray-600">
                        {story.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Download Resources Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center text-white max-w-4xl mx-auto">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/20 backdrop-blur-lg border border-white/30 mb-8 shadow-lg"
              >
                <Download className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="font-semibold text-lg">Resource Center</span>
              </motion.div>

              <h2 className="text-5xl md:text-6xl font-bold mb-8">
                Unduh Panduan
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  & Template
                </span>
              </h2>
              
              <p className="text-2xl text-blue-100 mb-12 leading-relaxed">
                Akses koleksi panduan, template, dan resource gratis untuk membantu proyek Anda
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { icon: FileText, title: 'Panduan Pemesanan', desc: 'PDF lengkap proses pemesanan' },
                  { icon: Camera, title: 'Tips Fotografi', desc: 'Panduan persiapan sesi foto' },
                  { icon: Globe, title: 'Website Checklist', desc: 'Checklist konten website' }
                ].map((resource, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.2 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 cursor-pointer group"
                  >
                    <resource.icon className="w-12 h-12 text-yellow-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                    <p className="text-blue-200 mb-4">{resource.desc}</p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors font-medium"
                    >
                      Download Gratis
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </div>
          </UserScrollReveal>
        </div>
      </section>
    </div>
  )
}

export default UserBantuanPage