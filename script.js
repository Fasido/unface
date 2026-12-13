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
          <b>${m.name}</b><span>${m.role}</span></div>`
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

  // ---------- background: blok pixel melayang ----------
  const cv = $("bg");
  if (cv && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = cv.getContext("2d");
    let W, H, blocks = [];
    const cols = [S.colors.accent, S.colors.accent2, S.colors.accent3];
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.width = innerWidth * dpr;
      H = cv.height = innerHeight * dpr;
      // lebih sedikit blok di HP supaya hemat baterai & tidak lag
      blocks = Array.from({ length: Math.min(Math.round(innerWidth / 38), 14) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        s: (8 + Math.random() * 22) * dpr,
        v: (0.15 + Math.random() * 0.45) * dpr,
        c: cols[(Math.random() * 3) | 0],
        a: 0.08 + Math.random() * 0.18,
      }));
    };
    resize();
    addEventListener("resize", resize);
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      for (const b of blocks) {
        b.y -= b.v;
        if (b.y < -b.s) { b.y = H + b.s; b.x = Math.random() * W; }
        ctx.globalAlpha = b.a;
        ctx.fillStyle = b.c;
        ctx.fillRect(b.x, b.y, b.s, b.s);
        ctx.globalAlpha = b.a * 1.8;
        ctx.strokeStyle = b.c;
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.s, b.s);
      }
      requestAnimationFrame(loop);
    };
    loop();
  }
})();
