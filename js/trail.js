(function () {
/*=========================================================
 NEXUS V5 — Cursor Trail
 Smooth quadratic curve trail with fade
=========================================================*/

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
if (window.matchMedia("(max-width:1024px)").matches) return;

const trailCanvas = document.createElement("canvas");
trailCanvas.id = "trail-canvas";
document.body.appendChild(trailCanvas);

const tctx = trailCanvas.getContext("2d");

function resizeTrail() {
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
}

resizeTrail();

let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeTrail, 150);
});

const maxPoints = 60;
const points = [];

window.addEventListener("mousemove", e => {
    points.push({
        x: e.clientX,
        y: e.clientY,
        life: 1
    });

    /* Cap trail length for performance */
    if (points.length > maxPoints) {
        points.shift();
    }
});

function animateTrail() {
    tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

    /* Draw smooth curve through points */
    if (points.length > 2) {
        tctx.beginPath();
        tctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length - 1; i++) {
            const p = points[i];
            const next = points[i + 1];
            const midX = (p.x + next.x) / 2;
            const midY = (p.y + next.y) / 2;

            tctx.quadraticCurveTo(p.x, p.y, midX, midY);
        }

        tctx.strokeStyle = "rgba(214,180,106,.12)";
        tctx.lineWidth = 2;
        tctx.lineCap = "round";
        tctx.stroke();
    }

    /* Draw fading circles */
    for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.life -= 0.025;

        if (p.life > 0) {
            tctx.beginPath();
            tctx.arc(p.x, p.y, 14 * p.life, 0, Math.PI * 2);
            tctx.fillStyle = `rgba(214,180,106,${p.life * 0.14})`;
            tctx.fill();
        }
    }

    /* Remove dead points */
    while (points.length && points[0].life <= 0) {
        points.shift();
    }

    requestAnimationFrame(animateTrail);
}

animateTrail();
})();