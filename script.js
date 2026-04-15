// ════════════════════════════════════════
//   AURORA ANIMATED BACKGROUND
// ════════════════════════════════════════
(function initAurora() {
    const canvas = document.getElementById('auroraCanvas');
    const ctx = canvas.getContext('2d');
    let W, H;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const blobs = [
        { x: 0.2, y: 0.3, r: 0.55, hue: 320, speed: 0.00018 },
        { x: 0.7, y: 0.2, r: 0.48, hue: 280, speed: 0.00022 },
        { x: 0.5, y: 0.7, r: 0.52, hue: 340, speed: 0.00015 },
        { x: 0.1, y: 0.8, r: 0.4, hue: 260, speed: 0.0002 },
        { x: 0.85, y: 0.6, r: 0.45, hue: 300, speed: 0.00017 },
    ];

    let t = 0;
    window.pauseAurora = false;

    function draw() {
        if (window.pauseAurora) {
            requestAnimationFrame(draw);
            return;
        }
        t++;
        ctx.clearRect(0, 0, W, H);
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#ff6eb4');
        bg.addColorStop(0.5, '#cc5fa0');
        bg.addColorStop(1, '#9b3fa8');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        blobs.forEach((b, i) => {
            const bx = (b.x + Math.sin(t * b.speed * 2 + i) * 0.22) * W;
            const by = (b.y + Math.cos(t * b.speed * 1.7 + i * 1.3) * 0.18) * H;
            const br = b.r * Math.min(W, H);
            const grad = ctx.createRadialGradient(bx, by, 0, bx, by, br);
            const alpha = 0.30 + Math.sin(t * b.speed * 3 + i) * 0.10;
            grad.addColorStop(0, `hsla(${b.hue + Math.sin(t * b.speed) * 25}, 100%, 75%, ${alpha})`);
            grad.addColorStop(1, 'hsla(0,0%,0%,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
        });

        if (t % 5 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            for (let s = 0; s < 2; s++) {
                const sx = Math.random() * W;
                const sy = Math.random() * H;
                ctx.beginPath();
                ctx.arc(sx, sy, Math.random() * 1.2 + 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        requestAnimationFrame(draw);
    }
    draw();
})();

// ════════════════════════════════════════
//   SPARKLE CURSOR TRAIL
// ════════════════════════════════════════
(function initCursorTrail() {
    const sparkles = ['✨', '💖', '🌸', '⭐', '💫', '🎀', '🦋'];
    let lastSparkle = 0;
    document.addEventListener('mousemove', function (e) {
        const now = Date.now();
        if (now - lastSparkle < 80) return;
        lastSparkle = now;
        const el = document.createElement('div');
        el.className = 'cursor-sparkle';
        el.innerText = sparkles[Math.floor(Math.random() * sparkles.length)];
        el.style.left = e.clientX + 'px';
        el.style.top = e.clientY + 'px';
        el.style.fontSize = (Math.random() * 0.6 + 0.7) + 'rem';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 700);
    });
})();

// ════════════════════════════════════════
//   AUDIO ENGINE — continuous loop
// ════════════════════════════════════════
let audioCtx = null;
let musicPlaying = false;
let scheduledNodes = [];
let loopTimeout = null;

const BPM = 108;
const BEAT = 60 / BPM;

// Global Music Hub state
let vinylAudioCtx = null;
let vinylNodes = [];
let vinylPlaying = false;

const SONG = [
    [392, .75], [392, .25], [440, 1], [392, 1], [523, 1], [494, 2],
    [392, .75], [392, .25], [440, 1], [392, 1], [587, 1], [523, 2],
    [392, .75], [392, .25], [784, 1], [659, 1], [523, 1], [494, 1], [440, 2],
    [698, .75], [698, .25], [659, 1], [523, 1], [587, 1], [523, 2]
];

function getCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
        // Play a silent sound to completely unlock audio context on iOS/Safari
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(0);
        osc.stop(audioCtx.currentTime + 0.1);
    }
    return audioCtx;
}

function playSong() {
    if (musicPlaying) return;
    musicPlaying = true;
    scheduleLoop();
    document.getElementById('musicBar').style.display = 'flex';
    document.getElementById('musicBar').classList.remove('paused');
}

function scheduleLoop() {
    if (!musicPlaying) return;
    const ctx = getCtx();
    let t = ctx.currentTime + 0.05;
    scheduledNodes = [];

    SONG.forEach(([freq, beats]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.3, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + beats * BEAT - 0.04);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(t); osc.stop(t + beats * BEAT);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.value = freq * 2;
        gain2.gain.setValueAtTime(0, t);
        gain2.gain.linearRampToValueAtTime(0.06, t + 0.03);
        gain2.gain.exponentialRampToValueAtTime(0.001, t + beats * BEAT - 0.04);
        osc2.connect(gain2); gain2.connect(ctx.destination);
        osc2.start(t); osc2.stop(t + beats * BEAT);

        scheduledNodes.push(osc, osc2);
        t += beats * BEAT;
    });

    const totalDur = SONG.reduce((a, [, b]) => a + b * BEAT, 0) * 1000;
    loopTimeout = setTimeout(scheduleLoop, totalDur - 100);
}

function toggleMusic() {
    if (musicPlaying) {
        musicPlaying = false;
        clearTimeout(loopTimeout);
        scheduledNodes.forEach(n => { try { n.stop(); } catch (e) { } });
        scheduledNodes = [];
        document.getElementById('musicBar').classList.add('paused');
    } else {
        playSong();
        document.getElementById('musicBar').classList.remove('paused');
    }
}


// ════════════════════════════════════════
//   CONFETTI
// ════════════════════════════════════════
function startConfetti() {
    const cont = document.getElementById('confetti');
    for (let i = 0; i < 60; i++) {
        const p = document.createElement('div');
        p.className = 'petal';
        const size = Math.random() * 18 + 10;
        const sway = (Math.random() - 0.5) * 300;
        p.style.setProperty('--sway', sway + 'px');
        p.style.cssText += `left:${Math.random() * 100}vw;font-size:${size}px;animation-duration:${Math.random() * 6 + 5}s;animation-delay:${Math.random() * 8}s;`;
        const petals = ['🌸', '🌹', '🌺', '🌷', '✨', '💫', '🎀'];
        p.innerText = petals[Math.floor(Math.random() * petals.length)];
        cont.appendChild(p);
    }
}

