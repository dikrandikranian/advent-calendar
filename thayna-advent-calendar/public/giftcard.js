/* The gift pop-up, shared by the calendar and the admin preview. */
(() => {
  "use strict";
  const MONTH = "December";

  const html = `
  <div class="modal" id="modal" hidden>
    <div class="modal-backdrop" data-close></div>
    <article class="gift-card" role="dialog" aria-modal="true" aria-labelledby="giftTitle">
      <button class="close" data-close aria-label="Close">×</button>
      <div class="ribbon"><span id="giftDate"></span></div>
      <div class="gift-inner">
        <div class="gift-icon" id="giftIcon"></div>
        <h2 id="giftTitle"></h2>
        <p class="gift-message" id="giftMessage"></p>
        <div class="gift-choices" id="giftChoices" hidden></div>
        <figure class="gift-image" id="giftImageWrap" hidden><img id="giftImage" alt="" /></figure>
        <figure class="gift-video" id="giftVideo" hidden></figure>

        <section class="voucher" id="voucher" hidden>
          <div class="voucher-top">
            <span class="voucher-kicker">✦ Gift card ✦</span>
            <span class="voucher-value" id="vValue"></span>
          </div>
          <div class="voucher-body">
            <div class="vrow" id="vCodeRow" hidden>
              <span class="vlabel">Code</span>
              <div class="vcode"><code id="vCode"></code><button class="copy" data-copy="vCode" type="button">Copy</button></div>
            </div>
            <div class="vrow" id="vPinRow" hidden>
              <span class="vlabel">PIN</span>
              <div class="vcode"><code id="vPin"></code><button class="copy" data-copy="vPin" type="button">Copy</button></div>
            </div>
            <div class="vqr" id="vQrWrap" hidden>
              <div class="qrbox" id="vQr"></div>
              <span class="vhint">Show this at the counter or scan it</span>
            </div>
          </div>
          <a class="vdownload" id="vDownload" hidden download>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span id="vDownloadLabel">Download</span>
          </a>
        </section>

        <a class="gift-link" id="giftLink" target="_blank" rel="noopener" hidden></a>
        <div class="gift-sign">✦ ✦ ✦</div>
      </div>
    </article>
  </div>`;
  document.body.insertAdjacentHTML("beforeend", html);
  const $ = (id) => document.getElementById(id);

  function qrSvg(text) {
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(unescape(encodeURIComponent(text)));
      qr.make();
      return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    } catch (e) { return ""; }
  }

  // ---- video gifts: a link to YouTube, Google Drive, Vimeo or an .mp4 plays inside the pop-up ----
  const vcss = document.createElement("style");
  vcss.textContent = `
.gift-video { position: relative; margin: 18px auto 6px; padding: 8px 8px 26px; background: #fff; border-radius: 4px; width: min(100%, 440px);
  box-shadow: 0 0 0 1px #e6c36a, 0 10px 24px rgba(60, 30, 0, .3); transform: rotate(-1.5deg); }
.gift-video .vstage { position: relative; aspect-ratio: 16 / 9; border-radius: 2px; overflow: hidden; background: radial-gradient(circle at 50% 40%, #7a1322, #2a0309); }
.gift-video.tall { width: min(80%, 300px); }
.gift-video.tall .vstage { aspect-ratio: 9 / 16; }
.gift-video .vposter { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.gift-video .vplay { position: absolute; inset: 0; margin: auto; width: 84px; height: 84px; border: 0; border-radius: 50%; cursor: pointer;
  background: var(--foil, linear-gradient(135deg,#fff3c9,#e6c36a,#b8892f)); background-size: 220% auto; animation: shine 6s linear infinite;
  box-shadow: 0 8px 26px rgba(0,0,0,.45), 0 0 0 6px rgba(255,243,201,.35); display: grid; place-items: center; transition: transform .2s; }
.gift-video .vplay:hover { transform: scale(1.07); }
.gift-video .vplay svg { width: 34px; height: 34px; margin-left: 6px; fill: #4a0610; }
.gift-video .vcap { position: absolute; left: 0; right: 0; bottom: 4px; text-align: center; font-family: "Cinzel Decorative", serif; font-size: .78rem;
  letter-spacing: .08em; color: #8a1a2b; }
.gift-video video { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #000; }
.gift-video iframe { position: absolute; left: 0; top: 0; border: 0; background: #000; transform-origin: 0 0; }
.gift-choices { margin: 20px auto 4px; max-width: 420px; display: grid; gap: 12px; }
.gift-choice { appearance: none; border: 0; cursor: pointer; width: 100%; padding: 16px 18px; border-radius: 16px; text-align: center;
  font-family: "Cinzel Decorative", serif; font-weight: 700; font-size: 1rem; letter-spacing: .03em; line-height: 1.3; color: #4a0610;
  background: var(--foil, linear-gradient(135deg,#fff3c9,#e6c36a,#b8892f)); background-size: 220% auto; animation: shine 6s linear infinite;
  box-shadow: 0 6px 16px rgba(120, 80, 10, .35), inset 0 0 0 1px rgba(255, 255, 255, .6); transition: transform .15s, opacity .3s, filter .3s; }
.gift-choice:hover { transform: translateY(-2px); }
.gift-choice:disabled { cursor: default; transform: none; }
.gift-choices .or { font-family: "Great Vibes", cursive; font-size: 1.6rem; color: #9a7424; line-height: .6; }
.gift-choices.made .gift-choice:not(.picked) { opacity: .45; filter: grayscale(.6); }
.gift-choice.picked { background: linear-gradient(135deg, #b3203a, #6e0a1c); color: #fff3c9; animation: none;
  box-shadow: 0 0 0 3px #e6c36a, 0 10px 26px rgba(110, 10, 28, .45); }
.gift-choice.picked::after { content: " ✓"; }
.gift-choice-note { margin: 4px 0 0; font-size: 1.05rem; line-height: 1.45; color: #6e0a1c; }
.gift-choice-note small { display: block; margin-top: 4px; font-size: .92rem; opacity: .75; font-style: italic; }
.gift-link.gift-video-open { display: block; margin: 6px auto 0; padding: 4px; background: none; box-shadow: none; animation: none;
  font-family: inherit; font-weight: 400; font-size: .95rem; letter-spacing: 0; color: #9a7424; text-decoration: underline; opacity: .85; }`;
  document.head.appendChild(vcss);

  function videoOf(url) {
    if (!url) return null;
    let u; try { u = new URL(url); } catch (e) { return null; }
    const h = u.hostname.replace(/^www\.|^m\./, "");
    let m;
    if (h === "youtu.be") return { embed: `https://www.youtube.com/embed/${u.pathname.slice(1)}?autoplay=1&playsinline=1&rel=0` };
    if (h.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") || ((m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)) && m[1]);
      if (id) return { embed: `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0`, tall: u.pathname.includes("/shorts/") };
    }
    if (h === "drive.google.com") {
      const id = ((m = u.pathname.match(/\/file\/d\/([\w-]+)/)) && m[1]) || u.searchParams.get("id");
      if (id) return { embed: `https://drive.google.com/file/d/${id}/preview` };
    }
    if (h === "vimeo.com" && (m = u.pathname.match(/^\/(\d+)/))) return { embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1` };
    if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return { file: url };
    return null;
  }

  function stopVideo() { const v = $("giftVideo"); v.innerHTML = ""; v.hidden = true; }

  function showVideo(g, vid) {
    const box = $("giftVideo");
    const tall = vid.tall || /vertical|tall|portrait/i.test(g.linkLabel || "");
    box.classList.toggle("tall", !!tall);
    box.innerHTML = `<div class="vstage">${g.image ? `<img class="vposter" src="${g.image}" alt="" />` : ""}
      <button class="vplay" type="button" aria-label="Play video"><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg></button></div>
      <span class="vcap">▶ press play</span>`;
    box.hidden = false;
    box.querySelector(".vplay").onclick = () => {
      const st = box.querySelector(".vstage");
      st.innerHTML = vid.file
        ? `<video src="${vid.file}" controls autoplay playsinline></video>`
        : `<iframe src="${vid.embed}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      box.querySelector(".vcap").textContent = "";
      const f = st.querySelector("iframe");
      if (f) {
        // players like Google Drive need a minimum width, so draw them larger and scale down to fit the frame
        const fit = () => { const w = st.clientWidth, h = st.clientHeight; if (!w) return;
          const W = Math.max(w, 400), H = Math.round(W * h / w);
          f.style.width = W + "px"; f.style.height = H + "px"; f.style.transform = `scale(${w / W})`; };
        fit();
        if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(st); }
      }
    };
  }

  // ---- "choose your gift" days: she taps an option and you get notified ----
  const isAdminPage = /admin/.test(location.pathname);
  function showChoices(g) {
    const box = $("giftChoices");
    const choices = Array.isArray(g.choices) ? g.choices : [];
    if (!choices.length) { box.hidden = true; box.innerHTML = ""; return; }
    let chosen = g.chosen ? g.chosen.index : null;
    let busy = false;
    const draw = (note) => {
      box.classList.toggle("made", chosen !== null);
      box.innerHTML = choices.map((c, i) =>
        (i ? `<span class="or">or</span>` : "") +
        `<button class="gift-choice${i === chosen ? " picked" : ""}" type="button" data-i="${i}">${esc(c)}</button>`).join("") +
        (chosen !== null ? `<p class="gift-choice-note">${note || "Got it! I've been notified, and I'll make it happen 🤍"}<small>Changed your mind? Just tap the other one.</small></p>` : "");
      box.querySelectorAll(".gift-choice").forEach((b) => (b.onclick = () => pick(Number(b.dataset.i))));
    };
    async function pick(i) {
      if (busy || i === chosen) return;
      busy = true;
      box.querySelectorAll(".gift-choice").forEach((b) => (b.disabled = true));
      const btn = box.querySelector(`[data-i="${i}"]`); const label = btn.textContent; btn.textContent = "Sending…";
      try {
        if (!isAdminPage) {
          const r = await fetch("/api/choose", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ day: g.day, index: i }) });
          if (!r.ok) throw new Error(r.status);
        }
        chosen = i; g.chosen = { index: i, label: choices[i] };
        draw(isAdminPage ? "Preview only: nothing was sent." : null);
      } catch (e) {
        btn.textContent = label;
        draw(); if (chosen === null) box.insertAdjacentHTML("beforeend", `<p class="gift-choice-note">Hmm, that didn't go through. Please try again in a moment.</p>`);
      }
      busy = false;
    }
    draw();
    box.hidden = false;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function show(g) {
    $("giftDate").textContent = `${MONTH} ${g.day}`;
    $("giftIcon").innerHTML = window.svgIcon((window.DAY_ICONS || {})[g.day]);
    $("giftTitle").textContent = g.title || `Day ${g.day}`;
    $("giftMessage").textContent = g.message || "";
    $("giftMessage").hidden = !g.message;
    showChoices(g);

    const vid = videoOf(g.link);
    stopVideo();
    if (vid) { showVideo(g, vid); $("giftImageWrap").hidden = true; }
    else if (g.image) { $("giftImage").src = g.image; $("giftImageWrap").hidden = false; }
    else { $("giftImage").removeAttribute("src"); $("giftImageWrap").hidden = true; }

    // voucher
    const hasQr = !!(g.qr || g.qrText);
    const hasVoucher = !!(g.code || g.pin || hasQr || g.file || g.value);
    $("voucher").hidden = !hasVoucher;
    $("vValue").textContent = g.value || "";
    $("vValue").hidden = !g.value;
    $("vCode").textContent = g.code || ""; $("vCodeRow").hidden = !g.code;
    $("vPin").textContent = g.pin || ""; $("vPinRow").hidden = !g.pin;
    $("vQrWrap").hidden = !hasQr;
    $("vQr").innerHTML = g.qr ? `<img src="${g.qr}" alt="QR code" />` : g.qrText ? qrSvg(g.qrText) : "";
    const dl = $("vDownload");
    dl.onclick = null;
    if (g.file) {
      dl.href = g.file.url; dl.setAttribute("download", g.file.name || "gift");
      $("vDownloadLabel").textContent = "Download your gift";
      dl.hidden = false;
    } else if (g.code || hasQr) {
      dl.href = "#"; dl.removeAttribute("download");
      $("vDownloadLabel").textContent = "Download gift card";
      dl.onclick = (e) => { e.preventDefault(); downloadCard(g); };
      dl.hidden = false;
    } else dl.hidden = true;

    const link = $("giftLink");
    link.classList.remove("gift-video-open");
    if (vid) { link.href = g.link; link.textContent = "Trouble playing? Open the video ↗"; link.classList.add("gift-video-open"); link.hidden = false; }
    else if (g.link) { link.href = g.link; link.textContent = g.linkLabel || "Open your surprise"; link.hidden = false; }
    else link.hidden = true;

    document.querySelectorAll(".copy").forEach((b) => (b.textContent = "Copy"));
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
    document.querySelector(".gift-card").scrollTop = 0;
  }

  // ---- auto-generated gift card image (code, PIN, QR — never the photo) ----
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  async function qrImage(g) {
    if (g.qr) return loadImg(g.qr);
    const qr = window.qrcode(0, "M");
    qr.addData(unescape(encodeURIComponent(g.qrText))); qr.make();
    return loadImg(qr.createDataURL(12, 2));
  }

  async function downloadCard(g) {
    const btn = $("vDownloadLabel"); const before = btn.textContent; btn.textContent = "Preparing…";
    try {
      await document.fonts.ready;
      const W = 1080, H = 1560, c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d");
      const GOLD = "#e6c36a", LIGHT = "#fff3c9", CREAM = "#fbf1dc", INK = "#4a0610";
      const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#ad2236"); bg.addColorStop(1, "#4d0812");
      x.fillStyle = bg; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(255,255,255,.035)"; x.lineWidth = 8;
      for (let i = -H; i < W; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
      const rr = (x0, y0, w, h, r) => { x.beginPath(); x.roundRect(x0, y0, w, h, r); };
      x.lineWidth = 6; x.strokeStyle = GOLD; rr(28, 28, W - 56, H - 56, 38); x.stroke();
      x.lineWidth = 2; rr(50, 50, W - 100, H - 100, 28); x.stroke();
      x.textAlign = "center"; x.textBaseline = "alphabetic";
      const fit = (t, font, size, max) => { let s = size; do { x.font = font.replace("{s}", s); s -= 2; } while (x.measureText(t).width > max && s > 14); };
      const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } x.closePath(); x.fill(); };
      x.fillStyle = GOLD; star(W / 2, 118, 28);
      x.fillStyle = LIGHT; x.font = '700 30px "Cinzel Decorative", Georgia, serif'; x.fillText("THAYNA'S ADVENT CALENDAR", W / 2, 192);
      x.fillStyle = GOLD; x.font = '400 64px "Great Vibes", cursive'; x.fillText(`${MONTH} ${g.day}`, W / 2, 262);
      x.fillRect(220, 296, W - 440, 2);
      const title = (g.title || "Your gift").replace(/^[^\p{L}\p{N}]+/u, "");
      x.fillStyle = CREAM; fit(title, '700 {s}px "Cormorant Garamond", Georgia, serif', 68, W - 200); x.fillText(title, W / 2, 380);
      let y = 410;
      if (g.value) { x.fillStyle = GOLD; x.font = '700 44px "Cinzel Decorative", Georgia, serif'; x.fillText(g.value, W / 2, 462); y = 490; }
      if (g.qr || g.qrText) {
        const img = await qrImage(g); const qs = 500, qx = (W - qs) / 2, qy = y + 30;
        x.fillStyle = LIGHT; rr(qx - 34, qy - 34, qs + 68, qs + 68, 34); x.fill();
        x.fillStyle = "#fff"; rr(qx - 22, qy - 22, qs + 44, qs + 44, 26); x.fill();
        x.imageSmoothingEnabled = false; x.drawImage(img, qx, qy, qs, qs);
        x.fillStyle = CREAM; x.font = 'italic 34px "Cormorant Garamond", Georgia, serif'; x.fillText("Show this QR at the counter", W / 2, qy + qs + 82);
        y = qy + qs + 110;
      }
      const field = (label, value) => {
        x.fillStyle = GOLD; x.font = '700 28px "Cinzel Decorative", Georgia, serif'; x.fillText(label, W / 2, y + 30);
        x.fillStyle = "#fbf4e4"; rr(130, y + 48, W - 260, 100, 20); x.fill(); x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
        x.fillStyle = INK; fit(value, '700 {s}px ui-monospace, Menlo, Consolas, monospace', 54, W - 320); x.fillText(value, W / 2, y + 116);
        y += 175;
      };
      if (g.code) field("GIFT CARD CODE", g.code);
      if (g.pin) field("PIN", g.pin);
      x.fillStyle = GOLD; star(W / 2 - 56, H - 92, 11); star(W / 2, H - 92, 15); star(W / 2 + 56, H - 92, 11);
      // crop unused space at the bottom
      const out = document.createElement("canvas"); const h = Math.min(H, Math.max(y + 170, 900));
      if (h < H) {
        out.width = W; out.height = h; const o = out.getContext("2d"); o.drawImage(c, 0, 0);
        o.fillStyle = bg; // redraw bottom frame
        o.strokeStyle = GOLD; o.lineWidth = 6; o.beginPath(); o.roundRect(28, 28, W - 56, h - 56, 38); o.stroke();
        o.lineWidth = 2; o.beginPath(); o.roundRect(50, 50, W - 100, h - 100, 28); o.stroke();
        o.fillStyle = GOLD; const s2 = (cx, cy, r) => { o.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; o.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } o.closePath(); o.fill(); };
        s2(W / 2 - 56, h - 92, 11); s2(W / 2, h - 92, 15); s2(W / 2 + 56, h - 92, 11);
      }
      const final = h < H ? out : c;
      const blob = await new Promise((r) => final.toBlob(r, "image/png"));
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `December-${g.day}-gift-card.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      btn.textContent = before;
    } catch (e) {
      btn.textContent = "Couldn't save — take a screenshot instead";
      setTimeout(() => (btn.textContent = before), 4000);
    }
  }

  function close() { stopVideo(); $("modal").hidden = true; document.body.style.overflow = ""; }

  async function copy(btn) {
    const text = $(btn.dataset.copy).textContent;
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($(btn.dataset.copy));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { document.execCommand("copy"); } catch (_) {}
    }
    btn.textContent = "Copied ✓";
    setTimeout(() => (btn.textContent = "Copy"), 1800);
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
    const c = e.target.closest(".copy"); if (c) copy(c);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  window.GiftCard = { show, close };
})();
