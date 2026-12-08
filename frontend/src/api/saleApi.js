import axiosClient from './axiosClient';

export const saleApi = {
  async getSales(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await axiosClient.get('/api/sales', { params: cleanParams });
    return data;
  },

  async getSaleById(id) {
    const { data } = await axiosClient.get(`/api/sales/${id}`);
    return data;
  },

  async getSalesByCustomer(customerId) {
    const { data } = await axiosClient.get(`/api/sales/customer/${customerId}`);
    return data;
  },

  async createSale(payload) {
    const { data } = await axiosClient.post('/api/sales', payload);
    return data;
  },

  async updateSale(id, payload) {
    const { data } = await axiosClient.put(`/api/sales/${id}`, payload);
    return data;
  },

  async updatePaymentStatus(id, payload) {
    const { data } = await axiosClient.patch(`/api/sales/${id}/payment-status`, payload);
    return data;
  },

  async deleteSale(id) {
    const { data } = await axiosClient.delete(`/api/sales/${id}`);
    return data;
  },
};
