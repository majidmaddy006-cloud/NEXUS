(function () {
/*=============================================
 NEXUS V5 — Hero Crystal Engine
 Three.js glass crystal with mouse-reactive
 lighting and scroll storytelling
==============================================*/

if (!window.THREE) return;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.innerWidth < 768;

const scene = new THREE.Scene();
scene.background = null;

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 5;

const canvasEl = document.querySelector("#threeCanvas");
if (!canvasEl) return;

const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    alpha: true,
    antialias: !isMobile,
    premultipliedAlpha: false
});

renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, 700);

/*=============================================
 LIGHTS
==============================================*/

const ambient = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambient);

/* Gold key light — follows mouse */
const keyLight = new THREE.PointLight(0xd6b46a, 18);
keyLight.position.set(2, 3, 4);
scene.add(keyLight);

/* Blue fill light */
const fillLight = new THREE.PointLight(0x6ea8ff, 12);
fillLight.position.set(-3, -2, 2);
scene.add(fillLight);

/* Rim light for glow effect */
const rimLight = new THREE.PointLight(0xffeedd, 6);
rimLight.position.set(0, 0, -4);
scene.add(rimLight);

/*=============================================
 GLASS MATERIAL
==============================================*/

const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.02,
    metalness: 0.05,
    transmission: 1,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0,
    emissive: 0xd6b46a,
    emissiveIntensity: 0.05
});

/*=============================================
 CRYSTAL
==============================================*/

const detail = isMobile ? 2 : 4;
const geometry = new THREE.IcosahedronGeometry(1.2, detail);
const crystal = new THREE.Mesh(geometry, material);
scene.add(crystal);

/*=============================================
 AMBIENT FLOATING PARTICLES (Three.js points)
==============================================*/

if (!reducedMotion) {
    const pCount = isMobile ? 80 : 200;
    const pGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(pCount * 3);

    for (let i = 0; i < pCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }

    pGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pMaterial = new THREE.PointsMaterial({
        color: 0xd6b46a,
        size: 0.03,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true
    });

    const pointCloud = new THREE.Points(pGeometry, pMaterial);
    scene.add(pointCloud);
}

/*=============================================
 MOUSE TRACKING
==============================================*/

let mouseNorm = { x: 0, y: 0 };

window.addEventListener("mousemove", e => {
    mouseNorm.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseNorm.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

/*=============================================
 ANIMATION LOOP
==============================================*/

function animate() {
    requestAnimationFrame(animate);

    /* Crystal rotation */
    crystal.rotation.x += 0.002;
    crystal.rotation.y += 0.003;

    /* Mouse-reactive key light */
    keyLight.position.x += (mouseNorm.x * 5 - keyLight.position.x) * 0.05;
    keyLight.position.y += (-mouseNorm.y * 4 - keyLight.position.y) * 0.05;

    /* Subtle camera follow */
    if (!reducedMotion) {
        camera.position.x += (mouseNorm.x * 0.3 - camera.position.x) * 0.02;
        camera.position.y += (-mouseNorm.y * 0.3 - camera.position.y) * 0.02;
        camera.lookAt(0, 0, 0);
    }

    /* Emissive pulse */
    material.emissiveIntensity = 0.05 + Math.sin(Date.now() * 0.001) * 0.02;

    renderer.render(scene, camera);
}

animate();

/*=============================================
 SCROLL STORYTELLING TIMELINE
==============================================*/

if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    const story = gsap.timeline({
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "+=2500",
            pin: true,
            scrub: 1.2,
            anticipatePin: 1
        }
    });

    story
        /* Typography reveal */
        .to(".hero-title span", {
            y: 0,
            opacity: 1,
            stagger: .15,
            duration: 1.5
        }, 0)

        /* Camera zooms in */
        .to(camera.position, {
            z: 2.6,
            duration: 2
        })

        /* Camera rises */
        .to(camera.position, {
            y: 0.6,
            duration: 2
        }, "<")

        /* Light shifts dramatically */
        .to(keyLight.position, {
            x: 5,
            y: 4,
            duration: 2
        }, "<")

        /* Fill light moves */
        .to(fillLight.position, {
            x: 2,
            y: -4,
            z: 3,
            duration: 2
        }, "<")

        /* Crystal scales up */
        .to(crystal.scale, {
            x: 1.9,
            y: 1.9,
            z: 1.9,
            duration: 2
        })

        /* Crystal dramatic rotation */
        .to(crystal.rotation, {
            x: Math.PI,
            y: Math.PI * 2,
            z: Math.PI * 0.5,
            duration: 3
        })

        /* Emissive glow increase */
        .to(material, {
            emissiveIntensity: 0.15,
            duration: 2
        }, "<");
}

/*=============================================
 RESIZE
==============================================*/

let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, 700);
    }, 150);
});

})();