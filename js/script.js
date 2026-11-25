/**
 * ============================================================================
 * Galaxy Web Dev - Cosmic Engine
 * Lenis Smooth Scroll + GSAP ScrollTrigger + Interactive Magnetism & Spotlight
 * ============================================================================
 */

(function () {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. Lenis Smooth Scroll Initialization & GSAP Synchronization
    // ------------------------------------------------------------------------
    let lenis = null;

    function initSmoothScroll() {
        if (typeof Lenis !== 'undefined') {
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.0,
                touchMultiplier: 1.8,
                infinite: false,
            });

            // Synchronize Lenis with GSAP ScrollTrigger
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
        }

        // Intercept hash navigation for smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();

                        // Immediate visual active link update
                        document.querySelectorAll('.nav-link').forEach((nl) => nl.classList.remove('active'));
                        this.classList.add('active');

                        if (lenis) {
                            lenis.scrollTo(targetEl, {
                                offset: -70,
                                duration: 1.2,
                                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                            });
                        } else {
                            targetEl.scrollIntoView({ behavior: 'smooth' });
                        }

                        // Close mobile menu if open
                        const navMenu = document.querySelector('.nav-menu');
                        const toggle = document.querySelector('.mobile-toggle');
                        if (navMenu && navMenu.classList.contains('open')) {
                            navMenu.classList.remove('open');
                            if (toggle) toggle.classList.remove('active');
                        }
                    }
                }
            });
        });
    }

    // ------------------------------------------------------------------------
    // 2. Video Background Optimization & Auto-play Safeguard
    // ------------------------------------------------------------------------
    function initBackgroundVideo() {
        const video = document.querySelector('.video-bg');
        if (!video) return;

        video.muted = true;
        video.playbackRate = 0.95;

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                const enableVideo = () => {
                    video.play();
                    document.removeEventListener('click', enableVideo);
                    document.removeEventListener('touchstart', enableVideo);
                };
                document.addEventListener('click', enableVideo, { once: true });
                document.addEventListener('touchstart', enableVideo, { once: true });
            });
        }
    }

    // ------------------------------------------------------------------------
    // 3. GSAP Animations & ScrollTriggers with Safe Fallbacks
    // ------------------------------------------------------------------------
    function initGsapAnimations() {
        if (typeof gsap === 'undefined') return;

        // --- Hero Entrance Timeline ---
        const heroTl = gsap.timeline({
            defaults: { ease: 'power3.out' },
            onComplete: () => {
                // Ensure all hero elements are clean and interactive
                gsap.set('.hero-badge, .hero-title, .hero-desc, .hero-cta .btn, .hero-trust-bar', {
                    clearProps: 'opacity,transform,scale',
                });
            },
        });

        if (document.querySelector('.hero-badge')) {
            heroTl.fromTo(
                '.hero-badge',
                { y: -25, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, delay: 0.1 }
            );
        }

        if (document.querySelector('.hero-title')) {
            heroTl.fromTo(
                '.hero-title',
                { y: 35, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.9 },
                '-=0.5'
            );
        }

        if (document.querySelector('.hero-desc')) {
            heroTl.fromTo(
                '.hero-desc',
                { y: 25, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8 },
                '-=0.6'
            );
        }

        if (document.querySelector('.hero-cta')) {
            heroTl.fromTo(
                '.hero-cta .btn',
                { scale: 0.9, y: 15, opacity: 0 },
                { scale: 1, y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'back.out(1.4)' },
                '-=0.5'
            );
        }

        if (document.querySelector('.hero-trust-bar')) {
            heroTl.fromTo(
                '.hero-trust-bar',
                { y: 25, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8 },
                '-=0.4'
            );
        }

        // --- ScrollTrigger Section Reveals ---
        if (typeof ScrollTrigger !== 'undefined') {
            // Navbar state on scroll
            ScrollTrigger.create({
                start: 'top -50',
                end: 99999,
                toggleClass: {
                    className: 'scrolled',
                    targets: '.navbar',
                },
            });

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

            // Back to top button visibility
            const backToTop = document.querySelector('.back-to-top');
            if (backToTop) {
                ScrollTrigger.create({
                    start: 'top -350',
                    end: 99999,
                    onUpdate: (self) => {
                        if (self.progress > 0) {
                            backToTop.classList.add('visible');
                        } else {
                            backToTop.classList.remove('visible');
                        }
                    },
                });

                backToTop.addEventListener('click', () => {
                    if (lenis) {
                        lenis.scrollTo(0, { duration: 1.2 });
                    } else {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                });
            }

            // Section Headers Reveal
            gsap.utils.toArray('.section-header').forEach((header) => {
                gsap.fromTo(
                    header.children,
                    { y: 30, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.8,
                        stagger: 0.12,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: header,
                            start: 'top 88%',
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
                    { y: 40, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.75,
                        stagger: 0.1,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.services-grid',
                            start: 'top 88%',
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
                    { y: 40, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.75,
                        stagger: 0.08,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.reasons-grid',
                            start: 'top 88%',
                            once: true,
                        },
                    }
                );
            }

            // About Section Container
            if (document.querySelector('.about-box')) {
                gsap.fromTo(
                    '.about-box',
                    { y: 40, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.85,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.about-box',
                            start: 'top 85%',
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
                    start: 'top 88%',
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
                                    duration: 1.8,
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
                    { y: 35, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.85,
                        ease: 'power2.out',
                        clearProps: 'opacity,transform',
                        scrollTrigger: {
                            trigger: '.contact-container',
                            start: 'top 85%',
                            once: true,
                        },
                    }
                );
            }

            // Refresh ScrollTrigger once everything has settled
            window.addEventListener('load', () => {
                ScrollTrigger.refresh();
            });
        }
    }

    // ------------------------------------------------------------------------
    // 4. Interactive Mouse Spotlight on Cards
    // ------------------------------------------------------------------------
    function initCardSpotlight() {
        const cards = document.querySelectorAll('.service-card, .reason-card, .contact-card, .about-card-mini');

        cards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    }

    // ------------------------------------------------------------------------
    // 5. Magnetic Buttons Physics Interaction
    // ------------------------------------------------------------------------
    function initMagneticButtons() {
        const magneticBtns = document.querySelectorAll('.btn-cosmic, .btn-glass-purple, .btn-beam, .btn-nav-contact');

        magneticBtns.forEach((btn) => {
            btn.addEventListener('mousemove', function (e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                const pullX = x * 0.16;
                const pullY = y * 0.16;

                if (typeof gsap !== 'undefined') {
                    gsap.to(this, {
                        x: pullX,
                        y: pullY,
                        duration: 0.25,
                        ease: 'power2.out',
                    });
                }
            });

            btn.addEventListener('mouseleave', function () {
                if (typeof gsap !== 'undefined') {
                    gsap.to(this, {
                        x: 0,
                        y: 0,
                        duration: 0.5,
                        ease: 'elastic.out(1.1, 0.4)',
                    });
                }
            });
        });
    }

    // ------------------------------------------------------------------------
    // 6. Language Switcher (EN, FR, AR with RTL support)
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

            // Update all elements with data-[lang] attributes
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

            // Update active state on language buttons
            document.querySelectorAll('.lang-btn').forEach((btn) => {
                btn.classList.toggle('active', btn.dataset.lang === lang);
            });

            // Set HTML direction and lang attribute
            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
            document.documentElement.lang = lang;

            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.refresh();
            }
        }
    }

    // ------------------------------------------------------------------------
    // 7. Mobile Navigation Drawer
    // ------------------------------------------------------------------------
    function initMobileNav() {
        const toggle = document.querySelector('.mobile-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (!toggle || !navMenu) return;

        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            navMenu.classList.toggle('open');
        });

        navMenu.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => {
                toggle.classList.remove('active');
                navMenu.classList.remove('open');
            });
        });

        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !toggle.contains(e.target) && navMenu.classList.contains('open')) {
                toggle.classList.remove('active');
                navMenu.classList.remove('open');
            }
        });
    }

    // ------------------------------------------------------------------------
    // 8. Interactive Particle Stardust Background (Subtle Stardust)
    // ------------------------------------------------------------------------
    class CosmicParticles {
        constructor() {
            this.canvas = document.getElementById('galaxyCanvas');
            if (!this.canvas) return;

            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.mouseX = -1000;
            this.mouseY = -1000;

            this.resize();
            this.init();
            this.animate();

            window.addEventListener('resize', () => this.resize());
            window.addEventListener('mousemove', (e) => {
                this.mouseX = e.clientX;
                this.mouseY = e.clientY;
            });
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        init() {
            this.particles = [];
            const count = Math.min(65, Math.floor((this.canvas.width * this.canvas.height) / 20000));

            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    radius: Math.random() * 1.5 + 0.5,
                    alpha: Math.random() * 0.5 + 0.2,
                    baseAlpha: Math.random() * 0.5 + 0.2,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: (Math.random() - 0.5) * 0.3,
                    color: Math.random() > 0.4 ? '192, 132, 252' : '224, 170, 255',
                });
            }
        }

        animate() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            for (let p of this.particles) {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = this.canvas.width;
                if (p.x > this.canvas.width) p.x = 0;
                if (p.y < 0) p.y = this.canvas.height;
                if (p.y > this.canvas.height) p.y = 0;

                const dx = this.mouseX - p.x;
                const dy = this.mouseY - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 120) {
                    p.alpha = Math.min(1, p.baseAlpha + (120 - dist) / 120 * 0.5);
                } else {
                    p.alpha = p.baseAlpha;
                }

                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                this.ctx.fill();
            }

            requestAnimationFrame(() => this.animate());
        }
    }

    // ------------------------------------------------------------------------
    // 9. Document Ready Initialization
    // ------------------------------------------------------------------------
    document.addEventListener('DOMContentLoaded', () => {
        initSmoothScroll();
        initBackgroundVideo();
        initGsapAnimations();
        initCardSpotlight();
        initMagneticButtons();
        new LanguageSwitcher();
        initMobileNav();
        new CosmicParticles();
    });
})();
