(() => {
  "use strict";

  // Scrambled door order, like a real advent calendar
  const ORDER = [7, 14, 1, 22, 10, 3, 18, 24, 5, 12, 20, 9, 16, 2, 11, 23, 6, 19, 13, 4, 21, 8, 15, 17];
  // [columns, rows] for the special doors
  const SPANS = { 24: [2, 2], 2: [2, 1], 17: [2, 1], 18: [2, 1], 21: [2, 1], 23: [2, 1], 7: [1, 2], 8: [1, 2], 12: [1, 2], 16: [1, 2] };
  const THEMES = ["red", "green", "gold", "navy", "plaid", "candy", "cream", "ice"];
  const ICON_FOR = {
    1: "star", 2: "ornament", 3: "candle", 4: "mitten", 5: "bell", 6: "tree", 7: "snowflake", 8: "ginger",
    9: "gift", 10: "holly", 11: "candy", 12: "wreath", 13: "moon", 14: "stocking", 15: "globe", 16: "ornament",
    17: "bell", 18: "candy", 19: "snowflake", 20: "heart", 21: "gift", 22: "holly", 23: "tree", 24: "star",
  };
  const DEMO_GIFTS = {
    1: { title: "Let the countdown begin!", message: "Every day until Christmas, a little something is waiting for you behind one of these doors.\n\nToday: a hot chocolate date, on me. ☕" },
    2: { title: "Cozy night in", message: "Blanket, popcorn and your pick of Christmas movie tonight." },
    3: { title: "A song for you", message: "This one always makes me think of you.", link: "https://open.spotify.com", linkLabel: "Play it" },
    4: { title: "Something warm", message: "Look in the top drawer of your desk… 🧣" },
    5: { title: "Breakfast in bed", message: "Tomorrow morning. Pancakes. No arguments." },
    6: { title: "Little love note", message: "You make every December brighter. ✨" },
    7: { title: "Treasure hunt", message: "Your first clue is hidden somewhere green and sparkly…" },
    8: { title: "Dinner is booked", message: "Saturday, 8pm. Dress up a little — it's somewhere special." },
  };

  const $ = (s) => document.querySelector(s);
  const calendarEl = $("#calendar");
  let state = null;
  let offset = 0; // server clock minus device clock
  let demo = false;
  const demoOpened = new Set([1, 2, 3, 4, 5, 6]);

  const serverNow = () => Date.now() + offset;
  const fmtDate = (d) => `December ${d}`;

  // ---------- data ----------
  async function loadState() {
    const forceDemo = new URLSearchParams(location.search).has("demo");
    if (!forceDemo) {
      try {
        const r = await fetch("/api/state", { cache: "no-store" });
        if (!r.ok) throw new Error(r.status);
        const ct = r.headers.get("content-type") || "";
        if (!ct.includes("json")) throw new Error("no api");
        state = await r.json();
        offset = state.now - Date.now();
        demo = false;
        return;
      } catch (e) { /* fall through to preview mode */ }
    }
    demo = true;
    $("#demoBanner").hidden = false;
    const y = new Date().getFullYear();
    offset = Date.UTC(y, 11, 8, 18, 0) - Date.now(); // pretend it's Dec 8, 3pm in Brazil
    state = {
      year: y, name: "Thayna",
      days: Array.from({ length: 24 }, (_, i) => ({
        day: i + 1, unlocked: i + 1 <= 8, opened: demoOpened.has(i + 1), unlockAt: Date.UTC(y, 11, i + 1, 3),
      })),
    };
  }

  async function openGift(day) {
    if (demo) {
      const g = DEMO_GIFTS[day];
      if (!g) return { empty: true };
      const first = !demoOpened.has(day);
      demoOpened.add(day);
      return { gift: { day, image: null, link: "", linkLabel: "", ...g }, first };
    }
    const r = await fetch("/api/open", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ day }),
    });
    return r.json();
  }

  // ---------- render ----------
  function render() {
    const name = state.name || "Thayna";
    $("#titleName").textContent = /s$/i.test(name) ? `${name}'` : `${name}'s`;
    document.title = `${$("#titleName").textContent} Advent Calendar`;

    calendarEl.innerHTML = "";
    ORDER.forEach((day, i) => {
      const info = state.days[day - 1];
      const [w, h] = SPANS[day] || [1, 1];
      const theme = day === 24 ? "gold" : THEMES[i % THEMES.length];
      const cell = document.createElement("div");
      cell.className = `cell t-${theme}${w > 1 && h > 1 ? " big" : w > 1 ? " wide" : ""}`;
      cell.style.gridColumn = `span ${w}`;
      cell.style.gridRow = `span ${h}`;
      cell.dataset.day = day;
      cell.innerHTML = `
        <div class="inside"><div class="inside-label"><span class="big">${day === 24 ? "Merry Christmas" : "Opened"}</span><small>tap to see again</small></div></div>
        <button class="door" aria-label="Door ${day}">
          <span class="face front" style="--sd:${(i * 0.37) % 7}s">
            <span class="frame"></span>
            <span class="num">${day}</span>
            <span class="medal">${window.svgIcon(ICON_FOR[day])}</span>
            <span class="shine"></span>
          </span>
          <span class="face back"></span>
        </button>`;
      setCellState(cell, info);
      cell.addEventListener("click", () => onCellClick(cell));
      calendarEl.appendChild(cell);
    });
    sizeCells();
  }

  function setCellState(cell, info) {
    cell.classList.remove("locked", "ready", "open");
    cell.querySelector(".tag")?.remove();
    if (!info.unlocked) cell.classList.add("locked");
    else if (info.opened) cell.classList.add("open");
    else {
      cell.classList.add("ready");
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = "Open me";
      cell.querySelector(".face.front").appendChild(tag);
    }
  }

  function sizeCells() {
    const cols = getComputedStyle(calendarEl).gridTemplateColumns.split(" ").length;
    const gap = parseFloat(getComputedStyle(calendarEl).columnGap) || 12;
    const cell = (calendarEl.clientWidth - gap * (cols - 1)) / cols;
    calendarEl.style.setProperty("--cell", `${Math.floor(cell)}px`);
  }

  // ---------- interactions ----------
  async function onCellClick(cell) {
    const day = Number(cell.dataset.day);
    const info = state.days[day - 1];
    if (cell.classList.contains("loading")) return;

    if (!info.unlocked) {
      cell.classList.remove("shake"); void cell.offsetWidth; cell.classList.add("shake");
      setTimeout(() => cell.classList.remove("shake"), 520);
      const left = info.unlockAt - serverNow();
      toast(`Not yet! Door <b>${day}</b> opens on ${fmtDate(day)} at midnight — in <b>${fmtLeft(left)}</b> ✨`);
      return;
    }

    cell.classList.add("loading");
    let res;
    try { res = await openGift(day); } catch (e) { res = { error: true }; }
    cell.classList.remove("loading");

    if (res.locked) {
      info.unlocked = false; setCellState(cell, info);
      toast(`Almost! Door <b>${day}</b> opens in <b>${fmtLeft(res.unlockAt - serverNow())}</b>`);
      return;
    }
    if (res.error || (!res.gift && !res.empty)) { toast("Hmm, the elves dropped something. Try again in a moment."); return; }
    if (res.empty) {
      cell.classList.add("open", "peek");
      setTimeout(() => cell.classList.remove("open", "peek"), 1400);
      toast("This surprise is still being wrapped by the elves… check back a little later 🎁");
      return;
    }

    const wasOpen = info.opened;
    info.opened = true;
    setCellState(cell, info);
    setTimeout(() => {
      showGift(res.gift);
      if (!wasOpen || res.first) confetti(cell);
    }, wasOpen ? 0 : 750);
  }

  function showGift(g) {
    $("#giftDate").textContent = fmtDate(g.day);
    $("#giftIcon").innerHTML = window.svgIcon(ICON_FOR[g.day]);
    $("#giftTitle").textContent = g.title || `Day ${g.day}`;
    $("#giftMessage").textContent = g.message || "";
    $("#giftMessage").hidden = !g.message;
    const wrap = $("#giftImageWrap"), img = $("#giftImage");
    if (g.image) { img.src = g.image; wrap.hidden = false; } else { img.removeAttribute("src"); wrap.hidden = true; }
    const link = $("#giftLink");
    if (g.link) { link.href = g.link; link.textContent = g.linkLabel || "Open your surprise"; link.hidden = false; }
    else link.hidden = true;
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    $(".gift-card").scrollTop = 0;
  }
  function closeModal() { $("#modal").hidden = true; document.body.style.overflow = ""; }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  let toastTimer;
  function toast(html) {
    const t = $("#toast");
    t.innerHTML = html;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3800);
  }

  // ---------- countdown ----------
  function fmtLeft(ms) {
    ms = Math.max(0, ms);
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s % 60}s`;
  }
  function clock(ms) {
    ms = Math.max(0, ms);
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    const p = (n) => String(n).padStart(2, "0");
    const hms = `${p(Math.floor((s % 86400) / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
    return d > 0 ? `${d}d ${hms}` : hms;
  }

  let reloading = false;
  function tick() {
    if (!state) return;
    const el = $("#countdown");
    const next = state.days.find((d) => !d.unlocked);
    const xmas = Date.UTC(state.year, 11, 25, 3);
    const daysToXmas = Math.ceil((xmas - serverNow()) / 86400000);
    if (!next) {
      el.innerHTML = daysToXmas <= 0 ? `✦ Merry Christmas, ${state.name}! ✦` : `<span>All doors are open</span><span class="sep">✦</span><span><b>${daysToXmas}</b> ${daysToXmas === 1 ? "day" : "days"} until Christmas</span>`;
      return;
    }
    const left = next.unlockAt - serverNow();
    if (left <= 0 && !reloading && !demo) {
      reloading = true;
      loadState().then(() => { render(); reloading = false; });
    }
    const label = next.day === 1 ? "The first door opens in" : `Door ${next.day} opens in`;
    el.innerHTML = `<span>${label} <b>${clock(left)}</b></span><span class="sep">✦</span><span><b>${daysToXmas}</b> days until Christmas</span>`;
  }

  // ---------- decorations ----------
  function lights() {
    const host = $("#lights");
    const w = window.innerWidth;
    const n = Math.max(8, Math.round(w / 46));
    const colors = ["#ff4d5e", "#ffd35c", "#4be39a", "#5cc6ff", "#ff9a3c", "#ff6ad5"];
    const pts = [];
    let html = "";
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w;
      const y = 16 + Math.sin((i / n) * Math.PI * 2 * Math.max(2, n / 8)) * 0 + (i % 2 ? 18 : 26);
      pts.push([x, y - 8]);
      html += `<span class="bulb" style="left:${x}px;top:${y}px;--c:${colors[i % colors.length]};--d:${(i % 5) * 0.45}s"></span>`;
    }
    let d = `M0 6`;
    pts.forEach(([x, y], i) => {
      const px = i === 0 ? 0 : pts[i - 1][0];
      d += ` Q${(px + x) / 2} ${y + 14} ${x} ${y}`;
    });
    d += ` Q${(pts[pts.length - 1][0] + w) / 2} ${pts[pts.length - 1][1] + 14} ${w} 6`;
    host.innerHTML = `<svg class="wire" viewBox="0 0 ${w} 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#1c2b1f" stroke-width="2"/></svg>${html}`;
  }

  function snow() {
    const c = $("#snow"), ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flakes = [], W, H, dpr;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
      const count = Math.round((innerWidth * innerHeight) / (reduce ? 30000 : 9000));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2.2 + 0.6) * dpr,
        s: (Math.random() * 0.6 + 0.35) * dpr, w: Math.random() * Math.PI * 2, o: Math.random() * 0.5 + 0.4,
      }));
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.s; f.w += 0.012; f.x += Math.sin(f.w) * 0.4 * dpr;
        if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.o})`; ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    resize(); frame();
    addEventListener("resize", resize);
  }

  function confetti(fromEl) {
    const c = $("#confetti"), ctx = c.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const r = fromEl.getBoundingClientRect();
    const ox = (r.left + r.width / 2) * dpr, oy = (r.top + r.height / 2) * dpr;
    const cols = ["#e6c36a", "#fff3c9", "#c42c41", "#1d7a5b", "#ffffff", "#f0d27c"];
    const parts = Array.from({ length: 160 }, () => {
      const a = Math.random() * Math.PI * 2, v = (Math.random() * 9 + 4) * dpr;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * dpr, s: (Math.random() * 6 + 4) * dpr,
        rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15, c: cols[(Math.random() * cols.length) | 0], star: Math.random() < 0.3, life: 0 };
    });
    let frameN = 0;
    (function loop() {
      ctx.clearRect(0, 0, c.width, c.height);
      frameN++;
      for (const p of parts) {
        p.vy += 0.22 * dpr; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - frameN / 170);
        if (p.star) { ctx.font = `${p.s * 2}px serif`; ctx.fillText("✦", -p.s, p.s); }
        else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (frameN < 170) requestAnimationFrame(loop); else ctx.clearRect(0, 0, c.width, c.height);
    })();
  }

  // ---------- go ----------
  addEventListener("resize", () => { sizeCells(); lights(); });
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "visible" && !demo) { await loadState(); render(); }
  });
  lights();
  snow();
  loadState().then(() => { render(); tick(); setInterval(tick, 1000); });
})();
