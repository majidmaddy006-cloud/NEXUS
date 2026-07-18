/*====================================================
 NEXUS V5 — Cinematic Project Viewer
 Fullscreen experience with carousel, thumbnails,
 zoom, drag, keyboard nav, swipe, metadata,
 and Before/After comparison slider
====================================================*/

let currentProject = 0;

const viewer = document.querySelector("#viewer");
const viewerImage = document.querySelector("#viewer-image");
const viewerTitle = document.querySelector("#viewer-title");
const viewerCategory = document.querySelector("#viewer-category");
const viewerDescription = document.querySelector("#viewer-description");
const viewerSoftware = document.querySelector("#viewer-software");
const viewerResolution = document.querySelector("#viewer-resolution");
const viewerYear = document.querySelector("#viewer-year");
const viewerTags = document.querySelector("#viewer-tags");
const viewerThumbnails = document.querySelector(".viewer-thumbnails");
const imageWrap = document.querySelector(".viewer-image-wrap");

/* Comparison slider elements */
const comparisonContainer = document.querySelector("#viewer-comparison");
const comparisonBefore = document.querySelector(".comparison-before");
const comparisonAfterImg = document.querySelector(".comparison-after");
const comparisonBeforeImg = document.querySelector(".comparison-before");
const comparisonSlider = document.querySelector(".comparison-slider");

let zoomLevel = 1;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let panOffset = { x: 0, y: 0 };
let isComparisonActive = false;

/*====================================================
 COMPARISON SLIDER LOGIC
====================================================*/

if (comparisonSlider && comparisonContainer) {
    comparisonSlider.addEventListener("input", (e) => {
        comparisonContainer.style.setProperty("--position", `${e.target.value}%`);
    });
}

function showComparison(beforeSrc, afterSrc) {
    if (!comparisonContainer || !imageWrap) return;

    /* Set images */
    const afterImg = comparisonContainer.querySelector(".comparison-after");
    const beforeImg = comparisonContainer.querySelector(".comparison-before");

    if (afterImg) afterImg.src = afterSrc;
    if (beforeImg) beforeImg.src = beforeSrc;

    /* Reset slider to 50% */
    if (comparisonSlider) {
        comparisonSlider.value = 50;
        comparisonContainer.style.setProperty("--position", "50%");
    }

    /* Activate comparison mode */
    comparisonContainer.style.display = "";
    imageWrap.classList.add("comparison-active");
    isComparisonActive = true;
}

function hideComparison() {
    if (!comparisonContainer || !imageWrap) return;

    comparisonContainer.style.display = "none";
    imageWrap.classList.remove("comparison-active");
    isComparisonActive = false;
}

/*====================================================
 OPEN VIEWER
====================================================*/

function openViewer(index) {
    if (!viewer || typeof projects === 'undefined') return;

    currentProject = index;
    const p = projects[index];

    /* Set content */
    const mainImage = p.images ? p.images[0] : p.image;
    viewerImage.src = mainImage;
    viewerImage.alt = p.title;
    viewerTitle.innerHTML = p.title;
    viewerCategory.innerHTML = p.category;
    viewerDescription.innerHTML = p.description;
    viewerSoftware.innerHTML = p.software;
    viewerResolution.innerHTML = p.resolution;
    viewerYear.innerHTML = p.year;

    /* Tags */
    if (viewerTags && p.tags) {
        viewerTags.innerHTML = p.tags.map(tag =>
            `<span>${tag}</span>`
        ).join('');
    }

    /* Before/After comparison slider */
    if (p.beforeImage) {
        showComparison(p.beforeImage, mainImage);
    } else {
        hideComparison();
    }

    /* Thumbnails */
    if (viewerThumbnails && p.images && p.images.length > 1) {
        viewerThumbnails.innerHTML = p.images.map((img, i) =>
            `<img src="${img}" alt="${p.title} image ${i + 1}"
                  class="${i === 0 ? 'active' : ''}"
                  role="option"
                  data-index="${i}">`
        ).join('');

        viewerThumbnails.querySelectorAll('img').forEach(thumb => {
            thumb.addEventListener('click', () => {
                viewerImage.src = thumb.src;
                viewerThumbnails.querySelectorAll('img').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            });
        });

        viewerThumbnails.style.display = 'flex';
    } else if (viewerThumbnails) {
        viewerThumbnails.style.display = 'none';
    }

    /* Reset zoom & pan */
    zoomLevel = 1;
    panOffset = { x: 0, y: 0 };
    applyTransform();

    /* Show viewer */
    viewer.classList.add("open");
    viewer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    /* Entrance animation */
    if (window.gsap) {
        gsap.from(".viewer-container", {
            scale: 0.9,
            opacity: 0,
            duration: 0.6,
            ease: "power4.out"
        });

        gsap.from(".viewer-right > *", {
            y: 30,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            delay: 0.3,
            ease: "power3.out"
        });

        /* Animate comparison slider entrance */
        if (p.beforeImage) {
            gsap.from(".comparison-handle", {
                scale: 0,
                opacity: 0,
                duration: 0.6,
                delay: 0.5,
                ease: "elastic.out(1,.5)"
            });
            gsap.from(".comparison-labels span", {
                y: 20,
                opacity: 0,
                duration: 0.4,
                stagger: 0.1,
                delay: 0.6,
                ease: "power3.out"
            });
        }
    }

    /* Focus trap */
    viewer.focus();
}

