import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    loginSuccess: (state, action: PayloadAction<{
      user: User;
      access_token: string;
      refresh_token: string;
    }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      state.isAuthenticated = true;
      state.loading = false;
      
      // Store in cookies
      Cookies.set('accessToken', action.payload.access_token, { expires: 1/24 }); // 1 hour
      Cookies.set('refreshToken', action.payload.refresh_token, { expires: 7 }); // 7 days
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.loading = false;
      
      // Clear storage
      Cookies.remove('accessToken');
      Cookies.remove('refreshToken');
      localStorage.removeItem('user');
    },
    refreshTokenSuccess: (state, action: PayloadAction<{
      access_token: string;
      refresh_token: string;
    }>) => {
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      
      // Update cookies
      Cookies.set('accessToken', action.payload.access_token, { expires: 1/24 });
      Cookies.set('refreshToken', action.payload.refresh_token, { expires: 7 });
    },
    loadUserFromStorage: (state) => {
      const accessToken = Cookies.get('accessToken');
      const refreshToken = Cookies.get('refreshToken');
      const userStr = localStorage.getItem('user');
      
      if (accessToken && refreshToken && userStr) {
        state.accessToken = accessToken;
        state.refreshToken = refreshToken;
        state.user = JSON.parse(userStr);
        state.isAuthenticated = true;
      }
    },
  },
});

export const { 
  setLoading, 
  loginSuccess, 
  logout, 
  refreshTokenSuccess,
  loadUserFromStorage 
} = authSlice.actions;

export default authSlice.reducer;