/* ============================================
   ETERNAL LOVE — Three.js + GSAP Engine
   ============================================ */

// ========================
// Global State
// ========================
const STATE = {
    mouse: { x: 0, y: 0, nx: 0, ny: 0 },
    scroll: 0,
    loaded: false,
    audioPlaying: false,
    scenes: {},
    animationFrameId: null,
};

// Default Preloaded Music Tracks
const DEFAULT_TRACKS = {
    "Lana Del Rey": [
        { id: "nVjsGKrE6E8", name: "Summertime Sadness", duration: "4:25", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80" },
        { id: "o_1aF54DO60", name: "Young and Beautiful", duration: "3:56", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&auto=format&fit=crop&q=80" },
        { id: "Bag1gUxuU0g", name: "Born to Die", duration: "4:46", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80" },
        { id: "cE6wxDqdOV0", name: "Video Games", duration: "4:42", cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&auto=format&fit=crop&q=80" }
    ],
    "Wael Kfoury": [
        { id: "06G3x631gkw", name: "El Bint El Awiye (البنت القوية)", duration: "3:18", cover: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=400&auto=format&fit=crop&q=80" },
        { id: "0h09W9e8uA4", name: "Al Gharam El Moustahil (الغرام المستحيل)", duration: "4:17", cover: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&auto=format&fit=crop&q=80" },
        { id: "QY-aHhH5j00", name: "Set El Kol (ست الكل)", duration: "3:45", cover: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80" },
        { id: "33K1625tXis", name: "Safha w Towayna-ha (صفحة وطويناها)", duration: "4:47", cover: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&auto=format&fit=crop&q=80" }
    ],
    "Elissa": [
        { id: "7MizM3z36kE", name: "Halet Hob (حالة حب)", duration: "5:11", cover: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&auto=format&fit=crop&q=80" },
        { id: "845Yq5fB3wM", name: "Betmoun (بتمون)", duration: "4:03", cover: "https://images.unsplash.com/photo-1502773860571-df11667f62e3?w=400&auto=format&fit=crop&q=80" },
        { id: "Vl3rE1U-q3M", name: "Maktooba Leek (مكتوبة ليك)", duration: "5:16", cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80" },
        { id: "d_kXw-8j7kE", name: "Ayshalak (عايشالك)", duration: "4:40", cover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&auto=format&fit=crop&q=80" }
    ],
    "Mohammed Abdel Jabbar": [
        { id: "WlhR4q2hP4M", name: "Daftar Al Ayyaam (دفتر الأيام)", duration: "5:12", cover: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&auto=format&fit=crop&q=80" },
        { id: "1F_U2Z6K9Sg", name: "Al Hobb El Kabeer (الحب الكبير)", duration: "4:50", cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80" },
        { id: "cM3XyHic4kE", name: "Mawthouq (موثوق)", duration: "4:30", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80" },
        { id: "K3fT_k3j_3s", name: "Al Qonbela (القنبلة)", duration: "4:08", cover: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80" }
    ]
};

let BOOK_CONFIG = { cover: 'maroon', foil: 'gold' };
let ALL_TRACKS = [];
let currentPlayingTrack = null;
let isPlayingTrack = false;
let currentArtist = "Lana Del Rey";
let AUTH_TOKEN = sessionStorage.getItem('ETERNAL_LOVE_AUTH_TOKEN') || null;

// Metadata for standard artists to keep theme styling
const artistMetadata = {
    "lana del rey": { genre: "Dream Pop", photo: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=150&auto=format&fit=crop&q=80" },
    "wael kfoury": { genre: "Romantic", photo: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=150&auto=format&fit=crop&q=80" },
    "elissa": { genre: "Sentimental", photo: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=80" },
    "mohammed abdel jabbar": { genre: "Iraqi Tarab", photo: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=150&auto=format&fit=crop&q=80" }
};


async function secureFetch(url, options = {}) {
    options.headers = options.headers || {};
    if (AUTH_TOKEN) {
        options.headers['Authorization'] = `Bearer ${AUTH_TOKEN}`;
    }
    const response = await fetch(url, options);
    if (response.status === 401 || response.status === 403) {
        AUTH_TOKEN = null;
        sessionStorage.removeItem('ETERNAL_LOVE_AUTH_TOKEN');
        showLockScreen();
        throw new Error('Unauthorized access. Logged out.');
    }
    return response;
}

function showLockScreen() {
    const lockScreen = document.getElementById('lock-screen');
    if (lockScreen) {
        lockScreen.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function hideLockScreen() {
    const lockScreen = document.getElementById('lock-screen');
    if (lockScreen) {
        lockScreen.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

function dataURLtoBlob(dataurl) {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}

// ========================
// Utility Functions
// ========================
function lerp(a, b, t) { return a + (b - a) * t; }
function map(v, inMin, inMax, outMin, outMax) { return outMin + (v - inMin) * (outMax - outMin) / (inMax - inMin); }
function rand(min, max) { return Math.random() * (max - min) + min; }
function isMobile() { return window.innerWidth <= 768; }

// ========================
// Custom Cursor
// ========================
function initCursor() {
    const glow = document.getElementById('cursor-glow');
    const trail = document.getElementById('cursor-trail');

    // On touch/mobile, hide custom cursor elements entirely
    if (isMobile() || window.matchMedia('(hover: none)').matches) {
        if (glow) glow.style.display = 'none';
        if (trail) trail.style.display = 'none';
        document.addEventListener('mousemove', (e) => {
            STATE.mouse.x = e.clientX;
            STATE.mouse.y = e.clientY;
            STATE.mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
            STATE.mouse.ny = -(e.clientY / window.innerHeight) * 2 + 1;
        });
        return;
    }

    if (glow) glow.style.display = 'block';
    if (trail) trail.style.display = 'block';

    let curX = 0, curY = 0;
    let trailX = 0, trailY = 0;

    // Hide custom cursor when hovering over inputs, textareas, iframes, lock screen
    const HIDE_SELECTORS = 'input, textarea, iframe, select, .lock-screen, .lock-screen *';

    document.addEventListener('mousemove', (e) => {
        STATE.mouse.x = e.clientX;
        STATE.mouse.y = e.clientY;
        STATE.mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
        STATE.mouse.ny = -(e.clientY / window.innerHeight) * 2 + 1;
        curX = e.clientX;
        curY = e.clientY;

        const target = e.target;
        const isInputArea = target.matches && target.matches(HIDE_SELECTORS);
        const isLockScreen = document.getElementById('lock-screen') &&
            !document.getElementById('lock-screen').classList.contains('hidden');

        if (isInputArea || isLockScreen) {
            if (glow) glow.style.opacity = '0';
            if (trail) trail.style.opacity = '0';
        } else {
            if (glow) glow.style.opacity = '';
            if (trail) trail.style.opacity = '';
        }
    });

    // Animate cursor elements with RAF
    (function animateCursor() {
        trailX = trailX + (curX - trailX) * 0.12;
        trailY = trailY + (curY - trailY) * 0.12;
        if (glow) { glow.style.left = curX + 'px'; glow.style.top = curY + 'px'; }
        if (trail) { trail.style.left = trailX + 'px'; trail.style.top = trailY + 'px'; }
        requestAnimationFrame(animateCursor);
    })();

    // Hover feedback on interactive elements
    document.querySelectorAll('a, button, [role="button"], .swatch, .foil-swatch, .player-btn, .track-play-icon').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (glow) glow.classList.add('hovering');
            if (trail) trail.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            if (glow) glow.classList.remove('hovering');
            if (trail) trail.classList.remove('hovering');
        });
    });
}

// ========================
// Loading Screen
// ========================
function initLoader() {
    const loader = document.getElementById('loader');
    const progressBar = document.getElementById('loader-progress');
    let progress = 0;

    const interval = setInterval(() => {
        progress += rand(3, 12);
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                loader.classList.add('hidden');
                STATE.loaded = true;
                startRevealAnimations();
                document.querySelector('.main-nav').classList.add('visible');
                document.querySelector('.audio-toggle').classList.add('visible');
            }, 600);
        }
        progressBar.style.width = progress + '%';
    }, 100);
}

// ========================
// Text Reveal Animations
// ========================
function startRevealAnimations() {
    // Hero reveals with stagger
    const heroTexts = document.querySelectorAll('.hero-content .reveal-text');
    heroTexts.forEach((el, i) => {
        setTimeout(() => el.classList.add('revealed'), 200 + i * 200);
    });

    // ScrollTrigger for other sections
    initScrollAnimations();
}

// ========================
// GSAP ScrollTrigger Animations
// ========================
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Nav style on scroll
    ScrollTrigger.create({
        start: 'top -100',
        onUpdate: (self) => {
            const nav = document.querySelector('.main-nav');
            if (self.progress > 0) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        }
    });

    // Active nav link
    document.querySelectorAll('.section').forEach(section => {
        ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => setActiveNav(section.id),
            onEnterBack: () => setActiveNav(section.id),
        });
    });

    // Section headers
    document.querySelectorAll('.section-header .reveal-text').forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 80%',
            onEnter: () => el.classList.add('revealed'),
        });
    });

    // Timeline items
    document.querySelectorAll('.timeline-item').forEach((item, i) => {
        ScrollTrigger.create({
            trigger: item,
            start: 'top 75%',
            onEnter: () => {
                setTimeout(() => item.classList.add('visible'), i * 200);
            },
        });
    });

    // Universe cards
    document.querySelectorAll('.universe-card').forEach((card, i) => {
        ScrollTrigger.create({
            trigger: card,
            start: 'top 80%',
            onEnter: () => {
                setTimeout(() => card.classList.add('visible'), i * 150);
            },
        });
    });

    // Letter cards parallax
    document.querySelectorAll('.letter-card').forEach((card, i) => {
        gsap.from(card, {
            y: 60,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.15,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
            }
        });
    });

    // Eternal section reveals
    document.querySelectorAll('.eternal-content .reveal-text').forEach((el, i) => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 80%',
            onEnter: () => {
                setTimeout(() => el.classList.add('revealed'), i * 150);
            },
        });
    });

    // Counter animation
    ScrollTrigger.create({
        trigger: '.eternal-counter',
        start: 'top 80%',
        onEnter: animateCounters,
    });
}

function setActiveNav(sectionId) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.section === sectionId);
    });
}

// ========================
// Counter Animation
// ========================
function animateCounters() {
    const targets = [
        { el: document.getElementById('counter-days'), end: 10957 },
        { el: document.getElementById('counter-beats'), end: 2628000 },
        { el: document.getElementById('counter-stars'), end: 999999 },
    ];

    targets.forEach(({ el, end }) => {
        let current = 0;
        const duration = 2000;
        const startTime = Date.now();

        function update() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            current = Math.floor(eased * end);
            el.textContent = current.toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
        }
        update();
    });
}

