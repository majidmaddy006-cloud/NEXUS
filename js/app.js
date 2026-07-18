/*=========================================================
 NEXUS V5 — Main Engine
 Orchestrates all systems: Lenis, GSAP, Portfolio, Filters,
 Scroll Reveals, Navigation, Magnetic Buttons, Stats
=========================================================*/

/* ── Detect reduced-motion preference ── */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/*=========================================================
 GSAP + SCROLLTRIGGER SETUP
=========================================================*/

if (window.gsap && window.ScrollTrigger) {
    try {
        gsap.registerPlugin(ScrollTrigger);
    } catch (e) {
        console.warn('GSAP registration failed', e);
    }
}

/*=========================================================
 LENIS SMOOTH SCROLL
=========================================================*/

let lenis;

if (window.Lenis && !prefersReducedMotion) {
    lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 2
    });

    lenis.on('scroll', () => {
        if (window.ScrollTrigger) ScrollTrigger.update();
    });

    if (window.gsap) {
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
    } else {
        (function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        })(performance.now());
    }
}

/*=========================================================
 SMOOTH SCROLL ANCHORS
=========================================================*/

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        console.log('Smooth scroll anchor clicked:', targetId, 'lenis active:', !!lenis);

        if (lenis) {
            if (targetId === '#hero') {
                console.log('Scrolling to 0 with lenis');
                lenis.scrollTo(0, { duration: 1.5 });
            } else {
                console.log('Scrolling to', targetId, 'with lenis');
                lenis.scrollTo(targetId);
            }
        } else {
            if (targetId === '#hero') {
                console.log('Scrolling to 0 with window.scrollTo');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                console.log('Scrolling to', targetId, 'with scrollIntoView');
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        }
    });
});

/*=========================================================
 UTILITY: Debounce
=========================================================*/

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

/*=========================================================
 SPOTLIGHT
=========================================================*/

const spotlight = document.querySelector(".spotlight");

if (window.gsap && spotlight) {
    const xTo = gsap.quickTo(spotlight, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(spotlight, "y", { duration: 0.5, ease: "power3.out" });

    window.addEventListener("mousemove", (e) => {
        xTo(e.clientX - 250);
        yTo(e.clientY - 250);
    });
}

/*=========================================================
 MAGNETIC BUTTONS
=========================================================*/

function initMagneticButtons() {
    const buttons = document.querySelectorAll(".primary-btn,.secondary-btn,.nav-button a,.filter-btn,.view-project,.play-btn,#back-to-top,.footer-socials a");

    buttons.forEach(button => {
        let rect;

        button.addEventListener("mouseenter", () => {
            rect = button.getBoundingClientRect();
        });

        button.addEventListener("mousemove", (e) => {
            if (!rect) rect = button.getBoundingClientRect();

            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            if (window.gsap) {
                gsap.to(button, {
                    x: x * 0.2,
                    y: y * 0.2,
                    duration: .4,
                    ease: "power3.out"
                });
            }
        });

        button.addEventListener("mouseleave", () => {
            rect = null;
            if (window.gsap) {
                gsap.to(button, {
                    x: 0,
                    y: 0,
                    duration: .6,
                    ease: "elastic.out(1,.4)"
                });
            }
        });
    });
}

/*=========================================================
 SCROLL NAVBAR
=========================================================*/

const nav = document.querySelector(".navbar");

window.addEventListener("scroll", () => {
    if (scrollY > 80) {
        nav.classList.add("scrolled");
    } else {
        nav.classList.remove("scrolled");
    }
});

/*=========================================================
 ACTIVE SECTION INDICATOR
=========================================================*/

function initActiveNav() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".navbar ul li a");

    if (!window.ScrollTrigger) return;

    sections.forEach(section => {
        ScrollTrigger.create({
            trigger: section,
            start: "top 40%",
            end: "bottom 40%",
            onEnter: () => setActiveNav(section.id),
            onEnterBack: () => setActiveNav(section.id)
        });
    });

    function setActiveNav(id) {
        navLinks.forEach(link => {
            link.classList.remove("nav-active");
            if (link.getAttribute("href") === "#" + id) {
                link.classList.add("nav-active");
            }
        });
    }
}

/*=========================================================
 INTRO ANIMATION
=========================================================*/

window.introAnimation = introAnimation;

