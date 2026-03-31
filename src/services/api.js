import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

export const employeeAPI = {
  getFormSchema: () => API.get('/employees/form-schema'),
  getJobRoles:   () => API.get('/employees/job-roles'),
  submitForm:    (data) => API.post('/employees/submit', data),
};

export const authAPI = {
  login:       (email)          => API.post('/auth/login', { email }),
  verifyOtp:   (admin_id, otp)  => API.post('/auth/verify-otp', { admin_id, otp }),
  resendOtp:   (admin_id)       => API.post(`/auth/resend-otp?admin_id=${admin_id}`),
  getMe:       ()               => API.get('/auth/me'),
};

export const adminAPI = {
  getEmployees:     (params) => API.get('/admin/employees', { params }),
  getEmployee:      (id)     => API.get(`/admin/employees/${id}`),
  getStats:         ()       => API.get('/admin/stats'),
  getFilterOptions: ()       => API.get('/admin/filter-options'),
  triggerFitness:   (data)   => API.post('/admin/fitness-score', data),
};

export default API;