// ========================
// THREE.JS — Hero Scene (3D Heart + Particles)
// ========================
function initHeroScene() {
    const canvas = document.getElementById('hero-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // --- Lights for Physical Materials ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xbf5af2, 1.2);
    dirLight2.position.set(-5, 3, 2);
    scene.add(dirLight2);

    const heartPointLight = new THREE.PointLight(0xffb300, 2.5, 8);
    heartPointLight.position.set(0, 0, 0);
    scene.add(heartPointLight);

    // --- 3D Heart Shape ---
    const heartShape = new THREE.Shape();
    const x = 0, y = 0;
    heartShape.moveTo(x, y + 0.5);
    heartShape.bezierCurveTo(x, y + 0.5, x - 0.5, y + 1.5, x - 1.5, y + 1.5);
    heartShape.bezierCurveTo(x - 3, y + 1.5, x - 3, y, x - 3, y);
    heartShape.bezierCurveTo(x - 3, y - 1, x - 2, y - 2, x, y - 3.5);
    heartShape.bezierCurveTo(x + 2, y - 2, x + 3, y - 1, x + 3, y);
    heartShape.bezierCurveTo(x + 3, y, x + 3, y + 1.5, x + 1.5, y + 1.5);
    heartShape.bezierCurveTo(x + 0.5, y + 1.5, x, y + 0.5, x, y + 0.5);

    const extrudeSettings = {
        depth: 0.6,
        bevelEnabled: true,
        bevelSegments: 12,
        bevelSize: 0.15,
        bevelThickness: 0.15,
        curveSegments: 32,
    };

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    heartGeo.center();

    // Wireframe heart (remains as a glowing boundary)
    const heartWireMat = new THREE.MeshBasicMaterial({
        color: 0xff2d55,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
    });
    const heartWire = new THREE.Mesh(heartGeo, heartWireMat);
    heartWire.scale.set(0.55, 0.55, 0.55);
    scene.add(heartWire);

    // Upgrade to 3D Glass/Crystal Heart (Physical Material)
    const heartMat = new THREE.MeshPhysicalMaterial({
        color: 0xff2d55,
        metalness: 0.15,
        roughness: 0.1,
        transmission: 0.85,
        ior: 1.45,
        thickness: 1.2,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
    });
    const heartSolid = new THREE.Mesh(heartGeo, heartMat);
    heartSolid.scale.set(0.5, 0.5, 0.5);
    scene.add(heartSolid);

    // Heart points for sparkle effect
    const heartPointsGeo = new THREE.BufferGeometry();
    const heartVertices = heartGeo.attributes.position.array.slice();
    heartPointsGeo.setAttribute('position', new THREE.Float32BufferAttribute(heartVertices, 3));
    const heartPointsMat = new THREE.PointsMaterial({
        color: 0xff9f0a,
        size: 0.025,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
    });
    const heartPoints = new THREE.Points(heartPointsGeo, heartPointsMat);
    heartPoints.scale.set(0.5, 0.5, 0.5);
    scene.add(heartPoints);

    // --- Particle System ---
    const particleCount = isMobile() ? 800 : 2000;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = [];

    const colorPalette = [
        new THREE.Color(0xff2d55),
        new THREE.Color(0xff6b8a),
        new THREE.Color(0xbf5af2),
        new THREE.Color(0x5e5ce6),
        new THREE.Color(0xff9f0a),
    ];

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 15;

        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        sizes[i] = rand(0.02, 0.08);

        velocities.push({
            x: rand(-0.002, 0.002),
            y: rand(0.001, 0.005),
            z: rand(-0.001, 0.001),
        });
    }

    particleGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
        size: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- Ring of orbiting particles ---
    const ringCount = isMobile() ? 100 : 300;
    const ringGeo = new THREE.BufferGeometry();
    const ringPositions = new Float32Array(ringCount * 3);
    const ringColors = new Float32Array(ringCount * 3);

    for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI * 2;
        const radius = 2.5 + rand(-0.3, 0.3);
        ringPositions[i * 3] = Math.cos(angle) * radius;
        ringPositions[i * 3 + 1] = rand(-0.2, 0.2);
        ringPositions[i * 3 + 2] = Math.sin(angle) * radius;

        const c = colorPalette[i % colorPalette.length];
        ringColors[i * 3] = c.r;
        ringColors[i * 3 + 1] = c.g;
        ringColors[i * 3 + 2] = c.b;
    }

    ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPositions, 3));
    ringGeo.setAttribute('color', new THREE.Float32BufferAttribute(ringColors, 3));

    const ringMat = new THREE.PointsMaterial({
        size: 0.03,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
    });

    const ringParticles = new THREE.Points(ringGeo, ringMat);
    scene.add(ringParticles);

    // --- Ambient glow spheres ---
    const glowSpheres = [];
    for (let i = 0; i < 5; i++) {
        const geo = new THREE.SphereGeometry(rand(0.3, 0.8), 16, 16);
        const mat = new THREE.MeshBasicMaterial({
            color: colorPalette[i % colorPalette.length],
            transparent: true,
            opacity: 0.03,
        });
        const sphere = new THREE.Mesh(geo, mat);
        sphere.position.set(rand(-4, 4), rand(-3, 3), rand(-4, -1));
        scene.add(sphere);
        glowSpheres.push({ mesh: sphere, speed: rand(0.3, 0.8), offset: rand(0, Math.PI * 2) });
    }

    STATE.scenes.hero = { scene, camera, renderer, heartWire, heartSolid, heartPoints, particles, velocities, ringParticles, glowSpheres, heartPointLight };
}

// ========================
// THREE.JS — Story Background (Floating stars)
// ========================
function initStoryScene() {
    const canvas = document.getElementById('story-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // Constellation-like particles
    const count = isMobile() ? 200 : 500;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
        const brightness = rand(0.3, 1);
        cols[i * 3] = brightness;
        cols[i * 3 + 1] = brightness * 0.7;
        cols[i * 3 + 2] = brightness;
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));

    const mat = new THREE.PointsMaterial({
        size: 0.025,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Connect some stars with lines
    const lineCount = 40;
    const lineMat = new THREE.LineBasicMaterial({
        color: 0xff2d55,
        transparent: true,
        opacity: 0.05,
    });

    for (let i = 0; i < lineCount; i++) {
        const lineGeo = new THREE.BufferGeometry();
        const idx1 = Math.floor(Math.random() * count);
        const idx2 = Math.floor(Math.random() * count);
        const linePos = new Float32Array([
            pos[idx1 * 3], pos[idx1 * 3 + 1], pos[idx1 * 3 + 2],
            pos[idx2 * 3], pos[idx2 * 3 + 1], pos[idx2 * 3 + 2],
        ]);
        lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
        const line = new THREE.Line(lineGeo, lineMat);
        scene.add(line);
    }

    STATE.scenes.story = { scene, camera, renderer, points };
}

// ========================
// THREE.JS — Universe Scene (Nebula/Galaxy)
// ========================
function initUniverseScene() {
    const canvas = document.getElementById('universe-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // Galaxy spiral
    const galaxyCount = isMobile() ? 3000 : 8000;
    const galaxyGeo = new THREE.BufferGeometry();
    const galaxyPos = new Float32Array(galaxyCount * 3);
    const galaxyCols = new Float32Array(galaxyCount * 3);
    const arms = 3;
    const armSpread = 0.3;

    for (let i = 0; i < galaxyCount; i++) {
        const radius = rand(0.2, 5);
        const armAngle = (i % arms) * (Math.PI * 2 / arms);
        const spinAngle = radius * 1.5;
        const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * armSpread * radius;
        const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * armSpread * 0.3;
        const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * armSpread * radius;

        galaxyPos[i * 3] = Math.cos(armAngle + spinAngle) * radius + randomX;
        galaxyPos[i * 3 + 1] = randomY;
        galaxyPos[i * 3 + 2] = Math.sin(armAngle + spinAngle) * radius + randomZ;

        const mixedColor = new THREE.Color();
        const innerColor = new THREE.Color(0xff2d55);
        const outerColor = new THREE.Color(0x5e5ce6);
        mixedColor.lerpColors(innerColor, outerColor, radius / 5);
        galaxyCols[i * 3] = mixedColor.r;
        galaxyCols[i * 3 + 1] = mixedColor.g;
        galaxyCols[i * 3 + 2] = mixedColor.b;
    }

    galaxyGeo.setAttribute('position', new THREE.Float32BufferAttribute(galaxyPos, 3));
    galaxyGeo.setAttribute('color', new THREE.Float32BufferAttribute(galaxyCols, 3));

    const galaxyMat = new THREE.PointsMaterial({
        size: 0.02,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
    });

    const galaxy = new THREE.Points(galaxyGeo, galaxyMat);
    galaxy.rotation.x = Math.PI * 0.3;
    scene.add(galaxy);

    STATE.scenes.universe = { scene, camera, renderer, galaxy };
}

// ========================
// THREE.JS — Letters Scene (Floating hearts)
// ========================
function initLettersScene() {
    const canvas = document.getElementById('letters-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // --- Lights ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(3, 5, 3);
    scene.add(dirLight);

    // Floating small 3D hearts
    const heartShape = new THREE.Shape();
    const s = 0.1;
    heartShape.moveTo(0, s * 0.5);
    heartShape.bezierCurveTo(0, s * 0.5, -s * 0.5, s * 1.5, -s * 1.5, s * 1.5);
    heartShape.bezierCurveTo(-s * 3, s * 1.5, -s * 3, 0, -s * 3, 0);
    heartShape.bezierCurveTo(-s * 3, -s, -s * 2, -s * 2, 0, -s * 3.5);
    heartShape.bezierCurveTo(s * 2, -s * 2, s * 3, -s, s * 3, 0);
    heartShape.bezierCurveTo(s * 3, 0, s * 3, s * 1.5, s * 1.5, s * 1.5);
    heartShape.bezierCurveTo(s * 0.5, s * 1.5, 0, s * 0.5, 0, s * 0.5);

    // Extrude flat heart shape to 3D
    const extrudeSettings = {
        depth: 0.08,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.03,
        bevelThickness: 0.03
    };

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    heartGeo.center();

    const hearts = [];
    const floatersCount = isMobile() ? 6 : 12;
    const colorPalette = [0xff2d55, 0xff6b8a, 0xbf5af2, 0xff9f0a];

    // Spawn 3D hearts
    for (let i = 0; i < floatersCount; i++) {
        const mat = new THREE.MeshPhysicalMaterial({
            color: colorPalette[i % colorPalette.length],
            transparent: true,
            opacity: rand(0.3, 0.65),
            roughness: 0.1,
            metalness: 0.1,
            transmission: 0.6,
            side: THREE.DoubleSide
        });
        const heart = new THREE.Mesh(heartGeo, mat);
        const scale = rand(0.5, 1.8);
        heart.scale.set(scale, scale, scale);
        heart.position.set(rand(-8, 8), rand(-6, 6), rand(-5, -1));
        heart.rotation.set(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-Math.PI, Math.PI));
        scene.add(heart);
        
        hearts.push({
            mesh: heart,
            speed: rand(0.1, 0.4),
            rotSpeedX: rand(0.005, 0.015),
            rotSpeedY: rand(0.005, 0.015),
            rotSpeedZ: rand(0.005, 0.015),
            offset: rand(0, Math.PI * 2),
        });
    }

    // Spawn 3D graduation caps
    for (let i = 0; i < floatersCount; i++) {
        const cap = createGraduationCap();
        const scale = rand(0.6, 1.3);
        cap.scale.set(scale, scale, scale);
        cap.position.set(rand(-8, 8), rand(-6, 6), rand(-5, -1));
        cap.rotation.set(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-Math.PI, Math.PI));
        scene.add(cap);
        
        hearts.push({
            mesh: cap,
            speed: rand(0.1, 0.4),
            rotSpeedX: rand(0.005, 0.012),
            rotSpeedY: rand(0.005, 0.012),
            rotSpeedZ: rand(0.005, 0.012),
            offset: rand(0, Math.PI * 2),
        });
    }

    // Spawn 3D rose buds
    for (let i = 0; i < floatersCount; i++) {
        const rose = createRoseBud();
        const scale = rand(0.8, 1.6);
        rose.scale.set(scale, scale, scale);
        rose.position.set(rand(-8, 8), rand(-6, 6), rand(-5, -1));
        rose.rotation.set(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-Math.PI, Math.PI));
        scene.add(rose);
        
        hearts.push({
            mesh: rose,
            speed: rand(0.1, 0.4),
            rotSpeedX: rand(0.005, 0.012),
            rotSpeedY: rand(0.005, 0.012),
            rotSpeedZ: rand(0.005, 0.012),
            offset: rand(0, Math.PI * 2),
        });
    }

    // Sparkle particles
    const sparkleCount = isMobile() ? 100 : 300;
    const sparkleGeo = new THREE.BufferGeometry();
    const sparklePos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
        sparklePos[i * 3] = (Math.random() - 0.5) * 16;
        sparklePos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    sparkleGeo.setAttribute('position', new THREE.Float32BufferAttribute(sparklePos, 3));
    const sparkleMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.02,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
    });
    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    scene.add(sparkles);

    STATE.scenes.letters = { scene, camera, renderer, hearts, sparkles };
}

