// CareerCompass Dynamic Navbar Component

function initNavbar() {
  const navContainer = document.getElementById('navbarContainer');
  if (!navContainer) return;

  const user = Auth.getUser();
  const currentPath = window.location.pathname;

  let authNavItems = '';
  let portalLink = '';

  if (Auth.isLoggedIn()) {
    if (Auth.isAdmin()) {
      portalLink = `
        <li class="nav-item">
          <a class="nav-link ${currentPath.includes('admin') ? 'active' : ''}" href="/admin-dashboard.html">
            <i class="bi bi-shield-lock-fill text-primary me-1"></i> Admin Console
          </a>
        </li>
      `;
    } else {
      portalLink = `
        <li class="nav-item">
          <a class="nav-link ${currentPath.includes('dashboard.html') ? 'active' : ''}" href="/dashboard.html">
            <i class="bi bi-speedometer2 me-1"></i> Dashboard
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link ${currentPath.includes('applications.html') ? 'active' : ''}" href="/applications.html">
            <i class="bi bi-briefcase me-1"></i> My Applications
          </a>
        </li>
      `;
    }

    authNavItems = `
      <li class="nav-item position-relative me-2">
        <a class="nav-link ${currentPath.includes('notifications.html') ? 'active' : ''}" href="/notifications.html" title="Notifications">
          <i class="bi bi-bell fs-5"></i>
          <span id="navNotifBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger d-none" style="font-size: 0.65rem;">
            0
          </span>
        </a>
      </li>
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle d-flex align-items-center gap-2 fw-semibold text-dark" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
          <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm" style="width: 32px; height: 32px; font-size: 0.85rem;">
            ${user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span class="d-none d-md-inline">${user.name.split(' ')[0]}</span>
        </a>
        <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-2" style="min-width: 200px; border-radius: 12px;">
          <li class="px-2 py-1 mb-1 border-bottom">
            <p class="mb-0 fw-bold small text-dark">${user.name}</p>
            <p class="mb-0 text-muted" style="font-size: 0.75rem;">${user.email}</p>
            <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-primary'} text-white" style="font-size: 0.65rem; text-transform: uppercase;">${user.role}</span>
          </li>
          ${
            Auth.isStudent()
              ? `<li><a class="dropdown-item rounded py-2 small" href="/profile.html"><i class="bi bi-person-circle me-2 text-primary"></i> My Profile</a></li>
                 <li><a class="dropdown-item rounded py-2 small" href="/applications.html"><i class="bi bi-journal-check me-2 text-primary"></i> Application Status</a></li>`
              : `<li><a class="dropdown-item rounded py-2 small" href="/admin-dashboard.html"><i class="bi bi-grid-fill me-2 text-primary"></i> Admin Overview</a></li>
                 <li><a class="dropdown-item rounded py-2 small" href="/admin-reports.html"><i class="bi bi-bar-chart-line-fill me-2 text-primary"></i> Analytics Reports</a></li>`
          }
          <li><hr class="dropdown-divider my-1"></li>
          <li><a class="dropdown-item rounded py-2 small text-danger" href="javascript:void(0)" onclick="Auth.logout()"><i class="bi bi-box-arrow-right me-2"></i> Log Out</a></li>
        </ul>
      </li>
    `;
  } else {
    authNavItems = `
      <li class="nav-item me-2">
        <a class="btn btn-outline-custom btn-sm px-3" href="/login.html">
          <i class="bi bi-box-arrow-in-right me-1"></i> Log In
        </a>
      </li>
      <li class="nav-item">
        <a class="btn btn-accent btn-sm px-3" href="/register.html">
          <i class="bi bi-person-plus-fill me-1"></i> Register
        </a>
      </li>
    `;
  }

  navContainer.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-custom sticky-top">
      <div class="container-fluid px-lg-4">
        <a class="navbar-brand" href="/">
          <div class="brand-icon">
            <i class="bi bi-compass"></i>
          </div>
          <span>Career<span class="text-primary">Compass</span></span>
        </a>

        <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
          <i class="bi bi-list fs-2 text-dark"></i>
        </button>

        <div class="collapse navbar-collapse" id="mainNavbar">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-1">
            <li class="nav-item">
              <a class="nav-link ${currentPath === '/' || currentPath === '/index.html' ? 'active' : ''}" href="/">
                <i class="bi bi-house-door me-1"></i> Home
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link ${currentPath.includes('jobs.html') || currentPath.includes('job-details.html') ? 'active' : ''}" href="/jobs.html">
                <i class="bi bi-briefcase me-1"></i> Placements & Jobs
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link ${currentPath.includes('higher-ed.html') || currentPath.includes('course-details.html') ? 'active' : ''}" href="/higher-ed.html">
                <i class="bi bi-mortarboard me-1"></i> Higher Education
              </a>
            </li>
            ${portalLink}
          </ul>

          <ul class="navbar-nav ms-auto align-items-center flex-row gap-2">
            ${authNavItems}
          </ul>
        </div>
      </div>
    </nav>
  `;

  // Fetch unread notifications count if user is logged in
  if (Auth.isLoggedIn()) {
    apiCall('/notifications?limit=1')
      .then(res => {
        if (res.success && res.unreadCount > 0) {
          const badge = document.getElementById('navNotifBadge');
          if (badge) {
            badge.innerText = res.unreadCount > 9 ? '9+' : res.unreadCount;
            badge.classList.remove('d-none');
          }
        }
      })
      .catch(() => {});
  }
}

// Auto-run when DOM is ready
document.addEventListener('DOMContentLoaded', initNavbar);
