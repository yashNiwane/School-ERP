import api from './axios';

export const profileService = {
  getProfile: async () => {
    const res = await api.get('/auth/profile');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
  changePassword: async (data) => {
    const res = await api.put('/auth/password', data);
    return res.data;
  },
  updateAvatar: async (avatar_url) => {
    const res = await api.put('/auth/avatar', { avatar_url });
    return res.data;
  }
};
