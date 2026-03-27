import api from './axios';

export const attendanceService = {
  getClassAttendance: async (classId, date) => {
    const res = await api.get(`/attendance?class_id=${classId}&date=${date}`);
    return res.data;
  },
  
  logAttendance: async (data) => {
    const res = await api.post('/attendance', data);
    return res.data;
  }
};