// ════════════════════════════════════════
//   YES BUTTON HEART BURST
// ════════════════════════════════════════
function yesClickBurst(e) {
    const hearts = ['💖', '💕', '💗', '💓', '❤️', '🩷', '💝', '💞'];
    const rect = e.target.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 18; i++) {
        const el = document.createElement('div');
        el.className = 'cursor-sparkle';
        el.innerText = hearts[Math.floor(Math.random() * hearts.length)];
        const angle = (i / 18) * Math.PI * 2;
        const dist = 60 + Math.random() * 80;
        el.style.left = (cx + Math.cos(angle) * dist * Math.random()) + 'px';
        el.style.top = (cy + Math.sin(angle) * dist * Math.random()) + 'px';
        el.style.fontSize = (Math.random() * 1.2 + 0.8) + 'rem';
        el.style.animationDuration = (Math.random() * 0.4 + 0.5) + 's';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }
}

// ════════════════════════════════════════
//   SPARKLE BG (page 3)
// ════════════════════════════════════════
function initSparkleBg() {
    const bg = document.getElementById('sparkleBg');
    const items = ['✨', '🌸', '⭐', '💖', '🦋', '🌟'];
    for (let i = 0; i < 18; i++) {
        const s = document.createElement('div');
        s.className = 'sp';
        s.innerText = items[Math.floor(Math.random() * items.length)];
        s.style.cssText = `left:${Math.random() * 100}%;animation-duration:${Math.random() * 12 + 10}s;animation-delay:${Math.random() * 10}s;font-size:${Math.random() * 1.2 + .8}rem;`;
        bg.appendChild(s);
    }
}



function doActualBlow() {
    document.getElementById('blowHint').style.opacity = '0';
    [1, 2, 3, 4].forEach((n, i) => {
        setTimeout(() => {
            const fl = document.getElementById('flame' + n);
            const sm = document.getElementById('smoke' + n);
            fl.classList.add('blown');
            sm.style.display = 'block';
            sm.classList.add('smoke');
            spawnBurst(window.innerWidth / 2 + (n - 2.5) * 40, window.innerHeight * 0.38);

            if (n === 4) {
                setTimeout(() => {
                    if (window.startFireworks) startFireworks(7000);
                }, 200);

                setTimeout(() => {
                    document.getElementById('p2').classList.add('hidden');
                    setTimeout(() => {
                        document.getElementById('p2').classList.add('gone');
                        showHBAnimation();
                    }, 800);
                }, 4000);
            }
        }, i * 180);
    });
}

let candlesBlown = false;
function blowCandles() {
    if (candlesBlown) return;
    candlesBlown = true;
    doActualBlow();
}

// ════════════════════════════════════════
//   HB ANIMATION
// ════════════════════════════════════════
function showHBAnimation() {
    const overlay = document.getElementById('hbOverlay');
    const lettersEl = document.getElementById('hbLetters');
    const emojiRow = document.getElementById('hbEmojiRow');

    const floaters = ['💖', '🌸', '⭐', '✨', '🦄', '🎉', '💫', '🎀'];
    for (let i = 0; i < 20; i++) {
        const f = document.createElement('div');
        f.className = 'hb-float';
        f.innerText = floaters[Math.floor(Math.random() * floaters.length)];
        f.style.cssText = `left:${Math.random() * 100}%;bottom:${-Math.random() * 20}%;animation-duration:${Math.random() * 6 + 5}s;animation-delay:${Math.random() * 4}s;font-size:${Math.random() * 1.5 + 1}rem;`;
        overlay.appendChild(f);
    }

    const LINES = [
        'Happy Birthday To You!',
        'SHREYUUU'
    ];

    lettersEl.innerHTML = '';
    lettersEl.style.flexDirection = 'column';
    lettersEl.style.gap = '12px';

    let allLetterEls = [];

    LINES.forEach(line => {
        const rowDiv = document.createElement('div');
        rowDiv.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:4px;';
        [...line].forEach(ch => {
            const span = document.createElement('span');
            if (ch === ' ') {
                span.className = 'hb-letter space';
            } else {
                span.className = 'hb-letter';
                span.innerText = ch;
                allLetterEls.push(span);
            }
            rowDiv.appendChild(span);
        });
        lettersEl.appendChild(rowDiv);
    });

    overlay.classList.add('show');

    allLetterEls.forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 110);
    });

    // SHOW SIDE POLAROIDS
    setTimeout(() => {
        document.getElementById('hbPolLeft')?.classList.add('show');
        document.getElementById('hbPolRight')?.classList.add('show');
    }, 600);

    setTimeout(() => {
        emojiRow.classList.add('visible');
    }, allLetterEls.length * 110 + 200);

    const totalDelay = allLetterEls.length * 110 + 1800;
    setTimeout(() => {
        overlay.classList.add('fadeout');
        setTimeout(() => {
            overlay.classList.remove('show');
            overlay.style.display = 'none';
            document.getElementById('hbPolLeft')?.classList.add('fade-out'); // Optional cleanup
            document.getElementById('hbPolLeft')?.classList.remove('show');
            document.getElementById('hbPolRight')?.classList.remove('show');

            const p3 = document.getElementById('p3');
            p3.classList.remove('hidden');
            p3.style.position = 'relative';
            p3.style.overflowY = 'auto';

            startConfetti();
            initSparkleBg();
            initScrollObserver();
            initTypewriter();
            init3DTilt();
            initScrollProgress();
            initLiveAge();
            initEasterEgg();
            initParallax();
            initFireworks();

            if (window.startFireworks) startFireworks(5000);
            initPolaroidFlyIn();
            initRibbonReveal();
            initMusicHub();
            init3DCarousel();
            initScratchCard();
            initConstellations();

        }, 800);
    }, totalDelay);
}

