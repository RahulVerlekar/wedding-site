(() => {
  // Muhurat: Tuesday, 2nd March 2027 at 10:02 AM IST (+05:30)
  const WEDDING_START = new Date("2027-03-02T10:02:00+05:30");

  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  const pad = (n) => String(n).padStart(2, "0");

  function updateCountdown() {
    const now = new Date();
    const diff = WEDDING_START - now;

    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minsEl.textContent = "00";
      secsEl.textContent = "00";
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Google Calendar link (10:02 AM - 3:00 PM IST => 04:32 - 09:30 UTC)
  const gcalBtn = document.getElementById("gcal-btn");
  const gcalParams = new URLSearchParams({
    action: "TEMPLATE",
    text: "Rahul & Varsha's Wedding",
    dates: "20270302T043200Z/20270302T093000Z",
    details:
      "Save the Date! Muhurat at 10:02 AM followed by Reception from 1:00 PM - 3:00 PM. Celebration events across March 1-2, 2027.",
    location: "Daivadnya Bhavan, Calconda, Margao, Goa",
  });
  gcalBtn.href = `https://calendar.google.com/calendar/render?${gcalParams.toString()}`;

  // .ICS download
  const icsBtn = document.getElementById("ics-btn");
  icsBtn.addEventListener("click", () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//verlekars.com//Save the Date//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:rahul-varsha-020327@verlekars.com",
      "DTSTAMP:20261201T000000Z",
      "DTSTART:20270302T043200Z",
      "DTEND:20270302T093000Z",
      "SUMMARY:Rahul & Varsha's Wedding",
      "DESCRIPTION:Muhurat at 10:02 AM followed by Reception from 1:00 PM - 3:00 PM. Celebration events across March 1-2, 2027.",
      "LOCATION:Daivadnya Bhavan\\, Calconda\\, Margao\\, Goa",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Rahul-Varsha-Save-The-Date.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded");
  });

  // Copy venue address
  const copyBtn = document.getElementById("copy-address-btn");
  const ADDRESS = "Daivadnya Bhavan, Calconda, Margao, Goa";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      showToast("Venue address copied");
    } catch {
      showToast(ADDRESS);
    }
  });

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // Shared reveal & 3D state: combines mouse/touch movement (0..1) + lyric partial reveal (0..0.6)
  const heroEl = document.getElementById("top");
  let mouseTargetReveal = 0;
  let mouseCurrentReveal = 0;
  let lyricTargetReveal = 0;
  let lyricCurrentReveal = 0;
  let currentMood = "calm";

  const heroState = (window.__heroState = {
    reveal: 0,
    mood: "calm",
    nx: 0,
    ny: 0,
    manualNight: null,
  });

  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = themeToggle?.querySelector(".theme-icon");
  const themeLabel = themeToggle?.querySelector(".theme-label");

  function updateThemePill(isNight) {
    if (!themeToggle || !themeIcon || !themeLabel) return;
    themeToggle.classList.toggle("is-night", isNight);
    themeToggle.setAttribute("aria-pressed", String(isNight));
    document.body.classList.toggle("is-night", isNight);
    themeIcon.textContent = isNight ? "☾" : "☀";
    themeLabel.textContent = isNight ? "Night" : "Day";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextNight = !(heroState.manualNight === true || document.body.classList.contains("is-night"));
      heroState.manualNight = nextNight;
      updateThemePill(nextNight);
    });
  }

  if (heroEl) {
    let lastX = null;
    let lastY = null;
    let lastMoveTime = 0;
    let touchHoldUntil = 0;
    let lastPointerType = "mouse";

    heroEl.addEventListener("pointermove", (e) => {
      lastPointerType = e.pointerType || "mouse";
      const rect = heroEl.getBoundingClientRect();
      heroState.nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      heroState.ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      if (lastX !== null && lastY !== null) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        mouseTargetReveal = Math.min(1, mouseTargetReveal + dist * 0.0028);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = performance.now();
      if (lastPointerType !== "mouse") {
        touchHoldUntil = lastMoveTime + 1500;
      }
    });

    heroEl.addEventListener("pointerleave", () => {
      lastX = null;
      lastY = null;
      heroState.nx = 0;
      heroState.ny = 0;
      if (lastPointerType === "mouse") {
        mouseTargetReveal = 0;
      }
    });

    // Tap or click hero background (outside links/buttons) to reveal for 3.5s or toggle off
    heroEl.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const now = performance.now();
      if (mouseTargetReveal > 0.5) {
        mouseTargetReveal = 0;
        touchHoldUntil = 0;
      } else {
        mouseTargetReveal = 1;
        touchHoldUntil = now + 3500;
      }
      lastMoveTime = now;
    });

    function animateReveal() {
      const now = performance.now();
      const idleMs = now - lastMoveTime;
      if (now > touchHoldUntil && idleMs > 220 && mouseTargetReveal > 0) {
        mouseTargetReveal = Math.max(0, mouseTargetReveal - 0.012);
      }
      mouseCurrentReveal += (mouseTargetReveal - mouseCurrentReveal) * 0.14;
      if (mouseCurrentReveal < 0.001 && mouseTargetReveal === 0) {
        mouseCurrentReveal = 0;
      }

      lyricCurrentReveal += (lyricTargetReveal - lyricCurrentReveal) * 0.045;
      if (lyricCurrentReveal < 0.001 && lyricTargetReveal === 0) {
        lyricCurrentReveal = 0;
      }

      const finalReveal = Math.max(lyricCurrentReveal, mouseCurrentReveal);
      heroState.reveal = finalReveal;
      heroState.mood = currentMood;
      heroEl.style.setProperty("--reveal", finalReveal.toFixed(4));
      requestAnimationFrame(animateReveal);
    }
    requestAnimationFrame(animateReveal);
  }

  // Background Music: JVKE - "her" (starting at "I didn't know what I was looking for" -> 0:27)
  const SONG_ID = "f5-IY_Ja1RM";
  const SONG_START_SEC = 27;
  const introVeil = document.getElementById("intro-veil");
  const enterBtn = document.getElementById("enter-btn");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = musicToggle?.querySelector(".music-label");
  const lyricLineEl = document.getElementById("lyric-line");

  // Exact .lrc timestamps for JVKE - "her" with mood + partial photo reveal
  const LYRIC_CUES = [
    { start: 6.63, end: 8.77, text: "Hold me close", mood: "alive", reveal: 0.25, peak: false },
    { start: 8.77, end: 10.07, text: "Look me dead in my eyes", mood: "alive", reveal: 0.25, peak: false },
    { start: 10.07, end: 12.03, text: "Dead in my eyes", mood: "alive", reveal: 0.2, peak: false },
    { start: 12.03, end: 13.34, text: "Till the day that I die", mood: "lonely", reveal: 0, peak: false },
    { start: 13.34, end: 15.42, text: "Dead inside", mood: "lonely", reveal: 0, peak: false },
    { start: 15.42, end: 16.67, text: "I just wanna feel alive", mood: "searching", reveal: 0.15, peak: false },
    { start: 16.67, end: 20.00, text: "With you, I'm alive", mood: "alive", reveal: 0.45, peak: true },
    { start: 20.00, end: 23.36, text: "Fell in love, but it left me lonely", mood: "lonely", reveal: 0, peak: false },
    { start: 23.36, end: 26.90, text: "Tried to trust, but it burned me slowly", mood: "lonely", reveal: 0, peak: false },
    { start: 27.28, end: 30.84, text: "I didn't know what I was looking for", mood: "searching", reveal: 0.12, peak: false },
    { start: 30.84, end: 38.33, text: "Till I found her", mood: "found", reveal: 0.42, peak: true },
    { start: 38.33, end: 44.98, text: "I found her", mood: "radiant", reveal: 0.62, peak: true },
    { start: 44.98, end: 47.20, text: "Without her", mood: "lonely", reveal: 0.08, peak: false },
    { start: 47.20, end: 51.28, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", mood: "lonely", reveal: 0, peak: false },
    { start: 51.28, end: 58.80, text: "Till I found her", mood: "found", reveal: 0.48, peak: true },
    { start: 59.94, end: 62.95, text: "I've run for many miles, trying to find love", mood: "searching", reveal: 0.12, peak: false },
    { start: 62.95, end: 66.52, text: "From a woman that could love me and never leave my side", mood: "searching", reveal: 0.22, peak: false },
    { start: 66.52, end: 69.86, text: "And I've run for many miles, trying to get away from", mood: "searching", reveal: 0.1, peak: false },
    { start: 69.86, end: 73.90, text: "The things I'm afraid of and everything inside", mood: "lonely", reveal: 0, peak: false },
    { start: 73.98, end: 75.67, text: "You say that we're already done", mood: "lonely", reveal: 0, peak: false },
    { start: 75.67, end: 77.27, text: "But what does that even mean?", mood: "lonely", reveal: 0, peak: false },
    { start: 77.27, end: 79.00, text: "You tell me to open my eyes", mood: "searching", reveal: 0.12, peak: false },
    { start: 79.00, end: 80.57, text: "Thank God, it was just a dream", mood: "alive", reveal: 0.25, peak: false },
    { start: 80.57, end: 82.22, text: "I guess that's how you know that it's love", mood: "alive", reveal: 0.3, peak: false },
    { start: 82.22, end: 83.98, text: "When you're scared to death they'll leave", mood: "searching", reveal: 0.15, peak: false },
    { start: 83.98, end: 86.72, text: "Just say that you'll never leave, never leave, baby", mood: "alive", reveal: 0.28, peak: false },
    { start: 86.72, end: 88.78, text: "Hold me close", mood: "alive", reveal: 0.25, peak: false },
    { start: 88.78, end: 90.07, text: "Look me dead in my eyes", mood: "alive", reveal: 0.25, peak: false },
    { start: 90.07, end: 92.04, text: "Dead in my", mood: "alive", reveal: 0.2, peak: false },
    { start: 92.04, end: 93.33, text: "Till the day that I die", mood: "lonely", reveal: 0, peak: false },
    { start: 93.33, end: 95.36, text: "Dead inside", mood: "lonely", reveal: 0, peak: false },
    { start: 95.36, end: 96.69, text: "I just wanna feel alive", mood: "searching", reveal: 0.15, peak: false },
    { start: 96.69, end: 99.96, text: "With you, I'm alive", mood: "alive", reveal: 0.45, peak: true },
    { start: 99.96, end: 103.35, text: "Fell in love, but it left me lonely", mood: "lonely", reveal: 0, peak: false },
    { start: 103.35, end: 106.91, text: "Tried to trust, but it burned me slowly", mood: "lonely", reveal: 0, peak: false },
    { start: 107.31, end: 110.79, text: "I didn't know what I was looking for", mood: "searching", reveal: 0.12, peak: false },
    { start: 110.79, end: 118.34, text: "Till I found her", mood: "found", reveal: 0.42, peak: true },
    { start: 118.34, end: 125.02, text: "I found her", mood: "radiant", reveal: 0.62, peak: true },
    { start: 125.02, end: 127.16, text: "Without her", mood: "lonely", reveal: 0.08, peak: false },
    { start: 127.16, end: 131.29, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", mood: "lonely", reveal: 0, peak: false },
    { start: 131.29, end: 137.55, text: "Till I found her", mood: "found", reveal: 0.48, peak: true },
    { start: 137.55, end: 140.52, text: "And without her", mood: "lonely", reveal: 0.08, peak: false },
    { start: 140.52, end: 144.60, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", mood: "lonely", reveal: 0, peak: false },
    { start: 144.60, end: 150.82, text: "Till I found her", mood: "found", reveal: 0.52, peak: true },
    { start: 150.82, end: 158.32, text: "Till I found her", mood: "radiant", reveal: 0.62, peak: true },
    { start: 158.32, end: 164.20, text: "Ooh", mood: "alive", reveal: 0.35, peak: true },
  ];

  let ytPlayer = null;
  let playerReady = false;
  let userPaused = false;
  let isPlaying = false;
  let lastCueText = "";

  function setMoodClass(mood) {
    currentMood = mood;
    document.body.classList.remove("mood-lonely", "mood-searching", "mood-found", "mood-alive", "mood-radiant");
    if (mood && mood !== "calm") {
      document.body.classList.add(`mood-${mood}`);
    }
  }

  function dismissVeil() {
    if (introVeil && !introVeil.classList.contains("is-hidden")) {
      introVeil.classList.add("is-hidden");
    }
  }

  function setMusicUI(playing) {
    isPlaying = playing;
    if (!musicToggle || !musicLabel) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicLabel.textContent = playing ? "JVKE — her" : "Play “her”";
    if (!playing) {
      document.body.classList.remove("chorus-peak");
      setMoodClass("calm");
      lyricTargetReveal = 0;
      if (lyricLineEl) {
        lyricLineEl.classList.remove("is-visible", "is-peak");
      }
      lastCueText = "";
    }
  }

  function tryPlayMusic() {
    if (!ytPlayer || !playerReady || userPaused) return;
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(65);
      ytPlayer.playVideo();
    } catch {
      // Autoplay may be blocked until user interaction
    }
  }

  function syncLyrics() {
    if (!ytPlayer || !playerReady || !isPlaying || !lyricLineEl) return;
    let t = 0;
    try {
      t = ytPlayer.getCurrentTime();
    } catch {
      return;
    }

    const cue = LYRIC_CUES.find((c) => t >= c.start && t < c.end);
    if (cue) {
      if (lastCueText !== cue.text) {
        lyricLineEl.textContent = cue.text;
        lastCueText = cue.text;
      }
      lyricLineEl.classList.add("is-visible");
      lyricLineEl.classList.toggle("is-peak", cue.peak);
      document.body.classList.toggle("chorus-peak", cue.peak);
      setMoodClass(cue.mood);
      lyricTargetReveal = cue.reveal;
    } else {
      lyricLineEl.classList.remove("is-visible", "is-peak");
      document.body.classList.remove("chorus-peak");
      setMoodClass("calm");
      lyricTargetReveal = 0;
      lastCueText = "";
    }
  }

  setInterval(syncLyrics, 180);

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new window.YT.Player("yt-player", {
      videoId: SONG_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        start: SONG_START_SEC,
      },
      events: {
        onReady: () => {
          playerReady = true;
          tryPlayMusic();
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            dismissVeil();
            setMusicUI(true);
          } else if (event.data === YTState.PAUSED) {
            setMusicUI(false);
          } else if (event.data === YTState.ENDED) {
            ytPlayer.seekTo(SONG_START_SEC, true);
            ytPlayer.playVideo();
          }
        },
      },
    });
  };

  // Load YouTube IFrame API
  const ytScript = document.createElement("script");
  ytScript.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(ytScript);

  if (enterBtn && introVeil) {
    const enterHandler = () => {
      dismissVeil();
      userPaused = false;
      tryPlayMusic();
    };
    enterBtn.addEventListener("click", enterHandler);
    introVeil.addEventListener("click", (e) => {
      if (e.target === introVeil) enterHandler();
    });
  }

  // Unlock audio on first interaction if browser blocked unmuted autoplay
  function unlockOnGesture(e) {
    if (e.target.closest("#music-toggle")) return;
    tryPlayMusic();
    document.removeEventListener("pointerdown", unlockOnGesture);
    document.removeEventListener("keydown", unlockOnGesture);
  }
  document.addEventListener("pointerdown", unlockOnGesture);
  document.addEventListener("keydown", unlockOnGesture);

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (!ytPlayer || !playerReady) return;
      const state = ytPlayer.getPlayerState();
      if (state === window.YT?.PlayerState?.PLAYING) {
        userPaused = true;
        ytPlayer.pauseVideo();
        setMusicUI(false);
      } else {
        userPaused = false;
        ytPlayer.unMute();
        ytPlayer.setVolume(65);
        ytPlayer.playVideo();
      }
    });
  }

  // Two-Layer Orbs of Light Canvas (bokeh orbs + spark motes synced to lyric mood)
  const canvas = document.getElementById("embers-canvas");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const isMobile = window.innerWidth < 640;
    const bokehCount = isMobile ? 6 : 12;
    const sparkCount = isMobile ? 12 : 24;

    const orbs = [
      ...Array.from({ length: bokehCount }, () => ({
        kind: "bokeh",
        x: Math.random() * width,
        y: Math.random() * height,
        r: 18 + Math.random() * 28,
        vy: 0.1 + Math.random() * 0.22,
        vx: (Math.random() - 0.5) * 0.2,
        alpha: 0.05 + Math.random() * 0.09,
        phase: Math.random() * Math.PI * 2,
        orbitR: 32 + Math.random() * 92,
        orbitSpeed: 0.0014 + Math.random() * 0.0016,
        sinkTravel: 0,
      })),
      ...Array.from({ length: sparkCount }, () => ({
        kind: "spark",
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 2.2,
        vy: 0.22 + Math.random() * 0.38,
        vx: (Math.random() - 0.5) * 0.28,
        alpha: 0.18 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        orbitR: 22 + Math.random() * 78,
        orbitSpeed: 0.002 + Math.random() * 0.0024,
        sinkTravel: 0,
      })),
    ];

    let speedCurrent = 1;
    let glowCurrent = 1;
    let scaleCurrent = 1;
    let attractHerCurrent = 0;

    const herAuraEl = document.querySelector(".her-aura");
    const heroImgEl = document.querySelector(".hero-img-art");
    const HER_IMG_X = 0.545;
    const HER_IMG_Y = 0.45;

    function getHerCoords() {
      const rect = heroEl ? heroEl.getBoundingClientRect() : { left: 0, top: 0, width, height };
      const natW = heroImgEl?.naturalWidth || 1600;
      const natH = heroImgEl?.naturalHeight || 900;
      const scale = Math.max(rect.width / natW, rect.height / natH);
      const renderedW = natW * scale;
      const renderedH = natH * scale;
      const isMobile = width <= 640;
      const objPosX = isMobile ? 0.51 : 0.5;
      const objPosY = isMobile ? 0.38 : 0.34;
      const localX = (rect.width - renderedW) * objPosX + renderedW * HER_IMG_X;
      const localY = (rect.height - renderedH) * objPosY + renderedH * HER_IMG_Y;
      return {
        localX,
        localY,
        screenX: rect.left + localX,
        screenY: rect.top + localY,
      };
    }

    function syncHerAura() {
      if (!herAuraEl) return;
      const { localX, localY } = getHerCoords();
      herAuraEl.style.left = `${localX.toFixed(1)}px`;
      herAuraEl.style.top = `${localY.toFixed(1)}px`;
    }

    syncHerAura();
    window.addEventListener("resize", syncHerAura);
    if (heroImgEl && !heroImgEl.complete) {
      heroImgEl.addEventListener("load", syncHerAura);
    }

    function drawOrbs(now) {
      ctx.clearRect(0, 0, width, height);

      // Target dynamics per lyric mood
      let targetSpeed = 1;
      let targetGlow = 1;
      let targetScale = 1;
      let attractHer = 0;

      if (currentMood === "lonely") {
        targetSpeed = -0.32;
        targetGlow = 0.28;
        targetScale = 0.78;
      } else if (currentMood === "searching") {
        targetSpeed = 1.15;
        targetGlow = 1.1;
        targetScale = 1.05;
      } else if (currentMood === "alive") {
        targetSpeed = 1.35;
        targetGlow = 1.4;
        targetScale = 1.18 + Math.sin(now * 0.004) * 0.08;
      } else if (currentMood === "found") {
        targetSpeed = 1.75;
        targetGlow = 1.85;
        targetScale = 1.35;
      } else if (currentMood === "radiant") {
        targetSpeed = 2.15;
        targetGlow = 2.35;
        targetScale = 1.5 + Math.sin(now * 0.01) * 0.12;
        attractHer = 0.038;
      }

      // Smooth interpolation (gentle deceleration into sink, natural rise on chorus)
      speedCurrent += (targetSpeed - speedCurrent) * 0.032;
      glowCurrent += (targetGlow - glowCurrent) * 0.045;
      scaleCurrent += (targetScale - scaleCurrent) * 0.045;
      attractHerCurrent += (attractHer - attractHerCurrent) * 0.055;

      const { screenX: herX, screenY: herY } = getHerCoords();

      const MAX_SINK = 44;

      for (const orb of orbs) {
        if (attractHerCurrent > 0.002) {
          orb.sinkTravel = 0;
          // Swirl around Varsha's position
          const angle = now * orb.orbitSpeed + orb.phase;
          const targetX = herX + Math.cos(angle) * orb.orbitR;
          const targetY = herY + Math.sin(angle) * (orb.orbitR * 0.72);
          orb.x += (targetX - orb.x) * attractHerCurrent;
          orb.y += (targetY - orb.y) * attractHerCurrent;
        } else if (speedCurrent < 0) {
          // Bounded downward sink: eases to a soft hover after ~44px
          const sinkDamping = Math.max(0, 1 - orb.sinkTravel / MAX_SINK);
          const dy = -orb.vy * speedCurrent * sinkDamping;
          orb.y += dy;
          orb.sinkTravel += dy;
          orb.x += (orb.vx * 0.4 + Math.sin(now * 0.001 + orb.phase) * 0.05) * sinkDamping;
        } else {
          orb.sinkTravel = 0;
          orb.y -= orb.vy * speedCurrent;
          orb.x += (orb.vx + Math.sin(now * 0.001 + orb.phase) * 0.12) * Math.min(1, speedCurrent);
        }

        if (orb.y < -orb.r * 2) {
          orb.y = height + orb.r * 2;
          orb.x = Math.random() * width;
        } else if (orb.y > height + orb.r * 2) {
          orb.y = height - orb.r;
        }
        if (orb.x < -orb.r * 2) orb.x = width + orb.r;
        if (orb.x > width + orb.r * 2) orb.x = -orb.r;

        const r = orb.r * scaleCurrent;
        const a = Math.min(0.95, orb.alpha * glowCurrent);

        if (orb.kind === "bokeh") {
          const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r);
          grad.addColorStop(0, `rgba(255, 224, 166, ${a})`);
          grad.addColorStop(0.55, `rgba(232, 122, 61, ${a * 0.45})`);
          grad.addColorStop(1, "rgba(232, 122, 61, 0)");
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          const twinkle = 0.7 + 0.3 * Math.sin(now * (currentMood === "radiant" ? 0.012 : 0.005) + orb.phase);
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 236, 194, ${a * twinkle})`;
          ctx.fill();
        }
      }

      requestAnimationFrame(drawOrbs);
    }
    requestAnimationFrame(drawOrbs);
  }

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }
})();