// ========================
// THREE.JS — Eternal Scene (Infinity symbol + particles)
// ========================
// ====================================================
// Procedural 3D Heart — instant placeholder while GLB loads
// ====================================================
function createProceduralHeart(color = 0xff2d55, wireframe = false) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0, -0.3, -0.5, -0.3, -0.5, 0);
    shape.bezierCurveTo(-0.5, 0.3, 0, 0.6, 0, 1);
    shape.bezierCurveTo(0, 0.6, 0.5, 0.3, 0.5, 0);
    shape.bezierCurveTo(0.5, -0.3, 0, -0.3, 0, 0);

    const extrudeSettings = { depth: 0.35, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8 };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();

    let material;
    if (wireframe) {
        material = new THREE.MeshBasicMaterial({ color, wireframe: true, opacity: 0.7, transparent: true });
    } else {
        material = new THREE.MeshPhysicalMaterial({
            color,
            metalness: 0.1,
            roughness: 0.2,
            transmission: 0.15,
            thickness: 0.5,
            emissive: color,
            emissiveIntensity: 0.22,
        });
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.z = Math.PI; // flip right-side up
    mesh.scale.set(0.9, 0.9, 0.9);
    return mesh;
}

function initEternalScene() {
    const stage = document.getElementById('couple-3d-stage');
    const coupleCanvas = document.getElementById('couple-canvas');

    // If couple-canvas or stage missing, skip entirely
    if (!coupleCanvas || !stage) {
        STATE.scenes.eternal = { dust: null, coupleGroup: null, livingWrapper: null, deadWrapper: null, modelScene: null, modelCamera: null, modelRenderer: null };
        return;
    }

    // Use fixed dimensions (matches CSS .couple-3d-stage)
    const stageW = stage.clientWidth || 500;
    const stageH = stage.clientHeight || 400;

    const modelScene = new THREE.Scene();
    const modelCamera = new THREE.PerspectiveCamera(45, stageW / stageH, 0.1, 100);
    modelCamera.position.set(0, 0.5, 5);
    modelCamera.lookAt(0, 0, 0);

    const modelRenderer = new THREE.WebGLRenderer({ canvas: coupleCanvas, alpha: true, antialias: true });
    modelRenderer.setSize(stageW, stageH);
    modelRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    modelRenderer.setClearColor(0x000000, 0);
    modelRenderer.outputEncoding = THREE.sRGBEncoding;

    // --- WebGL Context Recovery ---
    coupleCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        console.warn('[Eternal] ⚠️ WebGL context lost');
    });
    coupleCanvas.addEventListener('webglcontextrestored', () => {
        console.log('[Eternal] ✅ WebGL context restored');
        modelRenderer.setSize(stageW, stageH);
        modelRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    // --- Lights ---
    modelScene.add(new THREE.AmbientLight(0xffffff, 1.2));

    const dLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    dLight1.position.set(5, 8, 5);
    modelScene.add(dLight1);

    const dLight2 = new THREE.DirectionalLight(0xbf5af2, 0.9);
    dLight2.position.set(-5, 4, 3);
    modelScene.add(dLight2);

    const dLight3 = new THREE.DirectionalLight(0xffffff, 0.7);
    dLight3.position.set(0, -3, 5);
    modelScene.add(dLight3);

    const pLight = new THREE.PointLight(0xff2d55, 1.5, 10);
    pLight.position.set(0, 1, 3);
    modelScene.add(pLight);

    // --- Dust particles (merged into same scene) ---
    const dustCount = isMobile() ? 200 : 600;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 10;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
        color: 0xff6b8a,
        size: 0.02,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    modelScene.add(dust);

    // --- Parent Group (rotates) ---
    const coupleGroup = new THREE.Group();
    modelScene.add(coupleGroup);

    const livingWrapper = new THREE.Group();
    coupleGroup.add(livingWrapper);

    const deadWrapper = new THREE.Group();
    coupleGroup.add(deadWrapper);
    deadWrapper.visible = false;

    // ✨ Add procedural hearts immediately as placeholders
    const livingHeart = createProceduralHeart(0xff2d55, false);
    livingWrapper.add(livingHeart);
    livingWrapper._proceduralHeart = livingHeart;

    const deadHeart = createProceduralHeart(0xbf5af2, true);
    deadWrapper.add(deadHeart);
    deadWrapper._proceduralHeart = deadHeart;

    // Pulse animation for procedural hearts via userData
    livingHeart.userData.isProcedural = true;
    deadHeart.userData.isProcedural = true;

    // --- Utility: bounding box from MESH children only ---
    function getMeshOnlyBounds(root) {
        root.updateMatrixWorld(true);
        const box = new THREE.Box3();
        let hasMesh = false;
        root.traverse(function (child) {
            if (child.isMesh && child.geometry) {
                child.geometry.computeBoundingBox();
                const meshBox = child.geometry.boundingBox.clone();
                meshBox.applyMatrix4(child.matrixWorld);
                if (!hasMesh) {
                    box.copy(meshBox);
                    hasMesh = true;
                } else {
                    box.union(meshBox);
                }
            }
        });
        if (!hasMesh) box.setFromObject(root);
        return box;
    }

    const loader = new THREE.GLTFLoader();

    // Load Living Model
    loader.load('confession_of_love.glb', (gltf) => {
        const model = gltf.scene;
        const box = getMeshOnlyBounds(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        console.log('[Living Model] mesh-only bbox size:', size);

        model.position.set(-center.x, -center.y, -center.z);
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = maxDim > 0 ? 2.5 / maxDim : 1;
        livingWrapper.scale.set(scale, scale, scale);

        // Remove procedural heart placeholder with fade
        if (livingWrapper._proceduralHeart) {
            const ph = livingWrapper._proceduralHeart;
            let o = 1;
            const fadeOut = setInterval(() => {
                o -= 0.08;
                if (ph.material) ph.material.opacity = Math.max(0, o);
                if (o <= 0) { clearInterval(fadeOut); livingWrapper.remove(ph); }
            }, 30);
            livingWrapper._proceduralHeart = null;
        }

        livingWrapper.add(model);
        livingWrapper.position.y = 0;

        model.traverse(child => {
            if (child.isMesh) {
                child.material.transparent = true;
                child.material.depthWrite = true;
                child.material.needsUpdate = true;
                child.frustumCulled = false;
            }
        });
        console.log('[Living Model] ✅ Loaded, scale:', scale);
    }, (xhr) => {
        if (xhr.total) console.log('[Living] ' + Math.round(xhr.loaded / xhr.total * 100) + '%');
    }, (error) => {
        console.error('[Living Model] ❌ Error:', error);
    });

    // Load Skeleton Model
    loader.load('The_Mortality_of_Love.glb', (gltf) => {
        const model = gltf.scene;
        const box = getMeshOnlyBounds(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        console.log('[Skeleton Model] mesh-only bbox size:', size);

        model.position.set(-center.x, -center.y, -center.z);
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = maxDim > 0 ? 2.5 / maxDim : 1;
        deadWrapper.scale.set(scale, scale, scale);

        // Remove procedural heart placeholder
        if (deadWrapper._proceduralHeart) {
            const ph = deadWrapper._proceduralHeart;
            let o = 1;
            const fadeOut = setInterval(() => {
                o -= 0.08;
                if (ph.material) ph.material.opacity = Math.max(0, o);
                if (o <= 0) { clearInterval(fadeOut); deadWrapper.remove(ph); }
            }, 30);
            deadWrapper._proceduralHeart = null;
        }

        deadWrapper.add(model);
        deadWrapper.position.y = 0;
        deadWrapper.rotation.y = Math.PI;

        model.traverse(child => {
            if (child.isMesh) {
                child.material.transparent = true;
                child.material.depthWrite = true;
                child.material.needsUpdate = true;
                child.frustumCulled = false;
            }
        });
        console.log('[Skeleton Model] ✅ Loaded, scale:', scale);
    }, (xhr) => {
        if (xhr.total) console.log('[Skeleton] ' + Math.round(xhr.loaded / xhr.total * 100) + '%');
    }, (error) => {
        console.error('[Skeleton Model] ❌ Error:', error);
    });

    STATE.scenes.eternal = {
        dust,
        modelScene, modelCamera, modelRenderer,
        coupleGroup, livingWrapper, deadWrapper
    };
}

// ========================
// THREE.JS — Album Background Scene (Magical floating sparkles)
// ========================
function initAlbumScene() {
    const canvas = document.getElementById('album-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const particleCount = isMobile() ? 150 : 400;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = [];

    const colorPalette = [
        new THREE.Color(0xff2d55),
        new THREE.Color(0xbf5af2),
        new THREE.Color(0xff9f0a),
    ];

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        velocities.push({
            x: rand(-0.002, 0.002),
            y: rand(0.001, 0.004),
            z: rand(-0.001, 0.001)
        });
    }

    particleGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
        size: 0.03,
        vertexColors: true,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    STATE.scenes.album = { scene, camera, renderer, particles, velocities };
}

// ========================
// 3D Album Book Logic
// ========================
// ========================
// 3D Album Book Logic (LocalStorage Persistence & Compression)
// ========================

// Default startup memories
const DEFAULT_ALBUM_DATA = [
    {
        type: 'photo',
        image: 'album_sunset.png',
        caption: 'Our golden hour silhouette',
        date: 'October 12, 2025',
        sender: 'Us',
        message: 'A perfect moment frozen in time under the warm glow of the setting sun.'
    },
    {
        type: 'photo',
        image: 'album_rain.png',
        caption: 'Walking in the rain, together forever',
        date: 'November 24, 2025',
        sender: 'Us',
        message: 'Getting drenched didn\'t matter because we had each other\'s warmth.'
    },
    {
        type: 'photo',
        image: 'album_starry.png',
        caption: 'Under the starlight with you',
        date: 'December 31, 2025',
        sender: 'Us',
        message: 'Staring into the infinite cosmos, realizing you are my universe.'
    }
];

let ALBUM_DATA = [];

// Initialize data from SQLite Database
async function initAlbumData() {
    try {
        const res = await secureFetch('/api/album');
        ALBUM_DATA = await res.json();
    } catch (e) {
        console.error('Failed to load album data from database', e);
        ALBUM_DATA = [];
    }
}

// Compress image using Canvas
function compressImage(base64Str, maxWidth, maxHeight, quality, callback) {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth || height > maxHeight) {
            if (width > height) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            } else {
                width = Math.round((width * maxHeight) / height);
                height = maxHeight;
            }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        callback(compressedBase64);
    };
    img.onerror = () => {
        callback(base64Str);
    };
}

let currentLeafIndex = 0;

function nextPage() {
    const leaves = document.querySelectorAll('.book-leaf');
    if (currentLeafIndex < leaves.length) {
        const leaf = leaves[currentLeafIndex];
        leaf.classList.remove('flipping-backward');
        leaf.classList.add('flipping-forward');
        
        currentLeafIndex++;
        updateBookState();
        playPageTurnSoundEffect();
        
        const onAnimEnd = () => {
            leaf.classList.remove('flipping-forward');
            leaf.removeEventListener('animationend', onAnimEnd);
        };
        leaf.addEventListener('animationend', onAnimEnd);
    }
}

function prevPage() {
    if (currentLeafIndex > 0) {
        currentLeafIndex--;
        const leaves = document.querySelectorAll('.book-leaf');
        const leaf = leaves[currentLeafIndex];
        leaf.classList.remove('flipping-forward');
        leaf.classList.add('flipping-backward');
        
        updateBookState();
        playPageTurnSoundEffect();
        
        const onAnimEnd = () => {
            leaf.classList.remove('flipping-backward');
            leaf.removeEventListener('animationend', onAnimEnd);
        };
        leaf.addEventListener('animationend', onAnimEnd);
    }
}

function playPageTurnSoundEffect() {
    try {
        const ctx = window.AudioContext ? new AudioContext() : (window.webkitAudioContext ? new webkitAudioContext() : null);
        if (ctx) {
            const bufferSize = ctx.sampleRate * 0.4;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noiseNode = ctx.createBufferSource();
            noiseNode.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1000;
            filter.Q.value = 1;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

            noiseNode.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            noiseNode.start();
        }
    } catch (e) {
        console.log("Audio context error", e);
    }

    createPageFlipParticles();
}

function createPageFlipParticles() {
    const book = document.getElementById('book-3d');
    if (!book) return;

    const particleCount = 15;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'page-flip-particle';
        particle.style.left = '50%';
        particle.style.top = `${rand(20, 80)}%`;

        const sx = rand(-150, 150);
        const sy = rand(-100, 100);
        particle.style.setProperty('--sx', `${sx}px`);
        particle.style.setProperty('--sy', `${sy}px`);

        book.appendChild(particle);
        setTimeout(() => particle.remove(), 600);
    }
}

