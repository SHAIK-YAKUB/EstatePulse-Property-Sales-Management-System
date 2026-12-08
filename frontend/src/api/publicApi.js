import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

// Dedicated unauthenticated client so stale admin tokens never affect public visitor requests
const publicAxios = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const publicApi = {
  async getAvailableProperties(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await publicAxios.get('/api/public/properties', { params: cleanParams });
    return data;
  },

  async getAvailablePropertyById(id) {
    const { data } = await publicAxios.get(`/api/public/properties/${id}`);
    return data;
  },

  async submitEnquiry(payload) {
    const { data } = await publicAxios.post('/api/public/enquiries', payload);
    return data;
  },
};
