# Panduan Instalasi Link Nabire

Ikuti berurutan. Setiap bagian kecil dan bisa dicek hasilnya sebelum lanjut.
Butuh: 1 akun Gmail (akun ini otomatis menjadi **superadmin**), 1 akun GitHub, laptop/PC dengan Git.

| Bagian | Hasil | Perkiraan waktu |
|---|---|---|
| A. Coba mode contoh (opsional) | Aplikasi tampil dengan data contoh | 10 menit |
| B. Backend Apps Script | Google Sheets "Link Nabire DB" terisi otomatis | 10 menit |
| C. Client ID Google | Tombol "Masuk dengan Google" bisa dipakai | 15 menit |
| D. Deploy backend | URL `/exec` untuk `config.js` | 5 menit |
| E. Unggah ke GitHub Pages | Alamat `https://USERNAME.github.io/link-nabire/` | 15 menit |
| F. Masuk pertama sebagai superadmin | Dasbor admin terbuka | 5 menit |

---

## A. Coba dulu dengan mode contoh (tanpa backend)

Bila `GAS_URL` di `js/config.js` masih kosong, aplikasi berjalan **penuh di browser** memakai data contoh.
Semua fitur bisa dicoba (lapak, keranjang WA, forum, dasbor admin), tetapi datanya hanya tersimpan di HP/browser itu.

- Pengecekan lokasi (GPS) hanya berjalan di alamat **https** (GitHub Pages sudah https). Jika dibuka langsung dari
  file di laptop, pengecekan lokasi akan gagal — itu normal.
- Login di mode contoh memakai **akun contoh** (Warga, Kontributor, Admin, Superadmin), bukan Google.

Anda bisa langsung melompat ke **Bagian E** untuk melihat aplikasinya tayang, lalu kembali ke B–D.

---

## B. Pasang backend di Google Apps Script

1. Buka **script.google.com** dengan Gmail yang akan menjadi superadmin → **Proyek baru**.
   Ganti nama proyek (kiri atas) menjadi `Link Nabire`.
2. Hapus isi `Kode.gs`, lalu **tempel seluruh isi berkas `Kode.gs`** yang Anda terima.
3. Klik **+** di samping "File" → **Skrip** → beri nama `DataContoh` → tempel isi `DataContoh.gs`.
4. Klik ⚙️ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json"** di editor.
   Kembali ke Editor, buka `appsscript.json`, ganti seluruh isinya dengan berkas `appsscript.json` yang Anda terima.
5. Tekan **Simpan** (ikon disket).
6. Di bilah atas, pilih fungsi **`setupAppEnvironment`** → klik **Jalankan**.
   - Muncul "Otorisasi diperlukan" → **Tinjau izin** → pilih akun Anda.
   - Muncul "Google belum memverifikasi aplikasi ini" → **Lanjutan** → **Buka Link Nabire (tidak aman)** → **Izinkan**.
     Ini normal untuk skrip buatan sendiri.
7. Buka **Eksekusi → Log**. Berhasil bila terlihat:
   `Superadmin: emailanda@gmail.com` dan `Setup selesai. Spreadsheet: https://docs.google.com/...`

Hasilnya: folder **Link Nabire** di Google Drive berisi spreadsheet **Link Nabire DB** (18 sheet) dan folder foto.
Setup juga memasang dua pemicu otomatis: simpan statistik (tiap jam) dan ambil berita RSS (tiap 30 menit).
Menjalankan `setupAppEnvironment` lagi **aman** — tidak menggandakan data.

---

## C. Buat Client ID untuk "Masuk dengan Google"

1. Buka **console.cloud.google.com** → pilih proyek di kiri atas → **Proyek baru** → nama `Link Nabire` → **Buat**.
2. Menu ☰ → **Google Auth Platform** (atau "APIs & Services → OAuth consent screen") → **Mulai**:
   - Nama aplikasi: `Link Nabire`, email dukungan: email Anda.
   - Audiens: **Eksternal**. Kontak: email Anda. Setujui kebijakan → **Buat**.
3. Masuk ke **Audiens** → klik **Publikasikan aplikasi** → konfirmasi.
   (Tanpa langkah ini hanya "pengguna uji" yang bisa login. Aplikasi ini hanya meminta nama, email, dan foto —
   izin dasar ini umumnya tidak perlu peninjauan Google.)
4. Masuk ke **Klien** → **Buat klien** → Jenis: **Aplikasi web** → nama `Link Nabire Web`.
   Di **Asal JavaScript yang diizinkan** tambahkan (tanpa garis miring di akhir, tanpa nama folder):
   - `https://USERNAME.github.io` (ganti USERNAME dengan nama akun GitHub Anda)
   - nanti, domain Blogger Anda, misalnya `https://www.domainanda.com`
   Kolom "URI pengalihan" **dikosongkan**. Klik **Buat**.
5. Salin **Client ID** (berakhiran `.apps.googleusercontent.com`). Client ID boleh terlihat publik.
6. Kembali ke Apps Script → ⚙️ **Setelan proyek** → **Properti skrip** → **Tambahkan properti skrip**:
   `GOOGLE_CLIENT_ID` = Client ID tadi → **Simpan**.

Perubahan "asal JavaScript" kadang butuh beberapa menit sampai beberapa jam untuk berlaku.

---

## D. Deploy backend sebagai Web App

1. Apps Script → **Terapkan → Deployment baru** → ikon ⚙️ → pilih **Aplikasi web**.
2. Jalankan sebagai: **Saya**. Siapa yang memiliki akses: **Siapa saja**. → **Terapkan**.
3. Salin **URL aplikasi web** (berakhiran `/exec`).
4. Uji di browser: tempel URL itu lalu tambahkan `?aksi=ping` di belakangnya. Berhasil bila tampil
   `{"ok":true,"pesan":"Link Nabire siap.",...}`.
