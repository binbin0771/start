const getMediaUrl = (mediaPath, type = 'images') => {
  if (!mediaPath) return null;
  
  const baseUrl = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace('/api', '')
    : 'http://localhost:5000';
    
  return `${baseUrl}/uploads/${type}/${mediaPath}`;
};

export { getMediaUrl };