function updateBookState() {
    const leaves = document.querySelectorAll('.book-leaf');
    const totalLeaves = leaves.length;

    leaves.forEach((leaf, idx) => {
        if (idx < currentLeafIndex) {
            leaf.classList.add('flipped');
        } else {
            leaf.classList.remove('flipped');
        }

        if (idx < currentLeafIndex) {
            leaf.style.zIndex = idx;
        } else {
            leaf.style.zIndex = totalLeaves - idx;
        }
    });

    const currentPageEl = document.getElementById('book-current-page');
    const totalPagesEl = document.getElementById('book-total-pages');
    if (currentPageEl) currentPageEl.textContent = currentLeafIndex + 1;
    if (totalPagesEl) totalPagesEl.textContent = totalLeaves + 1;

    const prevBtn = document.getElementById('book-prev');
    const nextBtn = document.getElementById('book-next');
    if (prevBtn) prevBtn.disabled = (currentLeafIndex === 0);
    if (nextBtn) nextBtn.disabled = (currentLeafIndex === totalLeaves);
}

// Global functions to handle page deletion and editing
window.deletePage = async function(index, e) {
    if (e) e.stopPropagation();
    if (confirm("Are you sure you want to delete this memory?")) {
        const page = ALBUM_DATA[index];
        try {
            await secureFetch(`/api/album/${page.id}`, { method: 'DELETE' });
            await initAlbumData();
            renderBook();
            
            // Adjust page index if necessary
            const leaves = document.querySelectorAll('.book-leaf');
            if (currentLeafIndex >= leaves.length) {
                currentLeafIndex = leaves.length - 1;
                if (currentLeafIndex < 0) currentLeafIndex = 0;
                updateBookState();
            }
        } catch(err) {
            alert('Failed to delete page: ' + err.message);
        }
    }
};

let editingPageId = null;
let removeImageFlag = false;

