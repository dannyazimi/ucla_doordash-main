// Get the API URL from environment variables, fallback to localhost for development
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Add other environment-specific configurations
export const ENV = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  apiUrl: API_URL
}; 