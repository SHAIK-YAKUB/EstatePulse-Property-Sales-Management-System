import axiosClient from './axiosClient';

export const authApi = {
  async login(payload) {
    const { data } = await axiosClient.post('/api/auth/login', payload);
    return data;
  },

  async forgotPassword(payload) {
    const { data } = await axiosClient.post('/api/auth/forgot-password', payload);
    return data;
  },

  async resetPassword(payload) {
    const { data } = await axiosClient.post('/api/auth/reset-password', payload);
    return data;
  },

  async getCurrentUser(config = {}) {
    const { data } = await axiosClient.get('/api/auth/me', config);
    return data;
  },

  async updateProfile(payload) {
    const { data } = await axiosClient.put('/api/auth/profile', payload);
    return data;
  },

  async changePassword(payload) {
    const { data } = await axiosClient.put('/api/auth/change-password', payload);
    return data;
  },
};