/*====================================================
 CLOSE VIEWER
====================================================*/

function closeViewer() {
    if (!viewer) return;

    if (window.gsap) {
        gsap.to(".viewer-container", {
            scale: 0.95,
            opacity: 0,
            duration: 0.35,
            ease: "power3.in",
            onComplete() {
                viewer.classList.remove("open");
                viewer.setAttribute("aria-hidden", "true");
                document.body.style.overflow = "";
                hideComparison();
            }
        });
    } else {
        viewer.classList.remove("open");
        viewer.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        hideComparison();
    }
}

/*====================================================
 NAVIGATION
====================================================*/

function nextProject() {
    if (typeof projects === 'undefined') return;
    currentProject = (currentProject + 1) % projects.length;
    openViewer(currentProject);
}

function previousProject() {
    if (typeof projects === 'undefined') return;
    currentProject = (currentProject - 1 + projects.length) % projects.length;
    openViewer(currentProject);
}

/*====================================================
 ZOOM (Mouse wheel) — disabled during comparison
====================================================*/

function applyTransform() {
    if (!viewerImage) return;
    viewerImage.style.transform = `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`;
}

if (imageWrap) {
    imageWrap.addEventListener("wheel", (e) => {
        if (!viewer.classList.contains("open")) return;
        if (isComparisonActive) return;
        e.preventDefault();

        const delta = e.deltaY > 0 ? -0.15 : 0.15;
        zoomLevel = Math.max(1, Math.min(5, zoomLevel + delta));

        if (zoomLevel <= 1) {
            panOffset = { x: 0, y: 0 };
        }

        applyTransform();
    }, { passive: false });

    /* Drag to pan */
    imageWrap.addEventListener("mousedown", (e) => {
        if (isComparisonActive) return;
        if (zoomLevel <= 1) return;
        isDragging = true;
        dragStart.x = e.clientX - panOffset.x;
        dragStart.y = e.clientY - panOffset.y;
        imageWrap.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        panOffset.x = e.clientX - dragStart.x;
        panOffset.y = e.clientY - dragStart.y;
        applyTransform();
    });

    window.addEventListener("mouseup", () => {
        isDragging = false;
        if (imageWrap && !isComparisonActive) {
            imageWrap.style.cursor = zoomLevel > 1 ? "grab" : "";
        }
    });
}

/*====================================================
 SWIPE SUPPORT (Touch)
====================================================*/

let touchStartX = 0;

if (viewer) {
    viewer.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    viewer.addEventListener("touchend", (e) => {
        if (isComparisonActive) return;
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 60) {
            if (delta > 0) previousProject();
            else nextProject();
        }
    }, { passive: true });
}

/*====================================================
 EVENT LISTENERS
====================================================*/

/* Close button */
const closeBtn = document.querySelector("#viewer-close");
if (closeBtn) closeBtn.addEventListener("click", closeViewer);

/* Backdrop click */
const backdrop = document.querySelector(".viewer-backdrop");
if (backdrop) backdrop.addEventListener("click", closeViewer);

/* Navigation arrows */
const nextBtn = document.querySelector(".viewer-arrow.next");
const prevBtn = document.querySelector(".viewer-arrow.prev");
if (nextBtn) nextBtn.addEventListener("click", nextProject);
if (prevBtn) prevBtn.addEventListener("click", previousProject);

/* Keyboard navigation */
document.addEventListener("keydown", (e) => {
    if (!viewer || !viewer.classList.contains("open")) return;

    switch (e.key) {
        case "Escape":
            closeViewer();
            break;
        case "ArrowRight":
            nextProject();
            break;
        case "ArrowLeft":
            if (!isComparisonActive) previousProject();
            break;
    }
});