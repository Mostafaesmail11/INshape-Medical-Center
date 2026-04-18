/* =======================================================
   INshape Medical Center — main.js
   Nav behavior, mobile menu, reveal, scrollspy,
   bilingual toggle, form → WhatsApp, stories loop.
   ======================================================= */

(() => {
    'use strict';

    /* ---------- NAV: scrolled state + active link ---------- */
    const header = document.getElementById('site-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = Array.from(navLinks)
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    const onScroll = () => {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 60);

        // Scrollspy
        const scrollPos = window.scrollY + 160;
        let current = sections[0];
        for (const section of sections) {
            if (section && section.offsetTop <= scrollPos) current = section;
        }
        if (current) {
            navLinks.forEach(l => {
                l.classList.toggle('active', l.getAttribute('href') === `#${current.id}`);
            });
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- MOBILE MENU ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileOverlay = mobileMenu?.querySelector('.mobile-menu-overlay');

    const closeMenu = () => {
        navToggle?.classList.remove('active');
        mobileMenu?.classList.remove('active');
        navToggle?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    navToggle?.addEventListener('click', () => {
        const active = mobileMenu.classList.toggle('active');
        navToggle.classList.toggle('active', active);
        navToggle.setAttribute('aria-expanded', String(active));
        document.body.style.overflow = active ? 'hidden' : '';
    });

    mobileOverlay?.addEventListener('click', closeMenu);
    mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    /* ---------- SCROLL REVEAL ---------- */
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
        revealEls.forEach(el => io.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('visible'));
    }

    /* ---------- STORIES: duplicate for infinite marquee ---------- */
    const track = document.getElementById('stories-track');
    if (track) {
        const originalCards = Array.from(track.children);
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            track.appendChild(clone);
        });
    }

    /* ---------- BILINGUAL TOGGLE ---------- */
    const LANG_KEY = 'inshape-lang';
    const getLang = () => localStorage.getItem(LANG_KEY) || 'en';
    const applyLang = (lang) => {
        const html = document.documentElement;
        html.setAttribute('lang', lang === 'ar' ? 'ar' : 'en');
        html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

        // Translate all [data-en]/[data-ar]
        document.querySelectorAll('[data-en], [data-ar]').forEach(el => {
            const text = el.dataset[lang];
            if (text !== undefined) el.textContent = text;
        });

        // Translate placeholders
        document.querySelectorAll('[data-placeholder-en], [data-placeholder-ar]').forEach(el => {
            const placeholder = el.dataset[`placeholder${lang === 'ar' ? 'Ar' : 'En'}`];
            if (placeholder !== undefined) el.placeholder = placeholder;
        });

        localStorage.setItem(LANG_KEY, lang);
    };

    const toggleLang = () => {
        const next = getLang() === 'en' ? 'ar' : 'en';
        applyLang(next);
    };

    document.getElementById('lang-toggle')?.addEventListener('click', toggleLang);
    document.getElementById('lang-toggle-mobile')?.addEventListener('click', toggleLang);

    // Apply stored preference on load
    applyLang(getLang());

    /* ---------- FORM → WHATSAPP ---------- */
    const form = document.getElementById('visit-form');
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const name = (data.get('name') || '').toString().trim();
        const phone = (data.get('phone') || '').toString().trim();
        const treatment = (data.get('treatment') || '').toString().trim();
        const message = (data.get('message') || '').toString().trim();

        const isAr = getLang() === 'ar';
        const lines = isAr
            ? [
                `مرحبًا إنشيب 🤍`,
                `الاسم: ${name}`,
                `الهاتف: ${phone}`,
                treatment ? `العلاج المهتمّة به: ${treatment}` : '',
                message ? `ملاحظات: ${message}` : '',
                `— مُرسل من الموقع.`
            ]
            : [
                `Hello INshape 🤍`,
                `Name: ${name}`,
                `Phone: ${phone}`,
                treatment ? `Interested in: ${treatment}` : '',
                message ? `Notes: ${message}` : '',
                `— Sent via the website.`
            ];
        const text = encodeURIComponent(lines.filter(Boolean).join('\n'));
        window.open(`https://wa.me/971566665906?text=${text}`, '_blank', 'noopener');
    });

    /* ---------- TREATMENT CARD → FORM PREFILL ---------- */
    document.querySelectorAll('[data-treatment]').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button')) return;
            const treatment = card.dataset.treatment;
            const select = document.getElementById('treatment');
            if (select) {
                const match = Array.from(select.options).find(o => o.value === treatment);
                if (match) select.value = treatment;
            }
            document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    /* ---------- SMOOTH ANCHOR SCROLL (safety net) ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const id = anchor.getAttribute('href');
            if (id.length > 1) {
                const target = document.querySelector(id);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
})();