function introAnimation() {
    if (!window.gsap || prefersReducedMotion) return;

    gsap.from(".navbar", {
        y: -80,
        opacity: 0,
        duration: 1.2,
        ease: "power4.out"
    });


    gsap.to(".hero-title span", {
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: "power4.out",
        stagger: 0.15
    });

    gsap.from(".hero-description", {
        y: 50,
        opacity: 0,
        duration: 1,
        delay: .6
    });

    gsap.from(".hero-buttons", {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: .8
    });

    gsap.from("#hero-three", {
        scale: .5,
        opacity: 0,
        duration: 1.8,
        ease: "elastic.out(1,.5)"
    });
}

/*=========================================================
 HERO PARALLAX
=========================================================*/

window.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth - .5) * 40;
    const y = (e.clientY / window.innerHeight - .5) * 40;

    if (window.gsap) {
        gsap.to(".hero-right", {
            x,
            y,
            duration: 1.2,
            ease: "power3.out"
        });
    }
});

/*=========================================================
 FEATURE CARDS — 3D TILT
=========================================================*/

function initFeatureCards() {
    document.querySelectorAll(".feature-card").forEach(card => {
        let rect;

        card.addEventListener("mouseenter", () => {
            rect = card.getBoundingClientRect();
        });

        card.addEventListener("mousemove", e => {
            if (!rect) rect = card.getBoundingClientRect();

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateX = (rect.height / 2 - y) / 15;
            const rotateY = (x - rect.width / 2) / 15;

            card.style.transform = `
                perspective(1400px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                translateY(-12px)
            `;
            card.style.boxShadow = `0 45px 80px rgba(0,0,0,.45)`;
        });

        card.addEventListener("mouseleave", () => {
            rect = null;
            card.style.transform = "";
            card.style.boxShadow = "";
        });
    });
}

/*=========================================================
 SCROLL REVEALS — Varied animation types
=========================================================*/

function initScrollReveals() {
    if (prefersReducedMotion) {
        // Show everything immediately
        document.querySelectorAll("[data-reveal]").forEach(el => {
            el.classList.add("revealed");
        });
        return;
    }

    if (!window.ScrollTrigger) return;

    document.querySelectorAll("[data-reveal]").forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: "top 85%",
            once: true,
            onEnter: () => {
                el.classList.add("revealed");
            }
        });
    });

    /* Parallax background text */
    const bgText = document.querySelector(".section-bg-text");
    if (bgText && window.gsap) {
        gsap.to(bgText, {
            xPercent: -40,
            ease: "none",
            scrollTrigger: {
                trigger: "#featured",
                scrub: 1
            }
        });
    }
}

/*=========================================================
 STATS COUNTER
=========================================================*/

function initStats() {
    document.querySelectorAll(".stat h3").forEach(stat => {
        const finalValue = stat.innerText;

        if (!window.gsap || !window.ScrollTrigger) return;

        try {
            ScrollTrigger.create({
                trigger: stat,
                start: "top 85%",
                once: true,
                onEnter() {
                    let counter = { value: 0 };
                    const numeric = parseInt(finalValue);
                    const suffix = finalValue.replace(/[0-9]/g, '');

                    if (prefersReducedMotion) {
                        stat.innerHTML = numeric + suffix;
                        return;
                    }

                    gsap.to(counter, {
                        value: numeric,
                        duration: 2,
                        ease: "power2.out",
                        onUpdate() {
                            stat.innerHTML = Math.floor(counter.value) + suffix;
                        }
                    });
                }
            });
        } catch (e) {
            console.warn('Stats animation failed', e);
        }
    });
}

/*=========================================================
 PORTFOLIO SYSTEM — JSON-Driven
=========================================================*/

