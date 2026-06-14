// anime-init.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Hero Animations
    if (document.querySelector('.hero')) {
        anime({
            targets: '.hero-content h2, .hero-content h1, .hero-content p, .hero-content .btn-primary',
            translateY: [50, 0],
            opacity: [0, 1],
            duration: 1200,
            easing: 'easeOutExpo',
            delay: anime.stagger(200, { start: 300 })
        });

        // Animate decoration circles
        anime({
            targets: '.circle',
            scale: [0, 1],
            opacity: [0, 0.1],
            duration: 1500,
            easing: 'easeOutElastic(1, .8)',
            delay: anime.stagger(200, { start: 500 })
        });
    }

    // Page header animation
    if (document.querySelector('.page-header')) {
        anime({
            targets: '.page-header h1, .page-header p',
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 1000,
            easing: 'easeOutExpo',
            delay: anime.stagger(150, { start: 200 })
        });
    }

    // 2. Scroll Animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;

                // If it's a grid container, animate its children staggered
                if (el.classList.contains('jadwal-grid') || el.classList.contains('info-grid') || el.classList.contains('keg-grid')) {
                    const children = el.children;
                    anime({
                        targets: children,
                        translateY: [50, 0],
                        opacity: [0, 1],
                        duration: 1000,
                        easing: 'easeOutExpo',
                        delay: anime.stagger(100)
                    });
                } else {
                    // Single element
                    anime({
                        targets: el,
                        translateY: [30, 0],
                        opacity: [0, 1],
                        duration: 1000,
                        easing: 'easeOutExpo'
                    });
                }
                observer.unobserve(el);
            }
        });
    }, observerOptions);

    // Initial opacity 0 for staggered children to avoid flash before animation
    document.querySelectorAll('.jadwal-card, .info-card, .keg-card').forEach(el => {
        el.style.opacity = '0';
    });
    document.querySelectorAll('.form-container, .tc-card').forEach(el => {
        el.style.opacity = '0';
        scrollObserver.observe(el);
    });

    document.querySelectorAll('.jadwal-grid, .info-grid, .keg-grid').forEach(el => {
        scrollObserver.observe(el);
    });
});
