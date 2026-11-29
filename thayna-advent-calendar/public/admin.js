(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const ICON_FOR = {
    1: "star", 2: "ornament", 3: "candle", 4: "mitten", 5: "bell", 6: "tree", 7: "snowflake", 8: "ginger",
    9: "gift", 10: "holly", 11: "candy", 12: "wreath", 13: "moon", 14: "stocking", 15: "globe", 16: "ornament",
    17: "bell", 18: "candy", 19: "snowflake", 20: "heart", 21: "gift", 22: "holly", 23: "tree", 24: "star",
  };
  let password = sessionStorage.getItem("advent-admin") || localStorage.getItem("advent-admin") || "";
  let data = null;
  const imageCache = {};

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

  function renderStatus() {
    const opened = data.days.filter((d) => d.openedAt).length;
    const filled = data.days.filter((d) => d.gift && (d.gift.title || d.gift.message || d.gift.hasImage || d.gift.link)).length;
    $("#status").innerHTML = `
      <div><b>${filled}</b>/24 gifts wrapped · <b>${opened}</b> opened by ${esc(data.name)}</div>
      <div class="${data.notify.configured ? "ok" : "warn"}">${data.notify.configured
        ? `✓ Phone notifications are on${data.notify.email ? " (with email copy)" : ""}`
        : "⚠ Notifications are off: add NTFY_TOPIC in Netlify → Environment variables"}</div>
      <div class="small">Doors open at midnight Brazil time (America/São Paulo). Now there: ${brTime(data.now)}</div>`;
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
          <label>Title</label>
          <input type="text" name="title" maxlength="140" placeholder="e.g. A cozy night in" value="${esc(g.title)}" />
          <label>Message</label>
          <textarea name="message" maxlength="5000" placeholder="Write something sweet, a clue, or what the gift is…">${esc(g.message)}</textarea>
          <div class="two">
            <div><label>Link (optional)</label><input type="url" name="link" placeholder="https://…" value="${esc(g.link)}" /></div>
            <div><label>Button text</label><input type="text" name="linkLabel" maxlength="60" placeholder="Open your surprise" value="${esc(g.linkLabel)}" /></div>
          </div>
          <label>Photo (optional)</label>
          <div class="imgbox">
            <span class="thumb"></span>
            <span class="btn ghost file">${g.hasImage ? "Replace photo" : "Add photo"}<input type="file" accept="image/*" name="image" /></span>
            ${g.hasImage ? `<button type="button" class="btn ghost" data-act="removeImage">Remove photo</button>` : ""}
          </div>
          <div class="row end">
            ${d.openedAt ? `<button type="button" class="btn ghost" data-act="resetOpen" title="Mark as unopened (for testing)">Reset opened</button>` : ""}
            <button type="button" class="btn ghost" data-act="preview">Preview</button>
            <button type="button" class="btn" data-act="save">Save day ${d.day}</button>
          </div>
          <div class="msg"></div>
        </div>`;
      host.appendChild(el);
      if (g.hasImage) loadThumb(d.day, g.imageVersion, $(".thumb", el));
      wire(el, d.day);
    });
  }

  async function imageURL(day, v) {
    const key = `${day}-${v}`;
    if (!imageCache[key]) {
      imageCache[key] = fetch(`/api/image?day=${day}&v=${v}`, { headers: { "x-admin-password": password } })
        .then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null));
    }
    return imageCache[key];
  }
  async function loadThumb(day, v, host) {
    const u = await imageURL(day, v);
    if (u) host.innerHTML = `<img src="${u}" alt="Day ${day} photo" />`;
  }

  function wire(el, day) {
    const msg = $(".msg", el);
    const say = (t, err) => { msg.textContent = t; msg.className = `msg${err ? " err" : ""}`; };
    const fields = () => ({
      title: $("[name=title]", el).value, message: $("[name=message]", el).value,
      link: $("[name=link]", el).value.trim(), linkLabel: $("[name=linkLabel]", el).value,
    });
    const update = (gift) => { data.days[day - 1].gift = gift; renderStatus(); renderDays(); };

    el.addEventListener("click", async (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (!act) return;
      const btn = e.target.closest("button");
      btn.disabled = true;
      try {
        if (act === "save") {
          say("Saving…");
          const r = await api("POST", { action: "save", day, gift: fields() });
          update(r.gift);
          flash(day, "Saved ✓");
        } else if (act === "removeImage") {
          if (!confirmInline(btn)) { btn.disabled = false; return; }
          const r = await api("POST", { action: "removeImage", day });
          update(r.gift);
        } else if (act === "resetOpen") {
          await api("POST", { action: "resetOpen", day });
          data.days[day - 1].openedAt = null; renderStatus(); renderDays();
        } else if (act === "preview") {
          const g = data.days[day - 1].gift || {};
          const img = g.hasImage ? await imageURL(day, g.imageVersion) : null;
          preview({ day, ...fields(), image: img });
          btn.disabled = false;
        }
      } catch (err) {
        say(err.message, true);
        btn.disabled = false;
      }
    });

    $("[name=image]", el).addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        say("Saving text & preparing photo…");
        await api("POST", { action: "save", day, gift: fields() });
        const blob = await shrink(file);
        say(`Uploading photo (${Math.round(blob.size / 1024)} KB)…`);
        const r = await api("PUT", blob, `?day=${day}`, blob.type || "image/jpeg");
        update(r.gift);
        flash(day, "Photo added ✓");
      } catch (err) { say(err.message, true); }
    });
  }

  // two-tap confirm without browser dialogs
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

  /** Resize photos in the browser so uploads stay small and fast. */
  async function shrink(file, max = 1600) {
    if (file.type === "image/gif" && file.size < 4.5e6) return file; // keep animated GIFs
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Couldn't read that image. Try a JPG or PNG.")); i.src = url; });
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.86));
      if (!blob) throw new Error("Couldn't process that image.");
      return blob;
    } finally { URL.revokeObjectURL(url); }
  }

  function preview(g) {
    $("#giftDate").textContent = `December ${g.day}`;
    $("#giftIcon").innerHTML = window.svgIcon(ICON_FOR[g.day]);
    $("#giftTitle").textContent = g.title || `Day ${g.day}`;
    $("#giftMessage").textContent = g.message || "";
    const wrap = $("#giftImageWrap");
    if (g.image) { $("#giftImage").src = g.image; wrap.hidden = false; } else wrap.hidden = true;
    const link = $("#giftLink");
    if (g.link) { link.href = g.link; link.textContent = g.linkLabel || "Open your surprise"; link.hidden = false; } else link.hidden = true;
    $("#modal").hidden = false;
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) $("#modal").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#modal").hidden = true; });

  $("#testNotify").addEventListener("click", async (e) => {
    const m = $("#topMsg");
    e.target.disabled = true;
    try { await api("POST", { action: "testNotify" }); m.textContent = "Sent! Check your phone 📱"; m.className = "msg"; }
    catch (err) { m.textContent = `Couldn't send: ${err.message}`; m.className = "msg err"; }
    e.target.disabled = false;
  });

  if (password) start().catch(() => { $("#login").hidden = false; });
})();