const fallbackProjects = [
  {
    "id": 1,
    "title": "Aurelia Residence",
    "category": "Interior",
    "images": ["assets/images/living-room-wide.png"],
    "video": null,
    "tags": ["living room", "luxury", "warm tones"],
    "client": "Private Residence",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "A cinematic living room composition with warm materiality and dramatic natural lighting.",
    "featured": true
  },
  {
    "id": 2,
    "title": "Artisan Details",
    "category": "Interior",
    "images": ["assets/images/ceramic-vases.jpg"],
    "video": null,
    "tags": ["ceramics", "detail", "depth of field"],
    "client": "Studio Project",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Handcrafted ceramic vases rendered with photorealistic material accuracy and depth of field.",
    "featured": true
  },
  {
    "id": 3,
    "title": "Velora Suite",
    "category": "Interior",
    "images": ["assets/images/sofa-cushion.jpg"],
    "video": null,
    "tags": ["fabric", "texture", "sofa"],
    "client": "Velora Interiors",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Premium fabric texturing showcasing weave detail and soft contact shadows.",
    "featured": true
  },
  {
    "id": 4,
    "title": "Morning Light Study",
    "category": "Interior",
    "images": ["assets/images/coffee-table.jpg"],
    "video": null,
    "tags": ["lifestyle", "morning", "props"],
    "client": "Personal Project",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "A lifestyle vignette capturing morning ambiance with realistic prop staging."
  },
  {
    "id": 5,
    "title": "Solstice Arrangement",
    "category": "Interior",
    "images": ["assets/images/white-vase.png"],
    "video": null,
    "tags": ["minimalist", "dried flowers", "bokeh"],
    "client": "Personal Project",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Minimalist dried grass arrangement with cinematic bokeh and warm palette."
  },
  {
    "id": 6,
    "title": "Aurelia Full View",
    "category": "Interior",
    "images": ["assets/images/living-room-wide.png"],
    "video": null,
    "tags": ["wide shot", "pendant lighting", "art wall"],
    "client": "Private Residence",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Wide establishing shot of the Aurelia living space with pendant lighting and art wall."
  },
  {
    "id": 7,
    "title": "Hallway Perspective",
    "category": "3D Floorplan",
    "images": ["assets/images/floorplan-hallway.png"],
    "video": null,
    "tags": ["corridor", "natural light", "doors"],
    "client": "Residential Developer",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Corridor view showcasing door framing, natural light spill and window detailing.",
    "portrait": true
  },
  {
    "id": 8,
    "title": "Room Walkthrough",
    "category": "3D Floorplan",
    "images": ["assets/images/floorplan-room.png"],
    "video": null,
    "tags": ["room", "spatial flow", "doors"],
    "client": "Residential Developer",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Interior room render with open doors, window placement and spatial flow visualization."
  },
  {
    "id": 9,
    "title": "Isometric Layout",
    "category": "3D Floorplan",
    "images": ["assets/images/floorplan-isometric.png"],
    "video": null,
    "tags": ["isometric", "bird eye", "floor plan"],
    "client": "Residential Developer",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Bird-eye isometric view of the full floor plan with accurate wall sections and door openings."
  },
  {
    "id": 10,
    "title": "Living Room",
    "category": "3D Floorplan",
    "images": ["assets/images/balcony-after.jpg"],
    "beforeImage": "assets/images/balcony-before.png",
    "video": null,
    "tags": ["living room", "sliding doors", "before & after"],
    "client": "Residential Developer",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Panoramic living room render with triple-panel sliding doors — drag the slider to compare the bare model with the final furnished visualization."
  },
  {
    "id": 11,
    "title": "Exterior Elevation",
    "category": "3D Floorplan",
    "images": ["assets/images/floorplan-exterior.png"],
    "video": null,
    "tags": ["elevation", "facade", "exterior"],
    "client": "Residential Developer",
    "software": "Blender + Cycles",
    "resolution": "4K (3840×2160)",
    "year": "2026",
    "description": "Front elevation of the residential unit showing facade proportions, glazing and entryway."
  }
];

let portfolioProjects = [];
let projects = []; // Exposed for viewer.js

const projectsGrid = document.getElementById('projects-grid');
const searchInput = document.getElementById('search-project');
const filtersContainer = document.querySelector('.filters');

let activeFilter = 'all';
let currentQuery = '';

async function loadProjects() {
    // fetch() doesn't work with the file:// protocol, so skip it
    if (window.location.protocol === 'file:') {
        portfolioProjects = fallbackProjects;
    } else {
        try {
            const response = await fetch('assets/data/projects.json');
            portfolioProjects = await response.json();
        } catch (e) {
            console.warn('Failed to fetch projects JSON, using fallback data:', e);
            portfolioProjects = fallbackProjects;
        }
    }

    // Expose enriched projects for viewer.js
    projects = portfolioProjects.map(p => ({
        ...p,
        software: p.software || 'Blender + Cycles',
        resolution: p.resolution || '4K (3840×2160)',
        year: p.year || '2026'
    }));

    generateFilters();
    renderProjects();
    initMagneticButtons(); // Re-init for dynamic buttons
}