// ════════════════════════════════════════
//   SCROLL OBSERVER
// ════════════════════════════════════════
function initScrollObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// ════════════════════════════════════════
//   TYPEWRITER MESSAGE
// ════════════════════════════════════════
function initTypewriter() {
    const fullText = `Today is YOUR magical day, my BEST ONE 🌟 — my SHREYUUU, my GOLU MOLU, my APPLE, and my CUTIE PIE!
Happy Birthday to the person who has been by my side for 8 beautiful years of togetherness!

Our bond is sweeter than cake 🎂, more colourful than a rainbow 🌈, and more magical than a unicorn 🦄✨.

Eight years ago, when I was in the 7th grade, life gave me a best partner, and since then every day has been brighter, happier, and filled with unforgettable memories. From our endless conversations and inside jokes to the times we supported each other through everything, you have been my constant strength and happiness 💖.

You are my comfort zone — whenever I am with you, I feel safe, peaceful, and truly myself. You are the person I trust the most, the one who understands my silence, and the one who makes everything feel okay no matter what.

You are my stress buster, my unpaid therapist, my biggest support system, and the one who can instantly make me smile no matter how bad my day is. You are so much more than just a best friend — you are my safe place, my happiness, and my favorite person in my life 🤍. I want to stay with you forever, keep making memories for the rest of my life 🫶✨

Thank you for standing by me, understanding me without words, and making even ordinary days feel special. What we share is rare, precious, and something I treasure every single day.

On your birthday, I wish you endless happiness, success in everything you dream of, good health, and a life filled with love, laughter, and beautiful moments 🎉✨.

May this year bring new opportunities, exciting adventures, and all the joy your heart can hold. No matter where life takes us, our bond will always remain one of the most special gifts in my life.

I'm already waiting to meet you and celebrate — because every moment with you becomes a beautiful memory 🤗.

Enjoy your day with lots of love, laughter, surprises, and of course, plenty of cake 🎂🎈.\nHappy Birthday SHREYUUU, MY BEST BEST BEST BESTEST BESTIE ONE! I LOVE YOU SOOOOO MUCH and hope your day is the BEST DAY EVER! 💕`;

    const el = document.getElementById('typewriterMsg');
    const cursor = document.getElementById('twCursor');
    const sig = document.getElementById('msgSignature');

    let index = 0;
    let started = false;

    window.startTypewriterManual = () => {
        if (started) return;
        started = true;
        cursor.style.display = 'inline-block';
        type();
    };

    function type() {
        if (index < fullText.length) {
            const ch = fullText[index];
            if (ch === '\n') {
                el.innerHTML += '<br>';
            } else {
                el.innerHTML += ch;
            }
            index++;
            setTimeout(type, ch === ' ' ? 8 : ch === '\n' ? 60 : 18);
        } else {
            cursor.style.display = 'none';
            sig.style.display = 'block';
            sig.style.animation = 'fadeInSig 0.8s ease forwards';
            setTimeout(() => {
                const heartSig = document.getElementById('heartSig');
                if (heartSig) heartSig.classList.add('show');
            }, 1000);
        }
    }
}

// ════════════════════════════════════════
//   3D TILT ON POLAROIDS
// ════════════════════════════════════════
function init3DTilt() {
    document.querySelectorAll('.scatter-pol').forEach(el => {
        el.addEventListener('mousemove', function (e) {
            const rect = this.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = (e.clientX - cx) / (rect.width / 2);
            const dy = (e.clientY - cy) / (rect.height / 2);
            const tiltX = dy * -15;
            const tiltY = dx * 15;
            this.querySelector('.polaroid').style.transform =
                `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.05)`;
            this.querySelector('.polaroid').style.transition = 'transform 0.1s ease';
            this.querySelector('.polaroid').style.boxShadow =
                `${-dx * 15}px ${-dy * 15}px 40px rgba(255,60,160,.4), 0 12px 35px rgba(0,0,0,.25)`;
        });
        el.addEventListener('mouseleave', function () {
            const pol = this.querySelector('.polaroid');
            pol.style.transform = '';
            pol.style.transition = 'transform 0.5s cubic-bezier(.34,1.56,.64,1)';
            pol.style.boxShadow = '';
        });
    });
}

// ════════════════════════════════════════
//   NO BUTTON ESCAPE
// ════════════════════════════════════════
function escapeNo(btn) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const r = btn.getBoundingClientRect();
    let nx = r.left + (Math.random() - .5) * vw * .6;
    let ny = r.top + (Math.random() - .5) * vh * .6;
    nx = Math.max(50, Math.min(vw - 120, nx));
    ny = Math.max(20, Math.min(vh - 60, ny));
    btn.style.position = 'fixed';
    btn.style.left = nx + 'px';
    btn.style.top = ny + 'px';
    btn.style.zIndex = '9999';
}

// ════════════════════════════════════════
//   LIGHTBOX
// ════════════════════════════════════════
const lbPhotos = [
    { src: '1.jpeg', label: 'Beautiful Soul', caption: 'A Day u born 20 APRIL 2006 💫' },
    { src: '2.jpeg', label: 'Pure Magic', caption: 'Every moment with you feels like a fairy tale ✨' },
    { src: '3.jpeg', label: 'Sweet Memories', caption: 'These memories are my favorite treasure 🌸' },
    { src: '4.jpeg', label: 'With Love', caption: 'Sending you all the love in the world 💕' },
    { src: '5.jpeg', label: 'You Shine', caption: 'You shine brighter than all the stars combined 🌟' },
    { src: '6.jpeg', label: 'Celebrate!', caption: "Today is YOUR day — let's make it unforgettable 🎉" },
    { src: '7.jpeg', label: 'Dreamer', caption: 'Keep dreaming big, the world is yours 🦋' },
    { src: '8.jpeg', label: 'Bestie Goals', caption: "Grateful for every laugh we've shared 💖" },
    { src: '9.jpeg', label: 'Fun Times', caption: "The fun never stops when you're around 🎈" },
    { src: '10.jpeg', label: 'Forever', caption: 'Some bonds are simply forever 💗' },
    { src: '11.jpeg', label: 'Sparkling', caption: "You sparkle more than you'll ever know ⭐" },
    { src: '12.jpeg', label: 'Sunshine', caption: 'You are my sunshine on a cloudy day 🌻' },
    { src: '13.jpeg', label: 'Golden', caption: 'Every moment with you is pure gold 🌟' },
    { src: '14.jpeg', label: 'Precious', caption: 'You are more precious than words can say 💎' },
    { src: '16.jpeg', label: 'Magical', caption: 'You make ordinary days feel magical 🪄' },
    { src: '17.jpeg', label: 'Together', caption: 'Together is my favorite place to be 💞' },
    { src: '18.jpeg', label: 'Endless Love', caption: 'My love for you is endless and unconditional 💝' },
    { src: '15.jpeg', label: 'Always', caption: "Always and forever — that's a promise 🦄" },
    { src: '19.jpeg', label: 'Forever Yours', caption: 'Forever yours, today and always 💌' },
];
let lbCurrentIndex = 0;
let lbTypingTimer = null;