window.editPage = function(index, e) {
    if (e) e.stopPropagation();
    const page = ALBUM_DATA[index];
    editingPageId = page.id;
    removeImageFlag = false; // Reset image remove state on edit start

    const modal = document.getElementById('caption-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalPreviewFrame = document.getElementById('modal-preview-frame');
    const previewImg = document.getElementById('modal-preview-img');
    const senderInput = document.getElementById('modal-sender-input');
    const captionInput = document.getElementById('modal-caption-input');
    const messageInput = document.getElementById('modal-message-input');
    const dateInput = document.getElementById('modal-date-input');
    const saveBtn = document.getElementById('modal-save');
    
    const modalImageFile = document.getElementById('modal-image-file');
    const modalRemoveImageBtn = document.getElementById('modal-remove-image-btn');

    if (senderInput) senderInput.value = page.sender || '';
    if (captionInput) captionInput.value = page.caption || '';
    if (messageInput) messageInput.value = page.message || '';
    if (dateInput) dateInput.value = page.date || '';
    if (modalImageFile) modalImageFile.value = '';

    if (page.image) {
        if (previewImg) previewImg.src = page.image;
        if (modalPreviewFrame) modalPreviewFrame.style.display = 'block';
        if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'block';
    } else {
        if (previewImg) previewImg.src = '';
        if (modalPreviewFrame) modalPreviewFrame.style.display = 'none';
        if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'none';
    }

    if (modalTitle) modalTitle.textContent = "Edit This Memory";
    if (saveBtn) saveBtn.textContent = "Save Changes";

    if (modal) modal.classList.add('active');
    pendingImageSrc = null;
};


function renderBook() {
    const bookContainer = document.getElementById('book-3d');
    if (!bookContainer) return;

    const spine = bookContainer.querySelector('.book-spine');
    const ribbon = bookContainer.querySelector('.book-ribbon');
    bookContainer.innerHTML = '';
    if (spine) bookContainer.appendChild(spine);
    if (ribbon) bookContainer.appendChild(ribbon);

    const faces = [];

    // Face 0: Cover Front
    faces.push({
        type: 'cover-front',
        content: `
            <div class="page-content cover-content">
                <span class="cover-heart-icon">♥</span>
                <h3 class="cover-title">Our Album</h3>
                <p class="cover-subtitle">Memories of Us</p>
                <span class="cover-ornament">✦ ❦ ✦</span>
            </div>
        `
    });

    // Face 1: Inside Cover Welcome
    faces.push({
        type: 'welcome',
        content: `
            <div class="page-content">
                <h4 style="font-family: var(--font-display); font-size: 20px; color: #7a5c50; margin-bottom: 15px; text-align: center;">Where It Began</h4>
                <p style="font-family: var(--font-body); font-size: 13px; color: #8a6c60; text-align: center; line-height: 1.6; max-width: 85%;">
                    This book holds the chapters of our love—the laughter shared, the places visited, and the quiet moments in between.
                </p>
                <div style="font-family: var(--font-script); font-size: 18px; color: var(--accent-love); margin-top: 25px; text-align: center;">Open to write our story...</div>
                <span class="page-number page-number-left">i</span>
            </div>
        `
    });

    // Photo & Message Pages
    let pageNum = 1;
    ALBUM_DATA.forEach((photo, idx) => {
        const isLeft = (pageNum % 2 === 0);
        
        // Random slight tilt for photos
        const rot = (idx % 2 === 0) ? -1.5 : 1.5;
        
        // Render either Photo template or calligraphic Message template
        let pageContent = '';
        if (photo.image) {
            pageContent = `
                <div class="page-photo-frame" style="--photo-rot: ${rot}deg;">
                    <div class="page-photo-corner corner-tl"></div>
                    <div class="page-photo-corner corner-tr"></div>
                    <div class="page-photo-corner corner-bl"></div>
                    <div class="page-photo-corner corner-br"></div>
                    <img src="${photo.image}" alt="${photo.caption}">
                </div>
                <p class="page-caption">${photo.caption}</p>
                ${photo.message ? `<p class="page-message-body" style="font-size: 14px; max-height: 50px; overflow-y: auto; margin: 4px 0;">${photo.message}</p>` : ''}
                ${photo.sender ? `<span class="page-sender">${photo.sender}</span>` : ''}
            `;
        } else {
            pageContent = `
                <div style="font-family: var(--font-display); font-size: 16px; color: #b8903c; margin-bottom: 4px;">✦ ❦ ✦</div>
                <h4 style="font-family: var(--font-display); font-size: 16px; color: #7a5c50; text-align: center; margin-bottom: 5px;">${photo.caption}</h4>
                <p class="page-message-body" style="margin: 8px 0;">${photo.message || ''}</p>
                ${photo.sender ? `<span class="page-sender">${photo.sender}</span>` : ''}
            `;
        }

        // Edit and Delete buttons on all pages in ALBUM_DATA
        const deleteButton = `<button class="delete-page-btn" onclick="event.stopImmediatePropagation(); event.stopPropagation(); event.preventDefault(); deletePage(${idx}, event)" title="Delete page">&times;</button>`;
        const editButton = `<button class="edit-page-btn" onclick="event.stopImmediatePropagation(); event.stopPropagation(); event.preventDefault(); editPage(${idx}, event)" title="Edit page">✎</button>`;

        faces.push({
            type: photo.image ? 'photo' : 'message-only',
            content: `
                <div class="page-content">
                    ${pageContent}
                    <span class="page-date">${photo.date}</span>
                    ${editButton}
                    ${deleteButton}
                    <span class="page-number ${isLeft ? 'page-number-left' : 'page-number-right'}">${pageNum}</span>
                </div>
            `
        });
        pageNum++;
    });

    // Pad if odd
    if (ALBUM_DATA.length % 2 !== 0) {
        const isLeft = (pageNum % 2 === 0);
        faces.push({
            type: 'placeholder',
            content: `
                <div class="page-content">
                    <div class="page-empty">
                        <span class="page-empty-icon">♥</span>
                        <p class="page-empty-text">Add your next memory...</p>
                    </div>
                    <span class="page-number ${isLeft ? 'page-number-left' : 'page-number-right'}">${pageNum}</span>
                </div>
            `
        });
        pageNum++;
    }

    // Inside Back Cover
    faces.push({
        type: 'goodbye',
        content: `
            <div class="page-content">
                <h4 style="font-family: var(--font-display); font-size: 20px; color: #7a5c50; margin-bottom: 15px; text-align: center;">To Be Continued...</h4>
                <p style="font-family: var(--font-body); font-size: 13px; color: #8a6c60; text-align: center; line-height: 1.6; max-width: 85%;">
                    Every single day with you is another page in our eternal story. I cannot wait to write the rest of our lives together.
                </p>
                <div style="font-family: var(--font-script); font-size: 20px; color: var(--accent-love); margin-top: 25px; text-align: center;">Forever & Always</div>
                <span class="page-number page-number-left">ii</span>
            </div>
        `
    });

    // Cover Back
    faces.push({
        type: 'cover-back',
        content: `
            <div class="page-content cover-content">
                <span class="cover-heart-icon" style="animation-delay: 0.5s;">❦</span>
                <h3 class="cover-title" style="font-size: 28px;">The End</h3>
                <p class="cover-subtitle">Of Chapter One</p>
                <span class="cover-ornament">✦ ❦ ✦</span>
            </div>
        `
    });

    const totalLeaves = faces.length / 2;
    for (let i = 0; i < totalLeaves; i++) {
        const leafDiv = document.createElement('div');
        leafDiv.className = 'book-leaf';
        if (i === 0) leafDiv.classList.add('cover-front');
        if (i === totalLeaves - 1) leafDiv.classList.add('cover-back');

        const frontFace = document.createElement('div');
        frontFace.className = 'leaf-face leaf-front';
        frontFace.innerHTML = faces[i * 2].content + '<div class="page-shadow-overlay"></div>';
        frontFace.addEventListener('click', nextPage);

        const backFace = document.createElement('div');
        backFace.className = 'leaf-face leaf-back';
        backFace.innerHTML = faces[i * 2 + 1].content + '<div class="page-shadow-overlay"></div>';
        backFace.addEventListener('click', prevPage);

        leafDiv.appendChild(frontFace);
        leafDiv.appendChild(backFace);
        bookContainer.appendChild(leafDiv);
    }

    updateBookState();
}

function initAlbum() {
    // Already loaded ALBUM_DATA asynchronously, just render the book
    renderBook();

    // Initialize Cover Customizer Swatches
    initCoverCustomizer();
    
    // Initialize Backup & Restore controls
    initBackupRestore();

    // Controls
    const prevBtn = document.getElementById('book-prev');
    const nextBtn = document.getElementById('book-next');
    if (prevBtn) prevBtn.addEventListener('click', prevPage);
    if (nextBtn) nextBtn.addEventListener('click', nextPage);

    // Upload & Modal Elements
    const uploadInput = document.getElementById('album-upload');
    const uploadBtn = document.getElementById('upload-btn');
    const writeMsgBtn = document.getElementById('write-message-btn');
    
    const modal = document.getElementById('caption-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalPreviewFrame = document.getElementById('modal-preview-frame');
    
    const saveBtn = document.getElementById('modal-save');
    const cancelBtn = document.getElementById('modal-cancel');
    
    const previewImg = document.getElementById('modal-preview-img');
    const senderInput = document.getElementById('modal-sender-input');
    const captionInput = document.getElementById('modal-caption-input');
    const messageInput = document.getElementById('modal-message-input');
    const dateInput = document.getElementById('modal-date-input');

    const modalImageFile = document.getElementById('modal-image-file');
    const modalImageSelectBtn = document.getElementById('modal-image-select-btn');
    const modalRemoveImageBtn = document.getElementById('modal-remove-image-btn');

    let pendingImageSrc = null;

    // Modal Image Select Trigger
    if (modalImageSelectBtn && modalImageFile) {
        modalImageSelectBtn.addEventListener('click', () => {
            modalImageFile.value = '';
            modalImageFile.click();
        });
    }

    // Modal Image File Input Change Listener
    if (modalImageFile) {
        modalImageFile.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                const file = files[0];
                const reader = new FileReader();
                reader.onload = (event) => {
                    pendingImageSrc = event.target.result;
                    removeImageFlag = false;
                    if (previewImg) previewImg.src = pendingImageSrc;
                    if (modalPreviewFrame) modalPreviewFrame.style.display = 'block';
                    if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Modal Remove Image Button Listener
    if (modalRemoveImageBtn) {
        modalRemoveImageBtn.addEventListener('click', () => {
            pendingImageSrc = null;
            removeImageFlag = true;
            if (previewImg) previewImg.src = '';
            if (modalPreviewFrame) modalPreviewFrame.style.display = 'none';
            if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'none';
            if (modalImageFile) modalImageFile.value = '';
        });
    }

    // Pathway A: Add Photo & Words
    if (uploadBtn && uploadInput) {
        uploadBtn.addEventListener('click', () => {
            uploadInput.value = '';
            uploadInput.click();
        });

        uploadInput.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                const file = files[0];
                const reader = new FileReader();
                reader.onload = (event) => {
                    pendingImageSrc = event.target.result;
                    removeImageFlag = false;
                    if (previewImg) previewImg.src = pendingImageSrc;
                    if (modalPreviewFrame) modalPreviewFrame.style.display = 'block';
                    if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'block';
                    if (modalTitle) modalTitle.textContent = "Capture This Memory";
                    if (saveBtn) saveBtn.textContent = "Add to Album";
                    editingPageId = null;
                    if (modalImageFile) modalImageFile.value = '';
                    
                    // Clear inputs
                    if (senderInput) senderInput.value = '';
                    if (captionInput) captionInput.value = '';
                    if (messageInput) messageInput.value = '';
                    if (dateInput) {
                        const options = { year: 'numeric', month: 'long', day: 'numeric' };
                        dateInput.value = new Date().toLocaleDateString('en-US', options);
                    }
                    if (modal) modal.classList.add('active');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Pathway B: Write Message Only
    if (writeMsgBtn) {
        writeMsgBtn.addEventListener('click', () => {
            pendingImageSrc = null;
            removeImageFlag = false;
            if (previewImg) previewImg.src = '';
            if (modalPreviewFrame) modalPreviewFrame.style.display = 'none';
            if (modalRemoveImageBtn) modalRemoveImageBtn.style.display = 'none';
            if (modalTitle) modalTitle.textContent = "Write Your Wishes";
            if (saveBtn) saveBtn.textContent = "Add to Album";
            editingPageId = null;
            if (modalImageFile) modalImageFile.value = '';
            
            // Clear inputs
            if (senderInput) senderInput.value = '';
            if (captionInput) captionInput.value = '';
            if (messageInput) messageInput.value = '';
            if (dateInput) {
                const options = { year: 'numeric', month: 'long', day: 'numeric' };
                dateInput.value = new Date().toLocaleDateString('en-US', options);
            }
            if (modal) modal.classList.add('active');
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const sender = (senderInput ? senderInput.value.trim() : '') || 'Anon';
            const caption = (captionInput ? captionInput.value.trim() : '') || (pendingImageSrc ? "A beautiful memory" : "Words of Devotion");
            const message = messageInput ? messageInput.value.trim() : '';
            const date = (dateInput ? dateInput.value.trim() : '') || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

            // Send multipart form data to Express backend
            const formData = new FormData();
            formData.append('sender', sender);
            formData.append('caption', caption);
            formData.append('message', message);
            formData.append('date', date);

            const hasPhoto = pendingImageSrc || (editingPageId && ALBUM_DATA.find(p => p.id === editingPageId).image && !removeImageFlag);
            formData.append('type', hasPhoto ? 'photo' : 'message-only');

            if (pendingImageSrc) {
                const blob = dataURLtoBlob(pendingImageSrc);
                formData.append('imageFile', blob, 'upload.jpg');
            } else if (editingPageId) {
                if (removeImageFlag) {
                    formData.append('image', ''); // explicitly clear
                } else {
                    const existingPage = ALBUM_DATA.find(p => p.id === editingPageId);
                    if (existingPage && existingPage.image) {
                        formData.append('image', existingPage.image);
                    }
                }
            }

            try {
                const url = editingPageId ? `/api/album/${editingPageId}` : '/api/album';
                const method = editingPageId ? 'PUT' : 'POST';
                await secureFetch(url, {
                    method: method,
                    body: formData
                });

                await initAlbumData();
                renderBook();

                if (modal) modal.classList.remove('active');
                if (uploadInput) uploadInput.value = '';
                if (modalImageFile) modalImageFile.value = '';
                pendingImageSrc = null;
                editingPageId = null;
                removeImageFlag = false;
                saveBtn.textContent = "Add to Album";
                if (modalTitle) modalTitle.textContent = "Capture This Memory";

                // Re-bind hover targets for custom cursor
                if (typeof initCursor === 'function' && !isMobile()) {
                    const glow = document.getElementById('cursor-glow');
                    const trail = document.getElementById('cursor-trail');
                    const hoverTargets = document.querySelectorAll('a, button, .glass-card, .universe-card, .letter-card, .book-leaf, .book-btn, .upload-btn, .modal-btn, input, textarea');
                    hoverTargets.forEach(el => {
                        el.addEventListener('mouseenter', () => {
                            if (glow) glow.classList.add('hovering');
                            if (trail) trail.classList.add('hovering');
                        });
                        el.addEventListener('mouseleave', () => {
                            if (glow) glow.classList.remove('hovering');
                            if (trail) trail.classList.remove('hovering');
                        });
                    });
                }

                // Auto flip to the newly added page
                setTimeout(() => {
                    const leaves = document.querySelectorAll('.book-leaf');
                    currentLeafIndex = leaves.length - 2;
                    if (currentLeafIndex < 0) currentLeafIndex = 0;
                    updateBookState();
                    playPageTurnSoundEffect();
                }, 300);
            } catch (err) {
                alert("Error saving page: " + err.message);
            }
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (modal) modal.classList.remove('active');
            if (uploadInput) uploadInput.value = '';
            if (modalImageFile) modalImageFile.value = '';
            pendingImageSrc = null;
            editingPageId = null;
            removeImageFlag = false;
        });
    }

}

// ========================
// 3D Primitive Creators (Graduation Cap & Rose Bud)
// ========================
function createGraduationCap() {
    const capGroup = new THREE.Group();

    // Mortarboard (top flat square)
    const topGeo = new THREE.BoxGeometry(0.35, 0.02, 0.35);
    const blackMat = new THREE.MeshPhysicalMaterial({
        color: 0x111116,
        roughness: 0.8,
        metalness: 0.1,
        clearcoat: 0.1
    });
    const topMesh = new THREE.Mesh(topGeo, blackMat);
    topMesh.position.y = 0.08;
    capGroup.add(topMesh);

    // Skull cap (cylinder underneath)
    const skullGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.08, 16);
    const skullMesh = new THREE.Mesh(skullGeo, blackMat);
    skullMesh.position.y = 0.03;
    capGroup.add(skullMesh);

    // Gold Button on top
    const buttonGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.015, 8);
    const goldMat = new THREE.MeshPhysicalMaterial({
        color: 0xffd700,
        roughness: 0.2,
        metalness: 0.9,
    });
    const buttonMesh = new THREE.Mesh(buttonGeo, goldMat);
    buttonMesh.position.y = 0.095;
    capGroup.add(buttonMesh);

    // Tassel hanging thread
    const threadGeo = new THREE.BoxGeometry(0.006, 0.01, 0.14);
    const threadMesh = new THREE.Mesh(threadGeo, goldMat);
    threadMesh.position.set(0.07, 0.05, 0.07);
    threadMesh.rotation.x = 0.3;
    capGroup.add(threadMesh);

    return capGroup;
}

function createRoseBud() {
    const roseGroup = new THREE.Group();

    // Central bud sphere
    const budGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const redMat = new THREE.MeshPhysicalMaterial({
        color: 0xff0f3f,
        roughness: 0.6,
        metalness: 0.1,
        transmission: 0.2
    });
    const budMesh = new THREE.Mesh(budGeo, redMat);
    roseGroup.add(budMesh);

    // Outer petals (overlapping spheres)
    const petalCount = 5;
    for (let i = 0; i < petalCount; i++) {
        const petalGeo = new THREE.SphereGeometry(0.06, 6, 6);
        petalGeo.scale(1, 1.4, 0.4);
        const petalMesh = new THREE.Mesh(petalGeo, redMat);
        
        const angle = (i / petalCount) * Math.PI * 2;
        petalMesh.position.set(Math.cos(angle) * 0.04, 0.01, Math.sin(angle) * 0.04);
        petalMesh.rotation.set(0.2, -angle, 0.3);
        roseGroup.add(petalMesh);
    }

    // Little green stem base
    const stemGeo = new THREE.CylinderGeometry(0.015, 0.01, 0.06, 8);
    const greenMat = new THREE.MeshPhysicalMaterial({
        color: 0x2e7d32,
        roughness: 0.7,
    });
    const stemMesh = new THREE.Mesh(stemGeo, greenMat);
    stemMesh.position.y = -0.09;
    roseGroup.add(stemMesh);

    return roseGroup;
}

// ========================
// BOOK COVER CUSTOMIZATION
// ========================
function applyBookConfig() {
    const book = document.getElementById('book-3d');
    if (!book) return;

    let coverProps = {};
    if (BOOK_CONFIG.cover === 'maroon') {
        coverProps = {
            '--cover-color': '#3c0919',
            '--cover-color-light': '#4d0b1f',
            '--cover-color-dark': '#20020a',
            '--cover-color-border': '#5a0f26'
        };
    } else if (BOOK_CONFIG.cover === 'navy') {
        coverProps = {
            '--cover-color': '#0d1b2a',
            '--cover-color-light': '#1b263b',
            '--cover-color-dark': '#070c14',
            '--cover-color-border': '#1b4965'
        };
    } else if (BOOK_CONFIG.cover === 'green') {
        coverProps = {
            '--cover-color': '#132a13',
            '--cover-color-light': '#31572c',
            '--cover-color-dark': '#071007',
            '--cover-color-border': '#3f7d20'
        };
    } else if (BOOK_CONFIG.cover === 'black') {
        coverProps = {
            '--cover-color': '#111111',
            '--cover-color-light': '#222222',
            '--cover-color-dark': '#050505',
            '--cover-color-border': '#333333'
        };
    }

    let foilProps = {};
    if (BOOK_CONFIG.foil === 'gold') {
        foilProps = {
            '--foil-color': '#dfb76c',
            '--foil-color-dark': '#b8903c',
            '--foil-shadow': 'rgba(223, 183, 108, 0.3)'
        };
    } else if (BOOK_CONFIG.foil === 'silver') {
        foilProps = {
            '--foil-color': '#d3d3d3',
            '--foil-color-dark': '#9e9e9e',
            '--foil-shadow': 'rgba(211, 211, 211, 0.3)'
        };
    }

    Object.entries({...coverProps, ...foilProps}).forEach(([prop, val]) => {
        book.style.setProperty(prop, val);
    });

    document.querySelectorAll('.swatch').forEach(sw => {
        sw.classList.toggle('active', sw.dataset.color === BOOK_CONFIG.cover);
    });
    document.querySelectorAll('.foil-swatch').forEach(sw => {
        sw.classList.toggle('active', sw.dataset.foil === BOOK_CONFIG.foil);
    });
}

async function initBookConfig() {
    try {
        const res = await secureFetch('/api/config');
        const config = await res.json();
        if (config.cover) BOOK_CONFIG.cover = config.cover;
        if (config.foil) BOOK_CONFIG.foil = config.foil;
        applyBookConfig();
    } catch(e) {
        console.error('Failed to load book config', e);
    }
}

async function saveBookConfig() {
    try {
        await secureFetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(BOOK_CONFIG)
        });
    } catch(e) {
        console.error('Failed to save config', e);
    }
}

function initCoverCustomizer() {
    const swatches = document.querySelectorAll('.swatch');
    const foilSwatches = document.querySelectorAll('.foil-swatch');

    swatches.forEach(sw => {
        sw.addEventListener('click', async () => {
            BOOK_CONFIG.cover = sw.dataset.color;
            applyBookConfig();
            await saveBookConfig();
        });
    });

    foilSwatches.forEach(f => {
        f.addEventListener('click', async () => {
            BOOK_CONFIG.foil = f.dataset.foil;
            applyBookConfig();
            await saveBookConfig();
        });
    });
}

// ========================
// PERSISTENCE (BACKUP & RESTORE)
// ========================
function initBackupRestore() {
    const exportBtn = document.getElementById('export-book-btn');
    const importTrigger = document.getElementById('import-book-trigger');
    const importFile = document.getElementById('import-book-file');

    if (exportBtn) {
        exportBtn.addEventListener('click', async () => {
            try {
                const res = await secureFetch('/api/backup');
                const backupData = await res.json();
                const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `eternal_love_notebook_${new Date().toISOString().split('T')[0]}.lovebook`;
                a.click();
                URL.revokeObjectURL(url);
            } catch(e) {
                alert('Backup failed: ' + e.message);
            }
        });
    }

    if (importTrigger && importFile) {
        importTrigger.addEventListener('click', () => {
            importFile.click();
        });

        importFile.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                const file = files[0];
                const reader = new FileReader();
                reader.onload = async (event) => {
                    try {
                        const parsed = JSON.parse(event.target.result);
                        await secureFetch('/api/restore', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(parsed)
                        });
                        alert("Congratulations! Your eternal book has been restored successfully.");
                        window.location.reload();
                    } catch (err) {
                        alert("Failed to restore backup: " + err.message);
                    }
                };
                reader.readAsText(file);
            }
        });
    }
}

