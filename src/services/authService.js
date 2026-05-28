import API from './api';

const TOKEN_KEY = 'mediremind_token';
const USER_KEY = 'mediremind_user';

const authService = {
  async register(data) {
    try {
      const response = await API.post('/auth/register', data);
      return { success: true, message: response.data.message, email: response.data.email };
    } catch (error) {
      const respData = error.response?.data;
      return { 
        success: false, 
        message: respData?.message || respData?.errors?.[0]?.msg || 'Registration failed' 
      };
    }
  },

  async login(data) {
    try {
      const response = await API.post('/auth/login', data);
      const { token, user } = response.data;
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { success: true, token, user };
    } catch (error) {
      const respData = error.response?.data;
      return { 
        success: false, 
        message: respData?.message || respData?.errors?.[0]?.msg || 'Login failed' 
      };
    }
  },

  async verifyEmail(data) {
    try {
      const response = await API.post('/auth/verify-email', data);
      const { token, user } = response.data;
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { success: true, token, user };
    } catch (error) {
      const respData = error.response?.data;
      return { 
        success: false, 
        message: respData?.message || respData?.errors?.[0]?.msg || 'Verification failed' 
      };
    }
  },

  async getMe() {
    try {
      const response = await API.get('/auth/me');
      return { success: true, user: response.data.user };
    } catch (error) {
      return { success: false, message: 'Failed to fetch user' };
    }
  },

  async updateProfile(data) {
    try {
      const response = await API.put('/auth/profile', data);
      const user = response.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      return { success: false, message: 'Update profile failed' };
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};

export default authService;
