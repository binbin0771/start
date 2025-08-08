import React, { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { 
  Image, Camera, Video, Award, ExternalLink, Eye, X, ChevronLeft, ChevronRight,
  Sparkles, Star, Play, Monitor, Palette, Users, Target, TrendingUp, Heart
} from 'lucide-react'
import UserScrollReveal from '../../components/user/UserScrollReveal'
import UserMasonryGallery from '../../components/user/UserMasonryGallery'
import UserBlurText from '../../components/user/UserBlurText'

const UserPortfolioPage = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedItem, setSelectedItem] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const galleryRef = useRef(null)
  const isGalleryInView = useInView(galleryRef, { once: true })
  
  const awardsRef = useRef(null)
  const isAwardsInView = useInView(awardsRef, { once: true })
  
  // Portfolio categories dengan design yang lebih baik
  const categories = [
    { id: 'all', name: 'Semua', icon: Camera, count: 120 },
    { id: 'prewedding', name: 'Prewedding', icon: Heart, count: 45 },
    { id: 'wedding', name: 'Wedding', icon: Sparkles, count: 38 },
    { id: 'graduation', name: 'Graduation', icon: Award, count: 22 },
    { id: 'corporate', name: 'Corporate', icon: Users, count: 15 },
    { id: 'product', name: 'Product', icon: Monitor, count: 28 },
    { id: 'website', name: 'Website', icon: Palette, count: 35 }
  ]
  
  // Portfolio items dengan kualitas gambar yang lebih baik
  const portfolioItems = [
    {
      id: 1,
      title: 'Romantic Prewedding Session',
      category: 'prewedding',
      image: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg',
      description: 'Sesi foto prewedding romantis dengan konsep sunset di pantai yang menawan, menangkap momen intim dan penuh cinta.',
      type: 'image',
      client: 'Andi & Rina',
      location: 'Pantai Anyer',
      date: '2024'
    },
    {
      id: 2,
      title: 'Elegant Wedding Ceremony',
      category: 'wedding',
      image: 'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg',
      description: 'Dokumentasi pernikahan elegant dengan konsep garden party yang memukau dan penuh warna.',
      type: 'image',
      client: 'Budi & Sari',
      location: 'Jakarta',
      date: '2024'
    },
    {
      id: 3,
      title: 'Graduation Milestone Moments',
      category: 'graduation',
      image: 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg',
      description: 'Momen bahagia wisuda dengan keluarga, diabadikan dengan sentuhan profesional yang hangat.',
      type: 'image',
      client: 'Sarah Wijaya',
      location: 'ITB Bandung',
      date: '2024'
    },
    {
      id: 4,
      title: 'Corporate Excellence Event',
      category: 'corporate',
      image: 'https://images.pexels.com/photos/2566581/pexels-photo-2566581.jpeg',
      description: 'Dokumentasi acara korporat tahunan dengan standar profesional tinggi dan detail yang sempurna.',
      type: 'image',
      client: 'PT Maju Bersama',
      location: 'Jakarta',
      date: '2024'
    },
    {
      id: 5,
      title: 'Aerial Paradise View',
      category: 'product',
      image: 'https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg',
      description: 'Pengambilan gambar aerial yang spektakuler menggunakan product untuk promosi pariwisata.',
      type: 'video',
      client: 'Dinas Pariwisata',
      location: 'Pantai Anyer',
      date: '2024'
    },
    {
      id: 6,
      title: 'Modern E-Commerce Platform',
      category: 'website',
      image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg',
      description: 'Website e-commerce modern dengan UX yang intuitif dan performa yang optimal.',
      type: 'website',
      client: 'Toko Online XYZ',
      url: 'https://example.com',
      tech: ['React', 'Node.js', 'MongoDB'],
      date: '2024'
    },
    {
      id: 7,
      title: 'Vintage Prewedding Session',
      category: 'prewedding',
      image: 'https://images.pexels.com/photos/1128317/pexels-photo-1128317.jpeg',
      description: 'Konsep vintage yang artistik di lokasi bersejarah dengan sentuhan klasik yang menawan.',
      type: 'image',
      client: 'Dimas & Putri',
      location: 'Kota Tua Jakarta',
      date: '2024'
    },
    {
      id: 8,
      title: 'Traditional Wedding Ceremony',
      category: 'wedding',
      image: 'https://images.pexels.com/photos/1043902/pexels-photo-1043902.jpeg',
      description: 'Upacara pernikahan tradisional dengan sentuhan modern yang memukau.',
      type: 'image',
      client: 'Rudi & Ani',
      location: 'Yogyakarta',
      date: '2024'
    }
  ]
  
  // Awards dengan design yang lebih premium
  const awards = [
    {
      id: 1,
      title: 'Best Wedding Photography 2024',
      organization: 'Indonesia Photography Awards',
      year: 2024,
      image: 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg',
      category: 'Photography',
      description: 'Penghargaan untuk excellence dalam dokumentasi pernikahan'
    },
    {
      id: 2,
      title: 'Excellence in Corporate Photography',
      organization: 'Business Media Association',
      year: 2024,
      image: 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg',
      category: 'Corporate',
      description: 'Pengakuan atas kualitas dokumentasi acara korporat'
    },
    {
      id: 3,
      title: 'Best Website Design 2024',
      organization: 'Indonesia Web Awards',
      year: 2024,
      image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg',
      category: 'Web Design',
      description: 'Penghargaan untuk inovasi dalam desain web modern'
    },
    {
      id: 4,
      title: 'Product Photography Excellence',
      organization: 'Aerial Photography Society',
      year: 2024,
      image: 'https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg',
      category: 'Product',
      description: 'Pengakuan untuk karya fotografi aerial terbaik'
    }
  ]
  
  const filteredItems = activeCategory === 'all' 
    ? portfolioItems 
    : portfolioItems.filter(item => item.category === activeCategory)

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % filteredItems.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Hero Section dengan Parallax Modern */}
      <section ref={headerRef} className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
            alt="Portfolio Hero"
            className="w-full h-full object-cover scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 via-blue-900/70 to-purple-900/80" />
        </div>

        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(40)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full opacity-30"
              animate={{
                y: [0, -200, 0],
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
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8 shadow-2xl"
              >
                <Award className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="text-lg font-semibold">Portfolio Terpilih</span>
                <div className="ml-4 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full text-black text-sm font-bold">
                  120+ Projects
                </div>
              </motion.div>

              <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
                <UserBlurText 
                  text="Karya Terbaik" 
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
                  Kami
                </motion.span>
              </h1>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1 }}
                className="text-2xl md:text-3xl text-blue-100 max-w-4xl mx-auto mb-12 leading-relaxed font-light"
              >
                Koleksi karya terbaik yang mencerminkan 
                <span className="font-semibold text-yellow-300"> dedikasi, kreativitas, dan keunggulan </span>
                dalam setiap proyek yang kami kerjakan
              </motion.p>

              {/* Statistics */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mb-12"
              >
                {[
                  { number: '100+', label: 'Proyek Selesai' },
                  { number: '98%', label: 'Kepuasan Klien' },
                  { number: '3+', label: 'Penghargaan' },
                  { number: '3', label: 'Tahun Pengalaman' }
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
                  >
                    <div className="text-3xl font-bold text-yellow-300 mb-2">{stat.number}</div>
                    <div className="text-blue-100 text-sm font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
              
              {/* Category filter */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.4 }}
                className="flex flex-wrap justify-center gap-4"
              >
                {categories.map((category, index) => (
                  <motion.button
                    key={category.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.6 + index * 0.1 }}
                    onClick={() => setActiveCategory(category.id)}
                    className={`group relative overflow-hidden px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                      activeCategory === category.id
                        ? 'bg-white text-blue-600 shadow-lg scale-105'
                        : 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                    }`}
                  >
                    <div className="flex items-center">
                      <category.icon className="w-5 h-5 mr-2" />
                      {category.name}
                      <span className="ml-2 px-2 py-0.5 bg-black/20 rounded-full text-xs">
                        {category.count}
                      </span>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Portfolio Gallery Section */}
      <section ref={galleryRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-16">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-6 shadow-lg"
              >
                <Image className="w-5 h-5 mr-2" />
                <span className="font-semibold">Galeri Karya</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-pink-900 bg-clip-text text-transparent mb-4">
                Karya yang Menginspirasi
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Setiap karya dalam koleksi ini menceritakan kisah unik dan mewujudkan visi kreatif dengan sempurna
              </p>
            </div>
          </UserScrollReveal>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={isGalleryInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredItems.map((item, index) => (
              <UserScrollReveal key={item.id} delay={0.1 * index}>
                <motion.div
                  whileHover={{ y: -10, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="group bg-white/70 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20"
                  // Hapus onClick di bawah ini untuk mencegah portfolio bisa diklik
                  // onClick={() => setSelectedItem(item)}
                >
                  {/* Image container */}
                  <div className="relative h-64 overflow-hidden">
                    <motion.img 
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Type indicator */}
                    <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm">
                      {item.type === 'image' && <Camera className="w-4 h-4 mr-1 inline" />}
                      {item.type === 'video' && <Video className="w-4 h-4 mr-1 inline" />}
                      {item.type === 'website' && <Monitor className="w-4 h-4 mr-1 inline" />}
                      {item.type === 'image' ? 'Foto' : item.type === 'video' ? 'Video' : 'Website'}
                    </div>

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                        <p className="text-gray-300 text-sm">{item.client}</p>
                      </div>
                    </div>

                    {/* Hapus atau komentar bagian View icon di bawah ini */}
                    {/* 
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30"
                      >
                        <Eye className="w-8 h-8 text-white" />
                      </motion.div>
                    </div>
                    */}
                  </div>
                  
                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        item.category === 'prewedding' ? 'bg-pink-100 text-pink-800' :
                        item.category === 'wedding' ? 'bg-purple-100 text-purple-800' :
                        item.category === 'graduation' ? 'bg-green-100 text-green-800' :
                        item.category === 'corporate' ? 'bg-blue-100 text-blue-800' :
                        item.category === 'product' ? 'bg-cyan-100 text-cyan-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {getCategoryLabel(item.category)}
                      </span>
                      <span className="text-gray-500 text-sm">{item.date}</span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h3>
                    
                    <p className="text-gray-600 text-sm leading-relaxed mb-4">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">{item.client}</span>
                        {item.location && <span className="ml-2">• {item.location}</span>}
                      </div>
                      
                      {item.type === 'website' && item.url && (
                        <a 
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </motion.div>
        </div>
      </section>
      
      {/* Awards Section dengan Grid Modern */}
      <section ref={awardsRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900"></div>
        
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
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M50 50m-20 0a20 20 0 1 1 40 0a20 20 0 1 1 -40 0'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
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
                className="inline-flex items-center px-8 py-4 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white mb-8 shadow-lg"
              >
                <Award className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Penghargaan & Pengakuan</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
                Prestasi yang
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Membanggakan
                </span>
              </h2>
              <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Pengakuan atas dedikasi dan kualitas karya kami dari berbagai institusi prestisius dan komunitas profesional
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {awards.map((award, index) => (
              <UserScrollReveal
                key={award.id}
                delay={0.2 + index * 0.1}
              >
                <motion.div
                  whileHover={{ y: -15, scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="group bg-white/10 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20"
                >
                  <div className="relative h-48 overflow-hidden">
                    <motion.img 
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                      src={award.image} 
                      alt={award.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    {/* Award icon */}
                    <motion.div 
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.8 }}
                      className="absolute top-4 right-4 bg-yellow-500 rounded-full p-3 shadow-lg"
                    >
                      <Award className="w-6 h-6 text-white" />
                    </motion.div>

                    {/* Category badge */}
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                      <span className="text-sm font-bold text-gray-800">{award.category}</span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-yellow-300 transition-colors duration-300">
                      {award.title}
                    </h3>
                    
                    <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                      {award.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm font-medium">
                          {award.organization}
                        </p>
                        <p className="text-yellow-400 font-bold">
                          {award.year}
                        </p>
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="text-yellow-400 hover:text-yellow-300 transition-colors"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Modal untuk detail item */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative w-full max-w-6xl bg-white/95 backdrop-blur-lg rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
                <h3 className="text-2xl font-bold text-gray-900">{selectedItem.title}</h3>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedItem(null)}
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>
              
              {/* Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                {/* Image side */}
                <div className="relative h-96 lg:h-auto overflow-hidden bg-gray-100">
                  {selectedItem.type === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center bg-black">
                      <div className="text-center text-white">
                        <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>Video Player</p>
                      </div>
                    </div>
                  ) : (
                    <img 
                      src={selectedItem.image} 
                      alt={selectedItem.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                
                {/* Info side */}
                <div className="p-8">
                  <div className="mb-6">
                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4 ${
                      selectedItem.category === 'prewedding' ? 'bg-pink-100 text-pink-800' :
                      selectedItem.category === 'wedding' ? 'bg-purple-100 text-purple-800' :
                      selectedItem.category === 'graduation' ? 'bg-green-100 text-green-800' :
                      selectedItem.category === 'corporate' ? 'bg-blue-100 text-blue-800' :
                      selectedItem.category === 'product' ? 'bg-cyan-100 text-cyan-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {getCategoryLabel(selectedItem.category)}
                    </span>
                    
                    <h4 className="text-2xl font-bold text-gray-900 mb-4">{selectedItem.title}</h4>
                    <p className="text-gray-600 leading-relaxed mb-6">{selectedItem.description}</p>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Users className="w-5 h-5 mr-3 text-gray-400" />
                      <span className="font-medium">Klien: {selectedItem.client}</span>
                    </div>
                    
                    {selectedItem.location && (
                      <div className="flex items-center">
                        <Monitor className="w-5 h-5 mr-3 text-gray-400" />
                        <span className="font-medium">Lokasi: {selectedItem.location}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                      <span className="font-medium">Tahun: {selectedItem.date}</span>
                    </div>

                    {selectedItem.tech && (
                      <div className="flex items-start">
                        <Code className="w-5 h-5 mr-3 text-gray-400 mt-0.5" />
                        <div>
                          <span className="font-medium block mb-2">Teknologi:</span>
                          <div className="flex flex-wrap gap-2">
                            {selectedItem.tech.map((tech, index) => (
                              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-4 mt-8">
                    {selectedItem.url && (
                      <a
                        href={selectedItem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center"
                      >
                        <ExternalLink className="w-5 h-5 mr-2" />
                        Kunjungi Website
                      </a>
                    )}
                    
                    <button className="px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
                      Lihat Lebih Banyak
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  function getCategoryLabel(category) {
    const categoryMap = {
      'prewedding': 'Prewedding',
      'wedding': 'Wedding',
      'graduation': 'Graduation',
      'corporate': 'Corporate',
      'product': 'Product',
      'website': 'Website'
    }
    return categoryMap[category] || category
  }
}

export default UserPortfolioPage
