import axiosClient from './axiosClient';

export const analyticsApi = {
  async getDashboard(months = 6) {
    const { data } = await axiosClient.get('/api/analytics/dashboard', {
      params: { months },
    });
    return data;
  },

  async getReports(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await axiosClient.get('/api/analytics/reports', { params: cleanParams });
    return data;
  },
};
