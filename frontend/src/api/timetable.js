import api from './axios';

export const timetableService = {
  getTimetable: async (classId = '') => {
    const params = classId ? `?class_id=${classId}` : '';
    const res = await api.get(`/timetable${params}`);
    return res.data;
  },

  createSlot: async (data) => {
    const res = await api.post('/timetable', data);
    return res.data;
  },

  deleteSlot: async (id) => {
    const res = await api.delete(`/timetable/${id}`);
    return res.data;
  }
};
