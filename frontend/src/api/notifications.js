import api from './axios';

export const notificationService = {
  getVapidKey: async () => {
    const res = await api.get('/notifications/vapid-public-key');
    return res.data.publicKey;
  },

  subscribe: async (subscription) => {
    await api.post('/notifications/subscribe', { subscription });
  },

  getNotifications: async () => {
    const res = await api.get('/notifications');
    return res.data;
  },

  create: async (data) => {
    const res = await api.post('/notifications', data);
    return res.data;
  },

  markRead: async (id) => {
    await api.put(`/notifications/${id}/read`);
  },

  markAllRead: async () => {
    await api.put('/notifications/read-all');
  }
};
