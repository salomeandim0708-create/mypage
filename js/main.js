document.addEventListener('DOMContentLoaded', () => {
    // Disable scroll while loading
    document.body.style.overflow = 'hidden';

    // Preloader Animation
    const preloaderTl = gsap.timeline({
        onComplete: () => {
            document.body.style.overflow = 'auto'; // Re-enable scroll
        }
    });

    preloaderTl.from(".loader-logo", {
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: "power4.out",
        delay: 0.5
    })
        .from(".loader-subtitle", {
            opacity: 0,
            duration: 1,
            ease: "power2.out"
        }, "-=0.8")
        .to(".loader-screen", {
            yPercent: -100,
            duration: 1.5,
            ease: "power4.inOut",
            delay: 0.8
        });

    const blob = document.querySelector('.gradient-blob');
    const heroTitle = document.querySelector('.hero-title');

    // Subtle parallax effect on mouse move
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;

        if (blob) {
            blob.style.transform = `translate(calc(-50% + ${x * 50}px), calc(-50% + ${y * 50}px))`;
        }

        if (heroTitle) {
            heroTitle.style.transform = `translate(${x * -20}px, ${y * -20}px)`;
        }
    });

    // GSAP Scroll Animations
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Set initial state for service items and contact section — GSAP owns these
        gsap.set('.service-item', { opacity: 0, y: 35 });
        gsap.set('.contact-section', { opacity: 0 });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: "body",
                start: "top top",
                end: "+=1050%", // 10 phases: projects + services + contact
                pin: true,
                scrub: 1,
                onUpdate: (self) => {
                    // Total timeline ~9.6s. Thresholds = t/9.6
                    // t=2→0.21 | t=3→0.31 | t=4→0.42 | t=5→0.52
                    // t=6→0.63 (services guard) | t=8.5+ → contact
                    if (self.progress <= 0.63) {
                        let newNum = 1;
                        if (self.progress > 0.21 && self.progress <= 0.31) {
                            newNum = 2;
                        } else if (self.progress > 0.31 && self.progress <= 0.42) {
                            newNum = 3;
                        } else if (self.progress > 0.42 && self.progress <= 0.52) {
                            newNum = 4;
                        } else if (self.progress > 0.52) {
                            newNum = 5;
                        }

                        window.currentProject = window.currentProject || 1;
                        if (window.currentProject !== newNum) {
                            window.currentProject = newNum;
                            swapProject(newNum);
                        }
                    }
                }
            }
        });

        // ── Phase 1 (t=0-1): Hero elements out, preview expands ──
        tl.to(".logo, .info-text", {
            y: -100, opacity: 0, duration: 1, ease: "power2.inOut"
        }, 0);
        tl.to(".hero-title", {
            fontSize: "4.5vw", y: -80, opacity: 0, duration: 1, ease: "power2.inOut"
        }, 0);
        tl.to(".hero-subtitle", {
            y: -100, opacity: 0, duration: 0.5, ease: "power2.inOut"
        }, 0);
        tl.to(".project-preview-container", {
            height: "85vh", width: "85%", maxWidth: "1200px",
            bottom: "7.5vh", duration: 1, ease: "power2.inOut"
        }, 0);
        tl.to(".project-preview", {
            top: 0, borderRadius: "24px", duration: 1, ease: "power2.inOut"
        }, 0);

        // ── Phase 2 (t=1-2): Preview shifts left, project details appear ──
        tl.to(".project-preview-container", {
            left: "5%", x: 0, xPercent: 0, width: "58%",
            duration: 1, ease: "power2.inOut"
        }, 1);
        tl.to(".project-details", {
            opacity: 1, x: 0, duration: 1, ease: "power2.inOut",
            onStart: () => document.querySelector('.project-details').classList.add('active'),
            onReverseComplete: () => document.querySelector('.project-details').classList.remove('active')
        }, 1);

        // ── Phases 3–6 (t=2-6): Hold space for projects 2-5 (swapProject via onUpdate) ──
        tl.to({}, { duration: 1 }, 2); // project 2
        tl.to({}, { duration: 1 }, 3); // project 3
        tl.to({}, { duration: 1 }, 4); // project 4
        tl.to({}, { duration: 1 }, 5); // project 5

        // ── Phase 7 (t=6-7): Fade OUT project view ──
        tl.to(".project-preview-container", {
            opacity: 0, y: -40, duration: 0.8, ease: "power2.inOut"
        }, 6);
        tl.to(".project-details", {
            opacity: 0, x: 50, duration: 0.6, ease: "power2.inOut"
        }, 6);
        tl.to(".nav-links", {
            opacity: 0, duration: 0.4
        }, 6);

        // ── Phase 8 (t=7-8): Fade IN services section + stagger items ──
        tl.to(".services-section", {
            opacity: 1, duration: 0.6, ease: "power2.out",
            onStart: () => {
                document.querySelector('.services-section').style.pointerEvents = 'auto';
            },
            onReverseComplete: () => {
                document.querySelector('.services-section').style.pointerEvents = 'none';
            }
        }, 7);
        // Nav fades back in during services
        tl.to(".nav-links", {
            opacity: 1, duration: 0.4
        }, 7);
        // Service items stagger in as you scroll
        tl.to(".service-item", {
            opacity: 1, y: 0,
            stagger: 0.2,
            duration: 0.5, ease: "power2.out"
        }, 7.3);

        // ── Phase 9 (t=8-8.5): Hold services, then fade them out ──
        tl.to({}, { duration: 0.5 }, 8); // hold services visible
        tl.to(".services-section", {
            opacity: 0, duration: 0.5, ease: "power2.inOut",
            onReverseComplete: () => {
                document.querySelector('.services-section').style.pointerEvents = 'auto';
            }
        }, 8.5);

        // ── Phase 10 (t=9-9.6): Fade IN contact section ──
        tl.to(".contact-section", {
            opacity: 1, duration: 0.6, ease: "power2.out",
            onStart: () => {
                document.querySelector('.contact-section').style.pointerEvents = 'auto';
            },
            onReverseComplete: () => {
                document.querySelector('.contact-section').style.pointerEvents = 'none';
                document.querySelector('.services-section').style.pointerEvents = 'auto';
            }
        }, 9);
    }
});

