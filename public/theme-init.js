(function () {
  try {
    if (window.localStorage.getItem('calendar_q_theme_v1') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    // Ignore storage access errors in restricted contexts
  }
})();
