// ============================================================
//  CONFIG — cukup edit file ini, tidak perlu sentuh kode lain
// ============================================================
window.SITE = {
  name: "Unface",
  community: "La Familia",
  tagline: "Streamer Growtopia • Ketua komunitas Unface La Familia",
  about:
    "Gabung keluarga besar Unface La Familia! Nonton live, ikut giveaway, dan seru-seruan bareng sesama Growtopian.",

  // Bio streamer (bagian "Tentang"). Edit teks sesukamu.
  bio: {
    title: "Tentang Unface",
    text: [
      "Unface adalah channel streamer Growtopia yang dikelola dua mahasiswa Universitas Brawijaya. Kami live untuk seru-seruan, berbagi momen main Growtopia, dan membangun komunitas yang hangat bernama Unface La Familia.",
      "Siapa pun yang suka Growtopia boleh gabung, dari pemain baru sampai yang sudah lama. Mampir ke live atau masuk grup WhatsApp ya!",
    ],
    members: [
      { name: "Arief Wicaksono", role: "Mahasiswa Universitas Brawijaya", photo: "" },
      { name: "Andrew Jeremy Gultom", role: "Mahasiswa Universitas Brawijaya", photo: "" },
    ],
  },

  // Foto profil (opsional). Taruh file di folder yang sama, mis: "avatar.jpg". Kosongkan = pakai inisial.
  avatar: "",

  // Warna tema
  colors: { accent: "#a855f7", accent2: "#22d3ee", accent3: "#a3e635" },

  // Link utama. icon = nama ikon dari simple-icons (instagram, whatsapp, tiktok, youtube, discord, twitch, kick, facebook, x, telegram, link)
  links: [
    {
      label: "Grup WhatsApp La Familia",
      desc: "Gabung keluarga, info giveaway & event",
      url: "https://chat.whatsapp.com/GANTI_KODE_GRUP",
      icon: "whatsapp",
      highlight: true,
    },
    {
      label: "TikTok LIVE",
      desc: "Nonton live Growtopia tiap jadwal",
      url: "https://www.tiktok.com/@GANTI_USERNAME",
      icon: "tiktok",
    },
    {
      label: "Instagram",
      desc: "Update, momen & konten terbaru",
      url: "https://www.instagram.com/GANTI_USERNAME",
      icon: "instagram",
    },
    {
      label: "YouTube",
      desc: "Highlight & VOD live",
      url: "https://www.youtube.com/@GANTI_USERNAME",
      icon: "youtube",
    },
    {
      label: "Discord",
      desc: "Ngobrol & mabar bareng member",
      url: "https://discord.gg/GANTI_KODE",
      icon: "discord",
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
  liveUrl: "https://www.tiktok.com/@GANTI_USERNAME/live", // tombol "Tonton" saat LIVE

  footer: "Dibuat dengan ♥ untuk Unface La Familia • Bukan situs resmi Growtopia",
};
