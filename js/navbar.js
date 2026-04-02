/* ============================================================
   NAVBAR.JS — Dropdown & active state helpers
   ============================================================ */
// Navbar logic is handled in main.js
// This file can be used for additional navbar-specific behaviour

document.addEventListener('DOMContentLoaded', () => {
  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item-dropdown')) {
      document.querySelectorAll('.dropdown-menu').forEach(m => {
        m.style.opacity = '';
        m.style.visibility = '';
      });
    }
  });
});
