import axios from "axios";
import { API_URL } from "./config";
import { readSession, clearSession } from "./session";

const api = axios.create({
  baseURL: API_URL,
  // free hosting tiers can take a while to wake up
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const { token } = readSession();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // An expired or invalid token: sign out, the route guard takes the user
    // back to the login page.
    if (error.response?.status === 401 && readSession().token) {
      clearSession();
    }
    return Promise.reject(error);
  }
);

export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.response?.data?.message) return error.response.data.message;
  if (!error?.response) return "Can't reach the server. Check your connection and try again.";
  return fallback;
}

export default api;
