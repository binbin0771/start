import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Download, 
  X, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  Loader2
} from 'lucide-react'

const UserDocumentViewer = ({ documents, title = 'Dokumen', className = '' }) => {
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 3
  
  // Calculate pagination
  const totalPages = Math.ceil((documents?.length || 0) / itemsPerPage)
  const currentDocs = documents?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  ) || []
  
  const handleDownload = (doc) => {
    setIsLoading(true)
    
    // Get token from localStorage
    const token = localStorage.getItem('token')
    
    // Create download URL with token and always request PDF format
    const downloadUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/documents/download/documents/${doc.filename}?token=${token}&download=true&format=pdf`
    
    // Open in new tab
    window.open(downloadUrl, '_blank')
    
    setIsLoading(false)
  }
  
  const handleView = (doc) => {
    setSelectedDoc(doc)
  }
  
  const getDocumentIcon = (type) => {
    switch (type) {
      case 'invoice':
        return <FileText className="text-blue-500" />
      case 'mou':
        return <FileText className="text-purple-500" />
      case 'kwitansi':
        return <FileText className="text-green-500" />
      default:
        return <FileText className="text-gray-500" />
    }
  }
  
  const getDocumentColor = (type) => {
    switch (type) {
      case 'invoice':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
      case 'mou':
        return 'border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20'
      case 'kwitansi':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
      default:
        return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/20'
    }
  }
  
  const getDocumentTitle = (type) => {
    switch (type) {
      case 'invoice':
        return 'Invoice'
      case 'mou':
        return 'Memorandum of Understanding (MoU)'
      case 'kwitansi':
        return 'Kwitansi Pembayaran'
      default:
        return 'Dokumen'
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <FileText className="w-5 h-5 mr-2 text-primary-500" />
          {title}
        </h3>
        
        {totalPages > 1 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      
      {!documents || documents.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400 mb-1">
            Belum ada dokumen tersedia
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Dokumen akan tersedia setelah proses selesai
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {currentDocs.map((doc, index) => (
            <motion.div
              key={`${doc.type}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-lg overflow-hidden hover:shadow-md transition-shadow ${getDocumentColor(doc.type)}`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3 bg-white dark:bg-gray-800 shadow-sm">
                      {getDocumentIcon(doc.type)}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {getDocumentTitle(doc.type)}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                        {doc.filename}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleView(doc)}
                      className="p-2 rounded-full bg-white text-primary-600 hover:bg-primary-50 shadow-sm dark:bg-gray-800 dark:text-primary-400 dark:hover:bg-gray-700"
                      title="Lihat Dokumen"
                    >
                      <Eye className="w-4 h-4" />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDownload(doc)}
                      disabled={isLoading}
                      className="p-2 rounded-full bg-primary-600 text-white hover:bg-primary-700 shadow-sm disabled:opacity-50"
                      title="Download Dokumen"
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      
      {/* Document Viewer Modal */}
      <AnimatePresence>
        {selectedDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  {getDocumentIcon(selectedDoc.type)}
                  <span className="ml-2">{getDocumentTitle(selectedDoc.type)}</span>
                </h3>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Document Viewer */}
              <div className="flex-1 overflow-hidden">
                <iframe
                  src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/documents/download/documents/${selectedDoc.filename}?token=${localStorage.getItem('token')}`}
                  className="w-full h-full"
                  title={selectedDoc.filename}
                />
              </div>
              
              {/* Footer */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedDoc.filename}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDownload(selectedDoc)}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-md bg-primary-600 text-white hover:bg-primary-700 shadow-sm disabled:opacity-50 flex items-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      <span>Download</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default UserDocumentViewer