# Buat Faza 💌

Web interaktif & animasi dari Riyan buat Faza. Semua konten (nama, kenangan, surat, musik, video, dan nomor WhatsApp) tinggal diubah di satu file: `config.js`.

## 1. Lagu "One Only – Pamungkas"
Lagu sudah terpasang langsung di `assets/music/one-only.mp3`. Lagu mencoba langsung autoplay saat halaman dibuka, dan jika diblokir oleh browser, otomatis mulai berputar pada tap/klik pertama di mana saja pada halaman. Kalau mau mengganti lagunya, cukup timpa file tersebut dengan MP3 lain ber-nama sama (`one-only.mp3`). Jika file tidak ada atau gagal dimuat, tombol musik otomatis menampilkan link Spotify / YouTube.

## 2. Video Kenangan (Google Drive)
Web ini sudah otomatis mengambil beberapa ID video dari folder Google Drive kamu. Kalau mau menambah, mengganti, atau mengubah caption:
1. Buka Google Drive → klik kanan video → **Bagikan (Share)** → ubah akses menjadi **Siapa saja yang memiliki link (Anyone with the link)** → **Lihat (Viewer)**.
2. Salin link video, contoh:
   `https://drive.google.com/file/d/10FEus7XRrhBVVnuCNBWrEsWGWwS5ckis/view`
3. Ambil bagian ID-nya (di antara `/d/` dan `/view`), lalu masukkan ke array `videos` di `config.js`:
   ```js
   { type: "drive", id: "ID_FILE_DISINI", caption: "Caption lucu kamu" }
   ```
   *(Atau pakai video lokal `.mp4` di `assets/videos/` dengan `type: "local"`.)*

## 3. Edit Konten & Tambah Tombol WhatsApp
Buka `config.js`:
- Edit `greetingLines`, `memories`, atau `letter` sesuai selera.
- Isi `whatsapp: "6281234567890"` (format `62...`, tanpa `+` atau spasi) kalau mau muncul tombol **"Bales lewat WhatsApp"** di halaman terakhir.

## 4. Cara Upload / Deploy (Gratis & Cepat)
### Cara paling gampang: Netlify Drop
1. Buka [https://app.netlify.com/drop](https://app.netlify.com/drop) di browser.
2. Drag & drop seluruh folder **`web-untuk-faza`** ke halaman tersebut.
3. Tunggu beberapa detik, langsung dapat link (bisa diganti nama subdomain-nya di pengaturan Netlify) dan siap dikirim ke Faza!

### Alternatif lain:
- **Vercel:** Login ke vercel.com → Add New Project → Upload/Import folder.
- **GitHub Pages:** Push folder ke repository GitHub → Settings → Pages → Deploy from branch `main`.
