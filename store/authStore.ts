import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  branch: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  token: null,
  isLoading: false,
  error: null,

  // Login function
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful response
      if (email === 'admin@luhega.com' && password === 'password') {
        const mockUser = {
          id: '1',
          name: 'John Doe',
          email: 'admin@luhega.com',
          role: 'Manager',
          branch: 'Main Store',
        };
        
        const mockToken = 'mock-jwt-token-123456789';
        
        set({
          user: mockUser,
          token: mockToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        // Simulate auth failure
        throw new Error('Invalid credentials');
      }
    } catch (error: any) {
      set({ error: error?.message || 'Login failed', isLoading: false });
    }
  },

  // Logout function
  logout: () => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  // OTP verification
  verifyOTP: async (email: string, otp: string) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful response for demo
      if (otp === '123456') {
        const mockUser = {
          id: '1',
          name: 'John Doe',
          email,
          role: 'Manager',
          branch: 'Main Store',
        };
        
        const mockToken = 'mock-jwt-token-123456789';
        
        set({
          user: mockUser,
          token: mockToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        // Simulate OTP failure
        throw new Error('Invalid OTP code');
      }
    } catch (error: any) {
      set({ error: error?.message || 'OTP verification failed', isLoading: false });
    }
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));
