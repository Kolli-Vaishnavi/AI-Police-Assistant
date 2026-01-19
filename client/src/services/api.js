import axios from 'axios';

const API_BASE = '/api';

// create an axios instance so we can set interceptors / headers in one place
const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // keep if you use cookies; harmless otherwise
});

// request interceptor: add Authorization header if token present
axiosInstance.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token'); // or use 'authToken' if you store it by another key
    if (token) {
      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  } catch (e) {
    // do nothing if localStorage not available
  }
  return config;
}, (error) => Promise.reject(error));

// helper to set/clear token programmatically (call from login/logout)
export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

// export APIs using axiosInstance
export const firAPI = {
  transcribe: (audioText) => axiosInstance.post(`/fir/transcribe`, { audioText }),
  generate: (transcription) => axiosInstance.post(`/fir/generate`, { transcription }),
};

export const legalAPI = {
  query: (question, history) => axiosInstance.post(`/legal/query`, { question, history }),
};

export const caseAPI = {
  summarize: (formData) => axiosInstance.post(`/case/summarize`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const vehicleAPI = {
  identify: (formData) => axiosInstance.post(`/vehicle/identify`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  searchByNumber: (numberPlate) => axiosInstance.get(`/vehicle/search-number/${numberPlate}`),
};

export const scheduleAPI = {
  generate: (data) => axiosInstance.post(`/schedule/generate`, data),
};

export const spamAPI = {
  check: (data) => axiosInstance.post(`/spam/check`, data),
};