5. Buka `js/config.js` di folder aplikasi dan isi:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/xxxxx/exec',
   GOOGLE_CLIENT_ID: '1234567890-xxxx.apps.googleusercontent.com',
   ```

"Siapa saja" **bukan** berarti data terbuka: semua aksi tulis dicek di server (token login + peran).

---

## E. Unggah ke GitHub Pages

> **Folder yang benar:** folder hasil ekstrak ZIP bernama `link-nabire`, yang **langsung** berisi `index.html`,
> `admin.html`, `css/`, `js/`, `assets/`. Jalankan perintah di folder ini — bukan di folder induknya.

1. Buat repository baru di github.com: nama `link-nabire`, **Public**, tanpa README → **Create repository**.
2. Buka terminal di folder `link-nabire`, lalu cek dulu: perintah `dir` (Windows) atau `ls` (Mac/Linux)
   harus menampilkan `index.html`. Jika belum, masuk dulu ke folder yang benar dengan `cd`.
3. Jalankan (ganti USERNAME):
   ```bash
   git init
   git add .
   git commit -m "Link Nabire v1.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/link-nabire.git
   git push -u origin main
   ```
   Saat diminta password, tempel **Personal Access Token** GitHub (bukan password akun). Saat mengetik/menempel
   token, layar terlihat kosong — itu normal.
4. Di GitHub: **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, folder **/(root)** → **Save**.
5. Tunggu 1–2 menit. Aplikasi tayang di `https://USERNAME.github.io/link-nabire/`
   dan dasbor di `https://USERNAME.github.io/link-nabire/admin.html`.

---

## F. Masuk pertama sebagai superadmin

1. Buka `.../admin.html` → **Masuk** → pilih Gmail yang sama dengan pemilik Apps Script.
2. Periksa **Pengaturan → Wilayah & lokasi**: batas bawaan adalah **perkiraan** wilayah Kabupaten Nabire.
   Tekan **"Uji: apakah lokasi saya di dalam batas?"** dari HP Anda di Nabire.
3. Periksa **Kelola isi → Nomor darurat** (tambahkan nomor RSUD, PLN, PDAM lokal) dan link yang bertanda **cek**
   (3 nomor dari data lama perlu dipastikan).
4. Angkat admin/kontributor di menu **Warga** (orangnya harus sudah pernah masuk sekali).
5. Sebelum diumumkan ke warga: **Pengaturan → Data contoh → Hapus semua data contoh** (ketik `HAPUS`).
   Data asli dan 46 link awal tidak ikut terhapus.

---

## G. Cara warga masuk & daftar (versi 1.1)

| Langkah | Yang terjadi |
|---|---|
| **Daftar** (wajib Google) | Tab **Daftar baru** → tombol Google. Nama, email, foto terisi otomatis. |
| **Lengkapi akun** (wajib) | Halaman "Lengkapi akun" muncul otomatis dan tidak bisa dilewati: nomor HP/WA, distrik, kelurahan, dan **kata sandi**. |
| **Masuk berikutnya** | Tab **Masuk** → email **atau** nomor HP + kata sandi. Masuk dengan Google tetap bisa. |
| **Lupa kata sandi** | Masuk dengan Google → Akun Saya → **Ganti kata sandi** dalam 30 menit (tanpa sandi lama). Tidak perlu admin. |

Keamanan: kata sandi tidak disimpan apa adanya. Yang tersimpan di sheet **Sandi** hanya hash berulang (HMAC-SHA256 + garam acak +
kunci rahasia di Script Properties). Setelah 5 kali salah, akun dikunci 15 menit. Satu nomor HP hanya untuk satu akun.
Sheet **Sandi** jangan dibagikan ke siapa pun.

## H. Menu beranda, navigasi bawah, dan halaman web

- **Dasbor → Tampilan → Menu beranda**: ubin 2 baris × 5. Tambah/ubah/hapus menu, ganti **nama, ikon (pilih dari daftar atau
  unggah gambar sendiri), warna**, dan urutan. Jenis tujuan:
  - *Halaman aplikasi* (Berita, UMKM, Forum, dll.)
  - *Kategori direktori* (Grup WA, Kurir, dll.)
  - *Link luar / telepon* (dibuka di tab baru)
  - *Halaman web di dalam aplikasi* — situs ditampilkan di dalam aplikasi (iframe), misalnya peta atau situs Pemda.
  Lebih dari 10 menu otomatis menjadi halaman kedua yang bisa digeser.
- **Dasbor → Tampilan → Navigasi bawah**: pilih 1–5 menu untuk bilah bawah HP (dan menu samping di desktop),
  termasuk menu buatan sendiri.
- Catatan halaman web: sebagian situs (mis. Facebook, banyak situs berita) **menolak ditampilkan di dalam aplikasi lain**.
  Bila halamannya kosong, warga tetap punya tombol "Buka di browser". Google Maps (mode embed) berfungsi.

## I. Agregator berita (RSS)

1. **Dasbor → Kelola isi → Sumber berita → Tambah sumber**.
2. Tempel alamat situs, misalnya `www.nabire.net`, lalu tekan **Cek**. Sistem mencari alamat RSS-nya sendiri dan menampilkan
   5 judul terbaru sebagai bukti.
3. Beri nama & kategori → **Simpan**. Berita langsung diambil.

Setelah itu sistem otomatis: mengambil berita tiap 30 menit, membuang berita dobel (link atau judul sama), menyimpan 400 berita
terbaru (maks. 90 hari), dan menampilkannya di **Info → Berita** sebagai timeline per hari, lengkap dengan pencarian judul,
filter kategori & sumber, dan penanda **BARU**. Pengunjung yang mengeklik judul dibawa ke artikel asli di situs sumber.
Saklar di tiap sumber untuk menonaktifkan (berita dari sumber itu langsung disembunyikan).

Tiga sumber sudah terdaftar: **Nabire.Net** (WordPress, RSS `https://www.nabire.net/feed/`), **Info Nabire**, dan **Nabire News**.
Dua yang terakhir belum bisa diperiksa saat aplikasi dibuat; bila statusnya "Feed tidak ditemukan", berarti situs itu tidak
menyediakan RSS — nonaktifkan atau ganti dengan alamat RSS yang benar.

## J. Tampil di domain Blogger

Aplikasi tetap tersimpan di GitHub Pages; Blogger hanya menjadi alamat yang dibuka warga.

