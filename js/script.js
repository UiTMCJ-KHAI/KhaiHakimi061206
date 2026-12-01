/* IMD318 personal website interactions */
document.addEventListener("DOMContentLoaded", () => {
  // Update the copyright year automatically.
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Responsive navigation menu.
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", isOpen);
      menuButton.textContent = isOpen ? "✕" : "☰";
    });
  }

  // Reveal content smoothly as the visitor scrolls.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }


  // Live clock (Malaysia time) on the home page.
  const clockH = document.getElementById("clock-h");
  if (clockH) {
    const clockM = document.getElementById("clock-m");
    const clockS = document.getElementById("clock-s");
    const clockAmPm = document.getElementById("clock-ampm");
    const clockDate = document.getElementById("clock-date");
    const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const tickClock = () => {
      const now = new Date();
      const parts = {};
      timeFmt.formatToParts(now).forEach(p => { parts[p.type] = p.value; });
      clockH.textContent = parts.hour;
      clockM.textContent = parts.minute;
      clockS.textContent = parts.second;
      clockAmPm.textContent = (parts.dayPeriod || "").toUpperCase();
      clockDate.textContent = dateFmt.format(now);
    };
    tickClock();
    window.setInterval(tickClock, 1000);
  }

  // Animated name: split the heading into letters so each one can move.
  const animatedName = document.querySelector(".animated-name");
  if (animatedName) {
    let index = 0;
    const splitNode = node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); index++; return; }
          const word = document.createElement("span");
          word.className = "name-word";
          [...part].forEach(ch => {
            const span = document.createElement("span");
            span.className = "name-letter";
            span.setAttribute("aria-hidden", "true");
            span.style.setProperty("--i", index++);
            span.textContent = ch;
            word.appendChild(span);
          });
          frag.appendChild(word);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR" && !node.classList.contains("hero-period")) {
        [...node.childNodes].forEach(splitNode);
      }
    };
    [...animatedName.childNodes].forEach(splitNode);
  }


  // ================= Creative extras =================
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sparkColors = ["#c4b5fd", "#f0abfc", "#fdba74", "#67e8f9"];

  // Stagger the reveal animation of sibling cards.
  document.querySelectorAll(".reveal").forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.setProperty("--d", (siblings.indexOf(el) * 0.12) + "s");
  });

  // Scroll progress bar + parallax variable.
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.appendChild(progress);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    document.documentElement.style.setProperty("--sy", window.scrollY);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Endless scrolling ticker (duplicate the content once).
  const tickerTrack = document.querySelector(".ticker-track");
  if (tickerTrack) tickerTrack.innerHTML += tickerTrack.innerHTML;

  // Typewriter text on the home page.
  const typed = document.getElementById("typed-text");
  if (typed) {
    const phrases = ["capturing moments 📷", "playing badminton 🏸", "learning new things 📚", "building this website 💻", "growing every day 🌱"];
    if (reduceMotion) {
      typed.textContent = phrases[0];
    } else {
      let p = 0, c = 0, deleting = false;
      const tick = () => {
        const chars = Array.from(phrases[p]);
        typed.textContent = chars.slice(0, c).join("");
        if (!deleting && c < chars.length) { c++; setTimeout(tick, 75); }
        else if (!deleting) { deleting = true; setTimeout(tick, 1500); }
        else if (c > 0) { c--; setTimeout(tick, 35); }
        else { deleting = false; p = (p + 1) % phrases.length; setTimeout(tick, 350); }
      };
      tick();
    }
  }

  // Floating particles (they drift on their own and ignore the mouse).
  if (!reduceMotion) {
    const canvas = document.createElement("canvas");
    canvas.className = "bg-canvas";
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, dots = [];
    const resize = () => {
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      const count = Math.min(70, Math.floor(window.innerWidth / 18));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: (Math.random() * 1.8 + 0.7) * dpr,
        vx: (Math.random() - 0.5) * 0.3 * dpr, vy: (Math.random() - 0.5) * 0.3 * dpr,
        c: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        t: Math.random() * 6.28
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    const link = 120 * dpr;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy; d.t += 0.03;
        if (d.x < 0) d.x = w; if (d.x > w) d.x = 0;
        if (d.y < 0) d.y = h; if (d.y > h) d.y = 0;
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(d.t);
        ctx.fillStyle = d.c;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill();
      }
      ctx.lineWidth = dpr * 0.6;
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
          if (dist < link) {
            ctx.globalAlpha = (1 - dist / link) * 0.25;
            ctx.strokeStyle = "#c4b5fd";
            ctx.beginPath(); ctx.moveTo(dots[i].x, dots[i].y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    draw();

    // Click burst of sparkles.
    document.addEventListener("click", e => {
      for (let i = 0; i < 10; i++) {
        const spark = document.createElement("span");
        const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
        const dist = 40 + Math.random() * 45;
        spark.className = "spark";
        spark.textContent = ["✦", "✳", "●"][i % 3];
        spark.style.left = e.clientX + "px";
        spark.style.top = e.clientY + "px";
        spark.style.color = sparkColors[i % 4];
        spark.style.setProperty("--dx", Math.cos(angle) * dist + "px");
        spark.style.setProperty("--dy", Math.sin(angle) * dist + "px");
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 800);
      }
    });
  }

  // Welcome notification on the home page.
  if (document.body.querySelector(".hero")) {
    window.setTimeout(() => {
      console.info("Welcome to Khairul Hakimi's personal website!");
    }, 700);
  }
});
/* =====================================================
   PHOTO / VIDEO SLOTS, LIGHTBOX AND PAGE MUSIC
   ===================================================== */