function swapProject(num) {
    // Smoothly fade out and move up slightly
    gsap.to([".project-preview", ".project-details"], {
        y: -30,
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
            if (num === 4) {
                document.querySelector('.project-preview').innerHTML = `<video src="src/video/04.mp4" class="preview-image" autoplay loop muted playsinline style="object-fit: cover; width: 100%; height: 100%;"></video>`;
                document.querySelector('.project-preview').style.background = 'transparent';
                document.querySelector('.project-number').innerHTML = '04 <span>/ 05</span>';
                document.querySelector('.project-title').innerHTML = 'Análisis ambiental en la gestión de recursos hídricos';
                document.querySelector('.project-desc p').innerHTML = 'Mediante un script en Google Earth Engine utilizando las colecciones adecuadas, se obtuvieron y analizaron datos sobre precipitación, temperatura, evapotranspiración, contaminación lumínica y concentración de monóxido de carbono en la cuenca hidrográfica de Bucaramanga de nivel 7, del año 2020 al 2025.';

                let btn = document.querySelector('.btn-outline');
                if (btn) {
                    btn.href = "src/video/04.mp4";
                    btn.setAttribute('target', '_blank');
                    btn.textContent = "Ver video completo";
                }
            } else if (num === 5) {
                document.querySelector('.project-preview').innerHTML = `<img src="src/imgs/05.png" class="preview-image" alt="Project 05">`;
                document.querySelector('.project-preview').style.background = 'transparent';
                document.querySelector('.project-number').innerHTML = '05 <span>/ 05</span>';
                document.querySelector('.project-title').innerHTML = 'Narrativas del territorio, más allá del mapa';
                document.querySelector('.project-desc p').innerHTML = 'Mi trabajo en SIG no se limita únicamente al cumplimiento de requerimientos técnicos, sino que integra una visión crítica y sensible del territorio. Entiendo la cartografía como una herramienta narrativa que permite representar no solo datos, sino también las formas en que las comunidades perciben, habitan y significan sus espacios. A través de este enfoque, los mapas se convierten en medios para visibilizar dinámicas sociales, culturales y ambientales que influyen directamente en la toma de decisiones territoriales. Así, la cartografía no solo informa, sino que también comunica, cuestiona y aporta a procesos de planificación más inclusivos y sostenibles.';

                let btn = document.querySelector('.btn-outline');
                if (btn) {
                    btn.href = "src/imgs/05.png";
                    btn.setAttribute('target', '_blank');
                    btn.textContent = "Ver completa";
                }
            } else if (num === 3) {
                document.querySelector('.project-preview').innerHTML = `<video src="src/video/03.mp4" class="preview-image" autoplay loop muted playsinline style="object-fit: cover; width: 100%; height: 100%;"></video>`;
                document.querySelector('.project-preview').style.background = 'transparent';
                document.querySelector('.project-number').innerHTML = '03 <span>/ 05</span>';
                document.querySelector('.project-title').innerHTML = 'Timelapse'; // Placeholder until user provides text
                document.querySelector('.project-desc p').innerHTML = 'En análisis ambiental, permitió visualizar la evolución del territorio en el tiempo, facilitando la detección de incendios, cambios en los cauces de los ríos y dinámicas hidrológicas, así como la evaluación de impactos por fenómenos climáticos como inundaciones, sequías y deslizamientos, además del crecimiento poblacional.'; // Placeholder

                let btn = document.querySelector('.btn-outline');
                if (btn) {
                    btn.href = "src/video/03.mp4";
                    btn.setAttribute('target', '_blank');
                    btn.textContent = "Ver video completo";
                }
            } else if (num === 2) {
                document.querySelector('.project-preview').innerHTML = `<img src="src/imgs/02.png" class="preview-image" alt="Project 02">`;
                document.querySelector('.project-preview').style.background = 'transparent';
                document.querySelector('.project-number').innerHTML = '02 <span>/ 05</span>';
                document.querySelector('.project-title').innerHTML = 'Ejecución de los modelos (buildings, roads y forest and trees) de IA de segmentación de imágenes de Mapflow';
                document.querySelector('.project-desc p').innerHTML = 'Este trabajo permite extraer de forma automatizada información geoespacial clave mediante modelos de inteligencia artificial, facilitando la identificación de edificaciones, redes viales y cobertura vegetal en un área urbana.';

                let btn = document.querySelector('.btn-outline');
                if (btn) {
                    btn.href = "src/imgs/02.png";
                    btn.setAttribute('target', '_blank');
                    btn.textContent = "Ver completa";
                }
            } else {
                document.querySelector('.project-preview').innerHTML = `<img src="src/imgs/01.png" class="preview-image" alt="Altura del dosel">`;
                document.querySelector('.project-preview').style.background = 'transparent';
                document.querySelector('.project-number').innerHTML = '01 <span>/ 05</span>';
                document.querySelector('.project-title').innerHTML = 'Altura del dosel y presión por deforestación en el Parque Nacional Natural Munchique:<br>un análisis espacial con Google Earth Engine';
                document.querySelector('.project-desc p').innerHTML = 'A través de la plataforma Google Earth Engine se procesaron y visualizaron datos satelitales de alta resolución para detectar patrones espaciales de conservación y presión antrópica.';

                let btn = document.querySelector('.btn-outline');
                if (btn) {
                    btn.href = "src/imgs/01-vermas.jpg";
                    btn.setAttribute('target', '_blank');
                    btn.textContent = "Ver completa";
                }
            }

            // Instantly reset position to come from below
            gsap.set([".project-preview", ".project-details"], { y: 30 });

            // Smoothly fade in and slide to center
            gsap.to([".project-preview", ".project-details"], {
                y: 0,
                opacity: 1,
                duration: 0.3
            });
        }
    });
}
