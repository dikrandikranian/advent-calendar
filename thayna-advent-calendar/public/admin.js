(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  let password = sessionStorage.getItem("advent-admin") || localStorage.getItem("advent-admin") || "";
  let data = null;
  const mediaCache = {};

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brTime = (ts) => new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(ts));

  async function api(method, body, query = "", contentType = "application/json") {
    const r = await fetch(`/api/admin${query}`, {
      method,
      headers: { "x-admin-password": password, ...(body ? { "content-type": contentType } : {}) },
      body: body ? (contentType === "application/json" ? JSON.stringify(body) : body) : undefined,
    });
    const out = await r.json().catch(() => ({ error: `Unexpected response (${r.status})` }));
    if (!r.ok) throw Object.assign(new Error(out.error || out.reason || `Error ${r.status}`), { status: r.status });
    return out;
  }

  // ---------- login ----------
  $("#login").addEventListener("submit", async (e) => {
    e.preventDefault();
    password = $("#pw").value;
    $("#loginMsg").textContent = "Checking…";
    try {
      await api("POST", { action: "check" });
      localStorage.setItem("advent-admin", password);
      await start();
    } catch (err) {
      $("#loginMsg").textContent = err.status === 401 ? "That password isn't right." : err.message;
      $("#loginMsg").className = "msg err";
    }
  });
  $("#logout").addEventListener("click", () => {
    localStorage.removeItem("advent-admin"); sessionStorage.removeItem("advent-admin"); location.reload();
  });

  async function start() {
    data = await api("GET");
    $("#login").hidden = true;
    $("#app").hidden = false;
    renderStatus();
    renderDays();
  }

  const filled = (g) => g && (g.title || g.message || g.code || g.link || g.hasImage || g.hasQr || g.hasFile || g.qrText);

  function renderStatus() {
    const opened = data.days.filter((d) => d.openedAt).length;
    const count = data.days.filter((d) => filled(d.gift)).length;
    $("#status").innerHTML = `
      <div><b>${count}</b>/24 gifts wrapped · <b>${opened}</b> opened by ${esc(data.name)}</div>
      <div class="${data.notify.configured ? "ok" : "warn"}">${data.notify.configured
        ? `✓ Phone notifications are on${data.notify.email ? " (with email copy)" : ""}`
        : "⚠ Notifications are off: add NTFY_TOPIC in Netlify → Environment variables"}</div>
      <div class="small">Doors open at midnight Brazil time (America/São Paulo). Now there: ${brTime(data.now)}</div>`;
  }

  function mediaBlock(kind, g, label, accept, hint) {
    const has = { image: g.hasImage, qr: g.hasQr, file: g.hasFile }[kind];
    return `
      <label>${label}</label>
      <div class="imgbox" data-kind="${kind}">
        <span class="thumb">${kind === "file" && has ? `<span class="fname">📎 ${esc(g.fileName || "file")}</span>` : ""}</span>
        <span class="btn ghost file">${has ? "Replace" : "Upload"}<input type="file" accept="${accept}" data-upload="${kind}" /></span>
        ${has ? `<button type="button" class="btn ghost" data-act="remove" data-kind="${kind}">Remove</button>` : ""}
      </div>
      ${hint ? `<div class="small hintline">${hint}</div>` : ""}`;
  }

  function renderDays() {
    const host = $("#days");
    const openState = new Set([...host.querySelectorAll("details[open]")].map((d) => d.dataset.day));
    host.innerHTML = "";
    data.days.forEach((d) => {
      const g = d.gift || {};
      const el = document.createElement("details");
      el.className = "panel day";
      el.dataset.day = d.day;
      if (openState.has(String(d.day))) el.open = true;
      const chips = [
        d.openedAt ? `<span class="chip open">Opened ${brTime(d.openedAt)}</span>`
          : d.unlocked ? `<span class="chip live">Unlocked · not opened yet</span>`
          : `<span class="chip">Opens Dec ${d.day}, 00:00</span>`,
        g.code ? `<span class="chip">🎟️ code</span>` : "",
        g.hasQr || g.qrText ? `<span class="chip">▦ QR</span>` : "",
        g.hasFile ? `<span class="chip">📎 file</span>` : "",
        g.hasImage ? `<span class="chip">📷 photo</span>` : "",
        g.link ? `<span class="chip">🔗 link</span>` : "",
      ].join("");
      el.innerHTML = `
        <summary>
          <span class="dnum">${d.day}</span>
          <span class="sumtext"><div class="t ${g.title ? "" : "empty"}">${esc(g.title || "No gift yet")}</div><div class="chips">${chips}</div></span>
          <span class="chev">❯</span>
        </summary>
        <div class="body">
          <h3 class="sect">The gift</h3>
          <label>Title</label>
          <input type="text" name="title" maxlength="140" placeholder="e.g. 🍦 Gelato date at Bacio di Latte" value="${esc(g.title)}" />
          <label>Message</label>
          <textarea name="message" maxlength="5000" placeholder="Write something sweet…">${esc(g.message)}</textarea>
          ${mediaBlock("image", g, "Photo (optional)", "image/*")}

          <h3 class="sect">Gift card <span class="small">— leave empty if not a gift card</span></h3>
          <div class="two">
            <div><label>Code</label><input type="text" name="code" maxlength="300" autocomplete="off" spellcheck="false" placeholder="Paste the gift card code" value="${esc(g.code)}" /></div>
            <div><label>Value</label><input type="text" name="value" maxlength="40" placeholder="R$30" value="${esc(g.value)}" /></div>
          </div>
          <label>PIN (if there is one)</label>
          <input type="text" name="pin" maxlength="100" autocomplete="off" spellcheck="false" value="${esc(g.pin)}" />
          ${mediaBlock("qr", g, "QR code image", "image/*", "Upload the QR from Bitrefill (screenshot or saved image) — or fill the box below to generate one.")}
          <label>…or make a QR from text</label>
          <div class="row nowrap"><input type="text" name="qrText" maxlength="1000" autocomplete="off" spellcheck="false" placeholder="Text or link for the QR" value="${esc(g.qrText)}" /><button type="button" class="btn ghost" data-act="qrFromCode">Use code</button></div>
          ${mediaBlock("file", g, "Downloadable file (PDF, image…)", "*/*", "Up to ~5 MB. For videos, upload to Google Drive/YouTube and use the link below.")}

          <h3 class="sect">Button link <span class="small">— optional</span></h3>
          <div class="two">
            <div><label>Link</label><input type="url" name="link" placeholder="https://… (e.g. redeem page)" value="${esc(g.link)}" /></div>
            <div><label>Button text</label><input type="text" name="linkLabel" maxlength="60" placeholder="Redeem now" value="${esc(g.linkLabel)}" /></div>
          </div>

          <div class="row end">
            ${d.openedAt ? `<button type="button" class="btn ghost" data-act="resetOpen" title="Mark as unopened (for testing)">Reset opened</button>` : ""}
            <button type="button" class="btn ghost" data-act="preview">Preview</button>
            <button type="button" class="btn" data-act="save">Save day ${d.day}</button>
          </div>
          <div class="msg"></div>
        </div>`;
      host.appendChild(el);
      if (g.hasImage) loadThumb(d.day, "image", g.imageVersion, el);
      if (g.hasQr) loadThumb(d.day, "qr", g.qrVersion, el);
      wire(el, d.day);
    });
  }

  function mediaURL(day, kind, v) {
    const key = `${day}-${kind}-${v}`;
    if (!mediaCache[key]) {
      mediaCache[key] = fetch(`/api/image?day=${day}&kind=${kind}&v=${v}`, { headers: { "x-admin-password": password } })
        .then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null));
    }
    return mediaCache[key];
  }
  async function loadThumb(day, kind, v, el) {
    const u = await mediaURL(day, kind, v || 1);
    const host = $(`.imgbox[data-kind="${kind}"] .thumb`, el);
    if (u && host) host.innerHTML = `<img src="${u}" alt="" />`;
  }

  function wire(el, day) {
    const msg = $(".msg", el);
    const say = (t, err) => { msg.textContent = t; msg.className = `msg${err ? " err" : ""}`; };
    const val = (n) => $(`[name=${n}]`, el).value;
    const fields = () => ({
      title: val("title"), message: val("message"), link: val("link").trim(), linkLabel: val("linkLabel"),
      code: val("code"), value: val("value"), pin: val("pin"), qrText: val("qrText"),
    });
    const update = (gift) => { data.days[day - 1].gift = gift; renderStatus(); renderDays(); };

    el.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "qrFromCode") { $("[name=qrText]", el).value = val("code"); return; }
      btn.disabled = true;
      try {
        if (act === "save") {
          say("Saving…");
          const r = await api("POST", { action: "save", day, gift: fields() });
          update(r.gift);
          flash(day, "Saved ✓");
        } else if (act === "remove") {
          if (!confirmInline(btn)) { btn.disabled = false; return; }
          await api("POST", { action: "save", day, gift: fields() });
          const r = await api("POST", { action: "removeMedia", day, kind: btn.dataset.kind });
          update(r.gift);
        } else if (act === "resetOpen") {
          await api("POST", { action: "resetOpen", day });
          data.days[day - 1].openedAt = null; renderStatus(); renderDays();
        } else if (act === "preview") {
          const g = data.days[day - 1].gift || {};
          const f = fields();
          window.GiftCard.show({
            day, ...f,
            image: g.hasImage ? await mediaURL(day, "image", g.imageVersion || 1) : null,
            qr: g.hasQr ? await mediaURL(day, "qr", g.qrVersion || 1) : null,
            file: g.hasFile ? { url: await mediaURL(day, "file", g.fileVersion || 1), name: g.fileName } : null,
          });
          btn.disabled = false;
        }
      } catch (err) {
        say(err.message, true);
        btn.disabled = false;
      }
    });

    el.querySelectorAll("[data-upload]").forEach((input) =>
      input.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        const kind = input.dataset.upload;
        if (!file) return;
        try {
          say("Saving text first…");
          await api("POST", { action: "save", day, gift: fields() });
          const blob = kind === "file" ? file : await shrink(file, kind === "qr" ? 1000 : 1600, kind === "qr");
          say(`Uploading (${Math.round(blob.size / 1024)} KB)…`);
          const q = `?day=${day}&kind=${kind}&name=${encodeURIComponent(file.name)}`;
          const r = await api("PUT", blob, q, blob.type || file.type || "application/octet-stream");
          update(r.gift);
          flash(day, "Uploaded ✓");
        } catch (err) { say(err.message, true); }
      })
    );
  }

  function confirmInline(btn) {
    if (btn.dataset.armed) return true;
    btn.dataset.armed = "1"; const t = btn.textContent; btn.textContent = "Tap again to confirm";
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = t; }, 3000);
    return false;
  }

  function flash(day, text) {
    const el = $(`details[data-day="${day}"] .msg`);
    if (el) { el.textContent = text; el.className = "msg"; setTimeout(() => (el.textContent = ""), 2500); }
  }

  /** Resize images in the browser so uploads stay small. QR codes stay as sharp PNGs. */
  async function shrink(file, max, sharp) {
    if (file.type === "image/gif" && file.size < 4.5e6) return file;
    if (sharp && file.size < 1.5e6) return file;
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Couldn't read that image. Try a JPG or PNG.")); i.src = url; });
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext("2d");
      if (sharp) { ctx.imageSmoothingEnabled = false; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise((res) => (sharp ? c.toBlob(res, "image/png") : c.toBlob(res, "image/jpeg", 0.86)));
      if (!blob) throw new Error("Couldn't process that image.");
      return blob;
    } finally { URL.revokeObjectURL(url); }
  }

  $("#testNotify").addEventListener("click", async (e) => {
    const m = $("#topMsg");
    e.target.disabled = true;
    try { await api("POST", { action: "testNotify" }); m.textContent = "Sent! Check your phone 📱"; m.className = "msg"; }
    catch (err) { m.textContent = `Couldn't send: ${err.message}`; m.className = "msg err"; }
    e.target.disabled = false;
  });

  if (password) start().catch(() => { $("#login").hidden = false; });
})();