(function () {
  // ---------- Photo and video slots ----------
  // An empty slot shows a dashed frame with the file name to use.
  // The frame disappears automatically once the file exists.
  const IMG_EXTS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];
  document.querySelectorAll(".slot").forEach(slot => {
    const img = slot.querySelector("img");
    const vid = slot.querySelector("video");

    if (img) {
      const base = img.getAttribute("src").replace(/\.[^./]+$/, "");
      let tried = 0;
      const markEmpty = () => { img.remove(); slot.classList.add("slot-empty"); };
      const tryNext = () => {
        tried++;
        if (tried < IMG_EXTS.length) img.src = base + "." + IMG_EXTS[tried];
        else markEmpty();
      };
      img.addEventListener("error", tryNext);
      if (img.complete && img.naturalWidth === 0) tryNext();
    }

    if (vid) {
      const sources = [...vid.querySelectorAll("source")];
      let failed = 0;
      sources.forEach(src => src.addEventListener("error", () => {
        failed++;
        if (failed >= sources.length) { vid.remove(); slot.classList.add("slot-empty"); }
      }));
    }
  });

  // ---------- Lightbox (click a photo to enlarge) ----------
  document.addEventListener("click", e => {
    const img = e.target.closest(".slot img");
    if (!img) return;
    const box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = '<img alt=""><p></p>';
    box.querySelector("img").src = img.currentSrc || img.src;
    box.querySelector("img").alt = img.alt;
    box.querySelector("p").textContent = img.alt + " · click anywhere to close";
    const close = () => { box.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = ev => { if (ev.key === "Escape") close(); };
    box.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(box);
  });

  // ---------- Short music loop for every page ----------
  // Each page has its own short melody, generated with the Web Audio API
  // (no audio file needed). To use your own song instead, add a file named
  // audio/<page>.mp3, for example audio/index.mp3 or audio/family.mp3.
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  const PRESETS = {
    index:      { root: 261.63, scale: [0, 2, 4, 7, 9],           bpm: 104, wave: "triangle", melody: [4, 5, 7, -99, 5, 4, 2, -99, 4, 5, 7, 9, 7, 5, 4, -99], bass: [0, -2, -3, -1] },
    biodata:    { root: 220.00, scale: [0, 3, 5, 7, 10],          bpm: 78,  wave: "sine",     melody: [2, -99, 4, -99, 3, 2, -99, 0, 2, -99, 4, 5, 4, -99, 3, -99], bass: [0, -2, -1, -3] },
    experience: { root: 293.66, scale: [0, 2, 4, 7, 9],           bpm: 112, wave: "triangle", melody: [0, -99, 2, 0, 4, -99, 2, -99, 5, 4, 2, 0, 2, -99, -99, -99], bass: [0, -3, -2, -3] },
    education:  { root: 196.00, scale: [0, 2, 4, 7, 9],           bpm: 90,  wave: "sine",     melody: [4, -99, 5, 7, -99, 5, 4, 2, 4, -99, 2, 0, -99, 2, 4, -99], bass: [0, -2, -3, -1] },
    family:     { root: 233.08, scale: [0, 2, 4, 7, 9],           bpm: 72,  wave: "sine",     melody: [7, -99, 9, -99, 7, 5, -99, 4, 5, -99, 7, -99, 4, 2, -99, 0], bass: [0, -2, -3, -1] },
    gallery:    { root: 220.00, scale: [0, 2, 4, 6, 7, 9, 11],    bpm: 84,  wave: "sine",     melody: [7, 9, 11, -99, 9, 7, 6, -99, 4, 6, 7, -99, 9, -99, 7, -99], bass: [0, -3, -2, -4] }
  };
  const preset = PRESETS[page] || PRESETS.index;

  const btn = document.createElement("button");
  btn.className = "music-btn";
  btn.type = "button";
  btn.setAttribute("aria-pressed", "false");
  btn.title = "Play a short background music loop for this page";
  btn.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="music-label">Music: Off</span>';
  document.body.appendChild(btn);
  const label = btn.querySelector(".music-label");

  let ctx = null, master = null, timer = null, step = 0, nextTime = 0;
  let playing = false, fileAudio = null, fileFailed = false;
  const save = v => { try { localStorage.setItem("kh-music", v); } catch (err) {} };
  const wasOn = () => { try { return localStorage.getItem("kh-music") === "on"; } catch (err) { return false; } };

  const freq = (deg, oct) => {
    const n = preset.scale.length;
    const o = Math.floor(deg / n);
    const i = ((deg % n) + n) % n;
    return preset.root * Math.pow(2, (preset.scale[i] + 12 * (o + oct)) / 12);
  };

  const note = (f, t, dur, type, vol) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), lp = ctx.createBiquadFilter();
    osc.type = type; osc.frequency.value = f;
    lp.type = "lowpass"; lp.frequency.value = 2200;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp); lp.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + dur + 0.05);
  };

  const schedule = () => {
    const stepDur = 60 / preset.bpm / 2;
    while (nextTime < ctx.currentTime + 0.3) {
      const m = preset.melody[step % 16];
      if (m !== -99) note(freq(m, 0), nextTime, stepDur * 1.9, preset.wave, 0.16);
      if (step % 4 === 0) note(freq(preset.bass[(step / 4) % 4], -2), nextTime, stepDur * 3.6, "sine", 0.2);
      nextTime += stepDur; step++;
    }
    timer = setTimeout(schedule, 60);
  };

  const startSynth = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      const delay = ctx.createDelay(); delay.delayTime.value = 60 / preset.bpm * 0.75;
      const fb = ctx.createGain(); fb.gain.value = 0.28;
      const wet = ctx.createGain(); wet.gain.value = 0.35;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    step = 0; nextTime = ctx.currentTime + 0.1;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.5, ctx.currentTime, 0.4);
    schedule();
    return true;
  };

  const setState = on => {
    playing = on;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    label.textContent = on ? "Music: On" : "Music: Off";
    save(on ? "on" : "off");
  };

  const start = () => {
    if (playing) return;
    setState(true);
    if (fileFailed) { startSynth(); return; }
    // Try the optional audio/<page>.mp3 first, fall back to the built-in melody.
    const a = new Audio("audio/" + page + ".mp3");
    a.loop = true; a.volume = 0.6;
    a.play().then(() => { fileAudio = a; }).catch(() => { fileFailed = true; if (playing) startSynth(); });
  };

  const stop = () => {
    if (!playing) return;
    setState(false);
    if (fileAudio) { fileAudio.pause(); fileAudio = null; }
    clearTimeout(timer);
    if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  };

  btn.addEventListener("click", () => (playing ? stop() : start()));

  // Browsers block autoplay, so if music was on in the previous page,
  // it resumes at the visitor's first click or key press.
  if (wasOn()) {
    label.textContent = "Music: tap to resume";
    const resume = e => {
      if (btn.contains(e.target)) return;
      document.removeEventListener("pointerdown", resume);
      document.removeEventListener("keydown", resume);
      start();
    };
    document.addEventListener("pointerdown", resume);
    document.addEventListener("keydown", resume);
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx || !playing) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
})();
