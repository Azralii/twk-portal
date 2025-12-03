import { api } from './api';

export const getEmployees = () => api.get('/employees').then((r) => r.data);
export const getMissions = (params?: { employeeId?: number }) =>
  api.get('/missions', { params }).then((r) => r.data);
export const getReports = (params?: { employeeId?: number }) =>
  api.get('/reports', { params }).then((r) => r.data);