(() => {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const WIB = 7 * 3600e3; // WIB = UTC+7 (tanpa DST)
  const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  // ---------- tema & teks ----------
  const r = document.documentElement.style;
  r.setProperty("--accent", S.colors.accent);
  r.setProperty("--accent2", S.colors.accent2);
  r.setProperty("--accent3", S.colors.accent3);
  document.title = `${S.name} ${S.community} — Streamer Growtopia`;
  $("name").textContent = S.name;
  $("community").textContent = S.community;
  $("tagline").textContent = S.tagline;
  $("about").textContent = S.about;
  $("footer").textContent = S.footer;
  if (S.avatar) {
    const img = new Image();
    img.src = S.avatar;
    img.alt = S.name;
    img.decoding = "async";
    img.onload = () => { $("avatar").innerHTML = ""; $("avatar").appendChild(img); $("avatar").classList.add("has-img"); };
  } else {
    $("avatar").firstElementChild.textContent = S.name.slice(0, 2).toUpperCase();
  }

  // ---------- link ----------
  const iconUrl = (n) => `icons/${n}.svg`;
  $("links").innerHTML = S.links
    .map(
      (l, i) => `
    <a class="link ${l.highlight ? "hl" : ""}" href="${l.url}" target="_blank" rel="noopener" style="animation-delay:${0.08 * i + 0.15}s">
      <div class="ico"><i style="--m:url('${iconUrl(l.icon)}')"></i></div>
      <div class="txt"><b>${l.label}</b><span>${l.desc || ""}</span></div>
      <div class="arrow">→</div>
    </a>`
    )
    .join("");

  // ---------- rate BGL + reseller ----------
  if (S.rate) {
    const R = S.rate;
    $("rateTitle").textContent = R.title || "Rate BGL";
    [["buy", R.buy], ["sell", R.sell]].forEach(([k, v]) => {
      if (!v) return;
      $(k + "Label").textContent = v.label;
      $(k + "Price").textContent = v.price;
      $(k + "Note").textContent = v.note || "";
    });
    const foot = [R.updated, R.footnote].filter(Boolean).join(" • ");
    if (foot) { $("rateFoot").textContent = foot; $("rateFoot").hidden = false; }
    $("chatRow").innerHTML = (S.resellers || [])
      .map((r) => `<a class="chat" href="https://wa.me/${r.wa}?text=${encodeURIComponent(r.text || "")}" target="_blank" rel="noopener">
        ${r.photo ? `<img src="${r.photo}" alt="${r.name}" loading="lazy" />` : ""}
        <div><b>Chat ${r.name}</b><span>WhatsApp</span></div></a>`)
      .join("");
    $("rate").hidden = false;
  }

  // ---------- dunia saat ini ----------
  const W = S.world || {};
  $("worldLabel").textContent = W.label || "Dunia Saat Ini";
  const nameEl = $("worldName");
  nameEl.textContent = (W.name || "-").toUpperCase();
  const fit = () => { // kecilkan huruf otomatis kalau nama dunia panjang
    nameEl.style.fontSize = "";
    let fs = parseFloat(getComputedStyle(nameEl).fontSize);
    while (nameEl.scrollWidth > nameEl.clientWidth && fs > 14) { fs -= 1; nameEl.style.fontSize = fs + "px"; }
  };
  fit();
  addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  const updEl = $("worldUpdated");
  const showAgo = () => {
    const t = Date.parse(W.updatedAt || "");
    if (!t) { updEl.hidden = true; return; }
    const sec = Math.max(0, Math.round((Date.now() - t) / 1000));
    const txt = sec < 60 ? "baru saja" : sec < 3600 ? `${Math.floor(sec / 60)} menit yang lalu` : sec < 86400 ? `${Math.floor(sec / 3600)} jam yang lalu` : `${Math.floor(sec / 86400)} hari yang lalu`;
    updEl.textContent = "Diperbarui " + txt;
    updEl.hidden = false;
  };
  showAgo();
  setInterval(showAgo, 30000);

  $("copyBtn").addEventListener("click", async () => {
    const btn = $("copyBtn"), lab = btn.querySelector("span"), txt = nameEl.textContent;
    try {
      await navigator.clipboard.writeText(txt);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = txt; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e2) {}
      ta.remove();
    }
    lab.textContent = "Tersalin ✓";
    btn.classList.add("ok");
    setTimeout(() => { lab.textContent = "Salin Nama Dunia"; btn.classList.remove("ok"); }, 1600);
  });

  // ---------- bio ----------
  if (S.bio) {
    $("bioTitle").textContent = S.bio.title;
    $("bioText").innerHTML = S.bio.text.map((t) => `<p>${t}</p>`).join("");
    const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    $("members").innerHTML = S.bio.members
      .map(
        (m) => `<div class="member">
          <div class="m-av">${m.photo ? `<img src="${m.photo}" alt="${m.name}" />` : initials(m.name)}</div>
          <b>${m.name}</b>${m.role ? `<span>${m.role}</span>` : ""}</div>`
      )
      .join("");
  } else {
    $("bio").hidden = true;
  }

  // ---------- jadwal ----------
  // Semua perhitungan dalam "ruang WIB": Date UTC yang digeser +7 jam.
  const slotsFor = (nowShift) => {
    const base = new Date(nowShift);
    const out = [];
    for (let i = -1; i <= 7; i++) {
      for (const s of S.schedule) {
        const [hh, mm] = s.time.split(":").map(Number);
        const start = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + i, hh, mm);
        if (new Date(start).getUTCDay() !== s.day) continue;
        out.push({ ...s, start, end: start + s.duration * 3600e3 });
      }
    }
    return out.sort((a, b) => a.start - b.start);
  };

  const pad = (n) => String(n).padStart(2, "0");
  const endTime = (s) => { const d = new Date(s.end); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  function renderList() {
    const todayDow = new Date(Date.now() + WIB).getUTCDay();
    const order = [1, 2, 3, 4, 5, 6, 0];
    const rows = [];
    for (const d of order) {
      S.schedule.filter((s) => s.day === d).forEach((s) => {
        const e = endTime({ end: Date.UTC(2000, 0, 1, ...s.time.split(":").map(Number)) + s.duration * 3600e3 });
        rows.push(`<li class="${d === todayDow ? "today" : ""}">
          <span class="d">${DAYS[d]}${d === todayDow ? '<span class="tag">HARI INI</span>' : ""}</span>
          <span class="t">${s.time} – ${e}</span>
          <span class="n">${s.title}</span></li>`);
      });
    }
    $("schedList").innerHTML = rows.join("") || "<li>Jadwal belum diatur.</li>";
  }

  function tick() {
    const now = Date.now() + WIB;
    const live = slotsFor(now).find((x) => x.start <= now && now < x.end);
    $("worldCard").classList.toggle("is-live", !!live);
    const watch = $("watchBtn");
    if (live) {
      watch.href = S.liveUrl;
      watch.textContent = "LIVE SEKARANG • Tonton";
      watch.hidden = false;
    } else {
      watch.hidden = true;
    }
  }
  renderList();
  tick();
  setInterval(tick, 15000);

  // ---------- efek tap: serpihan blok pixel ----------
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const pal = [S.colors.accent, S.colors.accent2, S.colors.accent3];
    addEventListener("pointerdown", (e) => {
      for (let i = 0; i < 7; i++) {
        const el = document.createElement("i");
        el.className = "pxp";
        el.style.left = e.clientX - 4 + "px";
        el.style.top = e.clientY - 4 + "px";
        el.style.background = pal[i % 3];
        document.body.appendChild(el);
        const a = (Math.PI * 2 * i) / 7 + Math.random() * 0.6, d = 26 + Math.random() * 30;
        el.animate(
          [
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 18}px) scale(.3)`, opacity: 0 },
          ],
          { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)" }
        ).onfinish = () => el.remove();
      }
    }, { passive: true });
  }

  // ---------- background: ornamen pixel melayang ----------
  const cv = $("bg");
  if (cv && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = cv.getContext("2d");
    const cols = [S.colors.accent, S.colors.accent2, S.colors.accent3];
    // sprite 8x8 orisinal. 1 = warna utama, 2 = kilap putih
    const SPR = {
      heart: ["01100110", "12211111", "12111111", "11111111", "01111110", "00111100", "00011000", "00000000"],
      star: ["00011000", "00011000", "11111111", "01121110", "00111100", "00111100", "01100110", "01000010"],
      gem: ["00000000", "00111100", "01211110", "11111111", "01111110", "00111100", "00011000", "00000000"],
      coin: ["00111100", "01221110", "12111111", "12111111", "11111111", "11111111", "01111110", "00111100"],
    };
    const mix = (hex, t, to) => {
      const n = parseInt(hex.slice(1), 16), m = (a) => Math.round(a + (to - a) * t);
      return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
    };
    const makeSprite = (rows, color, px) => {
      const c = document.createElement("canvas");
      c.width = c.height = 8 * px;
      const g = c.getContext("2d");
      rows.forEach((row, y) => [...row].forEach((v, x) => {
        if (v === "0") return;
        const below = rows[y + 1] ? rows[y + 1][x] : "0";
        g.fillStyle = v === "2" ? mix(color, 0.65, 255) : below === "0" ? mix(color, 0.3, 0) : color;
        g.fillRect(x * px, y * px, px, px);
      }));
      return c;
    };
    const userImgs = (S.ornaments || []).map((u) => { const i = new Image(); i.src = u; return i; });
    let W, H, items = [];
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
      const n = Math.min(Math.round(innerWidth / 38), 14);
      const names = Object.keys(SPR);
      items = Array.from({ length: n }, (_, i) => {
        const base = { x: Math.random() * W, y: Math.random() * H, v: (0.15 + Math.random() * 0.4) * dpr, ph: Math.random() * 6.28, amp: (6 + Math.random() * 12) * dpr };
        const c = cols[i % 3];
        if (userImgs.length && i % 4 === 3) { // sisipkan gambar milik user
          return { ...base, img: userImgs[(i >> 2) % userImgs.length], s: 40 * dpr, a: 0.85 };
        }
        if (i % 5 < 3) { // sprite pixel
          const px = (3 + (i % 2)) * dpr;
          return { ...base, spr: makeSprite(SPR[names[i % names.length]], c, Math.round(px)), s: 8 * Math.round(px), a: 0.55 };
        }
        const s = (8 + Math.random() * 18) * dpr; // blok polos
        return { ...base, box: c, s, a: 0.12 + Math.random() * 0.14 };
      });
    };
    resize();
    addEventListener("resize", resize);
    ctx.imageSmoothingEnabled = false;
    const loop = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = false;
      for (const b of items) {
        b.y -= b.v;
        if (b.y < -b.s) { b.y = H + b.s; b.x = Math.random() * W; }
        const x = Math.round(b.x + Math.sin(t / 1400 + b.ph) * b.amp), y = Math.round(b.y);
        ctx.globalAlpha = b.a;
        if (b.spr) ctx.drawImage(b.spr, x, y);
        else if (b.img) { if (b.img.complete && b.img.naturalWidth) ctx.drawImage(b.img, x, y, b.s, b.s); }
        else {
          ctx.fillStyle = b.box; ctx.fillRect(x, y, b.s, b.s);
          ctx.globalAlpha = b.a * 1.8; ctx.strokeStyle = b.box; ctx.lineWidth = 2; ctx.strokeRect(x, y, b.s, b.s);
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