// ========================
// MUSIC PLAYER SYSTEM
// ========================
function getTracksForArtist(artistName) {
    return ALL_TRACKS.filter(t => t.artist.toLowerCase() === artistName.toLowerCase());
}

let editingSongId = null;
window.editTrack = function(track, e) {
    if (e) e.stopPropagation();
    editingSongId = track.id;
    const songModal = document.getElementById('song-modal');
    if (!songModal) return;

    document.getElementById('modal-song-artist').value = track.artist || '';
    document.getElementById('modal-song-name').value = track.name || '';
    document.getElementById('modal-song-duration').value = track.duration || '';
    document.getElementById('modal-song-cover').value = track.cover || '';
    document.getElementById('modal-song-link').value = 'https://www.youtube.com/watch?v=' + (track.youtube_id || track.id);

    const saveBtn = document.getElementById('song-modal-save');
    const title = songModal.querySelector('.modal-title');
    if (saveBtn) saveBtn.textContent = "Save Changes";
    if (title) title.textContent = "Edit Song (تعديل الأغنية)";

    songModal.classList.add('active');
};

window.deleteTrack = async function(trackId, e) {
    if (e) e.stopPropagation();
    if (confirm("Remove this song from the playlist?")) {
        try {
            await secureFetch(`/api/tracks/${trackId}`, { method: 'DELETE' });
            
            if (currentPlayingTrack && currentPlayingTrack.id === trackId) {
                isPlayingTrack = true;
                togglePlayPause();
                currentPlayingTrack = null;
                document.getElementById('player-track-name').textContent = 'Select a Melody';
                document.getElementById('player-artist-name').textContent = 'No track playing';
            }

            await initMusicPlayer();
        } catch(err) {
            alert('Failed to delete track: ' + err.message);
        }
    }
};

function getYoutubeId(url) {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
}

function playYoutubeTrack(videoId) {
    const container = document.getElementById('youtube-iframe-container');
    if (!container) return;
    // Use youtube-nocookie for privacy & better embed compatibility
    container.innerHTML = `<iframe
        src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1"
        allow="autoplay; encrypted-media"
        allowfullscreen
        style="width:100%;height:100%;border:none;border-radius:12px;"
    ></iframe>`;
}

function playTrack(track, artistName) {
    currentPlayingTrack = track;
    currentPlayingTrack.artist = artistName || currentArtist;
    isPlayingTrack = true;

    document.getElementById('player-track-name').textContent = track.name;
    document.getElementById('player-artist-name').textContent = currentPlayingTrack.artist;

    const vinyl = document.getElementById('vinyl-record');
    const needle = document.getElementById('vinyl-needle');
    const visualizer = document.getElementById('player-visualizer');
    const label = document.getElementById('vinyl-label');

    if (vinyl) vinyl.classList.add('spinning');
    if (needle) needle.classList.add('active');
    if (visualizer) visualizer.classList.add('playing');
    if (label) label.style.backgroundImage = `url('${track.cover}')`;

    document.querySelector('.play-svg').style.display = 'none';
    document.querySelector('.pause-svg').style.display = 'block';

    // Mute ambient audio when a track is playing
    if (STATE.ambientGain && STATE.ambientCtx) {
        STATE.ambientGain.gain.linearRampToValueAtTime(0, STATE.ambientCtx.currentTime + 0.5);
    }

    playYoutubeTrack(track.youtube_id || track.id);
    loadTracks(currentArtist);
}

function togglePlayPause() {
    if (!currentPlayingTrack) {
        const tracks = getTracksForArtist(currentArtist);
        if (tracks.length > 0) playTrack(tracks[0], currentArtist);
        return;
    }

    const playSvg = document.querySelector('.play-svg');
    const pauseSvg = document.querySelector('.pause-svg');

    if (isPlayingTrack) {
        isPlayingTrack = false;
        document.getElementById('vinyl-record').classList.remove('spinning');
        document.getElementById('vinyl-needle').classList.remove('active');
        document.getElementById('player-visualizer').classList.remove('playing');
        if (playSvg) playSvg.style.display = 'block';
        if (pauseSvg) pauseSvg.style.display = 'none';
        
        const container = document.getElementById('youtube-iframe-container');
        if (container) container.innerHTML = '';

        // Resume ambient audio when track stops
        if (STATE.ambientGain && STATE.ambientCtx) {
            if (STATE.ambientCtx.state === 'suspended') STATE.ambientCtx.resume();
            STATE.ambientGain.gain.linearRampToValueAtTime(0.03, STATE.ambientCtx.currentTime + 0.6);
        }
    } else {
        playTrack(currentPlayingTrack, currentPlayingTrack.artist);
    }
}

function prevTrack() {
    const tracks = getTracksForArtist(currentArtist);
    if (tracks.length === 0) return;
    
    let nextIdx = 0;
    if (currentPlayingTrack) {
        const currentIdx = tracks.findIndex(t => t.id === currentPlayingTrack.id);
        if (currentIdx !== -1) {
            nextIdx = (currentIdx - 1 + tracks.length) % tracks.length;
        }
    }
    playTrack(tracks[nextIdx], currentArtist);
}

function nextTrack() {
    const tracks = getTracksForArtist(currentArtist);
    if (tracks.length === 0) return;
    
    let nextIdx = 0;
    if (currentPlayingTrack) {
        const currentIdx = tracks.findIndex(t => t.id === currentPlayingTrack.id);
        if (currentIdx !== -1) {
            nextIdx = (currentIdx + 1) % tracks.length;
        }
    }
    playTrack(tracks[nextIdx], currentArtist);
}

function loadTracks(artistName) {
    const listContainer = document.getElementById('tracks-table-body');
    const headerTitle = document.getElementById('tracklist-title');
    if (!listContainer) return;

    if (headerTitle) headerTitle.textContent = `${artistName}'s Melodies`;

    listContainer.innerHTML = '';
    const tracks = getTracksForArtist(artistName);

    if (tracks.length === 0) {
        listContainer.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px;">No melodies found. Add your own!</td></tr>`;
        return;
    }

    tracks.forEach((track, idx) => {
        const row = document.createElement('tr');
        if (currentPlayingTrack && currentPlayingTrack.id === track.id && currentPlayingTrack.artist === artistName) {
            row.classList.add('active-track');
        }

        row.innerHTML = `
            <td>${idx + 1}</td>
            <td>${track.name}</td>
            <td>${track.duration}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button class="track-play-icon" aria-label="Play Track">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </button>
                    <button class="track-edit-btn" title="Edit song">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/>
                        </svg>
                    </button>
                    <button class="track-delete-btn" title="Delete song">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </td>
        `;

        row.querySelector('.track-play-icon').addEventListener('click', (e) => {
            e.stopImmediatePropagation();
            e.stopPropagation();
            e.preventDefault();
            playTrack(track, artistName);
        });
        row.querySelector('.track-edit-btn').addEventListener('click', (e) => {
            e.stopImmediatePropagation();
            e.stopPropagation();
            e.preventDefault();
            editTrack(track, e);
        });
        row.querySelector('.track-delete-btn').addEventListener('click', (e) => {
            e.stopImmediatePropagation();
            e.stopPropagation();
            e.preventDefault();
            deleteTrack(track.id, e);
        });
        row.addEventListener('click', () => {
            playTrack(track, artistName);
        });

        listContainer.appendChild(row);
    });

    if (typeof initCursor === 'function' && !isMobile()) {
        const glow = document.getElementById('cursor-glow');
        const trail = document.getElementById('cursor-trail');
        listContainer.querySelectorAll('.track-play-icon, .track-edit-btn, .track-delete-btn, tr').forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (glow) glow.classList.add('hovering');
                if (trail) trail.classList.add('hovering');
            });
            el.addEventListener('mouseleave', () => {
                if (glow) glow.classList.remove('hovering');
                if (trail) trail.classList.remove('hovering');
            });
        });
    }
}

