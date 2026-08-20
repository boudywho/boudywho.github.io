/**
 * BOUDY // DIGITAL HUB - CLIENT CORE ENGINE
 * Fully verified time, search, filter, theme, and navigation controller.
 */

(function () {
  'use strict';

  // --- 1. Live System Time ---
  function updateTime() {
    const timeElements = document.querySelectorAll('.system-time, #date');
    if (!timeElements || timeElements.length === 0) return;

    try {
      const now = new Date();
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const dayName = days[now.getDay()];
      
      const pad = function (n) { return String(n).padStart(2, '0'); };
      const hours = pad(now.getHours());
      const minutes = pad(now.getMinutes());
      const seconds = pad(now.getSeconds());
      const day = pad(now.getDate());
      const month = pad(now.getMonth() + 1);
      const year = now.getFullYear();

      const timeString = dayName + ' ' + hours + ':' + minutes + ':' + seconds + ' // ' + day + '.' + month + '.' + year;

      timeElements.forEach(function (el) {
        el.textContent = timeString;
      });
    } catch (e) {
      console.error('Time update error:', e);
    }
  }

  // --- 2. Theme Manager ---
  const THEME_KEY = 'boudy_theme_pref';

  function getPreferredTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored) return stored;
    } catch (e) {
      // ignore storage error
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      // ignore storage error
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }

  // Set initial theme immediately
  setTheme(getPreferredTheme());

  // --- 3. Robust Search & Category Filtering ---
  function setupSearchAndFilters() {
    const searchInput = document.querySelector('.search-input');
    const filterPills = document.querySelectorAll('.filter-pill');
    const bentoCards = document.querySelectorAll('.bento-card');
    const bentoGrid = document.querySelector('.bento-grid');

    let currentCategory = 'all';
    let searchQuery = '';

    // Create or find no-results element
    let noResultsEl = document.querySelector('.no-results');
    if (!noResultsEl && bentoGrid) {
      noResultsEl = document.createElement('div');
      noResultsEl.className = 'no-results';
      noResultsEl.style.display = 'none';
      noResultsEl.textContent = 'NO MATCHING MODULES OR LINKS FOUND // TRY ANOTHER QUERY';
      bentoGrid.appendChild(noResultsEl);
    }

    function applyFilter() {
      let totalVisibleCards = 0;

      bentoCards.forEach(function (card) {
        const cardCategory = card.getAttribute('data-category') || '';
        const listItems = card.querySelectorAll('.link-stack li');
        
        const categoryMatches = currentCategory === 'all' || cardCategory === currentCategory;

        if (!categoryMatches) {
          card.style.display = 'none';
          return;
        }

        let visibleItemsInCard = 0;

        if (listItems.length > 0) {
          listItems.forEach(function (li) {
            const text = (li.textContent || '').toLowerCase();
            const linkEl = li.querySelector('a');
            const linkHref = (linkEl ? linkEl.getAttribute('href') : '').toLowerCase();
            const matchesSearch = !searchQuery || text.indexOf(searchQuery) !== -1 || linkHref.indexOf(searchQuery) !== -1;

            if (matchesSearch) {
              li.style.display = '';
              visibleItemsInCard++;
            } else {
              li.style.display = 'none';
            }
          });
        } else {
          const cardText = (card.textContent || '').toLowerCase();
          if (!searchQuery || cardText.indexOf(searchQuery) !== -1) {
            visibleItemsInCard = 1;
          }
        }

        if (visibleItemsInCard > 0) {
          card.style.display = '';
          totalVisibleCards++;
        } else {
          card.style.display = 'none';
        }
      });

      if (noResultsEl) {
        noResultsEl.style.display = totalVisibleCards === 0 ? 'block' : 'none';
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        searchQuery = (e.target.value || '').trim().toLowerCase();
        applyFilter();
      });
    }

    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function (e) {
        e.preventDefault();
        filterPills.forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');
        currentCategory = pill.getAttribute('data-filter') || 'all';
        applyFilter();
      });
    });
  }

  // --- 4. Global Keyboard Navigation ---
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA'].indexOf(activeTag) !== -1) {
        if (e.key === 'Escape') {
          document.activeElement.blur();
        }
        return;
      }

      switch (e.key) {
        case '1':
          if (!window.location.pathname.endsWith('index.html') && window.location.pathname !== '/' && !window.location.pathname.endsWith('/')) {
            window.location.href = 'index.html';
          }
          break;
        case '2':
          if (!window.location.pathname.endsWith('links.html')) {
            window.location.href = 'links.html';
          }
          break;
        case 't':
        case 'T':
          toggleTheme();
          break;
        case '/':
          const searchInput = document.querySelector('.search-input');
          if (searchInput) {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
          }
          break;
      }
    });
  }

  // Immediate time tick
  updateTime();
  setInterval(updateTime, 1000);

  // Initialize interactive components when DOM is ready
  function init() {
    updateTime();
    document.querySelectorAll('.dock-theme-toggle, #themeToggle').forEach(function (btn) {
      btn.addEventListener('click', toggleTheme);
    });
    setupSearchAndFilters();
    setupKeyboardShortcuts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
