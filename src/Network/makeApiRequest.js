import axios from "axios";
import { API_CONFIG } from "../config/apiConfig";

// Use centralized API configuration
const baseURL = API_CONFIG.API_URL;

const axiosInstance = axios.create({
  baseURL: baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let globalErrorFlag = false;

// Debounce function to prevent multiple error notifications
export const debounce = (func, wait) => {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

// Logout function: clears storage and redirects to login
const logOut = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  window.location.href = "/login";
};

// Global error notifier with debounce
const globalErrorNotifier = debounce(() => {
  globalErrorFlag = false;
  logOut();
}, 1000);

// Main API Request Function
const makeApiRequest = async (url, options, header) => {
  const { method, payloadData } = options;
  const lowerCaseMethod = method.toLowerCase();

  // ✅ Fetch latest token from localStorage
  const authToken = localStorage.getItem("token");

  // Automatically decide content type: JSON for objects, FormData for uploads
  const contentType = header || (payloadData instanceof FormData ? "multipart/form-data" : "application/json");

  const headers = {
    "Content-Type": contentType,
    Authorization: authToken ? `Bearer ${authToken}` : undefined,
  };

  // Ensure proper URL construction with slash
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  const fullURL = `${baseURL}${cleanUrl}`;

  try {
    let response;

    // Dynamically handle all HTTP methods
    switch (lowerCaseMethod) {
      case "get":
        response = await axiosInstance.get(fullURL, { headers });
        break;
      case "post":
        response = await axiosInstance.post(fullURL, payloadData, { headers });
        break;
      case "put":
        response = await axiosInstance.put(fullURL, payloadData, { headers });
        break;
      case "patch":
        response = await axiosInstance.patch(fullURL, payloadData, { headers });
        break;
      case "delete":
        response = await axiosInstance.delete(fullURL, { headers });
        break;
      default:
        throw new Error(`Unsupported method: ${method}`);
    }

    return response.data;
  } catch (error) {
    console.error("API Error:", error);

    if (error.response && error.response.status === 401) {
      if (!globalErrorFlag) {
        globalErrorFlag = true;
        globalErrorNotifier();
      }
    }

    return error.response?.data || { success: false, message: "Network problem,Please Refresh The Page " };
  }
};

export default makeApiRequest;