1. **Blogger → Tema → ⋮ → Cadangkan** (simpan tema lama).
2. **Tema → ⋮ → Edit HTML** → hapus semua → tempel isi `tema-link-nabire.xml` → **Simpan**.
3. **Tata Letak** (muat ulang halaman) → gadget **PENGATURAN TEMA** (ikon pensil) → isi satu per baris:
   ```
   GAS_URL = https://script.google.com/macros/s/xxxxx/exec
   GOOGLE_CLIENT_ID = xxxxx.apps.googleusercontent.com
   ASET = https://nabirekreatif.github.io/link-nabire/
   VERSI = 1.1.1
   ```
   → **Simpan**. Ikon mata gadget harus tetap **terbuka** (kalau dicoret, pengaturannya tidak terbaca).
   Bila gadget tidak muncul: **+ Tambahkan Gadget → HTML/JavaScript** di bagian SETTING / KONFIGURASI, judul `PENGATURAN TEMA`, isi sama.
4. **Halaman → Halaman baru** → judul `admin` → isi kosong → **Publikasikan**. Pastikan alamatnya `/p/admin.html`.
   Dasbor admin terbuka di `https://domainanda.com/p/admin.html`.
5. **Google Cloud → Klien → Link Nabire Web → Asal JavaScript yang diizinkan**: tambahkan alamat blog Anda,
   misalnya `https://www.domainanda.com` (dan `https://namablog.blogspot.com` bila dipakai), tanpa garis miring di akhir.
6. Buka blog di jendela Incognito. Setiap kali berkas di GitHub diperbarui, naikkan **VERSI** di gadget agar HP warga mengambil berkas terbaru.

Halaman `/p/...` lain dan postingan Blogger tetap tampil sebagai artikel biasa, dengan tautan "Buka aplikasi".

## PENTING — bila muncul "Aksi tidak dikenal" atau "Tidak bisa disimpan: popup_pasang, …"

Pesan ini berarti **tampilan (GitHub/Vercel) sudah versi baru, tetapi backend Apps Script masih versi lama**.
Mengganti `Kode.gs` saja **belum cukup**: Web App tetap menjalankan versi lama sampai Anda membuat *versi deployment baru*.

1. Apps Script → ganti seluruh isi `Kode.gs` dan `DataContoh.gs` → **Simpan** (ikon disket).
2. Pilih fungsi **`setupAppEnvironment`** → **Jalankan** (menambah sheet/kolom baru).
3. **Terapkan → Kelola deployment → ✏️ (Edit) → Versi: "Versi baru" → Terapkan.** Jangan pilih "Deployment baru" (URL akan berubah).
4. Buka aplikasi lagi (tarik ke bawah untuk menyegarkan). Di dasbor admin, kotak merah "Server masih versi …" hilang
   bila server sudah benar.

Sejak versi 1.4.1 dasbor otomatis memeriksa versi server dan menampilkan langkah di atas bila server tertinggal.

## Memperbarui ke versi 1.10 (dari 1.9) — Pusat Informasi Kehilangan & Temuan

Yang baru:
- **Menu & halaman "Pusat Informasi Kehilangan & Temuan"** (`#/kehilangan`): pencarian, 4 kategori (Barang Hilang,
  Barang Ditemukan, Orang Hilang, Orang Ditemukan) dengan jumlah laporan aktif, laporan terbaru, kabar baik
  (sudah ditemukan), dan panduan aman melapor. Juga tampil sebagai bagian di beranda.
- **Laporan berisi**: tanggal kejadian, perkiraan lokasi (area umum), ciri-ciri & kronologi, hingga 3 foto, kontak
  WhatsApp, dan status **Dicari → Ditemukan → Selesai** (pelapor bisa mengubah sendiri; selesai tetap tampil 30 hari).
- **Alur**: warga memilih kategori → mengisi & mengunggah foto → **admin memeriksa** di Dasbor → Antrean → Kehilangan
  (ada tombol konfirmasi WA ke pelapor) → dipublikasikan → bila ditemukan, status diubah menjadi SELESAI.
- **Keamanan**: nomor identitas 16 digit (NIK/KK) otomatis disamarkan; orang hilang/ditemukan wajib dikonfirmasi
  keluarga/wali/pihak berwenang; foto anak (< 18 th) hanya dengan centang persetujuan orang tua/wali; formulir
  mengingatkan agar tidak menulis alamat rumah.
- **Terhubung dengan forum**: setiap laporan yang tayang otomatis dibuatkan postingan di Forum (kategori
  "Kehilangan & Temuan") dengan label [DICARI]/[DITEMUKAN]/[SELESAI] yang ikut berubah, plus kartu menuju laporan.
- **Pratinjau WhatsApp**: link `…/s/kehilangan/<id>` menampilkan foto, judul berstatus, dan deskripsi singkat.
- **Link yang dibagikan langsung membuka halaman aslinya.** Halaman perantara ("Buka di …") dihapus; browser bawaan
  WhatsApp/Facebook/Instagram kini dikenali sebagai pengunjung, dan bila sempat terlihat hanya muncul layar memuat.
- Pengaturan: Dasbor → Tampilan → **Kehilangan & Temuan** (on/off halaman, on/off topik forum otomatis). Bisa juga
  dikunci khusus warga Nabire di **Menu terkunci (wilayah)**.

Langkah:
1. Apps Script: ganti `Kode.gs` & `DataContoh.gs` → Simpan → **jalankan `setupAppEnvironment`** (membuat sheet
   **Kehilangan**, kolom `kh_id` di Topik, kategori forum, dan menu ubin Kehilangan) → **Kelola deployment → ✏️ Edit →
   Versi baru**.
2. GitHub/Vercel: ganti frontend dari ZIP → `git push` (termasuk `api/og.js` dan `vercel.json`).
3. Blogger: `VERSI = 1.10.0`.

## Memperbarui ke versi 1.9.1 (dari 1.9.0)

Yang baru:
- **Perbaikan jam buka/tutup** yang tampil acak ("Sat Dec 30 1899 09:00:00 GMT+0922…"). Penyebabnya Google Sheets
  mengubah isian jam menjadi format waktu. Sekarang dibaca ulang otomatis menjadi "09:00" — data lama tidak perlu diubah.
