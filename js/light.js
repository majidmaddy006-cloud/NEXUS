(function () {
/*=========================================================
 NEXUS V5 — Mouse Light Glow
 Follows cursor with subtle pulse
=========================================================*/

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

const glow = document.createElement("div");
glow.className = "mouse-light";
glow.setAttribute("aria-hidden", "true");
document.body.appendChild(glow);

if (window.gsap) {
    window.addEventListener("mousemove", e => {
        gsap.to(glow, {
            x: e.clientX - 250,
            y: e.clientY - 250,
            duration: 0.4,
            ease: "power3.out"
        });
    });
} else {
    window.addEventListener("mousemove", e => {
        glow.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)`;
    });
}
})();