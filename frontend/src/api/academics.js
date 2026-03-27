import api from './axios';

export const academicService = {
  getRecords: async () => {
    const res = await api.get('/academics');
    return res.data;
  },

  addRecord: async (data) => {
    const res = await api.post('/academics', data);
    return res.data;
  }
};
