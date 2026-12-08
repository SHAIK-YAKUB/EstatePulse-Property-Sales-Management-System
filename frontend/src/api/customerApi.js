import axiosClient from './axiosClient';

export const customerApi = {
  async getCustomers(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await axiosClient.get('/api/customers', { params: cleanParams });
    return data;
  },

  async getCustomerById(id) {
    const { data } = await axiosClient.get(`/api/customers/${id}`);
    return data;
  },

  async createCustomer(payload) {
    const { data } = await axiosClient.post('/api/customers', payload);
    return data;
  },

  async updateCustomer(id, payload) {
    const { data } = await axiosClient.put(`/api/customers/${id}`, payload);
    return data;
  },

  async deleteCustomer(id) {
    const { data } = await axiosClient.delete(`/api/customers/${id}`);
    return data;
  },
};