async function initMusicPlayer() {
    try {
        const res = await secureFetch('/api/tracks');
        ALL_TRACKS = await res.json();
    } catch(e) {
        console.error('Failed to load playlist', e);
        ALL_TRACKS = [];
    }

    loadTracks(currentArtist);

    // Render dynamic artist cards deck
    const deck = document.querySelector('.artists-deck');
    if (deck) {
        deck.innerHTML = '';
        const uniqueArtists = [];
        const seen = new Set();
        ALL_TRACKS.forEach(t => {
            const norm = t.artist.trim();
            if (norm && !seen.has(norm.toLowerCase())) {
                seen.add(norm.toLowerCase());
                uniqueArtists.push(norm);
            }
        });

        if (uniqueArtists.length > 0) {
            // Ensure currentArtist is in the list
            if (!uniqueArtists.map(a => a.toLowerCase()).includes(currentArtist.toLowerCase())) {
                currentArtist = uniqueArtists[0];
            }

            uniqueArtists.forEach(artist => {
                const normLower = artist.toLowerCase();
                const meta = artistMetadata[normLower] || {
                    genre: "My Melody",
                    photo: ALL_TRACKS.find(t => t.artist.toLowerCase() === normLower)?.cover || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=80'
                };

                const card = document.createElement('div');
                card.className = `artist-card${artist.toLowerCase() === currentArtist.toLowerCase() ? ' active' : ''}`;
                card.dataset.artist = artist;
                card.innerHTML = `
                    <div class="artist-photo" style="background-image: url('${meta.photo}');"></div>
                    <div class="artist-info">
                        <h5>${artist}</h5>
                        <span>${meta.genre}</span>
                    </div>
                `;

                card.addEventListener('click', () => {
                    document.querySelectorAll('.artist-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    currentArtist = artist;
                    loadTracks(currentArtist);
                });

                deck.appendChild(card);
            });
        } else {
            deck.innerHTML = `<div style="padding: 10px; color: var(--text-muted); font-size: 13px;">No artists found. Add a song to begin!</div>`;
        }
    }

    loadTracks(currentArtist);


    // Controls
    const prevBtn = document.getElementById('player-prev');
    const nextBtn = document.getElementById('player-next-track');
    if (prevBtn && !prevBtn.dataset.bound) {
        prevBtn.addEventListener('click', prevTrack);
        prevBtn.dataset.bound = 'true';
    }
    if (nextBtn && !nextBtn.dataset.bound) {
        nextBtn.addEventListener('click', nextTrack);
        nextBtn.dataset.bound = 'true';
    }
    const playPauseBtn = document.getElementById('player-play-btn');
    if (playPauseBtn && !playPauseBtn.dataset.bound) {
        playPauseBtn.addEventListener('click', togglePlayPause);
        playPauseBtn.dataset.bound = 'true';
    }

    const addTrigger = document.getElementById('add-song-trigger');
    const songModal = document.getElementById('song-modal');
    const songCancel = document.getElementById('song-modal-cancel');
    const songSave = document.getElementById('song-modal-save');

    if (addTrigger && songModal && !addTrigger.dataset.bound) {
        addTrigger.addEventListener('click', () => {
            const artInput = document.getElementById('modal-song-artist');
            if (artInput) artInput.value = currentArtist;
            
            const nameInput = document.getElementById('modal-song-name');
            if (nameInput) nameInput.value = '';

            const durInput = document.getElementById('modal-song-duration');
            if (durInput) durInput.value = '';

            const covInput = document.getElementById('modal-song-cover');
            if (covInput) covInput.value = '';

            const linkInput = document.getElementById('modal-song-link');
            if (linkInput) linkInput.value = '';

            const title = songModal.querySelector('.modal-title');
            if (songSave) songSave.textContent = "Add Song";
            if (title) title.textContent = "Add Your Favorite Song (إضافة أغنيتك المفضلة)";
            
            editingSongId = null;
            songModal.classList.add('active');
        });
        addTrigger.dataset.bound = 'true';
    }

    if (songCancel && songModal && !songCancel.dataset.bound) {
        songCancel.addEventListener('click', () => {
            songModal.classList.remove('active');
        });
        songCancel.dataset.bound = 'true';
    }

    if (songSave && songModal && !songSave.dataset.bound) {
        songSave.addEventListener('click', async () => {
            const artist = document.getElementById('modal-song-artist').value.trim();
            const name = document.getElementById('modal-song-name').value.trim();
            const duration = document.getElementById('modal-song-duration').value.trim();
            const cover = document.getElementById('modal-song-cover').value.trim() || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80';
            const linkUrl = document.getElementById('modal-song-link').value.trim();

            if (!artist || !name || !duration || !linkUrl) {
                alert("Please fill in all fields!");
                return;
            }

            const videoId = getYoutubeId(linkUrl) || linkUrl;
            if (videoId.length !== 11) {
                alert("Please enter a valid YouTube Video Link!");
                return;
            }

            const payload = {
                artist,
                name,
                duration,
                cover,
                youtube_id: videoId
            };

            try {
                const url = editingSongId ? `/api/tracks/${editingSongId}` : '/api/tracks';
                const method = editingSongId ? 'PUT' : 'POST';
                
                await secureFetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                songModal.classList.remove('active');
                await initMusicPlayer();
                
                // Click the corresponding artist card to load updated tracks
                let found = false;
                document.querySelectorAll('.artist-card').forEach(card => {
                    if (card.dataset.artist.toLowerCase() === artist.toLowerCase()) {
                        card.click();
                        found = true;
                    }
                });
                if (!found) {
                    currentArtist = artist;
                    loadTracks(currentArtist);
                }
            } catch (err) {
                alert("Error saving song: " + err.message);
            }

            if (typeof initCursor === 'function' && !isMobile()) {
                const glow = document.getElementById('cursor-glow');
                const trail = document.getElementById('cursor-trail');
                const hoverTargets = document.querySelectorAll('a, button, .glass-card, .universe-card, .letter-card, .book-leaf, .book-btn, .upload-btn, .modal-btn, input, textarea');
                hoverTargets.forEach(el => {
                    el.addEventListener('mouseenter', () => {
                        if (glow) glow.classList.add('hovering');
                        if (trail) trail.classList.add('hovering');
                    });
                    el.addEventListener('mouseleave', () => {
                        if (glow) glow.classList.remove('hovering');
                        if (trail) trail.classList.remove('hovering');
                    });
                });
            }
        });
    }


    const label = document.getElementById('vinyl-label');
    if (label) {
        label.style.backgroundImage = `url('https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80')`;
    }
}

// ========================
// THREE.JS — Melodies Scene (Floating musical notes)
// ========================
function initMelodiesScene() {
    const canvas = document.getElementById('melodies-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(2, 4, 3);
    scene.add(dirLight);

    const notes = [];
    const noteCount = isMobile() ? 10 : 25;
    const colorPalette = [0xff2d55, 0xbf5af2, 0xff9f0a, 0x5e5ce6];

    for (let i = 0; i < noteCount; i++) {
        const noteGroup = new THREE.Group();

        // Notehead 1
        const headGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16);
        headGeo.rotateX(Math.PI * 0.4);
        headGeo.scale(1.2, 1, 0.8);
        const mat = new THREE.MeshPhysicalMaterial({
            color: colorPalette[i % colorPalette.length],
            transparent: true,
            opacity: rand(0.4, 0.75),
            roughness: 0.2,
            metalness: 0.2,
            transmission: 0.5,
            side: THREE.DoubleSide
        });
        const head1 = new THREE.Mesh(headGeo, mat);
        noteGroup.add(head1);

        const isDouble = (i % 2 === 0);
        let stem2, head2;
        if (isDouble) {
            head2 = new THREE.Mesh(headGeo, mat);
            head2.position.set(0.3, 0.05, 0);
            noteGroup.add(head2);
        }

        // Stem 1
        const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8);
        const stem1 = new THREE.Mesh(stemGeo, mat);
        stem1.position.set(0.08, 0.2, 0);
        noteGroup.add(stem1);

        if (isDouble) {
            // Stem 2
            stem2 = new THREE.Mesh(stemGeo, mat);
            stem2.position.set(0.38, 0.25, 0);
            noteGroup.add(stem2);

            // Beam
            const beamGeo = new THREE.BoxGeometry(0.32, 0.04, 0.04);
            const beam = new THREE.Mesh(beamGeo, mat);
            beam.position.set(0.23, 0.4, 0);
            beam.rotation.z = 0.15;
            noteGroup.add(beam);
        } else {
            // Flag
            const flagGeo = new THREE.BoxGeometry(0.12, 0.04, 0.04);
            const flag = new THREE.Mesh(flagGeo, mat);
            flag.position.set(0.14, 0.36, 0);
            flag.rotation.z = -0.4;
            noteGroup.add(flag);
        }

        noteGroup.position.set(rand(-8, 8), rand(-6, 6), rand(-5, -1));
        noteGroup.rotation.set(rand(-0.4, 0.4), rand(-0.4, 0.4), rand(-Math.PI, Math.PI));
        
        const scale = rand(0.6, 1.6);
        noteGroup.scale.set(scale, scale, scale);
        scene.add(noteGroup);

        notes.push({
            mesh: noteGroup,
            speed: rand(0.1, 0.4),
            rotSpeedX: rand(0.005, 0.012),
            rotSpeedY: rand(0.005, 0.012),
            rotSpeedZ: rand(0.005, 0.012),
            offset: rand(0, Math.PI * 2)
        });
    }

    const sparkleCount = isMobile() ? 50 : 150;
    const sparkleGeo = new THREE.BufferGeometry();
    const sparklePos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
        sparklePos[i * 3] = (Math.random() - 0.5) * 16;
        sparklePos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    sparkleGeo.setAttribute('position', new THREE.Float32BufferAttribute(sparklePos, 3));
    const sparkleMat = new THREE.PointsMaterial({
        color: 0xbf5af2,
        size: 0.02,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
    });
    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    scene.add(sparkles);

    STATE.scenes.melodies = { scene, camera, renderer, notes, sparkles };
}

