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

  // Movement-driven photo reveal: moving mouse more reveals the real photo; stopping reverts to art
  const heroEl = document.getElementById("top");
  if (heroEl) {
    let lastX = null;
    let lastY = null;
    let targetReveal = 0;
    let currentReveal = 0;
    let lastMoveTime = 0;

    heroEl.addEventListener("pointermove", (e) => {
      if (lastX !== null && lastY !== null) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        targetReveal = Math.min(1, targetReveal + dist * 0.0028);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = performance.now();
    });

    heroEl.addEventListener("pointerleave", () => {
      lastX = null;
      lastY = null;
      targetReveal = 0;
    });

    // Touch fallback: tapping hero background briefly reveals if not dragging
    if (window.matchMedia("(hover: none)").matches) {
      heroEl.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        targetReveal = targetReveal > 0.5 ? 0 : 1;
        lastMoveTime = performance.now();
      });
    }

    function animateReveal() {
      const idleMs = performance.now() - lastMoveTime;
      if (idleMs > 220 && targetReveal > 0) {
        targetReveal = Math.max(0, targetReveal - 0.012);
      }
      currentReveal += (targetReveal - currentReveal) * 0.14;
      if (currentReveal < 0.001 && targetReveal === 0) {
        currentReveal = 0;
      }
      heroEl.style.setProperty("--reveal", currentReveal.toFixed(4));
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

  // Exact .lrc timestamps for JVKE - "her"
  const LYRIC_CUES = [
    { start: 6.63, end: 8.77, text: "Hold me close", peak: false },
    { start: 8.77, end: 10.07, text: "Look me dead in my eyes", peak: false },
    { start: 10.07, end: 12.03, text: "Dead in my eyes", peak: false },
    { start: 12.03, end: 13.34, text: "Till the day that I die", peak: false },
    { start: 13.34, end: 15.42, text: "Dead inside", peak: false },
    { start: 15.42, end: 16.67, text: "I just wanna feel alive", peak: false },
    { start: 16.67, end: 20.00, text: "With you, I'm alive", peak: true },
    { start: 20.00, end: 23.36, text: "Fell in love, but it left me lonely", peak: false },
    { start: 23.36, end: 26.90, text: "Tried to trust, but it burned me slowly", peak: false },
    { start: 27.28, end: 30.84, text: "I didn't know what I was looking for", peak: false },
    { start: 30.84, end: 38.33, text: "Till I found her", peak: true },
    { start: 38.33, end: 44.98, text: "I found her", peak: true },
    { start: 44.98, end: 47.20, text: "Without her", peak: false },
    { start: 47.20, end: 51.28, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", peak: false },
    { start: 51.28, end: 58.80, text: "Till I found her", peak: true },
    { start: 59.94, end: 62.95, text: "I've run for many miles, trying to find love", peak: false },
    { start: 62.95, end: 66.52, text: "From a woman that could love me and never leave my side", peak: false },
    { start: 66.52, end: 69.86, text: "And I've run for many miles, trying to get away from", peak: false },
    { start: 69.86, end: 73.90, text: "The things I'm afraid of and everything inside", peak: false },
    { start: 73.98, end: 75.67, text: "You say that we're already done", peak: false },
    { start: 75.67, end: 77.27, text: "But what does that even mean?", peak: false },
    { start: 77.27, end: 79.00, text: "You tell me to open my eyes", peak: false },
    { start: 79.00, end: 80.57, text: "Thank God, it was just a dream", peak: false },
    { start: 80.57, end: 82.22, text: "I guess that's how you know that it's love", peak: false },
    { start: 82.22, end: 83.98, text: "When you're scared to death they'll leave", peak: false },
    { start: 83.98, end: 86.72, text: "Just say that you'll never leave, never leave, baby", peak: false },
    { start: 86.72, end: 88.78, text: "Hold me close", peak: false },
    { start: 88.78, end: 90.07, text: "Look me dead in my eyes", peak: false },
    { start: 90.07, end: 92.04, text: "Dead in my", peak: false },
    { start: 92.04, end: 93.33, text: "Till the day that I die", peak: false },
    { start: 93.33, end: 95.36, text: "Dead inside", peak: false },
    { start: 95.36, end: 96.69, text: "I just wanna feel alive", peak: false },
    { start: 96.69, end: 99.96, text: "With you, I'm alive", peak: true },
    { start: 99.96, end: 103.35, text: "Fell in love, but it left me lonely", peak: false },
    { start: 103.35, end: 106.91, text: "Tried to trust, but it burned me slowly", peak: false },
    { start: 107.31, end: 110.79, text: "I didn't know what I was looking for", peak: false },
    { start: 110.79, end: 118.34, text: "Till I found her", peak: true },
    { start: 118.34, end: 125.02, text: "I found her", peak: true },
    { start: 125.02, end: 127.16, text: "Without her", peak: false },
    { start: 127.16, end: 131.29, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", peak: false },
    { start: 131.29, end: 137.55, text: "Till I found her", peak: true },
    { start: 137.55, end: 140.52, text: "And without her", peak: false },
    { start: 140.52, end: 144.60, text: "I'm a mess, there was nothing 'bout that love that made sense, I was stressed", peak: false },
    { start: 144.60, end: 150.82, text: "Till I found her", peak: true },
    { start: 150.82, end: 158.32, text: "Till I found her", peak: true },
    { start: 158.32, end: 164.20, text: "Ooh", peak: true },
  ];

  let ytPlayer = null;
  let playerReady = false;
  let userPaused = false;
  let isPlaying = false;
  let lastCueText = "";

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
    } else {
      lyricLineEl.classList.remove("is-visible", "is-peak");
      document.body.classList.remove("chorus-peak");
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

  // Golden Embers Canvas (reacts softly to chorus-peak)
  const canvas = document.getElementById("embers-canvas");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const embers = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.8,
      vy: 0.18 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.15 + Math.random() * 0.45,
    }));

    function drawEmbers() {
      ctx.clearRect(0, 0, width, height);
      const peak = document.body.classList.contains("chorus-peak");
      const speedMult = peak ? 1.8 : 1;
      const alphaMult = peak ? 1.45 : 1;

      for (const e of embers) {
        e.y -= e.vy * speedMult;
        e.x += e.vx;
        if (e.y < -10) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (peak ? 1.25 : 1), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 185, 113, ${Math.min(0.85, e.alpha * alphaMult)})`;
        ctx.fill();
      }
      requestAnimationFrame(drawEmbers);
    }
    requestAnimationFrame(drawEmbers);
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
