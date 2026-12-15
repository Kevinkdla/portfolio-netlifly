/* ================================================================
   KEVIN GRANDAY PORTFOLIO — JS
   ================================================================ */

/* ---------- SERVICE WORKER (PWA) ---------- */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

/* ---------- DARK MODE (anti-FOUC) ---------- */
(function () {
    var saved = localStorage.getItem('theme');
    var preferred = (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : saved;
    if (preferred === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
})();

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- NAV ACTIVE LINK ---------- */
    const navPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__link[href]').forEach(link => {
        if (link.getAttribute('href').split('/').pop() === navPage) {
            link.classList.add('active');
        }
    });

    /* ---------- DARK MODE TOGGLE ---------- */
    const themeToggle    = document.getElementById('themeToggle');
    const themeToggleTop = document.getElementById('themeToggleTop');

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        [themeToggle, themeToggleTop].forEach(btn => {
            if (!btn) return;
            const icon = btn.querySelector('i');
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
                btn.setAttribute('aria-label', 'Thème clair');
            } else {
                icon.className = 'fas fa-moon';
                btn.setAttribute('aria-label', 'Thème sombre');
            }
        });
    }

    const currentTheme = localStorage.getItem('theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(currentTheme);

    [themeToggle, themeToggleTop].forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', () => {
            const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
        });
    });

    /* ---------- NAVBAR ---------- */
    const nav       = document.getElementById('nav');
    const navToggle = document.getElementById('navToggle');
    const navDialog = document.getElementById('navDialog');

    // Classe scrolled
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Lien actif selon la page courante (nav desktop + dialog mobile)
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__link').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) link.classList.add('active');
    });

    // Menu mobile — slide-down avec push du contenu
    const hero = document.querySelector('.hero');

    function openMenu() {
        navDialog.showModal();
        navToggle.classList.add('active');
        // Pousse le hero vers le bas après que le dialog soit rendu
        requestAnimationFrame(() => {
            if (hero) {
                const menuH = navDialog.offsetHeight;
                hero.style.paddingTop = `calc(var(--nav-height) + ${menuH}px)`;
            }
        });
    }

    function closeMenu() {
        navDialog.classList.add('closing');
        navToggle.classList.remove('active');
        if (hero) hero.style.paddingTop = '';
        navDialog.addEventListener('animationend', () => {
            navDialog.classList.remove('closing');
            navDialog.close();
        }, { once: true });
    }

    if (navDialog) {
        navToggle.addEventListener('click', () => {
            navDialog.open ? closeMenu() : openMenu();
        });

        navDialog.querySelectorAll('.nav__link').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        navDialog.addEventListener('cancel', (e) => {
            e.preventDefault();
            closeMenu();
        });
    }

    /* ---------- SCROLL PROGRESS BAR ---------- */
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.prepend(progressBar);
    window.addEventListener('scroll', () => {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
    }, { passive: true });

    /* ---------- TYPING ANIMATION ---------- */
    const typingEl = document.getElementById('heroTyping');
    if (typingEl) {
        const words = ['Infrastructure & Réseaux', 'Administration Systèmes', 'Cybersécurité'];
        let wordIndex = 0, charIndex = 0, deleting = false;

        function type() {
            const current = words[wordIndex];
            typingEl.textContent = current.slice(0, charIndex);
            if (!deleting) {
                charIndex++;
                if (charIndex > current.length) {
                    deleting = true;
                    setTimeout(type, 2000);
                    return;
                }
            } else {
                charIndex--;
                if (charIndex < 0) {
                    deleting = false;
                    charIndex = 0;
                    wordIndex = (wordIndex + 1) % words.length;
                }
            }
            setTimeout(type, deleting ? 35 : 75);
        }
        setTimeout(type, 1400);
    }

    /* ---------- ANIMATED COUNTERS ---------- */
    const counters = document.querySelectorAll('.stat-item__num');
    if (counters.length) {
        const counterObs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.target, 10);
                const duration = 1000;
                const steps = 40;
                const increment = target / steps;
                let current = 0;
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        el.textContent = target;
                        clearInterval(timer);
                    } else {
                        el.textContent = Math.floor(current);
                    }
                }, duration / steps);
                counterObs.unobserve(el);
            });
        }, { threshold: 0.6 });
        counters.forEach(el => counterObs.observe(el));
    }

    /* ---------- TOAST NOTIFICATION ---------- */
    let _toastTimer = null;
    function showToast(msg, type = '') {
        let toast = document.getElementById('globalToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'globalToast';
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.className = 'toast' + (type ? ' toast--' + type : '');
        toast.innerHTML = `<i class="fas fa-${type === 'error' ? 'circle-exclamation' : type === 'success' ? 'circle-check' : 'info-circle'}"></i> ${msg}`;
        requestAnimationFrame(() => toast.classList.add('toast--visible'));
        clearTimeout(_toastTimer);
        _toastTimer = setTimeout(() => toast.classList.remove('toast--visible'), 4000);
    }

    /* ---------- FORMSPREE CONTACT FORM ---------- */
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    if (contactForm && formSuccess) {
        contactForm.addEventListener('submit', e => {
            e.preventDefault();
            const btn = contactForm.querySelector('.contact-form__submit');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi…';
            fetch('https://formspree.io/f/mpqkldzk', {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(contactForm)
            }).then(res => {
                if (!res.ok) throw new Error();
                contactForm.style.display = 'none';
                formSuccess.style.display = 'flex';
            }).catch(() => {
                btn.disabled = false;
                btn.innerHTML = 'Envoyer <i class="fas fa-arrow-right"></i>';
                showToast('Erreur d\'envoi — contactez-moi directement à kgranday45@gmail.com', 'error');
            });
        });
    }

    /* ---------- CV DOWNLOAD TRACKING ---------- */
    document.querySelectorAll('a[href*="kevin-granday-cv.pdf"][download]').forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'file_download', {
                    file_name: 'kevin-granday-cv.pdf',
                    file_extension: 'pdf',
                    link_text: link.textContent.trim() || 'CV Download'
                });
            }
        });
    });

    /* ---------- SKELETON LOADING (images) ---------- */
    document.querySelectorAll('.char-select__thumb, .lab__img, .cert-pres-card__logo, .hero__photo img').forEach(img => {
        if (!img.complete || img.naturalWidth === 0) {
            img.classList.add('img-loading');
            img.addEventListener('load',  () => img.classList.remove('img-loading'), { once: true });
            img.addEventListener('error', () => img.classList.remove('img-loading'), { once: true });
        }
    });

    /* ---------- COPY EMAIL ---------- */
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            navigator.clipboard.writeText(btn.dataset.copy).then(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> Copié';
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerHTML = '<i class="fas fa-copy"></i>';
                    btn.classList.remove('copied');
                }, 2000);
            }).catch(() => {
                btn.innerHTML = '<i class="fas fa-times"></i>';
                setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i>'; }, 2000);
            });
        });
    });

    /* ---------- IMG DIALOG (aperçu projet) ---------- */
    const dialogAd      = document.getElementById('dialog-ad');
    const triggerAd     = document.getElementById('trigger-dialog-ad');
    const closeDialogAd = document.getElementById('close-dialog-ad');
    if (dialogAd && triggerAd) {
        triggerAd.addEventListener('click', () => dialogAd.showModal());
        closeDialogAd.addEventListener('click', (e) => { e.stopPropagation(); dialogAd.close(); });
        dialogAd.addEventListener('click', (e) => { if (e.target === dialogAd) dialogAd.close(); });
    }

    const dialogPentest      = document.getElementById('dialog-pentest');
    const triggerPentest     = document.getElementById('trigger-dialog-pentest');
    const closeDialogPentest = document.getElementById('close-dialog-pentest');
    if (dialogPentest && triggerPentest) {
        triggerPentest.addEventListener('click', () => dialogPentest.showModal());
        closeDialogPentest.addEventListener('click', (e) => { e.stopPropagation(); dialogPentest.close(); });
        dialogPentest.addEventListener('click', (e) => { if (e.target === dialogPentest) dialogPentest.close(); });
    }

    [
        ['dialog-vforge',      'trigger-dialog-vforge',      'close-dialog-vforge'],
        ['dialog-vforge-vm',   'trigger-dialog-vforge-vm',   'close-dialog-vforge-vm'],
        ['dialog-vforge-list', 'trigger-dialog-vforge-list', 'close-dialog-vforge-list'],
    ].forEach(([dId, tId, cId]) => {
        const d = document.getElementById(dId);
        const t = document.getElementById(tId);
        const c = document.getElementById(cId);
        if (d && t) {
            t.addEventListener('click', () => d.showModal());
            c.addEventListener('click', (e) => { e.stopPropagation(); d.close(); });
            d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
        }
    });

    /* ---------- BACK TO TOP ---------- */
    const backToTop = document.createElement('button');
    backToTop.id = 'backToTop';
    backToTop.className = 'back-to-top';
    backToTop.setAttribute('aria-label', 'Retour en haut');
    backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(backToTop);

    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ---------- SCROLL REVEAL ---------- */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* ---------- LIGHTBOX (parcours.html + veille.html) ---------- */
    const lightbox      = document.getElementById('lightbox');
    const lightboxClose = document.getElementById('lightboxClose');

    if (lightbox && lightboxClose) {
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            // Reset PDF si présent
            const pdf = document.getElementById('lightboxPdf');
            if (pdf) pdf.src = '';
        };

        // CV (parcours.html)
        const cvPreview   = document.getElementById('cvPreview');
        const lightboxPdf = document.getElementById('lightboxPdf');
        if (cvPreview && lightboxPdf) {
            cvPreview.addEventListener('click', () => {
                lightboxPdf.src = 'docs/kevin-granday-cv.pdf';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        // Lab (veille.html)
        const labPreview   = document.getElementById('labPreview');
        const lightboxImg  = document.getElementById('lightboxImg');
        if (labPreview && lightboxImg) {
            labPreview.addEventListener('click', () => {
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        // Thumbnails génériques avec data-img (realisations.html)
        document.querySelectorAll('[data-img]').forEach(el => {
            el.addEventListener('click', () => {
                const img = document.getElementById('lightboxImg');
                if (img) img.src = el.dataset.img;
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    /* ---------- TRANSITIONS AU CLIC (nav links) ---------- */
    const PAGES = ['index.html', 'parcours.html', 'projet.html', 'realisations.html', 'veille.html', 'contact.html'];

    /* ---------- FLIP CARD (veille ↔ lab) ---------- */
    const flipFront = document.querySelector('.flip-face--front');
    const flipBack  = document.querySelector('.flip-face--back');

    function doFlip(outEl, inEl) {
        if (!outEl || !inEl) return;
        outEl.classList.add('flipping-out');
        setTimeout(() => {
            outEl.style.display = 'none';
            outEl.classList.remove('flipping-out');
            inEl.style.display = 'block';
            inEl.classList.add('flipping-in');
            setTimeout(() => {
                inEl.classList.remove('flipping-in');
                inEl.querySelectorAll('.reveal:not(.visible)').forEach(el => el.classList.add('visible'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 280);
        }, 280);
    }

    document.querySelectorAll('.flip-to-lab').forEach(btn => {
        btn.addEventListener('click', () => doFlip(flipFront, flipBack));
    });
    document.querySelectorAll('.flip-to-veille').forEach(btn => {
        btn.addEventListener('click', () => doFlip(flipBack, flipFront));
    });

    /* ---------- VEILLE TABS ---------- */
    const veilleTabBtns = document.querySelectorAll('.veille-tab');
    if (veilleTabBtns.length) {
        veilleTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                veilleTabBtns.forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.veille-panel').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const panel = document.getElementById('tab-' + btn.dataset.tab);
                if (panel) {
                    panel.classList.add('active');
                    // Déclenche les animations reveal sur les éléments du panel
                    panel.querySelectorAll('.reveal:not(.visible)').forEach(el => {
                        el.classList.add('visible');
                    });
                }
            });
        });
    }

    /* ---------- INDICATEUR DE PAGE MOBILE (points) ---------- */
    const PAGE_LABELS = ['Accueil', 'Parcours', 'Réalisations', 'Veille', 'Projet', 'Contact'];
    const dotsNav = document.createElement('div');
    dotsNav.className = 'page-dots';
    const currentFilename = window.location.pathname.split('/').pop() || 'index.html';
    const currentDotIdx = PAGES.indexOf(currentFilename);

    PAGES.forEach((page, i) => {
        const dot = document.createElement('span');
        dot.className = 'page-dot' + (i === currentDotIdx ? ' page-dot--active' : '');
        dot.setAttribute('aria-label', PAGE_LABELS[i]);
        dot.title = PAGE_LABELS[i];
        dot.addEventListener('click', () => {
            if (i === currentDotIdx) return;
            const dir = i > currentDotIdx ? 'next' : 'prev';
            sessionStorage.setItem('swipeDir', dir);
            document.querySelector('.page-content')?.classList.add(dir === 'next' ? 'swipe-out-left' : 'swipe-out-right');
            setTimeout(() => { window.location.href = page; }, 120);
        });
        dotsNav.appendChild(dot);
    });
    document.body.appendChild(dotsNav);

    // Slide-in : on récupère la direction mémorisée avant la navigation
    const swipeDir = sessionStorage.getItem('swipeDir');
    if (swipeDir) {
        sessionStorage.removeItem('swipeDir');
        document.querySelector('.page-content')?.classList.add(swipeDir === 'next' ? 'swipe-in-right' : 'swipe-in-left');
    }

    // Transition fade-slide au clic sur les liens de nav
    const activePage = window.location.pathname.split('/').pop() || 'index.html';
    const currentIdx = PAGES.indexOf(activePage);

    document.querySelectorAll('.nav__link[href]').forEach(link => {
        const target = link.getAttribute('href').split('/').pop();
        if (!PAGES.includes(target) || target === activePage) return;

        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetIdx = PAGES.indexOf(target);
            const dir = targetIdx > currentIdx ? 'next' : 'prev';
            sessionStorage.setItem('swipeDir', dir);
            document.querySelector('.page-content')?.classList.add(dir === 'next' ? 'swipe-out-left' : 'swipe-out-right');
            setTimeout(() => { window.location.href = link.getAttribute('href'); }, 120);
        });
    });

    /* ---------- NAVIGATION CLAVIER (flèches gauche/droite) ---------- */
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        const lb = document.getElementById('lightbox');
        if (lb && lb.classList.contains('active')) return;

        const filename = window.location.pathname.split('/').pop() || 'index.html';
        const idx = PAGES.indexOf(filename);
        if (idx === -1) return;

        if (e.key === 'ArrowRight' && idx < PAGES.length - 1) {
            sessionStorage.setItem('swipeDir', 'next');
            document.querySelector('.page-content')?.classList.add('swipe-out-left');
            setTimeout(() => { window.location.href = PAGES[idx + 1]; }, 120);
        } else if (e.key === 'ArrowLeft' && idx > 0) {
            sessionStorage.setItem('swipeDir', 'prev');
            document.querySelector('.page-content')?.classList.add('swipe-out-right');
            setTimeout(() => { window.location.href = PAGES[idx - 1]; }, 120);
        }
    });

    let _txStart = 0, _tyStart = 0;

    document.addEventListener('touchstart', (e) => {
        _txStart = e.touches[0].clientX;
        _tyStart = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - _txStart;
        const dy = e.changedTouches[0].clientY - _tyStart;

        // Seulement si swipe clairement horizontal (> 70px et plus horizontal que vertical)
        if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

        // Ne pas déclencher si la lightbox est ouverte
        const lb = document.getElementById('lightbox');
        if (lb && lb.classList.contains('active')) return;

        const filename = window.location.pathname.split('/').pop() || 'index.html';
        const idx = PAGES.indexOf(filename);
        if (idx === -1) return;

        if (dx < 0 && idx < PAGES.length - 1) {
            // Swipe gauche → page suivante
            sessionStorage.setItem('swipeDir', 'next');
            document.querySelector('.page-content')?.classList.add('swipe-out-left');
            setTimeout(() => { window.location.href = PAGES[idx + 1]; }, 120);
        } else if (dx > 0 && idx > 0) {
            // Swipe droite → page précédente
            sessionStorage.setItem('swipeDir', 'prev');
            document.querySelector('.page-content')?.classList.add('swipe-out-right');
            setTimeout(() => { window.location.href = PAGES[idx - 1]; }, 120);
        }
    }, { passive: true });

    /* ---------- MISSIONS FILTERING (realisations.html uniquement) ---------- */
    const missionsGrid = document.getElementById('missionsGrid');
    const filterCount  = document.getElementById('filterCount');

    if (missionsGrid) {
        const CATS_LABELS = {
            patrimoine: 'Gérer le patrimoine informatique',
            incidents:  'Répondre aux incidents',
            presence:   'Développer la présence en ligne',
            projet:     'Travailler en mode projet',
            service:    'Mettre à disposition un service informatique'
        };

        const DGFIP = { logo: 'images/logo-dgfip.png', tag: 'stage', ctx: 'Stage DGFIP — CID Versailles V12' };
        const IND   = { logo: 'images/logo-institut-notre-dame.webp', tag: 'pro', label: 'alternance', ctx: 'Alternance — Institut Notre-Dame' };

        // cats : compétences cochées dans le tableau de synthèse
        const MISSIONS = [
            // ---- Alternance Institut Notre-Dame ----
            { ...IND, titre: 'Masterisation des postes avec FOG', img: 'images/fog-images.webp', desc: 'Préparation d\'un poste modèle, enregistrement du poste au démarrage PXE, capture de son image sur le serveur FOG, puis déploiement sur les postes du parc depuis la console web. Capture ci-contre : reproduction de la procédure dans mon laboratoire Proxmox.', cats: ['patrimoine', 'service'] },
            { ...IND, titre: 'Mise en place d\'une IA dans l\'établissement (en cours)', desc: 'Projet en cours : mise à disposition d\'un assistant IA pour le personnel de l\'établissement.', cats: ['projet', 'service'] },
            { ...IND, titre: 'Support informatique aux utilisateurs', img: 'images/glpi-ticket.webp', desc: 'Support de premier niveau auprès des personnels administratifs et enseignants de l\'établissement : réception des tickets GLPI ouverts via le helpdesk, qualification (lieu, priorité, urgence, impact) et intervention. Exemple ci-contre : incident sur le TBI d\'une salle de lycée (nom du demandeur masqué).', cats: ['incidents'] },

            // ---- Stage DGFIP ----
            { ...DGFIP, titre: 'Installation et mise en service des postes agents', img: 'images/IMG_4191.jpeg', desc: 'Installation complète du matériel (dock, câble Thunderbolt, écrans via HDMI/VGA) et déploiement du socle Windows 11 DGFIP via clé de soclage (Lite Touch Installation). Configuration BIOS Secure Boot, choix du département et du numéro d\'inventaire, activation du mode itinérance. Post-soclage : BitLocker, certificats VPN Cisco, imprimantes, macros LibreOffice.', cats: ['patrimoine', 'incidents', 'service'] },
            { ...DGFIP, titre: 'Campagnes de fiabilisation & interventions postes', desc: 'Participation aux campagnes de fiabilisation du parc : vérification BitLocker (manage-bde), contrôle SecureBoot UEFI, extraction d\'inventaire logiciel. Les postes tournent sous Windows 11 socle, image OS durcie selon les recommandations ANSSI : télémétrie désactivée, configuration sécurisée pour garantir la souveraineté numérique.', cats: ['patrimoine'] },
            { ...DGFIP, titre: 'Gestion de tickets IT — Omega', desc: 'Traitement des demandes d\'intervention via l\'outil de ticketing Omega. Réception, analyse et priorisation des tickets selon leur périmètre (matériel, logiciel, fiabilisation). Suivi des interventions et retour aux agents sur les sites des Yvelines gérés par la CID.', cats: ['incidents'] },
            { ...DGFIP, titre: 'Inventaire du parc — Sigma / GLPI', desc: 'Utilisation du robot d\'inventaire Sigma (basé sur GLPI) pour recenser et mettre à jour les informations des postes agents (numéro, état, date d\'inventaire physique). Gestion des comptes associés dans l\'Active Directory et suivi de la pluralité des profils utilisateurs.', cats: ['patrimoine'] },
            { ...DGFIP, titre: 'Préparation des accès agents — Samba4 (BaoS) & Agenti', desc: 'Configuration des comptes en vue de l\'arrivée de nouveaux agents. Affectation au GPO du site de travail via BaoS (outil de gestion des GPO s\'appuyant sur Samba4, implémentation open source d\'Active Directory). Placement dans les répertoires partagés correspondant au service métier via Agenti (ex : Trésorerie Hospitalière).', cats: ['patrimoine', 'service'] },
            { ...DGFIP, titre: 'Architecture réseau — RIE & infrastructure site', img: 'images/IMG_4188.jpeg', desc: 'Découverte de l\'infrastructure réseau DGFIP : RIE (Réseau Interministériel de l\'État) réseau privé commun à tous les ministères, accès internet via la PFAI (plateforme proxy centralisée) — le VPN est réservé au télétravail. Identification des LTI (Local Technique Immeuble) et LTE (Local Technique d\'Étage) gérés par le service SYL, câblage VD/DP, baies de brassage et adressage IP par switch.', cats: ['patrimoine'], ctx: 'Stage DDFIP — Baie de brassage V12' },
            { ...DGFIP, titre: 'Intervention sur site — Serveur DDFIP', img: 'images/IMG_4192.jpeg', desc: 'Déplacement sur le site de Saint-Germain-en-Laye dans le cadre des interventions terrain du CID. Les agents du CID sont itinérants et disposent d\'un bureau sur chaque site. Découverte du serveur local de la DDFIP 78 hébergeant les services locaux du site.', cats: ['patrimoine'], ctx: 'Stage DDFIP — Site Saint-Germain-en-Laye' },

            // ---- Projets école / E6 ----
            { titre: 'DeskShop — site e-commerce B2B', img: 'images/entreprise-deskshop.webp', desc: 'Projet de groupe à 4 : site vitrine et catalogue pour une entreprise fictive de solutions informatiques, en HTML/CSS/JS natif, publié sur Netlify. Répartition des rôles, échéance de rendu et soutenance ; j\'étais responsable du volet juridique.', tag: 'ecole', cats: ['presence', 'projet', 'service'], ctx: 'Projet IPSSI — groupe de 4', link: 'https://deskshop.netlify.app/' },
            { titre: 'Mise en place Active Directory et GPO', desc: 'Déploiement d\'un annuaire Active Directory, création d\'unités d\'organisation, utilisateurs et stratégies de groupe.', tag: 'e6', cats: ['patrimoine', 'projet', 'service'], ctx: 'Projet E6', github: 'https://github.com/Kevinkdla/srv-ad-dns-dhcp-toolkit' },
            { titre: 'Configuration DHCP / DNS', desc: 'Installation et paramétrage des services DHCP et DNS sur Windows Server. Attribution dynamique des adresses et résolution de noms.', tag: 'e6', cats: ['patrimoine', 'projet', 'service'], ctx: 'Projet E6', github: 'https://github.com/Kevinkdla/srv-ad-dns-dhcp-toolkit' },
            { titre: 'Configuration pare-feu pfSense', desc: 'Mise en place de pfSense comme pare-feu et routeur. Règles de filtrage, NAT et segmentation réseau par VLAN.', tag: 'e6', cats: ['patrimoine'], ctx: 'Projet E6' },
            { titre: 'Travaux pratiques réseaux', desc: 'Configuration de switchs, routeurs et VLAN en environnement de travaux pratiques. Adressage IPv4 et routage inter-VLAN.', tag: 'ecole', cats: ['service'], ctx: 'TP IPSSI' },
            { titre: 'Travaux pratiques systèmes', desc: 'Installation et administration de Windows Server et Debian. Gestion des utilisateurs, droits et services.', tag: 'ecole', cats: ['service'], ctx: 'TP IPSSI' },
            { titre: 'Certifications CNIL (RGPD) et ANSSI (SecNumacadémie)', desc: 'MOOC RGPD de la CNIL : 6 modules validés (80 à 98 %). SecNumacadémie de l\'ANSSI : 4 modules validés (84 à 90 %). Novembre 2025.', tag: 'ecole', cats: ['patrimoine', 'presence'], ctx: 'Formation en ligne', link: 'cnil.html' },

            // ---- Projets personnels ----
            { titre: 'Deploy-ADInfra — Toolkit Windows Server', desc: 'Script PowerShell automatisant le déploiement complet d\'une infrastructure Windows Server : AD DS, DNS, DHCP, GPO, diagnostic réseau et sauvegarde depuis un menu interactif.', tag: 'perso', cats: ['patrimoine', 'projet', 'service'], ctx: 'Personnel', github: 'https://github.com/Kevinkdla/srv-ad-dns-dhcp-toolkit' },
            { titre: 'VForge — Infrastructure as Code', img: 'images/vforge_cli.png', desc: 'Outil PowerShell de déploiement de machines virtuelles sur VirtualBox, VMware Workstation et Proxmox VE, à partir d\'un fichier de description (Forgefile). Modèles Packer et laboratoires Terraform (AD, pentest, SOC).', tag: 'perso', cats: ['patrimoine', 'projet', 'service'], ctx: 'Personnel' },
            { titre: 'PentestFR — Framework de pentest', desc: 'Framework Python modulaire couvrant les phases d\'un pentest : reconnaissance nmap/Shodan, brute-force Hydra, post-exploitation KeePass/Hashcat, MITM bettercap et phishing HTTPS.', tag: 'perso', cats: ['patrimoine', 'service'], ctx: 'Personnel', github: 'https://github.com/Kevinkdla/pentestfr' },
            { titre: 'Portfolio en ligne', desc: 'Création et déploiement d\'un portfolio professionnel avec outils IA.', tag: 'perso', cats: ['presence', 'service'], ctx: 'Personnel' },
            { titre: 'Veille technologique automatisée', desc: 'Veille sur PowerToys, Ledger, les véhicules connectés et les navigateurs : alertes Google, journal de veille et tâche planifiée PowerShell qui met à jour la page Veille chaque lundi.', tag: 'perso', cats: [], ctx: 'Personnel', link: 'veille.html' },
        ];

        let currentTag = 'all';
        let activeCats = [];

        function renderMissions() {
            let html = '', count = 0;

            MISSIONS.forEach(m => {
                const tagMatch = currentTag === 'all'
                    || m.tag === currentTag
                    || (currentTag === 'pro' && m.tag === 'stage');
                if (!tagMatch) return;
                if (activeCats.length > 0 && !activeCats.some(c => m.cats.includes(c))) return;
                count++;
                html += `
                    <div class="mission-card">
                        ${m.img ? `<img src="${m.img}" alt="${m.titre}" class="mission-card__img" loading="lazy">` : ''}
                        <div class="mission-card__head">
                            <h4 class="mission-card__title">${m.titre}</h4>
                            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                                ${m.logo ? `<img src="${m.logo}" alt="" class="mission-card__logo" loading="lazy">` : ''}
                                <span class="mission-card__tag mission-card__tag--${m.tag}">${m.label || m.tag}</span>
                            </div>
                        </div>
                        <p class="mission-card__desc">${m.desc}</p>
                        <div class="mission-card__footer">
                            <p class="mission-card__meta">${m.cats.length ? m.cats.map(c => CATS_LABELS[c]).join(' · ') + ' — ' : ''}${m.ctx}</p>
                            ${m.github ? `<a href="${m.github}" target="_blank" rel="noopener" class="mission-card__github"><i class="fab fa-github"></i> Voir le projet</a>` : ''}
                            ${m.link ? `<a href="${m.link}"${m.link.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} class="mission-card__github"><i class="fas fa-arrow-up-right-from-square"></i> Voir</a>` : ''}
                        </div>
                    </div>`;
            });

            if (count === 0) {
                const msg = MISSIONS.length === 0
                    ? 'Les fiches de missions seront ajoutées ici prochainement.'
                    : 'Aucune mission ne correspond aux filtres sélectionnés.';
                html = `<p class="missions-grid__empty">${msg}</p>`;
            }

            missionsGrid.innerHTML = html;
        }

        // Lightbox images missions
        const lightbox = document.getElementById('mission-lightbox');
        const lightboxImg = document.getElementById('mission-lightbox-img');
        const lightboxClose = document.getElementById('mission-lightbox-close');
        if (lightbox && lightboxImg && lightboxClose) {
            missionsGrid.addEventListener('click', e => {
                const img = e.target.closest('.mission-card__img');
                if (!img) return;
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightbox.showModal();
            });
            lightboxClose.addEventListener('click', () => lightbox.close());
            lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
        }

        function updatePersoVisibility() {} // projets perso sur face arrière flip — toujours visible

        // Filtres contexte
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTag = btn.dataset.filter;
                renderMissions();
                updatePersoVisibility();
            });
        });

        // Filtres catégories
        const catChecks = document.querySelectorAll('.cat-check input');
        const clearBtn  = document.getElementById('clearCategories');

        catChecks.forEach(cb => {
            cb.addEventListener('change', () => {
                activeCats = Array.from(document.querySelectorAll('.cat-check input:checked')).map(el => el.value);
                if (filterCount) filterCount.textContent = activeCats.length;
                renderMissions();
            });
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                catChecks.forEach(cb => { cb.checked = false; });
                activeCats = [];
                if (filterCount) filterCount.textContent = 0;
                renderMissions();
            });
        }

        renderMissions();
    }

    /* ---------- HERO PARTICLES CANVAS ---------- */
    const heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas) {
        const ctx = heroCanvas.getContext('2d');
        let particles = [];
        const COUNT = 55;
        const MAX_DIST = 130;

        function isDark() {
            return document.documentElement.getAttribute('data-theme') === 'dark';
        }

        function resizeCanvas() {
            const hero = heroCanvas.parentElement;
            heroCanvas.width  = hero.offsetWidth;
            heroCanvas.height = hero.offsetHeight;
        }

        function initParticles() {
            particles = [];
            for (let i = 0; i < COUNT; i++) {
                particles.push({
                    x:  Math.random() * heroCanvas.width,
                    y:  Math.random() * heroCanvas.height,
                    vx: (Math.random() - 0.5) * 0.45,
                    vy: (Math.random() - 0.5) * 0.45,
                    r:  Math.random() * 1.8 + 0.8
                });
            }
        }

        function drawParticles() {
            ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
            const base = isDark() ? '255,255,255' : '0,0,0';

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d  = Math.sqrt(dx * dx + dy * dy);
                    if (d < MAX_DIST) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${base},${0.18 * (1 - d / MAX_DIST)})`;
                        ctx.lineWidth   = 0.8;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${base},0.3)`;
                ctx.fill();
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > heroCanvas.width)  p.vx *= -1;
                if (p.y < 0 || p.y > heroCanvas.height) p.vy *= -1;
            });

            requestAnimationFrame(drawParticles);
        }

        resizeCanvas();
        initParticles();
        drawParticles();

        window.addEventListener('resize', () => { resizeCanvas(); initParticles(); }, { passive: true });

        // Redraw proprement si le thème change
        document.documentElement.addEventListener('DOMSubtreeModified', () => {}, { once: true });
    }

    /* ---------- CHARACTER SELECT (projets) ---------- */
    const charPortraits = document.querySelectorAll('.char-select__portrait');
    const charPanels    = document.querySelectorAll('.char-panel');
    if (charPortraits.length && charPanels.length) {
        let charCurrent = 0;

        charPortraits.forEach((portrait, newIdx) => {
            portrait.addEventListener('click', () => {
                if (newIdx === charCurrent) return;
                const dir = newIdx > charCurrent ? 'enter-right' : 'enter-left';

                // Fermer l'actuel
                charPortraits[charCurrent].classList.remove('active');
                charPanels[charCurrent].classList.remove('active');

                // Ouvrir le nouveau avec animation directionnelle
                charPortraits[newIdx].classList.add('active');
                charPanels[newIdx].classList.add(dir);
                charPanels[newIdx].addEventListener('animationend', () => {
                    charPanels[newIdx].classList.remove(dir);
                    charPanels[newIdx].classList.add('active');
                }, { once: true });

                charCurrent = newIdx;
            });
        });
    }

});
