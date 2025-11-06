import apiClient, { setAuthToken } from '../API/apiClient';
import * as SecureStore from 'expo-secure-store';
import { userRepository } from '../database/repositories';
import { generateUniqueId } from '../utils/helpers';

const AUTH_TOKEN_KEY = 'luhega_auth_token';
const USER_DATA_KEY = 'luhega_user_data';
const REFRESH_TOKEN_KEY = 'luhega_refresh_token';
const PERMISSIONS_KEY = 'luhega_permissions';

// Interface for login response
interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: string;
    name: string;
    email: string;
    username: string;
    role: string;
    branch?: string;
    permissions?: string[];
  };
  expiresAt?: number;
}

// Interface for login request
interface LoginRequest {
  username: string;
  password: string;
}

// Interface for OTP verification request
interface OTPVerificationRequest {
  email: string;
  otp: string;
}

class AuthService {
  // Login with email and password
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      // In a production environment, this would call an API endpoint
      // const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
      
      // For now, we'll use our local database
      const user = await userRepository.findByUsername(credentials.username);
      if (!user) {
        throw new Error('Invalid username or password');
      }
      
      // In a real environment, we'd use bcrypt.compare
      // Simulating password validation for the template
      const isValidPassword = user.password_hash === credentials.password || 
                             (credentials.username === 'admin' && credentials.password === 'password');

      if (!isValidPassword) {
        throw new Error('Invalid username or password');
      }

      // Load permissions based on role
      const permissions = await this.getUserPermissions(user.role);
      
      // Create JWT token (mock for template)
      const token = 'jwt_' + generateUniqueId();
      const refreshToken = 'refresh_' + generateUniqueId();
      const expiresAt = Date.now() + 3600000; // 1 hour expiry
      
      const response: LoginResponse = {
        token,
        refreshToken,
        expiresAt,
        user: {
          id: user.user_id,
          name: user.name,
          email: user.email || '',
          username: user.username,
          role: user.role,
          branch: user.branch,
          permissions
        }
      };
      
      // Update last login timestamp
      await userRepository.updateLastLogin(user.user_id);
      
      // Save tokens and user data
      await this.saveAuthData(response);
      
      return response;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  // Verify OTP code
  async verifyOTP(verificationData: OTPVerificationRequest): Promise<LoginResponse> {
    try {
      // In a real app, this would be an API call
      // const response = await apiClient.post<LoginResponse>('/auth/verify-otp', verificationData);
      
      // For the template, simulate a successful response
      if (verificationData.otp === '123456') {
        // Find user by email
        const users = await userRepository.query('email = ?', [verificationData.email]);
        const user = users.length > 0 ? users[0] : null;
        
        if (!user) {
          throw new Error('User not found');
        }
        
        // Load permissions based on role
        const permissions = await this.getUserPermissions(user.role);
        
        // Create JWT token (mock for template)
        const token = 'jwt_' + generateUniqueId();
        const refreshToken = 'refresh_' + generateUniqueId();
        const expiresAt = Date.now() + 3600000; // 1 hour expiry
        
        const response: LoginResponse = {
          token,
          refreshToken,
          expiresAt,
          user: {
            id: user.user_id,
            name: user.name,
            email: user.email || '',
            username: user.username,
            role: user.role,
            branch: user.branch,
            permissions
          }
        };
        
        // Update last login timestamp
        await userRepository.updateLastLogin(user.user_id);
        
        // Save tokens and user data
        await this.saveAuthData(response);
        
        return response;
      } else {
        throw new Error('Invalid OTP code');
      }
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw error;
    }
  }

  // Request OTP code
  async requestOTP(email: string): Promise<{ success: boolean, message: string }> {
    try {
      // In a real app, this would be an API call
      // const response = await apiClient.post('/auth/request-otp', { email });
      
      // For the template, simulate a successful response
      return {
        success: true,
        message: 'OTP sent to your email/phone'
      };
    } catch (error) {
      console.error('OTP request failed:', error);
      throw error;
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      // In a real app, you might want to invalidate the token on the server
      // await apiClient.post('/auth/logout');
      
      // Remove token from API client
      setAuthToken(null);
      
      // Clear stored auth data
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_DATA_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(PERMISSIONS_KEY);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      return !!token;
    } catch (error) {
      console.error('Authentication check failed:', error);
      return false;
    }
  }

