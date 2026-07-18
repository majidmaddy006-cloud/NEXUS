(function () {
/*=========================================================
 NEXUS V5 — Cinematic Loader
 Smooth easing, blur transitions, event-driven intro
=========================================================*/

const fill = document.querySelector(".loader-fill");
const percent = document.querySelector("#loader-percent");
const steps = document.querySelectorAll(".step");
const loader = document.querySelector("#loader");

if (!fill || !percent || !loader) return;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let value = 0;
let index = 0;

const interval = setInterval(() => {

    value++;

    fill.style.width = value + "%";
    percent.innerHTML = value + "%";

    /* Step transitions */
    if (value === 25 || value === 50 || value === 75) {
        if (steps[index]) steps[index].classList.remove("active");
        index++;
        if (steps[index]) steps[index].classList.add("active");
    }

    if (value >= 100) {

        clearInterval(interval);

        if (reducedMotion || !window.gsap) {
            loader.remove();
            if (typeof window.introAnimation === "function") {
                window.introAnimation();
            }
            return;
        }

        gsap.timeline()

            .to(".loader-center", {
                scale: 0.9,
                opacity: 0,
                filter: "blur(20px)",
                duration: 0.8,
                ease: "power3.inOut"
            })

            .to(loader, {
                opacity: 0,
                duration: 1,
                ease: "power2.inOut",
                onComplete() {
                    loader.remove();
                    if (typeof window.introAnimation === "function") {
                        window.introAnimation();
                    }
                }
            });
    }

}, 18);

})();