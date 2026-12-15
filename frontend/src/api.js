const HOST = window.location.hostname;

export const API_URL = `http://${HOST}:5000/api`;
export const BASE_URL = `http://${HOST}:5000`;

export const getAuthHeaders = (isFormData = false) => {
  const user = JSON.parse(localStorage.getItem('karmila_user'));
  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (user && user.token) {
    headers['Authorization'] = `Bearer ${user.token}`;
  }

  return headers;
};

export const getImageUrl = (imagePath) => {
  if (!imagePath) return 'https://placehold.co/400x300/F5EFE6/3E2723?text=Susu+Segar';
  if (imagePath.startsWith('http')) return imagePath;
  return `${BASE_URL}${imagePath}`;
};