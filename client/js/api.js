// CareerCompass Centralized API Client & UI Helpers

const API_BASE = '/api';

/**
 * Perform authenticated API calls
 */
async function apiCall(endpoint, method = 'GET', data = null, isFormData = false) {
  const token = localStorage.getItem('cc_token');
  const headers = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (data && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    method,
    headers
  };

  if (data) {
    config.body = isFormData ? data : JSON.stringify(data);
  }

  try {
    const url = endpoint.startsWith('/') ? `${API_BASE}${endpoint}` : `${API_BASE}/${endpoint}`;
    const response = await fetch(url, config);
    const result = await response.json().catch(() => ({
      success: false,
      message: 'Failed to parse server response.'
    }));

    if (!response.ok) {
      // If token expired or invalid, auto logout
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
        console.warn('Session expired. Redirecting to login.');
        localStorage.removeItem('cc_token');
        localStorage.removeItem('cc_user');
        localStorage.removeItem('cc_profile');
        if (!window.location.pathname.includes('login.html')) {
          window.location.href = '/login.html?expired=1';
        }
      }
      throw new Error(result.message || `Request failed with status ${response.status}`);
    }

    return result;
  } catch (error) {
    console.error(`API Error [${method} ${endpoint}]:`, error);
    throw error;
  }
}

/**
 * Toast Notification System
 */
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;

  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    error: 'bi-exclamation-octagon-fill text-danger',
    warning: 'bi-exclamation-triangle-fill text-warning',
    info: 'bi-info-circle-fill text-primary'
  };

  toast.innerHTML = `
    <i class="bi ${iconMap[type] || iconMap.info} fs-5"></i>
    <div class="flex-grow-1">
      <div class="fw-semibold text-dark small mb-0">${message}</div>
    </div>
    <button type="button" class="btn-close btn-close-sm" aria-label="Close"></button>
  `;

  toast.querySelector('.btn-close').addEventListener('click', () => {
    toast.remove();
  });

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }
  }, duration);
}

/**
 * Status Badge Renderer
 */
function renderStatusBadge(status) {
  const s = status || 'Pending';
  switch (s) {
    case 'Selected':
      return `<span class="badge-status badge-selected"><i class="bi bi-trophy-fill"></i> Selected</span>`;
    case 'Shortlisted':
      return `<span class="badge-status badge-shortlisted"><i class="bi bi-star-fill"></i> Shortlisted</span>`;
    case 'Under Review':
      return `<span class="badge-status badge-under-review"><i class="bi bi-clock-history"></i> Under Review</span>`;
    case 'Rejected':
      return `<span class="badge-status badge-rejected"><i class="bi bi-x-circle-fill"></i> Rejected</span>`;
    case 'Pending':
    default:
      return `<span class="badge-status badge-pending"><i class="bi bi-hourglass-split"></i> Pending</span>`;
  }
}

/**
 * Format Date Helpers
 */
function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatDeadline(dateStr) {
  if (!dateStr) return 'No deadline specified';
  const d = new Date(dateStr);
  const now = new Date();
  const diffTime = d - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const formatted = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  if (diffDays < 0) {
    return `<span class="text-danger fw-semibold"><i class="bi bi-x-circle"></i> Closed (${formatted})</span>`;
  } else if (diffDays <= 3) {
    return `<span class="text-danger fw-semibold"><i class="bi bi-fire"></i> ${diffDays} day(s) left (${formatted})</span>`;
  } else if (diffDays <= 7) {
    return `<span class="text-warning fw-semibold"><i class="bi bi-clock"></i> ${diffDays} days left</span>`;
  }
  return `<span class="text-muted"><i class="bi bi-calendar-event"></i> ${formatted}</span>`;
}
