import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

export function getToken() {
  return localStorage.getItem('bfsi_token') || localStorage.getItem('token') || null;
}

function authHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
  };
}

function handleUnauth() {
  localStorage.removeItem('bfsi_token');
  localStorage.removeItem('token');
  localStorage.removeItem('bfsi_user');
  window.location.href = '/login';
}

export const api = {
  get: async (path) => {
    try {
      return await axios.get(BASE_URL + path, { headers: authHeaders() });
    } catch (err) {
      if (err.response && err.response.status === 401) handleUnauth();
      throw err;
    }
  },
  post: async (path, body) => {
    try {
      return await axios.post(BASE_URL + path, body, { headers: authHeaders() });
    } catch (err) {
      if (err.response && err.response.status === 401) handleUnauth();
      throw err;
    }
  },
  put: async (path, body) => {
    try {
      return await axios.put(BASE_URL + path, body, { headers: authHeaders() });
    } catch (err) {
      if (err.response && err.response.status === 401) handleUnauth();
      throw err;
    }
  },
  delete: async (path) => {
    try {
      return await axios.delete(BASE_URL + path, { headers: authHeaders() });
    } catch (err) {
      if (err.response && err.response.status === 401) handleUnauth();
      throw err;
    }
  },
};
