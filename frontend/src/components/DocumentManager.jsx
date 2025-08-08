import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, Download, Eye, Plus, Loader2, CheckCircle, AlertCircle
} from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { documentService } from '../services/api'
import toast from 'react-hot-toast'

const DocumentManager = ({ pemesananId, pembayaranId, meetingId, type = 'all' }) => {
  const [generating, setGenerating] = useState(null)
  const queryClient = useQueryClient()

  // Fetch documents for order
  const { data: documents, isLoading, error } = useQuery(
    ['documents', pemesananId],
    () => documentService.getOrderDocuments(pemesananId),
    {
      enabled: !!pemesananId,
      select: (data) => data.data.data,
      // Tambahkan penanganan error untuk mencegah retry yang berulang
      retry: false,
      onError: (err) => {
        console.error('Error fetching documents:', err)
        // Tidak perlu menampilkan toast error di sini karena sudah ditangani di interceptor
      }
    }
  )
  
  // Generate document mutations
  const generateKwitansiMutation = useMutation(documentService.generateKwitansi, {
    onSuccess: (data) => {
      queryClient.invalidateQueries(['documents', pemesananId])
      toast.success('Kwitansi berhasil dibuat dan dapat diunduh')
      // Auto download
      window.open(data.data.data.url, '_blank')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat kwitansi. Silakan coba lagi.')
    },
    onSettled: () => setGenerating(null)
  })

  const generateInvoiceMutation = useMutation(documentService.generateInvoice, {
    onSuccess: (data) => {
      queryClient.invalidateQueries(['documents', pemesananId])
      toast.success('Invoice berhasil dibuat dan dapat diunduh')
      // Auto download
      window.open(data.data.data.url, '_blank')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat invoice. Silakan coba lagi.')
    },
    onSettled: () => setGenerating(null)
  })

  const generateMouMutation = useMutation(documentService.generateMou, {
    onSuccess: (data) => {
      queryClient.invalidateQueries(['documents', pemesananId])
      toast.success('MoU berhasil dibuat dan dapat diunduh')
      // Auto download
      window.open(data.data.data.url, '_blank')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat MoU. Silakan coba lagi.')
    },
    onSettled: () => setGenerating(null)
  })

  const handleGenerateKwitansi = () => {
    if (!pembayaranId) {
      toast.error('ID Pembayaran diperlukan untuk membuat kwitansi. Pastikan pembayaran sudah diverifikasi.')
      return
    }
    setGenerating('kwitansi')
    generateKwitansiMutation.mutate(pembayaranId)
  }

  const handleGenerateInvoice = () => {
    if (!pemesananId) {
      toast.error('ID Pemesanan diperlukan untuk membuat invoice. Pastikan pemesanan sudah tervalidasi.')
      return
    }
    setGenerating('invoice')
    generateInvoiceMutation.mutate(pemesananId)
  }

  const handleGenerateMou = () => {
    if (!meetingId) {
      toast.error('ID Meeting diperlukan untuk membuat MoU. Pastikan meeting sudah dijadwalkan.')
      return
    }
    setGenerating('mou')
    generateMouMutation.mutate(meetingId)
  }

  const handleDownload = (url, filename) => {
    // Validasi filename
    if (!filename || filename === 'undefined' || filename === 'null') {
      toast.error('File tidak tersedia untuk diunduh');
      return;
    }
    
    // Ambil token dari localStorage
    const token = localStorage.getItem('token');
    
    // Buat URL dengan token dan parameter download=true untuk konversi PDF
    const downloadUrl = `/api/documents/download/documents/${filename}?token=${token}&download=true&format=pdf`;
    
    // Buka URL di tab baru
    window.open(downloadUrl, '_blank');
  }

  const handleView = (url, filename) => {
    // Validasi filename
    if (!filename || filename === 'undefined' || filename === 'null') {
      toast.error('File tidak tersedia untuk dilihat');
      return;
    }
    
    // Ambil token dari localStorage
    const token = localStorage.getItem('token');
    
    // Buat URL dengan token sebagai query parameter
    const viewUrl = `/api/documents/download/documents/${filename}?token=${token}&format=pdf`;
    
    // Buka URL di tab baru
    window.open(viewUrl, '_blank');
  }

  const handleDownloadWithAxios = async (url, filename) => {
    try {
      // Validasi filename
      if (!filename || filename === 'undefined' || filename === 'null') {
        toast.error('File tidak tersedia untuk diunduh');
        return;
      }
      
      // Gunakan axios yang sudah dikonfigurasi dengan token
      const response = await api.get(`/documents/download/documents/${filename}?download=true&format=pdf`, {
        responseType: 'blob' // Penting untuk download file
      });
      
      // Buat URL objek dari blob
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const fileUrl = window.URL.createObjectURL(blob);
      
      // Buat link download
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = filename.replace('.html', '.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Bersihkan URL objek
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Gagal mengunduh dokumen');
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Manajemen Dokumen
        </h3>
      </div>

      {/* Generate Documents */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(type === 'all' || type === 'invoice') && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Invoice</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tagihan pembayaran
                  </p>
                </div>
                {documents?.documents?.invoice ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
              </div>
              
              <div className="flex space-x-2 mt-4">
                {documents?.documents?.invoice ? (
                  <>
                    <button
                      onClick={() => window.open(documents.documents.invoice.url, '_blank')}
                      className="btn btn-secondary btn-sm flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Lihat
                    </button>
                    <button
                      onClick={() => handleDownload(documents.documents.invoice.url, documents.documents.invoice.filename)}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleGenerateInvoice}
                    disabled={generating === 'invoice'}
                    className="btn btn-primary btn-sm w-full"
                  >
                    {generating === 'invoice' ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-1" />
                    )}
                    Generate
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {(type === 'all' || type === 'mou') && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">MoU</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Surat perjanjian
                  </p>
                </div>
                {documents?.documents?.mou ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
              </div>
              
              <div className="flex space-x-2 mt-4">
                {documents?.documents?.mou ? (
                  <>
                    <button
                      onClick={() => window.open(documents.documents.mou.url, '_blank')}
                      className="btn btn-secondary btn-sm flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Lihat
                    </button>
                    <button
                      onClick={() => handleDownload(documents.documents.mou.url, documents.documents.mou.filename)}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleGenerateMou}
                    disabled={generating === 'mou'}
                    className="btn btn-primary btn-sm w-full"
                  >
                    {generating === 'mou' ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-1" />
                    )}
                    Generate
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {(type === 'all' || type === 'kwitansi') && (
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Kwitansi</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Bukti pembayaran
                  </p>
                </div>
                {documents?.documents?.kwitansi?.length > 0 ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                )}
              </div>
              
              <div className="flex space-x-2 mt-4">
                {documents?.documents?.kwitansi ? (
                  <>
                    <button
                      onClick={() => window.open(`/api/documents/download/documents/${documents.documents.kwitansi.filename}?token=${localStorage.getItem('token')}`, '_blank')}
                      className="btn btn-secondary btn-sm flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Lihat
                    </button>
                    <button
                      onClick={() => handleDownload(`/api/documents/download/documents/${documents.documents.kwitansi.filename}`, documents.documents.kwitansi.filename)}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleGenerateKwitansi}
                    disabled={generating === 'kwitansi'}
                    className="btn btn-primary btn-sm w-full"
                  >
                    {generating === 'kwitansi' ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-1" />
                    )}
                    Generate
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Document List */}
      {documents?.documents && (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 dark:text-white flex items-center">
            <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
            Dokumen Tersedia
          </h4>
          
          <div className="space-y-3">
            {documents.documents.invoice && (
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Invoice</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {documents.documents.invoice.filename}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleView(documents.documents.invoice.url, documents.documents.invoice.filename)}
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDownload(documents.documents.invoice.url, documents.documents.invoice.filename)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {documents.documents.mou && (
              <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">MoU</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {documents.documents.mou.filename}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => window.open(documents.documents.mou.url, '_blank')}
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDownload(documents.documents.mou.url, documents.documents.mou.filename)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Kwitansi */}
            {documents.documents.kwitansi ? (
              Array.isArray(documents.documents.kwitansi) ? (
                documents.documents.kwitansi.map((kwitansi, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Kwitansi #{index + 1}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {kwitansi.filename}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => window.open(kwitansi.url, '_blank')}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(kwitansi.url, kwitansi.filename)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                // Jika kwitansi adalah objek tunggal
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Kwitansi</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {documents.documents.kwitansi.filename}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(documents.documents.kwitansi.url, '_blank')}
                      className="text-primary-600 hover:text-primary-800"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(documents.documents.kwitansi.url, documents.documents.kwitansi.filename)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export default DocumentManager