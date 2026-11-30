(function () {
    document.documentElement.classList.add('js-reveal-ready');

    window.addEventListener('pageshow', function () {
        document.body.classList.remove('is-leaving');
    });

    function initScrollReveal() {
        const revealEls = document.querySelectorAll('.reveal-on-scroll');
        if (!revealEls.length) return;

        if (!('IntersectionObserver' in window)) {
            revealEls.forEach(function (el) {
                el.classList.add('is-visible');
            });
            return;
        }

        function revealElement(el) {
            const delay = el.getAttribute('data-reveal-delay');
            if (delay) {
                el.style.transitionDelay = delay;
            }
            el.classList.add('is-visible');
            const delayMs = delay ? parseFloat(delay) * 1000 : 0;
            setTimeout(function () {
                el.style.transitionDelay = '';
            }, delayMs + 950);
        }

        const observer = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        revealElement(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: '0px 0px -24px 0px'
            }
        );

        revealEls.forEach(function (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.95) {
                requestAnimationFrame(function () {
                    revealElement(el);
                });
            } else {
                observer.observe(el);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initScrollReveal();

        const links = document.querySelectorAll('a[href]');
        links.forEach(function (link) {
            link.addEventListener('click', function (e) {
                const href = link.getAttribute('href');

                if (
                    !href ||
                    href.startsWith('#') ||
                    href.startsWith('mailto:') ||
                    href.startsWith('tel:') ||
                    href.startsWith('http://') ||
                    href.startsWith('https://') ||
                    link.target === '_blank' ||
                    e.ctrlKey ||
                    e.metaKey ||
                    e.shiftKey ||
                    e.altKey
                ) {
                    return;
                }

                e.preventDefault();

                let targetUrl = href;
                const savedName = sessionStorage.getItem('namaPengunjung');
                if (href === 'dashboard.html' && savedName && !href.includes('nama=')) {
                    targetUrl = 'dashboard.html?nama=' + encodeURIComponent(savedName);
                }

                document.body.classList.add('is-leaving');

                setTimeout(function () {
                    window.location.href = targetUrl;
                }, 380);
            });
        });

        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', function (e) {
                const btnSubmit = document.getElementById('btnMasuk');
                const namaInput = document.getElementById('nama');
                const customInput = document.getElementById('inputCustom1');

                if (namaInput && namaInput.value.trim() !== '') {
                    sessionStorage.setItem('namaPengunjung', namaInput.value.trim());
                }
                if (customInput && customInput.value.trim() !== '') {
                    sessionStorage.setItem('custom1Pengunjung', customInput.value.trim());
                }

                if (btnSubmit) {
                    btnSubmit.innerHTML = '✨ Membuka Dashboard...';
                    btnSubmit.style.transform = 'scale(0.98)';
                    btnSubmit.style.opacity = '0.9';
                }

                e.preventDefault();
                document.body.classList.add('is-leaving');

                setTimeout(function () {
                    loginForm.submit();
                }, 380);
            });
        }

        const namaPengunjungEl = document.getElementById('namaPengunjung');
        if (namaPengunjungEl) {
            const urlParams = new URLSearchParams(window.location.search);
            const namaDariUrl = urlParams.get('nama');
            const namaDariStorage = sessionStorage.getItem('namaPengunjung');

            if (namaDariUrl && namaDariUrl.trim() !== '') {
                namaPengunjungEl.textContent = namaDariUrl;
                sessionStorage.setItem('namaPengunjung', namaDariUrl.trim());
            } else if (namaDariStorage && namaDariStorage.trim() !== '') {
                namaPengunjungEl.textContent = namaDariStorage;
            }
        }
    });
})();