function renderLightbox(idx) {
    const photo = lbPhotos[idx];
    const lbImg = document.getElementById('lbImg');
    const fullImages = ['4.jpeg', '7.jpeg', '9.jpeg', '12.jpeg', '14.jpeg', '17.jpeg'];
    lbImg.src = photo.src;
    lbImg.style.objectFit = fullImages.includes(photo.src) ? 'contain' : 'cover';
    document.getElementById('lbLabel').textContent = photo.label;
    document.getElementById('lbCounter').textContent = `${idx + 1} / ${lbPhotos.length}`;
    if (lbTypingTimer) clearTimeout(lbTypingTimer);
    const captionEl = document.getElementById('lbCaption');
    captionEl.textContent = '';
    const text = photo.caption || 'A beautiful memory 💖';
    let i = 0, typed = '';
    function typeCaption() {
        if (i < text.length) {
            typed += text[i++];
            captionEl.textContent = typed;
            lbTypingTimer = setTimeout(typeCaption, 28);
        }
    }
    setTimeout(typeCaption, 150);
}

function openLightbox(imgSrc, label, caption) {
    const idx = lbPhotos.findIndex(p => p.src === imgSrc);
    lbCurrentIndex = idx >= 0 ? idx : 0;
    renderLightbox(lbCurrentIndex);
    document.getElementById('lightbox').classList.add('open');
}

function closeLightbox() {
    document.getElementById('lightbox').classList.remove('open');
}

function lbNavigate(dir) {
    lbCurrentIndex = (lbCurrentIndex + dir + lbPhotos.length) % lbPhotos.length;
    const lbImg = document.getElementById('lbImg');
    lbImg.style.opacity = '0';
    lbImg.style.transition = 'opacity 0.2s';
    setTimeout(() => {
        renderLightbox(lbCurrentIndex);
        lbImg.style.opacity = '1';
    }, 200);
}

// ════════════════════════════════════════
//   SPARKLE BURST
// ════════════════════════════════════════
function spawnBurst(x, y) {
    const emojis = ['✨', '💫', '⭐', '🌸', '💖', '🎉'];
    for (let i = 0; i < 10; i++) {
        const el = document.createElement('div');
        el.className = 's-burst';
        const angle = Math.random() * 360;
        const dist = 60 + Math.random() * 80;
        el.style.setProperty('--tx', `${Math.cos(angle * Math.PI / 180) * dist}px`);
        el.style.setProperty('--ty', `${Math.sin(angle * Math.PI / 180) * dist}px`);
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.animationDelay = Math.random() * .3 + 's';
        el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1200);
    }
}



// ════════════════════════════════════════
//   SCROLL PROGRESS BAR
// ════════════════════════════════════════
function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    bar.style.display = 'block';
    const p3 = document.getElementById('p3');
    p3.addEventListener('scroll', () => {
        const pct = p3.scrollTop / (p3.scrollHeight - p3.clientHeight) * 100;
        bar.style.width = Math.min(pct, 100) + '%';
    });
}

// ════════════════════════════════════════
//   LIVE AGE IN HEADER
// ════════════════════════════════════════
function initLiveAge() {
    const bday = new Date('2006-04-20');
    const today = new Date();
    let age = today.getFullYear() - bday.getFullYear();
    const m = today.getMonth() - bday.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < bday.getDate())) age--;
    const h = document.getElementById('mainHeader');
    if (h) h.innerHTML = `🎂 Happy ${age}th Birthday! 🎂`;
}

// ════════════════════════════════════════
//   EASTER EGG — all polaroids clicked
// ════════════════════════════════════════
const clickedPolaroids = new Set();
function initEasterEgg() {
    const pols = document.querySelectorAll('.scatter-pol');
    const totalPolaroids = pols.length;
    pols.forEach((el, i) => {
        el.addEventListener('click', () => {
            clickedPolaroids.add(i);
            if (clickedPolaroids.size >= totalPolaroids) {
                setTimeout(() => {
                    const egg = document.getElementById('easterEgg');
                    if (egg) egg.style.display = 'flex';
                    startConfetti();
                }, 400);
            }
        });
    });
}

// ════════════════════════════════════════
//   TAB TITLE BLINK
// ════════════════════════════════════════
const origTitle = document.title;
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        let on = true;
        window._titleBlink = setInterval(() => {
            document.title = on ? '🎂 Come back! 💖' : '💌 Missing you...';
            on = !on;
        }, 1000);
    } else {
        clearInterval(window._titleBlink);
        document.title = origTitle;
    }
});