// ========================
// Main Animation Loop
// ========================
function animate() {
    STATE.animationFrameId = requestAnimationFrame(animate);
    const time = performance.now() * 0.001;

    // Hero Scene
    const hero = STATE.scenes.hero;
    if (hero && hero.isInViewport) {
        const { heartWire, heartSolid, heartPoints, particles, velocities, ringParticles, glowSpheres, scene, camera, renderer } = hero;

        // Heart beat
        const beatScale = 0.5 + Math.sin(time * 3) * 0.02;
        heartWire.scale.set(beatScale, beatScale, beatScale);
        heartSolid.scale.set(beatScale, beatScale, beatScale);
        heartPoints.scale.set(beatScale, beatScale, beatScale);

        // Heart rotation (follow mouse slightly)
        heartWire.rotation.y = lerp(heartWire.rotation.y, STATE.mouse.nx * 0.3, 0.02);
        heartWire.rotation.x = lerp(heartWire.rotation.x, -STATE.mouse.ny * 0.2, 0.02);
        heartSolid.rotation.copy(heartWire.rotation);
        heartPoints.rotation.copy(heartWire.rotation);

        // Heart points shimmer
        heartPoints.material.opacity = 0.4 + Math.sin(time * 5) * 0.2;

        // Particles float
        const pPos = particles.geometry.attributes.position.array;
        for (let i = 0; i < pPos.length / 3; i++) {
            pPos[i * 3] += velocities[i].x;
            pPos[i * 3 + 1] += velocities[i].y;
            pPos[i * 3 + 2] += velocities[i].z;

            // Reset if out of bounds
            if (pPos[i * 3 + 1] > 10) {
                pPos[i * 3] = (Math.random() - 0.5) * 20;
                pPos[i * 3 + 1] = -10;
                pPos[i * 3 + 2] = (Math.random() - 0.5) * 15;
            }
        }
        particles.geometry.attributes.position.needsUpdate = true;

        // Ring rotation
        ringParticles.rotation.y += 0.003;
        ringParticles.rotation.x = Math.sin(time * 0.5) * 0.1;

        // Glow spheres breathing
        glowSpheres.forEach(s => {
            const scale = 1 + Math.sin(time * s.speed + s.offset) * 0.3;
            s.mesh.scale.set(scale, scale, scale);
            s.mesh.material.opacity = 0.02 + Math.sin(time * s.speed + s.offset) * 0.01;
        });

        // Camera parallax
        camera.position.x = lerp(camera.position.x, STATE.mouse.nx * 0.5, 0.02);
        camera.position.y = lerp(camera.position.y, STATE.mouse.ny * 0.3, 0.02);
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    // Story Scene
    const story = STATE.scenes.story;
    if (story && story.isInViewport) {
        story.points.rotation.y += 0.0005;
        story.points.rotation.x = Math.sin(time * 0.3) * 0.05;

        story.camera.position.x = lerp(story.camera.position.x, STATE.mouse.nx * 0.3, 0.01);
        story.camera.position.y = lerp(story.camera.position.y, STATE.mouse.ny * 0.2, 0.01);
        story.camera.lookAt(0, 0, 0);

        story.renderer.render(story.scene, story.camera);
    }

    // Universe Scene
    const universe = STATE.scenes.universe;
    if (universe && universe.isInViewport) {
        universe.galaxy.rotation.y += 0.001;

        universe.camera.position.x = lerp(universe.camera.position.x, STATE.mouse.nx * 0.5, 0.01);
        universe.camera.position.y = lerp(universe.camera.position.y, STATE.mouse.ny * 0.3 + 2, 0.01);
        universe.camera.lookAt(0, 0, 0);

        universe.renderer.render(universe.scene, universe.camera);
    }

    // Letters Scene
    const letters = STATE.scenes.letters;
    if (letters && letters.isInViewport) {
        letters.hearts.forEach(h => {
            h.mesh.position.y += Math.sin(time * h.speed + h.offset) * 0.003;
            h.mesh.position.x += Math.cos(time * h.speed * 0.5 + h.offset) * 0.002;
            h.mesh.rotation.x += h.rotSpeedX;
            h.mesh.rotation.y += h.rotSpeedY;
            h.mesh.rotation.z += h.rotSpeedZ;
        });

        letters.sparkles.rotation.y += 0.0003;

        letters.camera.position.x = lerp(letters.camera.position.x, STATE.mouse.nx * 0.2, 0.01);
        letters.camera.lookAt(0, 0, 0);

        letters.renderer.render(letters.scene, letters.camera);
    }

    // Melodies Scene
    const melodies = STATE.scenes.melodies;
    if (melodies && melodies.isInViewport) {
        melodies.notes.forEach(n => {
            n.mesh.position.y += Math.sin(time * n.speed + n.offset) * 0.003;
            n.mesh.position.x += Math.cos(time * n.speed * 0.5 + n.offset) * 0.002;
            n.mesh.rotation.x += n.rotSpeedX;
            n.mesh.rotation.y += n.rotSpeedY;
            n.mesh.rotation.z += n.rotSpeedZ;
        });

        melodies.sparkles.rotation.y += 0.0003;

        melodies.camera.position.x = lerp(melodies.camera.position.x, STATE.mouse.nx * 0.2, 0.01);
        melodies.camera.lookAt(0, 0, 0);

        melodies.renderer.render(melodies.scene, melodies.camera);
    }

    // Album Scene
    const album = STATE.scenes.album;
    if (album && album.isInViewport) {
        const { particles, velocities, scene, camera, renderer } = album;
        const pPos = particles.geometry.attributes.position.array;
        for (let i = 0; i < pPos.length / 3; i++) {
            pPos[i * 3] += velocities[i].x;
            pPos[i * 3 + 1] += velocities[i].y;
            pPos[i * 3 + 2] += velocities[i].z;

            if (pPos[i * 3 + 1] > 8) {
                pPos[i * 3] = (Math.random() - 0.5) * 15;
                pPos[i * 3 + 1] = -8;
                pPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
            }
        }
        particles.geometry.attributes.position.needsUpdate = true;

        camera.position.x = lerp(camera.position.x, STATE.mouse.nx * 0.4, 0.02);
        camera.position.y = lerp(camera.position.y, STATE.mouse.ny * 0.3, 0.02);
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    // Eternal Scene (single renderer: dust + 3D models)
    const eternal = STATE.scenes.eternal;
    if (eternal && eternal.isInViewport) {
        const { coupleGroup, livingWrapper, deadWrapper, dust,
                modelScene, modelCamera, modelRenderer } = eternal;

        // --- Dust particles ---
        if (dust) {
            dust.rotation.y -= 0.0003;
            dust.rotation.x = Math.sin(time * 0.2) * 0.05;
        }

        // --- Procedural heart pulse (while GLB loads) ---
        if (livingWrapper && livingWrapper._proceduralHeart) {
            const ph = livingWrapper._proceduralHeart;
            const pulse = 1 + Math.sin(time * 3) * 0.08;
            ph.scale.set(pulse, pulse, pulse);
            ph.rotation.y += 0.015;
        }
        if (deadWrapper && deadWrapper._proceduralHeart) {
            const ph = deadWrapper._proceduralHeart;
            const pulse = 1 + Math.sin(time * 2.5 + 1) * 0.07;
            ph.scale.set(pulse, pulse, pulse);
            ph.rotation.y -= 0.012;
        }

        // --- Foreground 3D models ---
        if (coupleGroup && modelRenderer) {
            coupleGroup.rotation.y += 0.008;

            let angle = coupleGroup.rotation.y % (Math.PI * 2);
            if (angle < 0) angle += Math.PI * 2;

            const cosAngle = Math.cos(angle);
            // Sideways smoothstep morph transition to prevent transparent sorting glitches
            const transitionWidth = 0.25;
            let livingOpacity = 0;
            let deadOpacity = 0;

            if (cosAngle > transitionWidth) {
                livingOpacity = 1;
                deadOpacity = 0;
            } else if (cosAngle < -transitionWidth) {
                livingOpacity = 0;
                deadOpacity = 1;
            } else {
                const t = (cosAngle + transitionWidth) / (2 * transitionWidth);
                const smoothT = t * t * (3 - 2 * t); // smoothstep
                livingOpacity = smoothT;
                deadOpacity = 1 - smoothT;
            }

            setModelOpacity(livingWrapper, livingOpacity);
            setModelOpacity(deadWrapper, deadOpacity);

            const bubble = document.getElementById('eternal-bubble');
            const isFront = (cosAngle > 0);
            if (isFront) {
                if (bubble && bubble.textContent !== 'Forever \u2665') {
                    bubble.textContent = 'Forever \u2665';
                    bubble.className = 'eternal-bubble forever-theme';
                }
            } else {
                if (bubble && bubble.textContent !== 'Till Death \u2620') {
                    bubble.textContent = 'Till Death \u2620';
                    bubble.className = 'eternal-bubble death-theme';
                }
            }

            modelCamera.position.x = lerp(modelCamera.position.x, STATE.mouse.nx * 0.4, 0.02);
            modelCamera.lookAt(0, 0, 0);

            modelRenderer.render(modelScene, modelCamera);
        }
    }
}

// ========================
// Promise Button — Heart Explosion
// ========================
function initPromiseButton() {
    const btn = document.getElementById('promise-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        createHeartExplosion();

        // Flash effect
        gsap.to(btn, {
            scale: 1.2,
            duration: 0.15,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut',
        });
    });
}

function createHeartExplosion() {
    const container = document.createElement('div');
    container.className = 'heart-explosion';
    document.body.appendChild(container);

    const hearts = ['❤️', '💖', '💕', '💗', '💓', '✨', '🌟', '💜', '🧡', '💛'];
    const count = 50;

    for (let i = 0; i < count; i++) {
        const heart = document.createElement('div');
        heart.className = 'explosion-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];

        const angle = (i / count) * Math.PI * 2;
        const distance = rand(100, 500);
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance - rand(50, 200);
        const rot = rand(-360, 360);

        heart.style.cssText = `
            left: 50%;
            top: 50%;
            --tx: ${tx}px;
            --ty: ${ty}px;
            --rot: ${rot}deg;
            animation-delay: ${rand(0, 0.3)}s;
            font-size: ${rand(16, 36)}px;
        `;

        container.appendChild(heart);
    }

    setTimeout(() => container.remove(), 2500);
}

// ========================
// Enter Button Scroll
// ========================
function initEnterButton() {
    const btn = document.getElementById('enter-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        document.getElementById('story').scrollIntoView({ behavior: 'smooth' });
    });
}

// ========================
// Nav smooth scroll
// ========================
function initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.getElementById(link.dataset.section);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// ========================
// Window Resize
// ========================
function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    Object.entries(STATE.scenes).forEach(([key, s]) => {
        if (key === 'eternal') {
            const stage = document.getElementById('couple-3d-stage');
            if (stage && s.modelCamera && s.modelRenderer) {
                const sw = stage.clientWidth || 500;
                const sh = stage.clientHeight || 400;
                s.modelCamera.aspect = sw / sh;
                s.modelCamera.updateProjectionMatrix();
                s.modelRenderer.setSize(sw, sh);
            }
        } else {
            if (s.camera) {
                s.camera.aspect = w / h;
                s.camera.updateProjectionMatrix();
            }
            if (s.renderer) {
                s.renderer.setSize(w, h);
            }
        }
    });
}

// ========================
// Audio (Ambient hum — Web Audio API)
// ========================
function initAudio() {
    const toggle = document.getElementById('audio-toggle');
    let audioCtx = null;
    let isPlaying = false;
    let gainNode = null;
    let oscillators = [];

    toggle.addEventListener('click', () => {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            gainNode = audioCtx.createGain();
            gainNode.gain.value = 0.03;
            gainNode.connect(audioCtx.destination);
            STATE.ambientGain = gainNode;
            STATE.ambientCtx = audioCtx;

            // Create a soft ambient chord
            const frequencies = [220, 277.18, 329.63, 440]; // Am chord
            frequencies.forEach(freq => {
                const osc = audioCtx.createOscillator();
                osc.type = 'sine';
                osc.frequency.value = freq;

                const oscGain = audioCtx.createGain();
                oscGain.gain.value = 0.015;
                osc.connect(oscGain);
                oscGain.connect(gainNode);
                osc.start();
                oscillators.push({ osc, gain: oscGain });
            });
        }

        if (isPlaying) {
            gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
            toggle.classList.add('muted');
        } else {
            if (audioCtx.state === 'suspended') audioCtx.resume();
            gainNode.gain.linearRampToValueAtTime(0.03, audioCtx.currentTime + 0.5);
            toggle.classList.remove('muted');
        }
        isPlaying = !isPlaying;
    });

    toggle.classList.add('muted');
}

// ========================
// 3D Tilt Effect on Cards
// ========================
function initCardTilt() {
    if (isMobile()) return;

    const cards = document.querySelectorAll('.universe-card, .letter-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
    });
}

function setModelOpacity(group, opacity) {
    if (!group) return;
    group.traverse(child => {
        if (child.isMesh) {
            child.material.transparent = (opacity < 1.0);
            child.material.opacity = opacity;
            child.material.depthWrite = (opacity >= 0.95);
        }
    });
    group.visible = (opacity > 0.01);
}

function initViewportObserver() {
    const sectionIds = ['hero', 'story', 'universe', 'letters', 'album', 'melodies', 'eternal'];
    
    // Set default value
    sectionIds.forEach(id => {
        if (STATE.scenes[id]) {
            STATE.scenes[id].isInViewport = true;
        }
    });

    const observerOptions = {
        root: null,
        rootMargin: '150px',
        threshold: 0.01
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const id = entry.target.id;
            if (STATE.scenes[id]) {
                STATE.scenes[id].isInViewport = entry.isIntersecting;
            }
        });
    }, observerOptions);

    sectionIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });
}

// ========================
// Passcode Lock Gate
// ========================
function initSecurityGate() {
    const passwordInput = document.getElementById('lock-password-input');
    const submitBtn = document.getElementById('lock-submit-btn');
    const errorMsg = document.getElementById('lock-error-msg');
    const lockCard = document.querySelector('.lock-card');

    if (AUTH_TOKEN) {
        hideLockScreen();
        startExperience();
        return;
    }

    showLockScreen();

    const triggerSubmit = async () => {
        const password = passwordInput.value.trim();
        if (!password) return;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            const data = await res.json();
            if (data.success) {
                AUTH_TOKEN = data.token;
                sessionStorage.setItem('ETERNAL_LOVE_AUTH_TOKEN', AUTH_TOKEN);
                if (errorMsg) errorMsg.style.display = 'none';
                hideLockScreen();
                startExperience();
            } else {
                throw new Error(data.error);
            }
        } catch(err) {
            if (errorMsg) {
                errorMsg.textContent = err.message || 'Incorrect passcode. Try again.';
                errorMsg.style.display = 'block';
            }
            if (lockCard) {
                lockCard.classList.add('shake');
                setTimeout(() => lockCard.classList.remove('shake'), 400);
            }
        }
    };

    if (submitBtn) {
        submitBtn.addEventListener('click', triggerSubmit);
    }
    if (passwordInput) {
        passwordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') triggerSubmit();
        });
    }
}

// ========================
// Initialize Experience
// ========================
async function startExperience() {
    initLoader();
    initNavigation();
    initEnterButton();
    initPromiseButton();
    initAudio();
    initCardTilt();

    // Load dynamic configurations and database entries first
    try {
        await initBookConfig();
        await initAlbumData();
        await initMusicPlayer();
    } catch (e) {
        console.error("Failed to load initial DB state:", e);
    }

    // Initialize Three.js scenes
    initHeroScene();
    initStoryScene();
    initUniverseScene();
    initLettersScene();
    initAlbumScene();
    initEternalScene();
    initMelodiesScene();

    // Initialize Viewport Observer for scroll optimization
    initViewportObserver();

    // Initialize 3D Album Book
    initAlbum();

    // Start animation loop
    animate();

    // Resize handler
    window.addEventListener('resize', onResize);
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initSecurityGate();
});
