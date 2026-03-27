import api from './axios';

export const paymentService = {
  getPayments: async () => {
    const res = await api.get('/payments');
    return res.data;
  },

  createPayment: async (data) => {
    const res = await api.post('/payments', data);
    return res.data;
  },

  markAsPaid: async (id) => {
    const res = await api.put(`/payments/${id}/pay`);
    return res.data;
  }
};
