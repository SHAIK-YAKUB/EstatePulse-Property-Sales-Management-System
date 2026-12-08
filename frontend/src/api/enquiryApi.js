import axiosClient from './axiosClient';

export const enquiryApi = {
  async getEnquiries(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await axiosClient.get('/api/enquiries', { params: cleanParams });
    return data;
  },

  async getEnquiryById(id) {
    const { data } = await axiosClient.get(`/api/enquiries/${id}`);
    return data;
  },

  async updateEnquiryStatus(id, payload) {
    const { data } = await axiosClient.patch(`/api/enquiries/${id}/status`, payload);
    return data;
  },

  async deleteEnquiry(id) {
    const { data } = await axiosClient.delete(`/api/enquiries/${id}`);
    return data;
  },
};
