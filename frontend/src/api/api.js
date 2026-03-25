import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

const getAuthConfig = (user) => ({
  headers: {
    Authorization: `Bearer ${user.token}`
  }
});

export { getAuthConfig };
export default api;