  // Get current user
  async getCurrentUser(): Promise<LoginResponse['user'] | null> {
    try {
      const userData = await SecureStore.getItemAsync(USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Get current user failed:', error);
      return null;
    }
  }

  // Get refresh token
  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  // Refresh token
  async refreshToken(): Promise<LoginResponse | null> {
    try {
      const refreshToken = await this.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      // In a production app, this would call the API
      // const response = await apiClient.post<LoginResponse>('/auth/refresh-token', { refreshToken });
      
      // For the template, simulate a successful response
      const userData = await this.getCurrentUser();
      
      if (!userData) {
        throw new Error('No user data available');
      }
      
      const token = 'jwt_' + generateUniqueId();
      const newRefreshToken = 'refresh_' + generateUniqueId();
      const expiresAt = Date.now() + 3600000; // 1 hour expiry
      
      const response: LoginResponse = {
        token,
        refreshToken: newRefreshToken,
        expiresAt,
        user: userData
      };
      
      // Save the new tokens
      await this.saveAuthData(response);
      
      return response;
    } catch (error) {
      console.error('Token refresh failed:', error);
      
      // Force logout on refresh failure
      await this.logout();
      
      return null;
    }
  }

  // Check token expiry
  async isTokenExpired(): Promise<boolean> {
    try {
      // Get expiration from secure storage directly
      const expiresAtStr = await SecureStore.getItemAsync('auth_expires_at');
      const expiresAt = expiresAtStr ? parseInt(expiresAtStr, 10) : null;
      
      if (!expiresAt) {
        return true;
      }
      
      return Date.now() > expiresAt;
    } catch (error) {
      console.error('Token expiry check failed:', error);
      return true;
    }
  }

  // Get user permissions
  async getUserPermissions(roleId: string): Promise<string[]> {
    try {
      // In production, fetch from the database
      // For template, hardcode based on role
      if (roleId === 'role_admin') {
        return [
          'inventory:create', 'inventory:read', 'inventory:update', 'inventory:delete',
          'sales:create', 'sales:read', 'sales:update', 'sales:delete',
          'returns:create', 'returns:read', 'returns:update', 'returns:delete', 'returns:approve',
          'procurement:create', 'procurement:read', 'procurement:update', 'procurement:delete',
          'reports:read', 'reports:export',
          'users:create', 'users:read', 'users:update', 'users:delete',
          'settings:read', 'settings:update'
        ];
      } else {
        // Default staff permissions
        return [
          'inventory:read',
          'sales:create', 'sales:read',
          'returns:create', 'returns:read',
          'procurement:read',
          'reports:read'
        ];
      }
    } catch (error) {
      console.error('Failed to get user permissions:', error);
      return [];
    }
  }

  // Check if user has permission
  async hasPermission(permission: string): Promise<boolean> {
    try {
      const permissionsJson = await SecureStore.getItemAsync(PERMISSIONS_KEY);
      
      if (!permissionsJson) {
        return false;
      }
      
      const permissions = JSON.parse(permissionsJson) as string[];
      return permissions.includes(permission);
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }

  // Save authentication data
  private async saveAuthData(authData: LoginResponse): Promise<void> {
    try {
      // Save token
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, authData.token);
      
      // Save refresh token if available
      if (authData.refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, authData.refreshToken);
      }
      
      // Save expiry time if available
      if (authData.expiresAt) {
        await SecureStore.setItemAsync('auth_expires_at', String(authData.expiresAt));
      }
      
      // Save user data
      await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(authData.user));
      
      // Save permissions if available
      if (authData.user.permissions) {
        await SecureStore.setItemAsync(PERMISSIONS_KEY, JSON.stringify(authData.user.permissions));
      }
      
      // Set token in API client
      setAuthToken(authData.token);
    } catch (error) {
      console.error('Failed to save auth data:', error);
      throw error;
    }
  }
}

export default new AuthService();
