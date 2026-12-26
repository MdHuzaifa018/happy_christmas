/* ==========================================================================
   HAPPY CHRISTMAS — CINEMATIC SANTA CLAUS ENGINE
   ========================================================================== */

(() => {
  const STORAGE_KEY = "christmas_gift_config_v3";
  const baseConfig = structuredClone(window.CHRISTMAS_CONFIG);

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return structuredClone(baseConfig);
      return { ...structuredClone(baseConfig), ...JSON.parse(saved) };
    } catch {
      return structuredClone(baseConfig);
    }
  }

  let config = loadConfig();

  const stageIds = [
    "stage-home",
    "stage-pull",
    "stage-banner",
    "stage-tree",
    "stage-gift",
    "stage-collage",
    "stage-door",
    "stage-rooms"
  ];
  let currentStageIdx = 0;
  let memoryIdx = 0;
  let likeCount = 1;
  let treeAnimId = null;

  // --------------------------------------------------------------------------
  // 1. FAIRY-LIGHT GARLAND & TOAST
  // --------------------------------------------------------------------------
  function buildFairyGarland() {
    const garland = document.getElementById("fairy-garland");
    if (!garland) return;
    const colors = ["gold", "red", "green", "warm"];
    const count = Math.max(12, Math.floor(window.innerWidth / 52));
    garland.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = `fairy-bulb ${colors[i % colors.length]}`;
      garland.appendChild(bulb);
    }
  }
  buildFairyGarland();

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("festive-toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
  }

  // --------------------------------------------------------------------------
  // 2. SNOW, SHOOTING STARS & SANTA STARDUST CANVAS
  // --------------------------------------------------------------------------
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  const santaFlyerEl = document.getElementById("santa-flyer");
  let snowflakes = [];
  let shootingStars = [];
  let santaSparkles = [];

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }

  function initSnow() {
    resizeSnow();
    const count = Math.min(115, Math.floor(window.innerWidth / 13));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: 1.2 + Math.random() * 3.1,
      vy: 0.5 + Math.random() * 1.25,
      vx: -0.35 + Math.random() * 0.7,
      alpha: 0.35 + Math.random() * 0.55
    }));
  }

  function maybeSpawnShootingStar() {
    if (Math.random() < 0.008 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * snowCanvas.width * 0.7,
        y: Math.random() * snowCanvas.height * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 2.5 + Math.random() * 2,
        life: 1
      });
    }
  }

  function tickSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

    // Snowflakes
    for (const f of snowflakes) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.012) * 0.3;
      if (f.y > snowCanvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = snowCanvas.width + 6;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      snowCtx.fill();
    }

    // Shooting stars
    maybeSpawnShootingStar();
    shootingStars = shootingStars.filter((s) => s.life > 0);
    for (const s of shootingStars) {
      snowCtx.save();
      snowCtx.globalAlpha = s.life;
      const grad = snowCtx.createLinearGradient(s.x, s.y, s.x - s.vx * 6, s.y - s.vy * 6);
      grad.addColorStop(0, "#fef08a");
      grad.addColorStop(1, "rgba(254, 240, 138, 0)");
      snowCtx.strokeStyle = grad;
      snowCtx.lineWidth = 2.2;
      snowCtx.beginPath();
      snowCtx.moveTo(s.x, s.y);
      snowCtx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6);
      snowCtx.stroke();
      snowCtx.restore();

      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.025;
    }

    // Golden Stardust Trail behind Flying Santa
    if (santaFlyerEl) {
      const rect = santaFlyerEl.getBoundingClientRect();
      if (rect.right > 0 && rect.left < snowCanvas.width) {
        for (let i = 0; i < 2; i++) {
          santaSparkles.push({
            x: rect.left + rect.width * 0.16 + (Math.random() - 0.5) * 16,
            y: rect.top + rect.height * 0.62 + (Math.random() - 0.5) * 14,
            vx: -1.2 - Math.random() * 1.4,
            vy: 0.3 + Math.random() * 0.9,
            r: 1.5 + Math.random() * 2.5,
            life: 1
          });
        }
      }
    }
    santaSparkles = santaSparkles.filter((sp) => sp.life > 0);
    for (const sp of santaSparkles) {
      snowCtx.save();
      snowCtx.globalAlpha = sp.life;
      snowCtx.fillStyle = sp.life > 0.5 ? "#fde047" : "#fef3c7";
      snowCtx.shadowColor = "#fbbf24";
      snowCtx.shadowBlur = 8;
      snowCtx.beginPath();
      snowCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      snowCtx.fill();
      snowCtx.restore();
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.028;
    }

    requestAnimationFrame(tickSnow);
  }

  window.addEventListener("resize", () => {
    resizeSnow();
    buildFairyGarland();
  });
  initSnow();
  tickSnow();

  // --------------------------------------------------------------------------
  // 3. LUSH POLYPHONIC CHRISTMAS SOUNDTRACK (Celesta + Warm Pads + Sleigh Bells)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let masterBus = null;
  let isMusicPlaying = false;
  let musicTimer = null;
  let customAudio = null;

  function ensureAudioEngine() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterBus = audioCtx.createGain();
      masterBus.gain.value = 0.72;

      // Warm Stereo/Concert Delay Reverb
      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const feedback = audioCtx.createGain();
      feedback.gain.value = 0.34;
      const wetFilter = audioCtx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.value = 2100;

      masterBus.connect(audioCtx.destination);
      masterBus.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function playCelestaNote(freq, durSec) {
    if (!freq) return;
    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = audioCtx.createGain();
    g2.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durSec + 0.35);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(masterBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durSec + 0.4);
    osc2.stop(now + durSec + 0.4);
  }

  function playWarmChord(freqs, durSec) {
    if (!freqs || !freqs.length) return;
    const now = audioCtx.currentTime;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 950;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durSec + 0.25);

    filter.connect(gain);
    gain.connect(masterBus);

    freqs.forEach((f) => {
      const osc = audioCtx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durSec + 0.3);
    });
  }

  function playSleighBell() {
    const now = audioCtx.currentTime;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.09);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 6800;
    bp.Q.value = 3.2;

    const gain = audioCtx.createGain();
    gain.gain.value = 0.075;

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(masterBus);
    noise.start(now);
  }

  // Lush "Jingle Bells" Chorus + Verse Arrangement (in C Major)
  const C_MAJ = [130.81, 261.63, 329.63, 392.0];
  const F_MAJ = [174.61, 261.63, 349.23, 440.0];
  const G_MAJ = [196.0, 293.66, 392.0, 493.88];
  const D_MIN = [146.83, 261.63, 349.23, 440.0];

  // [melodyHz, beats, chordArrayOrNull, bellBool]
  const CHRISTMAS_SCORE = [
    [659.25, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 2, null, true],
    [659.25, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 2, null, true],
    [659.25, 1, C_MAJ, true], [783.99, 1, null, false], [523.25, 1.5, null, true], [587.33, 0.5, null, false],
    [659.25, 4, C_MAJ, true],

    [698.46, 1, F_MAJ, true], [698.46, 1, null, false], [698.46, 1.5, null, true], [698.46, 0.5, null, false],
    [698.46, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 1, null, true], [659.25, 1, null, false],
    [659.25, 1, D_MIN, true], [587.33, 1, null, false], [587.33, 1, null, true], [659.25, 1, null, false],
    [587.33, 2, G_MAJ, true], [783.99, 2, null, true],

    [659.25, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 2, null, true],
    [659.25, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 2, null, true],
    [659.25, 1, C_MAJ, true], [783.99, 1, null, false], [523.25, 1.5, null, true], [587.33, 0.5, null, false],
    [659.25, 4, C_MAJ, true],

    [698.46, 1, F_MAJ, true], [698.46, 1, null, false], [698.46, 1.5, null, true], [698.46, 0.5, null, false],
    [698.46, 1, C_MAJ, true], [659.25, 1, null, false], [659.25, 1, null, true], [659.25, 1, null, false],
    [783.99, 1, G_MAJ, true], [783.99, 1, null, false], [698.46, 1, null, true], [587.33, 1, null, false],
    [523.25, 4, C_MAJ, true]
  ];

  const BEAT_MS = 270;

  function syncMusicUI() {
    const label = document.getElementById("music-toggle-label");
    const homeMusicBtn = document.getElementById("home-music-btn");
    const voiceBtn = document.getElementById("voice-play-btn");
    const eq = document.getElementById("eq-bars");
    label.textContent = isMusicPlaying ? "Song: Playing" : "Play Song";
    if (homeMusicBtn) homeMusicBtn.textContent = isMusicPlaying ? "🎵 Playing" : "🎵 Song";
    if (voiceBtn) voiceBtn.textContent = isMusicPlaying ? "❚❚" : "▶";
    if (eq) eq.classList.toggle("playing", isMusicPlaying);
  }

  function startSoundtrack() {
    if (config.voiceNoteUrl) {
      if (!customAudio) {
        customAudio = new Audio(config.voiceNoteUrl);
        customAudio.loop = true;
      }
      customAudio.play().catch(() => {});
      isMusicPlaying = true;
      syncMusicUI();
      return;
    }

    ensureAudioEngine();
    stopSoundtrack(false);
    isMusicPlaying = true;
    syncMusicUI();

    let stepIdx = 0;
    const progressEl = document.getElementById("voice-progress");

    function playStep() {
      if (!isMusicPlaying) return;
      const [melody, beats, chord, bell] = CHRISTMAS_SCORE[stepIdx];
      const durSec = (beats * BEAT_MS) / 1000;

      playCelestaNote(melody, durSec);
      if (chord) playWarmChord(chord, durSec * 2.5);
      if (bell) playSleighBell();

      if (progressEl) {
        progressEl.style.width = `${Math.round(((stepIdx + 1) / CHRISTMAS_SCORE.length) * 100)}%`;
      }

      stepIdx = (stepIdx + 1) % CHRISTMAS_SCORE.length;
      musicTimer = setTimeout(playStep, beats * BEAT_MS);
    }

    playStep();
  }

  function stopSoundtrack(updateUI = true) {
    isMusicPlaying = false;
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = null;
    if (customAudio) customAudio.pause();
    if (updateUI) syncMusicUI();
  }

  document.getElementById("music-toggle-btn").addEventListener("click", () => {
    if (isMusicPlaying) stopSoundtrack();
    else startSoundtrack();
  });

  // Clicking Santa Sleigh Flyer
  document.getElementById("santa-flyer").addEventListener("click", () => {
    ensureAudioEngine();
    playSleighBell();
    setTimeout(playSleighBell, 140);
    launchConfetti();
    showToast("🎅 Ho Ho Ho! Santa wishes you a Magical Christmas!");
  });

  // --------------------------------------------------------------------------
  // 4. VIDEO AUTO-PLAY MODE & STAGE NAVIGATION
  // --------------------------------------------------------------------------
  let videoModeActive = false;
  let videoTimer = null;
  const autoplayBtn = document.getElementById("autoplay-btn");
  const autoplayLabel = document.getElementById("autoplay-label");

  function stopVideoMode() {
    videoModeActive = false;
    clearTimeout(videoTimer);
    autoplayBtn.classList.remove("active-mode");
    autoplayLabel.textContent = "Video Mode";
  }

  autoplayBtn.addEventListener("click", () => {
    if (videoModeActive) {
      stopVideoMode();
      return;
    }
    videoModeActive = true;
    autoplayBtn.classList.add("active-mode");
    autoplayLabel.textContent = "Playing Reel...";
    if (!isMusicPlaying) startSoundtrack();
    runVideoStep();
  });

  function runVideoStep() {
    if (!videoModeActive) return;
    if (currentStageIdx === 0) {
      goToStage(1);
      videoTimer = setTimeout(() => runVideoStep(), 900);
    } else if (currentStageIdx === 1) {
      triggerPullUnlock();
    } else if (currentStageIdx === 2) {
      videoTimer = setTimeout(() => { goToStage(3); runVideoStep(); }, 3400);
    } else if (currentStageIdx === 3) {
      videoTimer = setTimeout(() => { goToStage(4); runVideoStep(); }, 4200);
    } else if (currentStageIdx === 4) {
      videoTimer = setTimeout(() => {
        document.getElementById("gift-box-btn").click();
        videoTimer = setTimeout(() => runVideoStep(), 1300);
      }, 1800);
    } else if (currentStageIdx === 5) {
      videoTimer = setTimeout(() => { goToStage(6); runVideoStep(); }, 3600);
    } else if (currentStageIdx === 6) {
      videoTimer = setTimeout(() => {
        document.getElementById("wonderland-door").click();
        stopVideoMode();
      }, 1800);
    }
  }

  function goToStage(index) {
    currentStageIdx = index;
    stageIds.forEach((id, i) => {
      document.getElementById(id).classList.toggle("active", i === index);
    });

    const floating = document.getElementById("floating-controls");
    if (floating) floating.classList.toggle("hidden", index === 0);

    if (stageIds[index] === "stage-tree") {
      animateChristmasTree();
    }
    if (stageIds[index] === "stage-rooms") {
      initScratchCard();
    }
  }

  // Home Page (Aurora Christmas) Controls & Navigation
  document.getElementById("home-start-btn").addEventListener("click", () => {
    if (!isMusicPlaying) startSoundtrack();
    goToStage(1);
  });

  document.getElementById("home-video-btn").addEventListener("click", () => {
    autoplayBtn.click();
  });

  document.getElementById("home-gift-btn").addEventListener("click", () => {
    if (!isMusicPlaying) startSoundtrack();
    goToStage(4);
  });

  document.getElementById("home-music-btn").addEventListener("click", () => {
    if (isMusicPlaying) stopSoundtrack();
    else startSoundtrack();
  });

  document.getElementById("home-customize-btn").addEventListener("click", () => {
    document.getElementById("customize-btn").click();
  });

  document.getElementById("home-btn").addEventListener("click", () => {
    stopVideoMode();
    goToStage(0);
  });

  document.querySelectorAll("[data-jump-stage]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      goToStage(Number(link.dataset.jumpStage));
    });
  });

  document.querySelectorAll("[data-jump-room]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      goToStage(7);
      showRoom(Number(link.dataset.jumpRoom));
    });
  });

  // --------------------------------------------------------------------------
  // 5. POLAROID ARTWORK (Santa Sleigh Photo + Painterly SVGs)
  // --------------------------------------------------------------------------
  function getMemoryMedia(theme) {
    if (theme === "lights") {
      return `<img src="assets/santa-sleigh.jpg" alt="Santa Claus flying across the starry Christmas sky" />`;
    }
    const scenes = {
      cocoa: `
        <svg viewBox="0 0 240 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="fireGlow" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#7c2d12"/>
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="url(#fireGlow)"/>
          <ellipse cx="120" cy="152" rx="78" ry="14" fill="#451a03" fill-opacity="0.35"/>
          <rect x="82" y="76" width="76" height="68" rx="14" fill="#b91c1c"/>
          <path d="M158 90 C178 90 178 126 158 126" stroke="#b91c1c" stroke-width="10" fill="none"/>
          <ellipse cx="120" cy="78" rx="38" ry="10" fill="#451a03"/>
          <circle cx="108" cy="76" r="7" fill="#fffbeb"/><circle cx="124" cy="74" r="6" fill="#fffbeb"/>
          <circle cx="136" cy="77" r="5" fill="#fffbeb"/>
          <path d="M105 55 Q98 42 108 30" stroke="#fef3c7" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M126 52 Q132 38 122 26" stroke="#fef3c7" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        </svg>`,
      tree: `
        <svg viewBox="0 0 240 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="240" height="180" fill="#132a1e"/>
          <rect x="110" y="138" width="20" height="26" fill="#78350f"/>
          <polygon points="120,24 72,82 168,82" fill="#15803d"/>
          <polygon points="120,54 58,116 182,116" fill="#166534"/>
          <polygon points="120,86 46,144 194,144" fill="#14532d"/>
          <polygon points="120,14 124,24 134,24 126,30 129,40 120,34 111,40 114,30 106,24 116,24" fill="#fde047"/>
          <circle cx="105" cy="72" r="5" fill="#ef4444"/><circle cx="140" cy="98" r="5" fill="#fbbf24"/>
          <circle cx="92" cy="122" r="5" fill="#f87171"/><circle cx="152" cy="128" r="5" fill="#38bdf8"/>
        </svg>`,
      stars: `
        <svg viewBox="0 0 240 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="240" height="180" fill="#0f172a"/>
          <circle cx="185" cy="44" r="18" fill="#fef3c7"/>
          <circle cx="192" cy="40" r="16" fill="#0f172a"/>
          <circle cx="45" cy="36" r="2" fill="#fde68a"/><circle cx="90" cy="28" r="2.5" fill="#fff"/>
          <circle cx="135" cy="52" r="2" fill="#fde68a"/><circle cx="65" cy="75" r="1.8" fill="#fff"/>
          <path d="M0 140 Q70 118 140 138 T240 132 L240 180 L0 180 Z" fill="#e2e8f0"/>
          <path d="M0 155 Q110 135 240 158 L240 180 L0 180 Z" fill="#f8fafc"/>
        </svg>`
    };
    return scenes[theme] || scenes.tree;
  }

  // --------------------------------------------------------------------------
  // 6. APPLY CONFIG TO DOM
  // --------------------------------------------------------------------------
  function applyConfigToDOM() {
    document.getElementById("pull-eyebrow").textContent = config.heroSubtitle;
    document.getElementById("reveal-quote").textContent = config.pullRevealQuote;
    document.getElementById("reveal-sub").textContent = config.pullRevealSub;
    document.getElementById("banner-title").textContent = config.mainTitle;
    document.getElementById("tree-title").textContent = config.treeMessageTitle;
    document.getElementById("tree-body").textContent = config.treeMessageBody;
    document.getElementById("gift-for-label").textContent =
      config.recipientName && config.recipientName !== "You"
        ? `For you, ${config.recipientName}`
        : config.giftLabel;

    document.getElementById("collage-heading").textContent = config.collageHeading;
    document.getElementById("collage-subheading").textContent = config.collageSubheading;
    document.getElementById("collage-built-by").textContent =
      `See what ${config.senderName} built for you`;

    document.getElementById("door-title").textContent =
      `${config.senderName} ${config.doorTitlePrefix}`;
    document.getElementById("door-prompt").textContent =
      config.recipientName && config.recipientName !== "You"
        ? `${config.doorPrompt}, ${config.recipientName}`
        : config.doorPrompt;

    const fan = document.getElementById("polaroid-fan");
    fan.innerHTML = "";
    const rotations = [-6, 3, -3, 5];
    config.memories.forEach((mem, i) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.style.setProperty("--rot", `${rotations[i % rotations.length]}deg`);
      card.innerHTML = `
        <div class="polaroid-thumb">${getMemoryMedia(mem.theme)}</div>
        <p class="polaroid-caption">${mem.title}</p>
      `;
      fan.appendChild(card);
    });

    document.getElementById("scratch-heading").textContent = config.scratchSecret.heading;
    document.getElementById("scratch-instruction").textContent = config.scratchSecret.instruction;
    document.getElementById("scratch-secret-title").textContent = config.scratchSecret.hiddenTitle;
    document.getElementById("scratch-secret-note").textContent = config.scratchSecret.hiddenNote;

    renderFeaturedMemory();

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    const greetP = document.createElement("p");
    greetP.textContent =
      config.recipientName && config.recipientName !== "You"
        ? `Dear ${config.recipientName},`
        : config.letter.greeting;
    letterBody.appendChild(greetP);

    config.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });

    document.getElementById("letter-signoff").textContent =
      `${config.letter.signOff} ${config.senderName}`;
    document.getElementById("voice-label").textContent = config.voiceNoteUrl
      ? "Play Custom Christmas Song"
      : "Play Christmas Soundtrack";

    renderPromises();
  }

  // --------------------------------------------------------------------------
  // 7. STAGE 1: PULL-TO-UNLOCK ORNAMENT
  // --------------------------------------------------------------------------
  const ornamentBtn = document.getElementById("christmas-ornament");
  const ornamentString = document.getElementById("ornament-string");
  const pullReveal = document.getElementById("pull-reveal-text");
  const pullCue = document.getElementById("pull-cue");

  let isDragging = false;
  let startY = 0;
  let dragOffset = 0;
  let unlocked = false;

  function triggerPullUnlock() {
    if (unlocked) return;
    unlocked = true;
    if (!isMusicPlaying) startSoundtrack();
    ornamentString.style.height = "54px";
    ornamentBtn.style.transform = "scale(1.12)";
    pullCue.classList.add("hidden");
    pullReveal.classList.remove("hidden");

    setTimeout(() => {
      goToStage(2);
      if (videoModeActive) runVideoStep();
    }, 1800);
  }

  ornamentBtn.addEventListener("pointerdown", (e) => {
    if (unlocked) return;
    isDragging = true;
    startY = e.clientY;
    dragOffset = 0;
    ornamentBtn.setPointerCapture(e.pointerId);
  });

  ornamentBtn.addEventListener("pointermove", (e) => {
    if (!isDragging || unlocked) return;
    dragOffset = Math.max(0, Math.min(90, e.clientY - startY));
    ornamentString.style.height = `${54 + dragOffset}px`;
    ornamentBtn.style.transform = `translateY(${dragOffset * 0.45}px)`;
  });

  ornamentBtn.addEventListener("pointerup", () => {
    if (!isDragging || unlocked) return;
    isDragging = false;
    if (dragOffset > 35 || dragOffset < 6) {
      triggerPullUnlock();
    } else {
      ornamentString.style.height = "54px";
      ornamentBtn.style.transform = "";
    }
  });

  document.getElementById("banner-next-btn").addEventListener("click", () => {
    goToStage(3);
  });

  // --------------------------------------------------------------------------
  // 8. STAGE 3: ANIMATED GROWING CHRISTMAS TREE WITH TWINKLING LIGHTS
  // --------------------------------------------------------------------------
  function animateChristmasTree() {
    if (treeAnimId) cancelAnimationFrame(treeAnimId);

    const canvas = document.getElementById("tree-canvas");
    const ctx = canvas.getContext("2d");
    const nextBtn = document.getElementById("tree-next-btn");
    nextBtn.classList.add("hidden");

    const cx = canvas.width / 2;
    const baseY = canvas.height - 44;
    let frame = 0;
    const growFrames = 105;

    const lights = [
      { x: cx - 32, y: 195, color: "#ef4444", phase: 0 },
      { x: cx + 28, y: 215, color: "#fde047", phase: 1.2 },
      { x: cx - 56, y: 270, color: "#38bdf8", phase: 2.1 },
      { x: cx + 52, y: 285, color: "#f87171", phase: 0.7 },
      { x: cx - 10, y: 255, color: "#fde047", phase: 3.1 },
      { x: cx - 84, y: 355, color: "#fde047", phase: 1.7 },
      { x: cx + 78, y: 345, color: "#ef4444", phase: 2.6 },
      { x: cx + 14, y: 365, color: "#4ade80", phase: 0.4 },
      { x: cx - 44, y: 400, color: "#f472b6", phase: 2.9 },
      { x: cx + 48, y: 408, color: "#38bdf8", phase: 1.1 }
    ];

    function drawStar(x, y, r, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "#fef08a";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const ang = (Math.PI / 5) * i - Math.PI / 2;
        ctx.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function render() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const p = Math.min(1, frame / growFrames);

      // Snow ground mound
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 10, 170 * Math.min(1, p * 2), 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      const trunkP = Math.min(1, p * 3.5);
      ctx.fillStyle = "#6d3b1a";
      ctx.fillRect(cx - 18, baseY - 72 * trunkP, 36, 72 * trunkP);

      // 3 Pine Tiers
      const tiers = [
        { topY: 255, botY: 425, halfW: 162, color: "#14532d", delay: 0.18 },
        { topY: 170, botY: 325, halfW: 126, color: "#166534", delay: 0.36 },
        { topY: 92, botY: 232, halfW: 88, color: "#15803d", delay: 0.54 }
      ];

      tiers.forEach((t) => {
        const tp = Math.max(0, Math.min(1, (p - t.delay) / 0.34));
        if (tp <= 0) return;
        ctx.save();
        ctx.globalAlpha = tp;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(cx, t.topY);
        ctx.lineTo(cx - t.halfW * tp, t.botY);
        ctx.lineTo(cx + t.halfW * tp, t.botY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Presents under tree
      if (p > 0.65) {
        const gp = Math.min(1, (p - 0.65) / 0.25);
        ctx.save();
        ctx.globalAlpha = gp;
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(cx - 96, baseY - 28, 36, 28);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(cx - 81, baseY - 28, 6, 28);

        ctx.fillStyle = "#2563eb";
        ctx.fillRect(cx + 58, baseY - 24, 34, 24);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(cx + 72, baseY - 24, 6, 24);
        ctx.restore();
      }

      // Twinkling Fairy Lights
      if (p > 0.72) {
        const op = Math.min(1, (p - 0.72) / 0.2);
        lights.forEach((o) => {
          const pulse = 0.65 + 0.35 * Math.sin(frame * 0.08 + o.phase);
          ctx.save();
          ctx.globalAlpha = op * pulse;
          ctx.fillStyle = o.color;
          ctx.shadowColor = o.color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(o.x, o.y, 7.5 * op, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Top Star
      if (p > 0.85) {
        const sp = Math.min(1, (p - 0.85) / 0.15);
        const starPulse = 1 + 0.08 * Math.sin(frame * 0.07);
        drawStar(cx, 80, 20 * sp * starPulse, sp);
      }

      if (frame === growFrames) {
        nextBtn.classList.remove("hidden");
      }

      if (currentStageIdx === 3) {
        treeAnimId = requestAnimationFrame(render);
      }
    }

    treeAnimId = requestAnimationFrame(render);
  }

  document.getElementById("tree-next-btn").addEventListener("click", () => {
    goToStage(4);
  });

  // --------------------------------------------------------------------------
  // 9. STAGE 4: GIFT BOX + CONFETTI BURST
  // --------------------------------------------------------------------------
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#ef4444", "#fde047", "#22c55e", "#fffbeb", "#f472b6"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width / 2,
      y: canvas.height / 2 - 20,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.85) * 16,
      size: 5 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.life -= 0.014;
        if (p.life > 0) {
          alive = true;
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
        }
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  const giftBoxBtn = document.getElementById("gift-box-btn");
  giftBoxBtn.addEventListener("click", () => {
    giftBoxBtn.classList.add("opened");
    ensureAudioEngine();
    playSleighBell();
    launchConfetti();
    setTimeout(() => goToStage(5), 1100);
  });

  // --------------------------------------------------------------------------
  // 10. STAGE 5 -> 6 -> 7: COLLAGE TO DOOR TO ROOMS
  // --------------------------------------------------------------------------
  document.getElementById("collage-next-btn").addEventListener("click", () => {
    goToStage(6);
  });

  const doorBtn = document.getElementById("wonderland-door");
  doorBtn.addEventListener("click", () => {
    doorBtn.classList.add("open");
    setTimeout(() => {
      goToStage(7);
      showRoom(0);
    }, 950);
  });

  // --------------------------------------------------------------------------
  // 11. STAGE 7: THE 4 INTERACTIVE ROOMS
  // --------------------------------------------------------------------------
  function showRoom(idx) {
    document.querySelectorAll(".room-panel").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });
    document.querySelectorAll(".room-dot").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });
    document.getElementById("room-counter").textContent = `Room ${idx + 1} of 4`;
  }

  document.querySelectorAll(".room-dot").forEach((dot) => {
    dot.addEventListener("click", () => showRoom(Number(dot.dataset.room)));
  });

  document.querySelectorAll(".next-room-btn").forEach((btn) => {
    btn.addEventListener("click", () => showRoom(Number(btn.dataset.next)));
  });

  // Room 1: Scratch-off Canvas
  let scratchInitialized = false;
  function initScratchCard() {
    if (scratchInitialized) return;
    scratchInitialized = true;

    const canvas = document.getElementById("scratch-canvas");
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#d4af37");
    grad.addColorStop(0.5, "#f3e5ab");
    grad.addColorStop(1, "#b48828");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(120, 53, 15, 0.78)";
    ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🎅 Scratch to reveal ❄", canvas.width / 2, canvas.height / 2 + 6);

    let scratching = false;
    function scratchAt(e) {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    canvas.addEventListener("pointerdown", (e) => {
      scratching = true;
      canvas.setPointerCapture(e.pointerId);
      scratchAt(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (scratching) scratchAt(e);
    });
    canvas.addEventListener("pointerup", () => { scratching = false; });

    document.getElementById("scratch-reveal-btn").addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  }

  // Room 2: Featured Memory Carousel
  function renderFeaturedMemory() {
    const mem = config.memories[memoryIdx % config.memories.length];
    document.getElementById("featured-art").innerHTML = getMemoryMedia(mem.theme);
    document.getElementById("featured-date").textContent = mem.date;
    document.getElementById("featured-title").textContent = mem.title;
    document.getElementById("featured-caption").textContent = mem.caption;
  }

  document.getElementById("like-memory-btn").addEventListener("click", () => {
    likeCount++;
    document.getElementById("like-count").textContent = likeCount;
  });

  document.getElementById("prev-memory-btn").addEventListener("click", () => {
    memoryIdx = (memoryIdx - 1 + config.memories.length) % config.memories.length;
    renderFeaturedMemory();
  });

  document.getElementById("next-memory-btn").addEventListener("click", () => {
    memoryIdx = (memoryIdx + 1) % config.memories.length;
    renderFeaturedMemory();
  });

  // Room 3: Envelope + Soundtrack Player
  document.getElementById("open-envelope-btn").addEventListener("click", () => {
    document.getElementById("envelope-wrap").classList.add("hidden");
    document.getElementById("envelope-hint").classList.add("hidden");
    document.getElementById("opened-letter").classList.remove("hidden");
  });

  document.getElementById("voice-play-btn").addEventListener("click", () => {
    if (isMusicPlaying) stopSoundtrack();
    else startSoundtrack();
  });

  // Room 4: Promises Checklist
  const sealBtn = document.getElementById("seal-promises-btn");

  function renderPromises() {
    const list = document.getElementById("promises-list");
    list.innerHTML = "";
    config.promises.forEach((text) => {
      const li = document.createElement("li");
      li.className = "promise-item";
      li.innerHTML = `
        <label>
          <input type="checkbox" class="promise-check" />
          <span>${text}</span>
        </label>
      `;
      list.appendChild(li);
    });
    updateSealButton();
  }

  function updateSealButton() {
    const checks = document.querySelectorAll(".promise-check");
    const checkedCount = Array.from(checks).filter((c) => c.checked).length;
    sealBtn.textContent = `Lock in our goals (${checkedCount}/${checks.length})`;
    sealBtn.disabled = checkedCount === 0;
  }

  document.getElementById("promises-list").addEventListener("change", updateSealButton);

  sealBtn.addEventListener("click", () => {
    document.getElementById("sealed-stamp").classList.remove("hidden");
    document.getElementById("final-celebration").classList.remove("hidden");
    sealBtn.disabled = true;
    ensureAudioEngine();
    playSleighBell();
    launchConfetti();
  });

  document.getElementById("replay-btn").addEventListener("click", () => {
    unlocked = false;
    stopVideoMode();
    pullCue.classList.remove("hidden");
    pullReveal.classList.add("hidden");
    ornamentBtn.style.transform = "";
    giftBoxBtn.classList.remove("opened");
    doorBtn.classList.remove("open");
    document.getElementById("sealed-stamp").classList.add("hidden");
    document.getElementById("final-celebration").classList.add("hidden");
    document.getElementById("envelope-wrap").classList.remove("hidden");
    document.getElementById("envelope-hint").classList.remove("hidden");
    document.getElementById("opened-letter").classList.add("hidden");
    scratchInitialized = false;
    renderPromises();
    goToStage(0);
  });

  // --------------------------------------------------------------------------
  // 12. CUSTOMIZER MODAL
  // --------------------------------------------------------------------------
  const modal = document.getElementById("customize-modal");
  document.getElementById("customize-btn").addEventListener("click", () => {
    document.getElementById("input-recipient").value = config.recipientName;
    document.getElementById("input-sender").value = config.senderName;
    document.getElementById("input-greeting").value = config.mainTitle;
    document.getElementById("input-song-url").value = config.voiceNoteUrl || "";
    document.getElementById("input-letter").value = config.letter.paragraphs.join("\n\n");
    document.getElementById("input-promises").value = config.promises.join("\n");
    modal.classList.remove("hidden");
  });

  document.getElementById("close-modal-btn").addEventListener("click", () => modal.classList.add("hidden"));

  document.getElementById("reset-config-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    config = structuredClone(baseConfig);
    applyConfigToDOM();
    modal.classList.add("hidden");
  });

  document.getElementById("customize-form").addEventListener("submit", (e) => {
    e.preventDefault();
    config.recipientName = document.getElementById("input-recipient").value.trim() || "You";
    config.senderName = document.getElementById("input-sender").value.trim() || "Me";
    config.mainTitle = document.getElementById("input-greeting").value.trim() || "Happy Christmas";
    config.voiceNoteUrl = document.getElementById("input-song-url").value.trim();

    if (customAudio) {
      customAudio.pause();
      customAudio = null;
    }

    const paras = document
      .getElementById("input-letter")
      .value.split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (paras.length) config.letter.paragraphs = paras;

    const promises = document
      .getElementById("input-promises")
      .value.split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (promises.length) config.promises = promises;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    applyConfigToDOM();
    modal.classList.add("hidden");
    showToast("✨ Saved! Your Christmas gift is updated.");
  });

  applyConfigToDOM();
  syncMusicUI();
})();
