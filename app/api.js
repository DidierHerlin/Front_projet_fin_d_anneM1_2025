
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost/api/',
});


API.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export const login = async (credentials) => {
  const response = await axios.post('http://localhost/api/auth/token/', {
    email: credentials.email,
    password: credentials.password,
  });
  localStorage.setItem('access_token', response.data.access);
  localStorage.setItem('refresh_token', response.data.refresh);
  return response;
};

export const getProfile = () => API.get('etudiant/me/');
export const registerEtudiant = (data) => API.post('register/etudiant/', data);
export const registerScolarite = (data) => API.post('register/scolarite/', data);