// ════════════════════════════════════════
//   PASSCODE INTRO
// ════════════════════════════════════════
(function initPasscode() {
    const CORRECT = '20042006';
    let entered = '';
    const MAX = 8;

    function updateDots() {
        for (let i = 0; i < MAX; i++) {
            const dot = document.getElementById('dot' + i);
            if (dot) dot.classList.toggle('filled', i < entered.length);
        }
    }

    function showError() {
        const scene = document.querySelector('.passcode-scene');
        const err = document.getElementById('passcodeError');
        err.classList.remove('show');
        scene.classList.remove('shake');
        // Force reflow for re-triggering animation
        void err.offsetWidth;
        void scene.offsetWidth;
        err.classList.add('show');
        scene.classList.add('shake');
        // Reset dots with a brief red flash
        document.querySelectorAll('.dot').forEach(d => {
            d.style.background = 'rgba(255,80,80,0.8)';
            d.style.borderColor = '#ff5050';
        });
        setTimeout(() => {
            entered = '';
            updateDots();
            document.querySelectorAll('.dot').forEach(d => {
                d.style.background = '';
                d.style.borderColor = '';
            });
            err.classList.remove('show');
            scene.classList.remove('shake');
        }, 1200);
    }

    function tryUnlock() {
        if (entered === CORRECT) {
            // Success!
            const p0 = document.getElementById('p0');
            // Burst effect
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            for (let i = 0; i < 20; i++) spawnBurst(cx + (Math.random() - 0.5) * 100, cy + (Math.random() - 0.5) * 100);
            p0.classList.add('hidden');
            setTimeout(() => {
                p0.classList.add('gone');
                document.getElementById('p1').classList.remove('hidden');
            }, 800);
        } else {
            showError();
        }
    }

    function pressKey(n) {
        if (entered.length >= MAX) return;
        entered += n;
        updateDots();
        if (entered.length === MAX) {
            setTimeout(tryUnlock, 250);
        }
    }

    function pressBackspace() {
        if (entered.length === 0) return;
        entered = entered.slice(0, -1);
        updateDots();
        const err = document.getElementById('passcodeError');
        err.classList.remove('show');
    }

    function setup() {
        // Number keys
        document.querySelectorAll('.numkey[data-n]').forEach(btn => {
            btn.addEventListener('click', () => pressKey(btn.dataset.n));
        });
        // Clear / backspace
        const clearBtn = document.getElementById('numClear');
        if (clearBtn) clearBtn.addEventListener('click', pressBackspace);
        // Enter: manually trigger check
        const enterBtn = document.getElementById('numEnter');
        if (enterBtn) enterBtn.addEventListener('click', () => {
            if (entered.length > 0) tryUnlock();
        });
        // Physical keyboard support
        document.addEventListener('keydown', (e) => {
            const p0 = document.getElementById('p0');
            if (!p0 || p0.classList.contains('gone') || p0.classList.contains('hidden')) return;
            if (e.key >= '0' && e.key <= '9') pressKey(e.key);
            else if (e.key === 'Backspace') pressBackspace();
            else if (e.key === 'Enter') { if (entered.length > 0) tryUnlock(); }
        });
    }

    // Script is deferred so DOM is already ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();



function goToCake() {
    // Initialize audio context synchronously during the click to satisfy browser policies
    getCtx();

    document.getElementById('p1').classList.add('hidden');
    setTimeout(() => {
        document.getElementById('p1').classList.add('gone');
        document.getElementById('p2').classList.remove('hidden');
        playSong();
        setTimeout(() => {
            document.getElementById('blowHint').classList.add('show');
        }, 1800);
    }, 800);
}

// ════════════════════════════════════════
//   PARALLAX DEPTH ON POLAROIDS
// ════════════════════════════════════════
function initParallax() {
    const p3 = document.getElementById('p3');
    const pols = Array.from(document.querySelectorAll('.scatter-pol'));
    pols.forEach((el, i) => {
        el._pFactor = (i % 3 === 0) ? 0.08 : (i % 3 === 1) ? 0.04 : 0.12;
    });
    p3.addEventListener('scroll', () => {
        const scrolled = p3.scrollTop;
        pols.forEach(el => {
            const offset = scrolled * el._pFactor;
            el.style.transform = `${el.style.getPropertyValue('--rot') || ''} translateY(${offset}px)`;
        });
    });
}

// ════════════════════════════════════════
//   FIREWORKS
// ════════════════════════════════════════
function initFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    const ctx = canvas.getContext('2d');
    const bgOverlay = document.getElementById('fireworksBgOverlay');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const colors = ['#ff3a9f', '#ff69b4', '#ffb3d9', '#b39ddb', '#fff176', '#80deea', '#ff80ab', '#ffffff', '#ffd700'];
    let particles = [];
    let rockets = [];

    class Rocket {
        constructor(x, y, color) {
            this.x = x; this.y = y;
            this.color = color;
            this.vx = (Math.random() - 0.5) * 1.5;
            this.vy = -(Math.random() * 4 + 10);
            this.alpha = 1;
            this.dead = false;
        }
        update() {
            this.vy += 0.15;
            this.x += this.vx;
            this.y += this.vy;
            if (this.vy >= -1 || this.y < canvas.height * 0.15) {
                this.dead = true;
                explode(this.x, this.y, this.color);
            }
            if (Math.random() > 0.5) {
                particles.push(new Particle(this.x, this.y, '#ffffff', 1, 0.4));
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    class Particle {
        constructor(x, y, color, angle, speed, isHeart = true) {
            this.x = x; this.y = y;
            this.color = color;
            this.history = [{ x: x, y: y }];
            this.maxHistory = 15;

            // Heart-shaped vector if requested
            if (isHeart) {
                const t = angle;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                this.vx = hx * (speed / 15);
                this.vy = hy * (speed / 15);
            } else {
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
            }

            this.alpha = 1;
            this.alphaSpeed = 0.012;
            this.gravity = 0.08;
            this.friction = 0.94;
        }
        update() {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.alphaSpeed;

            this.history.push({ x: this.x, y: this.y });
            if (this.history.length > this.maxHistory) this.history.shift();
        }
        draw() {
            if (this.history.length < 2) return;
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let i = 1; i < this.history.length; i++) {
                ctx.lineTo(this.history[i].x, this.history[i].y);
            }
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Glow head
            ctx.beginPath();
            ctx.arc(this.x, this.y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
        }
    }

    function explode(x, y, color) {
        const count = 80;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = Math.random() * 8 + 4;
            particles.push(new Particle(x, y, color, angle, speed, true));
        }
        // Small random sparks
        for (let i = 0; i < 15; i++) {
            particles.push(new Particle(x, y, '#ffffff', Math.random() * Math.PI * 2, Math.random() * 5, false));
        }
    }

    let animationId;
    let lastRocketTime = 0;
    let isFiring = false;

    function animate(time) {
        if (!isFiring && particles.length === 0 && rockets.length === 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            animationId = null;
            return;
        }
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (isFiring && time - lastRocketTime > 450) {
            rockets.push(new Rocket(Math.random() * canvas.width, canvas.height, colors[Math.floor(Math.random() * colors.length)]));
            lastRocketTime = time;
        }
        rockets = rockets.filter(r => !r.dead);
        rockets.forEach(r => { r.update(); r.draw(); });
        particles = particles.filter(p => p.alpha > 0);
        particles.forEach(p => { p.update(); p.draw(); });
        animationId = requestAnimationFrame(animate);
    }

    window.startFireworks = function (duration = 5000) {
        canvas.style.display = 'block';
        bgOverlay.style.display = 'block';
        setTimeout(() => bgOverlay.style.opacity = '1', 10);
        window.pauseAurora = true;
        isFiring = true;
        if (!animationId) animationId = requestAnimationFrame(animate);

        setTimeout(() => {
            isFiring = false;
            bgOverlay.style.opacity = '0';
            setTimeout(() => {
                bgOverlay.style.display = 'none';
                canvas.style.display = 'none';
                window.pauseAurora = false;
                if (window.showMusicSystem) window.showMusicSystem();
            }, 1000);
        }, duration);
    };

    // Manual fireworks interaction removed to keep one-time celebration
}

// ════════════════════════════════════════
//   STAGGERED POLAROID FLY-IN
// ════════════════════════════════════════
function initPolaroidFlyIn() {
    const pols = Array.from(document.querySelectorAll('.scatter-pol'));
    const W = window.innerWidth, H = window.innerHeight;
    const origins = [
        `translate(-${W}px, -${H}px)`,
        `translate(0, -${H}px)`,
        `translate(${W}px, -${H}px)`,
        `translate(${W}px, 0)`,
        `translate(${W}px, ${H}px)`,
        `translate(0, ${H}px)`,
        `translate(-${W}px, ${H}px)`,
        `translate(-${W}px, 0)`,
    ];
    pols.forEach((el, i) => {
        const origin = origins[i % origins.length];
        el.style.transition = 'none';
        el.style.transform = `var(--rot,rotate(0deg)) ${origin}`;
        void el.offsetWidth;
        setTimeout(() => {
            el.style.transition = 'transform 1.2s cubic-bezier(.34,1.56,.64,1), opacity .8s ease';
            el.classList.add('flew-in');
            el.style.transform = `var(--rot,rotate(0deg)) translateY(0px)`;
            setTimeout(() => {
                el.style.transition = '';
            }, 1200);
        }, 200 + i * 80);
    });
}

// ════════════════════════════════════════
//   RIBBON REVEAL
// ════════════════════════════════════════
function initRibbonReveal() {
    const section = document.getElementById('msgSection');
    if (!section) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    document.getElementById('ribbonLeft').classList.add('open');
                    document.getElementById('ribbonRight').classList.add('open');
                }, 400);
                observer.unobserve(section);
            }
        });
    }, { threshold: 0.3 });
    observer.observe(section);
}
// ════════════════════════════════════════
//   MAGNETIC AMBIENT HEARTS
// ════════════════════════════════════════
function initAmbientHearts() {
    const container = document.getElementById('ambientHearts');
    if (!container) return;
    const hearts = [];
    const count = 18;

    for (let i = 0; i < count; i++) {
        const h = document.createElement('div');
        h.className = 'ambient-heart';
        const size = Math.random() * 20 + 15;
        h.style.width = size + 'px';
        h.style.height = size + 'px';

        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight;
        h.style.left = x + 'px';
        h.style.top = y + 'px';

        h.style.animationDuration = (Math.random() * 10 + 15) + 's';
        h.style.animationDelay = (Math.random() * -20) + 's';

        container.appendChild(h);
        hearts.push({
            el: h,
            baseX: x,
            baseY: y,
            x: x,
            y: y,
            vx: 0,
            vy: 0,
            speed: Math.random() * 0.02 + 0.01
        });

        setTimeout(() => h.classList.add('visible'), i * 100);
    }

    document.addEventListener('mousemove', (e) => {
        const mx = e.clientX;
        const my = e.clientY;

        hearts.forEach(h => {
            const dx = mx - h.x;
            const dy = my - h.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 300) {
                const force = (300 - dist) / 300;
                h.vx += dx * force * 0.025;
                h.vy += dy * force * 0.025;
            }

            h.vx += (h.baseX - h.x) * 0.015;
            h.vy += (h.baseY - h.y) * 0.015;

            h.vx *= 0.90;
            h.vy *= 0.90;

            h.x += h.vx;
            h.y += h.vy;

            h.el.style.transform = `translate(${h.x - h.baseX}px, ${h.y - h.baseY}px)`;
        });
    });
}


