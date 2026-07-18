(function () {
/*=========================================================
 NEXUS V5 — Glass Cursor System
 Context-aware morphing with label support
=========================================================*/

const dot = document.getElementById("cursor-dot");
const ring = document.getElementById("cursor-ring");
const label = ring ? ring.querySelector(".cursor-label") : null;

/* Bail on touch devices */
if (!dot || !ring || window.matchMedia("(max-width:1024px)").matches) return;

let mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
};

let current = {
    x: mouse.x,
    y: mouse.y
};

const lerp = 0.12;

/* ── Mouse tracking ── */
window.addEventListener("mousemove", e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

/* ── Animation loop with lerp ── */
function cursorLoop() {
    current.x += (mouse.x - current.x) * lerp;
    current.y += (mouse.y - current.y) * lerp;

    dot.style.left = mouse.x + "px";
    dot.style.top = mouse.y + "px";

    ring.style.left = current.x + "px";
    ring.style.top = current.y + "px";

    requestAnimationFrame(cursorLoop);
}

cursorLoop();

/* ── Context labels ── */
const cursorLabels = {
    button: "Click",
    project: "View",
    link: "",
    video: "Play"
};

/* ── Hover effect with delegation ── */
function getCursorTarget(el) {
    if (!el) return null;
    if (el.dataset && el.dataset.cursor) return el;
    /* Walk up to find a data-cursor parent */
    const parent = el.closest("[data-cursor]");
    if (parent) return parent;
    /* Fallback for any interactive element */
    if (el.matches("a,button,.feature-card,.project-card")) return el;
    const fallback = el.closest("a,button,.feature-card,.project-card");
    return fallback;
}

document.addEventListener("mouseover", e => {
    const target = getCursorTarget(e.target);

    if (!target) {
        ring.className = ""; // reset
        if (label) {
            label.textContent = "";
            label.style.opacity = "0";
        }
        return;
    }

    const cursorType = target.dataset.cursor || "button";

    // Reset all custom classes
    ring.classList.remove("cursor-hover", "cursor-project", "cursor-link");

    switch (cursorType) {
        case "project":
            ring.classList.add("cursor-project");
            break;
        case "link":
            ring.classList.add("cursor-link");
            break;
        case "button":
        default:
            ring.classList.add("cursor-hover");
            break;
    }

    if (label && cursorLabels[cursorType]) {
        label.textContent = cursorLabels[cursorType];
        label.style.opacity = "1";
    }
});

document.addEventListener("mouseout", e => {
    const target = getCursorTarget(e.target);
    const related = getCursorTarget(e.relatedTarget);

    if (target && target !== related) {
        ring.classList.remove("cursor-hover", "cursor-project", "cursor-link");
        if (label) {
            label.textContent = "";
            label.style.opacity = "0";
        }
    }
});

/* ── Hide on mouse leave page ── */
document.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
    ring.style.opacity = "0";
});

document.addEventListener("mouseenter", () => {
    dot.style.opacity = "1";
    ring.style.opacity = "1";
});

})();