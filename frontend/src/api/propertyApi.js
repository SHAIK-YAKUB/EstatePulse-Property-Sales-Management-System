import axiosClient from './axiosClient';

export const propertyApi = {
  async getProperties(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await axiosClient.get('/api/properties', { params: cleanParams });
    return data;
  },

  async getPropertyById(id) {
    const { data } = await axiosClient.get(`/api/properties/${id}`);
    return data;
  },

  async createProperty(payload) {
    const { data } = await axiosClient.post('/api/properties', payload);
    return data;
  },

  async updateProperty(id, payload) {
    const { data } = await axiosClient.put(`/api/properties/${id}`, payload);
    return data;
  },

  async uploadPropertyImage(id, file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await axiosClient.post(`/api/properties/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  async deleteProperty(id) {
    const { data } = await axiosClient.delete(`/api/properties/${id}`);
    return data;
  },
};
