# Link Nabire

Aplikasi web (bisa di-install di HP) khusus warga Kabupaten Nabire: nomor darurat, direktori kontak & grup WA,
Pasar UMKM (pesan langsung via WhatsApp), berita, loker, pengumuman, forum warga, chat warga + asisten,
serta halaman Disclaimer, Syarat & Ketentuan, dan Kebijakan Privasi.

- `index.html` — aplikasi warga · `admin.html` — dasbor admin
- `js/config.js` — isi `GAS_URL` dan `GOOGLE_CLIENT_ID`. Bila `GAS_URL` kosong, aplikasi berjalan dalam **mode contoh**
  (data contoh tersimpan di HP/browser itu saja), cocok untuk mencoba tampilan sebelum backend dipasang.
- `demo/` — dipakai hanya di mode contoh. Boleh dihapus setelah backend asli terpasang.
- Backend (Google Apps Script) **tidak** ada di folder ini: `Kode.gs`, `DataContoh.gs`, `appsscript.json` diberikan terpisah.

Cara pasang lengkap: lihat `PANDUAN-INSTALASI.md`.
Setiap rilis baru: naikkan `VERSI` di `sw.js` agar HP warga mengambil berkas terbaru.
