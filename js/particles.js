(function () {
/*=========================================================
 NEXUS V5 — Particle Engine
 Optimized canvas with connections, dust, and glow
=========================================================*/

const canvas = document.getElementById("particles");
if (!canvas) return;
const ctx = canvas.getContext("2d");

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let width, height;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

resizeCanvas();

let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
});

/* ── Mouse ── */
const particleMouse = {
    x: width / 2,
    y: height / 2,
    radius: 180
};

window.addEventListener("mousemove", e => {
    particleMouse.x = e.clientX;
    particleMouse.y = e.clientY;
});

/* ── Particle Class ── */
class Particle {
    constructor(isDust) {
        this.isDust = isDust || false;
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;

        if (this.isDust) {
            this.size = Math.random() * 1.2 + 0.3;
            this.speedX = (Math.random() - .5) * 0.2;
            this.speedY = (Math.random() - .5) * 0.2;
            this.alpha = Math.random() * 0.4 + 0.1;
        } else {
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - .5) * 0.6;
            this.speedY = (Math.random() - .5) * 0.6;
            this.alpha = Math.random() * 0.8 + 0.2;
        }
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;

        if (!this.isDust) {
            const dx = this.x - particleMouse.x;
            const dy = this.y - particleMouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < particleMouse.radius) {
                const force = (particleMouse.radius - distance) / particleMouse.radius;
                this.x += (dx / distance) * force * 3;
                this.y += (dy / distance) * force * 3;
            }
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

        if (this.isDust) {
            ctx.fillStyle = `rgba(255,255,255,${this.alpha})`;
        } else {
            ctx.fillStyle = `rgba(214,180,106,${this.alpha})`;
        }

        ctx.fill();
    }
}

/* ── Create Particles ── */
const isMobile = window.innerWidth < 768;
const mainCount = reducedMotion ? 30 : (isMobile ? 60 : 140);
const dustCount = reducedMotion ? 0 : (isMobile ? 20 : 50);

const particles = [];

for (let i = 0; i < mainCount; i++) {
    particles.push(new Particle(false));
}
for (let i = 0; i < dustCount; i++) {
    particles.push(new Particle(true));
}

/* ── Connections ── */
const connectionDist = 9000; // squared

function connect() {
    if (reducedMotion) return;

    ctx.lineWidth = 0.6;

    for (let a = 0; a < mainCount; a++) {
        for (let b = a + 1; b < mainCount; b++) {
            const dx = particles[a].x - particles[b].x;
            const dy = particles[a].y - particles[b].y;
            const dist = dx * dx + dy * dy;

            if (dist < connectionDist) {
                const opacity = (1 - dist / connectionDist) * 0.12;
                ctx.beginPath();
                ctx.strokeStyle = `rgba(214,180,106,${opacity})`;
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
    }
}

/* ── Grid ── */
function drawGrid() {
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,.02)";
    ctx.lineWidth = 1;

    const gap = 80;

    for (let x = 0; x < width; x += gap) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }

    for (let y = 0; y < height; y += gap) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }

    ctx.stroke();
}

/* ── Background Glow ── */
function drawGlow() {
    const gradient = ctx.createRadialGradient(
        particleMouse.x, particleMouse.y, 0,
        particleMouse.x, particleMouse.y, 350
    );
    gradient.addColorStop(0, "rgba(214,180,106,.16)");
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
}

/* ── Animation Loop ── */
function animate() {
    ctx.clearRect(0, 0, width, height);

    drawGrid();
    drawGlow();

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
    }

    connect();

    requestAnimationFrame(animate);
}

animate();
})();