- **Lapak PRO punya 2 tab**: **Lapak** (semua bagian sesuai tata letak, produk hanya cuplikan 6 + tombol
  *Lihat semua produk*) dan **Produk** (hanya produk, lengkap dengan cari, filter kategori, dan gaya tampilan).
  Link tab produk: `…/#/lapak/namalapak/produk`.
- **Kode QR lapak** di Dasbor PRO: poster siap cetak (nama lapak + QR + link), tombol **Unduh PNG** dan **Cetak**.
  Saat dipindai kamera HP langsung membuka lapak.

Langkah: Apps Script ganti `Kode.gs` → **Versi baru** (untuk perbaikan jam) · GitHub/Vercel: ganti frontend dari ZIP
→ `git push` · Blogger: `VERSI = 1.9.1`.

## Memperbarui ke versi 1.9 (dari 1.8) — Akun PRO

Yang baru:
- **Halaman lapak tampil penuh tanpa header**: tombol kembali & bagikan melayang di atas sampul, lebih rapi seperti aplikasi toko.
- **Akun PRO** (`Akun → Tingkatkan ke PRO`):
  - Centang biru terverifikasi di lapak, kartu produk, profil, dan kiriman.
  - Batas produk: akun biasa **10**, PRO **100** (diatur superadmin).
  - **Dasbor PRO** (`#/pro/atur`): sampul lapak, warna tema, tombol media sosial lebar berikon (Instagram, Facebook,
    TikTok, YouTube, X, WhatsApp, Telegram, Shopee, Tokopedia, website), peta Google Maps, tata letak bagian (urutan +
    nyala/mati), kolom cari & filter kategori, gaya tampilan produk (kotak / daftar / besar).
  - **Link khusus**: `…/#/warga/namaanda` dan `…/s/lapak/namalapak` (di Vercel) atau `…/#/lapak/namalapak`.
    Link lama (kode acak) tetap berfungsi. Bila PRO dicabut/berakhir, link khusus & tampilan PRO otomatis nonaktif.
- **Cara warga mengaktifkan**: bayar lewat link (mis. Lynk) atau rekening → tekan **Saya sudah bayar — konfirmasi**
  (tercatat di dasbor + membuka WhatsApp superadmin) → superadmin mengaktifkan.
- **Dasbor admin → Menu → Akun PRO** (khusus superadmin): daftar permintaan menunggu, **Aktifkan** (30 hari s.d.
  selamanya), **Tolak**, **Perpanjang**, **Cabut**, aktifkan manual lewat email, dan pengaturan harga, keterangan
  "bayar seikhlasnya", kuota, link pembayaran, rekening, WA konfirmasi, serta batas produk biasa/PRO.
- Halaman **Akun**: daftar produk, link, kiriman, dan donasi hanya menampilkan 3 teratas + tombol **Lihat lainnya**.
  Produk terbaru tampil paling atas.

Langkah:
1. Apps Script: ganti `Kode.gs` & `DataContoh.gs` → Simpan → jalankan `setupAppEnvironment` (menambah kolom PRO di
   Users & Lapak serta sheet **ProMinta**) → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru**.
2. GitHub/Vercel: ganti semua berkas frontend dengan isi ZIP → `git push`.
3. Blogger: isi `VERSI = 1.9.0` di gadget PENGATURAN TEMA.
4. Dasbor admin → Menu → **Akun PRO** → isi link pembayaran Lynk dan/atau rekening, nomor WA konfirmasi → Simpan.

Catatan: pembayaran tidak diproses otomatis oleh aplikasi; superadmin memeriksa bukti bayar lalu mengaktifkan akun.

## Memperbarui ke versi 1.8.1 (dari 1.8.0) — hanya frontend

Yang baru:
- Nama lapak di kartu produk tampil polos (tanpa kotak).
- Foto produk selalu punya ruang, termasuk di HP/browser lama. Tautan Google Drive biasa (`drive.google.com/file/d/…`,
  `uc?id=…`) dan alamat `http://` otomatis diubah ke alamat gambar yang bisa tampil.
- Lebih ringan & tanpa kedip: gambar yang terlihat di layar pertama langsung dimuat dan ditunggu sebelum splash
  selesai, gambar lain diunduh diam-diam di latar, dan halaman tidak digambar ulang bila datanya tidak berubah.
- **Mode gelap otomatis**: aktif malam (18.00–06.00 jam HP), mati siang. Tombol Mode gelap tetap berfungsi; pilihan
  manual berlaku sampai pergantian siang/malam berikutnya, lalu kembali otomatis.
- Layar "Izinkan & cek lokasi" pada menu terkunci tidak lagi punya tombol X; batal lewat **Kembali ke halaman umum**.

Langkah: ganti semua berkas frontend dengan isi ZIP → `git push`. Blogger: isi `VERSI = 1.8.1`. Backend (Kode.gs)
**tidak perlu** diubah.

## Memperbarui ke versi 1.8 (dari 1.7)

Yang baru:
- **Menu terkunci dipilih admin** (`Dasbor → Tampilan → Menu terkunci (wilayah)`, khusus superadmin). Setiap menu bisa
  diset **Dikunci** atau **Umum**: direktori, kontak darurat lokal, pengumuman, donasi, chat, cerita, forum, berita,
  lowongan, Pasar UMKM, peta, dan semua menu web/link buatan Anda. Ada tombol *Kunci semua* / *Buka semua*.
- **Alur menu terkunci:** saat pengunjung membuka menu yang dikunci, aplikasi meminta **izin cek lokasi** dulu. Bila
  lolos (di Kabupaten Nabire), ia memilih **Masuk/Daftar akun** atau **Lanjut sebagai tamu**. Izin tamu berlaku sesuai
  pengaturan "lolos hari" lalu ditanya lagi. Menu yang **Umum** tetap bisa dibuka tanpa cek lokasi dan tanpa login.
- **Profil lapak lebih rapi:** sampul tipis, logo kecil, angka Pengikut/Produk/Dilihat, tombol Chat · Ikuti · Bagikan ·
  Laporkan dalam satu baris yang ringkas.
