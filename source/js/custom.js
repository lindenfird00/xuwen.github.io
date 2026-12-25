(function () {
  function init() {
    var btn = document.querySelector('.sidebar-toggle');
    var sidebar = document.querySelector('.sidebar');
    if (!btn || !sidebar) return;

    function setOpen(open) {
      document.body.classList.toggle('sidebar-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!document.body.classList.contains('sidebar-open'));
    });

    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('sidebar-open')) return;
      if (sidebar.contains(e.target) || btn.contains(e.target)) return;
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
        setOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ===== Giscus 评论懒加载 + 主题同步 ===== */
(function () {
  function currentTheme() {
    var mode = document.documentElement.dataset.mode;
    var light = 'https://cdn.jsdelivr.net/gh/lindenfird00/blog-comments@main/themes/giscus-light.css';
    var dark  = 'https://cdn.jsdelivr.net/gh/lindenfird00/blog-comments@main/themes/giscus-dark.css';
    if (mode === 'dark') return dark;
    if (mode === 'light') return light;
    return matchMedia('(prefers-color-scheme: dark)').matches ? dark : light;
  }

  function loadGiscus(host) {
    if (host.dataset.giscusLoaded === '1') return;
    host.dataset.giscusLoaded = '1';
    var s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.setAttribute('data-repo', host.dataset.repo);
    s.setAttribute('data-repo-id', host.dataset.repoId);
    s.setAttribute('data-category', host.dataset.category);
    s.setAttribute('data-category-id', host.dataset.categoryId);
    s.setAttribute('data-mapping', host.dataset.mapping || 'pathname');
    s.setAttribute('data-strict', '0');
    s.setAttribute('data-reactions-enabled', '1');
    s.setAttribute('data-emit-metadata', '0');
    s.setAttribute('data-input-position', 'top');
    s.setAttribute('data-theme', currentTheme());
    s.setAttribute('data-lang', host.dataset.lang || 'zh-CN');
    s.crossOrigin = 'anonymous';
    s.async = true;
    host.appendChild(s);
  }

  function initGiscus() {
    var host = document.querySelector('.giscus');
    if (!host || !host.dataset.repo) return;

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadGiscus(host);
            io.disconnect();
          }
        });
      }, { rootMargin: '200px' });
      io.observe(host);
    } else {
      loadGiscus(host);
    }

    var mo = new MutationObserver(function () {
      var iframe = document.querySelector('iframe.giscus-frame');
      if (!iframe) return;
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: currentTheme() } } },
        'https://giscus.app'
      );
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-mode']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGiscus);
  } else {
    initGiscus();
  }
})();
