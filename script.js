(() => {
  "use strict";

  // ===== Datos del evento =====
  const EVENT_START = new Date("2027-02-26T21:00:00-03:00");
  const RSVP_URL = "https://bloomdate-rsvp.netlify.app/r/cumple-xv-paloma";
  const PLAYLIST_URL = "https://open.spotify.com/playlist/6yiAHK4DJxqzT3hy6B5q0i?si=gqZYQpIdT7yh2ylMRLJkKA";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ===== Intro / música =====
  const splash = $("#splash");
  const audio = $("#song");
  const toggle = $("#musicToggle");

  const setPlaying = (on) => {
    toggle.classList.toggle("is-playing", on);
    toggle.classList.toggle("is-paused", !on);
    toggle.querySelector("span").textContent = on ? "♫" : "Ⅱ";
    toggle.setAttribute("aria-label", on ? "Pausar música" : "Reproducir música");
  };
  const play = () => { audio.volume = 0; audio.play().then(() => { setPlaying(true); fadeVolume(0.85); }).catch(() => setPlaying(false)); };
  const fadeVolume = (target) => {
    const step = () => { audio.volume = Math.min(target, audio.volume + 0.05); if (audio.volume < target) requestAnimationFrame(step); };
    step();
  };

  $$("[data-enter]").forEach((btn) => btn.addEventListener("click", () => {
    if (btn.dataset.enter === "music") play(); else setPlaying(false);
    splash.classList.add("is-gone");
    document.body.classList.remove("is-locked");
    toggle.hidden = false;
    window.scrollTo(0, 0);
    setTimeout(() => splash.remove(), 1400);
  }));
  toggle.addEventListener("click", () => {
    if (audio.paused) play(); else { audio.pause(); setPlaying(false); }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.resume = "1"; }
    else if (!document.hidden && audio.dataset.resume) { delete audio.dataset.resume; play(); }
  });

  // ===== Cuenta regresiva =====
  const cells = { d: $('[data-t="d"]'), h: $('[data-t="h"]'), m: $('[data-t="m"]'), s: $('[data-t="s"]') };
  const tick = () => {
    const left = Math.max(0, EVENT_START - Date.now());
    const v = { d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, "0");
      if (cells[k].textContent !== txt) {
        cells[k].textContent = txt;
        cells[k].classList.remove("tick"); void cells[k].offsetWidth; cells[k].classList.add("tick");
      }
    }
  };
  tick(); setInterval(tick, 1000);

  // ===== Revelado al hacer scroll =====
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); }
  }), { threshold: 0.28 });
  $$("main > section").forEach((s) => io.observe(s));

  // ===== Calendario / links =====
  $("#calendarBtn").addEventListener("click", () => {
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: "Paloma — Mis XV",
      dates: "20270227T000000Z/20270227T080000Z",
      details: "¡Te espero para celebrar mis XV! Dress code: elegante (azul, negro, plateado, dorado y blanco).",
      location: "Fiori Eventos, Mateo Gelves 1051, Belén de Escobar, Buenos Aires"
    });
    window.open(`https://calendar.google.com/calendar/render?${p}`, "_blank", "noopener");
  });
  $("#rsvpBtn").href = RSVP_URL;
  if (PLAYLIST_URL) {
    const b = $("#playlistBtn");
    b.hidden = false;
    b.addEventListener("click", () => window.open(PLAYLIST_URL, "_blank", "noopener"));
  }

  // ===== Modales =====
  const modal = $("#modal");
  const open = (name) => {
    $$("[data-panel]", modal).forEach((p) => (p.hidden = p.dataset.panel !== name));
    $$("[data-copy]", modal).forEach((b) => { if (b.dataset.label) b.textContent = b.dataset.label; });
    modal.hidden = false;
  };
  const close = () => (modal.hidden = true);
  $$("[data-modal]").forEach((b) => b.addEventListener("click", () => open(b.dataset.modal)));
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    b.dataset.label = b.dataset.label || b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); }
    catch {
      const t = document.createElement("textarea"); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand("copy"); t.remove();
    }
    b.textContent = b.dataset.done;
  }));

  // ===== Brillitos flotantes =====
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = $("#glitter");
  if (reduce || !cv.getContext) { cv.remove(); return; }
  const ctx = cv.getContext("2d");
  let W, H, dpr, parts = [];
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
  };
  const spawn = (y) => ({
    x: Math.random() * W, y: y ?? Math.random() * H,
    r: (0.6 + Math.random() * 1.6) * dpr, vy: -(0.08 + Math.random() * 0.25) * dpr, vx: (Math.random() - 0.5) * 0.12 * dpr,
    ph: Math.random() * Math.PI * 2, sp: 0.02 + Math.random() * 0.04, star: Math.random() < 0.22
  });
  resize(); addEventListener("resize", resize);
  parts = Array.from({ length: innerWidth < 800 ? 34 : 48 }, () => spawn());
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.ph += p.sp;
      if (p.y < -10) Object.assign(p, spawn(H + 10));
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(p.ph));
      ctx.globalAlpha = a * 0.85;
      if (p.star) {
        const s = p.r * 3.2;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s); ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s); ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s); ctx.fill();
      } else {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
        g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,220,230,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
})();


// ===== Efecto bola de disco (cuenta regresiva + dress code) =====
(() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  document.querySelectorAll("section.disco").forEach((sec) => {
    const stage = sec.querySelector(".stage");
    const fx = document.createElement("div");
    fx.className = "disco-fx";
    fx.setAttribute("aria-hidden", "true");
    const balls = sec.dataset.balls.split(";").map((b) => b.split(",").map(Number));
    // rotating light beams from the main ball
    const [bx, by] = balls[0];
    const beams = document.createElement("div");
    beams.className = "disco-beams";
    beams.style.left = bx + "%"; beams.style.top = by + "%";
    fx.append(beams, beams.cloneNode());
    // glow + twinkling flares on every ball
    balls.forEach(([x, y, k], i) => {
      const g = document.createElement("span");
      g.className = "disco-glow";
      g.style.cssText = `left:${x}%;top:${y}%;--k:${k}`;
      fx.append(g);
      for (let j = 0; j < 3; j++) {
        const f = document.createElement("span");
        f.className = "disco-flare" + (j ? " is-small" : "");
        f.style.cssText = `left:${x + rnd(-6, 6) * k}%;top:${y + rnd(-3, 3) * k}%;--k:${k};--dl:${(i * .9 + j * 1.1).toFixed(2)}s`;
        fx.append(f);
      }
    });
    // reflected light spots sweeping across, like a turning mirror ball
    const n = innerWidth < 800 ? 34 : 40;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "disco-spot";
      const t = rnd(9, 16);
      s.style.cssText = `--y:${rnd(2, 96).toFixed(1)}%;--s:${rnd(2.4, 6).toFixed(2)}cqw;--r:${rnd(-25, 25).toFixed(0)}deg;--t:${t.toFixed(1)}s;--dl:${(-rnd(0, t)).toFixed(1)}s;--o:${rnd(.55, 1).toFixed(2)}`;
      fx.append(s);
    }
    stage.insertBefore(fx, stage.querySelector(".stage__img").nextSibling);
  });
  // only animate while visible
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-playing", e.isIntersecting)));
  document.querySelectorAll("section.disco").forEach((s) => io.observe(s));
})();
