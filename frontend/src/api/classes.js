import api from './axios';

export const classService = {
  getClasses: async () => {
    const res = await api.get('/classes');
    return res.data;
  },
  
  createClass: async (data) => {
    const res = await api.post('/classes', data);
    return res.data;
  },
  
  assignTeacher: async (data) => {
    const res = await api.post('/classes/assign-teacher', data);
    return res.data;
  },

  assignStudent: async (data) => {
    const res = await api.post('/classes/assign-student', data);
    return res.data;
  },
  
  deleteClass: async (id) => {
    const res = await api.delete(`/classes/${id}`);
    return res.data;
  }
};