- **Cerita (story) warga** di atas halaman **Chat** dan **Forum**, seperti story WA/Instagram: cerita teks berwarna atau
  foto, tampil 24 jam, lingkaran berwarna untuk yang belum dilihat, ketuk kanan/kiri untuk pindah, tahan untuk jeda,
  geser ke bawah untuk menutup, tombol suka, jumlah dilihat, laporkan/hapus. Pengikut mendapat notifikasi cerita baru.
  Atur di `Dasbor → Tampilan → Cerita (story)`: nyalakan/matikan dan pilih tampil di Chat, Forum, atau keduanya.
  Moderasi semua cerita di `Dasbor → Isi → Cerita`.

Langkah:
1. Apps Script: ganti `Kode.gs` & `DataContoh.gs` → Simpan → jalankan `setupAppEnvironment` (membuat sheet **Cerita**)
   → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru**.
2. GitHub/Vercel: ganti semua berkas frontend dengan isi ZIP → `git push`.
3. Blogger: isi `VERSI = 1.8.0` di gadget PENGATURAN TEMA.
4. Buka **Dasbor → Tampilan → Menu terkunci (wilayah)**, pilih menu yang dikunci → Simpan.

Catatan jujur: untuk direktori, kontak darurat lokal, pengumuman, donasi, chat, dan cerita, **datanya juga ditahan
server** (tidak dikirim ke pengunjung yang belum lolos). Untuk forum, berita, loker, UMKM, peta, dan menu web buatan
Anda, kuncinya berlaku **di tampilan aplikasi**; datanya tetap publik (misalnya tetap muncul di pratinjau tautan
WhatsApp). GPS tetap bisa dipalsukan oleh orang yang sangat niat.

## Memperbarui ke versi 1.7 (dari 1.6)

Yang baru:
- **Platform berbasis wilayah.** Halaman umum (beranda, Pasar UMKM, lapak, produk, berita, loker, forum, info umum)
  terbuka untuk siapa saja tanpa cek lokasi. Layanan khusus warga Nabire (direktori nomor penting & grup WA, kontak
  darurat lokal, pengumuman masyarakat, donasi, chat warga) hanya untuk **akun yang lokasinya terverifikasi di
  Kabupaten Nabire** atau diverifikasi admin. Datanya **tidak dikirim** ke pengunjung lain, jadi tidak bisa diintip.
  Nomor darurat nasional (110, 112, 113, 115, 119) tetap tampil untuk semua orang.
- **Apresiasi kontributor:** tombol **Bermanfaat**, **Terima kasih**, dan **Bagikan** di setiap informasi (kontak
  direktori, berita, loker, pengumuman, donasi), nama kontributor + lencananya, dan status "Diperiksa admin".
- **Kontribusi Saya** (`Akun → Kontribusi saya`): lencana dan kemajuan ke lencana berikutnya, jumlah dilihat,
  dihubungi, bermanfaat, terima kasih, dibagikan, pengikut, serta status verifikasi tiap kiriman.
- **Lencana:** Kontributor Pemula (1 info terverifikasi), Kontributor Aktif (5), Kontributor Peduli (15 + 30
  apresiasi), Pahlawan Informasi Nabire (40 + 150 apresiasi + 2.000 kali dilihat).
- **Notifikasi apresiasi** (ikon lonceng): saat info dinilai bermanfaat/diberi terima kasih (digabung per hari agar
  tidak berisik), saat terverifikasi/ditolak admin, saat dilihat 10/50/100/250/500/1.000… kali, lencana baru,
  pengikut baru, dan produk/info baru dari yang Anda ikuti.
- **Statistik dilihat nyata:** dihitung saat kartu/isi benar-benar tampil di layar ≥1 detik atau detailnya dibuka,
  maksimal 1× per perangkat per 12 jam. Bukan perkiraan. Angka diperbarui tiap jam (atau saat dasbor dibuka).
- **Ikuti:** ikuti lapak (dapat kabar produk baru, bagian "Dari lapak yang Anda ikuti" di Pasar UMKM) dan ikuti
  warga kontributor dari **profil publik** `#/warga/<id>`.

Langkah:
1. Apps Script: ganti `Kode.gs` & `DataContoh.gs` → Simpan → jalankan `setupAppEnvironment` (membuat sheet
   **Apresiasi, StatIsi, Notif, Ikuti** dan kolom `lencana` di Users) → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru**.
2. GitHub/Vercel: ganti semua berkas frontend dengan isi ZIP → `git push`.
3. Blogger: isi `VERSI = 1.7.0` di gadget PENGATURAN TEMA.
4. Atur di **Dasbor → Tampilan → Akses warga & wilayah** (khusus superadmin):
   - *Halaman umum terbuka, layanan khusus untuk warga terverifikasi* (bawaan, disarankan)
   - *Seluruh aplikasi dicek lokasi saat dibuka* (cara lama)
   - *Tanpa batasan wilayah*
   dan pilih layanan mana yang khusus warga.

Catatan jujur: verifikasi memakai GPS HP. GPS bisa dipalsukan oleh orang yang sangat niat, jadi untuk data yang
sangat sensitif tetap andalkan pemeriksaan admin (Antrean → Warga). Lokasi tepat tidak disimpan; hanya dibulatkan ±1 km.

## Memperbarui ke versi 1.6 (dari 1.5)

Yang baru: **pratinjau tautan dinamis (Open Graph)** — setiap produk, lapak, donasi, berita, pengumuman, loker,
postingan forum, dan halaman utama punya gambar, judul, dan deskripsi sendiri saat dibagikan, termasuk alamat
domain saja (mis. `link-sonab.vercel.app`). Tampilan pengumuman & donasi di beranda diperbarui, dan tombol "Bagikan
semua nomor darurat" kini hanya ada di halaman Darurat.

1. **Apps Script:** ganti `Kode.gs` & `DataContoh.gs` → Simpan → jalankan `setupAppEnvironment` →
   **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan.**
2. **GitHub/Vercel:** ganti semua berkas frontend dengan isi ZIP. **Pastikan folder `api/` dan berkas `vercel.json`
   ikut terunggah** (keduanya ada di akar ZIP, sejajar dengan `index.html`). Lalu `git add .` → `git commit -m "v1.6"` → `git push`.
3. Tunggu Vercel selesai (status *Ready*). Cek: buka `https://domain-anda/s/umkm` di browser → harus langsung pindah
   ke halaman UMKM. Buka `https://domain-anda/api/og?cek=1` → harus tampil `{"ok":true,"og":true}`.
