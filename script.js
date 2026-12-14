(() => {
  const CFG = window.CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scenes = Array.from(document.querySelectorAll(".scene"));
  const dotsContainer = document.getElementById("progress-dots");
  let currentScene = 0;

  // Build progress dots
  scenes.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "dot" + (idx === 0 ? " is-active" : "");
    dotsContainer.appendChild(dot);
  });

  function updateDots(index) {
    const dots = dotsContainer.querySelectorAll(".dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === index);
      dot.classList.toggle("is-done", idx < index);
    });
  }

  function goToScene(index) {
    if (index < 0 || index >= scenes.length) return;
    scenes[currentScene].classList.remove("is-active");
    currentScene = index;
    const nextEl = scenes[currentScene];
    nextEl.classList.add("is-active");
    if (nextEl.classList.contains("scene-scroll")) {
      nextEl.scrollTop = 0;
    }
    updateDots(currentScene);

    if (currentScene === 1) startGreeting();
    if (currentScene === 2) revealMemoryCardsFallback();
    if (currentScene === 5) startLetterScene();
  }

  document.querySelectorAll(".next-scene-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.next);
      goToScene(target);
    });
  });

  // =========================================================
  // 1. BACKGROUND FLOATING HEARTS & SPARKLES CANVAS
  // =========================================================
  const bgCanvas = document.getElementById("bg-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  let bgParticles = [];

  function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }

  function initBgParticles() {
    const count = prefersReducedMotion ? 10 : window.innerWidth < 600 ? 28 : 42;
    const symbols = ["💖", "✨", "🌸", "💕", "🤍"];
    bgParticles = Array.from({ length: count }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      size: 10 + Math.random() * 12,
      speedY: 0.35 + Math.random() * 0.75,
      drift: (Math.random() - 0.5) * 0.45,
      alpha: 0.25 + Math.random() * 0.45,
      symbol: symbols[Math.floor(Math.random() * symbols.length)]
    }));
  }

  function animateBg() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    for (const p of bgParticles) {
      bgCtx.save();
      bgCtx.globalAlpha = p.alpha;
      bgCtx.font = `${p.size}px serif`;
      bgCtx.fillText(p.symbol, p.x, p.y);
      bgCtx.restore();

      if (!prefersReducedMotion) {
        p.y -= p.speedY;
        p.x += p.drift;
        if (p.y < -24) {
          p.y = bgCanvas.height + 20;
          p.x = Math.random() * bgCanvas.width;
        }
        if (p.x < -20) p.x = bgCanvas.width + 15;
        if (p.x > bgCanvas.width + 20) p.x = -15;
      }
    }
    requestAnimationFrame(animateBg);
  }

  resizeBgCanvas();
  initBgParticles();
  animateBg();
  window.addEventListener("resize", () => {
    resizeBgCanvas();
    initBgParticles();
  });

  // =========================================================
  // 2. MUSIC PLAYER (with 2s fade-in + Spotify/YouTube fallback)
  // =========================================================
  const audio = document.getElementById("bg-audio");
  const musicBtn = document.getElementById("music-btn");
  const musicFallback = document.getElementById("music-fallback");
  const musicFbClose = document.getElementById("music-fb-close");
  const musicFbLinks = document.getElementById("music-fb-links");
  const musicFbTitle = document.getElementById("music-fb-title");

  let audioFailed = false;
  let isPlaying = false;
  let userPaused = false;
  let playPending = false;
  let fadeTimer = null;

  const unlockEvents = ["pointerdown", "touchend", "keydown", "click"];

  function removeUnlockListeners() {
    unlockEvents.forEach((evt) => {
      document.removeEventListener(evt, onFirstInteraction, { capture: true });
    });
  }

  function onFirstInteraction(e) {
    if (e.target && e.target.closest && e.target.closest("#music-btn")) return;
    tryAutoplay();
  }

  if (CFG.music) {
    audio.src = CFG.music.src || "";
    musicFbTitle.textContent = `${CFG.music.title || "One Only – Pamungkas"} 🎶`;
    musicBtn.title = CFG.music.title || "One Only – Pamungkas";

    const links = [];
    if (CFG.music.spotifyTrackId) {
      links.push({
        label: "🎧 Putar di Spotify",
        href: `https://open.spotify.com/track/${CFG.music.spotifyTrackId}`
      });
    } else if (CFG.music.spotifySearchUrl) {
      links.push({
        label: "🎧 Cari di Spotify",
        href: CFG.music.spotifySearchUrl
      });
    }
    if (CFG.music.youtubeUrl) {
      links.push({
        label: "▶️ Putar di YouTube",
        href: CFG.music.youtubeUrl
      });
    }

    links.forEach((item) => {
      const a = document.createElement("a");
      a.className = "music-fb-link";
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.label;
      musicFbLinks.appendChild(a);
    });
  }

  audio.addEventListener("error", () => {
    audioFailed = true;
    isPlaying = false;
    musicBtn.classList.remove("is-playing");
  });

  function fadeInAudio() {
    clearInterval(fadeTimer);
    audio.volume = 0;
    const step = 0.05;
    const interval = 2000 * step; // 2 seconds total
    fadeTimer = setInterval(() => {
      if (audio.paused) {
        clearInterval(fadeTimer);
        return;
      }
      const nextVol = Math.min(0.85, audio.volume + step);
      audio.volume = nextVol;
      if (nextVol >= 0.85) clearInterval(fadeTimer);
    }, interval);
  }

  function startMusic(showFallbackOnFail = false) {
    if (audioFailed) {
      if (showFallbackOnFail) musicFallback.classList.toggle("is-hidden");
      return;
    }
    if (isPlaying || playPending) return;
    playPending = true;
    audio.play()
      .then(() => {
        playPending = false;
        isPlaying = true;
        musicBtn.classList.add("is-playing");
        removeUnlockListeners();
        fadeInAudio();
      })
      .catch((err) => {
        playPending = false;
        isPlaying = false;
        musicBtn.classList.remove("is-playing");
        if (err && err.name === "NotSupportedError") {
          audioFailed = true;
          removeUnlockListeners();
          if (showFallbackOnFail) musicFallback.classList.remove("is-hidden");
        }
      });
  }

  function tryAutoplay() {
    if (audioFailed || isPlaying || userPaused) return;
    startMusic(false);
  }

  function pauseMusic() {
    clearInterval(fadeTimer);
    audio.pause();
    isPlaying = false;
    musicBtn.classList.remove("is-playing");
  }

  musicBtn.addEventListener("click", () => {
    if (audioFailed) {
      musicFallback.classList.toggle("is-hidden");
      return;
    }
    if (isPlaying) {
      userPaused = true;
      pauseMusic();
    } else {
      userPaused = false;
      startMusic(true);
    }
  });

  musicFbClose.addEventListener("click", () => {
    musicFallback.classList.add("is-hidden");
  });

  unlockEvents.forEach((evt) => {
    document.addEventListener(evt, onFirstInteraction, { capture: true, passive: true });
  });
  tryAutoplay();

  // =========================================================
  // 3. SCENE 1: GIFT INTRO
  // =========================================================
  const openGiftBtn = document.getElementById("open-gift-btn");
  const giftBurst = document.getElementById("gift-burst");
  let giftOpened = false;

  openGiftBtn.addEventListener("click", () => {
    if (giftOpened) return;
    giftOpened = true;
    openGiftBtn.classList.add("is-opened");
    if (!isPlaying && !userPaused) {
      startMusic(false);
    }

    // Burst hearts
    const burstEmojis = ["💖", "💌", "✨", "🌸", "💕", "🎉"];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement("span");
      span.className = "burst-particle";
      span.textContent = burstEmojis[i % burstEmojis.length];
      const angle = (Math.PI * 2 * i) / 16;
      const dist = 70 + Math.random() * 85;
      span.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
      span.style.setProperty("--by", `${Math.sin(angle) * dist - 20}px`);
      giftBurst.appendChild(span);
    }

    setTimeout(() => goToScene(1), 820);
  });

  // =========================================================
  // 4. SCENE 2: GREETING TYPEWRITER
  // =========================================================
  let greetingStarted = false;

  function typeText(el, text, speed = 28) {
    return new Promise((resolve) => {
      if (prefersReducedMotion) {
        el.textContent = text;
        resolve();
        return;
      }
      el.textContent = "";
      let i = 0;
      const timer = setInterval(() => {
        el.textContent += text.charAt(i);
        i++;
        if (i >= text.length) {
          clearInterval(timer);
          resolve();
        }
      }, speed);
    });
  }

  async function startGreeting() {
    if (greetingStarted) return;
    greetingStarted = true;
    const lines = CFG.greetingLines || [];
    const l1 = document.getElementById("greet-line-1");
    const l2 = document.getElementById("greet-line-2");
    const l3 = document.getElementById("greet-line-3");
    if (lines[0]) await typeText(l1, lines[0], 40);
    if (lines[1]) await typeText(l2, lines[1], 24);
    if (lines[2]) await typeText(l3, lines[2], 22);
  }

  // =========================================================
  // 5. SCENE 3: MEMORY CARDS & INTERACTIONS
  // =========================================================
  const memoriesList = document.getElementById("memories-list");
  const memoryScene = document.getElementById("scene-memories");

  function buildInteractionMarkup(type) {
    switch (type) {
      case "tissue":
        return `
          <div class="memory-interactive">
            <button type="button" class="mini-btn" data-action="tissue">Tap tisu 🧻</button>
            <span class="tissue-pop" aria-hidden="true">🧻</span>
            <p class="inter-caption"></p>
          </div>`;
      case "jenius":
        return `
          <div class="memory-interactive">
            <div class="jenius-pair">
              <button type="button" class="jenius-card" data-action="jenius">💳 Kartu Riyan</button>
              <button type="button" class="jenius-card" data-action="jenius">💳 Kartu Faza</button>
            </div>
            <p class="inter-caption"></p>
          </div>`;
      case "wink":
        return `
          <div class="memory-interactive">
            <button type="button" class="mini-btn" data-action="wink">Kedipin nenek 😉</button>
            <span class="wink-eye" aria-hidden="true">👀</span>
            <p class="inter-caption"></p>
          </div>`;
      case "waves":
        return `
          <div class="memory-interactive">
            <span class="wave-strip" aria-hidden="true">🌊🌊🌊🏖️🌊</span>
          </div>`;
      case "rain":
        return `
          <div class="memory-interactive">
            <button type="button" class="mini-btn" data-action="rain">Beli jas hujan di Indomaret 🧥</button>
            <span class="weather-badge" aria-hidden="true">🌧️</span>
            <p class="inter-caption"></p>
          </div>`;
      case "grill":
        return `
          <div class="memory-interactive">
            <div class="grill-row" aria-hidden="true">
              <span>🍖🔥</span>
              <span class="note-float">🎵</span>
              <span class="note-float">🎶</span>
              <span style="font-size:0.82rem;color:#be123c;font-weight:600;">One Only – Pamungkas</span>
            </div>
          </div>`;
      case "monas":
        return `
          <div class="memory-interactive">
            <div class="sparkle-row" aria-hidden="true">✨ 🗼 🚗 ✨</div>
          </div>`;
      case "sunrise":
        return `
          <div class="memory-interactive">
            <div class="sunrise-scene" aria-hidden="true">
              <div class="sun-orb"></div>
              <span class="mtn-label">⛰️</span>
              <span class="mtn-label">🏔️</span>
              <span class="mtn-label">⛰️</span>
            </div>
          </div>`;
      default:
        return "";
    }
  }

  function renderMemories() {
    const list = CFG.memories || [];
    list.forEach((m) => {
      const card = document.createElement("article");
      card.className = "memory-card glass-card";
      card.innerHTML = `
        <div class="memory-head">
          <div class="memory-emoji" aria-hidden="true">${m.emoji || "💖"}</div>
          <div>
            <div class="memory-place">${m.place || ""}</div>
            <h3 class="memory-title">${m.title || ""}</h3>
          </div>
        </div>
        <p class="memory-text">${m.text || ""}</p>
        ${buildInteractionMarkup(m.interaction)}
      `;

      // Add CSS rain overlay for the Jember rain card
      if (m.interaction === "rain") {
        const rainLayer = document.createElement("div");
        rainLayer.className = "rain-overlay";
        for (let i = 0; i < 16; i++) {
          const drop = document.createElement("span");
          drop.className = "rain-drop";
          drop.style.left = `${(i * 6.5) % 98}%`;
          drop.style.animationDelay = `${(i * 0.13) % 0.9}s`;
          rainLayer.appendChild(drop);
        }
        card.appendChild(rainLayer);
      }

      memoriesList.appendChild(card);
    });
  }

  renderMemories();

  // Memory card interactions
  memoriesList.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;
    const action = trigger.dataset.action;
    const card = trigger.closest(".memory-card");
    const caption = card.querySelector(".inter-caption");

    if (action === "tissue") {
      const pop = card.querySelector(".tissue-pop");
      pop.classList.remove("popped");
      void pop.offsetWidth;
      pop.classList.add("popped");
      caption.textContent = "Tisu siap! Bekal wajib di Stasiun Waru wkwk 🧻";
    } else if (action === "jenius") {
      const cards = card.querySelectorAll(".jenius-card");
      cards.forEach((c) => {
        c.classList.toggle("is-twin");
        c.textContent = c.classList.contains("is-twin") ? "💙 Jenius Kembar!" : "💳 Tap lagi";
      });
      caption.textContent = "Kembar kayak kita dulu 🥹";
    } else if (action === "wink") {
      const eye = card.querySelector(".wink-eye");
      eye.classList.add("winking");
      setTimeout(() => eye.classList.remove("winking"), 320);
      caption.textContent = "Ssst jangan bilang nenek yaa 😉🙏";
    } else if (action === "rain") {
      const badge = card.querySelector(".weather-badge");
      const rainOverlay = card.querySelector(".rain-overlay");
      trigger.disabled = true;
      trigger.textContent = "Jas hujan udah dipake 🧥";
      badge.textContent = "🧥🌧️";
      caption.textContent = "Bentar… kok gerimisnya pelan…";
      setTimeout(() => {
        if (rainOverlay) rainOverlay.classList.add("is-clear");
        badge.textContent = "☀️🌤️";
        caption.textContent = "…eh hujannya udah reda 😭 wkwk";
      }, 1500);
    }
  });

  // Reveal memory cards on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { root: memoryScene, threshold: 0.15 }
  );

  document.querySelectorAll(".memory-card").forEach((card) => observer.observe(card));

  function revealMemoryCardsFallback() {
    // Ensure top cards show smoothly even if IntersectionObserver triggers late
    setTimeout(() => {
      const cards = document.querySelectorAll(".memory-card");
      if (cards[0]) cards[0].classList.add("is-visible");
      if (cards[1]) cards[1].classList.add("is-visible");
    }, 220);
  }

  // =========================================================
  // 6. SCENE 4: POLAROID VIDEO GALLERY
  // =========================================================
  const videoCarousel = document.getElementById("video-carousel");
  const videoNote = document.getElementById("video-note");

  function renderVideos() {
    const rawVideos = CFG.videos || [];
    const validVideos = rawVideos.filter(
      (v) => v && ((v.type === "drive" && v.id && !v.id.includes("GANTI_")) || (v.type === "local" && v.src))
    );

    if (validVideos.length === 0) {
      videoNote.textContent = "Video lagi disiapin dulu ya~";
      return;
    }

    validVideos.forEach((v) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";

      const media = document.createElement("div");
      media.className = "polaroid-media";

      if (v.type === "drive") {
        const iframe = document.createElement("iframe");
        iframe.src = `https://drive.google.com/file/d/${v.id}/preview`;
        iframe.allow = "autoplay";
        iframe.loading = "lazy";
        iframe.title = v.caption || "Video kenangan";
        media.appendChild(iframe);
        // Pause bg music when user interacts with Drive card
        card.addEventListener("pointerdown", () => {
          if (isPlaying) pauseMusic();
        });
      } else {
        const video = document.createElement("video");
        video.src = v.src;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.addEventListener("play", () => {
          if (isPlaying) pauseMusic();
        });
        media.appendChild(video);
      }

      const cap = document.createElement("div");
      cap.className = "polaroid-caption";
      cap.textContent = v.caption || "Kenangan kita 💖";

      card.appendChild(media);
      card.appendChild(cap);
      videoCarousel.appendChild(card);
    });

    if (CFG.driveFolderUrl) {
      videoNote.innerHTML = `Masih banyak lagi di album lengkapnya 👉 <a class="drive-folder-link" href="${CFG.driveFolderUrl}" target="_blank" rel="noopener noreferrer">Buka Google Drive</a>`;
    }
  }

  renderVideos();

  // =========================================================
  // 7. SCENE 5: MINI GAME - TANGKAP HATI
  // =========================================================
  const gameCanvas = document.getElementById("game-canvas");
  const gCtx = gameCanvas.getContext("2d");
  const scoreEl = document.getElementById("game-score");
  const timerEl = document.getElementById("game-timer");
  const toastEl = document.getElementById("game-toast");
  const overlayEl = document.getElementById("game-overlay");
  const overlayEmoji = document.getElementById("game-overlay-emoji");
  const overlayTitle = document.getElementById("game-overlay-title");
  const overlayDesc = document.getElementById("game-overlay-desc");
  const overlayActions = document.getElementById("game-overlay-actions");
  const gameStartBtn = document.getElementById("game-start-btn");

  const TARGET_SCORE = (CFG.game && CFG.game.targetScore) || 10;
  const GAME_DURATION = (CFG.game && CFG.game.durationSeconds) || 25;
  document.getElementById("game-target-text").textContent = TARGET_SCORE;
  scoreEl.textContent = `0 / ${TARGET_SCORE}`;
  timerEl.textContent = `${GAME_DURATION}s`;

  let gameRunning = false;
  let score = 0;
  let timeLeft = GAME_DURATION;
  let losses = 0;
  let basketX = gameCanvas.width / 2;
  const basketW = 68;
  const basketH = 26;
  let items = [];
  let spawnAcc = 0;
  let lastTs = 0;
  let timerId = null;
  let rafGameId = null;
  let toastTimeout = null;

  function showGameToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("is-shown"), 1600);
  }

  function moveBasket(clientX) {
    const rect = gameCanvas.getBoundingClientRect();
    const scaleX = gameCanvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    basketX = Math.max(basketW / 2, Math.min(gameCanvas.width - basketW / 2, x));
  }

  gameCanvas.addEventListener("pointerdown", (e) => {
    if (!gameRunning) return;
    moveBasket(e.clientX);
  });

  gameCanvas.addEventListener("pointermove", (e) => {
    if (!gameRunning) return;
    moveBasket(e.clientX);
  });

  function spawnItem() {
    const elapsed = GAME_DURATION - timeLeft;
    const speedBoost = 1 + elapsed * 0.035;
    const isBad = Math.random() < 0.27;
    items.push({
      x: 24 + Math.random() * (gameCanvas.width - 48),
      y: -20,
      vy: (115 + Math.random() * 65) * speedBoost,
      bad: isBad,
      symbol: isBad ? (Math.random() < 0.5 ? "💢" : "🗯️") : Math.random() < 0.7 ? "💖" : "💕",
      size: 26
    });
  }

  function finishGame(won) {
    gameRunning = false;
    clearInterval(timerId);
    cancelAnimationFrame(rafGameId);
    overlayEl.classList.remove("is-hidden");
    overlayActions.innerHTML = "";

    if (won) {
      overlayEmoji.textContent = "💌🎉";
      overlayTitle.textContent = "Yeay! Kamu dapet surat dari aku 💌";
      overlayDesc.textContent = `Skor kamu ${score} / ${TARGET_SCORE}. Makasih udah mau main!`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-primary";
      btn.textContent = "Buka Suratnya ✉️";
      btn.addEventListener("click", () => goToScene(5));
      overlayActions.appendChild(btn);
    } else {
      losses++;
      overlayEmoji.textContent = "😆";
      overlayTitle.textContent = "Waktu habis~";
      overlayDesc.textContent = `Baru dapet ${score} / ${TARGET_SCORE}. Coba lagi yuk!`;

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn-primary";
      retryBtn.textContent = "Coba Lagi 🔄";
      retryBtn.addEventListener("click", startGame);
      overlayActions.appendChild(retryBtn);

      if (losses >= 2) {
        const skipBtn = document.createElement("button");
        skipBtn.type = "button";
        skipBtn.className = "btn-secondary";
        skipBtn.textContent = "Lewati aja deh →";
        skipBtn.addEventListener("click", () => goToScene(5));
        overlayActions.appendChild(skipBtn);
      }
    }
  }

  function gameLoop(ts) {
    if (!gameRunning) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    spawnAcc += dt;
    const spawnEvery = Math.max(0.36, 0.72 - (GAME_DURATION - timeLeft) * 0.012);
    if (spawnAcc >= spawnEvery) {
      spawnAcc = 0;
      spawnItem();
    }

    gCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // Draw basket
    const basketY = gameCanvas.height - 38;
    gCtx.fillStyle = "#e11d48";
    gCtx.beginPath();
    gCtx.roundRect(basketX - basketW / 2, basketY, basketW, basketH, 12);
    gCtx.fill();
    gCtx.fillStyle = "#fff";
    gCtx.font = "15px sans-serif";
    gCtx.textAlign = "center";
    gCtx.textBaseline = "middle";
    gCtx.fillText("🧺", basketX, basketY + basketH / 2 + 1);

    // Update & draw falling items
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;

      gCtx.font = `${it.size}px serif`;
      gCtx.fillText(it.symbol, it.x, it.y);

      const caught =
        it.y >= basketY - 10 &&
        it.y <= basketY + basketH + 8 &&
        Math.abs(it.x - basketX) <= basketW / 2 + 10;

      if (caught) {
        items.splice(i, 1);
        if (it.bad) {
          score = Math.max(0, score - 1);
          showGameToast("itu omongan kasarku, jangan ditangkep 😤");
        } else {
          score += 1;
        }
        scoreEl.textContent = `${score} / ${TARGET_SCORE}`;
        if (score >= TARGET_SCORE) {
          finishGame(true);
          return;
        }
      } else if (it.y > gameCanvas.height + 30) {
        items.splice(i, 1);
      }
    }

    rafGameId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    score = 0;
    timeLeft = GAME_DURATION;
    items = [];
    spawnAcc = 0;
    lastTs = 0;
    basketX = gameCanvas.width / 2;
    scoreEl.textContent = `0 / ${TARGET_SCORE}`;
    timerEl.textContent = `${timeLeft}s`;
    overlayEl.classList.add("is-hidden");
    gameRunning = true;

    clearInterval(timerId);
    timerId = setInterval(() => {
      if (!gameRunning) return;
      timeLeft -= 1;
      timerEl.textContent = `${timeLeft}s`;
      if (timeLeft <= 0) {
        finishGame(false);
      }
    }, 1000);

    rafGameId = requestAnimationFrame(gameLoop);
  }

  gameStartBtn.addEventListener("click", startGame);

  // =========================================================
  // 8. SCENE 6: ENVELOPE & LETTER TYPEWRITER
  // =========================================================
  const envelopeWrap = document.getElementById("envelope-wrap");
  const letterContent = document.getElementById("letter-content");
  const letterSkipBtn = document.getElementById("letter-skip-btn");
  const letterNextBtn = document.getElementById("letter-next-btn");

  let letterStarted = false;
  let letterSkipRequested = false;

  function showFullLetter() {
    letterSkipRequested = true;
    letterContent.innerHTML = "";
    (CFG.letter || []).forEach((para) => {
      const p = document.createElement("p");
      p.textContent = para;
      letterContent.appendChild(p);
    });
    letterSkipBtn.classList.add("is-hidden");
    letterNextBtn.classList.remove("is-hidden");
  }

  letterSkipBtn.addEventListener("click", showFullLetter);

  async function startLetterScene() {
    if (letterStarted) return;
    letterStarted = true;
    setTimeout(() => envelopeWrap.classList.add("is-open"), 180);

    const paragraphs = CFG.letter || [];
    if (prefersReducedMotion) {
      showFullLetter();
      return;
    }

    letterContent.innerHTML = "";
    for (const para of paragraphs) {
      if (letterSkipRequested) return;
      const p = document.createElement("p");
      letterContent.appendChild(p);
      for (let i = 0; i < para.length; i++) {
        if (letterSkipRequested) return;
        p.textContent += para.charAt(i);
        await new Promise((r) => setTimeout(r, 16));
      }
      await new Promise((r) => setTimeout(r, 130));
    }

    letterSkipBtn.classList.add("is-hidden");
    letterNextBtn.classList.remove("is-hidden");
  }

  // =========================================================
  // 9. SCENE 7: FINAL QUESTION + RUNAWAY BUTTON + FX
  // =========================================================
  const questionBox = document.getElementById("final-question-box");
  const gentleBox = document.getElementById("final-gentle-box");
  const followupBox = document.getElementById("final-followup-box");
  const doneBox = document.getElementById("final-done-box");
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const runawayCaption = document.getElementById("runaway-caption");
  const btnMeetYes = document.getElementById("btn-meet-yes");
  const btnMeetLater = document.getElementById("btn-meet-later");
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas.getContext("2d");

  const runawayLines = [
    "eits 😝",
    "nggak bisa dipencet wkwk",
    "coba lagi~",
    "yakin? 🥺",
    "lari teruuus 🏃‍♂️💨",
    "kasih kesempatan dong 😭",
    "oke deh, satu kali lagi…"
  ];
  const finalBtnRow = document.getElementById("final-btn-row");
  let noAttempts = 0;
  let noSurrendered = false;
  let justSurrendered = false;
  const phoneShell = document.getElementById("app");

  function moveNoButtonSafely() {
    const pad = 16;
    if (btnNo.parentElement !== phoneShell) {
      phoneShell.appendChild(btnNo);
    }
    btnNo.classList.add("is-roaming");

    const shellRect = phoneShell.getBoundingClientRect();
    const btnRect = btnNo.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();

    // Coordinates relative to phoneShell
    const yesRelLeft = yesRect.left - shellRect.left;
    const yesRelTop = yesRect.top - shellRect.top;
    const yesRelRight = yesRect.right - shellRect.left;
    const yesRelBottom = yesRect.bottom - shellRect.top;

    const minX = pad;
    const maxX = Math.max(minX, shellRect.width - btnRect.width - pad);
    const minY = 64;
    const maxY = Math.max(minY, shellRect.height - btnRect.height - pad - 68);

    let x = minX;
    let y = minY;
    for (let attempt = 0; attempt < 30; attempt++) {
      x = minX + Math.random() * (maxX - minX);
      y = minY + Math.random() * (maxY - minY);
      const overlapsYes =
        x < yesRelRight + 16 &&
        x + btnRect.width > yesRelLeft - 16 &&
        y < yesRelBottom + 16 &&
        y + btnRect.height > yesRelTop - 16;
      if (!overlapsYes) break;
    }

    btnNo.style.left = `${Math.round(x)}px`;
    btnNo.style.top = `${Math.round(y)}px`;
  }

  function handleNoDodge(e) {
    if (noSurrendered) return;
    e.preventDefault();

    if (noAttempts < 7) {
      runawayCaption.textContent = runawayLines[noAttempts % runawayLines.length];
      noAttempts++;
      const yesScale = Math.min(1.22, 1 + noAttempts * 0.03);
      btnYes.style.transform = `scale(${yesScale})`;

      if (noAttempts >= 7) {
        noSurrendered = true;
        justSurrendered = true;
        setTimeout(() => {
          justSurrendered = false;
        }, 300);
        btnNo.classList.remove("is-roaming");
        btnNo.style.left = "";
        btnNo.style.top = "";
        if (btnNo.parentElement !== finalBtnRow) {
          finalBtnRow.appendChild(btnNo);
        }
        btnNo.textContent = "Beneran nggak";
        runawayCaption.textContent = "oke aku berhenti lari, terserah kamu ya 🙂";
      } else {
        moveNoButtonSafely();
      }
    }
  }

  btnNo.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !noSurrendered) handleNoDodge(e);
  });

  btnNo.addEventListener("pointerdown", (e) => {
    if (!noSurrendered) {
      handleNoDodge(e);
    }
  });

  btnNo.addEventListener("click", () => {
    if (!noSurrendered || justSurrendered) return;
    questionBox.classList.add("is-hidden");
    gentleBox.classList.remove("is-hidden");
    attachWhatsAppButton("gentle-wa-slot", "Hai Riyan, aku udah baca webnya.");
    launchFx("petals");
  });

  btnYes.addEventListener("click", () => {
    questionBox.classList.add("is-hidden");
    followupBox.classList.remove("is-hidden");
    launchFx("confetti");
  });

  btnMeetYes.addEventListener("click", () => {
    followupBox.classList.add("is-hidden");
    doneBox.classList.remove("is-hidden");
    document.getElementById("final-done-emoji").textContent = "🥹💌";
    document.getElementById("final-done-title").textContent = "Yeay!";
    document.getElementById("final-done-msg").textContent = "Kabarin aku ya kapan kamu bisa 💌";
    attachWhatsAppButton("done-wa-slot", "Hai Riyan, aku udah baca webnya. Ayo ketemu!");
    launchFx("confetti");
  });

  btnMeetLater.addEventListener("click", () => {
    followupBox.classList.add("is-hidden");
    doneBox.classList.remove("is-hidden");
    document.getElementById("final-done-emoji").textContent = "🙂🌸";
    document.getElementById("final-done-title").textContent = "Siap!";
    document.getElementById("final-done-msg").textContent = "Aku tunggu kapan pun kamu siap 🙂";
    attachWhatsAppButton("done-wa-slot", "Hai Riyan, makasih ya webnya.");
  });

  function attachWhatsAppButton(slotId, defaultText) {
    const waNum = (CFG.whatsapp || "").replace(/\D/g, "");
    if (!waNum) return;
    const slot = document.getElementById(slotId);
    slot.innerHTML = "";
    const a = document.createElement("a");
    a.className = "wa-btn";
    a.href = `https://wa.me/${waNum}?text=${encodeURIComponent(defaultText)}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "💬 Bales lewat WhatsApp";
    slot.appendChild(a);
  }

  // Confetti / Petals overlay FX
  let fxParticles = [];
  let fxRunning = false;

  function launchFx(mode) {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
    const symbols = mode === "petals" ? ["🌸", "🌷", "🤍"] : ["💖", "🎉", "✨", "💕", "🥳"];
    const count = prefersReducedMotion ? 16 : mode === "petals" ? 32 : 55;

    fxParticles = Array.from({ length: count }, () => ({
      x: mode === "petals" ? Math.random() * fxCanvas.width : fxCanvas.width / 2,
      y: mode === "petals" ? -20 - Math.random() * 140 : fxCanvas.height * 0.48,
      vx: mode === "petals" ? (Math.random() - 0.5) * 1.2 : (Math.random() - 0.5) * 10,
      vy: mode === "petals" ? 1.1 + Math.random() * 1.5 : -6 - Math.random() * 7,
      gravity: mode === "petals" ? 0.01 : 0.22,
      size: 16 + Math.random() * 12,
      alpha: 1,
      symbol: symbols[Math.floor(Math.random() * symbols.length)]
    }));

    if (!fxRunning) {
      fxRunning = true;
      requestAnimationFrame(stepFx);
    }
  }

  function stepFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    let alive = 0;
    for (const p of fxParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      if (p.y > fxCanvas.height + 30) {
        p.alpha = 0;
      }
      if (p.alpha > 0) {
        alive++;
        fxCtx.save();
        fxCtx.globalAlpha = p.alpha;
        fxCtx.font = `${p.size}px serif`;
        fxCtx.fillText(p.symbol, p.x, p.y);
        fxCtx.restore();
      }
    }
    if (alive > 0) {
      requestAnimationFrame(stepFx);
    } else {
      fxRunning = false;
    }
  }
})();
