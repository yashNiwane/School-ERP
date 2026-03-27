import api from './axios';

export const feeHeadService = {
  getFeeHeads: async () => {
    const res = await api.get('/fee-heads');
    return res.data;
  },

  createFeeHead: async (data) => {
    const res = await api.post('/fee-heads', data);
    return res.data;
  },

  deleteFeeHead: async (id) => {
    const res = await api.delete(`/fee-heads/${id}`);
    return res.data;
  },

  generateBulkInvoices: async (data) => {
    const res = await api.post('/fee-heads/generate-invoices', data);
    return res.data;
  }
};
