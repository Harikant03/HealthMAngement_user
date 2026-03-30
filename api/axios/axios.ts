import axios from "axios";
import { Cookies } from "react-cookie";

const adminUrl = `http://localhost:4000`;
export const baseURL = adminUrl;
const cookie = new Cookies();

const axiosInstance = axios.create({
  baseURL,
  // Isse cookies cross-origin (3000 to 4000) allow hongi
  withCredentials: true, 
});

axiosInstance.interceptors.request.use(
  function (config: any) {
    // 1. Try getting token from react-cookie
    let token = cookie.get("token");

    // 2. Fallback: Agar react-cookie se nahi mila, toh manual check (Hydration fix)
    if (!token && typeof window !== "undefined") {
      const match = document.cookie.match(new RegExp('(^| )token=([^;]+)'));
      if (match) token = match[2];
    }

    console.log("Interceptor Token:", token);

    if (token) {
      config.headers = config.headers || {};

      // ✅ Standard Authorization Header (Most important for 403 fix)
      config.headers["Authorization"] = `Bearer ${token}`;

      // ✅ Legacy Header (Aapka purana x-access-token)
      config.headers["x-access-token"] = token;
      
      // ✅ Security/CORS ke liye important
      config.headers["Accept"] = "application/json";
    }

    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

// Optional: Response Interceptor for 401/403 auto-logout
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.error("Session expired or Unauthorized access!");
      // Yahan aap logout logic trigger kar sakte hain agar zaroorat ho
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;