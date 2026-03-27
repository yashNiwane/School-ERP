import api from './axios';

export const userService = {
  getUsers: async () => {
    const res = await api.get('/users');
    return res.data;
  },

  getParents: async () => {
    const res = await api.get('/users/parents');
    return res.data;
  },

  createUser: async (userData) => {
    const res = await api.post('/users', userData);
    return res.data;
  },

  deleteUser: async (id) => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  }
};

