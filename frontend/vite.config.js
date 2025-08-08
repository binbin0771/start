import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Plugin kustom untuk menampilkan URL
const customUrlPlugin = () => {
  return {
    name: 'custom-url-info',
    configureServer(server) {
      const originalListen = server.httpServer.listen.bind(server.httpServer)
      server.httpServer.listen = function (...args) {
        const result = originalListen(...args)
        setTimeout(() => {
          const port = server.config.server.port
          const localUrl = `http://localhost:${port}`
          
          console.log('\n')
          console.log('🚀 Aplikasi berjalan pada:')
          console.log(`📊 Admin Panel: ${localUrl}/admin/login`)
          console.log(`🌐 Website Pengguna: ${localUrl}/pengguna/beranda`)
          console.log('\n')
        }, 100)
        return result
      }
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    customUrlPlugin()
  ],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.[jt]sx?$/,
    exclude: []
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})