function generateFilters() {
    if (!filtersContainer) return;

    // Extract unique categories
    const categories = [...new Set(portfolioProjects.map(p => p.category))];

    filtersContainer.innerHTML = `
        <button class="filter-btn active" data-filter="all">All</button>
        ${categories.map(cat =>
            `<button class="filter-btn" data-filter="${cat}">${cat}</button>`
        ).join('')}
    `;

    // Attach filter listeners
    filtersContainer.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', function () {
            activeFilter = this.getAttribute('data-filter');
            filtersContainer.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.toggle('active', btn === this);
            });
            renderProjects();
        });
    });
}

function renderProjects() {
    if (!projectsGrid) return;

    const filtered = portfolioProjects
        .map((project, i) => ({ ...project, _index: i }))
        .filter(project => {
            const matchesFilter = activeFilter === 'all' || project.category === activeFilter;
            const matchesSearch = `${project.title} ${project.description} ${(project.tags || []).join(' ')}`
                .toLowerCase().indexOf(currentQuery.toLowerCase()) !== -1;
            return matchesFilter && matchesSearch;
        });

    projectsGrid.innerHTML = filtered.map(project => `
        <article class="project-card project-card-enter${project.portrait ? ' portrait' : ''}"
                 data-index="${project._index}"
                 data-cursor="project"
                 role="listitem"
                 tabindex="0"
                 aria-label="${project.title} — ${project.category}">
            <div class="img-wrap">
                <img src="${project.images ? project.images[0] : project.image}"
                     alt="${project.title}"
                     loading="lazy">
            </div>
            <div class="project-card-body">
                <span class="project-tag">${project.category}</span>
                <h3>${project.title}</h3>
                <p>${project.description}</p>
                <button class="view-project" data-cursor="button" aria-label="View ${project.title}">View Project</button>
            </div>
        </article>
    `).join('');

    // Staggered entrance animation
    if (!prefersReducedMotion) {
        const cards = projectsGrid.querySelectorAll('.project-card-enter');
        cards.forEach((card, i) => {
            setTimeout(() => {
                card.classList.add('visible');
            }, 80 * i);
        });
    } else {
        projectsGrid.querySelectorAll('.project-card-enter').forEach(c => c.classList.add('visible'));
    }

    // Re-init magnetic buttons for new view-project buttons
    initMagneticButtons();
}

// Search
if (searchInput) {
    searchInput.addEventListener('input', debounce(function (event) {
        currentQuery = event.target.value;
        renderProjects();
    }, 200));
}

// Click / keyboard handler for opening viewer
document.addEventListener("click", (e) => {
    if (e.target.classList.contains("view-project")) {
        const card = e.target.closest(".project-card");
        const index = parseInt(card.getAttribute("data-index"), 10);
        if (typeof openViewer === 'function') openViewer(index);
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement.classList.contains("project-card")) {
        const index = parseInt(document.activeElement.getAttribute("data-index"), 10);
        if (typeof openViewer === 'function') openViewer(index);
    }
});

/*=========================================================
 MOBILE MENU
=========================================================*/

const menuToggle = document.getElementById("mobile-menu-toggle");
const navbarElement = document.querySelector(".navbar");
const navLinksList = document.querySelectorAll(".navbar ul li a");

