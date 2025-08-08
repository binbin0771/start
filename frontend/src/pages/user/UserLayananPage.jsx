import React, { useState, useRef, useEffect } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { 
  Search, Filter, Camera, ArrowRight, Star, Tag, Clock, CreditCard,
  Sliders, ChevronDown, X, RefreshCw, Grid, List, ChevronLeft, ChevronRight,
  Zap, Sparkles, Award, Globe, Palette, Code, Monitor, Smartphone, Users,
  Target, TrendingUp, Eye, Heart, CheckCircle, Play, Shield
} from 'lucide-react'
import { useQuery } from 'react-query'
import { layananService } from '../../services/api'
import UserServiceCard from '../../components/user/UserServiceCard'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Card, CardContent } from '../../components/ui/card'
import { Skeleton } from '../../components/ui/skeleton'
import UserScrollReveal from '../../components/user/UserScrollReveal'
import UserBlurText from '../../components/user/UserBlurText'
import UserGlareCard from '../../components/user/UserGlareCard'

const UserLayananPage = () => {
  const [search, setSearch] = useState('')
  const [kategori, setKategori] = useState('')
  const [page, setPage] = useState(1)
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('newest')
  
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })
  
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  
  const isHeroInView = useInView(heroRef, { once: true })
  
  const servicesRef = useRef(null)
  const isServicesInView = useInView(servicesRef, { once: true })
  
  // Fetch layanan data
  const { data, isLoading, error } = useQuery(
    ['layanan', { page, search, kategori }],
    () => layananService.getAll({ page, limit: 12, search, kategori }),
    {
      keepPreviousData: true,
      select: (data) => data.data.data
    }
  )

  // Fetch categories
  const { data: categories } = useQuery(
    'layanan-categories',
    () => layananService.getCategories(),
    {
      select: (data) => data.data.data
    }
  )
  
  const resetFilters = () => {
    setKategori('')
    setSortBy('newest')
    setSearch('')
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount)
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

  // Service highlights dengan design yang lebih baik
  const serviceHighlights = [
    {
      icon: Camera,
      title: "Photography Excellence",
      description: "Fotografi profesional dengan teknologi terdepan dan tim berpengalaman",
      color: "from-blue-500 to-cyan-500",
      count: "500+ Projects"
    },
    {
      icon: Globe,
      title: "Digital Solutions",
      description: "Website modern, responsif, dan SEO-friendly untuk kesuksesan digital",
      color: "from-purple-500 to-pink-500",
      count: "200+ Websites"
    },
    {
      icon: Award,
      title: "Premium Quality",
      description: "Standar kualitas internasional dengan jaminan kepuasan 100%",
      color: "from-green-500 to-emerald-500",
      count: "99% Satisfaction"
    }
  ]

  // Featured categories dengan gambar dan deskripsi yang lebih baik
  const featuredCategories = [
    {
      title: 'Prewedding Photography',
      description: 'Abadikan momen romantis dengan konsep kreatif dan lokasi menawan',
      image: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg',
      icon: Heart,
      color: 'from-pink-500 to-rose-600',
      features: ['Konsep Kreatif', 'Multiple Locations', 'Professional Editing'],
      link: '/pengguna/layanan/prewedding'
    },
    {
      title: 'Product Photography',
      description: 'Perspektif aerial yang spektakuler dengan teknologi product terdepan',
      image: 'https://images.pexels.com/photos/1032650/pexels-photo-1032650.jpeg',
      icon: Monitor,
      color: 'from-blue-500 to-cyan-600',
      features: ['4K Resolution', 'Certified Pilots', 'Weather Adaptive'],
      link: '/pengguna/layanan/product'
    },
    {
      title: 'Website Development',
      description: 'Solusi digital modern untuk mengembangkan bisnis ke tingkat selanjutnya',
      image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg',
      icon: Code,
      color: 'from-purple-500 to-indigo-600',
      features: ['Responsive Design', 'SEO Optimized', 'Fast Loading'],
      link: '/pengguna/layanan/website'
    },
    {
      title: 'Graduation Photography',
      description: 'Dokumentasi momen kelulusan yang berkesan dengan sentuhan profesional',
      image: 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg',
      icon: Award,
      color: 'from-green-500 to-emerald-600',
      features: ['Family Sessions', 'Individual Shots', 'Premium Albums'],
      link: '/pengguna/layanan/graduation'
    },
    {
      title: 'Corporate Event',
      description: 'Dokumentasi acara korporat dengan standar profesional tinggi',
      image: 'https://images.pexels.com/photos/2566581/pexels-photo-2566581.jpeg',
      icon: Users,
      color: 'from-orange-500 to-red-600',
      features: ['Live Coverage', 'Team Photography', 'Event Highlights'],
      link: '/pengguna/layanan/corporate_event'
    },
    {
      title: 'Event',
      description: 'Storytelling visual yang mendalam untuk mengabadikan cerita penting',
      image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg',
      icon: Palette,
      color: 'from-teal-500 to-green-600',
      features: ['Visual Storytelling', 'Cinematic Style', 'Narrative Focus'],
      link: '/pengguna/layanan/event'
    }
  ]

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Hero Section dengan Parallax dan Glassmorphism */}
      <section ref={heroRef} className="relative min-h-screen overflow-hidden">
        {/* Background dengan Parallax */}
        <motion.div 
          className="absolute inset-0"
          style={{ y: heroY }}
        >
          <img 
            src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
            alt="Hero Background"
            className="w-full h-full object-cover scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 via-indigo-900/60 to-purple-900/70" />
        </motion.div>

        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full opacity-30"
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 100 - 50, 0],
                opacity: [0.3, 0.8, 0.3],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: Math.random() * 8 + 5,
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
        
        <motion.div 
          className="relative z-30 flex items-center min-h-screen"
          style={{ opacity: heroOpacity }}
        >
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="text-center text-white max-w-6xl mx-auto"
            >
              {/* Premium badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isHeroInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8 shadow-2xl"
              >
                <Sparkles className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="text-lg font-semibold">Premium Creative Services</span>
                <div className="ml-4 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full text-black text-sm font-bold">
                  NEW
                </div>
              </motion.div>

              <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
                <UserBlurText 
                  text="Layanan Kreatif" 
                  className="bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent block"
                  blurAmount={10} 
                  duration={1.5} 
                />
                <motion.span
                  initial={{ opacity: 0, y: 50 }}
                  animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="block text-5xl md:text-7xl bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent"
                >
                  Terdepan
                </motion.span>
              </h1>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1 }}
                className="text-2xl md:text-3xl text-blue-100 max-w-5xl mx-auto mb-12 leading-relaxed font-light"
              >
                Dari fotografi yang memukau hingga website yang revolusioner, 
                <span className="font-semibold text-yellow-300"> kami menghadirkan solusi kreatif </span>
                yang mengubah visi Anda menjadi kenyataan yang luar biasa
              </motion.p>

              {/* Service highlights dengan animasi */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.2 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12"
              >
                {serviceHighlights.map((highlight, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05, y: -10 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-500"
                  >
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${highlight.color} flex items-center justify-center mb-4 mx-auto shadow-lg`}>
                      <highlight.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-bold text-xl mb-2">{highlight.title}</h3>
                    <p className="text-blue-100 text-sm mb-3 leading-relaxed">{highlight.description}</p>
                    <div className="text-yellow-300 font-semibold text-sm">{highlight.count}</div>
                  </motion.div>
                ))}
              </motion.div>
              
              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isHeroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.4 }}
                className="flex flex-col sm:flex-row gap-6 justify-center items-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 25px 50px rgba(255,255,255,0.3)" }}
                  whileTap={{ scale: 0.95 }}
                  className="group px-10 py-5 bg-white text-blue-600 rounded-full font-bold text-xl shadow-2xl hover:shadow-white/30 transition-all duration-300"
                  onClick={() => document.getElementById('services-section').scrollIntoView({ behavior: 'smooth' })}
                >
                  <Target className="w-6 h-6 mr-3 inline group-hover:rotate-12 transition-transform" />
                  Jelajahi Layanan
                  <ArrowRight className="w-6 h-6 ml-3 inline group-hover:translate-x-2 transition-transform" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group px-10 py-5 bg-transparent border-2 border-white text-white rounded-full font-semibold text-xl hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                >
                  <Play className="w-6 h-6 mr-3 inline fill-white group-hover:scale-110 transition-transform" />
                  Tonton Demo
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
        
        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-40"
        >
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <motion.div
              animate={{ y: [0, 16, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1 h-3 bg-white rounded-full mt-2"
            />
          </div>
        </motion.div>
      </section>
      
      {/* Advanced Filters dengan Glassmorphism */}
      <section className="py-12 relative -mt-24 z-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-2xl rounded-3xl overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col space-y-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
                        <Input
                          type="text"
                          placeholder="Cari layanan impian Anda..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="pl-16 h-16 rounded-2xl border-gray-200 focus:border-blue-400 focus:ring-blue-200 text-lg bg-white/50 backdrop-blur-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <Button
                        variant="outline"
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center h-16 px-8 rounded-2xl border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                      >
                        <Sliders className="w-5 h-5 mr-3" />
                        Filter Advanced
                        <ChevronDown className={`w-5 h-5 ml-3 transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} />
                      </Button>
                      
                      <div className="border-r border-gray-300 h-12 hidden lg:block"></div>
                      
                      <div className="hidden lg:flex items-center space-x-2">
                        <Button
                          variant={viewMode === 'grid' ? 'default' : 'ghost'}
                          size="icon"
                          onClick={() => setViewMode('grid')}
                          className="h-16 w-16 rounded-2xl"
                        >
                          <Grid className="w-6 h-6" />
                        </Button>
                        <Button
                          variant={viewMode === 'list' ? 'default' : 'ghost'}
                          size="icon"
                          onClick={() => setViewMode('list')}
                          className="h-16 w-16 rounded-2xl"
                        >
                          <List className="w-6 h-6" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Advanced Filters */}
                  {showFilters && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-6 border-t border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Kategori Layanan
                          </label>
                          <Select
                            value={kategori}
                            onChange={(e) => setKategori(e.target.value)}
                            className="h-12 rounded-xl bg-white/50 backdrop-blur-sm"
                          >
                            <option value="">Semua Kategori</option>
                            {categories?.map((cat) => (
                              <option key={cat.value} value={cat.value}>
                                {cat.label}
                              </option>
                            ))}
                          </Select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Urutkan Berdasarkan
                          </label>
                          <Select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="h-12 rounded-xl bg-white/50 backdrop-blur-sm"
                          >
                            <option value="newest">Terbaru</option>
                            <option value="price_low">Harga: Rendah ke Tinggi</option>
                            <option value="price_high">Harga: Tinggi ke Rendah</option>
                            <option value="popular">Paling Populer</option>
                            <option value="rating">Rating Tertinggi</option>
                          </Select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Rentang Harga
                          </label>
                          <Select className="h-12 rounded-xl bg-white/50 backdrop-blur-sm">
                            <option value="">Semua Harga</option>
                            <option value="0-1000000">Di bawah 1 Juta</option>
                            <option value="1000000-5000000">1 - 5 Juta</option>
                            <option value="5000000-10000000">5 - 10 Juta</option>
                            <option value="10000000+">Di atas 10 Juta</option>
                          </Select>
                        </div>
                        
                        <div className="flex items-end">
                          <Button 
                            variant="outline" 
                            onClick={resetFilters}
                            className="flex items-center h-12 px-6 rounded-xl hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-300 w-full bg-white/50 backdrop-blur-sm"
                          >
                            <RefreshCw className="w-5 h-5 mr-2" />
                            Reset Filter
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Featured Categories Section */}
      <section className="py-24 relative overflow-hidden" id="services-section">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-blue-50/50 to-indigo-50/50"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-8 shadow-lg"
              >
                <Award className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Kategori Layanan Premium</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent mb-8">
                Eksplorasi Layanan
                <span className="block">Terbaik Kami</span>
              </h2>
              <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Temukan berbagai kategori layanan profesional yang dirancang khusus untuk mewujudkan visi kreatif dan kebutuhan digital Anda
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCategories.map((category, index) => (
              <UserScrollReveal
                key={index}
                delay={0.1 * index}
              >
                <UserGlareCard className="group h-full">
                  <motion.div
                    whileHover={{ y: -15, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="bg-white/70 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 h-full border border-white/20"
                  >
                    {/* Image header dengan overlay yang lebih artistik */}
                    <div className="relative h-64 overflow-hidden">
                      <motion.img 
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.8 }}
                        src={category.image} 
                        alt={category.title}
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Gradient overlay dengan hover effect */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                      
                      {/* Icon floating badge */}
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className={`absolute top-6 left-6 w-16 h-16 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center shadow-xl backdrop-blur-sm border border-white/20`}
                      >
                        <category.icon className="w-8 h-8 text-white" />
                      </motion.div>
                      
                      {/* Category badge */}
                      <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                        <span className="text-sm font-bold text-gray-800">{category.title.split(' ')[0]}</span>
                      </div>

                      {/* Hover overlay dengan CTA */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                        <motion.a
                          href={category.link}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="px-8 py-3 bg-white text-gray-900 rounded-full font-bold shadow-xl hover:shadow-2xl transition-all duration-300"
                        >
                          <Eye className="w-5 h-5 mr-2 inline" />
                          Lihat Detail
                        </motion.a>
                      </div>
                    </div>
                    
                    <div className="p-8">
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all duration-500">
                        {category.title}
                      </h3>
                      
                      <p className="text-gray-600 mb-6 leading-relaxed">
                        {category.description}
                      </p>

                      {/* Features dengan icon */}
                      <div className="space-y-3 mb-8">
                        {category.features.map((feature, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            viewport={{ once: true }}
                            className="flex items-center text-sm text-gray-600"
                          >
                            <CheckCircle className={`w-4 h-4 mr-3 bg-gradient-to-r ${category.color} text-white rounded-full p-0.5`} />
                            <span className="font-medium">{feature}</span>
                          </motion.div>
                        ))}
                      </div>
                      
                      <a 
                        href={category.link}
                        className="group/link inline-flex items-center text-blue-600 hover:text-purple-600 font-bold text-lg transition-colors duration-300"
                      >
                        Jelajahi Layanan
                        <ArrowRight className="w-5 h-5 ml-2 group-hover/link:translate-x-2 transition-transform duration-300" />
                      </a>
                    </div>
                  </motion.div>
                </UserGlareCard>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section ref={servicesRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-purple-50/30 to-pink-50/30"></div>
        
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
                <Palette className="w-5 h-5 mr-2" />
                <span className="font-semibold">Semua Layanan</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-pink-900 bg-clip-text text-transparent mb-4">
                Koleksi Lengkap Layanan
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Jelajahi seluruh rangkaian layanan premium kami yang dirancang untuk setiap kebutuhan kreatif Anda
              </p>
            </div>
          </UserScrollReveal>

          {isLoading ? (
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              : "space-y-8"
            }>
              {[...Array(12)].map((_, i) => (
                viewMode === 'grid' ? (
                  <div key={i} className="bg-white/60 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl animate-pulse">
                    <Skeleton className="h-64 w-full" />
                    <div className="p-8 space-y-4">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-12 w-full mt-6" />
                    </div>
                  </div>
                ) : (
                  <Card key={i} className="overflow-hidden rounded-3xl bg-white/60 backdrop-blur-lg animate-pulse">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        <Skeleton className="h-64 md:h-auto md:w-80" />
                        <div className="p-8 space-y-4 flex-1">
                          <Skeleton className="h-8 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-4 w-full" />
                          <div className="flex justify-end mt-6">
                            <Skeleton className="h-12 w-40" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <div className="bg-red-50/80 backdrop-blur-lg border border-red-200 rounded-3xl p-12 max-w-lg mx-auto shadow-xl">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <X className="w-10 h-10 text-red-500" />
                </div>
                <h3 className="text-2xl font-bold text-red-800 mb-4">Gagal Memuat Data</h3>
                <p className="text-red-600 mb-6">Terjadi kesalahan saat memuat layanan. Silakan coba lagi nanti.</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Coba Lagi
                </Button>
              </div>
            </div>
          ) : data?.layanan?.length === 0 ? (
            <div className="text-center py-16">
              <Card className="max-w-lg mx-auto bg-white/60 backdrop-blur-lg border-0 shadow-xl rounded-3xl">
                <CardContent className="p-12 text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Search className="w-12 h-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Tidak Ada Layanan Ditemukan
                  </h3>
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    Coba ubah filter atau kata kunci pencarian Anda untuk menemukan layanan yang sesuai dengan kebutuhan
                  </p>
                  <Button 
                    onClick={resetFilters} 
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Reset Filter
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              {/* Results header */}
              <div className="mb-10 flex items-center justify-between bg-white/60 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center space-x-6"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full animate-pulse"></div>
                    <p className="text-gray-700 font-semibold text-lg">
                      Menampilkan <span className="text-blue-600 font-bold">{data.layanan.length}</span> dari <span className="text-blue-600 font-bold">{data.pagination?.total_items || 0}</span> layanan
                    </p>
                  </div>
                  
                  {kategori && (
                    <div className="flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold shadow-sm">
                      <Tag className="w-4 h-4 mr-2" />
                      {getCategoryLabel(kategori)}
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setKategori('')}
                        className="ml-3 hover:bg-blue-200 rounded-full p-1 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </motion.button>
                    </div>
                  )}
                </motion.div>
                
                <div className="flex items-center space-x-3 lg:hidden">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                    className="h-12 w-12 rounded-xl"
                  >
                    <Grid className="w-5 h-5" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    className="h-12 w-12 rounded-xl"
                  >
                    <List className="w-5 h-5" />
                  </Button>
                </div>
              </div>
              
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {data?.layanan?.map((layanan, index) => (
                    <UserScrollReveal
                      key={layanan.id}
                      delay={0.05 * (index % 12)}
                    >
                      <UserGlareCard className="h-full">
                        <UserServiceCard service={layanan} />
                      </UserGlareCard>
                    </UserScrollReveal>
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  {data?.layanan?.map((layanan, index) => (
                    <UserScrollReveal
                      key={layanan.id}
                      delay={0.05 * (index % 12)}
                    >
                      <UserGlareCard className="overflow-hidden hover:shadow-2xl transition-all duration-500 rounded-3xl">
                        <CardContent className="p-0 bg-white/60 backdrop-blur-lg border border-white/20">
                          <div className="flex flex-col lg:flex-row">
                            <div className="lg:w-96 h-64 lg:h-auto relative overflow-hidden">
                              {layanan.media_url ? (
                                <motion.img 
                                  whileHover={{ scale: 1.1 }}
                                  transition={{ duration: 0.6 }}
                                  src={layanan.media_url} 
                                  alt={layanan.nama_layanan}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-400 via-purple-500 to-indigo-600 flex items-center justify-center">
                                  <Camera className="w-16 h-16 text-white opacity-80" />
                                </div>
                              )}
                              
                              {layanan.unggulan && (
                                <div className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-sm px-3 py-1.5 rounded-full flex items-center font-semibold shadow-lg">
                                  <Star className="w-4 h-4 mr-1 fill-current" />
                                  Unggulan
                                </div>
                              )}
                            </div>
                            
                            <div className="p-8 lg:p-12 flex-1 flex flex-col">
                              <div className="flex items-start justify-between mb-6">
                                <div className="flex-1">
                                  <h3 className="text-3xl font-bold text-gray-900 mb-4 hover:text-transparent hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 hover:bg-clip-text transition-all duration-500">
                                    {layanan.nama_layanan}
                                  </h3>
                                  <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                                    <Tag className="w-4 h-4 mr-2" />
                                    {getCategoryLabel(layanan.kategori)}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-8 mb-6 text-sm text-gray-500">
                                <div className="flex items-center">
                                  <Clock className="w-5 h-5 mr-2 text-blue-500" />
                                  <span className="font-medium">{layanan.durasi_pengerjaan}</span>
                                </div>
                                <div className="flex items-center">
                                  <CreditCard className="w-5 h-5 mr-2 text-green-500" />
                                  <span className="font-bold text-green-600 text-lg">{formatCurrency(layanan.harga_minimal)}</span>
                                </div>
                              </div>
                              
                              <p className="text-gray-600 mb-8 line-clamp-3 leading-relaxed text-lg flex-1">
                                {layanan.deskripsi || 'Layanan profesional dengan standar kualitas tinggi dan hasil yang memukau untuk memenuhi kebutuhan kreatif Anda.'}
                              </p>
                              
                              <div className="flex justify-end items-center mt-auto">
                                <a href={`/pengguna/layanan/${layanan.slug}`}>
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="group px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-indigo-600 hover:to-purple-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                                  >
                                    Lihat Detail
                                    <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-2 transition-transform" />
                                  </motion.button>
                                </a>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </UserGlareCard>
                    </UserScrollReveal>
                  ))}
                </div>
              )}
              
              {/* Pagination dengan design modern */}
              {data?.pagination && data.pagination.total_pages > 1 && (
                <motion.div 
                  className="flex justify-center mt-20"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="flex items-center space-x-3 bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl p-3 border border-white/20">
                    <Button
                      variant="ghost"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="group h-12 px-6 rounded-xl disabled:opacity-50 hover:bg-blue-50"
                    >
                      <ChevronLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                      Sebelumnya
                    </Button>
                    
                    <div className="flex items-center space-x-2">
                      {[...Array(Math.min(data.pagination.total_pages, 7))].map((_, i) => {
                        let pageNum
                        if (data.pagination.total_pages <= 7) {
                          pageNum = i + 1
                        } else {
                          if (page <= 4) {
                            pageNum = i + 1
                          } else if (page >= data.pagination.total_pages - 3) {
                            pageNum = data.pagination.total_pages - 6 + i
                          } else {
                            pageNum = page - 3 + i
                          }
                        }
                        
                        return (
                          <motion.button
                            key={i}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setPage(pageNum)}
                            className={`w-12 h-12 rounded-xl font-bold transition-all duration-300 ${
                              page === pageNum 
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' 
                                : 'hover:bg-blue-50 text-gray-700'
                            }`}
                          >
                            {pageNum}
                          </motion.button>
                        )
                      })}
                    </div>
                    
                    <Button
                      variant="ghost"
                      onClick={() => setPage(page + 1)}
                      disabled={page === data.pagination.total_pages}
                      className="group h-12 px-6 rounded-xl disabled:opacity-50 hover:bg-blue-50"
                    >
                      Selanjutnya
                      <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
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

        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white rounded-full opacity-20"
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 50 - 25, 0],
                opacity: [0.2, 0.8, 0.2],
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

        <div className="container mx-auto px-4 relative z-10">
          <UserScrollReveal>
            <div className="max-w-5xl mx-auto text-center text-white">
              <motion.h2
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                viewport={{ once: true }}
                className="text-5xl md:text-7xl font-bold mb-8 leading-tight"
              >
                Siap Memulai
                <span className="block bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent">
                  Proyek Impian?
                </span>
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-2xl md:text-3xl text-blue-100 mb-12 leading-relaxed max-w-4xl mx-auto"
              >
                Bergabunglah dengan <span className="font-bold text-yellow-300">100+ klien bahagia</span> yang telah mempercayakan visi kreatif mereka kepada kami. 
                Dapatkan konsultasi gratis dan wujudkan ide terbaik Anda bersama tim profesional MKVI.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.4 }}
                viewport={{ once: true }}
                className="flex flex-col sm:flex-row gap-8 justify-center items-center"
              >
                <motion.a
                  href="/pengguna/pemesanan"
                  whileHover={{ scale: 1.05, boxShadow: "0 25px 50px rgba(255, 255, 255, 0.3)" }}
                  whileTap={{ scale: 0.95 }}
                  className="group px-12 py-5 bg-white text-blue-600 font-bold text-xl rounded-full shadow-2xl hover:shadow-white/30 transition-all duration-300"
                >
                  <Zap className="w-6 h-6 mr-3 inline group-hover:text-yellow-500 transition-colors" />
                  Mulai Proyek Sekarang
                </motion.a>
                
                <motion.a
                  href="/pengguna/bantuan"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-12 py-5 bg-transparent border-2 border-white text-white font-semibold text-xl rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                >
                  Konsultasi Gratis
                </motion.a>
              </motion.div>

              {/* Trust indicators dengan design yang lebih baik */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.6 }}
                viewport={{ once: true }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto"
              >
                {[
                  { icon: CheckCircle, text: "Konsultasi Gratis", color: "text-green-400" },
                  { icon: Shield, text: "Garansi Kepuasan", color: "text-blue-400" },
                  { icon: Users, text: "Tim Profesional", color: "text-purple-400" },
                  { icon: Heart, text: "Support 24/7", color: "text-pink-400" }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="flex flex-col items-center p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
                  >
                    <item.icon className={`w-8 h-8 ${item.color} mb-2`} />
                    <span className="font-semibold text-blue-200 text-center">{item.text}</span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </UserScrollReveal>
        </div>
      </section>
    </div>
  )
}

export default UserLayananPage