// ════════════════════════════════════════
//   EVENT LISTENERS — Initialization
// ════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    // Cake
    document.getElementById('cakeWrap')?.addEventListener('click', blowCandles);

    // Surprise — YES button
    document.getElementById('yesBtn')?.addEventListener('click', (e) => {
        yesClickBurst(e);
        goToCake();
    });

    // Surprise — NO button → show "How dare you" view
    document.getElementById('noBtn')?.addEventListener('click', () => {
        const normal = document.getElementById('normalView');
        const howdare = document.getElementById('howDareView');
        normal.style.transition = 'opacity 0.3s';
        normal.style.opacity = '0';
        setTimeout(() => {
            normal.style.display = 'none';
            howdare.style.display = 'block';
            howdare.style.opacity = '0';
            howdare.style.transition = 'opacity 0.3s';
            // Shake the card
            const card = document.querySelector('.surprise-card');
            card.classList.add('howdare-shake');
            setTimeout(() => card.classList.remove('howdare-shake'), 600);
            requestAnimationFrame(() => {
                howdare.style.opacity = '1';
            });
        }, 300);
    });

    // Try Again button → go back to normal view
    document.getElementById('tryAgainBtn')?.addEventListener('click', (e) => {
        yesClickBurst(e);
        const normal = document.getElementById('normalView');
        const howdare = document.getElementById('howDareView');
        howdare.style.transition = 'opacity 0.3s';
        howdare.style.opacity = '0';
        setTimeout(() => {
            howdare.style.display = 'none';
            normal.style.display = 'block';
            normal.style.opacity = '0';
            normal.style.transition = 'opacity 0.4s';
            requestAnimationFrame(() => {
                normal.style.opacity = '1';
            });
        }, 300);
    });

    // Music Bar
    document.getElementById('musicBar')?.addEventListener('click', toggleMusic);

    // Easter Egg Close
    document.querySelector('.egg-close')?.addEventListener('click', () => {
        document.getElementById('easterEgg').style.display = 'none';
    });

    // Lightbox Controls
    document.querySelector('.lb-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lbPrev')?.addEventListener('click', () => lbNavigate(-1));
    document.getElementById('lbNext')?.addEventListener('click', () => lbNavigate(1));
    document.getElementById('lightbox')?.addEventListener('click', (e) => {
        if (e.target.id === 'lightbox') closeLightbox();
    });

    // Polaroid open
    document.querySelectorAll('.scatter-pol').forEach((pol) => {
        const img = pol.querySelector('img');
        const label = pol.querySelector('.pol-label')?.textContent || '';
        pol.addEventListener('click', () => {
            openLightbox(img.getAttribute('src'), label, pol.getAttribute('data-caption'));
        });
    });

    initAmbientHearts();

});

window.openLightbox = openLightbox;
window.lbNavigate = lbNavigate;
window.closeLightbox = closeLightbox;
window.goToCake = goToCake;
window.yesClickBurst = yesClickBurst;
window.escapeNo = escapeNo;
window.openGift = openGift;
window.toggleMusic = toggleMusic;
window.blowCandles = blowCandles;

// ════════════════════════════════════════
//   🎠 3D CAROUSEL LOGIC
// ════════════════════════════════════════
function init3DCarousel() {
    const container = document.getElementById('carousel');
    const photos = ['1.jpeg', '2.jpeg', '3.jpeg', '4.jpeg', '5.jpeg', '6.jpeg', '8.jpeg', '10.jpeg', '12.jpeg'];
    const count = photos.length;
    const radius = 280; // Distance from center

    photos.forEach((src, i) => {
        const item = document.createElement('div');
        item.className = 'carousel-item';
        const angle = (i / count) * 360;
        item.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
        item.innerHTML = `<img src="${src}" alt="Memory ${i + 1}">`;
        container.appendChild(item);
    });

    let currAngle = 0;
    let isDragging = false;
    let startX = 0;

    function updateRotation() {
        container.style.transform = `rotateY(${currAngle}deg)`;
    }

    container.parentElement.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        currAngle += dx * 0.2;
        startX = e.clientX;
        updateRotation();
    });

    window.addEventListener('mouseup', () => isDragging = false);

    // Auto rotate
    setInterval(() => {
        if (!isDragging) {
            currAngle -= 0.2;
            updateRotation();
        }
    }, 30);
}

