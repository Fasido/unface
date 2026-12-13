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
    const nowReal = Date.now();
    const now = nowReal + WIB;
    const slots = slotsFor(now);
    const live = slots.find((s) => s.start <= now && now < s.end);
    const next = slots.find((s) => s.start > now);
    const card = $("liveCard");
    const watch = $("watchBtn");

    if (live) {
      card.classList.add("is-live");
      $("liveStatus").textContent = "LIVE SEKARANG";
      $("liveTitle").textContent = live.title;
      $("countdown").textContent = `Selesai ${endTime(live)} WIB`;
      watch.href = S.liveUrl;
      watch.hidden = false;
    } else if (next) {
      card.classList.remove("is-live");
      watch.hidden = true;
      const diff = next.start - now;
      const dd = Math.floor(diff / 86400e3);
      const hh = Math.floor((diff % 86400e3) / 3600e3);
      const mi = Math.floor((diff % 3600e3) / 60e3);
      const ss = Math.floor((diff % 60e3) / 1e3);
      const nd = new Date(next.start);
      $("liveStatus").textContent = "LIVE BERIKUTNYA";
      $("liveTitle").textContent = `${DAYS[nd.getUTCDay()]}, ${pad(nd.getUTCHours())}:${pad(nd.getUTCMinutes())} WIB • ${next.title}`;
      $("countdown").textContent = `${dd ? dd + "h " : ""}${pad(hh)}:${pad(mi)}:${pad(ss)}`;
    } else {
      $("liveStatus").textContent = "OFFLINE";
      $("liveTitle").textContent = "Pantau terus jadwal live ya!";
      $("countdown").textContent = "";
    }
  }
  renderList();
  tick();
  setInterval(tick, 1000);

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
