// Semua konten personal ada di file ini biar gampang diedit.
window.CONFIG = {
  toName: "Faza",
  fromName: "Riyan",

  greetingLines: [
    "Hai Faza… 👋",
    "Udah lama ya aku nggak bikinin kamu web kayak gini.",
    "Aku tau aku udah banyak salah. Jadi kali ini aku mau ngajak kamu jalan-jalan sebentar… lewat kenangan kita."
  ],

  memories: [
    {
      place: "Awal Cerita",
      title: "Stasiun Waru – Pertama Ketemu",
      text: "Pertama kali ketemu di Stasiun Waru, kita beli-beli di warung kecil, terus beli tisu, lalu lanjut ke mall.",
      emoji: "🚉",
      interaction: "tissue"
    },
    {
      place: "Kembar",
      title: "Bank Jenius – Kartu Kembar",
      text: "Kita bikin rekening Bank Jenius bareng, sampai kartunya kembar. Lucu banget ingetnya.",
      emoji: "💳",
      interaction: "jenius"
    },
    {
      place: "Pasuruan",
      title: "Bohong ke Nenek Demi Ketemu Kamu",
      text: "Pertama kali aku berani bohong ke nenek (maaf nek 🙏) biar bisa nginep di Pasuruan & ketemu ayah kamu.",
      emoji: "🤫",
      interaction: "wink"
    },
    {
      place: "Jember",
      title: "Perjalanan Jauh ke Pantai",
      text: "Jalan-jalan di Jember ke pantai, perjalanannya jauh banget tapi tetep seru bareng kamu.",
      emoji: "🏖️",
      interaction: "waves"
    },
    {
      place: "Alun-Alun Jember",
      title: "Hujan & Jas Hujan Indomaret",
      text: "Kita kehujanan di Alun-Alun Jember, terus kamu beli jas hujan di Indomaret… dan ternyata hujannya keburu reda dong 😭",
      emoji: "🌧️",
      interaction: "rain"
    },
    {
      place: "Jember Malam Itu",
      title: "Ngegrill Sambil Dengerin One Only",
      text: "Momen ngegrill di Jember. Lagu yang diputer waktu itu: One Only – Pamungkas 🎶",
      emoji: "🔥",
      interaction: "grill"
    },
    {
      place: "Jakarta & Cikarang",
      title: "Jalan-Jalan Terjauh Kita",
      text: "Dari Monas sampai Cikarang, ini jadi perjalanan terjauh kita berdua.",
      emoji: "🗼",
      interaction: "monas"
    },
    {
      place: "Area Bromo",
      title: "Bukit Premium",
      text: "Perjalanan jauh bangeet. Pertama kali aku ngajak cewek main ke area Bromo (walaupun nggak ke Bromonya wkwk).",
      emoji: "⛰️",
      interaction: "sunrise"
    }
  ],

  // Folder Google Drive asli: https://drive.google.com/drive/folders/1jJs3HEwgRMbF2sFzJfeB4QB1_q0-D7D7?usp=sharing
  driveFolderUrl: "https://drive.google.com/drive/folders/1jJs3HEwgRMbF2sFzJfeB4QB1_q0-D7D7?usp=sharing",

  // Video diambil otomatis dari folder Google Drive di atas.
  // Kamu bisa ganti caption atau tambah/kurangi item sesuai momen favorit kalian.
  // Bisa juga pakai video lokal: { type: "local", src: "assets/videos/klip1.mp4", caption: "..." }
  videos: [
    { type: "drive", id: "10FEus7XRrhBVVnuCNBWrEsWGWwS5ckis", caption: "Momen kita #1 🎥" },
    { type: "drive", id: "14WkdT91mU-LmnTFNkoLfEgI81IsGLV2G", caption: "Momen kita #2 ✨" },
    { type: "drive", id: "152cR8z-pZWXIw7N0baEktDrBMqYbH3m-", caption: "Momen kita #3 💖" },
    { type: "drive", id: "16ynR0dR_ORyawkDEovhVFhbqX3s-gNVu", caption: "Momen kita #4 🌸" },
    { type: "drive", id: "17CKaw3aIOd-zrBlGHm39C_UYBF8vo7-D", caption: "Momen kita #5 🥹" },
    { type: "drive", id: "17lgdS8yoj-yeNv6AJ7gQVZHd4aL3mrKx", caption: "Momen kita #6 🌙" }
  ],

  game: {
    targetScore: 10,
    durationSeconds: 25
  },

  letter: [
    "Faza,",
    "Maafin aku ya. Aku salah banget, sering ninggalin kamu, sering ngomong kasar ke kamu. Kamu nggak pantes digituin.",
    "Aku sadar, aku sekarang memang belum jadi cowok yang bener-bener bisa pacaran dengan baik. Kalau bisa diulang, aku pengen ngulang dari masa-masa aku masih punya banyak duit, biar bisa ketemu kamu terus.",
    "Jujur, aku kangen banget sama kamu. Kangen kamu yang banyak omong itu.",
    "Sebenernya aku lagi pengen sendiri, entah kenapa aku juga nggak ngerti. Tapi giliran udah dikasih waktu sama kamu kayak sekarang, aku malah kangen terus.",
    "Aku tuh sebenernya udah nggak bisa lepas dari kamu. Kalau deket, udah tak samperin tiap hari. Beneran tiap hari. Nggak papa duitku habis buat jalan-jalan sama kamu, soalnya aku pengen sama kamu terus.",
    "Kalau kita memang udah nggak bisa bareng lagi, aku cuma pengen ketemu sekali lagi, biar bisa puas-puasin sama kamu dan minta maaf langsung.",
    "Kalau suatu saat ada kesempatan buat balikan, aku juga pengen banget. Tapi aku jujur, aku kayaknya belum siap, karena aku belum bisa jadi cowok yang baik buat kamu. Aku mau belajar dulu.",
    "(Btw aslinya di real life aku nggak bakal bisa ngomong kayak gini, wkwk.)",
    "Gitu deh pokoknya.",
    "— Riyan"
  ],

  music: {
    src: "assets/music/one-only.mp3",
    title: "One Only – Pamungkas",
    spotifyTrackId: "",
    spotifySearchUrl: "https://open.spotify.com/search/One%20Only%20Pamungkas",
    youtubeUrl: "https://www.youtube.com/watch?v=dBFp0Ext0y8"
  },

  // Opsional: isi nomor WhatsApp format internasional tanpa +, misal "6281234567890"
  // Kalau dikosongkan, tombol balas WhatsApp tidak ditampilkan.
  whatsapp: ""
};