// ════════════════════════════════════════
//   🌌 CONSTELLATION LOGIC (Refined)
// ════════════════════════════════════════
function initConstellations() {
    const canvas = document.getElementById('constellationCanvas');
    const ctx = canvas.getContext('2d');
    const pols = document.querySelectorAll('.scatter-pol');

    let mouse = { x: -1000, y: -1000 };
    window.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
    });

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    window.addEventListener('resize', resize);
    resize();

    // Flowing particles along lines
    let particles = [];

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const pr = canvas.getBoundingClientRect();
        const positions = Array.from(pols).map(el => {
            const r = el.getBoundingClientRect();
            return {
                x: r.left - pr.left + r.width / 2,
                y: r.top - pr.top + r.height / 2,
                opacity: parseFloat(window.getComputedStyle(el).opacity)
            };
        }).filter(p => p.opacity > 0.1);

        if (positions.length < 2) {
            requestAnimationFrame(draw);
            return;
        }

        // Draw Lines
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        for (let i = 0; i < positions.length - 1; i++) {
            const p1 = positions[i];
            const p2 = positions[i + 1];

            const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            const alpha = (0.15 + Math.sin(Date.now() * 0.002 + i) * 0.1) * p1.opacity;

            // Glow effect
            ctx.shadowBlur = 15;
            ctx.shadowColor = `rgba(255, 58, 159, ${alpha * 2})`;
            ctx.strokeStyle = `rgba(255, 100, 180, ${alpha})`;
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);

            // Subtle curve towards mouse
            const midX = (p1.x + p2.x) / 2;
            const midY = (p1.y + p2.y) / 2;
            const mDist = Math.hypot(midX - mouse.x, midY - mouse.y);
            let ctrlX = midX, ctrlY = midY;

            if (mDist < 200) {
                const force = (200 - mDist) / 200;
                ctrlX += (mouse.x - midX) * force * 0.3;
                ctrlY += (mouse.y - midY) * force * 0.3;
            }

            ctx.quadraticCurveTo(ctrlX, ctrlY, p2.x, p2.y);
            ctx.stroke();

            // Spawn flow seed
            if (Math.random() < 0.05) {
                particles.push({
                    p1: p1,
                    p2: p2,
                    ctrl: { x: ctrlX, y: ctrlY },
                    t: 0,
                    speed: 0.005 + Math.random() * 0.01
                });
            }
        }

        // Draw Flow Particles
        ctx.shadowBlur = 8;
        particles = particles.filter(p => {
            p.t += p.speed;
            if (p.t > 1) return false;

            const x = (1 - p.t) ** 2 * p.p1.x + 2 * (1 - p.t) * p.t * p.ctrl.x + p.t ** 2 * p.p2.x;
            const y = (1 - p.t) ** 2 * p.p1.y + 2 * (1 - p.t) * p.t * p.ctrl.y + p.t ** 2 * p.p2.y;

            ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * p.p1.opacity})`;
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            return true;
        });

        // "Joint" Stars
        ctx.shadowBlur = 20;
        positions.forEach((p, i) => {
            const glow = (0.5 + Math.sin(Date.now() * 0.003 + i) * 0.3) * p.opacity;
            ctx.shadowColor = `rgba(255, 255, 255, ${glow})`;
            ctx.fillStyle = `rgba(255, 255, 255, ${glow})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        requestAnimationFrame(draw);
    }
    draw();
}

