(function () {
    document.documentElement.classList.add('js-reveal-ready');

    window.addEventListener('pageshow', function () {
        document.body.classList.remove('is-leaving');
    });

    let revealObserver = null;

    function revealElement(el) {
        if (el.dataset.revealed === 'true') return;
        el.dataset.revealed = 'true';
        const delay = el.getAttribute('data-reveal-delay');
        if (delay) {
            el.style.transitionDelay = delay;
        }
        el.classList.add('is-visible');
        const delayMs = delay ? parseFloat(delay) * 1000 : 0;
        setTimeout(function () {
            el.classList.add('reveal-done');
            el.style.transitionDelay = '';
            el.style.willChange = 'auto';
        }, delayMs + 1700);
    }

    function initScrollReveal() {
        const revealEls = document.querySelectorAll('.reveal-on-scroll:not([data-reveal-bound="true"])');
        if (!revealEls.length) return;

        if (!('IntersectionObserver' in window)) {
            revealEls.forEach(function (el) {
                el.dataset.revealBound = 'true';
                el.classList.add('is-visible');
            });
            return;
        }

        if (!revealObserver) {
            revealObserver = new IntersectionObserver(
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
                    rootMargin: '0px 0px -48px 0px'
                }
            );
        }

        revealEls.forEach(function (el) {
            el.dataset.revealBound = 'true';
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) {
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        revealElement(el);
                    });
                });
            } else {
                revealObserver.observe(el);
            }
        });
    }

    function initSmoothWheelScroll() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const isTouchPrimary = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (isTouchPrimary) {
            return;
        }

        document.documentElement.style.scrollBehavior = 'auto';

        let currentY = window.scrollY;
        let targetY = window.scrollY;
        let rafId = null;
        let isWheelAnimating = false;
        let lastTime = 0;

        function canScrollInternally(target, deltaY) {
            let el = target;
            while (el && el !== document.body && el !== document.documentElement) {
                const style = window.getComputedStyle(el);
                const overflowY = style.overflowY;
                if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
                    const atTop = el.scrollTop <= 0 && deltaY < 0;
                    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
                    if (!atTop && !atBottom) {
                        return true;
                    }
                }
                el = el.parentElement;
            }
            return false;
        }

        function animateScroll(timestamp) {
            if (!lastTime) lastTime = timestamp;
            const dt = Math.min(timestamp - lastTime, 50);
            lastTime = timestamp;

            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            if (targetY < 0) targetY = 0;
            if (targetY > maxScroll) targetY = maxScroll;

            const diff = targetY - currentY;
            if (Math.abs(diff) < 0.35) {
                window.scrollTo(0, targetY);
                currentY = targetY;
                isWheelAnimating = false;
                rafId = null;
                lastTime = 0;
                return;
            }

            const ease = 1 - Math.pow(1 - 0.055, dt / 16.667);
            currentY += diff * ease;
            window.scrollTo(0, currentY);
            rafId = requestAnimationFrame(animateScroll);
        }

        window.addEventListener('scroll', function () {
            if (!isWheelAnimating) {
                currentY = window.scrollY;
                targetY = window.scrollY;
            }
        }, { passive: true });

        window.addEventListener('wheel', function (e) {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (canScrollInternally(e.target, e.deltaY)) return;

            e.preventDefault();

            if (!isWheelAnimating) {
                currentY = window.scrollY;
                targetY = window.scrollY;
                isWheelAnimating = true;
                lastTime = 0;
            }

            let delta = e.deltaY;
            if (e.deltaMode === 1) delta *= 32;
            else if (e.deltaMode === 2) delta *= window.innerHeight;

            targetY += delta * 0.85;

            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            if (targetY < 0) targetY = 0;
            if (targetY > maxScroll) targetY = maxScroll;

            if (!rafId) {
                rafId = requestAnimationFrame(animateScroll);
            }
        }, { passive: false });
    }

    function initComicHero() {
        const wordEl = document.getElementById('comicHelloWord');
        if (!wordEl) return;

        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const chars = Array.prototype.slice.call(wordEl.querySelectorAll('.comic-char'));
        if (!chars.length) return;

        const allStyles = ['typo-1', 'typo-2', 'typo-3', 'typo-4', 'typo-5', 'typo-6', 'typo-7'];
        const currentStyles = ['typo-1', 'typo-2', 'typo-3', 'typo-4', 'typo-5'];
        const intervals = [340, 430, 310, 490, 380];

        chars.forEach(function (charEl, idx) {
            const intervalMs = intervals[idx % intervals.length];
            setInterval(function () {
                const usedByOthers = currentStyles.filter(function (_, i) {
                    return i !== idx;
                });
                const candidates = allStyles.filter(function (styleName) {
                    return styleName !== currentStyles[idx] && usedByOthers.indexOf(styleName) === -1;
                });
                const nextStyle = candidates[Math.floor(Math.random() * candidates.length)];

                charEl.classList.remove(currentStyles[idx]);
                currentStyles[idx] = nextStyle;
                charEl.classList.add(nextStyle);
            }, intervalMs);
        });
    }

    window.initScrollReveal = initScrollReveal;

    document.addEventListener('DOMContentLoaded', function () {
        initScrollReveal();
        initSmoothWheelScroll();
        initComicHero();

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
