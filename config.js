// ============================================================
//  CONFIG — cukup edit file ini, tidak perlu sentuh kode lain
// ============================================================
window.SITE = {
  name: "Unface",
  community: "La Familia",
  tagline: "Streamer Growtopia • Unface La Familia",
  about:
    "Gabung keluarga besar Unface La Familia! Nonton live, ikut giveaway, dan seru-seruan bareng sesama Growtopian.",

  // Kartu "Dunia Saat Ini". Ganti name tiap pindah dunia (edit di GitHub lalu Commit).
  // updatedAt opsional, contoh: "2026-12-14T20:00:00+07:00". Kosongkan kalau tidak mau tampilkan "Diperbarui ...".
  world: {
    label: "Dunia Saat Ini",
    name: "UNCILA",
    updatedAt: "",
  },

  // Bio streamer (bagian "Tentang"). Edit teks sesukamu.
  bio: {
    title: "Tentang Unface",
    text: [
      "Unface adalah channel streamer Growtopia yang dikelola dua mahasiswa Universitas Brawijaya. Kami live untuk seru-seruan, berbagi momen main Growtopia, dan membangun komunitas yang hangat bernama Unface La Familia.",
      "Siapa pun yang suka Growtopia boleh gabung, dari pemain baru sampai yang sudah lama. Mampir ke live atau masuk grup WhatsApp ya!",
    ],
    members: [
      { name: "Arief Wicaksono", role: "Mahasiswa Universitas Brawijaya", photo: "arif.webp" },
      { name: "Andrew Jeremy Gultom", role: "Mahasiswa Universitas Brawijaya", photo: "andrew.webp" },
    ],
  },

  // Foto profil (opsional). Taruh file di folder yang sama, mis: "avatar.jpg". Kosongkan = pakai inisial.
  avatar: "avatar.webp",

  // Warna tema (diambil dari warna logo: pink, cyan, emas)
  colors: { accent: "#f7afd1", accent2: "#4ee2e6", accent3: "#fcd34d" },

  // Link utama. icon = file di folder icons/ (whatsapp, tiktok, instagram, youtube, discord)
  links: [
    {
      label: "Grup WhatsApp La Familia",
      desc: "Gabung keluarga, info giveaway & event",
      url: "https://chat.whatsapp.com/HUybXb7BJNtFyt6yXAFOxM",
      icon: "whatsapp",
      highlight: true,
    },
    {
      label: "TikTok LIVE",
      desc: "@unfacemaingame • nonton live Growtopia",
      url: "https://www.tiktok.com/@unfacemaingame",
      icon: "tiktok",
    },
    {
      label: "Instagram",
      desc: "@unfacegt • update & momen terbaru",
      url: "https://www.instagram.com/unfacegt",
      icon: "instagram",
    },
  ],

  // Jadwal live (WIB). day: 0=Minggu, 1=Senin, 2=Selasa, 3=Rabu, 4=Kamis, 5=Jumat, 6=Sabtu
  // time = jam mulai (24 jam), duration = lama live (jam)
  schedule: [
    { day: 1, time: "20:00", duration: 3, title: "Live Growtopia" },
    { day: 3, time: "20:00", duration: 3, title: "Live Growtopia" },
    { day: 5, time: "20:00", duration: 4, title: "Live + Giveaway" },
    { day: 6, time: "19:00", duration: 5, title: "Weekend Live La Familia" },
    { day: 0, time: "19:00", duration: 4, title: "Sunday Chill Live" },
  ],
  liveUrl: "https://www.tiktok.com/@unfacemaingame/live", // tombol "Tonton" saat LIVE

  footer: "Dibuat dengan ♥ untuk Unface La Familia • Bukan situs resmi Growtopia",
};