if (menuToggle && navbarElement) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navbarElement.classList.toggle("menu-open");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinksList.forEach(link => {
        link.addEventListener("click", () => {
            navbarElement.classList.remove("menu-open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

/*=========================================================
 SHOWCASE REEL
=========================================================*/

function initShowcaseReel() {
    const reelWrapper = document.querySelector(".reel-wrapper");
    if (!reelWrapper) return;

    const playBtn = reelWrapper.querySelector("#play-reel-btn");
    const previewContainer = reelWrapper.querySelector("#reel-preview");

    if (playBtn && previewContainer) {
        playBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            
            const videoSrc = reelWrapper.getAttribute("data-video-src");
            const videoType = reelWrapper.getAttribute("data-video-type") || "local";
            
            const videoContainer = document.createElement("div");
            videoContainer.className = "reel-video-container";
            
            let mediaElement;
            if (videoType === "embed" || videoSrc.includes("youtube.com") || videoSrc.includes("youtu.be") || videoSrc.includes("vimeo.com")) {
                mediaElement = document.createElement("iframe");
                let embedUrl = videoSrc;
                
                if (embedUrl.includes("youtube.com") || embedUrl.includes("youtu.be")) {
                    if (!embedUrl.includes("autoplay=")) {
                        embedUrl += (embedUrl.includes("?") ? "&" : "?") + "autoplay=1&mute=0&rel=0";
                    }
                } else if (embedUrl.includes("vimeo.com")) {
                    if (!embedUrl.includes("autoplay=")) {
                        embedUrl += (embedUrl.includes("?") ? "&" : "?") + "autoplay=1&muted=0";
                    }
                }
                
                mediaElement.src = embedUrl;
                mediaElement.allow = "autoplay; fullscreen; picture-in-picture";
                mediaElement.setAttribute("allowfullscreen", "");
            } else {
                mediaElement = document.createElement("video");
                mediaElement.src = videoSrc;
                mediaElement.autoplay = true;
                mediaElement.controls = true;
                mediaElement.playsInline = true;
            }
            
            videoContainer.appendChild(mediaElement);
            reelWrapper.appendChild(videoContainer);
            
            setTimeout(() => {
                videoContainer.classList.add("active");
            }, 50);

            mediaElement.focus();
        });
    }
}

/*=========================================================
 FAQ ACCORDION
=========================================================*/

function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const wasOpen = item.classList.contains('open');
            const answer = item.querySelector('.faq-answer');

            // Close all others
            document.querySelectorAll('.faq-item.open').forEach(openItem => {
                openItem.classList.remove('open');
                openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
                openItem.querySelector('.faq-answer').setAttribute('aria-hidden', 'true');
            });

            // Toggle current
            if (!wasOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
                answer.setAttribute('aria-hidden', 'false');
            }
        });
    });
}

/*=========================================================
 BACK TO TOP BUTTON
=========================================================*/

function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (scrollY > 600) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });

    btn.addEventListener('click', () => {
        if (lenis) {
            lenis.scrollTo(0, { duration: 1.5 });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
}

/*=========================================================
 PAGE TRANSITIONS
=========================================================*/

function initPageTransitions() {
    if (!window.gsap || prefersReducedMotion) return;

    const slices = document.querySelectorAll('.transition-slice');
    if (!slices.length) return;

    // Intercept nav link clicks for cinematic transition
    document.querySelectorAll('.navbar ul li a').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || !href.startsWith('#')) return;

            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            e.stopPropagation();

            // Wipe in
            gsap.to(slices, {
                scaleY: 1,
                duration: .4,
                stagger: .06,
                ease: "power4.inOut",
                onComplete: () => {
                    // Scroll while covered
                    if (lenis) {
                        if (href === '#hero') {
                            lenis.scrollTo(0, { immediate: true });
                        } else {
                            lenis.scrollTo(target, { immediate: true });
                        }
                    } else {
                        target.scrollIntoView();
                    }

                    // Wipe out
                    gsap.to(slices, {
                        scaleY: 0,
                        duration: .4,
                        stagger: .06,
                        delay: .15,
                        ease: "power4.inOut",
                        onComplete: () => {
                            gsap.set(slices, { transformOrigin: "top" });
                        }
                    });

                    // Flip origin for next transition
                    gsap.set(slices, { transformOrigin: "bottom" });
                }
            });
        });
    });
}

/*=========================================================
 SKELETON SHIMMER — Project Card Images
=========================================================*/

function initSkeletonShimmer() {
    // Observe project cards that get rendered dynamically
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1 && node.classList && node.classList.contains('project-card')) {
                    applyShimmer(node);
                }
            });
        });
    });

    const grid = document.getElementById('projects-grid');
    if (grid) {
        observer.observe(grid, { childList: true });
        // Apply to any already-rendered cards
        grid.querySelectorAll('.project-card').forEach(applyShimmer);
    }
}

function applyShimmer(card) {
    const imgWrap = card.querySelector('.img-wrap');
    if (!imgWrap) return;

    imgWrap.classList.add('skeleton-shimmer');

    const img = imgWrap.querySelector('img');
    if (!img) return;

    if (img.complete && img.naturalWidth > 0) {
        imgWrap.classList.add('loaded');
    } else {
        img.addEventListener('load', () => imgWrap.classList.add('loaded'), { once: true });
        img.addEventListener('error', () => imgWrap.classList.add('loaded'), { once: true });
    }
}

/*=========================================================
 INITIALIZE EVERYTHING
=========================================================*/

loadProjects();
initFeatureCards();
initScrollReveals();
initStats();
initActiveNav();
initShowcaseReel();
initFAQ();
initBackToTop();
initPageTransitions();
initSkeletonShimmer();