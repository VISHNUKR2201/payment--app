/**
 * Stackly Merged Interaction Engine
 * Section 1: Vanilla Split-Screen Sync
 * Section 2: GSAP Highlights Slider
 */

document.addEventListener('DOMContentLoaded', () => {
    // Shared - Nav
    const mainNav = document.querySelector('.main-nav');
    const preloader = document.querySelector('.preloader-overlay');

    // Dismiss Preloader
    const dismissPreloader = () => {
        if (preloader) {
            preloader.classList.add('fade-out');
            document.body.style.overflow = '';
            // Fail-safe: remove from DOM after transition
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 800); // slightly longer fade out for smoothness
        }
    };

    // Ensure the loader shows for at least 2 seconds for a premium feel
    const minLoadTime = 2000;
    const startTime = Date.now();

    const handleLoad = () => {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minLoadTime - elapsedTime);
        setTimeout(dismissPreloader, remainingTime);
    };

    if (document.readyState === 'complete') {
        handleLoad();
    } else {
        window.addEventListener('load', handleLoad);
    }

    // Immediate dismissal fail-safe (if load event hangs significantly)
    setTimeout(dismissPreloader, 6000);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) mainNav.classList.add('scrolled');
        else mainNav.classList.remove('scrolled');
    });

    /**
     * SECTION 1: PREMIUM HERO V2 ANIMATIONS
     */
    const heroSection = document.querySelector('.hero-premium-v2');
    if (heroSection) {
        gsap.from('.h-main-title', { opacity: 0, y: 50, duration: 1, delay: 0.5, ease: 'power4.out' });
        gsap.from('.h-badge', { opacity: 0, x: -30, duration: 0.8, delay: 0.3, ease: 'power3.out' });
        gsap.from('.h-subtitle', { opacity: 0, y: 30, duration: 1, delay: 0.7, ease: 'power3.out' });
        gsap.from('.h-send-btn', { opacity: 0, y: 20, duration: 0.8, delay: 0.9, ease: 'power3.out' });
        gsap.from('.h-converter-card', { opacity: 0, x: 50, duration: 1.2, delay: 0.6, ease: 'power4.out' });
        gsap.from('.h-main-img', { opacity: 0, scale: 0.9, duration: 1.5, delay: 0.4, ease: 'power2.out' });
    }



    /**
     * SECTION 2: GSAP HIGHLIGHTS SLIDER
     */
    const slider = document.querySelector(".highlights-section .slider");
    const trail = document.querySelectorAll(".highlights-section .trail div");
    const nextBtn = document.querySelector(".highlights-section .next");
    const prevBtn = document.querySelector(".highlights-section .prev");

    if (slider && nextBtn && prevBtn && trail.length > 0) {
        let val = 0;
        let tVal = 0;
        const interval = 5000;
        const count = trail.length;
        const step = 100 / count;

        const move = (t) => {
            val = t * step;
            slider.style.transform = `translateX(-${val}%)`;
            trail.forEach(c => c.classList.remove("active"));
            trail[t].classList.add("active");

            const activeBox = `.box${t + 1}`;
            gsap.killTweensOf(`${activeBox} .details h1, ${activeBox} .details p`);
            gsap.fromTo(`${activeBox} .details h1`, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power4.out" });
            gsap.fromTo(`${activeBox} .details p`, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: 0.2, ease: "power4.out" });
        };

        const nxt = () => {
            tVal++;
            if (tVal >= count) tVal = 0;
            move(tVal);
        };

        const prv = () => {
            tVal--;
            if (tVal < 0) tVal = count - 1;
            move(tVal);
        };

        let auto = setInterval(nxt, interval);

        nextBtn.addEventListener("click", () => { clearInterval(auto); nxt(); auto = setInterval(nxt, interval); });
        prevBtn.addEventListener("click", () => { clearInterval(auto); prv(); auto = setInterval(nxt, interval); });

        trail.forEach((tr, idx) => {
            tr.addEventListener("click", () => {
                clearInterval(auto);
                tVal = idx;
                move(tVal);
                auto = setInterval(nxt, interval);
            });
        });
    }

    /**
     * GLOBAL SCROLL REVEAL (IntersectionObserver)
     */
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -100px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, revealOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
    });

    /**
     * SECTION 4: NETWORK FORM & TYPING
     */
    const netFormOrig = document.getElementById('original-form');
    const formSuccessOrig = document.getElementById('form-success-orig');
    const emailInputOrig = document.getElementById('email-id');

    if (netFormOrig) {
        netFormOrig.addEventListener('submit', (e) => {
            e.preventDefault();
            netFormOrig.querySelector('.btn').style.display = 'none';
            emailInputOrig.style.display = 'none';
            formSuccessOrig.style.display = 'block';
        });
    }

    // Typing effect for placeholder
    const txt = "example@domain.com";
    let i = 0;
    function typeEffect() {
        if (emailInputOrig && i < txt.length) {
            emailInputOrig.setAttribute('placeholder', txt.substring(0, i + 1));
            i++;
            setTimeout(typeEffect, 150);
        }
    }
    setTimeout(typeEffect, 2000);


    /**
     * SECTION 5: VANILLA TILT
     */
    class VanillaTilt {
        constructor(element, settings = {}) {
            this.element = element;
            this.settings = this.extendSettings(settings);
            this.reverse = this.settings.reverse ? -1 : 1;
            this.updateCall = null;
            this.event = null;
            this.updateBind = this.update.bind(this);
            this.resetBind = this.reset.bind(this);
            this.addEventListeners();
        }

        extendSettings(settings) {
            let defaultSettings = {
                reverse: false, max: 15, perspective: 1000,
                speed: 300, easing: "cubic-bezier(.03,.98,.52,.99)",
                scale: 1.05, reset: true
            };
            return { ...defaultSettings, ...settings };
        }

        addEventListeners() {
            this.element.addEventListener("mouseenter", () => {
                this.element.style.willChange = "transform";
                this.element.style.transition = `${this.settings.speed}ms ${this.settings.easing}`;
            });
            this.element.addEventListener("mousemove", (e) => {
                if (this.updateCall !== null) cancelAnimationFrame(this.updateCall);
                this.event = e;
                this.updateCall = requestAnimationFrame(this.updateBind);
            });
            this.element.addEventListener("mouseleave", () => {
                this.element.style.transition = `${this.settings.speed}ms ${this.settings.easing}`;
                if (this.settings.reset) requestAnimationFrame(this.resetBind);
            });
        }

        getValues() {
            const rect = this.element.getBoundingClientRect();
            let x = (this.event.clientX - rect.left) / rect.width;
            let y = (this.event.clientY - rect.top) / rect.height;
            x = Math.min(Math.max(x, 0), 1);
            y = Math.min(Math.max(y, 0), 1);
            return {
                tiltX: (this.reverse * (this.settings.max / 2 - x * this.settings.max)).toFixed(2),
                tiltY: (this.reverse * (y * this.settings.max - this.settings.max / 2)).toFixed(2)
            };
        }

        update() {
            const values = this.getValues();
            this.element.style.transform = `perspective(${this.settings.perspective}px) rotateX(${values.tiltY}deg) rotateY(${values.tiltX}deg) scale3d(${this.settings.scale}, ${this.settings.scale}, ${this.settings.scale})`;
            this.updateCall = null;
        }

        reset() {
            this.element.style.transform = `perspective(${this.settings.perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        }

        static init(elements, settings) {
            if (elements instanceof Node) elements = [elements];
            if (elements instanceof NodeList) elements = [].slice.call(elements);
            elements.forEach(el => { if (!el.vanillaTilt) el.vanillaTilt = new VanillaTilt(el, settings); });
        }
    }

    VanillaTilt.init(document.querySelectorAll("[data-tilt]"));

    /**
     * SECTION 6: 3D COMMERCE SPINNER (Vanilla JS Port)
     */
    let activeSpinnerIndex = 0;
    let spinnerLimit = 0;
    let spinnerDisabled = false;
    const SPIN_CUBE_DUR = 1000;
    const S_FORWARD_CLASS = 'js-spin-fwd';
    const S_BACKWARD_CLASS = 'js-spin-bwd';
    const S_DISABLE_TRANSITIONS_CLASS = 'js-transitions-disabled';

    const $stageCube = document.querySelector('.carousel__stage');
    const $controlsCube = document.querySelector('.carousel__control');
    const $spinnerCube = document.querySelector('.spinner--left');

    if ($spinnerCube && $stageCube && $controlsCube) {
        const faces = $spinnerCube.querySelectorAll('.spinner__face');
        spinnerLimit = faces.length;

        faces.forEach((face, idx) => face.setAttribute('data-index', idx));

        // Create Controls
        for (let i = 0; i < spinnerLimit; i++) {
            const btn = document.createElement('a');
            btn.href = "#";
            btn.setAttribute('data-index', i);
            if (i === 0) btn.classList.add('active');
            $controlsCube.appendChild(btn);
        }

        const spinCube = (inc = 1) => {
            if (spinnerDisabled || !inc) return;
            spinnerDisabled = true;

            activeSpinnerIndex = (activeSpinnerIndex + inc) % spinnerLimit;
            if (activeSpinnerIndex < 0) activeSpinnerIndex = spinnerLimit - 1;

            const nextFaces = $spinnerCube.querySelectorAll(`.spinner__face[data-index="${activeSpinnerIndex}"]`);
            nextFaces.forEach(f => f.classList.add('js-next'));

            if (inc > 0) $stageCube.classList.add(S_FORWARD_CLASS);
            else $stageCube.classList.add(S_BACKWARD_CLASS);

            const allBtns = $controlsCube.querySelectorAll('a');
            allBtns.forEach(c => c.classList.remove('active'));
            allBtns[activeSpinnerIndex].classList.add('active');

            setTimeout(() => {
                const activeOnes = $spinnerCube.querySelectorAll('.js-active');
                activeOnes.forEach(a => a.classList.remove('js-active'));

                const nextOnes = $spinnerCube.querySelectorAll('.js-next');
                nextOnes.forEach(n => {
                    n.classList.remove('js-next');
                    n.classList.add('js-active');
                    n.parentNode.insertBefore(n, n.parentNode.firstChild);
                });

                $stageCube.classList.add(S_DISABLE_TRANSITIONS_CLASS);
                $stageCube.classList.remove(S_FORWARD_CLASS, S_BACKWARD_CLASS);

                setTimeout(() => {
                    $stageCube.classList.remove(S_DISABLE_TRANSITIONS_CLASS);
                    spinnerDisabled = false;
                }, 100);
            }, SPIN_CUBE_DUR);
        };

        // Auto-rotation Logic
        let autoSpinInterval;
        const startAutoSpin = () => {
            autoSpinInterval = setInterval(() => {
                if (!spinnerDisabled) spinCube(1);
            }, 1000); // 1 second interval as requested
        };

        const resetAutoSpin = () => {
            clearInterval(autoSpinInterval);
            startAutoSpin();
        };

        startAutoSpin();

        // Click Listeners
        $controlsCube.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.tagName === 'A' && !spinnerDisabled) {
                resetAutoSpin();
                const toIdx = parseInt(e.target.getAttribute('data-index'));
                spinCube(toIdx - activeSpinnerIndex);
            }
        });

        // Keyboard navigation
        document.addEventListener('keyup', (e) => {
            if (spinnerDisabled) return;
            if (e.key === 'ArrowUp') { resetAutoSpin(); spinCube(-1); }
            if (e.key === 'ArrowDown') { resetAutoSpin(); spinCube(1); }
        });
    }

    /**
     * MOBILE MENU LOGIC
     */
    const menuToggle = document.querySelector('.menu-toggle');
    const closeMenu = document.querySelector('.close-menu');
    const mobileMenu = document.querySelector('.mobile-menu-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-nav-links a');

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            const isActive = mobileMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');

            if (isActive) {
                document.body.style.overflow = 'hidden';
                gsap.from('.mobile-nav-links li', {
                    opacity: 0,
                    x: 30,
                    duration: 0.5,
                    stagger: 0.1,
                    ease: 'power2.out'
                });
            } else {
                document.body.style.overflow = '';
            }
        });

        const closeFunc = () => {
            mobileMenu.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.style.overflow = '';
        };

        if (closeMenu) closeMenu.addEventListener('click', closeFunc);

        // Close on link click (Except dropdown links)
        mobileLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                if (!link.classList.contains('dropdown-link')) {
                    closeFunc();
                } else if (window.innerWidth <= 991) {
                    e.preventDefault();
                    link.parentElement.classList.toggle('active');
                }
            });
        });

        // Close on overlay click
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu) closeFunc();
        });
    }

    /**
     * SECTION 9: GATEWAY AUTOMATIC SLIDER LOGIC
     */
    const gSlides = document.querySelectorAll('.gateway-slide');
    const gProgressFill = document.querySelector('.g-progress-fill');
    let gCurrent = 0;
    const gInterval = 5000; // 5 seconds

    if (gSlides.length > 0) {
        const switchGSlide = () => {
            // Remove active from current
            gSlides[gCurrent].classList.remove('active');

            // Increment
            gCurrent = (gCurrent + 1) % gSlides.length;

            // Add active to next
            gSlides[gCurrent].classList.add('active');

            // Reset and restart progress bar
            gsap.fromTo(gProgressFill, { width: '0%' }, {
                width: '100%',
                duration: gInterval / 1000,
                ease: 'none',
                onComplete: switchGSlide
            });
        };

        // Start initial progress bar
        gsap.to(gProgressFill, {
            width: '100%',
            duration: gInterval / 1000,
            ease: 'none',
            onComplete: switchGSlide
        });
    }

    /**
     * SERVICE PAGE ABOUT SECTION ANIMATION (MASTER PROMPT)
     */
    const serviceAboutObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.reveal, .reveal-content, .reveal-left, .reveal-right, .reveal-scale, .stagger-reveal, .service-about-content, .service-about-image, .service-standard-content, .service-standard-visual, .s-infra-content, .s-infra-visual, .bl-expert-visual, .bl-expert-content').forEach(el => {
        serviceAboutObserver.observe(el);
    });
});
