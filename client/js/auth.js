// CareerCompass Auth & Session Management

const Auth = {
  getToken() {
    return localStorage.getItem('cc_token');
  },

  setToken(token) {
    localStorage.setItem('cc_token', token);
  },

  getUser() {
    try {
      const u = localStorage.getItem('cc_user');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem('cc_user', JSON.stringify(user));
  },

  getProfile() {
    try {
      const p = localStorage.getItem('cc_profile');
      return p ? JSON.parse(p) : null;
    } catch (e) {
      return null;
    }
  },

  setProfile(profile) {
    localStorage.setItem('cc_profile', JSON.stringify(profile));
  },

  isLoggedIn() {
    return !!this.getToken() && !!this.getUser();
  },

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  isStudent() {
    const user = this.getUser();
    return user && user.role === 'student';
  },

  logout() {
    localStorage.removeItem('cc_token');
    localStorage.removeItem('cc_user');
    localStorage.removeItem('cc_profile');
    window.location.href = '/login.html';
  },

  /**
   * Protect page based on role requirement
   */
  requireAuth(requiredRole = null) {
    if (!this.isLoggedIn()) {
      window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return false;
    }

    const user = this.getUser();
    if (requiredRole && user.role !== requiredRole) {
      if (user.role === 'admin') {
        window.location.href = '/admin-dashboard.html';
      } else {
        window.location.href = '/dashboard.html';
      }
      return false;
    }
    return true;
  },

  /**
   * Sync user & profile from backend
   */
  async refreshUser() {
    if (!this.isLoggedIn()) return null;
    try {
      const res = await apiCall('/auth/me');
      if (res.success) {
        this.setUser(res.user);
        if (res.profile) this.setProfile(res.profile);
        return { user: res.user, profile: res.profile };
      }
    } catch (err) {
      console.warn('Could not refresh session:', err);
    }
    return null;
  }
};
