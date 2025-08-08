import React, { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { 
  Calendar, Award, Users, Camera, Monitor, MapPin, Star, Heart, Zap, 
  Sparkles, Lightbulb, Rocket, ExternalLink, Clock, CheckCircle, History,
  TrendingUp, Target, Globe, Briefcase, Code, Palette
} from 'lucide-react'
import UserScrollReveal from '../../components/user/UserScrollReveal'
import UserBlurText from '../../components/user/UserBlurText'
import UserTimelineAnimation from '../../components/user/UserTimelineAnimation'
import UserTextTrail from '../../components/user/UserTextTrail'

const UserSejarahPage = () => {
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%'])
  
  const headerRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true })
  
  const storyRef = useRef(null)
  const isStoryInView = useInView(storyRef, { once: true })
  
  const timelineRef = useRef(null)
  const isTimelineInView = useInView(timelineRef, { once: true })
  
  const teamRef = useRef(null)
  const isTeamInView = useInView(teamRef, { once: true })
  
  const valuesRef = useRef(null)
  const isValuesInView = useInView(valuesRef, { once: true })
  
  // Timeline data dengan design yang lebih menarik
  const timeline = [
    {
      year: 2023,
      title: 'Awal Mula Perjalanan',
      description: 'MKVI didirikan oleh sekelompok fotografer muda yang memiliki passion dalam bidang fotografi dan desain website dengan visi menciptakan karya yang menginspirasi.',
      icon: Rocket,
      color: 'from-blue-500 to-cyan-500',
      achievements: ['Tim 5 orang profesional', 'Studio pertama di Cikarang', 'Peralatan profesional lengkap']
    },
    {
      year: 2023,
      title: 'Ekspansi Digital',
      description: 'Mulai menawarkan layanan pembuatan website untuk melengkapi layanan fotografi yang sudah ada, menciptakan solusi kreatif yang komprehensif.',
      icon: Monitor,
      color: 'from-purple-500 to-pink-500',
      achievements: ['15+ website diluncurkan', 'Partnership dengan developer', 'Teknologi terdepan']
    },
    {
      year: 2023,
      title: 'Pembukaan Studio Baru',
      description: 'Membuka studio yang lebih besar dan modern di Cikarang dengan fasilitas lengkap untuk memenuhi kebutuhan klien yang semakin beragam.',
      icon: MapPin,
      color: 'from-green-500 to-emerald-500',
      achievements: ['Studio 200m² modern', 'Peralatan product terbaru', 'Ruang meeting eksklusif']
    },
    {
      year: 2024,
      title: 'Ekspansi Tim Kreatif',
      description: 'Memperbesar tim dengan menambahkan lebih banyak fotografer profesional dan web developer untuk meningkatkan kualitas layanan.',
      icon: Users,
      color: 'from-orange-500 to-red-500',
      achievements: ['Tim 15+ profesional', 'Spesialisasi beragam', 'Training berkelanjutan']
    },
    {
      year: 2024,
      title: 'Inovasi & Teknologi',
      description: 'Mengadopsi teknologi terbaru dalam fotografi dan pengembangan website untuk meningkatkan kualitas layanan dan kepuasan klien.',
      icon: Star,
      color: 'from-yellow-500 to-orange-500',
      achievements: ['AI-powered editing', 'Cloud storage unlimited', 'Mobile app development']
    },
    {
      year: 2025,
      title: 'Pencapaian Gemilang',
      description: 'Meraih berbagai penghargaan dan pengakuan sebagai penyedia jasa kreatif terdepan dengan lebih dari 500 proyek sukses.',
      icon: Award,
      color: 'from-indigo-500 to-purple-500',
      achievements: ['500+ proyek selesai', '50+ penghargaan', 'Ekspansi ke 5 kota']
    }
  ]
  
  // Team members data dengan design premium
  const teamMembers = [
    {
      id: 1,
      name: 'Budi Santoso',
      role: 'Founder & Lead Photographer',
      image: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
      bio: 'Budi memiliki pengalaman lebih dari 10 tahun dalam dunia fotografi. Spesialisasi dalam wedding dan prewedding photography dengan sentuhan artistik yang unik.',
      specialties: ['Wedding Photography', 'Portrait', 'Commercial'],
      social: {
        instagram: '#',
        linkedin: '#',
        portfolio: '#'
      }
    },
    {
      id: 2,
      name: 'Rina Wijaya',
      role: 'Creative Director',
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      bio: 'Rina adalah seorang creative director dengan latar belakang desain grafis. Ia bertanggung jawab atas konsep visual untuk setiap proyek dengan pendekatan yang inovatif.',
      specialties: ['Visual Design', 'Brand Identity', 'Art Direction'],
      social: {
        instagram: '#',
        linkedin: '#',
        portfolio: '#'
      }
    },
    {
      id: 3,
      name: 'Dimas Prayoga',
      role: 'Lead Web Developer',
      image: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg',
      bio: 'Dimas adalah web developer berpengalaman yang fokus pada pengembangan website dengan teknologi terkini dan performa optimal.',
      specialties: ['Full-Stack Development', 'UI/UX Design', 'Mobile Apps'],
      social: {
        instagram: '#',
        linkedin: '#',
        portfolio: '#'
      }
    },
    {
      id: 4,
      name: 'Sari Indah',
      role: 'Marketing Manager',
      image: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg',
      bio: 'Sari mengelola strategi pemasaran dan hubungan dengan klien untuk memastikan kepuasan pelanggan dan pertumbuhan bisnis yang berkelanjutan.',
      specialties: ['Digital Marketing', 'Client Relations', 'Brand Strategy'],
      social: {
        instagram: '#',
        linkedin: '#',
        portfolio: '#'
      }
    }
  ]
  
  // Company values dengan design modern
  const values = [
    {
      id: 1,
      title: 'Kreativitas Tanpa Batas',
      description: 'Kami selalu berinovasi dan mencari pendekatan kreatif dalam setiap proyek untuk menghasilkan karya yang unik dan memukau.',
      icon: Lightbulb,
      color: 'from-yellow-500 to-orange-500',
      stats: '500+ Ide Kreatif'
    },
    {
      id: 2,
      title: 'Kualitas Premium',
      description: 'Kami berkomitmen untuk memberikan hasil dengan kualitas terbaik tanpa kompromi menggunakan teknologi dan peralatan terdepan.',
      icon: Award,
      color: 'from-blue-500 to-indigo-500',
      stats: '98% Kepuasan Klien'
    },
    {
      id: 3,
      title: 'Profesionalisme Tinggi',
      description: 'Kami bekerja dengan standar profesional tinggi dan menghargai setiap detail untuk memberikan pengalaman terbaik bagi klien.',
      icon: Users,
      color: 'from-green-500 to-emerald-500',
      stats: '15+ Tim Ahli'
    },
    {
      id: 4,
      title: 'Kepuasan Klien Utama',
      description: 'Kepuasan klien adalah prioritas utama kami dalam setiap proyek yang kami kerjakan dengan pendekatan personal dan profesional.',
      icon: Heart,
      color: 'from-pink-500 to-rose-500',
      stats: '24/7 Support'
    }
  ]

  // Statistics data
  const statistics = [
    { number: '500+', label: 'Proyek Selesai', icon: CheckCircle, color: 'from-blue-500 to-cyan-500' },
    { number: '98%', label: 'Kepuasan Klien', icon: Heart, color: 'from-pink-500 to-rose-500' },
    { number: '50+', label: 'Penghargaan', icon: Award, color: 'from-yellow-500 to-orange-500' },
    { number: '8+', label: 'Tahun Pengalaman', icon: Clock, color: 'from-purple-500 to-indigo-500' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
            animate={{
              y: [0, -200, 0],
              x: [0, Math.random() * 100 - 50, 0],
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 2, 1],
            }}
            transition={{
              duration: Math.random() * 12 + 8,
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

      {/* Hero Section dengan Parallax Modern */}
      <section ref={headerRef} className="relative min-h-screen overflow-hidden">
        <motion.div 
          className="absolute inset-0 z-0"
          style={{ y }}
        >
          <img 
            src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg"
            alt="Our History Hero"
            className="w-full h-full object-cover scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 via-blue-900/70 to-purple-900/80" />
        </motion.div>

        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white/20 rounded-full"
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 50 - 25, 0],
                opacity: [0.2, 0.8, 0.2],
                scale: [1, 1.5, 1],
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
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/10 backdrop-blur-lg border border-white/20 mb-8 shadow-2xl"
              >
                <History className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="text-lg font-semibold">Perjalanan Kami</span>
                <div className="ml-4 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full text-black text-sm font-bold">
                  8+ Tahun
                </div>
              </motion.div>

              <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
                <UserBlurText 
                  text="Sejarah" 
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
                  Inspiratif
                </motion.span>
              </h1>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1 }}
                className="text-2xl md:text-3xl text-blue-100 max-w-4xl mx-auto mb-12 leading-relaxed font-light"
              >
                <UserTextTrail 
                  text="Perjalanan membangun MKVI sebagai penyedia layanan fotografi dan pengembangan website terpercaya dengan dedikasi dan inovasi berkelanjutan"
                  delay={0.02}
                  tag="span"
                />
              </motion.p>

              {/* Statistics */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 1.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
              >
                {statistics.map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg"
                  >
                    <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-3xl font-bold text-yellow-300 mb-2">{stat.number}</div>
                    <div className="text-blue-100 text-sm font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Our Story Section dengan Glassmorphism */}
      <section ref={storyRef} className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <UserScrollReveal direction="left">
              <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20">
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white mb-8 shadow-lg"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Kisah Kami</span>
                </motion.div>

                <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-900 bg-clip-text text-transparent mb-8 relative inline-block">
                  Perjalanan Menuju Keunggulan
                  <motion.span 
                    className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={isStoryInView ? { width: "100%" } : {}}
                    transition={{ delay: 0.5, duration: 0.8 }}
                  />
                </h2>
                
                <div className="space-y-6 text-gray-700 text-lg leading-relaxed">
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    viewport={{ once: true }}
                  >
                    <strong className="text-blue-600">Myer Kreatif Vision Vibes (MKVi)</strong> didirikan pada tanggal 28 Januari 
                    2023 oleh sekelompok profesional di industri kreatif yang memiliki 
                    visi bersama untuk menghadirkan layanan kreatif yang inovatif dan 
                    terpercaya dengan standar internasional.
                  </motion.p>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    viewport={{ once: true }}
                  >
                    Berlokasi strategis di <strong className="text-purple-600">Bekasi, Jawa Barat</strong>, MKVi resmi diresmikan 
                    pada tanggal 24 Februari 2024 di studio modern kami yang terletak di 
                    Jl. Melati II blok E16 RT 010 RW 008, Perum. Telaga Murni, dengan 
                    fasilitas lengkap dan teknologi terdepan.
                  </motion.p>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    viewport={{ once: true }}
                  >
                    MKVi beroperasi secara komersil dan independen dengan asas <strong className="text-green-600">"Unity 
                    of Objective"</strong> atau kesatuan tujuan bersama, untuk membentuk perusahaan 
                    kreatif yang dapat diandalkan dan profesional dalam memenuhi kebutuhan 
                    pasar yang terus berkembang.
                  </motion.p>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    viewport={{ once: true }}
                  >
                    Dengan fokus pada <strong className="text-orange-600">ekonomi kreatif</strong>, MKVi menawarkan solusi komprehensif 
                    mulai dari fotografi profesional, videografi berkualitas tinggi, 
                    desain grafis inovatif, hingga pengembangan website modern yang 
                    responsif dan user-friendly.
                  </motion.p>
                </div>

                {/* Key highlights */}
                <div className="mt-8 grid grid-cols-2 gap-4">
                  {[
                    { icon: Calendar, label: 'Didirikan', value: '2023' },
                    { icon: MapPin, label: 'Lokasi', value: 'Bekasi' },
                    { icon: Users, label: 'Tim Ahli', value: '15+' },
                    { icon: Target, label: 'Proyek', value: '500+' }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1 + index * 0.1 }}
                      viewport={{ once: true }}
                      whileHover={{ scale: 1.05 }}
                      className="bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-100"
                    >
                      <item.icon className="w-6 h-6 text-blue-600 mb-2" />
                      <div className="text-sm text-gray-600">{item.label}</div>
                      <div className="text-xl font-bold text-gray-900">{item.value}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </UserScrollReveal>
            
            <UserScrollReveal direction="right" delay={0.2}>
              <div className="relative">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-6">
                    <motion.div 
                      whileHover={{ y: -10, scale: 1.02 }}
                      className="overflow-hidden rounded-2xl shadow-2xl"
                    >
                      <img 
                        src="https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg" 
                        alt="Team working" 
                        className="h-48 w-full object-cover transition-transform duration-700 hover:scale-110"
                      />
                    </motion.div>
                    <motion.div 
                      whileHover={{ y: -10, scale: 1.02 }}
                      className="overflow-hidden rounded-2xl shadow-2xl"
                    >
                      <img 
                        src="https://images.pexels.com/photos/3182777/pexels-photo-3182777.jpeg" 
                        alt="Office" 
                        className="h-72 w-full object-cover transition-transform duration-700 hover:scale-110"
                      />
                    </motion.div>
                  </div>
                  <div className="space-y-6 mt-12">
                    <motion.div 
                      whileHover={{ y: -10, scale: 1.02 }}
                      className="overflow-hidden rounded-2xl shadow-2xl"
                    >
                      <img 
                        src="https://images.pexels.com/photos/3182781/pexels-photo-3182781.jpeg" 
                        alt="Photography session" 
                        className="h-72 w-full object-cover transition-transform duration-700 hover:scale-110"
                      />
                    </motion.div>
                    <motion.div 
                      whileHover={{ y: -10, scale: 1.02 }}
                      className="overflow-hidden rounded-2xl shadow-2xl"
                    >
                      <img 
                        src="https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg" 
                        alt="Team meeting" 
                        className="h-48 w-full object-cover transition-transform duration-700 hover:scale-110"
                      />
                    </motion.div>
                  </div>
                </div>
                
                {/* Decorative elements */}
                <motion.div 
                  className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full -z-10 backdrop-blur-sm"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, 0]
                  }}
                  transition={{ 
                    duration: 8, 
                    repeat: Infinity,
                    ease: "easeInOut" 
                  }}
                />
                <motion.div 
                  className="absolute -bottom-8 -right-8 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-orange-400/20 rounded-full -z-10 backdrop-blur-sm"
                  animate={{ 
                    scale: [1, 1.3, 1],
                    rotate: [0, -10, 0]
                  }}
                  transition={{ 
                    duration: 10, 
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1
                  }}
                />
              </div>
            </UserScrollReveal>
          </div>
        </div>
      </section>
      
      {/* Timeline Section dengan Design Premium */}
      <section ref={timelineRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900"></div>
        
        {/* Animated background pattern */}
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
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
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
                <Clock className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Perjalanan Waktu</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
                Milestone
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Bersejarah
                </span>
              </h2>
              <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Setiap langkah dalam perjalanan kami menuju keunggulan dan inovasi berkelanjutan
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="relative max-w-6xl mx-auto">
            {/* Timeline line */}
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: '100%' }}
              transition={{ duration: 2, ease: "easeInOut" }}
              viewport={{ once: true }}
              className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-yellow-400 via-orange-400 to-red-400 rounded-full"
            />
            
            {/* Timeline items */}
            <div className="space-y-24">
              {timeline.map((item, index) => (
                <motion.div
                  key={`${item.year}-${index}`}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.2, duration: 0.8 }}
                  viewport={{ once: true }}
                  className={`flex items-center ${
                    index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  {/* Content */}
                  <div className={`w-5/12 ${index % 2 === 0 ? 'text-right pr-12' : 'text-left pl-12'}`}>
                    <motion.div
                      whileHover={{ scale: 1.02, y: -5 }}
                      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        transition={{ delay: 0.3 + index * 0.2, duration: 0.6 }}
                        viewport={{ once: true }}
                        className={`inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r ${item.color} text-white mb-4 shadow-lg`}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        <span className="font-bold">{item.year}</span>
                      </motion.div>
                      
                      <h3 className="text-2xl font-bold text-white mb-4">
                        {item.title}
                      </h3>
                      
                      <p className="text-gray-300 mb-6 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Achievements */}
                      <div className="space-y-2">
                        {item.achievements.map((achievement, achIndex) => (
                          <motion.div
                            key={achIndex}
                            initial={{ opacity: 0, x: index % 2 === 0 ? 20 : -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 + index * 0.2 + achIndex * 0.1 }}
                            viewport={{ once: true }}
                            className="flex items-center text-sm text-gray-400"
                          >
                            <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                            {achievement}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                  
                  {/* Center icon */}
                  <div className="w-2/12 flex justify-center">
                    <motion.div
                      initial={{ scale: 0, rotate: 0 }}
                      whileInView={{ scale: 1, rotate: 360 }}
                      transition={{ delay: 0.2 + index * 0.2, duration: 0.8, type: 'spring' }}
                      viewport={{ once: true }}
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      className={`w-16 h-16 bg-gradient-to-r ${item.color} rounded-full flex items-center justify-center z-10 shadow-2xl border-4 border-white/20`}
                    >
                      <item.icon className="w-8 h-8 text-white" />
                    </motion.div>
                  </div>
                  
                  {/* Empty space for alternating layout */}
                  <div className="w-5/12"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Team Section dengan Card Premium */}
      <section ref={teamRef} className="py-24 relative">
        <div className="container mx-auto px-4">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-8 shadow-lg"
              >
                <Users className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Tim Profesional</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-pink-900 bg-clip-text text-transparent mb-6 relative inline-block">
                Tim Kreatif Kami
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={isTeamInView ? { width: "100%" } : {}}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Bertemu dengan para ahli yang berdedikasi menciptakan karya luar biasa
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <UserScrollReveal
                key={member.id}
                delay={0.2 + index * 0.1}
              >
                <motion.div
                  whileHover={{ y: -15, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="group bg-white/70 backdrop-blur-lg rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20 h-full"
                >
                  <div className="relative h-80 overflow-hidden">
                    <img 
                      src={member.image} 
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    {/* Social links on hover */}
                    <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <div className="flex justify-center space-x-3">
                        {Object.entries(member.social).map(([platform, url]) => (
                          <motion.a
                            key={platform}
                            href={url}
                            whileHover={{ scale: 1.2 }}
                            className="w-10 h-10 bg-white/20 backdrop-blur-lg rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors border border-white/30"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </motion.a>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-8 relative">
                    {/* Decorative element */}
                    <div className="absolute -top-6 right-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-full shadow-lg transform group-hover:scale-110 transition-transform">
                      {index === 0 && <Camera className="w-5 h-5" />}
                      {index === 1 && <Palette className="w-5 h-5" />}
                      {index === 2 && <Code className="w-5 h-5" />}
                      {index === 3 && <TrendingUp className="w-5 h-5" />}
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                      {member.name}
                    </h3>
                    
                    <p className="text-purple-600 font-semibold mb-4 text-lg">
                      {member.role}
                    </p>
                    
                    <p className="text-gray-600 mb-6 leading-relaxed">
                      {member.bio}
                    </p>

                    {/* Specialties */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Keahlian</h4>
                      <div className="flex flex-wrap gap-2">
                        {member.specialties.map((specialty, specIndex) => (
                          <span
                            key={specIndex}
                            className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 rounded-full text-xs font-medium"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>
      
      {/* Company Values dengan Background Gradient */}
      <section ref={valuesRef} className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600"></div>
        
        {/* Animated background elements */}
        <motion.div 
          className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -mr-48 -mt-48"
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 10, 0]
          }}
          transition={{ 
            duration: 15, 
            repeat: Infinity,
            ease: "easeInOut" 
          }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-80 h-80 bg-white opacity-5 rounded-full -ml-40 -mb-40"
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, -10, 0]
          }}
          transition={{ 
            duration: 18, 
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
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
                className="inline-flex items-center px-8 py-4 rounded-full bg-white/20 backdrop-blur-lg border border-white/30 text-white mb-8 shadow-lg"
              >
                <Star className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Nilai-Nilai Kami</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 relative inline-block">
                Prinsip Fundamental
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-white rounded-full"
                  initial={{ width: 0 }}
                  animate={isValuesInView ? { width: "100%" } : {}}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-2xl text-blue-100 max-w-4xl mx-auto leading-relaxed">
                Nilai-nilai yang menjadi fondasi dalam setiap karya dan layanan yang kami berikan
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <UserScrollReveal
                key={value.id}
                delay={0.2 + index * 0.1}
              >
                <motion.div
                  whileHover={{ y: -15, scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 h-full border border-white/20 hover:border-white/40 transition-all duration-500 shadow-xl"
                >
                  <motion.div
                    whileHover={{ rotate: 10, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className={`w-20 h-20 bg-gradient-to-r ${value.color} rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-2xl`}
                  >
                    <value.icon className="w-10 h-10 text-white" />
                  </motion.div>
                  
                  <h3 className="text-2xl font-bold text-center mb-4 text-white">
                    {value.title}
                  </h3>
                  
                  <p className="text-blue-100 text-center mb-6 leading-relaxed">
                    {value.description}
                  </p>

                  {/* Stats */}
                  <div className="text-center">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r ${value.color} text-white font-bold text-sm shadow-lg`}>
                      {value.stats}
                    </div>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>
      
      {/* Vision & Mission Section dengan Split Design */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-gradient-to-r from-green-600 to-blue-600 text-white mb-8 shadow-lg"
              >
                <Target className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Visi & Misi</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-900 bg-clip-text text-transparent mb-6 relative inline-block">
                Arah & Tujuan Kami
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <UserScrollReveal direction="left">
              <motion.div 
                whileHover={{ y: -10, scale: 1.01 }}
                className="bg-white/70 backdrop-blur-lg p-10 rounded-3xl shadow-2xl border border-white/20 h-full"
              >
                <div className="flex items-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mr-6 shadow-lg">
                    <Rocket className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Visi Kami</h3>
                </div>
                
                <p className="text-gray-700 text-xl leading-relaxed mb-8">
                  Menjadi penyedia jasa kreatif terdepan yang dikenal karena kualitas, inovasi, dan kepuasan klien dalam bidang fotografi dan pengembangan website di Indonesia dan Asia Tenggara.
                </p>
                
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-100">
                  <p className="text-blue-800 font-semibold text-lg italic">
                    "Mengabadikan momen berharga dengan sentuhan kreatif dan teknologi terkini untuk menciptakan karya yang menginspirasi"
                  </p>
                </div>
              </motion.div>
            </UserScrollReveal>
            
            <UserScrollReveal direction="right">
              <motion.div 
                whileHover={{ y: -10, scale: 1.01 }}
                className="bg-white/70 backdrop-blur-lg p-10 rounded-3xl shadow-2xl border border-white/20 h-full"
              >
                <div className="flex items-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mr-6 shadow-lg">
                    <Lightbulb className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Misi Kami</h3>
                </div>
                
                <ul className="space-y-6 text-gray-700 text-lg">
                  {[
                    'Menyediakan layanan fotografi dan pengembangan website berkualitas tinggi dengan standar internasional',
                    'Mengutamakan kepuasan klien dalam setiap proyek melalui pendekatan personal dan profesional',
                    'Terus berinovasi mengikuti perkembangan teknologi dan tren terkini di industri kreatif',
                    'Membangun hubungan jangka panjang dengan klien melalui layanan yang konsisten dan terpercaya',
                    'Berkontribusi pada pengembangan ekonomi kreatif Indonesia melalui karya-karya berkualitas'
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="flex items-start"
                    >
                      <span className="text-purple-600 mr-3 text-2xl">•</span>
                      <span className="leading-relaxed">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </UserScrollReveal>
          </div>
        </div>
      </section>
      
      {/* Milestones Section dengan Modern Cards */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30 relative">
        <div className="container mx-auto px-4">
          <UserScrollReveal>
            <div className="text-center mb-20">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="inline-flex items-center px-8 py-4 rounded-full bg-gradient-to-r from-orange-600 to-red-600 text-white mb-8 shadow-lg"
              >
                <TrendingUp className="w-6 h-6 mr-3" />
                <span className="font-semibold text-lg">Pencapaian Penting</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-orange-800 to-red-900 bg-clip-text text-transparent mb-6 relative inline-block">
                Milestone Bersejarah
                <motion.span 
                  className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </h2>
              
              <p className="text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Pencapaian-pencapaian penting yang menandai perjalanan kami menuju keunggulan
              </p>
            </div>
          </UserScrollReveal>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                year: 2023,
                title: "Pendirian Perusahaan",
                description: "MKVI didirikan dengan visi menjadi penyedia layanan kreatif terdepan",
                icon: Rocket,
                color: "from-blue-500 to-indigo-500",
                stats: "Awal Perjalanan"
              },
              {
                year: 2024,
                title: "100 Klien Pertama",
                description: "Mencapai milestone pertama dengan melayani 100 klien yang puas",
                icon: Users,
                color: "from-green-500 to-emerald-500",
                stats: "100+ Klien"
              },
              {
                year: 2025,
                title: "Ekspansi Layanan",
                description: "Memperluas layanan dengan product photography dan premium website development",
                icon: Zap,
                color: "from-purple-500 to-pink-500",
                stats: "500+ Proyek"
              }
            ].map((milestone, index) => (
              <UserScrollReveal key={index} delay={0.1 * index}>
                <motion.div
                  whileHover={{ y: -15, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 border border-white/20 overflow-hidden"
                >
                  <div className={`h-2 bg-gradient-to-r ${milestone.color}`}></div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`p-4 rounded-2xl bg-gradient-to-r ${milestone.color} shadow-lg`}>
                        <milestone.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-gray-500 font-semibold">{milestone.year}</span>
                        <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${milestone.color} text-white text-xs font-bold mt-1`}>
                          {milestone.stats}
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{milestone.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{milestone.description}</p>
                  </div>
                </motion.div>
              </UserScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Future Vision Section */}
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
                <Globe className="w-6 h-6 mr-3 text-yellow-400" />
                <span className="font-semibold text-lg">Visi Masa Depan</span>
              </motion.div>

              <h2 className="text-5xl md:text-6xl font-bold mb-8">
                Menuju Masa Depan
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Yang Gemilang
                </span>
              </h2>
              
              <p className="text-2xl text-blue-100 mb-12 leading-relaxed">
                Dengan dedikasi dan inovasi berkelanjutan, kami berkomitmen untuk terus memberikan yang terbaik dan menjadi bagian dari perjalanan kreatif Anda
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                {[
                  { icon: Target, title: '1000+ Proyek', desc: 'Target tahun 2025' },
                  { icon: Globe, title: 'Ekspansi Regional', desc: 'Asia Tenggara' },
                  { icon: Award, title: 'Standar Internasional', desc: 'Sertifikasi global' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.2 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.05 }}
                    className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
                  >
                    <item.icon className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-blue-200">{item.desc}</p>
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

export default UserSejarahPage