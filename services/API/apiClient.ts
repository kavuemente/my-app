import axios from 'axios';
import Constants from 'expo-constants';

// Create an axios instance with base configuration
const apiClient = axios.create({
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Add a function to set the base URL from environment variables
export const initializeApi = () => {
  const apiUrl = process.env.API_URL || Constants.expoConfig?.extra?.apiUrl || 'https://api.example.com/v1';
  apiClient.defaults.baseURL = apiUrl;
};

// Add a function to set the authentication token
export const setAuthToken = (token: string | null) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

// Request interceptor for logging and manipulation
apiClient.interceptors.request.use(
  (config) => {
    // Add any request manipulation here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    // Handle specific response codes
    if (response) {
      switch (response.status) {
        case 401:
          // Handle unauthorized access (e.g., token expired)
          // You could dispatch a logout action here
          console.error('Unauthorized: Authentication required');
          break;
          
        case 403:
          // Handle forbidden access
          console.error('Forbidden: Insufficient permissions');
          break;
          
        case 404:
          // Handle not found
          console.error('Resource not found');
          break;
          
        case 500:
          // Handle server errors
          console.error('Server error occurred');
          break;
          
        default:
          // Handle other errors
          break;
      }
    } else {
      // Handle network errors or request cancellations
      console.error('Network error or request cancelled');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
