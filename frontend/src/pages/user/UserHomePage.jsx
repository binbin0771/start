import React, { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import { 
  Camera, 
  Calendar, 
  FileText, 
  CreditCard, 
  ArrowRight,
  CheckCircle,
  Star,
  Award,
  Users,
  Clock,
  ThumbsUp,
  Heart,
  Zap,
  Sparkles,
  Play,
  X,
  ChevronRight,
  ChevronLeft,
  Globe,
  Monitor,
  Palette,
  Target,
  TrendingUp,
  Shield,
  Lightbulb,
  Rocket
} from 'lucide-react'
import { useQuery } from 'react-query'
import { layananService } from '../../services/api'
import UserScrollReveal from '../../components/user/UserScrollReveal'

const UserHomePage = () => {
  const [showVideo, setShowVideo] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })
  
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  
  const isHeroInView = useInView(heroRef, { once: true })
  
  const servicesRef = useRef(null)
  const isServicesInView = useInView(servicesRef, { once: true })
  
  const statsRef = useRef(null)
  const isStatsInView = useInView(statsRef, { once: true })
  
  const testimonialsRef = useRef(null)
  const isTestimonialsInView = useInView(testimonialsRef, { once: true })
  
  const processRef = useRef(null)
  const isProcessInView = useInView(processRef, { once: true })
  
  // Fetch featured services
  const { data: featuredServices, isLoading } = useQuery(
    'featured-services',
    () => layananService.getAll({ unggulan: true, limit: 6 }),
    {
      select: (data) => data.data.data.layanan
    }
  )
  
  // Hero slides dengan gambar yang lebih baik
  const heroSlides = [
    {
      title: "Abadikan Momen Berharga",
      subtitle: "Ciptakan kenangan tak terlupakan",
      description: "Layanan fotografi profesional untuk pernikahan, wisuda, dan acara spesial Anda dengan kualitas terbaik dan hasil yang menawan.",
      image: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg",
      cta: "Jelajahi Layanan",
      accent: "from-pink-500 to-rose-600"
    },
    {
      title: "Website Profesional Modern",
      subtitle: "Wujudkan kehadiran digital terbaik",
      description: "Bangun website yang stunning dan fungsional untuk mengembangkan bisnis Anda ke tingkat yang lebih tinggi.",
      image: "https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg",
      cta: "Konsultasi Gratis",
      accent: "from-blue-500 to-indigo-600"
    },
    {
      title: "Drone Photography",
      subtitle: "Perspektif yang menakjubkan",
      description: "Dapatkan sudut pandang yang spektakuler dengan teknologi drone terdepan untuk hasil yang memukau.",
      image: "https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg",
      cta: "Lihat Portfolio",
      accent: "from-cyan-500 to-blue-600"
    }
  ]
  
  // Testimonials yang diperbaiki
  const testimonials = [
    {
      name: "Andi Pratama & Rina",
      role: "Pasangan Pengantin",
      image: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg",
      content: "Hasil foto prewedding kami benar-benar di luar ekspektasi! Tim MKVI sangat profesional, kreatif, dan detail. Mereka berhasil menangkap momen-momen romantis kami dengan sempurna.",
      rating: 5,
      service: "Prewedding Photography"
    },
    {
      name: "Dr. Sarah Wijaya",
      role: "Wisudawan Kedokteran",
      image: "https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg",
      content: "Dokumentasi wisuda saya sangat memuaskan. Kualitas foto yang luar biasa dan pengambilan angle yang sangat bagus. Keluarga saya sangat senang dengan hasilnya.",
      rating: 5,
      service: "Graduation Photography"
    },
    {
      name: "PT Maju Bersama",
      role: "Perusahaan Teknologi",
      image: "https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg",
      content: "Website yang dibuat MKVI sangat profesional dan modern. Desainnya responsive, loading cepat, dan fitur-fiturnya sesuai dengan kebutuhan bisnis kami. Highly recommended!",
      rating: 5,
      service: "Website Development"
    },
    {
      name: "Event Organizer Premium",
      role: "Penyelenggara Acara",
      image: "https://images.pexels.com/photos/2566581/pexels-photo-2566581.jpeg",
      content: "Dokumentasi acara corporate kami sangat profesional. Tim MKVI sangat terorganisir dan hasil fotonya berkualitas tinggi. Client kami juga sangat puas dengan hasilnya.",
      rating: 5,
      service: "Corporate Event"
    }
  ]
  
  // Stats yang diperbaiki
  const stats = [
    { value: 75, label: "Klien Bahagia", icon: Heart, color: "from-pink-500 to-rose-500" },
    { value: 100, label: "Proyek Sukses", icon: CheckCircle, color: "from-green-500 to-emerald-500" },
    { value: 3, label: "Penghargaan", icon: Award, color: "from-yellow-500 to-orange-500" },
    { value: 2, label: "Tahun Pengalaman", icon: Clock, color: "from-blue-500 to-indigo-500" }
  ]
  
  // Process steps yang diperbaiki
  const processSteps = [
    { 
      icon: Target, 
      title: 'Konsultasi & Perencanaan', 
      description: 'Diskusi mendalam tentang visi, kebutuhan, dan ekspektasi Anda dengan tim ahli kami',
      color: 'from-blue-500 to-indigo-500'
    },
    { 
      icon: Calendar, 
      title: 'Penjadwalan Professional', 
      description: 'Atur jadwal yang fleksibel sesuai dengan timeline dan preferensi Anda',
      color: 'from-purple-500 to-pink-500'
    },
    { 
      icon: Lightbulb, 
      title: 'Eksekusi Kreatif', 
      description: 'Tim profesional kami mengerjakan proyek dengan kreativitas dan keahlian tinggi',
      color: 'from-green-500 to-teal-500'
    },
    { 
      icon: Rocket, 
      title: 'Hasil Sempurna', 
      description: 'Terima hasil berkualitas tinggi yang melebihi ekspektasi dan siap untuk dipamerkan',
      color: 'from-orange-500 to-red-500'
    }
  ]

  // Why choose us section
  const whyChooseUs = [
    {
      icon: Shield,
      title: "Jaminan Kualitas",
      description: "Standar profesional internasional dengan garansi kepuasan 100%"
    },
    {
      icon: Users,
      title: "Tim Berpengalaman",
      description: "Fotografer dan developer senior dengan portfolio yang telah teruji"
    },
    {
      icon: TrendingUp,
      title: "Teknologi Terdepan",
      description: "Menggunakan equipment dan tools terbaru untuk hasil yang maksimal"
    },
    {
      icon: Heart,
      title: "Pelayanan Personal",
      description: "Pendampingan personal dari konsultasi hingga serah terima hasil"
    }
  ]
  
  // Auto-rotate hero slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6000)
    
    return () => clearInterval(interval)
  }, [heroSlides.length])
  
  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [testimonials.length])
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount).replace('IDR', 'Rp')
  }

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section dengan Parallax Modern */}
      <section ref={heroRef} className="relative min-h-screen overflow-hidden">
        {/* Background dengan Parallax */}
        <motion.div 
          className="absolute inset-0"
          style={{ y: heroY }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/60 z-10"></div>
              <img 
                src={heroSlides[currentSlide].image} 
                alt={heroSlides[currentSlide].title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-purple-900/40 z-20"></div>

        {/* Content */}
        <motion.div 
          className="relative z-30 flex items-center min-h-screen"
          style={{ opacity: heroOpacity }}
        >
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.5 }}
              className="max-w-4xl"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isHeroInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.8, delay: 0.8 }}
                className={`inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r ${heroSlides[currentSlide].accent} text-white mb-6 shadow-lg backdrop-blur-sm`}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                <span className="font-semibold">{heroSlides[currentSlide].subtitle}</span>
              </motion.div>

              <motion.h1
                key={`title-${currentSlide}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
              >
                {heroSlides[currentSlide].title}
              </motion.h1>
              
              <motion.p
                key={`desc-${currentSlide}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="text-xl md:text-2xl text-gray-200 mb-8 leading-relaxed max-w-3xl"
              >
                {heroSlides[currentSlide].description}
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link to="/pengguna/layanan">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
                    whileTap={{ scale: 0.95 }}
                    className={`group px-8 py-4 bg-gradient-to-r ${heroSlides[currentSlide].accent} text-white rounded-full font-semibold text-lg shadow-2xl hover:shadow-3xl transition-all duration-300`}
                  >
                    {heroSlides[currentSlide].cta}
                    <ArrowRight className="w-5 h-5 ml-2 inline group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </Link>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowVideo(true)}
                  className="group px-8 py-4 bg-white/20 backdrop-blur-md text-white rounded-full font-semibold text-lg border border-white/30 hover:bg-white/30 transition-all duration-300"
                >
                  <Play className="w-5 h-5 mr-2 inline fill-white group-hover:scale-110 transition-transform" />
                  Tonton Video
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
        
        {/* Slide indicators dengan design modern */}
        <div className="absolute bottom-8 left-0 right-0 z-40 flex justify-center space-x-3">
          {heroSlides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => setCurrentSlide(index)}
              whileHover={{ scale: 1.2 }}
              className={`relative overflow-hidden rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'w-12 h-3 bg-white' 
                  : 'w-3 h-3 bg-white/50 hover:bg-white/80'
              }`}
            >
              {index === currentSlide && (
                <motion.div
                  layoutId="activeSlide"
                  className={`absolute inset-0 bg-gradient-to-r ${heroSlides[currentSlide].accent} rounded-full`}
                />
              )}
            </motion.button>
          ))}
        </div>
        
        {/* Navigation arrows */}
        <motion.button 
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 z-40 p-3 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all border border-white/30"
        >
          <ChevronLeft className="w-6 h-6" />
        </motion.button>
        
        <motion.button 
          whileHover={{ scale: 1.1, x: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-6 top-1/2 transform -translate-y-1/2 z-40 p-3 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all border border-white/30"
        >
          <ChevronRight className="w-6 h-6" />
        </motion.button>
      </section>
      
      {/* Stats Section dengan Glassmorphism */}
      <section ref={statsRef} className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/50 to-indigo-50"></div>
        
        {/* Animated background */}
        <motion.div 
          animate={{ 
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear"
          }}
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236366f1' fill-opacity='0.1'%3E%3Cpath d='M30 30m-15 0a15 15 0 1 1 30 0a15 15 0 1 1 -30 0'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: "60px 60px"
          }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-16">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-6 shadow-lg"
              >
                <TrendingUp className="w-5 h-5 mr-2" />
                <span className="font-semibold">Pencapaian Kami</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent mb-4">
                Kepercayaan Klien
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Angka-angka yang membuktikan dedikasi dan kualitas layanan terbaik kami
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50, scale: 0.8 }}
                animate={isStatsInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ delay: index * 0.2, duration: 0.8, type: "spring" }}
                whileHover={{ scale: 1.05, y: -10 }}
                className="group text-center"
              >
                {/* Glassmorphism card */}
                <div className="bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5 group-hover:opacity-10 transition-opacity duration-500`} />
                  
                  {/* Icon */}
                  <motion.div
                    whileHover={{ rotate: 10 }}
                    className={`inline-flex items-center justify-center w-16 h-16 mb-6 bg-gradient-to-br ${stat.color} rounded-2xl text-white shadow-lg relative z-10`}
                  >
                    <stat.icon className="w-8 h-8" />
                  </motion.div>
                  
                  {/* Number with counting animation */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={isStatsInView ? { scale: 1 } : {}}
                    transition={{ delay: index * 0.2 + 0.5, duration: 0.8, type: "spring" }}
                    className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3 relative z-10"
                  >
                    {isStatsInView ? (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.2 + 0.8 }}
                      >
                        {stat.value}+
                      </motion.span>
                    ) : (
                      <span>0+</span>
                    )}
                  </motion.div>
                  
                  <div className="text-gray-700 font-semibold text-lg relative z-10">
                    {stat.label}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Services Section dengan Tilt Effect */}
      <section ref={servicesRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/50"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-6 shadow-lg"
              >
                <Palette className="w-5 h-5 mr-2" />
                <span className="font-semibold">Layanan Unggulan</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-indigo-900 bg-clip-text text-transparent mb-6">
                Kreativitas Tanpa Batas
              </h2>
              <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Dari konsep hingga eksekusi, kami menghadirkan solusi kreatif yang mengubah visi Anda menjadi kenyataan yang memukau
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-white/60 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl animate-pulse">
                  <div className="h-64 bg-gray-200"></div>
                  <div className="p-8 space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-12 bg-gray-200 rounded-full w-full mt-6"></div>
                  </div>
                </div>
              ))
            ) : featuredServices?.map((service, index) => (
              <UserScrollReveal key={service.id} delay={0.1 * index}>
                <motion.div
                  whileHover={{ 
                    y: -15, 
                    rotateY: 5,
                    scale: 1.02
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="group bg-white/60 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 h-full border border-white/20"
                >
                  {/* Image dengan overlay gradient */}
                  <div className="relative h-64 overflow-hidden">
                    {service.media_url ? (
                      <motion.img 
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.6 }}
                        src={service.media_url} 
                        alt={service.nama_layanan}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-400 via-purple-500 to-indigo-600 flex items-center justify-center">
                        <Camera className="w-16 h-16 text-white opacity-80" />
                      </div>
                    )}
                    
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Floating badge */}
                    {service.unggulan && (
                      <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: index * 0.1 + 0.5, type: "spring" }}
                        className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-sm px-3 py-1.5 rounded-full flex items-center font-semibold shadow-lg"
                      >
                        <Star className="w-4 h-4 mr-1 fill-current" />
                        Unggulan
                      </motion.div>
                    )}
                    
                    {/* Hover overlay dengan CTA */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <Link to={`/pengguna/layanan/${service.slug || service.id}`}>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="px-6 py-3 bg-white text-gray-900 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                        >
                          Lihat Detail
                          <ArrowRight className="w-4 h-4 ml-2 inline" />
                        </motion.button>
                      </Link>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all duration-500">
                      {service.nama_layanan}
                    </h3>
                    
                    <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
                      {service.deskripsi || 'Layanan profesional dengan standar kualitas tinggi untuk memenuhi kebutuhan kreatif Anda dengan hasil yang sempurna.'}
                    </p>
                    
                    {/* Price dan duration */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>{service.durasi_pengerjaan}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Mulai dari</div>
                        <div className="text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                          {formatCurrency(service.harga_minimal)}
                        </div>
                      </div>
                    </div>
                    
                    {/* CTA Button */}
                    <Link to={`/pengguna/layanan/${service.slug || service.id}`}>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        Jelajahi Layanan
                      </motion.button>
                    </Link>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
          
          <UserScrollReveal delay={0.5}>
            <div className="text-center mt-16">
              <Link to="/pengguna/layanan">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group px-10 py-4 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-full font-semibold text-lg shadow-2xl hover:shadow-3xl transition-all duration-300"
                >
                  Jelajahi Semua Layanan
                  <ArrowRight className="w-5 h-5 ml-2 inline group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </Link>
            </div>
          </UserScrollReveal>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900"></div>
        
        {/* Animated background pattern */}
        <motion.div 
          animate={{ 
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{ 
            duration: 30, 
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear"
          }}
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M0 0h40v40H0V0zm40 40h40v40H40V40z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white mb-6 shadow-lg"
              >
                <Shield className="w-5 h-5 mr-2" />
                <span className="font-semibold">Mengapa Memilih Kami</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Komitmen Pada
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Keunggulan
                </span>
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Kami tidak hanya mengerjakan proyek, tetapi membangun kepercayaan melalui dedikasi, inovasi, dan hasil yang luar biasa
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => (
              <UserScrollReveal key={index} delay={0.1 * index}>
                <motion.div
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group text-center"
                >
                  <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 hover:border-white/40 transition-all duration-500 h-full">
                    <motion.div
                      whileHover={{ rotate: 10, scale: 1.1 }}
                      className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-br from-white/20 to-white/10 rounded-2xl group-hover:from-white/30 group-hover:to-white/20 transition-all duration-500"
                    >
                      <item.icon className="w-10 h-10 text-white" />
                    </motion.div>
                    
                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-yellow-300 transition-colors duration-300">
                      {item.title}
                    </h3>
                    
                    <p className="text-gray-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>
      
      {/* Process Section dengan Timeline Modern */}
      <section ref={processRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/50 to-indigo-50/50"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white mb-6 shadow-lg"
              >
                <Rocket className="w-5 h-5 mr-2" />
                <span className="font-semibold">Proses Kerja</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-indigo-800 to-purple-900 bg-clip-text text-transparent mb-6">
                Perjalanan Menuju
                <span className="block">Kesempurnaan</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Metodologi yang telah terbukti menghasilkan karya-karya terbaik dengan kepuasan klien yang maksimal
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="relative">
            {/* Timeline line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-200 via-purple-200 to-indigo-200 rounded-full transform -translate-y-1/2"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {processSteps.map((step, index) => (
                <UserScrollReveal key={index} delay={0.2 * index}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -10 }}
                    className="group relative"
                  >
                    {/* Glassmorphism card */}
                    <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 text-center relative overflow-hidden">
                      {/* Background gradient on hover */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl`} />
                      
                      {/* Step number */}
                      <div className="absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-gray-700 font-bold text-sm shadow-lg">
                        {index + 1}
                      </div>
                      
                      {/* Icon */}
                      <motion.div
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        className={`inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-br ${step.color} rounded-2xl text-white shadow-lg group-hover:shadow-xl transition-all duration-500 relative z-10`}
                      >
                        <step.icon className="w-10 h-10" />
                      </motion.div>
                      
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 relative z-10 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all duration-500">
                        {step.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed relative z-10">
                        {step.description}
                      </p>
                    </div>

                    {/* Connection line for lg screens */}
                    {index < processSteps.length - 1 && (
                      <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent transform -translate-y-1/2 z-0">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          transition={{ delay: 0.2 * index + 0.8, duration: 0.8 }}
                          viewport={{ once: true }}
                          className={`h-full bg-gradient-to-r ${step.color} rounded-full origin-left`}
                        />
                      </div>
                    )}
                  </motion.div>
                </UserScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Testimonials Section dengan Carousel Modern */}
      <section ref={testimonialsRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-purple-50/30 to-pink-50/50"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white mb-6 shadow-lg"
              >
                <Heart className="w-5 h-5 mr-2" />
                <span className="font-semibold">Testimoni Klien</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-pink-800 to-rose-900 bg-clip-text text-transparent mb-6">
                Cerita Kepuasan
                <span className="block">Klien Kami</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Testimoni nyata dari klien yang telah merasakan pengalaman luar biasa bersama tim MKVI
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -100, scale: 0.9 }}
                transition={{ duration: 0.8, type: "spring" }}
                className="bg-white/70 backdrop-blur-lg rounded-3xl overflow-hidden shadow-2xl border border-white/20"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  {/* Image side */}
                  <div className="relative h-64 lg:h-auto overflow-hidden">
                    <img 
                      src={testimonials[currentTestimonial].image} 
                      alt={testimonials[currentTestimonial].name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-transparent"></div>
                    
                    {/* Service badge */}
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full">
                      <span className="text-sm font-semibold text-gray-800">
                        {testimonials[currentTestimonial].service}
                      </span>
                    </div>
                  </div>
                  
                  {/* Content side */}
                  <div className="p-8 lg:p-12 flex flex-col justify-center">
                    {/* Stars */}
                    <div className="flex items-center mb-6">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: i * 0.1, type: "spring" }}
                        >
                          <Star className="w-6 h-6 text-yellow-400 fill-current mr-1" />
                        </motion.div>
                      ))}
                    </div>
                    
                    {/* Quote */}
                    <blockquote className="text-xl lg:text-2xl text-gray-700 mb-8 leading-relaxed italic relative">
                      <span className="text-6xl text-gray-300 absolute -top-4 -left-2 font-serif">"</span>
                      {testimonials[currentTestimonial].content}
                      <span className="text-6xl text-gray-300 absolute -bottom-8 -right-2 font-serif">"</span>
                    </blockquote>
                    
                    {/* Author */}
                    <div className="flex items-center">
                      <div className="w-16 h-16 rounded-full overflow-hidden mr-4 border-4 border-white shadow-lg">
                        <img 
                          src={testimonials[currentTestimonial].image} 
                          alt={testimonials[currentTestimonial].name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-gray-900">
                          {testimonials[currentTestimonial].name}
                        </h4>
                        <p className="text-gray-600 font-medium">
                          {testimonials[currentTestimonial].role}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            
            {/* Navigation */}
            <div className="flex justify-center items-center mt-8 space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                className="p-3 rounded-full bg-white/70 backdrop-blur-lg border border-white/20 shadow-lg hover:shadow-xl transition-all"
              >
                <ChevronLeft className="w-6 h-6 text-gray-700" />
              </motion.button>
              
              <div className="flex space-x-2">
                {testimonials.map((_, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    whileHover={{ scale: 1.2 }}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentTestimonial 
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 w-8' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)}
                className="p-3 rounded-full bg-white/70 backdrop-blur-lg border border-white/20 shadow-lg hover:shadow-xl transition-all"
              >
                <ChevronRight className="w-6 h-6 text-gray-700" />
              </motion.button>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section dengan Parallax */}
      <section className="py-24 relative overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ y: useTransform(scrollYProgress, [0.8, 1], ["0%", "-20%"]) }}
        >
          <img 
            src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
            alt="CTA Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-indigo-900/90 to-purple-900/90"></div>
        </motion.div>

        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="max-w-4xl mx-auto text-center text-white">
              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-4xl md:text-6xl font-bold mb-6 leading-tight"
              >
                Siap Mewujudkan
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Visi Kreatif Anda?
                </span>
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-xl md:text-2xl text-blue-100 mb-12 leading-relaxed max-w-3xl mx-auto"
              >
                Bergabunglah dengan ratusan klien yang telah merasakan pengalaman luar biasa. 
                Konsultasi gratis dan dapatkan penawaran terbaik untuk proyek impian Anda.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="flex flex-col sm:flex-row gap-6 justify-center items-center"
              >
                <Link to="/pengguna/register">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(255, 255, 255, 0.3)" }}
                    whileTap={{ scale: 0.95 }}
                    className="group px-10 py-4 bg-white text-blue-600 font-bold text-xl rounded-full shadow-2xl hover:shadow-white/30 transition-all duration-300"
                  >
                    <Zap className="w-6 h-6 mr-2 inline group-hover:text-yellow-500 transition-colors" />
                    Mulai Sekarang
                  </motion.button>
                </Link>
                
                <Link to="/pengguna/layanan">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-10 py-4 bg-transparent border-2 border-white text-white font-semibold text-xl rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                  >
                    Jelajahi Layanan
                  </motion.button>
                </Link>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                viewport={{ once: true }}
                className="flex flex-wrap justify-center items-center gap-8 mt-16 text-blue-200"
              >
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                  <span className="font-medium">Konsultasi Gratis</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                  <span className="font-medium">Garansi Kepuasan</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                  <span className="font-medium">Tim Profesional</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                  <span className="font-medium">Support 24/7</span>
                </div>
              </motion.div>
            </div>
          </UserScrollReveal>
        </div>
      </section>
      
      {/* Video Modal dengan Backdrop Blur */}
      <AnimatePresence>
        {showVideo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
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
                className="absolute top-6 right-6 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition-all backdrop-blur-sm border border-white/20"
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

export default UserHomePage