4. **Blogger:** isi `VERSI = 1.6.0` di gadget PENGATURAN TEMA.

### Cara kerja pratinjau tautan
- Tombol **Bagikan** di aplikasi (produk, lapak, donasi, berita, pengumuman, loker, forum) otomatis membuat tautan
  pendek `https://domain-anda/s/produk/<id>`. Robot WhatsApp/Facebook/Telegram/X/Google membaca judul, deskripsi,
  harga (untuk produk), dan foto isi tersebut; orang yang mengetuk tautan langsung masuk ke halaman di aplikasi.
- Alamat domain saja (`https://domain-anda/`) memakai pengaturan **Dasbor → Tampilan → Pratinjau tautan**: judul,
  deskripsi, dan gambar 1200×630. Tombol **Buat gambar otomatis** membuat gambar dari logo, nama, dan warna aplikasi.
- Isi yang dihapus/disembunyikan tidak dibocorkan: tautannya menampilkan pratinjau beranda.
- **Hanya berjalan di Vercel** (butuh fungsi server `api/og.js`). Di GitHub Pages atau Blogger, tautan bagikan tetap
  berupa tautan biasa ke aplikasi dengan pratinjau bawaan.
- WhatsApp dan Facebook menyimpan pratinjau lama beberapa jam sampai beberapa hari. Untuk memperbarui pratinjau di
  Facebook, tempel tautan di [Sharing Debugger](https://developers.facebook.com/tools/debug/) → **Scrape Again**.
- (Opsional) Di Vercel → Project → Settings → Environment Variables, isi `LN_GAS_URL` dengan URL `/exec` bila ingin
  fungsi pratinjau memakai URL lain dari `js/config.js`.

## Memperbarui ke versi 1.5 (dari 1.4)

Yang baru: **halaman Donasi** (bisa dinyalakan/dimatikan), tombol **Bagikan nomor darurat** sebagai gambar,
gambar pengganti ikon berita untuk berita tanpa foto, kartu berita yang lebih ringkas, dan perbaikan ikon header yang
hilang ketika server masih versi lama.

1. Ikuti langkah 1–3 pada bagian **PENTING** di atas (sheet **Donasi** dibuat otomatis).
2. **GitHub/Vercel:** ganti semua berkas frontend dengan isi ZIP → `git add .` → `git commit -m "v1.5"` → `git push`.
3. **Blogger:** isi `VERSI = 1.5.0` di gadget PENGATURAN TEMA.

### Donasi
- **Menyalakan/mematikan:** Dasbor → **Menu → Donasi** (atau Tampilan → Donasi). Bila dimatikan, menu, bagian beranda,
  dan halaman donasi hilang, dan pengajuan baru ditolak.
- **Mengajukan:** semua akun yang sudah melengkapi profil bisa menekan **Galang donasi**: foto, judul, cerita (teks
  kaya), penggalang, target (opsional), batas waktu, hingga 5 rekening, gambar QRIS, dan WA konfirmasi.
- **Persetujuan:** hanya **superadmin** yang bisa menyetujui/menolak (Antrean → Donasi) dan mengubah isi donasi. Admin
  biasa hanya bisa melihat. Pengaju menerima email saat disetujui/ditolak.
- **Dana terkumpul:** perbarui manual di Kelola isi → Donasi (kolom *Dana terkumpul*); bilah kemajuan ikut berubah.
  Ubah status ke **Selesai** untuk menutup penggalangan (tetap tampil sebagai arsip).
- Aplikasi **tidak menampung dana**: warga mentransfer langsung ke rekening/QRIS penggalang. Warga bisa melaporkan
  penggalangan yang mencurigakan.

### Bagikan nomor darurat
Tombol **Bagikan semua nomor darurat** di beranda dan di halaman Darurat membuat gambar 1080 px berisi semua nomor,
logo, nama aplikasi, alamat aplikasi, dan hak cipta. Di HP tombol **Bagikan gambar** membuka WhatsApp/Facebook/
Instagram; di komputer gunakan **Simpan gambar**.

## Memperbarui ke versi 1.4 (dari 1.3)

Yang baru: chat seperti WhatsApp (angka pesan belum dibaca di daftar obrolan dan di tombol chat, layar obrolan penuh,
gelembung pesan, balas/kutip, emoji, penanda "pesan belum dibaca"), asisten yang mencari data dan menampilkan hasil
plus tombol **Lihat semua**, ruang obrolan berikon yang bisa ditambah dari dasbor, forum gaya linimasa (postingan,
tombol suka, tab Terbaru/Populer/Berita, halaman **Buat Postingan** layar penuh dengan foto & emoji), ikon cari di
header dihapus, dan berita utama tanpa ikon besar di tengah gambar.

1. **Apps Script:** ganti isi `Kode.gs` dan `DataContoh.gs` → **Simpan** → jalankan **`setupAppEnvironment`** sekali
   (menambah sheet **Suka** dan kolom `jml_suka` di sheet Topik).
2. **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan.** (URL `/exec` tetap sama.)
3. **GitHub/Vercel:** ganti semua berkas frontend dengan isi ZIP, lalu `git add .` → `git commit -m "v1.4"` → `git push`.
   Vercel memperbarui situs otomatis setelah push.
4. **Blogger:** tempel ulang tema (kerangka header berubah: ikon cari dihapus), lalu isi `VERSI = 1.4.0` di gadget
   PENGATURAN TEMA.

### Mengatur fitur baru dari dasbor
- **Menu → Ruang chat** (atau **Tampilan → Chat & asisten**): **+ Tambah ruang**, isi nama, keterangan, dan pilih
  ikon (Obrolan, Info, Jual beli, Loker, Ojek & kurir, Kesehatan, dll.) → **Simpan**. Maks. 10 ruang.
- **Angka pesan belum dibaca** dihitung di HP masing-masing warga (pesan 24 jam terakhir dianggap baru saat pertama
  kali membuka aplikasi). Angka diperbarui otomatis tiap ±90 detik selama aplikasi terbuka.
- **Asisten** kini memahami pertanyaan seperti "nomor grup WA jual beli", "nomor ambulans", "kurir", "loker",
  "lapak kue", atau "berita". Jawaban berisi maks. 5 hasil dan tombol **Lihat semua** ke halaman lengkapnya.
  Tanya-jawab buatan admin tetap dipakai untuk pertanyaan "cara ...".
- **Forum:** warga cukup menulis isi (judul dibuat otomatis dari kalimat pertama), boleh menambah 1 foto. Admin
  bertanda centang biru. Tombol suka menghitung per akun (bisa dibatalkan). Tab **Populer** mengurutkan postingan 30 hari
  terakhir berdasarkan suka dan komentar.

## Memperbarui ke versi 1.3 (dari 1.2)

Yang baru: kartu nomor darurat lebih ringkas, foto pengumuman/loker/berita tampil utuh dengan latar buram dan bisa
diperbesar, ikon asli situs berita, gambar berita Tribun tajam (versi 700 px, 2000 px saat diperbesar), tombol
header bisa diatur (maks. 2), tombol chat bisa di kiri/kanan/header/navigasi bawah, popup promo & popup pasang
aplikasi, statistik pemasangan aplikasi, urutan produk & lapak acak (adil), tombol aksi halaman lebih rapi, dan
batas wilayah Kabupaten Nabire yang mencakup seluruh 15 distrik.

1. **Apps Script:** ganti isi `Kode.gs` dan `DataContoh.gs` → **Simpan** → jalankan **`setupAppEnvironment`** sekali
   (menambah sheet **Pemasangan**, kolom `ikon` di SumberBerita, dan memperbarui batas wilayah bila belum pernah
   Anda ubah sendiri).
2. **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan.**
3. **GitHub/Vercel:** ganti semua berkas frontend dengan isi ZIP, lalu `git add .` → `git commit -m "v1.3"` → `git push`.
4. **Blogger:** ubah `VERSI = 1.3.0` di gadget PENGATURAN TEMA (sebaiknya tempel ulang tema: kerangka header berubah).

### Mengatur fitur baru dari dasbor
- **Tampilan → Header & tombol chat:** pilih maks. 2 tombol di header (Profil, Pasang aplikasi, Chat,
  Mode gelap, halaman, atau menu buatan Anda) dan posisi tombol chat melayang (kiri / kanan / tidak). Chat juga
  bisa dipasang di navigasi bawah lewat **Tampilan → Navigasi bawah** (pilih "Chat").
- **Tampilan → Popup:** buat hingga 10 popup bergambar. Tombolnya bisa ke halaman aplikasi atau link baru (https),
  dengan jeda (detik), frekuensi (setiap buka / sekali sehari / seminggu / sekali saja), dan periode tayang. Di bawahnya
  ada pengaturan **popup ajakan pasang aplikasi**. Setiap popup menampilkan jumlah dilihat, diklik, dan ditutup.
- **Menu → Pemasangan aplikasi** (juga kartu di Ringkasan): total perangkat yang memasang, 7/30 hari, grafik 14 hari,
  jenis perangkat, dan pemasangan terbaru. Dihitung sekali per perangkat; iPhone tercatat saat pertama dibuka dari
  layar utama.
- **Kelola isi → Sumber berita → Ubah:** kolom *Ikon sumber* (opsional). Bila kosong, ikon asli situs dipakai otomatis.
- **Urutan UMKM:** bawaan *Acak (adil)*: setiap pengunjung mendapat urutan acak yang tetap selama ia membuka aplikasi.
  Bisa diganti ke "Terbaru" lewat sheet Pengaturan kunci `umkm_urut`.

## Memperbarui ke versi 1.2 (dari 1.1.x)

Yang baru: kartu nomor darurat rapi, pengumuman & loker dengan foto + teks kaya (tebal, daftar poin, judul kecil),
berita 24 jam otomatis jadi topik di Forum (bisa dikomentari & dibalas), gambar berita resolusi penuh, Pasar UMKM baru
(tab Produk/Lapak, filter, urutkan, tampilan kotak/daftar), tombol **Chat** di pojok kiri (ruang obrolan warga + asisten),
serta halaman **Disclaimer, Syarat & Ketentuan, Kebijakan Privasi** dengan persetujuan wajib.

1. **Apps Script:** ganti seluruh isi `Kode.gs` dan `DataContoh.gs`, lalu **Simpan**.
2. Pilih fungsi **`setupAppEnvironment`** → **Jalankan** sekali. Ini menambah sheet **Chat** dan kolom baru
   (`gambar`, `balas_id`, `setuju_pada`, dll.) tanpa menghapus data. (Bila lupa, server menjalankannya otomatis
   pada permintaan pertama, tetapi lebih aman dijalankan manual.)
3. **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan.** URL `/exec` tetap sama.
4. **GitHub:** ganti semua berkas frontend (isi ZIP) di folder `link-nabire`, lalu:
   ```bash
   git add .
   git commit -m "v1.2"
   git push
   ```
5. **Blogger:** di gadget **PENGATURAN TEMA** ubah `VERSI = 1.2.0` lalu Simpan (tema XML tidak wajib diganti, tetapi
   versi baru di ZIP sudah memuat tombol chat di kerangka halaman, jadi sebaiknya tempel ulang tema).
6. Buka aplikasi di jendela Incognito untuk memastikan berkas baru termuat.

**Setelah pembaruan:** semua warga lama diminta mencentang persetujuan Syarat & Ketentuan sekali (halaman
"Setujui syarat terbaru") sebelum bisa mengirim isi lagi. Ini disengaja, agar persetujuan tercatat di kolom
`setuju_pada` sheet Users.

### Mengatur fitur baru dari dasbor
- **Tampilan → Chat & asisten:** nyalakan/matikan tombol chat, ruang warga, dan asisten; ubah daftar ruang;
  tulis tanya-jawab asisten (kata kunci dipisah koma).
- **AI Gemini (opsional, superadmin):** buat kunci gratis di https://aistudio.google.com/apikey, tempel di kolom
  *Kunci API Gemini*, lalu nyalakan *Aktifkan jawaban AI*. Kunci disimpan di Script Properties `GEMINI_API_KEY`
  dan tidak pernah dikirim ke HP warga. Model bawaan `gemini-2.5-flash`; bisa diganti lewat Script Property
  `GEMINI_MODEL`. Aplikasi membatasi 150 pertanyaan/jam dan 40 per warga per hari.
- **Tampilan → Forum:** saklar berita otomatis di forum dan berapa jam terakhir yang ditampilkan (bawaan 24).
- **Tampilan → Halaman legal:** isi nama pengelola & email; teks Disclaimer/Syarat/Privasi bisa diubah dengan
  editor. Pakai `{app}`, `{pengelola}`, `{kontak}` agar terisi otomatis. Superadmin bisa menaikkan **versi syarat**
  bila isinya berubah penting (semua warga diminta menyetujui ulang).
- **Kelola isi → Pengumuman / Loker:** kini ada kolom foto/poster dan editor teks kaya.
- **Kelola isi → Pesan chat:** sembunyikan atau hapus pesan yang melanggar (juga lewat menu Laporan).

> Teks legal bawaan disusun untuk melindungi pengelola (info bersifat publik, aplikasi bukan pihak transaksi,
> tidak bertanggung jawab atas penipuan, aturan isi, privasi). Ini bukan nasihat hukum; untuk kepastian,
> mintalah ahli hukum meninjau teksnya.

## Memperbarui dari versi 1.0

1. Ganti isi `Kode.gs` dan `DataContoh.gs` dengan berkas versi baru, simpan.
2. Jalankan **`setupAppEnvironment`** sekali (menambah sheet Sandi, SumberBerita, BeritaRSS, kolom baru, dan pemicu berita).
3. **Terapkan → Kelola deployment → Edit → Versi baru**.
4. Ganti berkas frontend di folder GitHub lalu `git add .`, `git commit -m "v1.1"`, `git push`.
5. Warga lama akan diminta melengkapi akun (buat kata sandi) saat membuka aplikasi.

## Memperbarui aplikasi

**Frontend** (setelah mengubah berkas di folder `link-nabire`; naikkan juga `VERSI` di `sw.js`):
```bash
git add .
git commit -m "Pembaruan"
git push
```
**Backend** (setelah mengubah `Kode.gs`): **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**.
Jangan membuat "Deployment baru", supaya URL `/exec` tidak berubah.

## Fungsi darurat di editor Apps Script (tidak bisa dipanggil dari internet)

| Situasi | Yang dilakukan |
|---|---|
| Akun Gmail superadmin hilang / ingin ganti superadmin | ⚙️ Properti skrip → tambah `SUPERADMIN_BARU` = email baru → jalankan **`resetSuperadmin`**. Semua sesi lama otomatis keluar. |
| Hapus semua data contoh | Jalankan **`kosongkanDataContoh`** |
| Muat ulang data contoh (untuk demo) | Jalankan **`resetDataContoh`** |
| Statistik klik belum masuk | Jalankan **`simpanStatistik`** (otomatis tiap jam) |

Lupa kata sandi aplikasi bisa dipulihkan sendiri lewat login Google (lihat Bagian G). Lupa password Gmail dipulihkan lewat Google.

## Notifikasi

- **Email (gratis)** aktif bawaan: admin menerima email saat ada kiriman/laporan baru; pengirim menerima email saat
  kiriman disetujui/ditolak. Batas Gmail ±100 penerima per hari.
- **WA otomatis (Fonnte, berbayar)**: daftar di fonnte.com, lalu di dasbor **Pengaturan → Notifikasi** tempel token,
  isi nomor WA admin, dan nyalakan saklar WA.

## Batasan yang perlu diketahui

- Pengecekan GPS adalah **penyaring**, bukan kunci mutlak: aplikasi "fake GPS" bisa memalsukan lokasi. Pengaman utamanya
  akun Google, persetujuan admin, laporan warga, dan blokir.
- Google memblokir login dari browser bawaan WhatsApp/Facebook/Instagram. Aplikasi otomatis menampilkan tombol
  "Buka di Chrome".
- Foto disimpan di Google Drive (folder "Link Nabire Foto") dan ditampilkan lewat tautan `lh3.googleusercontent.com`.
- Kode sudah diuji dengan simulasi (99 pemeriksaan backend, 143 pemeriksaan tampilan & alur di HP 390 px, 360 px,
  dan desktop 1280 px). Pengambilan RSS diuji dengan feed tiruan; feed asli baru terbukti setelah backend terpasang. Login Google sungguhan, GPS di HP nyata, dan kuota Google baru terbukti setelah dipasang di akun Anda.

## Bila ada masalah

| Gejala | Penyebab / solusi |
|---|---|
| Situs GitHub 404 | `git init` dijalankan di folder yang salah; `index.html` harus di akar repository |
| "origin_mismatch" / tombol Google error | Alamat situs belum ada di "Asal JavaScript yang diizinkan" (Bagian C.4), atau belum berlaku — tunggu |
| "GOOGLE_CLIENT_ID belum diisi" | Isi Properti skrip (Bagian C.6), lalu buat **Versi baru** deployment |
| Splash "Gagal terhubung ke server" | `GAS_URL` salah (harus berakhiran **/exec**), atau deployment belum "Siapa saja" |
| Splash "Terjadi masalah di server: …" | Teks setelah titik dua adalah penyebabnya. Paling sering: sheet belum dibuat → jalankan `setupAppEnvironment` di editor, lalu **Versi baru** deployment (v1.1.1 juga menyiapkan diri otomatis) |
| "Lokasi hanya bisa dicek di alamat https" | Buka lewat alamat GitHub Pages, bukan file lokal |
| Perubahan tidak tampil di HP | Naikkan `VERSI` di `sw.js`, push ulang, lalu buka ulang aplikasi |
| Sumber berita "Feed tidak ditemukan" | Situs tidak punya RSS; coba alamat `/feed`, `/rss`, atau nonaktifkan sumbernya |
| Berita tidak bertambah | Pastikan pemicu `ambilBeritaOtomatis` ada (Apps Script → Pemicu); atau tekan "Ambil berita sekarang" |
| Menu "halaman web" kosong | Situs tujuan menolak iframe; pakai jenis "Link luar" untuk situs itu |
| Lupa kata sandi | Masuk dengan Google → Akun Saya → Ganti kata sandi (dalam 30 menit) |
