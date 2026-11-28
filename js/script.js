/**
 * ============================================================================
 * Galaxy Web Dev - Cosmic Engine
 * Desktop: Lenis Smooth Scroll + GSAP ScrollTrigger + Interactive Magnetism
 * Mobile: Native 120Hz Inertia Scroll + Bottom App Tab Bar + Light Particles
 * ============================================================================
 */

(function () {
    'use strict';

    const isCoarsePointer = Boolean(
        window.matchMedia && window.matchMedia('(pointer: coarse)').matches
    );
    const prefersReducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    // ------------------------------------------------------------------------
    // 1. Smooth Scroll Initialization (Desktop Lenis, Mobile Native Momentum)
    // ------------------------------------------------------------------------
    let lenis = null;

    function initSmoothScroll() {
        const useLenis = !isCoarsePointer && !prefersReducedMotion && typeof Lenis !== 'undefined';

        if (useLenis) {
            lenis = new Lenis({
                duration: 1.15,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.0,
                touchMultiplier: 1.8,
                infinite: false,
            });

            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                gsap.registerPlugin(ScrollTrigger);
                lenis.on('scroll', ScrollTrigger.update);

                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });

                gsap.ticker.lagSmoothing(0);
            } else {
                function raf(time) {
                    lenis.raf(time);
                    requestAnimationFrame(raf);
                }
                requestAnimationFrame(raf);
            }

            window.galaxyLenis = lenis;
        } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
        }

        // Intercept hash navigation for smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();

                        document.querySelectorAll('.nav-link').forEach((nl) => nl.classList.remove('active'));
                        this.classList.add('active');

                        if (lenis) {
                            lenis.scrollTo(targetEl, {
                                offset: -70,
                                duration: 1.1,
                                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                            });
                        } else {
                            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }

                        closeMobileDrawer();
                    }
                }
            });
        });
    }

    // ------------------------------------------------------------------------
    // 2. Video Background Optimization & Battery/Data Safeguard
    // ------------------------------------------------------------------------
    function initBackgroundVideo() {
        const video = document.querySelector('.video-bg');
        if (!video) return;

        const saveData = navigator.connection && navigator.connection.saveData;
        if (prefersReducedMotion || saveData) {
            video.pause();
            video.style.display = 'none';
            return;
        }

        video.muted = true;
        video.playbackRate = 0.95;

        const tryPlay = () => {
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    const enableVideo = () => {
                        video.play().catch(() => {});
                    };
                    document.addEventListener('click', enableVideo, { once: true });
                    document.addEventListener('touchstart', enableVideo, { once: true, passive: true });
                });
            }
        };

        tryPlay();

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                video.pause();
            } else {
                video.play().catch(() => {});
            }
        });
    }

    // ------------------------------------------------------------------------
    // 3. Navbar Scroll State & Back to Top (Passive Listener + GSAP)
    // ------------------------------------------------------------------------
    function initScrollChrome() {
        const navbar = document.querySelector('.navbar');
        const backToTop = document.querySelector('.back-to-top');

        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY || window.pageYOffset || 0;
                if (navbar) {
                    navbar.classList.toggle('scrolled', y > 40);
                }
                if (backToTop) {
                    backToTop.classList.toggle('visible', y > 320);
                }
                ticking = false;
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        if (backToTop) {
            backToTop.addEventListener('click', () => {
                if (lenis) {
                    lenis.scrollTo(0, { duration: 1.1 });
                } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        }
    }

    // ------------------------------------------------------------------------
    // 4. GSAP Animations & ScrollTriggers (Snappy on Mobile)
    // ------------------------------------------------------------------------
    function initGsapAnimations() {
        if (prefersReducedMotion || typeof gsap === 'undefined') return;

        const isCompact = window.innerWidth <= 768 || isCoarsePointer;
        const dur = isCompact ? 0.5 : 0.85;
        const yOffset = isCompact ? 16 : 35;

        // --- Hero Entrance Timeline ---
        const heroTl = gsap.timeline({
            defaults: { ease: 'power3.out' },
            onComplete: () => {
                gsap.set('.hero-badge, .hero-title, .hero-desc, .hero-cta .btn, .hero-trust-bar', {
                    clearProps: 'opacity,transform,scale',
                });
            },
        });

        if (document.querySelector('.hero-badge')) {
            heroTl.fromTo(
                '.hero-badge',
                { y: -15, opacity: 0 },
                { y: 0, opacity: 1, duration: dur * 0.85, delay: 0.05 }
            );
        }

        if (document.querySelector('.hero-title')) {
            heroTl.fromTo(
                '.hero-title',
                { y: yOffset, opacity: 0 },
                { y: 0, opacity: 1, duration: dur },
                '-=0.35'
            );
        }

        if (document.querySelector('.hero-desc')) {
            heroTl.fromTo(
                '.hero-desc',
                { y: yOffset * 0.7, opacity: 0 },
                { y: 0, opacity: 1, duration: dur * 0.9 },
                '-=0.4'
            );
        }

        if (document.querySelector('.hero-cta')) {
            heroTl.fromTo(
                '.hero-cta .btn',
                { scale: 0.95, y: 12, opacity: 0 },
                { scale: 1, y: 0, opacity: 1, duration: dur * 0.8, stagger: 0.08, ease: 'power2.out' },
                '-=0.35'
            );
        }

        if (document.querySelector('.hero-trust-bar')) {
            heroTl.fromTo(
                '.hero-trust-bar',
                { y: 16, opacity: 0 },
                { y: 0, opacity: 1, duration: dur * 0.85 },
                '-=0.3'
            );
        }

        // --- ScrollTrigger Section Reveals ---
        if (typeof ScrollTrigger !== 'undefined') {
            // Active Navigation Scroll Spy
            const sections = document.querySelectorAll('section[id]');
            sections.forEach((sec) => {
                ScrollTrigger.create({
                    trigger: sec,
                    start: 'top 50%',
                    end: 'bottom 50%',
                    onEnter: () => updateActiveNav(sec.id),
                    onEnterBack: () => updateActiveNav(sec.id),
                });
            });

            function updateActiveNav(id) {
                document.querySelectorAll('.nav-menu .nav-link').forEach((link) => {
                    const href = link.getAttribute('href');
                    if (href === `#${id}`) {
                        link.classList.add('active');
                    } else if (href && href.startsWith('#')) {
                        link.classList.remove('active');
                    }
                });
            }

            // Section Headers Reveal
            gsap.utils.toArray('.section-header').forEach((header) => {
                gsap.fromTo(
                    header.children,
                    { y: yOffset * 0.8, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: dur,
                        stagger: isCompact ? 0.06 : 0.12,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: header,
                            start: 'top 92%',
                            once: true,
                        },
                    }
                );
            });

            // Services Cards Stagger
            const serviceCards = gsap.utils.toArray('.service-card');
            if (serviceCards.length) {
                gsap.fromTo(
                    serviceCards,
                    { y: yOffset, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: dur * 0.9,
                        stagger: isCompact ? 0.05 : 0.1,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.services-grid',
                            start: 'top 92%',
                            once: true,
                        },
                    }
                );
            }

            // Why Us Reason Cards Stagger
            const reasonCards = gsap.utils.toArray('.reason-card');
            if (reasonCards.length) {
                gsap.fromTo(
                    reasonCards,
                    { y: yOffset, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: dur * 0.9,
                        stagger: isCompact ? 0.05 : 0.08,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.reasons-grid',
                            start: 'top 92%',
                            once: true,
                        },
                    }
                );
            }

            // About Section Container
            if (document.querySelector('.about-box')) {
                gsap.fromTo(
                    '.about-box',
                    { y: yOffset, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: dur,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.about-box',
                            start: 'top 90%',
                            once: true,
                        },
                    }
                );
            }

            // Stats Counter Animation
            const stats = document.querySelectorAll('.stat h4');
            if (stats.length) {
                ScrollTrigger.create({
                    trigger: '.stats',
                    start: 'top 92%',
                    once: true,
                    onEnter: () => {
                        stats.forEach((statEl) => {
                            const rawText = statEl.textContent.trim();
                            const targetVal = parseInt(rawText, 10);
                            const suffix = rawText.replace(/[0-9]/g, '');

                            if (!isNaN(targetVal)) {
                                const counterObj = { val: 0 };
                                gsap.to(counterObj, {
                                    val: targetVal,
                                    duration: isCompact ? 1.1 : 1.8,
                                    ease: 'power2.out',
                                    onUpdate: () => {
                                        statEl.textContent = Math.floor(counterObj.val) + suffix;
                                    },
                                });
                            }
                        });
                    },
                });
            }

            // Contact Container Entrance
            if (document.querySelector('.contact-container')) {
                gsap.fromTo(
                    '.contact-container',
                    { y: yOffset, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: dur,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.contact-container',
                            start: 'top 90%',
                            once: true,
                        },
                    }
                );
            }

            window.addEventListener('load', () => {
                ScrollTrigger.refresh();
            });
        }
    }

    // ------------------------------------------------------------------------
    // 5. Desktop-Only Interactive Mouse Spotlight & Magnetic Buttons
    // ------------------------------------------------------------------------
    function initCardSpotlight() {
        if (isCoarsePointer || prefersReducedMotion) return;

        const cards = document.querySelectorAll('.service-card, .reason-card, .contact-card, .about-card-mini');
        cards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        });
    }

    function initMagneticButtons() {
        if (isCoarsePointer || prefersReducedMotion) return;

        const magneticBtns = document.querySelectorAll('.btn-cosmic, .btn-glass-dark, .btn-beam, .btn-nav-contact');
        magneticBtns.forEach((btn) => {
            btn.addEventListener('mousemove', function (e) {
                const rect = this.getBoundingClientRect();
                const pullX = (e.clientX - rect.left - rect.width / 2) * 0.16;
                const pullY = (e.clientY - rect.top - rect.height / 2) * 0.16;

                if (typeof gsap !== 'undefined') {
                    gsap.to(this, { x: pullX, y: pullY, duration: 0.25, ease: 'power2.out' });
                }
            });

            btn.addEventListener('mouseleave', function () {
                if (typeof gsap !== 'undefined') {
                    gsap.to(this, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1.1, 0.4)' });
                }
            });
        });
    }

    // ------------------------------------------------------------------------
    // 6. Native-App Mobile Bottom Navigation Bar
    // ------------------------------------------------------------------------
    function initMobileBottomNav() {
        if (document.querySelector('.mobile-bottom-nav')) return;

        let currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        if (currentPage === '' || currentPage === '/') currentPage = 'index.html';
        if (currentPage === 'works.html' || currentPage === 'projects.html') currentPage = 'my-works.html';

        const navItems = [
            {
                href: 'index.html',
                icon: 'fas fa-home',
                en: 'Home',
                fr: 'Accueil',
                ar: 'الرئيسية',
                active: currentPage === 'index.html',
            },
            {
                href: 'services.html',
                icon: 'fas fa-layer-group',
                en: 'Services',
                fr: 'Services',
                ar: 'الخدمات',
                active: currentPage === 'services.html',
            },
            {
                href: 'my-works.html',
                icon: 'fas fa-briefcase',
                en: 'Works',
                fr: 'Projets',
                ar: 'أعمالي',
                active: currentPage === 'my-works.html',
            },
            {
                href: 'about.html',
                icon: 'fas fa-compass',
                en: 'About',
                fr: 'À Propos',
                ar: 'من نحن',
                active: currentPage === 'about.html',
            },
            {
                href: 'contact.html',
                icon: 'fas fa-paper-plane',
                en: 'Contact',
                fr: 'Contact',
                ar: 'اتصل',
                active: currentPage === 'contact.html',
            },
        ];

        const bottomNav = document.createElement('nav');
        bottomNav.className = 'mobile-bottom-nav';
        bottomNav.setAttribute('aria-label', 'Mobile navigation');

        bottomNav.innerHTML = navItems
            .map(
                (item) => `
            <a href="${item.href}" class="mobile-bottom-item${item.active ? ' active' : ''}"${item.active ? ' aria-current="page"' : ''}>
                <i class="${item.icon}"></i>
                <span data-en="${item.en}" data-fr="${item.fr}" data-ar="${item.ar}">${item.en}</span>
            </a>`
            )
            .join('');

        // Smooth scroll to top when tapping active Home tab on index.html
        const homeLink = bottomNav.querySelector('a[href="index.html"]');
        if (homeLink && currentPage === 'index.html') {
            homeLink.addEventListener('click', (e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        document.body.appendChild(bottomNav);
    }

    // ------------------------------------------------------------------------
    // 7. Mobile Navigation Drawer + Backdrop + CTA
    // ------------------------------------------------------------------------
    let closeMobileDrawer = () => {};

    function initMobileNav() {
        const toggle = document.querySelector('.mobile-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (!toggle || !navMenu) return;

        // Append CTA inside drawer for narrow phone screens where header button hides
        if (!navMenu.querySelector('.mobile-drawer-cta')) {
            const ctaLi = document.createElement('li');
            ctaLi.className = 'mobile-drawer-cta';
            ctaLi.innerHTML = `
                <a href="contact.html" class="btn btn-cosmic">
                    <span data-en="Let's Talk" data-fr="Parlons-en" data-ar="تحدث معنا">Let's Talk</span>
                    <i class="fas fa-arrow-right"></i>
                </a>`;
            navMenu.appendChild(ctaLi);
        }

        // Create backdrop overlay
        let backdrop = document.querySelector('.mobile-menu-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.className = 'mobile-menu-backdrop';
            document.body.appendChild(backdrop);
        }

        const setOpen = (isOpen) => {
            toggle.classList.toggle('active', isOpen);
            toggle.setAttribute('aria-expanded', String(isOpen));
            navMenu.classList.toggle('open', isOpen);
            backdrop.classList.toggle('active', isOpen);
            document.body.classList.toggle('menu-open', isOpen);
        };

        closeMobileDrawer = () => setOpen(false);

        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
            setOpen(!navMenu.classList.contains('open'));
        });

        backdrop.addEventListener('click', closeMobileDrawer);

        navMenu.querySelectorAll('.nav-link, .mobile-drawer-cta a').forEach((link) => {
            link.addEventListener('click', closeMobileDrawer);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                closeMobileDrawer();
            }
        });

        window.addEventListener(
            'resize',
            () => {
                if (window.innerWidth > 960 && navMenu.classList.contains('open')) {
                    closeMobileDrawer();
                }
            },
            { passive: true }
        );
    }

    // ------------------------------------------------------------------------
    // 8. Language Switcher (EN, FR, AR with RTL support)
    // ------------------------------------------------------------------------
    class LanguageSwitcher {
        constructor() {
            this.currentLang = localStorage.getItem('galaxy_lang') || 'en';
            this.init();
        }

        init() {
            this.setLanguage(this.currentLang);
            this.bindEvents();
        }

        bindEvents() {
            document.querySelectorAll('.lang-btn').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    const targetLang = e.currentTarget.dataset.lang;
                    if (targetLang) {
                        this.setLanguage(targetLang);
                    }
                });
            });
        }

        setLanguage(lang) {
            this.currentLang = lang;
            localStorage.setItem('galaxy_lang', lang);

            document.querySelectorAll('[data-en]').forEach((el) => {
                const text = el.dataset[lang];
                if (text) {
                    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                        el.placeholder = text;
                    } else {
                        el.textContent = text;
                    }
                }
            });

            document.querySelectorAll('.lang-btn').forEach((btn) => {
                btn.classList.toggle('active', btn.dataset.lang === lang);
            });

            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
            document.documentElement.lang = lang;

            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }
        }
    }

    // ------------------------------------------------------------------------
    // 9. Interactive Particle Stardust Background (Battery & Mobile Friendly)
    // ------------------------------------------------------------------------
    class CosmicParticles {
        constructor() {
            this.canvas = document.getElementById('galaxyCanvas');
            if (!this.canvas || prefersReducedMotion) {
                if (this.canvas) this.canvas.style.display = 'none';
                return;
            }

            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.mouseX = -1000;
            this.mouseY = -1000;
            this.rafId = null;

            this.resize();
            this.init();
            this.start();

            let resizeTimer;
            window.addEventListener(
                'resize',
                () => {
                    clearTimeout(resizeTimer);
                    resizeTimer = setTimeout(() => {
                        this.resize();
                        this.init();
                    }, 200);
                },
                { passive: true }
            );

            if (!isCoarsePointer) {
                window.addEventListener(
                    'mousemove',
                    (e) => {
                        this.mouseX = e.clientX;
                        this.mouseY = e.clientY;
                    },
                    { passive: true }
                );
            }

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    this.stop();
                } else {
                    this.start();
                }
            });
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        init() {
            this.particles = [];
            const isSmall = this.canvas.width <= 768;
            const maxCount = isSmall ? 18 : 55;
            const count = Math.min(maxCount, Math.floor((this.canvas.width * this.canvas.height) / 22000));

            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    radius: Math.random() * 1.4 + 0.5,
                    alpha: Math.random() * 0.45 + 0.2,
                    baseAlpha: Math.random() * 0.45 + 0.2,
                    vx: (Math.random() - 0.5) * (isSmall ? 0.22 : 0.3),
                    vy: (Math.random() - 0.5) * (isSmall ? 0.22 : 0.3),
                    color: Math.random() > 0.4 ? '255, 255, 255' : '210, 220, 235',
                });
            }
        }

        start() {
            if (!this.rafId) {
                this.animate();
            }
        }

        stop() {
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
        }

        animate() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            for (let i = 0; i < this.particles.length; i++) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = this.canvas.width;
                else if (p.x > this.canvas.width) p.x = 0;
                if (p.y < 0) p.y = this.canvas.height;
                else if (p.y > this.canvas.height) p.y = 0;

                if (!isCoarsePointer) {
                    const dx = this.mouseX - p.x;
                    const dy = this.mouseY - p.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < 14400) {
                        const dist = Math.sqrt(distSq);
                        p.alpha = Math.min(1, p.baseAlpha + ((120 - dist) / 120) * 0.5);
                    } else {
                        p.alpha = p.baseAlpha;
                    }
                }

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                this.ctx.fill();
            }

            this.rafId = requestAnimationFrame(() => this.animate());
        }
    }

    // ------------------------------------------------------------------------
    // 10. Document Ready Initialization
    // ------------------------------------------------------------------------
    document.addEventListener('DOMContentLoaded', () => {
        initSmoothScroll();
        initBackgroundVideo();
        initScrollChrome();
        initGsapAnimations();
        initCardSpotlight();
        initMagneticButtons();
        initMobileBottomNav();
        initMobileNav();
        new LanguageSwitcher();
        new CosmicParticles();
    });
})();