// ════════════════════════════════════════
//   🎟️ SCRATCH CARD LOGIC (Refined)
// ════════════════════════════════════════
function initScratchCard() {
    const canvas = document.getElementById('scratchCanvas');
    const ctx = canvas.getContext('2d');
    const wrap = document.getElementById('scratchCard');

    function init() {
        const w = wrap.offsetWidth;
        const h = wrap.offsetHeight;
        canvas.width = w;
        canvas.height = h;

        // Metallic Golden Cover
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#bf953f');
        grad.addColorStop(0.2, '#fcf6ba');
        grad.addColorStop(0.4, '#b38728');
        grad.addColorStop(0.6, '#fcf6ba');
        grad.addColorStop(1, '#aa771c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Add "Foil" texture
        ctx.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < 500; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.15})`;
            ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.font = 'bold 32px Nunito';
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText('✨ SCRATCH THE GOLD ✨', w / 2, h / 2);
        ctx.fillText('TO READ YOUR LETTER', w / 2, h / 2 + 50);
        ctx.shadowBlur = 0;
    }

    init();
    window.addEventListener('resize', init);

    let isDrawing = false;
    let isUnlocked = false;

    function scratch(e) {
        if (!isDrawing) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 35, 0, Math.PI * 2);
        ctx.fill();

        // Spawn gold particles
        if (Math.random() > 0.4) {
            spawnScratchSparkles(e.clientX || (e.touches && e.touches[0].clientX), e.clientY || (e.touches && e.touches[0].clientY));
        }

        // Check progress every few scratches
        if (!isUnlocked && Math.random() > 0.8) {
            checkScratchProgress();
        }
    }

    function checkScratchProgress() {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        let clearPixels = 0;
        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] < 128) clearPixels++;
        }
        const pct = (clearPixels / (pixels.length / 4)) * 100;
        if (pct > 40) {
            isUnlocked = true;
            revealSpecialMessage();
        }
    }

    function revealSpecialMessage() {
        const canvas = document.getElementById('scratchCanvas');
        if (canvas) {
            canvas.style.transition = 'opacity 1.5s ease-out';
            canvas.style.opacity = '0';
            setTimeout(() => canvas.style.display = 'none', 1500);
        }

        // Trigger Typewriter if it hasn't started
        if (window.startTypewriterManual) {
            window.startTypewriterManual();
        }

        spawnBurst(window.innerWidth / 2, window.innerHeight / 2);
    }

    function spawnScratchSparkles(x, y) {
        const particles = ['✨', '⭐', '🟡', '💫'];
        for (let i = 0; i < 3; i++) {
            const p = document.createElement('div');
            p.className = 'scratch-particle';
            p.innerText = particles[Math.floor(Math.random() * particles.length)];
            p.style.left = x + (Math.random() - 0.5) * 40 + 'px';
            p.style.top = y + (Math.random() - 0.5) * 40 + 'px';
            p.style.color = '#ffd700';
            document.body.appendChild(p);
            setTimeout(() => p.remove(), 600);
        }
    }

    canvas.addEventListener('mousedown', () => isDrawing = true);
    canvas.addEventListener('touchstart', () => isDrawing = true);
    window.addEventListener('mouseup', () => isDrawing = false);
    window.addEventListener('touchend', () => isDrawing = false);
    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('touchmove', (e) => {
        scratch(e);
        if (isDrawing) e.preventDefault();
    }, { passive: false });
}

// ════════════════════════════════════════
//   🎹 MULTI-SONG HUB & CORNER PLAYER
// ════════════════════════════════════════
let activeSong = null;
let currentSongIndex = null;
let hubTimeout = null;

function initMusicHub() {
    const cornerBtn = document.getElementById('musicCornerBtn');
    const overlay = document.getElementById('songsOverlay');
    const closeBtn = document.getElementById('closeSelector');
    const songButtons = document.querySelectorAll('.song-btn');

    cornerBtn.addEventListener('click', () => {
        if (!vinylAudioCtx) vinylAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (vinylAudioCtx.state === 'suspended') vinylAudioCtx.resume();
        overlay.style.display = 'flex';
        setTimeout(() => overlay.classList.add('open'), 50);
    });

    closeBtn.addEventListener('click', () => {
        overlay.classList.remove('open');
        setTimeout(() => overlay.style.display = 'none', 500);
    });

    songButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            const songFile = btn.getAttribute('data-song');
            playSelectedSong(songFile, index);
            songButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            setTimeout(() => closeBtn.click(), 800);
        });
    });

    const hubPauseBtn = document.getElementById('hubPauseBtn');
    hubPauseBtn.addEventListener('click', toggleHubPlayback);
}

function toggleHubPlayback() {
    const disk = document.getElementById('cornerDisk');
    const hubPauseBtn = document.getElementById('hubPauseBtn');

    if (activeSong) {
        if (!activeSong.paused) {
            activeSong.pause();
            disk.classList.remove('playing');
            hubPauseBtn.innerText = '▶️ Play';
            vinylPlaying = false;
        } else {
            activeSong.play();
            disk.classList.add('playing');
            hubPauseBtn.innerText = '⏸️ Pause';
            vinylPlaying = true;
        }
    } else if (hubTimeout) {
        // Handle synth fallback pause
        stopHubMelody();
        disk.classList.remove('playing');
        hubPauseBtn.innerText = '▶️ Play';
        vinylPlaying = false;
    }
}

function playSelectedSong(file, index) {
    if (!vinylAudioCtx) vinylAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (vinylAudioCtx.state === 'suspended') vinylAudioCtx.resume();

    if (activeSong) {
        activeSong.pause();
        activeSong.currentTime = 0;
    }
    stopHubMelody();
    vinylPlaying = true;

    activeSong = new Audio(file);
    activeSong.loop = true;

    activeSong.onerror = () => {
        // If song 1.mp3 fails, try song.mp3 as a master fallback
        if (file === 'song 1.mp3') {
            console.log("song 1.mp3 not found, trying song.mp3...");
            playSelectedSong('song.mp3', index);
        } else {
            console.log("No audio file found, playing synth twinkles.");
            playHubMelody(index);
        }
    };

    activeSong.play().catch(e => {
        console.log("Playback blocked, starting fallback.");
        playHubMelody(index);
    });

    // Update Corner Disk
    const disk = document.getElementById('cornerDisk');
    disk.classList.add('playing');
    const hubPauseBtn = document.getElementById('hubPauseBtn');
    if (hubPauseBtn) hubPauseBtn.innerText = '⏸️ Pause';
    document.querySelector('.music-indicator').innerText = '🎶';
}

function playHubMelody(index) {
    if (!vinylAudioCtx) vinylAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (vinylAudioCtx.state === 'suspended') vinylAudioCtx.resume();

    const scales = [
        [261.63, 329.63, 392.00, 523.25], [293.66, 349.23, 440.00, 587.33],
        [329.63, 415.30, 493.88, 659.25], [349.23, 440.00, 523.25, 698.46],
        [392.00, 493.88, 587.33, 783.99], [440.00, 523.25, 659.25, 880.00],
        [493.88, 622.25, 739.99, 987.77], [523.25, 659.25, 783.99, 1046.50]
    ];
    const notes = scales[index % 8];

    function playNextNote() {
        if (activeSong && !activeSong.paused) return;
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = vinylAudioCtx.createOscillator();
        const g = vinylAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setTargetAtTime(freq, vinylAudioCtx.currentTime, 0.1);
        g.gain.setValueAtTime(0, vinylAudioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0.08, vinylAudioCtx.currentTime + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, vinylAudioCtx.currentTime + 1.2);
        osc.connect(g);
        g.connect(vinylAudioCtx.destination);
        osc.start();
        osc.stop(vinylAudioCtx.currentTime + 1.5);
        vinylNodes.push(osc);
        hubTimeout = setTimeout(playNextNote, 700);
    }
    playNextNote();
}

function stopHubMelody() {
    if (hubTimeout) clearTimeout(hubTimeout);
    vinylNodes.forEach(n => { try { n.stop(); } catch (e) { } });
    vinylNodes = [];
}

function showMusicSystem() {
    // 1. Force the Happy Birthday song to STOP
    if (typeof musicPlaying !== 'undefined') {
        musicPlaying = false;
        if (typeof loopTimeout !== 'undefined') clearTimeout(loopTimeout);
        if (typeof scheduledNodes !== 'undefined') {
            scheduledNodes.forEach(n => { try { n.stop(); } catch (e) { } });
            scheduledNodes = [];
        }
        const bar = document.getElementById('musicBar');
        if (bar) bar.classList.add('paused');
    }

    const cornerBtn = document.getElementById('musicCornerBtn');
    const overlay = document.getElementById('songsOverlay');
    const fireCanvas = document.getElementById('firework-canvas');

    // 2. Hide firework canvas immediately to avoid blocking clicks
    if (fireCanvas) fireCanvas.style.display = 'none';

    cornerBtn.style.display = 'flex';
    overlay.style.display = 'flex';
    setTimeout(() => overlay.classList.add('open'), 50);
}

function animateVisualizer() {
    if (!vinylPlaying) return;
    const bars = document.querySelectorAll('.vis-bar');
    bars.forEach(bar => {
        const h = 5 + Math.random() * 35;
        bar.style.height = h + 'px';
    });
    setTimeout(animateVisualizer, 100);
}
