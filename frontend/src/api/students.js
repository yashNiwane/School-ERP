import api from './axios';

export const studentService = {
  getStudents: async () => {
    const res = await api.get('/students');
    return res.data;
  },
  
  createStudent: async (data) => {
    const res = await api.post('/students', data);
    return res.data;
  },
  
  deleteStudent: async (id) => {
    const res = await api.delete(`/students/${id}`);
    return res.data;
  }
};
