/* Dibuat otomatis dari backend/Kode.gs + DataContoh.gs untuk MODE CONTOH. Jangan diedit manual. */
(function (root) {
root.LN_DEMO_BACKEND = function (env) {
  var SpreadsheetApp = env.SpreadsheetApp;
  var PropertiesService = env.PropertiesService;
  var CacheService = env.CacheService;
  var LockService = env.LockService;
  var Utilities = env.Utilities;
  var UrlFetchApp = env.UrlFetchApp;
  var MailApp = env.MailApp;
  var DriveApp = env.DriveApp;
  var Session = env.Session;
  var ScriptApp = env.ScriptApp;
  var ContentService = env.ContentService;
  var Logger = env.Logger;
/**
 * ==================================================================
 *  LINK NABIRE — Backend (Google Apps Script sebagai REST API JSON)
 *  Versi 1.1.0
 * ------------------------------------------------------------------
 *  Cara pasang singkat (detail di PANDUAN-INSTALASI.md):
 *   1. Buat proyek Apps Script baru, tempel berkas ini (Kode.gs) dan DataContoh.gs.
 *   2. Jalankan setupAppEnvironment() sekali (aman diulang). Izinkan akses.
 *   3. Project Settings > Script Properties > tambah GOOGLE_CLIENT_ID.
 *   4. Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 *   5. Salin URL /exec ke js/config.js (GAS_URL) di frontend.
 *  Mengubah kode? Deploy > Kelola deployment > Edit (pensil) > Versi baru.
 *  (Jangan membuat deployment baru, supaya URL /exec tetap sama.)
 * ==================================================================
 */

const APP_NAME = 'Link Nabire';
const TZ = 'Asia/Jayapura';          // WIT
const SESI_HARI = 30;                // lama login berlaku
const PERINGKAT = { warga: 1, kontributor: 2, admin: 3, superadmin: 4 };
const FOTO_PREFIX_BAWAAN = 'https://lh3.googleusercontent.com/d/';

// Kolom tiap sheet. Sheet isi otomatis mendapat kolom dibuat, diubah, is_demo di akhir.
const SKEMA = {
  Users: ['id', 'email', 'nama', 'foto', 'wa', 'distrik', 'kelurahan', 'peran', 'status', 'lolos', 'cara_lolos', 'lat', 'lng', 'login_terakhir', 'punya_sandi', 'setuju_pada', 'lencana', 'pro_sampai', 'slug'],
  Kategori: ['id', 'kode', 'nama', 'ikon', 'jenis', 'urutan', 'aktif'],
  Links: ['id', 'judul', 'deskripsi', 'url', 'kategori', 'pemilik', 'status', 'alasan', 'terverifikasi', 'perlu_cek', 'klik'],
  Darurat: ['id', 'nama', 'nomor', 'ikon', 'keterangan', 'urutan', 'aktif'],
  Lapak: ['id', 'pemilik', 'nama', 'deskripsi', 'logo', 'wa', 'distrik', 'alamat', 'jam_buka', 'jam_tutup', 'status', 'slug', 'sampul', 'gaya'],
  Produk: ['id', 'lapak_id', 'pemilik', 'nama', 'harga', 'kategori', 'deskripsi', 'foto1', 'foto2', 'foto3', 'label', 'status', 'klik'],
  Berita: ['id', 'judul', 'ringkas', 'isi', 'gambar', 'sumber_url', 'penulis', 'status', 'alasan', 'tayang_pada'],
  Loker: ['id', 'posisi', 'perusahaan', 'tempat', 'syarat', 'gaji', 'batas_waktu', 'wa', 'penulis', 'status', 'alasan', 'gambar'],
  Pengumuman: ['id', 'judul', 'isi', 'jenis', 'mulai', 'selesai', 'aktif', 'gambar'],
  Apresiasi: ['id', 'ent', 'ref_id', 'jenis', 'penulis'],
  Cerita: ['id', 'penulis', 'jenis', 'gambar', 'teks', 'warna', 'status'],
  StatIsi: ['id', 'ent', 'ref_id', 'dilihat', 'dibagikan'],
  Notif: ['id', 'untuk', 'jenis', 'judul', 'isi', 'tautan', 'kunci', 'jumlah', 'dibaca'],
  Ikuti: ['id', 'pengikut', 'jenis', 'ref_id'],
  Donasi: ['id', 'judul', 'ringkas', 'isi', 'gambar', 'penggalang', 'target', 'terkumpul', 'batas_waktu', 'rekening', 'qris', 'wa', 'penulis', 'status', 'alasan'],
  Topik: ['id', 'judul', 'isi', 'kategori', 'penulis', 'jml_komentar', 'terakhir', 'status', 'rss_id', 'link', 'gambar', 'sumber', 'jml_suka', 'kh_id'],
  Suka: ['id', 'jenis', 'ref_id', 'penulis'],
  Komentar: ['id', 'topik_id', 'isi', 'penulis', 'status', 'balas_id'],
  Kehilangan: ['id', 'jenis', 'judul', 'kategori', 'tanggal', 'lokasi', 'deskripsi', 'foto1', 'foto2', 'foto3', 'wa', 'nama_kontak', 'hubungan', 'usia', 'izin_foto', 'status', 'penulis', 'topik_id', 'alasan'],
  Chat: ['id', 'ruang', 'isi', 'penulis', 'balas_id', 'status'],
  Laporan: ['id', 'jenis', 'isi_id', 'alasan', 'catatan', 'pelapor', 'status', 'tindakan'],
  Pengaturan: ['kunci', 'nilai', 'keterangan'],
  Statistik: ['tanggal', 'kunjungan', 'warga_baru', 'klik'],
  Log: ['waktu', 'email', 'aksi', 'detail'],
  Sandi: ['id', 'garam', 'hash', 'iterasi', 'diubah'],
  SumberBerita: ['id', 'nama', 'situs', 'rss', 'kategori', 'aktif', 'terakhir', 'status', 'jumlah', 'ikon'],
  Pemasangan: ['id', 'perangkat', 'platform', 'cara', 'email', 'nama'],
  ProMinta: ['id', 'email', 'nama', 'catatan', 'status', 'diproses_oleh', 'hari'],
  BeritaRSS: ['id', 'sumber_id', 'judul', 'link', 'terbit', 'gambar', 'ringkas', 'kategori', 'kunci_link', 'kunci_judul', 'dibuat']
};
const SHEET_TANPA_UMUM = ['Pengaturan', 'Statistik', 'Log', 'Sandi', 'BeritaRSS'];
const KOLOM_BOOL = ['lolos', 'aktif', 'terverifikasi', 'perlu_cek', 'is_demo', 'punya_sandi', 'dibaca'];
const KOLOM_TEKS = ['wa', 'nomor', 'harga_teks', 'jam_buka', 'jam_tutup', 'kode', 'tanggal', 'ruang'];

// Menu ubin beranda bawaan (bisa diubah di dasbor > Tampilan > Menu beranda).
// jenis: halaman (#/...), kategori (kode kategori direktori), link (https:// atau tel:), web (https:// dibuka di dalam aplikasi/iframe)
const MENU_BAWAAN = [
  { id: 'm-darurat', nama: 'Darurat', ikon: 'phone', warna: 'merah', jenis: 'halaman', tujuan: '#/direktori/darurat', on: 1 },
  { id: 'm-grupwa', nama: 'Grup WA', ikon: 'whatsapp', warna: 'hijau', jenis: 'kategori', tujuan: 'whatsapp', on: 1 },
  { id: 'm-kurir', nama: 'Kurir', ikon: 'bike', warna: 'oranye', jenis: 'kategori', tujuan: 'kurir', on: 1 },
  { id: 'm-umkm', nama: 'UMKM', ikon: 'store', warna: 'teal', jenis: 'halaman', tujuan: '#/umkm', on: 1 },
  { id: 'm-berita', nama: 'Berita', ikon: 'news', warna: 'biru', jenis: 'halaman', tujuan: '#/info', on: 1 },
  { id: 'm-loker', nama: 'Loker', ikon: 'briefcase', warna: 'ungu', jenis: 'halaman', tujuan: '#/info/loker', on: 1 },
  { id: 'm-forum', nama: 'Forum', ikon: 'chat', warna: 'biru', jenis: 'halaman', tujuan: '#/forum', on: 1 },
  { id: 'm-donasi', nama: 'Donasi', ikon: 'heart', warna: 'merah', jenis: 'halaman', tujuan: '#/donasi', on: 1 },
  { id: 'm-hilang', nama: 'Kehilangan', ikon: 'kehilangan', warna: 'oranye', jenis: 'halaman', tujuan: '#/kehilangan', on: 1 },
  { id: 'm-umum', nama: 'Info Penting', ikon: 'megaphone', warna: 'kuning', jenis: 'halaman', tujuan: '#/info/pengumuman', on: 1 },
  { id: 'm-peta', nama: 'Peta Nabire', ikon: 'map', warna: 'teal', jenis: 'web', tujuan: 'https://www.google.com/maps?q=Nabire,+Papua+Tengah&output=embed', on: 1 },
  { id: 'm-semua', nama: 'Direktori', ikon: 'grid', warna: 'abu', jenis: 'halaman', tujuan: '#/direktori', on: 1 }
];
const HALAMAN_SISTEM = ['#/', '#/chat', '#/direktori', '#/direktori/darurat', '#/umkm', '#/umkm/lapak', '#/info', '#/info/loker', '#/info/pengumuman', '#/forum', '#/donasi', '#/kehilangan', '#/akun', '#/cari', '#/chat', '#/legal/disclaimer', '#/legal/syarat', '#/legal/privasi'];
const WARNA_MENU = ['biru', 'hijau', 'merah', 'oranye', 'ungu', 'teal', 'kuning', 'abu'];

// Tanya-jawab bawaan asisten (bisa diubah di dasbor > Tampilan > Chat & asisten).
const BOT_FAQ_BAWAAN = [
  { t: 'daftar akun, cara daftar, buat akun, registrasi', j: 'Buka menu Akun > Daftar baru, lalu pilih akun Google (Gmail). Setelah itu lengkapi nomor HP, distrik, dan kata sandi. Berikutnya Anda bisa masuk dengan email/nomor HP + kata sandi.' },
  { t: 'lupa kata sandi, lupa password, reset sandi', j: 'Masuk dengan tombol Google memakai Gmail yang terdaftar, lalu buka Akun Saya > Ganti kata sandi dalam 30 menit. Tidak perlu kata sandi lama.' },
  { t: 'buka lapak, jualan, jual produk, toko online, umkm', j: 'Buka Akun Saya > Buka lapak (gratis). Isi nama lapak, nomor WA, distrik, dan jam buka. Setelah itu tekan Tambah produk (maks. 3 foto per produk). Pembeli akan memesan langsung lewat WhatsApp Anda.' },
  { t: 'pesan produk, beli, cara order, keranjang', j: 'Buka Pasar UMKM, pilih produk, lalu tekan Pesan via WA atau Keranjang. Pesanan dikirim lewat WhatsApp langsung ke penjual. Pembayaran dan pengantaran disepakati dengan penjual.' },
  { t: 'tambah grup wa, kirim link, daftarkan nomor, tambah kontak', j: 'Buka Direktori > Kirim link / kontak. Link grup WA, akun sosmed, website, atau nomor usaha akan tayang setelah disetujui admin.' },
  { t: 'nomor darurat, polisi, ambulans, pemadam, damkar', j: 'Nomor darurat ada di Beranda bagian Nomor darurat, atau menu Darurat. Tekan kartunya untuk langsung menelepon. Nomor nasional: Polisi 110, Pemadam 113, Ambulans/Gawat darurat 119.' },
  { t: 'kirim berita, kirim loker, kontributor', j: 'Mengirim berita dan loker khusus akun kontributor. Hubungi admin lewat Akun > Hubungi admin agar akun Anda dijadikan kontributor. Kiriman tayang setelah disetujui admin.' },
  { t: 'forum, buat topik, komentar, balas', j: 'Buka Forum > Topik baru untuk membuat diskusi. Di setiap topik Anda bisa berkomentar dan menekan Balas pada komentar warga lain. Berita 24 jam terakhir juga otomatis muncul di forum.' },
  { t: 'pasang aplikasi, install, unduh aplikasi', j: 'Buka Akun > Pasang aplikasi di HP (atau ikon unduh di atas). Di iPhone: tekan Bagikan lalu Tambah ke Layar Utama.' },
  { t: 'lokasi ditolak, di luar nabire, verifikasi', j: 'Aplikasi memeriksa lokasi sekali untuk memastikan Anda di Kabupaten Nabire. Bila lokasi tidak terbaca, pilih "Saya warga Nabire, ajukan verifikasi" lalu daftar; admin akan memeriksa akun Anda.' },
  { t: 'penipuan, lapor, laporkan, nomor palsu', j: 'Tekan tombol Laporkan pada link, produk, lapak, loker, atau komentar yang mencurigakan. Isi yang dilaporkan beberapa warga otomatis disembunyikan sampai diperiksa admin. Jangan transfer uang sebelum yakin.' }
];

// Pengaturan bawaan. Yang bertanda publik ikut dikirim ke aplikasi.
const SETELAN = {
  nama_app: { v: 'Link Nabire', publik: true, ket: 'Nama aplikasi' },
  tagline: { v: 'Info, kontak penting & UMKM warga Nabire', publik: true, ket: 'Kalimat di bawah nama' },
  logo: { v: '', publik: true, ket: 'URL logo (kosong = logo bawaan)' },
  og_gambar: { v: '', publik: true, ket: 'Gambar pratinjau tautan (1200×630) saat alamat aplikasi dibagikan' },
  og_judul: { v: '', publik: true, ket: 'Judul pratinjau tautan beranda (kosong = nama + slogan)' },
  og_deskripsi: { v: 'Direktori kontak penting, berita lokal, loker, UMKM, forum, dan donasi warga Kabupaten Nabire dalam satu aplikasi.', publik: true, ket: 'Deskripsi pratinjau tautan beranda' },
  warna_primer: { v: '#19628B', publik: true, ket: 'Warna utama (biru tua logo)' },
  warna_aksen: { v: '#41A1C7', publik: true, ket: 'Warna aksen (biru muda logo)' },
  sambutan: { v: 'Semua info penting Nabire dalam satu aplikasi.', publik: true, ket: 'Teks sambutan beranda' },
  bagian_beranda: { v: '[{"k":"cari","on":1},{"k":"menu","on":1},{"k":"darurat","on":1},{"k":"pengumuman","on":1},{"k":"terbaru","on":1},{"k":"kategori","on":1},{"k":"umkm","on":1},{"k":"loker","on":1},{"k":"ajakan","on":1}]', publik: true, ket: 'Urutan & saklar bagian beranda (JSON)' },
  wilayah: { v: '[[134.55,-2.80],[134.75,-2.62],[135.05,-2.50],[135.55,-2.46],[136.05,-2.46],[136.26,-2.58],[136.26,-3.45],[136.20,-3.80],[135.95,-3.94],[135.25,-3.94],[134.80,-3.80],[134.55,-3.50]]', publik: true, ket: 'Batas wilayah Kabupaten Nabire [[lng,lat],...]: 2°28′–3°56′ LS, 134°33′–136°15′ BT, mencakup 15 distrik' },
  toleransi_km: { v: '5', publik: true, ket: 'Toleransi jarak di luar batas (km)' },
  lolos_hari: { v: '30', publik: true, ket: 'Lama hasil cek lokasi disimpan di HP (hari)' },
  akses_wilayah: { v: 'layanan', publik: true, ket: 'layanan = halaman umum terbuka, layanan khusus butuh akun warga terverifikasi lokasi; semua = seluruh aplikasi dicek lokasi; off = tanpa batasan' },
  cerita_aktif: { v: 'on', publik: true, ket: 'Fitur cerita (story) 24 jam di Chat & Forum' },
  cerita_tempat: { v: '["chat","forum"]', publik: true, ket: 'Halaman yang menampilkan cerita (JSON)' },
  khusus_warga: { v: '["direktori","darurat","pengumuman","donasi","chat"]', publik: true, ket: 'Layanan khusus warga Nabire (JSON)' },
  distrik: { v: '["Nabire","Nabire Barat","Teluk Kimi","Teluk Umar","Uwapa","Wanggar","Siriwo","Yaur","Napan","Makimi","Wapoga","Yaro","Kepulauan Moora","Dipa","Menou"]', publik: true, ket: 'Daftar distrik (JSON)' },
  wa_admin: { v: '6281514144442', publik: true, ket: 'Nomor WA admin (format 62...)' },
  cache_segar_detik: { v: '120', publik: true, ket: 'Kunjungan ulang di bawah ini tampil tanpa splash (detik)' },
  pesan_wa_produk: { v: 'Halo {lapak}, saya lihat di Link Nabire dan mau pesan:', publik: true, ket: 'Pembuka pesan WA pesanan' },
  menu_items: { v: JSON.stringify(MENU_BAWAAN), publik: true, ket: 'Menu ubin beranda (JSON): nama, ikon, warna, jenis, tujuan' },
  nav_bawah: { v: '["#/","#/umkm","#/info","#/forum","#/akun"]', publik: true, ket: 'Navigasi bawah, maks. 5 tujuan (JSON)' },
  rss_maks_item: { v: '400', publik: false, ket: 'Jumlah berita RSS yang disimpan' },
  rss_maks_hari: { v: '90', publik: false, ket: 'Berita RSS lebih lama dari ini dihapus (hari)' },
  laporan_batas: { v: '3', publik: false, ket: 'Isi disembunyikan otomatis setelah sekian laporan' },
  batas_produk_hari: { v: '20', publik: false, ket: 'Maks. produk baru per warga per hari' },
  batas_topik_hari: { v: '5', publik: false, ket: 'Maks. topik forum per warga per hari' },
  batas_komentar_hari: { v: '50', publik: false, ket: 'Maks. komentar per warga per hari' },
  notif_email: { v: 'on', publik: false, ket: 'Kirim email notifikasi (on/off)' },
  notif_wa: { v: 'off', publik: false, ket: 'Kirim WA otomatis lewat Fonnte (on/off). Token di Script Properties FONNTE_TOKEN' },
  // Forum: berita 24 jam otomatis jadi topik
  forum_berita: { v: 'on', publik: true, ket: 'Berita terbaru otomatis tampil di forum sebagai topik (on/off)' },
  forum_berita_jam: { v: '24', publik: true, ket: 'Berita berapa jam terakhir yang tampil di forum' },
  // Chat
  chat_aktif: { v: 'on', publik: true, ket: 'Tombol chat di pojok kiri (on/off)' },
  chat_warga: { v: 'on', publik: true, ket: 'Ruang chat warga (on/off)' },
  chat_bot: { v: 'on', publik: true, ket: 'Asisten tanya-jawab (on/off)' },
  chat_ruang: { v: '[{"id":"umum","nama":"Obrolan Umum","ket":"Ngobrol santai sesama warga Nabire","ikon":"chats"},{"id":"info","nama":"Info Jalan & Cuaca","ket":"Kondisi jalan, banjir, listrik, cuaca","ikon":"megaphone"},{"id":"jualbeli","nama":"Jual Beli","ket":"Tawarkan & cari barang","ikon":"store"},{"id":"hilang","nama":"Kehilangan & Temuan","ket":"Barang/dokumen hilang atau ditemukan","ikon":"help"}]', publik: true, ket: 'Daftar ruang chat warga (JSON)' },
  bot_nama: { v: 'Asisten Nabire', publik: true, ket: 'Nama asisten tanya-jawab' },
  bot_sapa: { v: 'Halo! Saya asisten aplikasi ini. Tanyakan cara memakai aplikasi, nomor penting, atau cara membuka lapak.', publik: true, ket: 'Kalimat sapaan asisten' },
  bot_faq: { v: JSON.stringify(BOT_FAQ_BAWAAN), publik: true, ket: 'Tanya-jawab asisten (JSON [{"t":"kata kunci","j":"jawaban"}])' },
  bot_ai: { v: 'off', publik: true, ket: 'Asisten memakai AI Gemini bila tanya-jawab tidak cocok (on/off). Kunci di Script Properties GEMINI_API_KEY' },
  // Header, chat, popup, UMKM
  header_tombol: { v: '["pasang","akun"]', publik: true, ket: 'Tombol di header (maks. 2): akun, pasang, chat, tema, halaman sistem, atau menu:ID' },
  chat_posisi: { v: 'kiri', publik: true, ket: 'Tombol chat melayang: kiri / kanan / tidak (chat lewat header atau navigasi bawah)' },
  popup_items: { v: '[]', publik: true, ket: 'Popup promo/info (JSON, maks. 10)' },
  donasi_aktif: { v: 'on', publik: true, ket: 'Halaman donasi (on/off)' },
  kehilangan_aktif: { v: 'on', publik: true, ket: 'Pusat Informasi Kehilangan & Temuan (on/off)' },
  kehilangan_forum: { v: 'on', publik: true, ket: 'Laporan kehilangan otomatis dibuatkan topik diskusi di forum (on/off)' },
  popup_pasang: { v: 'on', publik: true, ket: 'Popup ajakan pasang aplikasi (on/off)' },
  popup_pasang_detik: { v: '20', publik: true, ket: 'Popup pasang muncul setelah berapa detik di halaman utama' },
  popup_pasang_frek: { v: 'minggu', publik: true, ket: 'Seberapa sering popup pasang tampil: sesi / hari / minggu / sekali' },
  popup_pasang_judul: { v: 'Pasang aplikasinya di HP', publik: true, ket: 'Judul popup pasang aplikasi' },
  popup_pasang_teks: { v: 'Buka lebih cepat langsung dari layar utama, hemat kuota, dan tetap bisa melihat nomor darurat walau sinyal lemah.', publik: true, ket: 'Teks popup pasang aplikasi' },
  umkm_urut: { v: 'acak', publik: true, ket: 'Urutan bawaan produk & lapak: acak (adil) / baru' },
  // v1.9 Akun PRO
  pro_aktif: { v: 'on', publik: true, ket: 'Fitur Akun PRO (on/off)' },
  pro_harga: { v: 'Bayar seikhlasnya', publik: true, ket: 'Harga PRO yang tampil sekarang (teks bebas)' },
  pro_harga_normal: { v: 'Rp 25.000 / bulan', publik: true, ket: 'Harga normal PRO nanti (teks bebas)' },
  pro_catatan: { v: 'Karena aplikasi ini masih baru, untuk sementara Anda cukup bayar seikhlasnya. Kuota terbatas — suatu saat akan berlaku harga normal.', publik: true, ket: 'Keterangan di halaman Tingkatkan ke PRO' },
  pro_kuota: { v: '50', publik: true, ket: 'Kuota akun PRO harga promo (0 = tanpa batas)' },
  pro_link_bayar: { v: '', publik: true, ket: 'Link pembayaran (mis. lynk.id/namaanda)' },
  pro_rekening: { v: '', publik: true, ket: 'Nomor rekening / e-wallet untuk pembayaran PRO (boleh beberapa baris)' },
  pro_wa: { v: '', publik: true, ket: 'Nomor WA superadmin untuk konfirmasi PRO (kosong = Nomor WA admin)' },
  pro_hari: { v: '365', publik: false, ket: 'Lama aktif PRO bawaan saat diaktifkan (hari, 0 = selamanya)' },
  batas_produk_biasa: { v: '10', publik: true, ket: 'Maks. produk (foto produk) untuk akun biasa' },
  batas_produk_pro: { v: '100', publik: true, ket: 'Maks. produk (foto produk) untuk akun PRO' },
  // Legal
  pengelola: { v: 'Nabire Kreatif', publik: true, ket: 'Nama pengelola aplikasi (dipakai di halaman Disclaimer & Syarat)' },
  email_pengelola: { v: '', publik: true, ket: 'Email kontak pengelola (opsional)' },
  legal_versi: { v: '1', publik: true, ket: 'Versi Syarat & Ketentuan. Naikkan bila isi berubah agar warga menyetujui ulang' },
  legal_disclaimer: { v: '', publik: true, ket: 'Isi halaman Disclaimer (HTML). Kosong = teks bawaan' },
  legal_syarat: { v: '', publik: true, ket: 'Isi halaman Syarat & Ketentuan (HTML). Kosong = teks bawaan' },
  legal_privasi: { v: '', publik: true, ket: 'Isi halaman Kebijakan Privasi (HTML). Kosong = teks bawaan' }
};
const SETELAN_SUPERADMIN = ['pro_aktif', 'pro_harga', 'pro_harga_normal', 'pro_catatan', 'pro_kuota', 'pro_link_bayar', 'pro_rekening', 'pro_wa', 'pro_hari', 'batas_produk_biasa', 'batas_produk_pro', 'akses_wilayah', 'khusus_warga', 'wilayah', 'toleransi_km', 'lolos_hari', 'distrik', 'laporan_batas', 'batas_produk_hari', 'batas_topik_hari', 'batas_komentar_hari', 'notif_email', 'notif_wa', 'cache_segar_detik', 'wa_admin', 'bot_ai', 'legal_versi'];

// ───────────────────────── PINTU MASUK ─────────────────────────

/** GET hanya untuk data publik. Tidak pernah menerima token. */
function doGet(e) {
  try {
    const siap = siapkanOtomatis_();
    if (siap) return json_(siap);
    const p = (e && e.parameter) || {};
    const aksi = p.aksi || p.action || 'ping';
    if (aksi === 'ping') return json_({ ok: true, pesan: APP_NAME + ' siap.', versi: VERSI_APP });
    if (aksi === 'public') return json_({ ok: true, data: dataPublik_() });
    if (aksi === 'topik') return json_(topikDetail_(p.id));
    if (aksi === 'chat') return json_(chatDaftar_(p.ruang));
    if (aksi === 'og') return json_(ogData_(p.jenis, p.id));
    if (aksi === 'profilWarga') return json_(profilWarga_(p.id));
    return json_({ ok: false, pesan: 'Aksi tidak dikenal.' });
  } catch (err) {
    Logger.log('doGet: ' + (err && err.stack || err));
    return json_({ ok: false, pesan: 'Terjadi masalah di server: ' + pesanGalat_(err) });
  }
}

/**
 * Data pratinjau tautan (Open Graph) untuk satu halaman/isi — dipakai fungsi /api/og di Vercel
 * supaya tiap produk, lapak, donasi, berita, dll. punya judul, deskripsi, dan gambar sendiri saat dibagikan.
 * Hanya isi yang tayang/aktif; tidak pernah mengirim data pribadi (email, WA warga).
 */
function ogData_(jenis, id) {
  jenis = String(jenis || 'beranda').toLowerCase().replace(/[^a-z]/g, '').slice(0, 20);
  id = String(id || '').slice(0, 80);
  const kunci = 'og_' + ver_() + '_' + jenis + '_' + id.replace(/[^\w.-]/g, '');
  const ada = cacheAmbil_(kunci); if (ada) return ada;
  const nama = setelan_('nama_app') || APP_NAME, tag = setelan_('tagline') || '';
  const situs = { nama: nama, tagline: tag, logo: setelan_('logo') || '', gambar: setelan_('og_gambar') || '', warna: setelan_('warna_primer') || '' };
  const potong = function (t, n) { t = teksPolos_(String(t || ''), 2000).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
  const rp = function (n) { return 'Rp ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  const cari = function (sheet, fn) { return semua_(sheet).filter(fn)[0] || null; };
  let o = null;
  const HAL = {
    umkm: ['Pasar UMKM ' + nama, 'Belanja produk UMKM warga Nabire: makanan, kerajinan, jasa, dan lainnya. Pesan langsung ke penjual lewat WhatsApp.'],
    forum: ['Forum Warga ' + nama, 'Ruang diskusi warga Nabire: info jalan, tanya warga, dan bahas berita terkini.'],
    donasi: ['Donasi Warga ' + nama, 'Bantu sesama warga Nabire yang sedang membutuhkan. Setiap penggalangan diperiksa admin sebelum tayang.'],
    info: ['Berita & Info Nabire — ' + nama, 'Berita lokal terkini, pengumuman, dan lowongan kerja di Kabupaten Nabire.'],
    darurat: ['Nomor Darurat Nabire — ' + nama, 'Polisi, ambulans, pemadam kebakaran, SAR, dan rumah sakit di Nabire. Tekan untuk langsung menelepon.'],
    direktori: ['Direktori Kontak Nabire — ' + nama, 'Kontak penting, grup WhatsApp, kurir, kesehatan, pemerintahan, dan transportasi di Nabire.'],
    chat: ['Chat Warga ' + nama, 'Ngobrol dengan sesama warga Nabire dan tanya asisten aplikasi.'],
    kehilangan: ['Pusat Informasi Kehilangan & Temuan — ' + nama, 'Bantu menemukan barang, kendaraan, hewan, dan orang hilang di Nabire. Laporan diperiksa admin sebelum tayang.']
  };
  if (jenis === 'produk') {
    const x = cari('Produk', function (r) { return r.id === id && r.status === 'tayang'; });
    if (x) {
      const l = cari('Lapak', function (r) { return r.id === x.lapak_id && r.status === 'aktif'; });
      if (l) o = { tipe: 'product', judul: x.nama + ' — ' + rp(x.harga), deskripsi: potong((x.deskripsi ? x.deskripsi + ' · ' : '') + 'Dijual oleh ' + l.nama + (l.distrik ? ', ' + l.distrik : '') + '. Pesan lewat WhatsApp di ' + nama + '.', 200),
        gambar: x.foto1 || x.foto2 || l.logo || '', harga: Number(x.harga) || 0, penjual: l.nama, kategori: x.kategori || '', hash: '#/produk/' + x.id };
    }
  } else if (jenis === 'lapak') {
    const pu = petaUser_(), idk = id.toLowerCase();
    const l = cari('Lapak', function (r) { return r.status === 'aktif' && (r.id === id || (r.slug && String(r.slug).toLowerCase() === idk && proAktif_(pu[r.pemilik]))); });
    if (l) {
      const pr = semua_('Produk').filter(function (r) { return r.lapak_id === l.id && r.status === 'tayang'; });
      o = { tipe: 'website', judul: l.nama + ' — Lapak UMKM ' + (l.distrik || 'Nabire'), deskripsi: potong((l.deskripsi || 'Lapak UMKM warga Nabire') + ' · ' + pr.length + ' produk. Pesan langsung lewat WhatsApp.', 200),
        gambar: (proAktif_(pu[l.pemilik]) && l.sampul) || l.logo || (pr[0] && pr[0].foto1) || '', hash: '#/lapak/' + (proAktif_(pu[l.pemilik]) && l.slug ? l.slug : l.id) };
    }
  } else if (jenis === 'donasi') {
    const x = cari('Donasi', function (r) { return r.id === id && (r.status === 'tayang' || r.status === 'selesai'); });
    if (x && setelan_('donasi_aktif') === 'on') {
      const t = Number(x.target) || 0, k = Number(x.terkumpul) || 0;
      o = { tipe: 'article', judul: 'Donasi: ' + x.judul, deskripsi: potong((t ? 'Terkumpul ' + rp(k) + ' dari ' + rp(t) + '. ' : '') + (x.ringkas || x.isi), 200), gambar: x.gambar || '', hash: '#/donasi/' + x.id, terbit: x.dibuat };
    }
  } else if (jenis === 'kehilangan' && id) {
    const x = cari('Kehilangan', function (r) { return r.id === id && STATUS_KH_PUBLIK.indexOf(r.status) >= 0; });
    if (x && khAktif_()) {
      const k = khPublik_(x);
      o = { tipe: 'article', judul: labelStatusKh_(x) + ': ' + x.judul + ' — ' + JENIS_KH[x.jenis], deskripsi: potong('📅 ' + k.tanggal + ' · 📍 ' + x.lokasi + '. ' + x.deskripsi, 200), gambar: k.foto1 || '', hash: '#/kehilangan/d/' + x.id, terbit: x.dibuat };
    }
  } else if (jenis === 'forum' && id) {
    const x = cari('Topik', function (r) { return r.id === id && r.status === 'tayang'; });
    if (x) o = { tipe: 'article', judul: x.judul || potong(x.isi, 80), deskripsi: potong(x.isi || 'Diskusi di Forum Warga ' + nama, 200), gambar: x.gambar || '', hash: '#/forum/' + x.id, terbit: x.dibuat };
  } else if (jenis === 'berita') {
    const x = cari('Berita', function (r) { return r.id === id && r.status === 'tayang'; });
    if (x) o = { tipe: 'article', judul: x.judul, deskripsi: potong(x.ringkas || x.isi, 200), gambar: x.gambar || '', hash: '#/info/berita/' + x.id, terbit: x.dibuat };
  } else if (jenis === 'pengumuman') {
    const x = cari('Pengumuman', function (r) { return r.id === id && r.aktif && r.aktif !== 'FALSE'; });
    if (x) o = { tipe: 'article', judul: 'Pengumuman: ' + x.judul, deskripsi: potong(x.isi, 200), gambar: x.gambar || '', hash: '#/info/pengumuman/' + x.id, terbit: x.mulai || x.dibuat };
  } else if (jenis === 'loker') {
    const x = cari('Loker', function (r) { return r.id === id && r.status === 'tayang'; });
    if (x) o = { tipe: 'article', judul: 'Lowongan: ' + x.posisi + (x.perusahaan ? ' — ' + x.perusahaan : ''), deskripsi: potong((x.tempat ? x.tempat + '. ' : '') + (x.gaji ? 'Gaji ' + x.gaji + '. ' : '') + x.syarat, 200), gambar: x.gambar || '', hash: '#/info/loker/' + x.id, terbit: x.dibuat };
  } else if (HAL[jenis]) {
    o = { tipe: 'website', judul: HAL[jenis][0], deskripsi: HAL[jenis][1], gambar: '', hash: '#/' + (jenis === 'darurat' ? 'direktori/darurat' : jenis) };
  }
  if (!o) o = { tipe: 'website', judul: setelan_('og_judul') || (nama + (tag ? ' — ' + tag : '')), deskripsi: setelan_('og_deskripsi') || tag, gambar: '', hash: '#/', beranda: true, ditemukan: jenis === 'beranda' };
  else o.ditemukan = true;
  const hasil = { ok: true, data: Object.assign(o, { situs: situs }) };
  cacheSimpan_(kunci, hasil, 600);
  return hasil;
}

/** POST untuk semua yang butuh login. Body JSON dikirim sebagai text/plain (tanpa preflight CORS). */
function doPost(e) {
  try {
    const siap = siapkanOtomatis_();
    if (siap) return json_(siap);
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return json_(proses_(b));
  } catch (err) {
    Logger.log('doPost: ' + (err && err.stack || err));
    return json_({ ok: false, pesan: 'Terjadi masalah di server: ' + pesanGalat_(err) });
  }
}

const VERSI_SKEMA = '1.10';
const VERSI_APP = '1.10.0';   // dibaca frontend: bila lebih lama dari frontend, dasbor meminta deploy versi baru
const WILAYAH_LAMA = '[[134.55,-3.05],[134.85,-2.93],[135.15,-3.05],[135.40,-3.20],[135.62,-3.15],[135.85,-2.98],[136.10,-2.90],[136.35,-3.10],[136.40,-3.45],[136.15,-3.80],[135.70,-3.98],[135.20,-3.92],[134.80,-3.70],[134.52,-3.40]]';
/** Pesan galat singkat untuk layar (membantu menemukan penyebab tanpa membuka log). */
function pesanGalat_(err) { return String(err && err.message || err || 'tidak diketahui').replace(/\s+/g, ' ').slice(0, 220); }
/**
 * Menyiapkan / memperbarui sheet otomatis bila setupAppEnvironment belum dijalankan untuk versi ini
 * (misalnya baru menempel kode lalu langsung Deploy). Aman diulang.
 */
function siapkanOtomatis_() {
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('SETUP_VERSI') === VERSI_SKEMA) return null;
  const c = CacheService.getScriptCache();
  if (c.get('setup_jalan')) return { ok: false, pesan: 'Server sedang menyiapkan database pertama kali. Tunggu 30 detik lalu tekan Coba lagi.' };
  c.put('setup_jalan', '1', 120);
  try { setupAppEnvironment(); } finally { c.remove('setup_jalan'); }
  return null;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function ok_(data, pesan) { return { ok: true, data: data === undefined ? null : data, pesan: pesan || '' }; }
function gagal_(pesan, kode) { return { ok: false, pesan: pesan, kode: kode || '' }; }

// Daftar aksi: min = peringkat minimal; tulis = 'penuh' (aktif + profil lengkap) | 'ringan' (aktif saja)
const AKSI = {
  saya: { min: 1, fn: aksiSaya_ },
  lengkapiAkun: { min: 1, fn: aksiLengkapiAkun_ },
  sandiSimpan: { min: 1, fn: aksiSandiSimpan_ },
  profilSimpan: { min: 1, fn: aksiProfilSimpan_ },
  unggah: { min: 1, tulis: 'ringan', fn: aksiUnggah_ },
  lapakSimpan: { min: 1, tulis: 'penuh', fn: aksiLapakSimpan_ },
  produkSimpan: { min: 1, tulis: 'penuh', fn: aksiProdukSimpan_ },
  produkHapus: { min: 1, fn: aksiProdukHapus_ },
  linkKirim: { min: 1, tulis: 'penuh', fn: aksiLinkKirim_ },
  beritaKirim: { min: 2, tulis: 'penuh', fn: aksiBeritaKirim_ },
  lokerKirim: { min: 2, tulis: 'penuh', fn: aksiLokerKirim_ },
  donasiKirim: { min: 1, tulis: 'penuh', fn: aksiDonasiKirim_ },
  kirimanHapus: { min: 1, fn: aksiKirimanHapus_ },
  topikBuat: { min: 1, tulis: 'penuh', fn: aksiTopikBuat_ },
  komentarBuat: { min: 1, tulis: 'penuh', fn: aksiKomentarBuat_ },
  suka: { min: 1, tulis: 'penuh', fn: aksiSuka_ },
  sukaSaya: { min: 1, fn: aksiSukaSaya_ },
  wargaData: { min: 1, fn: aksiWargaData_ },
  verifLokasi: { min: 1, fn: aksiVerifLokasi_ },
  chatBaca: { min: 1, fn: function (d, u) { return bolehKhusus_(u) ? chatDaftar_(d.ruang, true) : gagal_('Layanan khusus warga Nabire yang sudah terverifikasi.', 'WILAYAH'); } },
  apresiasi: { min: 1, fn: aksiApresiasi_ },
  apresiasiSaya: { min: 1, fn: aksiApresiasiSaya_ },
  kontribusiSaya: { min: 1, fn: aksiKontribusiSaya_ },
  notifSaya: { min: 1, fn: aksiNotifSaya_ },
  notifBaca: { min: 1, fn: aksiNotifBaca_ },
  ikuti: { min: 1, fn: aksiIkuti_ },
  ikutiSaya: { min: 1, fn: aksiIkutiSaya_ },
  ceritaBuat: { min: 1, tulis: 'penuh', fn: aksiCeritaBuat_ },
  proSaya: { min: 1, fn: aksiProSaya_ },
  kehilanganKirim: { min: 1, tulis: 'penuh', fn: aksiKehilanganKirim_ },
  kehilanganStatus: { min: 1, tulis: 'ringan', fn: aksiKehilanganStatus_ },
  proMinta: { min: 1, tulis: 'ringan', fn: aksiProMinta_ },
  proSimpan: { min: 1, tulis: 'penuh', fn: aksiProSimpan_ },
  admPro: { min: 4, fn: admPro_ },
  admPasang: { min: 3, fn: aksiAdmPasang_ },
  chatKirim: { min: 1, tulis: 'penuh', fn: aksiChatKirim_ },
  setujuSyarat: { min: 1, fn: aksiSetujuSyarat_ },
  lapor: { min: 1, tulis: 'ringan', fn: aksiLapor_ },
  admRingkas: { min: 3, fn: admRingkas_ },
  admList: { min: 3, fn: admList_ },
  admSimpan: { min: 3, fn: admSimpan_ },
  admHapus: { min: 3, fn: admHapus_ },
  admStatus: { min: 3, fn: admStatus_ },
  admLaporan: { min: 3, fn: admLaporan_ },
  admWarga: { min: 3, fn: admWarga_ },
  admSetelan: { min: 3, fn: admSetelan_ },
  admSetel: { min: 3, fn: admSetel_ },
  admDemo: { min: 4, fn: admDemo_ },
  admRssUji: { min: 3, fn: admRssUji_ },
  admRssAmbil: { min: 3, fn: admRssAmbil_ }
};

function proses_(b) {
  const aksi = String(b.aksi || '');
  if (aksi === 'login') return aksiLogin_(b);
  if (aksi === 'loginSandi') return aksiLoginSandi_(b);
  if (aksi === 'klik') return aksiKlik_(b);
  if (aksi === 'lihat') return aksiLihat_(b);
  if (aksi === 'lokasiCek') return aksiLokasiCek_(b);
  if (aksi === 'wargaTamu') return tokenWilayahSah_(b.tw) ? aksiWargaData_({}, { peran: 'admin' }) : gagal_('Cek lokasi dulu untuk membuka layanan khusus warga Nabire.', 'WILAYAH');
  if (aksi === 'chatTamu') return tokenWilayahSah_(b.tw) ? chatDaftar_(b.ruang, true) : gagal_('Cek lokasi dulu.', 'WILAYAH');
  if (aksi === 'botTanya') return aksiBotTanya_(b);
  if (aksi === 'pasang') return aksiPasang_(b);
  if (aksi === 'popupStat') return aksiPopupStat_(b);
  const def = AKSI[aksi];
  if (!def) return gagal_('Aksi tidak dikenal.');
  const tok = bacaToken_(b.token);
  if (!tok) return gagal_('Sesi berakhir, silakan masuk lagi.', 'SESI');
  const u = cariUser_(tok.e);
  if (!u || u.status === 'diblokir') return gagal_('Sesi berakhir, silakan masuk lagi.', 'SESI');
  if ((PERINGKAT[u.peran] || 0) < def.min) return gagal_('Anda tidak punya izin untuk aksi ini.', 'IZIN');
  if (def.tulis && (PERINGKAT[u.peran] || 0) < 3) {
    if (u.status === 'menunggu') return gagal_('Akun Anda masih menunggu verifikasi admin.', 'MENUNGGU');
    if (u.status === 'dibisukan') return gagal_('Akun Anda sedang dibisukan admin.', 'BISU');
    if (def.tulis === 'penuh' && !profil_(u).lengkap) return gagal_('Lengkapi akun dulu (nomor HP, distrik, dan kata sandi).', 'PROFIL');
  }
  u.__google = tok.g || 0;
  return def.fn(b.data || {}, u);
}

// ───────────────────────── LOGIN GOOGLE + TOKEN ─────────────────────────

function aksiLogin_(b) {
  const k = verifikasiGoogle_(b.idToken);
  if (!k.ok) return gagal_(k.pesan);
  const email = k.email;
  const geo = b.geo && isFinite(Number(b.geo.lat)) && isFinite(Number(b.geo.lng)) ? { lat: Number(b.geo.lat), lng: Number(b.geo.lng) } : null;
  const diWilayah = geo ? dalamWilayah_(geo.lat, geo.lng) : false;
  const distrik = teks_(b.distrik, 60), kelurahan = teks_(b.kelurahan, 80);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  let u;
  try {
    u = cariUser_(email);
    const kini = new Date();
    if (!u) {
      u = {
        id: Utilities.getUuid(), email: email, nama: teks_(k.nama, 80) || email.split('@')[0], foto: k.foto || '',
        wa: '', distrik: distrik, kelurahan: kelurahan, peran: 'warga',
        status: diWilayah ? 'aktif' : 'menunggu', lolos: diWilayah, cara_lolos: diWilayah ? 'gps' : 'admin',
        lat: geo ? geo.lat : '', lng: geo ? geo.lng : '', login_terakhir: kini, dibuat: kini, diubah: kini, is_demo: false,
        setuju_pada: b.setuju === true ? capSetuju_() : ''
      };
      simpanBaris_('Users', u);
      statTambah_('warga_baru', 1);
      if (!diWilayah) notifAdmin_('Warga baru menunggu verifikasi', u.nama + ' (' + email + ') mendaftar dari ' + (distrik || 'distrik belum diisi') + '. Buka dasbor > Antrean > Verifikasi warga.');
    } else {
      const ubah = { id: u.id, login_terakhir: kini, diubah: kini };
      if (k.foto) ubah.foto = k.foto;
      if (!u.lolos && diWilayah) { ubah.lolos = true; ubah.cara_lolos = 'gps'; if (u.status === 'menunggu') ubah.status = 'aktif'; }
      if (geo) { ubah.lat = geo.lat; ubah.lng = geo.lng; }
      if (!u.distrik && distrik) ubah.distrik = distrik;
      if (!u.kelurahan && kelurahan) ubah.kelurahan = kelurahan;
      simpanBaris_('Users', ubah);
      u = cariUser_(email, true);
    }
  } finally { lock.releaseLock(); }
  if (u.status === 'diblokir') return gagal_('Akun Anda diblokir. Hubungi admin.');
  return ok_({ token: buatToken_(email, true), user: profil_(u) }, 'Selamat datang, ' + u.nama + '!');
}

/** Memeriksa ID token Google. Klaim: aud = Client ID kita, iss Google, belum kedaluwarsa, email terverifikasi. */
function verifikasiGoogle_(idToken) {
  if (!idToken || typeof idToken !== 'string' || idToken.length > 5000) return { ok: false, pesan: 'Token Google tidak ada.' };
  const clientId = prop_('GOOGLE_CLIENT_ID');
  if (!clientId) return { ok: false, pesan: 'GOOGLE_CLIENT_ID belum diisi di Script Properties.' };
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return { ok: false, pesan: 'Login Google gagal. Coba lagi.' };
  const c = JSON.parse(res.getContentText());
  const issOk = c.iss === 'accounts.google.com' || c.iss === 'https://accounts.google.com';
  const verified = c.email_verified === true || c.email_verified === 'true';
  if (c.aud !== clientId || !issOk || Number(c.exp) * 1000 < Date.now() || !verified || !c.email) return { ok: false, pesan: 'Token Google ditolak.' };
  return { ok: true, email: String(c.email).toLowerCase(), nama: c.name || '', foto: c.picture || '' };
}

function rahasia_() {
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SESI_RAHASIA');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SESI_RAHASIA', s); }
  return s;
}
function ttd_(isi) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(isi, rahasia_())).replace(/=+$/, '');
}
/** google = true bila sesi dibuat lewat login Google (dipakai untuk izin ganti kata sandi tanpa sandi lama). */
function buatToken_(email, google) {
  const o = { e: email, x: Date.now() + SESI_HARI * 864e5, v: prop_('SESI_VER') || '1' };
  if (google) o.g = Date.now();
  const isi = Utilities.base64EncodeWebSafe(JSON.stringify(o)).replace(/=+$/, '');
  return isi + '.' + ttd_(isi);
}
/** Mengembalikan { e: email, g: waktu login Google } bila token sah, selain itu null. */
function bacaToken_(t) {
  if (!t || typeof t !== 'string' || t.length > 600) return null;
  const i = t.lastIndexOf('.');
  if (i < 1) return null;
  const isi = t.slice(0, i), sig = t.slice(i + 1);
  if (ttd_(isi) !== sig) return null;
  try {
    let pad = isi; while (pad.length % 4) pad += '=';
    const o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(pad)).getDataAsString());
    if (!o.e || Number(o.x) < Date.now() || String(o.v) !== String(prop_('SESI_VER') || '1')) return null;
    return { e: String(o.e).toLowerCase(), g: Number(o.g) || 0 };
  } catch (e) { return null; }
}

// ───────────────────────── GERBANG WILAYAH ─────────────────────────

function dalamWilayah_(lat, lng) {
  let poli;
  try { poli = JSON.parse(setelan_('wilayah')); } catch (e) { return false; }
  if (!poli || poli.length < 3) return false;
  if (titikDalam_(lng, lat, poli)) return true;
  const tol = Number(setelan_('toleransi_km')) || 0;
  return jarakKeTepiKm_(lat, lng, poli) <= tol;
}
function titikDalam_(x, y, poli) {
  let dalam = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const xi = poli[i][0], yi = poli[i][1], xj = poli[j][0], yj = poli[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) dalam = !dalam;
  }
  return dalam;
}
function jarakKeTepiKm_(lat, lng, poli) {
  const kx = 111.32 * Math.cos(lat * Math.PI / 180), ky = 110.57;
  let min = Infinity;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const ax = (poli[j][0] - lng) * kx, ay = (poli[j][1] - lat) * ky, bx = (poli[i][0] - lng) * kx, by = (poli[i][1] - lat) * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? -(ax * dx + ay * dy) / L : 0; t = Math.max(0, Math.min(1, t));
    min = Math.min(min, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return min;
}

// ───────────────────────── DATA PUBLIK ─────────────────────────

function dataPublik_(penuh) {
  const kunci = (penuh ? 'pubpenuh_' : 'pub_') + ver_();
  const hit = cacheAmbil_(kunci);
  if (hit) return hit;
  const kini = new Date(), hariIni = tgl_(kini);
  const peta = petaUser_(), lv = lencanaPeta_();
  const orang = function (email) { const u = peta[email]; if (!u) return { nama: 'Warga', foto: '', distrik: '' }; const o = { uid: u.id, nama: u.nama, foto: u.foto, distrik: u.distrik, admin: PERINGKAT[u.peran] >= 3, lv: (lv[email] || {}).lv || 0 }; if (proAktif_(u)) { o.pro = true; if (u.slug) o.slug = u.slug; } return o; };
  const urut = function (a, b) { return (Number(a.urutan) || 0) - (Number(b.urutan) || 0); };
  const terbaru = function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); };

  const lapak = semua_('Lapak').filter(function (r) { return r.status === 'aktif'; }).map(function (r) {
    const o = { id: r.id, nama: r.nama, deskripsi: r.deskripsi, logo: r.logo, wa: r.wa, distrik: r.distrik, alamat: r.alamat, jam_buka: r.jam_buka, jam_tutup: r.jam_tutup, pemilik_nama: orang(r.pemilik).nama, dibuat: r.dibuat, is_demo: r.is_demo };
    if (proAktif_(peta[r.pemilik])) { o.pro = true; if (r.slug) o.slug = r.slug; if (r.sampul) o.sampul = r.sampul; const g = gayaBersih_(jsonAman_(r.gaya, {})); if (g) o.gaya = g; }
    return o;
  });
  const lapakAktif = {}; lapak.forEach(function (l) { lapakAktif[l.id] = true; });
  const semuaIsi = ['Links', 'Lapak', 'Produk', 'Berita', 'Loker', 'Pengumuman', 'Topik', 'Darurat', 'Chat'];
  let adaDemo = false;
  semuaIsi.forEach(function (n) { if (!adaDemo && semua_(n).some(function (r) { return r.is_demo; })) adaDemo = true; });

  const sumberAktif = semua_('SumberBerita').filter(function (r) { return r.aktif; });
  const idSumber = {}; sumberAktif.forEach(function (r) { idSumber[r.id] = true; });
  const out = {
    ver: ver_(), waktu: iso_(kini), ada_demo: adaDemo, versi: VERSI_APP,
    cfg: setelanPublik_(),
    kategori: semua_('Kategori').filter(function (r) { return r.aktif; }).sort(urut).map(pilih_(['id', 'kode', 'nama', 'ikon', 'jenis'])),
    darurat: semua_('Darurat').filter(function (r) { return r.aktif; }).sort(urut).map(pilih_(['id', 'nama', 'nomor', 'ikon', 'keterangan'])),
    pengumuman: semua_('Pengumuman').filter(function (r) {
      return r.aktif && (!r.mulai || String(r.mulai).slice(0, 10) <= hariIni) && (!r.selesai || String(r.selesai).slice(0, 10) >= hariIni);
    }).sort(terbaru).map(pilih_(['id', 'judul', 'isi', 'jenis', 'mulai', 'selesai', 'gambar', 'dibuat'])),
    links: semua_('Links').filter(function (r) { return r.status === 'tayang'; }).sort(terbaru)
      .map(pilih_(['id', 'judul', 'deskripsi', 'url', 'kategori', 'terverifikasi', 'klik', 'dibuat'])),
    lapak: lapak,
    produk: semua_('Produk').filter(function (r) { return r.status === 'tayang' && lapakAktif[r.lapak_id]; }).sort(terbaru)
      .map(pilih_(['id', 'lapak_id', 'nama', 'harga', 'kategori', 'deskripsi', 'foto1', 'foto2', 'foto3', 'label', 'klik', 'dibuat'])),
    berita: semua_('Berita').filter(function (r) { return r.status === 'tayang'; })
      .sort(function (a, b) { return String(b.tayang_pada || b.dibuat).localeCompare(String(a.tayang_pada || a.dibuat)); }).slice(0, 60)
      .map(function (r) { return { id: r.id, judul: r.judul, ringkas: r.ringkas, isi: r.isi, gambar: r.gambar, sumber_url: r.sumber_url, penulis: orang(r.penulis), tayang_pada: r.tayang_pada || r.dibuat }; }),
    cerita: ceritaPublik_(orang),
    kehilangan: khDaftarPublik_(orang),
    donasi: setelan_('donasi_aktif') === 'on' ? semua_('Donasi').filter(function (r) { return r.status === 'tayang' || r.status === 'selesai'; }).sort(terbaru)
      .map(function (r) { const o = pilih_(['id', 'judul', 'ringkas', 'isi', 'gambar', 'penggalang', 'target', 'terkumpul', 'batas_waktu', 'rekening', 'qris', 'wa', 'status', 'dibuat'])(r); o.oleh = orang(r.penulis); return o; }) : [],
    loker: semua_('Loker').filter(function (r) { return r.status === 'tayang' && (!r.batas_waktu || String(r.batas_waktu).slice(0, 10) >= hariIni); }).sort(terbaru)
      .map(function (r) { return { id: r.id, posisi: r.posisi, perusahaan: r.perusahaan, tempat: r.tempat, syarat: r.syarat, gaji: r.gaji, batas_waktu: r.batas_waktu, wa: r.wa, gambar: r.gambar, dibuat: r.dibuat, oleh: orang(r.penulis) }; }),
    topik: topikPublik_(orang, sumberAktif),
    sumber: sumberAktif.map(pilih_(['id', 'nama', 'situs', 'kategori', 'ikon'])),
    rss: semua_('BeritaRSS').filter(function (r) { return idSumber[r.sumber_id]; })
      .sort(function (a, b) { return String(b.terbit).localeCompare(String(a.terbit)); }).slice(0, 200)
      .map(function (r) { const g = gambarBesar_(r.gambar); return { id: r.id, sumber_id: r.sumber_id, judul: r.judul, link: r.link, terbit: r.terbit, gambar: g, gambar_asli: g !== r.gambar ? r.gambar : '', ringkas: r.ringkas, kategori: r.kategori }; }),
    rss_diperbarui: prop_('RSS_TERAKHIR') || ''
  };
  // statistik nyata (dilihat/dibagikan/apresiasi) & jumlah pengikut lapak
  const st = statPeta_(), ikut = pengikutPeta_();
  ['links:L', 'berita:B', 'loker:K', 'donasi:D', 'pengumuman:U', 'produk:P', 'lapak:A', 'cerita:C', 'kehilangan:H'].forEach(function (x) {
    const k = x.split(':'); out[k[0]].forEach(function (r) { const v = st[k[1] + ':' + r.id]; if (v) r.st = v; });
  });
  const pemilikLapak = {}; semua_('Lapak').forEach(function (x) { pemilikLapak[x.id] = x.pemilik; });
  out.lapak.forEach(function (l) { l.pengikut = ikut['lapak:' + l.id] || 0; const o = orang(pemilikLapak[l.id]); if (o.uid) l.oleh = o; });
  // tautan kontributor untuk direktori (nama + lencana)
  const pemilikLink = {}; semua_('Links').forEach(function (r) { pemilikLink[r.id] = r.pemilik; });
  out.links.forEach(function (r) { const o = orang(pemilikLink[r.id]); if (o.uid) r.oleh = o; });
  // Platform berbasis wilayah: data layanan khusus warga tidak dikirim ke publik.
  out.kunci = {};
  if (!penuh && setelan_('akses_wilayah') === 'layanan') {
    if (khusus_('direktori')) { out.kunci.direktori = out.links.length; out.links = []; }
    if (khusus_('darurat')) { out.kunci.darurat = out.darurat.length; out.darurat = out.darurat.filter(function (d) { return /^\d{3}$/.test(String(d.nomor).replace(/\D/g, '')); }); }
    if (khusus_('pengumuman')) { out.kunci.pengumuman = out.pengumuman.length; out.pengumuman = []; }
    if (khusus_('donasi')) { out.kunci.donasi = out.donasi.length; out.donasi = []; }
    if (khusus_('cerita')) { out.kunci.cerita = out.cerita.length; out.cerita = []; }
  }
  cacheSimpan_(kunci, out, 900);
  return out;
}

function topikDetail_(id) {
  id = String(id || '');
  const peta = petaUser_();
  const orang = function (email) { const u = peta[email]; return u ? { nama: u.nama, foto: u.foto, distrik: u.distrik, admin: PERINGKAT[u.peran] >= 3, pro: proAktif_(u) } : { nama: 'Warga', foto: '', distrik: '' }; };
  let t;
  if (id.indexOf('rss-') === 0) {
    // berita yang belum pernah dikomentari: topik "maya" dari BeritaRSS
    const rssId = id.slice(4);
    t = semua_('Topik').filter(function (r) { return r.rss_id === rssId && r.status === 'tayang'; })[0];
    if (!t) {
      const b = semua_('BeritaRSS').filter(function (r) { return r.id === rssId; })[0];
      if (!b) return gagal_('Berita ini sudah tidak tersedia.');
      return ok_({ topik: topikDariRss_(b), komentar: [] });
    }
  } else t = semua_('Topik').filter(function (r) { return r.id === id && r.status === 'tayang'; })[0];
  if (!t) return gagal_('Topik tidak ditemukan atau sudah disembunyikan.');
  const kom = semua_('Komentar').filter(function (r) { return r.topik_id === t.id && r.status === 'tayang'; })
    .sort(function (a, b) { return String(a.dibuat).localeCompare(String(b.dibuat)); })
    .map(function (r) { return { id: r.id, isi: r.isi, balas_id: r.balas_id || '', penulis: orang(r.penulis), dibuat: r.dibuat }; });
  return ok_({ topik: { id: t.id, judul: t.judul, isi: t.isi, kategori: t.kategori, jml_suka: Number(t.jml_suka) || 0, jml_komentar: kom.length, penulis: t.rss_id ? { nama: t.sumber || 'Berita', foto: '', distrik: '' } : orang(t.penulis), dibuat: t.dibuat, rss_id: t.rss_id || '', link: t.link || '', gambar: gambarBesar_(t.gambar), sumber: t.sumber || '', kh_id: t.kh_id || '' }, komentar: kom });
}

/** Daftar topik forum: topik warga + berita 24 jam terakhir (otomatis) yang bisa langsung dikomentari. */
function topikPublik_(orang, sumberAktif) {
  const nyata = semua_('Topik').filter(function (r) { return r.status === 'tayang'; });
  const out = nyata.map(function (r) {
    return { id: r.id, judul: r.judul, isi: r.isi, kategori: r.rss_id ? 'berita' : r.kategori, penulis: r.rss_id ? { nama: r.sumber || 'Berita', foto: '', distrik: '' } : orang(r.penulis), jml_komentar: Number(r.jml_komentar) || 0, jml_suka: Number(r.jml_suka) || 0, terakhir: r.terakhir || r.dibuat, dibuat: r.dibuat, rss_id: r.rss_id || '', link: r.link || '', gambar: gambarBesar_(r.gambar), sumber: r.sumber || '', kh_id: r.kh_id || '' };
  });
  if (setelan_('forum_berita') === 'on') {
    const jam = Math.max(1, Math.min(168, Number(setelan_('forum_berita_jam')) || 24));
    const batas = iso_(new Date(Date.now() - jam * 3600000));
    const sudah = {}; nyata.forEach(function (r) { if (r.rss_id) sudah[r.rss_id] = 1; });
    const idSumber = {}; sumberAktif.forEach(function (x) { idSumber[x.id] = x; });
    semua_('BeritaRSS').filter(function (b) { return idSumber[b.sumber_id] && !sudah[b.id] && String(b.terbit) >= batas; })
      .sort(function (a, b) { return String(b.terbit).localeCompare(String(a.terbit)); }).slice(0, 40)
      .forEach(function (b) { out.push(topikDariRss_(b, idSumber[b.sumber_id])); });
  }
  return out.sort(function (a, b) { return String(b.terakhir || b.dibuat).localeCompare(String(a.terakhir || a.dibuat)); }).slice(0, 120);
}
function topikDariRss_(b, sumber) {
  if (!sumber) sumber = semua_('SumberBerita').filter(function (x) { return x.id === b.sumber_id; })[0] || {};
  return { id: 'rss-' + b.id, judul: b.judul, isi: b.ringkas || '', kategori: 'berita', penulis: { nama: sumber.nama || 'Berita', foto: '', distrik: '' }, jml_komentar: 0, jml_suka: 0, terakhir: b.terbit, dibuat: b.terbit, rss_id: b.id, link: b.link, gambar: gambarBesar_(b.gambar), sumber: sumber.nama || '' };
}
/** Ubah topik "maya" berita menjadi topik nyata saat komentar pertama masuk (dipanggil di dalam kunci). */
function wujudkanTopikRss_(rssId) {
  const ada = semua_('Topik').filter(function (r) { return r.rss_id === rssId; })[0];
  if (ada) return ada.status === 'tayang' ? ada : null;
  const b = semua_('BeritaRSS').filter(function (r) { return r.id === rssId; })[0];
  if (!b) return null;
  const s = semua_('SumberBerita').filter(function (x) { return x.id === b.sumber_id; })[0] || {};
  const kini = new Date();
  const r = { id: Utilities.getUuid(), judul: teks_(b.judul, 220), isi: teks_(b.ringkas, 600), kategori: 'berita', penulis: 'sistem', jml_komentar: 0, jml_suka: 0, terakhir: kini, status: 'tayang', rss_id: b.id, link: b.link, gambar: b.gambar, sumber: s.nama || '', dibuat: kini, diubah: kini, is_demo: false };
  simpanBaris_('Topik', r);
  return r;
}

function setelanPublik_() {
  const o = {};
  Object.keys(SETELAN).forEach(function (k) { if (SETELAN[k].publik) o[k] = setelan_(k); });
  return o;
}

// ───────────────────────── AKSI WARGA ─────────────────────────

function profil_(u) {
  const setuju = sudahSetuju_(u);
  return { id: u.id, email: u.email, nama: u.nama, foto: u.foto, wa: u.wa, distrik: u.distrik, kelurahan: u.kelurahan, peran: u.peran, status: u.status, lolos: u.lolos, punya_sandi: !!u.punya_sandi, setuju: setuju, lengkap: !!(u.wa && u.distrik && u.punya_sandi && setuju),
    pro: proAktif_(u), pro_sampai: u.pro_sampai ? (String(u.pro_sampai) === 'selamanya' ? 'selamanya' : tgl_(new Date(u.pro_sampai))) : '', slug: u.slug || '' };
}
/** Warga sudah menyetujui Syarat & Ketentuan versi yang berlaku? */
function sudahSetuju_(u) { return String(u.setuju_pada || '').indexOf('v' + (setelan_('legal_versi') || '1') + '|') === 0; }
function capSetuju_() { return 'v' + (setelan_('legal_versi') || '1') + '|' + iso_(new Date()); }
/** Setujui Syarat & Ketentuan versi terbaru (dipakai saat versi syarat dinaikkan admin). */
function aksiSetujuSyarat_(d, u) {
  if (d.setuju !== true) return gagal_('Centang persetujuan dulu.');
  denganKunci_(function () { simpanBaris_('Users', { id: u.id, setuju_pada: capSetuju_(), diubah: new Date() }); });
  catat_(u.email, 'setujuSyarat', setelan_('legal_versi'));
  return ok_({ user: profil_(cariUser_(u.email, true)) }, 'Terima kasih, persetujuan tersimpan.');
}

function aksiSaya_(d, u) {
  const email = u.email;
  const milik = function (n, kol) { return semua_(n).filter(function (r) { return r[kol || 'pemilik'] === email; }); };
  const lapak = milik('Lapak')[0] || null;
  return ok_({
    user: profil_(u),
    lapak: lapak,
    produk: lapak ? semua_('Produk').filter(function (r) { return r.lapak_id === lapak.id; }) : [],
    links: milik('Links'),
    berita: milik('Berita', 'penulis'),
    loker: milik('Loker', 'penulis'),
    donasi: milik('Donasi', 'penulis'),
    kehilangan: milik('Kehilangan', 'penulis'),
    topik: milik('Topik', 'penulis').filter(function (r) { return r.status === 'tayang'; })
  });
}

function aksiProfilSimpan_(d, u) {
  const wa = wa_(d.wa);
  if (d.wa && !wa) return gagal_('Nomor WA tidak valid. Contoh: 0812xxxxxxx.');
  const distrik = teks_(d.distrik, 60);
  const daftar = jsonAman_(setelan_('distrik'), []);
  if (distrik && daftar.length && daftar.indexOf(distrik) < 0) return gagal_('Pilih distrik dari daftar.');
  const nama = teks_(d.nama, 80);
  if (d.nama !== undefined && nama.length < 2) return gagal_('Nama minimal 2 huruf.');
  if (wa && waDipakai_(wa, u.email)) return gagal_('Nomor HP ini sudah dipakai akun lain.');
  const ubah = { id: u.id, diubah: new Date() };
  if (d.nama !== undefined) ubah.nama = nama;
  if (d.wa !== undefined) ubah.wa = wa;
  if (d.distrik !== undefined) ubah.distrik = distrik;
  if (d.kelurahan !== undefined) ubah.kelurahan = teks_(d.kelurahan, 80);
  denganKunci_(function () { simpanBaris_('Users', ubah); });
  bump_();
  return ok_({ user: profil_(cariUser_(u.email, true)) }, 'Profil tersimpan.');
}

function aksiUnggah_(d, u) {
  if (!batasHarian_(u.email, 'unggah', 40)) return gagal_('Batas unggah foto hari ini sudah tercapai.');
  const data = String(d.data || '').replace(/^data:image\/\w+;base64,/, '');
  if (!data || data.length > 1600000) return gagal_('Foto terlalu besar (maks. ±1 MB setelah dikecilkan).');
  const map = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const jenis = map[String(d.jenis || 'jpg').toLowerCase()] || 'image/jpeg';
  const folder = DriveApp.getFolderById(prop_('FOTO_FOLDER_ID'));
  const blob = Utilities.newBlob(Utilities.base64Decode(data), jenis, 'ln-' + Date.now() + '.' + (jenis.split('/')[1]));
  const f = folder.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  catat_(u.email, 'unggah', f.getId());
  return ok_({ url: (prop_('FOTO_PREFIX') || FOTO_PREFIX_BAWAAN) + f.getId() });
}

function aksiLapakSimpan_(d, u) {
  const ada = semua_('Lapak').filter(function (r) { return r.pemilik === u.email; })[0];
  if (d.id && (!ada || ada.id !== d.id)) return gagal_('Lapak tidak ditemukan.');
  if (!d.id && ada) return gagal_('Satu akun hanya boleh membuka 1 lapak.');
  if (!ada && d.setuju !== true) return gagal_('Centang pernyataan bahwa data lapak benar dan menjadi tanggung jawab Anda.');
  const nama = teks_(d.nama, 80);
  if (nama.length < 3) return gagal_('Nama lapak minimal 3 huruf.');
  const wa = wa_(d.wa || u.wa);
  if (!wa) return gagal_('Nomor WA lapak tidak valid.');
  const r = {
    id: ada ? ada.id : Utilities.getUuid(), pemilik: u.email, nama: nama, deskripsi: teks_(d.deskripsi, 500),
    logo: url_(d.logo), wa: wa, distrik: teks_(d.distrik || u.distrik, 60), alamat: teks_(d.alamat, 160),
    jam_buka: jam_(d.jam_buka), jam_tutup: jam_(d.jam_tutup), diubah: new Date()
  };
  if (!ada) { r.status = 'aktif'; r.dibuat = new Date(); r.is_demo = false; }
  denganKunci_(function () { simpanBaris_('Lapak', r); });
  bump_();
  return ok_({ id: r.id }, ada ? 'Lapak diperbarui.' : 'Lapak berhasil dibuka!');
}

function aksiProdukSimpan_(d, u) {
  const lapak = semua_('Lapak').filter(function (r) { return r.pemilik === u.email; })[0];
  if (!lapak) return gagal_('Buka lapak dulu sebelum menambah produk.');
  let lama = null;
  if (d.id) { lama = cariId_('Produk', d.id); if (!lama || lama.pemilik !== u.email) return gagal_('Produk tidak ditemukan.'); }
  else {
    const maks = batasProduk_(u), jml = semua_('Produk').filter(function (r) { return r.pemilik === u.email; }).length;
    if (jml >= maks) return gagal_(proAktif_(u) ? 'Batas ' + maks + ' produk untuk akun PRO sudah tercapai. Hapus produk lama dulu.' : 'Akun biasa maksimal ' + maks + ' produk. Tingkatkan ke PRO untuk menambah lebih banyak.', 'BATAS_PRO');
    if (!batasHarian_(u.email, 'produk', Number(setelan_('batas_produk_hari')) || 20)) return gagal_('Batas tambah produk hari ini sudah tercapai.');
  }
  const nama = teks_(d.nama, 100);
  if (nama.length < 3) return gagal_('Nama produk minimal 3 huruf.');
  const harga = Math.max(0, Math.round(Number(String(d.harga || 0).replace(/[^\d]/g, '')) || 0));
  const foto = (Array.isArray(d.foto) ? d.foto : []).map(url_).filter(String).slice(0, 3);
  const status = d.status === 'disembunyikan' ? 'disembunyikan' : 'tayang';
  if (lama && lama.status === 'disembunyikan' && lama.alasan_admin) { /* tak dipakai */ }
  const r = {
    id: lama ? lama.id : Utilities.getUuid(), lapak_id: lapak.id, pemilik: u.email, nama: nama, harga: harga,
    kategori: teks_(d.kategori, 40) || 'Lainnya', deskripsi: teks_(d.deskripsi, 800),
    foto1: foto[0] || '', foto2: foto[1] || '', foto3: foto[2] || '', label: ['', 'Baru', 'Promo', 'Terlaris'].indexOf(d.label) >= 0 ? d.label : '',
    status: status, diubah: new Date()
  };
  if (!lama) { r.klik = 0; r.dibuat = new Date(); r.is_demo = false; }
  denganKunci_(function () { simpanBaris_('Produk', r); pastikanKategori_('produk', r.kategori); });
  bump_();
  if (!lama && status === 'tayang') kabariPengikut_('lapak', lapak.id, lapak.nama + ' menambah produk baru', r.nama + ' — Rp ' + harga.toLocaleString('id-ID'), '#/produk/' + r.id, u.email);
  return ok_({ id: r.id }, lama ? 'Produk diperbarui.' : 'Produk tayang!');
}

function aksiProdukHapus_(d, u) {
  const p = cariId_('Produk', d.id);
  if (!p || p.pemilik !== u.email) return gagal_('Produk tidak ditemukan.');
  denganKunci_(function () { hapusBaris_('Produk', p.id); });
  bump_();
  return ok_(null, 'Produk dihapus.');
}

function aksiLinkKirim_(d, u) {
  if (d.setuju !== true) return gagal_('Centang pernyataan bahwa data ini benar dan menjadi tanggung jawab Anda.');
  if (!batasHarian_(u.email, 'link', 10)) return gagal_('Batas kirim link hari ini sudah tercapai.');
  const judul = teks_(d.judul, 100), url = urlLink_(d.url);
  if (judul.length < 3) return gagal_('Judul minimal 3 huruf.');
  if (!url) return gagal_('Alamat link tidak valid. Awali dengan https:// atau isi nomor telepon.');
  const langsung = PERINGKAT[u.peran] >= 3;
  const r = {
    id: Utilities.getUuid(), judul: judul, deskripsi: teks_(d.deskripsi, 200), url: url, kategori: teks_(d.kategori, 40) || 'lainnya',
    pemilik: u.email, status: langsung ? 'tayang' : 'menunggu', alasan: '', terverifikasi: false, perlu_cek: false, klik: 0,
    dibuat: new Date(), diubah: new Date(), is_demo: false
  };
  denganKunci_(function () { simpanBaris_('Links', r); });
  bump_();
  if (!langsung) notifAdmin_('Link baru menunggu persetujuan', u.nama + ' mengirim link "' + judul + '".');
  return ok_({ id: r.id }, langsung ? 'Link tayang.' : 'Terkirim. Link tayang setelah disetujui admin.');
}

function aksiBeritaKirim_(d, u) {
  if (d.setuju !== true) return gagal_('Centang pernyataan bahwa data ini benar dan menjadi tanggung jawab Anda.');
  if (!batasHarian_(u.email, 'berita', 10)) return gagal_('Batas kirim berita hari ini sudah tercapai.');
  const judul = teks_(d.judul, 140), isi = teks_(d.isi, 8000);
  if (judul.length < 8) return gagal_('Judul berita minimal 8 huruf.');
  if (isi.length < 40) return gagal_('Isi berita minimal 40 huruf.');
  const langsung = PERINGKAT[u.peran] >= 3;
  const kini = new Date();
  const r = {
    id: Utilities.getUuid(), judul: judul, ringkas: teks_(d.ringkas, 220) || isi.slice(0, 180), isi: isi, gambar: url_(d.gambar),
    sumber_url: url_(d.sumber_url), penulis: u.email, status: langsung ? 'tayang' : 'menunggu', alasan: '',
    tayang_pada: langsung ? kini : '', dibuat: kini, diubah: kini, is_demo: false
  };
  denganKunci_(function () { simpanBaris_('Berita', r); });
  bump_();
  if (!langsung) notifAdmin_('Berita baru menunggu persetujuan', u.nama + ' mengirim berita "' + judul + '".');
  return ok_({ id: r.id }, langsung ? 'Berita tayang.' : 'Terkirim. Berita tayang setelah disetujui admin.');
}

/** Rekening donasi: baris "Bank | Nomor | Atas nama" (maks. 5). */
function rekening_(v) {
  return String(v || '').split(/\n/).map(function (b) {
    const k = b.split('|').map(function (x) { return teks_(x, 60); });
    return k[0] && k[1] ? [k[0], k[1].replace(/[^\d\- .]/g, '').trim(), k[2] || ''].join(' | ') : '';
  }).filter(function (b) { return b && b.split(' | ')[1]; }).slice(0, 5).join('\n');
}

/** Galang donasi oleh warga: tayang setelah disetujui superadmin. */
function aksiDonasiKirim_(d, u) {
  if (setelan_('donasi_aktif') !== 'on') return gagal_('Fitur donasi sedang dimatikan admin.');
  if (d.setuju !== true) return gagal_('Centang pernyataan bahwa penggalangan ini benar dan menjadi tanggung jawab Anda.');
  if (!batasHarian_(u.email, 'donasi', 3)) return gagal_('Batas pengajuan donasi hari ini sudah tercapai.');
  const judul = teks_(d.judul, 140), isi = htmlAman_(d.isi, 20000);
  if (judul.length < 8) return gagal_('Judul minimal 8 huruf.');
  if (teksPolos_(isi).length < 40) return gagal_('Cerita/keterangan donasi minimal 40 huruf.');
  const rek = rekening_(d.rekening), qris = url_(d.qris);
  if (!rek && !qris) return gagal_('Isi minimal satu rekening atau unggah gambar QRIS.');
  const wa = d.wa ? wa_(d.wa) : '';
  if (d.wa && !wa) return gagal_('Nomor WA konfirmasi tidak valid.');
  const target = Math.max(0, Math.round(Number(d.target) || 0));
  const langsung = u.peran === 'superadmin';
  const kini = new Date();
  const r = {
    id: Utilities.getUuid(), judul: judul, ringkas: teks_(d.ringkas, 240) || teksPolos_(isi).slice(0, 200), isi: isi, gambar: url_(d.gambar),
    penggalang: teks_(d.penggalang, 100) || u.nama, target: target || '', terkumpul: '', batas_waktu: tglValid_(d.batas_waktu) || '',
    rekening: rek, qris: qris, wa: wa, penulis: u.email, status: langsung ? 'tayang' : 'menunggu', alasan: '', dibuat: kini, diubah: kini, is_demo: false
  };
  denganKunci_(function () { simpanBaris_('Donasi', r); });
  bump_();
  if (!langsung) notifAdmin_('Donasi baru menunggu persetujuan superadmin', u.nama + ' mengajukan penggalangan donasi "' + judul + '". Buka dasbor > Antrean > Donasi.');
  return ok_({ id: r.id }, langsung ? 'Donasi tayang.' : 'Terkirim. Donasi tayang setelah disetujui superadmin.');
}

function aksiLokerKirim_(d, u) {
  if (d.setuju !== true) return gagal_('Centang pernyataan bahwa data ini benar dan menjadi tanggung jawab Anda.');
  if (!batasHarian_(u.email, 'loker', 10)) return gagal_('Batas kirim loker hari ini sudah tercapai.');
  const posisi = teks_(d.posisi, 100);
  if (posisi.length < 3) return gagal_('Posisi minimal 3 huruf.');
  const batas = tglValid_(d.batas_waktu);
  if (!batas) return gagal_('Isi batas waktu lamaran.');
  const wa = wa_(d.wa);
  if (!wa) return gagal_('Nomor WA untuk melamar tidak valid.');
  const langsung = PERINGKAT[u.peran] >= 3;
  const r = {
    id: Utilities.getUuid(), posisi: posisi, perusahaan: teks_(d.perusahaan, 100), tempat: teks_(d.tempat, 120), syarat: htmlAman_(d.syarat, 4000),
    gaji: teks_(d.gaji, 60), batas_waktu: batas, wa: wa, gambar: url_(d.gambar), penulis: u.email, status: langsung ? 'tayang' : 'menunggu', alasan: '',
    dibuat: new Date(), diubah: new Date(), is_demo: false
  };
  denganKunci_(function () { simpanBaris_('Loker', r); });
  bump_();
  if (!langsung) notifAdmin_('Loker baru menunggu persetujuan', u.nama + ' mengirim loker "' + posisi + '".');
  return ok_({ id: r.id }, langsung ? 'Loker tayang.' : 'Terkirim. Loker tayang setelah disetujui admin.');
}

/** Hapus kiriman sendiri: link, berita, loker, topik, komentar. */
function aksiKirimanHapus_(d, u) {
  const peta = { kehilangan: ['Kehilangan', 'penulis'], cerita: ['Cerita', 'penulis'], link: ['Links', 'pemilik'], berita: ['Berita', 'penulis'], loker: ['Loker', 'penulis'], donasi: ['Donasi', 'penulis'], topik: ['Topik', 'penulis'], komentar: ['Komentar', 'penulis'], chat: ['Chat', 'penulis'] };
  const p = peta[d.jenis];
  if (!p) return gagal_('Jenis tidak dikenal.');
  const r = cariId_(p[0], d.id);
  if (!r || r[p[1]] !== u.email) return gagal_('Data tidak ditemukan.');
  denganKunci_(function () {
    if (d.jenis === 'komentar') { semua_('Komentar').filter(function (k) { return k.balas_id === r.id; }).forEach(function (k) { hapusBaris_('Komentar', k.id); }); hapusBaris_('Komentar', r.id); hitungKomentar_(r.topik_id); }
    else if (d.jenis === 'chat') { simpanBaris_('Chat', { id: r.id, status: 'dihapus', diubah: new Date() }); }
    else if (d.jenis === 'topik') { simpanBaris_('Topik', { id: r.id, status: 'dihapus', diubah: new Date() }); }
    else hapusBaris_(p[0], r.id);
  });
  if (d.jenis === 'chat') bumpChat_(); else bump_();
  return ok_(null, 'Dihapus.');
}

function aksiTopikBuat_(d, u) {
  if (!batasHarian_(u.email, 'topik', Number(setelan_('batas_topik_hari')) || 5)) return gagal_('Batas membuat topik hari ini sudah tercapai.');
  const isi = teks_(d.isi, 3000);
  // postingan gaya linimasa: judul boleh kosong → diambil dari kalimat pertama
  let judul = teks_(d.judul, 120);
  if (!judul) judul = isi.split(/\n/)[0].replace(/\s+/g, ' ').slice(0, 90) + (isi.split(/\n/)[0].length > 90 ? '…' : '');
  if (isi.length < 5 && judul.length < 5) return gagal_('Tulisan minimal 5 huruf.');
  const kini = new Date();
  const r = { id: Utilities.getUuid(), judul: judul, isi: isi, kategori: teks_(d.kategori, 40) || 'Umum', penulis: u.email, jml_komentar: 0, jml_suka: 0, terakhir: kini, status: 'tayang', gambar: url_(d.gambar), dibuat: kini, diubah: kini, is_demo: false };
  denganKunci_(function () { simpanBaris_('Topik', r); });
  bump_();
  return ok_({ id: r.id }, 'Topik dibuat.');
}

function aksiKomentarBuat_(d, u) {
  const isi = teks_(d.isi, 1500);
  if (isi.length < 2) return gagal_('Komentar terlalu pendek.');
  const idT = String(d.topik_id || '');
  let t = idT.indexOf('rss-') === 0 ? null : cariId_('Topik', idT);
  if (idT.indexOf('rss-') !== 0 && (!t || t.status !== 'tayang')) return gagal_('Topik tidak ditemukan.');
  let balas = '';
  if (d.balas_id) {
    const k = cariId_('Komentar', d.balas_id);
    if (!k || k.status !== 'tayang' || (t && k.topik_id !== t.id)) return gagal_('Komentar yang dibalas sudah tidak ada.');
    balas = k.balas_id || k.id;   // balasan hanya satu tingkat
  }
  if (!batasHarian_(u.email, 'komentar', Number(setelan_('batas_komentar_hari')) || 50)) return gagal_('Batas komentar hari ini sudah tercapai.');
  const kini = new Date();
  let idBaru = '';
  denganKunci_(function () {
    if (!t) { t = wujudkanTopikRss_(idT.slice(4)); if (!t) return; }
    const r = { id: Utilities.getUuid(), topik_id: t.id, isi: isi, penulis: u.email, status: 'tayang', balas_id: balas, dibuat: kini, diubah: kini, is_demo: false };
    simpanBaris_('Komentar', r); hitungKomentar_(t.id); idBaru = r.id;
  });
  if (!idBaru) return gagal_('Berita ini sudah tidak tersedia.');
  bump_();
  return ok_({ id: idBaru, topik_id: t.id }, balas ? 'Balasan terkirim.' : 'Komentar terkirim.');
}

function hitungKomentar_(topikId) {
  const kom = semua_('Komentar').filter(function (r) { return r.topik_id === topikId && r.status === 'tayang'; });
  simpanBaris_('Topik', { id: topikId, jml_komentar: kom.length, terakhir: kom.length ? kom[kom.length - 1].dibuat : '' });
}

const JENIS_LAPOR = { kehilangan: 'Kehilangan', cerita: 'Cerita', donasi: 'Donasi', link: 'Links', produk: 'Produk', lapak: 'Lapak', topik: 'Topik', komentar: 'Komentar', berita: 'Berita', loker: 'Loker', chat: 'Chat' };
function aksiLapor_(d, u) {
  const sheet = JENIS_LAPOR[d.jenis];
  if (!sheet) return gagal_('Jenis laporan tidak dikenal.');
  const target = cariId_(sheet, d.id);
  if (!target) return gagal_('Isi tidak ditemukan.');
  if (!batasHarian_(u.email, 'lapor', 20)) return gagal_('Batas laporan hari ini sudah tercapai.');
  const sudah = semua_('Laporan').some(function (r) { return r.isi_id === target.id && r.pelapor === u.email && r.status === 'baru'; });
  if (sudah) return ok_(null, 'Anda sudah melaporkan isi ini. Terima kasih.');
  const r = { id: Utilities.getUuid(), jenis: d.jenis, isi_id: target.id, alasan: teks_(d.alasan, 60) || 'Lainnya', catatan: teks_(d.catatan, 300), pelapor: u.email, status: 'baru', tindakan: '', dibuat: new Date(), diubah: new Date(), is_demo: false };
  let disembunyikan = false;
  denganKunci_(function () {
    simpanBaris_('Laporan', r);
    const jml = semua_('Laporan').filter(function (x) { return x.isi_id === target.id && x.status === 'baru'; }).length;
    if (jml >= (Number(setelan_('laporan_batas')) || 3)) {
      const st = sheet === 'Lapak' ? 'disembunyikan' : 'disembunyikan';
      simpanBaris_(sheet, { id: target.id, status: st, diubah: new Date() });
      disembunyikan = true;
    }
  });
  bump_(); if (sheet === 'Chat') bumpChat_();
  notifAdmin_('Laporan baru dari warga', u.nama + ' melaporkan ' + d.jenis + ' (' + r.alasan + ').' + (disembunyikan ? ' Isi otomatis disembunyikan.' : ''));
  return ok_(null, 'Laporan terkirim. Terima kasih sudah menjaga Link Nabire.');
}

function aksiKlik_(b) {
  const jenis = b.jenis, id = String(b.id || '').slice(0, 60);
  if (['link', 'produk', 'kunjungan'].indexOf(jenis) < 0) return ok_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(2500)) return ok_();
  try {
    const p = PropertiesService.getScriptProperties();
    const buf = jsonAman_(p.getProperty('BUF_KLIK'), { k: {}, s: {} });
    const hari = tgl_(new Date());
    buf.s[hari] = buf.s[hari] || { kunjungan: 0, warga_baru: 0, klik: 0 };
    if (jenis === 'kunjungan') buf.s[hari].kunjungan++;
    else { const kk = (jenis === 'link' ? 'L:' : 'P:') + id; buf.k[kk] = (buf.k[kk] || 0) + 1; buf.s[hari].klik++; }
    p.setProperty('BUF_KLIK', JSON.stringify(buf));
  } finally { lock.releaseLock(); }
  return ok_();
}
function statTambah_(kolom, n) {
  const p = PropertiesService.getScriptProperties();
  const buf = jsonAman_(p.getProperty('BUF_KLIK'), { k: {}, s: {} });
  const hari = tgl_(new Date());
  buf.s[hari] = buf.s[hari] || { kunjungan: 0, warga_baru: 0, klik: 0 };
  buf.s[hari][kolom] = (buf.s[hari][kolom] || 0) + n;
  p.setProperty('BUF_KLIK', JSON.stringify(buf));
}

/** Memindahkan hitungan klik & kunjungan ke Sheets. Dipanggil pemicu tiap jam dan saat dasbor dibuka. */
function simpanStatistik() {
  try { simpanStatIsi_(); } catch (e) { Logger.log(e); }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const buf = jsonAman_(p.getProperty('BUF_KLIK'), { k: {}, s: {} });
    p.deleteProperty('BUF_KLIK');
    const tambahKlik = function (sheet, awalan) {
      const rows = semua_(sheet); let ubah = false;
      rows.forEach(function (r) { const n = buf.k[awalan + r.id]; if (n) { simpanBaris_(sheet, { id: r.id, klik: (Number(r.klik) || 0) + n }); ubah = true; } });
      return ubah;
    };
    const a = tambahKlik('Links', 'L:'), b = tambahKlik('Produk', 'P:');
    const sh = sheet_('Statistik');
    const v = sh.getDataRange().getValues();
    Object.keys(buf.s).forEach(function (hari) {
      const s = buf.s[hari]; let baris = -1;
      for (let i = 1; i < v.length; i++) if (String(nilaiBaca_(v[i][0], 'tanggal')).slice(0, 10) === hari) { baris = i; break; }
      if (baris < 0) { sh.appendRow(["'" + hari, s.kunjungan || 0, s.warga_baru || 0, s.klik || 0]); v.push([hari, s.kunjungan, s.warga_baru, s.klik]); }
      else {
        const r = [ "'" + hari, (Number(v[baris][1]) || 0) + (s.kunjungan || 0), (Number(v[baris][2]) || 0) + (s.warga_baru || 0), (Number(v[baris][3]) || 0) + (s.klik || 0)];
        sh.getRange(baris + 1, 1, 1, 4).setValues([r]);
      }
    });
    if (a || b) bump_();
  } finally { lock.releaseLock(); }
}

// ───────────────────────── DASBOR ADMIN ─────────────────────────

// Data yang boleh dikelola admin dari dasbor, beserta kolom yang boleh diubah.
const ENT = {
  Kategori: { kolom: { kode: 's40', nama: 's60', ikon: 's30', jenis: 's10', urutan: 'n', aktif: 'b' } },
  Darurat: { kolom: { nama: 's60', nomor: 'tel', ikon: 's30', keterangan: 's120', urutan: 'n', aktif: 'b' } },
  Pengumuman: { kolom: { judul: 's140', isi: 'html8000', gambar: 'url', jenis: 's20', mulai: 'd', selesai: 'd', aktif: 'b' } },
  Links: { kolom: { judul: 's100', deskripsi: 's200', url: 'link', kategori: 's40', status: 's15', terverifikasi: 'b', perlu_cek: 'b' }, milik: 'pemilik', bawaan: { status: 'tayang', klik: 0, terverifikasi: false, perlu_cek: false } },
  Lapak: { kolom: { nama: 's80', deskripsi: 's500', logo: 'url', wa: 'wa', distrik: 's60', alamat: 's160', jam_buka: 'jam', jam_tutup: 'jam', status: 's15' } },
  Produk: { kolom: { nama: 's100', harga: 'n', kategori: 's40', deskripsi: 's800', foto1: 'url', foto2: 'url', foto3: 'url', label: 's15', status: 's15' } },
  Berita: { kolom: { judul: 's140', ringkas: 's220', isi: 's8000', gambar: 'url', sumber_url: 'url', status: 's15' }, milik: 'penulis', bawaan: { status: 'tayang' } },
  Cerita: { kolom: { teks: 's300', gambar: 'url', status: 's15' }, milik: 'penulis', bawaan: { status: 'tayang' } },
  Donasi: { kolom: { judul: 's140', ringkas: 's240', isi: 'html20000', gambar: 'url', penggalang: 's100', target: 'n', terkumpul: 'n', batas_waktu: 'd', rekening: 's600', qris: 'url', wa: 'wa', status: 's15' }, milik: 'penulis', bawaan: { status: 'tayang' } },
  Loker: { kolom: { posisi: 's100', perusahaan: 's100', tempat: 's120', syarat: 'html4000', gambar: 'url', gaji: 's60', batas_waktu: 'd', wa: 'wa', status: 's15' }, milik: 'penulis', bawaan: { status: 'tayang' } },
  Topik: { kolom: { judul: 's120', isi: 's3000', kategori: 's40', status: 's15' } },
  Kehilangan: { kolom: { judul: 's120', kategori: 's40', tanggal: 'd', lokasi: 's120', deskripsi: 's2000', foto1: 'url', foto2: 'url', foto3: 'url', wa: 'wa', nama_kontak: 's80', status: 's15' }, milik: 'penulis' },
  Komentar: { kolom: { isi: 's1500', status: 's15' } },
  Chat: { kolom: { isi: 's500', status: 's15' } },
  SumberBerita: { kolom: { nama: 's80', situs: 'urlweb', rss: 'urlweb', kategori: 's40', aktif: 'b', ikon: 'url' } }
};
const ENT_BARU_DARI_ADMIN = ['Kategori', 'Darurat', 'Pengumuman', 'Links', 'Berita', 'Loker', 'SumberBerita', 'Donasi'];

function admRingkas_(d, u) {
  try { simpanStatistik(); } catch (e) { Logger.log(e); }
  const kini = new Date(), seminggu = iso_(new Date(kini.getTime() - 7 * 864e5));
  const users = semua_('Users');
  const menunggu = function (n) { return semua_(n).filter(function (r) { return r.status === 'menunggu'; }).length; };
  const antrean = { link: menunggu('Links'), berita: menunggu('Berita'), loker: menunggu('Loker'), donasi: menunggu('Donasi'), kehilangan: menunggu('Kehilangan'), warga: users.filter(function (r) { return r.status === 'menunggu'; }).length };
  const laporanBaru = semua_('Laporan').filter(function (r) { return r.status === 'baru'; }).length;
  const topik7 = semua_('Topik').filter(function (r) { return String(r.dibuat) >= seminggu; }).length;
  const kom7 = semua_('Komentar').filter(function (r) { return String(r.dibuat) >= seminggu; }).length;
  // statistik 8 minggu terakhir, per minggu
  const stat = semua_('Statistik');
  const minggu = [];
  for (let i = 7; i >= 0; i--) {
    const akhir = new Date(kini.getTime() - i * 7 * 864e5), awal = new Date(akhir.getTime() - 6 * 864e5);
    const a = tgl_(awal), b = tgl_(akhir);
    const m = { label: Utilities.formatDate(awal, TZ, 'dd/MM'), kunjungan: 0, warga_baru: 0, klik: 0 };
    stat.forEach(function (s) { const t = String(s.tanggal).slice(0, 10); if (t >= a && t <= b) { m.kunjungan += Number(s.kunjungan) || 0; m.warga_baru += Number(s.warga_baru) || 0; m.klik += Number(s.klik) || 0; } });
    minggu.push(m);
  }
  const top = function (n, kolNama) {
    return semua_(n).filter(function (r) { return Number(r.klik) > 0; }).sort(function (a, b) { return Number(b.klik) - Number(a.klik); }).slice(0, 10)
      .map(function (r) { return { id: r.id, nama: r[kolNama], klik: Number(r.klik) }; });
  };
  return ok_({
    warga: users.length, warga_baru_7: users.filter(function (r) { return String(r.dibuat) >= seminggu; }).length,
    antrean: antrean, antrean_total: antrean.link + antrean.berita + antrean.loker + antrean.donasi + antrean.kehilangan + antrean.warga,
    pro_menunggu: semua_('ProMinta').filter(function (r) { return r.status === 'menunggu'; }).length,
    laporan_baru: laporanBaru, topik_7: topik7, komentar_7: kom7, pasang_total: semua_('Pemasangan').length, pasang_7: semua_('Pemasangan').filter(function (r) { return String(r.dibuat) >= seminggu; }).length, chat_7: semua_('Chat').filter(function (r) { return String(r.dibuat) >= seminggu; }).length,
    lapak: semua_('Lapak').filter(function (r) { return r.status === 'aktif'; }).length,
    produk: semua_('Produk').filter(function (r) { return r.status === 'tayang'; }).length,
    minggu: minggu, top_link: top('Links', 'judul'), top_produk: top('Produk', 'nama'),
    ada_demo: ['Links', 'Lapak', 'Produk', 'Berita', 'Loker', 'Donasi', 'Pengumuman', 'Topik', 'Users', 'Darurat'].reduce(function (n, s) { return n + semua_(s).filter(function (r) { return r.is_demo; }).length; }, 0),
    peran: u.peran
  });
}

function admList_(d, u) {
  const ent = String(d.ent || '');
  if (ent === 'Users') {
    return ok_(semua_('Users').map(function (r) {
      return { id: r.id, email: r.email, nama: r.nama, foto: r.foto, wa: r.wa, distrik: r.distrik, kelurahan: r.kelurahan, peran: r.peran, status: r.status, lolos: r.lolos, cara_lolos: r.cara_lolos, login_terakhir: r.login_terakhir, dibuat: r.dibuat, is_demo: r.is_demo };
    }));
  }
  if (ent === 'Laporan') {
    return ok_(semua_('Laporan').map(function (r) {
      const t = JENIS_LAPOR[r.jenis] ? cariId_(JENIS_LAPOR[r.jenis], r.isi_id) : null;
      r.cuplikan = t ? String(t.judul || t.nama || t.posisi || t.isi || '').slice(0, 120) : '(isi sudah dihapus)';
      r.isi_status = t ? t.status : 'dihapus';
      r.penulis_isi = t ? (t.pemilik || t.penulis || '') : '';
      return r;
    }).sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }));
  }
  if (!ENT[ent]) return gagal_('Data tidak dikenal.');
  const peta = petaUser_();
  const rows = semua_(ent).map(function (r) {
    const kol = r.pemilik || r.penulis;
    if (kol) r.oleh = peta[kol] ? peta[kol].nama : kol;
    if (ent === 'Produk') { const l = cariId_('Lapak', r.lapak_id); r.lapak_nama = l ? l.nama : '-'; }
    return r;
  }).sort(function (a, b) {
    if (a.urutan !== undefined && b.urutan !== undefined && a.urutan !== '' && b.urutan !== '') return Number(a.urutan) - Number(b.urutan);
    return String(b.dibuat).localeCompare(String(a.dibuat));
  });
  return ok_(rows);
}

function admSimpan_(d, u) {
  const ent = String(d.ent || ''), cfg = ENT[ent];
  if (ent === 'Donasi' && u.peran !== 'superadmin') return gagal_('Mengubah donasi khusus superadmin.');
  if (!cfg) return gagal_('Data tidak dikenal.');
  const masuk = d.row || {};
  const lama = masuk.id ? cariId_(ent, masuk.id) : null;
  if (masuk.id && !lama) return gagal_('Data tidak ditemukan.');
  if (!lama && ENT_BARU_DARI_ADMIN.indexOf(ent) < 0) return gagal_('Data ini dibuat oleh warga, admin hanya bisa mengubah.');
  const r = { id: lama ? lama.id : Utilities.getUuid(), diubah: new Date() };
  const salah = [];
  Object.keys(cfg.kolom).forEach(function (k) {
    if (masuk[k] === undefined) return;
    const v = bersihkan_(masuk[k], cfg.kolom[k]);
    if (v === null) salah.push(k); else r[k] = v;
  });
  if (r.rekening !== undefined) r.rekening = rekening_(r.rekening);
  if (salah.length) return gagal_('Isian tidak valid: ' + salah.join(', ') + '.');
  if (!lama) {
    r.dibuat = new Date(); r.is_demo = false;
    if (cfg.milik) r[cfg.milik] = u.email;
    Object.keys(cfg.bawaan || {}).forEach(function (k) { if (r[k] === undefined) r[k] = cfg.bawaan[k]; });
    if (ent === 'Berita' && r.status === 'tayang') r.tayang_pada = new Date();
  } else if (ent === 'Berita' && r.status === 'tayang' && lama.status !== 'tayang') r.tayang_pada = new Date();
  denganKunci_(function () {
    simpanBaris_(ent, r);
    if (ent === 'Produk' && r.kategori) pastikanKategori_('produk', r.kategori);
    if (ent === 'Links' && r.kategori) pastikanKategori_('link', r.kategori);
  });
  bump_(); if (ent === 'Chat') bumpChat_();
  catat_(u.email, 'admSimpan', ent + ' ' + r.id);
  return ok_({ id: r.id }, 'Tersimpan.');
}

function admHapus_(d, u) {
  const ent = String(d.ent || '');
  if (!ENT[ent]) return gagal_('Data tidak dikenal.');
  const r = cariId_(ent, d.id);
  if (!r) return gagal_('Data tidak ditemukan.');
  denganKunci_(function () {
    if (ent === 'Lapak') semua_('Produk').filter(function (p) { return p.lapak_id === r.id; }).forEach(function (p) { hapusBaris_('Produk', p.id); });
    if (ent === 'Topik') semua_('Komentar').filter(function (k) { return k.topik_id === r.id; }).forEach(function (k) { hapusBaris_('Komentar', k.id); });
    if (ent === 'Komentar') semua_('Komentar').filter(function (k) { return k.balas_id === r.id; }).forEach(function (k) { hapusBaris_('Komentar', k.id); });
    hapusBaris_(ent, r.id);
    if (ent === 'Komentar') hitungKomentar_(r.topik_id);
  });
  bump_(); if (ent === 'Chat') bumpChat_();
  catat_(u.email, 'admHapus', ent + ' ' + r.id);
  return ok_(null, 'Dihapus.');
}

/** Setujui / tolak / sembunyikan / tayangkan isi. */
function admStatus_(d, u) {
  const ent = String(d.ent || '');
  const boleh = { Kehilangan: ['tayang', 'ditolak', 'menunggu', 'disembunyikan', 'ditemukan', 'selesai'], Links: ['tayang', 'ditolak', 'menunggu', 'disembunyikan'], Berita: ['tayang', 'ditolak', 'menunggu', 'disembunyikan'], Loker: ['tayang', 'ditolak', 'menunggu', 'disembunyikan'], Donasi: ['tayang', 'ditolak', 'menunggu', 'disembunyikan', 'selesai'], Produk: ['tayang', 'disembunyikan'], Lapak: ['aktif', 'disembunyikan'], Topik: ['tayang', 'disembunyikan'], Komentar: ['tayang', 'disembunyikan'], Chat: ['tayang', 'disembunyikan'] };
  if (!boleh[ent] || boleh[ent].indexOf(d.status) < 0) return gagal_('Status tidak valid.');
  if (ent === 'Donasi' && u.peran !== 'superadmin') return gagal_('Persetujuan donasi khusus superadmin.');
  const r = cariId_(ent, d.id);
  if (!r) return gagal_('Data tidak ditemukan.');
  const ubah = { id: r.id, status: d.status, diubah: new Date() };
  if (r.alasan !== undefined) ubah.alasan = d.status === 'ditolak' ? teks_(d.alasan, 200) : '';
  if (ent === 'Berita' && d.status === 'tayang' && !r.tayang_pada) ubah.tayang_pada = new Date();
  denganKunci_(function () { simpanBaris_(ent, ubah); if (ent === 'Komentar') hitungKomentar_(r.topik_id); });
  if (ent === 'Kehilangan' && d.status === 'tayang') terbitkanKh_(Object.assign({}, r, ubah));
  if (ent === 'Kehilangan' && r.topik_id && ['ditolak', 'disembunyikan'].indexOf(d.status) >= 0) denganKunci_(function () { simpanBaris_('Topik', { id: r.topik_id, status: 'disembunyikan', diubah: new Date() }); });
  bump_(); if (ent === 'Chat') bumpChat_();
  catat_(u.email, 'admStatus', ent + ' ' + r.id + ' -> ' + d.status);
  const pemilik = r.pemilik || r.penulis;
  const judul = r.judul || r.posisi || r.nama || 'kiriman Anda';
  if (pemilik && (d.status === 'tayang' || d.status === 'ditolak') && r.status === 'menunggu' && ENT_KODE[ent]) {
    const tautan = tautanIsi_(ent, r.id);
    notif_(pemilik, d.status === 'tayang' ? 'verifikasi' : 'ditolak', d.status === 'tayang' ? 'Kontribusi Anda terverifikasi ✓' : 'Kontribusi Anda belum bisa ditayangkan',
      '"' + judul + '" ' + (d.status === 'tayang' ? 'sudah diperiksa admin dan kini bisa dilihat warga. Terima kasih!' : (ubah.alasan ? 'Alasan: ' + ubah.alasan : 'Silakan periksa kembali isinya.')), d.status === 'tayang' ? tautan : '#/kontribusi');
    if (d.status === 'tayang') { cekLencana_(pemilik); kabariPengikut_('warga', (cariUser_(pemilik) || {}).id, 'Info baru dari ' + ((cariUser_(pemilik) || {}).nama || 'warga') , '"' + judul + '"', tautan, pemilik); }
  }
  if (pemilik && (d.status === 'tayang' || d.status === 'ditolak') && r.status === 'menunggu') {
    kirimEmail_(pemilik, d.status === 'tayang' ? 'Kiriman Anda sudah tayang' : 'Kiriman Anda belum bisa ditayangkan',
      'Halo,\n\n"' + judul + '" ' + (d.status === 'tayang' ? 'sudah disetujui dan tayang di ' + APP_NAME + '.' : 'belum bisa ditayangkan.' + (ubah.alasan ? '\nAlasan: ' + ubah.alasan : '')) + '\n\nSalam,\nAdmin ' + APP_NAME);
  }
  return ok_(null, d.status === 'tayang' ? 'Disetujui & tayang.' : d.status === 'ditolak' ? 'Ditolak.' : 'Status diperbarui.');
}

/** Tindak lanjut laporan: abaikan / sembunyikan / hapus isi, opsional bisukan penulis. */
function admLaporan_(d, u) {
  const lap = cariId_('Laporan', d.id);
  if (!lap) return gagal_('Laporan tidak ditemukan.');
  const sheet = JENIS_LAPOR[lap.jenis];
  const t = sheet ? cariId_(sheet, lap.isi_id) : null;
  const tindakan = ['abaikan', 'sembunyikan', 'hapus', 'pulihkan'].indexOf(d.tindakan) >= 0 ? d.tindakan : 'abaikan';
  denganKunci_(function () {
    if (t) {
      if (tindakan === 'sembunyikan') simpanBaris_(sheet, { id: t.id, status: 'disembunyikan', diubah: new Date() });
      if (tindakan === 'pulihkan' || tindakan === 'abaikan') { if (t.status === 'disembunyikan') simpanBaris_(sheet, { id: t.id, status: sheet === 'Lapak' ? 'aktif' : 'tayang', diubah: new Date() }); }
      if (tindakan === 'hapus') { hapusBaris_(sheet, t.id); if (sheet === 'Komentar') hitungKomentar_(t.topik_id); }
      if (d.bisukan) { const pen = t.pemilik || t.penulis; const pu = pen && cariUser_(pen); if (pu && PERINGKAT[pu.peran] < 3) simpanBaris_('Users', { id: pu.id, status: 'dibisukan', diubah: new Date() }); }
    }
    // tutup semua laporan untuk isi yang sama
    semua_('Laporan').filter(function (x) { return x.isi_id === lap.isi_id && x.status === 'baru'; })
      .forEach(function (x) { simpanBaris_('Laporan', { id: x.id, status: 'selesai', tindakan: tindakan + (d.bisukan ? '+bisukan' : ''), diubah: new Date() }); });
  });
  bump_();
  catat_(u.email, 'admLaporan', lap.id + ' ' + tindakan);
  return ok_(null, 'Laporan ditindaklanjuti.');
}

/** Ubah status atau peran warga. Peran hanya oleh superadmin. */
function admWarga_(d, u) {
  const w = cariId_('Users', d.id);
  if (!w) return gagal_('Warga tidak ditemukan.');
  if (w.email === u.email) return gagal_('Tidak bisa mengubah akun sendiri dari sini.');
  if (PERINGKAT[w.peran] >= PERINGKAT[u.peran]) return gagal_('Anda tidak bisa mengubah akun dengan peran setara atau lebih tinggi.');
  const ubah = { id: w.id, diubah: new Date() };
  if (d.status !== undefined) {
    if (['aktif', 'menunggu', 'dibisukan', 'diblokir'].indexOf(d.status) < 0) return gagal_('Status tidak valid.');
    ubah.status = d.status;
    if (d.status === 'aktif' && !w.lolos) { ubah.lolos = true; ubah.cara_lolos = 'admin'; }
  }
  if (d.peran !== undefined) {
    if (u.peran !== 'superadmin') return gagal_('Hanya superadmin yang bisa mengubah peran.');
    if (['warga', 'kontributor', 'admin'].indexOf(d.peran) < 0) return gagal_('Peran tidak valid.');
    ubah.peran = d.peran;
  }
  denganKunci_(function () { simpanBaris_('Users', ubah); });
  bump_();
  catat_(u.email, 'admWarga', w.email + ' ' + JSON.stringify(ubah));
  if (ubah.status === 'aktif' && w.status === 'menunggu') kirimEmail_(w.email, 'Akun Link Nabire Anda sudah aktif', 'Halo ' + w.nama + ',\n\nAkun Anda sudah diverifikasi admin. Sekarang Anda bisa membuka lapak, mengirim link, dan ikut forum warga.\n\nSalam,\nAdmin ' + APP_NAME);
  return ok_(null, 'Akun diperbarui.');
}

function admSetelan_(d, u) {
  const o = {};
  Object.keys(SETELAN).forEach(function (k) { o[k] = { nilai: setelan_(k), ket: SETELAN[k].ket, kunci_superadmin: SETELAN_SUPERADMIN.indexOf(k) >= 0 }; });
  o.fonnte_token = { nilai: prop_('FONNTE_TOKEN') ? '••••••' : '', ket: 'Token Fonnte (tersimpan aman, hanya bisa diganti)', kunci_superadmin: true };
  o.gemini_key = { nilai: prop_('GEMINI_API_KEY') ? '••••••' : '', ket: 'Kunci API Gemini (tersimpan aman di Script Properties)', kunci_superadmin: true };
  return ok_(o);
}

function admSetel_(d, u) {
  const pasangan = d.pasangan || {};
  const salah = [], abai = [];
  const ubah = {};
  Object.keys(pasangan).forEach(function (k) {
    if (k === 'fonnte_token' || k === 'gemini_key') return;
    if (!SETELAN[k]) { abai.push(k); return; }
    if (SETELAN_SUPERADMIN.indexOf(k) >= 0 && u.peran !== 'superadmin') { salah.push(k + ' (khusus superadmin)'); return; }
    let v = String(pasangan[k] == null ? '' : pasangan[k]).slice(0, 20000);
    if (['bagian_beranda', 'wilayah', 'distrik', 'menu_items', 'nav_bawah', 'chat_ruang', 'header_tombol', 'popup_items'].indexOf(k) >= 0 || (k === 'bot_faq' && v)) { try { JSON.parse(v); } catch (e) { salah.push(k + ' (format JSON salah)'); return; } }
    if (k === 'menu_items') { const m = bersihMenu_(JSON.parse(v)); if (m === null) { salah.push('menu (isian menu tidak valid)'); return; } v = JSON.stringify(m); }
    if (k === 'nav_bawah') { const n = bersihNav_(JSON.parse(v), pasangan.menu_items ? JSON.parse(pasangan.menu_items) : jsonAman_(setelan_('menu_items'), [])); if (n === null) { salah.push('navigasi bawah (1–5 tujuan)'); return; } v = JSON.stringify(n); }
    if (k === 'wilayah') { const w = JSON.parse(v); if (!Array.isArray(w) || w.length < 3) { salah.push('wilayah (minimal 3 titik)'); return; } }
    if ((k === 'warna_primer' || k === 'warna_aksen') && !/^#[0-9a-fA-F]{6}$/.test(v)) { salah.push(k); return; }
    if (k === 'logo') v = url_(v);
    if (k === 'header_tombol') { const h = bersihHeader_(JSON.parse(v), pasangan.menu_items ? JSON.parse(pasangan.menu_items) : jsonAman_(setelan_('menu_items'), [])); if (h === null) { salah.push('tombol header (maks. 2)'); return; } v = JSON.stringify(h); }
    if (k === 'khusus_warga') { let x; try { x = JSON.parse(v); } catch (e) { x = null; } if (!Array.isArray(x)) { salah.push('menu terkunci'); return; } v = JSON.stringify(x.map(String).filter(function (t) { return /^(menu:)?[\w-]{1,40}$/.test(t); }).slice(0, 40)); }
    if (k === 'cerita_tempat') { let x; try { x = JSON.parse(v); } catch (e) { x = []; } v = JSON.stringify((Array.isArray(x) ? x : []).filter(function (t) { return t === 'chat' || t === 'forum'; })); }
    if (k === 'popup_items') { const pp = bersihPopup_(JSON.parse(v)); if (pp === null) { salah.push('popup (maks. 10, judul wajib)'); return; } v = JSON.stringify(pp); }
    if (k === 'chat_posisi' && ['kiri', 'kanan', 'tidak'].indexOf(v) < 0) { salah.push('posisi chat'); return; }
    if (k === 'popup_pasang_frek' && ['sesi', 'hari', 'minggu', 'sekali'].indexOf(v) < 0) { salah.push('frekuensi popup'); return; }
    if (k === 'popup_pasang_detik') v = String(Math.max(0, Math.min(600, Math.round(Number(v) || 0))));
    if (k === 'umkm_urut' && ['acak', 'baru'].indexOf(v) < 0) { salah.push('urutan UMKM'); return; }
    if (k === 'chat_ruang') { const rr = bersihRuang_(JSON.parse(v)); if (!rr) { salah.push('ruang chat (1–10 ruang, nama wajib)'); return; } v = JSON.stringify(rr); }
    if (k === 'bot_faq' && v) { const fq = JSON.parse(v); if (!Array.isArray(fq)) { salah.push('tanya-jawab asisten'); return; } v = JSON.stringify(fq.slice(0, 80).map(function (x) { return { t: teks_(x && x.t, 200), j: teks_(x && x.j, 1200) }; }).filter(function (x) { return x.t && x.j; })); }
    if (/^legal_(disclaimer|syarat|privasi)$/.test(k)) v = htmlAman_(v, 18000);
    if (k === 'legal_versi') v = String(Math.max(1, Math.round(Number(v) || 1)));
    if (k === 'forum_berita_jam') v = String(Math.max(1, Math.min(168, Math.round(Number(v) || 24))));
    if (k === 'wa_admin' || (k === 'pro_wa' && v)) v = wa_(v);
    if (k === 'pro_link_bayar' && v) { v = url_(v); if (!v) { salah.push('link pembayaran PRO (harus https://)'); return; } }
    if (['pro_kuota', 'pro_hari', 'batas_produk_biasa', 'batas_produk_pro'].indexOf(k) >= 0) v = String(Math.max(0, Math.min(5000, Math.round(Number(v) || 0))));
    if (k === 'batas_produk_biasa' || k === 'batas_produk_pro') v = String(Math.max(1, Number(v)));
    if (/^pro_(harga|harga_normal|catatan|rekening)$/.test(k)) v = teks_(v, k === 'pro_rekening' || k === 'pro_catatan' ? 600 : 80);
    ubah[k] = v;
  });
  if (salah.length) return gagal_('Tidak bisa disimpan: ' + salah.join(', ') + '.');
  if (abai.length && !Object.keys(ubah).length && pasangan.gemini_key === undefined && pasangan.fonnte_token === undefined) return gagal_('Pengaturan tidak dikenal server: ' + abai.join(', ') + '. Perbarui Kode.gs lalu deploy Versi baru.');
  if (pasangan.gemini_key !== undefined && String(pasangan.gemini_key).indexOf('•') < 0) {
    if (u.peran !== 'superadmin') return gagal_('Kunci Gemini khusus superadmin.');
    const kunci = String(pasangan.gemini_key).trim();
    if (kunci) PropertiesService.getScriptProperties().setProperty('GEMINI_API_KEY', kunci); else PropertiesService.getScriptProperties().deleteProperty('GEMINI_API_KEY');
  }
  if (pasangan.fonnte_token !== undefined && String(pasangan.fonnte_token).indexOf('•') < 0) {
    if (u.peran !== 'superadmin') return gagal_('Token Fonnte khusus superadmin.');
    PropertiesService.getScriptProperties().setProperty('FONNTE_TOKEN', String(pasangan.fonnte_token).trim());
  }
  denganKunci_(function () {
    const sh = sheet_('Pengaturan');
    const v = sh.getDataRange().getValues();
    Object.keys(ubah).forEach(function (k) {
      let baris = -1;
      for (let i = 1; i < v.length; i++) if (v[i][0] === k) { baris = i; break; }
      if (baris < 0) { sh.appendRow([k, aman_(ubah[k]), SETELAN[k].ket]); v.push([k, ubah[k]]); }
      else sh.getRange(baris + 1, 2).setValue(aman_(ubah[k]));
    });
  });
  CacheService.getScriptCache().remove('setelan');
  bump_();
  catat_(u.email, 'admSetel', Object.keys(ubah).join(','));
  return ok_(null, 'Pengaturan tersimpan.');
}

/** Hapus / muat ulang data contoh dari dasbor (superadmin, wajib kata konfirmasi). */
function admDemo_(d, u) {
  if (d.mode === 'hapus') { if (d.konfirmasi !== 'HAPUS') return gagal_('Ketik HAPUS untuk konfirmasi.'); hapusDataContoh_(); }
  else if (d.mode === 'muat') { if (d.konfirmasi !== 'RESET') return gagal_('Ketik RESET untuk konfirmasi.'); hapusDataContoh_(); isiDataContoh_(); }
  else return gagal_('Mode tidak dikenal.');
  catat_(u.email, 'admDemo', d.mode);
  return ok_(null, d.mode === 'hapus' ? 'Semua data contoh dihapus. Data asli aman.' : 'Data contoh dimuat ulang.');
}

// ───────────────────────── NOTIFIKASI ─────────────────────────

function emailAdmin_() {
  return semua_('Users').filter(function (r) { return (r.peran === 'admin' || r.peran === 'superadmin') && r.status === 'aktif' && /@/.test(r.email) && !/\.local$/.test(r.email); })
    .map(function (r) { return r.email; });
}
function notifAdmin_(subjek, isi) {
  try {
    if (setelan_('notif_email') === 'on') {
      const ke = emailAdmin_();
      if (ke.length && MailApp.getRemainingDailyQuota() > ke.length) MailApp.sendEmail({ to: ke.join(','), subject: '[' + APP_NAME + '] ' + subjek, body: isi + '\n\nBuka dasbor admin untuk menindaklanjuti.' });
    }
    if (setelan_('notif_wa') === 'on') kirimWA_(setelan_('wa_admin'), '*' + APP_NAME + '*\n' + subjek + '\n' + isi);
  } catch (e) { Logger.log('notifAdmin: ' + e); }
}
function kirimEmail_(ke, subjek, isi) {
  try {
    if (setelan_('notif_email') !== 'on' || !/@/.test(ke) || /\.local$/.test(ke)) return;
    if (MailApp.getRemainingDailyQuota() > 0) MailApp.sendEmail({ to: ke, subject: '[' + APP_NAME + '] ' + subjek, body: isi });
  } catch (e) { Logger.log('kirimEmail: ' + e); }
}
/** WA otomatis lewat Fonnte (berbayar). Aktif bila notif_wa = on dan FONNTE_TOKEN terisi. */
function kirimWA_(nomor, pesan) {
  const token = prop_('FONNTE_TOKEN');
  if (!token || !nomor) return;
  try {
    UrlFetchApp.fetch('https://api.fonnte.com/send', { method: 'post', headers: { Authorization: token }, payload: { target: nomor, message: pesan }, muteHttpExceptions: true });
  } catch (e) { Logger.log('kirimWA: ' + e); }
}

// ───────────────────────── UTILITAS DATA ─────────────────────────

const MEMO = {};
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function ver_() { return prop_('VER') || '1'; }
/** Naikkan versi data agar semua cache baca dianggap usang. */
function bump_() {
  PropertiesService.getScriptProperties().setProperty('VER', Date.now() + '-' + Math.floor(Math.random() * 1e6));
  Object.keys(MEMO).forEach(function (k) { delete MEMO[k]; });
}

function ss_() {
  if (!MEMO.__ss) MEMO.__ss = SpreadsheetApp.openById(prop_('SPREADSHEET_ID'));
  return MEMO.__ss;
}
function sheet_(nama) {
  const sh = ss_().getSheetByName(nama);
  if (!sh) throw new Error('Sheet ' + nama + ' tidak ada. Jalankan setupAppEnvironment().');
  return sh;
}
function kolom_(nama) { return SHEET_TANPA_UMUM.indexOf(nama) >= 0 ? SKEMA[nama] : SKEMA[nama].concat(['dibuat', 'diubah', 'is_demo']); }

function nilaiBaca_(v, k) {
  // jam yang terlanjur diubah Sheets menjadi waktu (30 Des 1899) → "HH:mm"
  if (k === 'jam_buka' || k === 'jam_tutup') {
    // String(Date) memakai zona waktu skrip, sama dengan yang terlihat di Sheet (mis. "… 09:00:00 GMT+0922 …")
    const m = /(?:^|\D)([01]?\d|2[0-3])[:.]([0-5]\d)/.exec(String(v == null ? '' : v));
    return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';
  }
  if (v instanceof Date) return KOLOM_TEKS.indexOf(k) >= 0 && k !== 'tanggal' ? String(v) : (k === 'tanggal' ? tgl_(v) : iso_(v));
  if (KOLOM_BOOL.indexOf(k) >= 0) return v === true || String(v).toUpperCase() === 'TRUE';
  if (KOLOM_TEKS.indexOf(k) >= 0) return v === '' || v == null ? '' : String(v);
  return v;
}
/** Mencegah isian dibaca sebagai rumus (=, +, -, @) dan menjaga nomor tetap teks. */
function aman_(v) {
  if (typeof v !== 'string') return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/** Baca seluruh sheet dalam satu panggilan, kembalikan array objek. Dimemo per eksekusi. */
function semua_(nama) {
  if (MEMO[nama]) return MEMO[nama];
  const v = sheet_(nama).getDataRange().getValues();
  const h = v[0] || [];
  const out = [];
  for (let i = 1; i < v.length; i++) {
    if (v[i].join('') === '') continue;
    const o = {};
    for (let j = 0; j < h.length; j++) o[h[j]] = nilaiBaca_(v[i][j], h[j]);
    out.push(o);
  }
  MEMO[nama] = out;
  return out;
}
function cariId_(nama, id) {
  if (!id) return null;
  const r = semua_(nama).filter(function (x) { return x.id === id; })[0];
  return r ? JSON.parse(JSON.stringify(r)) : null;
}

/** Sisipkan atau perbarui baris berdasarkan id (hanya kolom yang ada di objek). */
function simpanBaris_(nama, obj) {
  const sh = sheet_(nama);
  const h = kolom_(nama);
  const v = sh.getDataRange().getValues();
  const iId = v[0].indexOf('id');
  let baris = -1;
  for (let i = 1; i < v.length; i++) if (v[i][iId] === obj.id) { baris = i; break; }
  const tulis = function (k, x) {
    if (x instanceof Date) return x;
    if (k === 'wa' || k === 'nomor' || k === 'jam_buka' || k === 'jam_tutup') return x === '' || x == null ? '' : "'" + String(x);
    return aman_(x);
  };
  if (baris < 0) {
    const r = v[0].map(function (k) { return obj[k] === undefined ? '' : tulis(k, obj[k]); });
    sh.getRange(sh.getLastRow() + 1, 1, 1, r.length).setValues([r]);
  } else {
    const r = v[baris].slice();
    v[0].forEach(function (k, j) { if (obj[k] !== undefined) r[j] = tulis(k, obj[k]); });
    sh.getRange(baris + 1, 1, 1, r.length).setValues([r]);
  }
  delete MEMO[nama];
  if (nama === 'Users') { delete MEMO.__peta; CacheService.getScriptCache().remove('users_' + ver_()); }
  return h;
}
function hapusBaris_(nama, id) {
  const sh = sheet_(nama);
  const v = sh.getDataRange().getValues();
  const iId = v[0].indexOf('id');
  for (let i = v.length - 1; i >= 1; i--) if (v[i][iId] === id) { sh.deleteRow(i + 1); break; }
  delete MEMO[nama];
}

function petaUser_() {
  if (MEMO.__peta) return MEMO.__peta;
  const peta = {};
  semua_('Users').forEach(function (u) { peta[u.email] = u; });
  MEMO.__peta = peta;
  return peta;
}
function cariUser_(email, segar) {
  if (segar) { delete MEMO.Users; delete MEMO.__peta; }
  const u = petaUser_()[String(email || '').toLowerCase()];
  return u ? JSON.parse(JSON.stringify(u)) : null;
}

function setelan_(k) {
  if (!MEMO.__set) {
    const c = CacheService.getScriptCache().get('setelan');
    if (c) MEMO.__set = JSON.parse(c);
    else {
      const o = {};
      sheet_('Pengaturan').getDataRange().getValues().slice(1).forEach(function (r) { if (r[0]) o[r[0]] = String(r[1]); });
      MEMO.__set = o;
      try { CacheService.getScriptCache().put('setelan', JSON.stringify(o), 600); } catch (e) { }
    }
  }
  const v = MEMO.__set[k];
  return v !== undefined && v !== '' ? v : (SETELAN[k] ? SETELAN[k].v : '');
}

function pastikanKategori_(jenis, nama) {
  const ada = semua_('Kategori').some(function (r) { return r.jenis === jenis && (String(r.nama).toLowerCase() === String(nama).toLowerCase() || r.kode === nama); });
  if (ada) return;
  const urutan = semua_('Kategori').filter(function (r) { return r.jenis === jenis; }).length + 1;
  simpanBaris_('Kategori', { id: Utilities.getUuid(), kode: jenis === 'link' ? String(nama).toLowerCase().replace(/[^a-z0-9]+/g, '-') : nama, nama: nama, ikon: 'tag', jenis: jenis, urutan: urutan * 10, aktif: true, dibuat: new Date(), diubah: new Date(), is_demo: false });
}

/** Cache bertingkat: nilai besar dipecah per 90 KB (batas CacheService 100 KB). */
function cacheSimpan_(kunci, obj, detik) {
  try {
    const s = JSON.stringify(obj), c = CacheService.getScriptCache(), n = Math.ceil(s.length / 90000), m = {};
    for (let i = 0; i < n; i++) m[kunci + '_' + i] = s.slice(i * 90000, (i + 1) * 90000);
    m[kunci + '_n'] = String(n);
    c.putAll(m, detik);
  } catch (e) { Logger.log('cache: ' + e); }
}
function cacheAmbil_(kunci) {
  try {
    const c = CacheService.getScriptCache(), n = Number(c.get(kunci + '_n'));
    if (!n) return null;
    const kk = []; for (let i = 0; i < n; i++) kk.push(kunci + '_' + i);
    const m = c.getAll(kk); let s = '';
    for (let i = 0; i < n; i++) { if (m[kk[i]] == null) return null; s += m[kk[i]]; }
    return JSON.parse(s);
  } catch (e) { return null; }
}

function batasHarian_(email, jenis, maks) {
  const c = CacheService.getScriptCache(), k = 'lim_' + jenis + '_' + email + '_' + tgl_(new Date());
  const n = Number(c.get(k)) || 0;
  if (n >= maks) return false;
  c.put(k, String(n + 1), 86400);
  return true;
}
function denganKunci_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function catat_(email, aksi, detail) {
  try { sheet_('Log').appendRow([new Date(), email, aksi, aman_(String(detail || '').slice(0, 300))]); } catch (e) { }
}

// Pembersih isian
function teks_(v, maks) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maks || 200); }
function wa_(v) {
  let s = String(v == null ? '' : v).replace(/[^\d]/g, '');
  if (!s) return '';
  if (s.indexOf('0') === 0) s = '62' + s.slice(1);
  if (s.indexOf('8') === 0) s = '62' + s;
  return /^62\d{8,13}$/.test(s) ? s : '';
}
function tel_(v) {
  const s = String(v == null ? '' : v).replace(/[^\d+]/g, '');
  if (/^\d{3,4}$/.test(s)) return s;          // nomor darurat pendek: 110, 112, 113
  return wa_(s);
}
function url_(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return '';
  if (/^https:\/\/[^\s<>"']+$/i.test(s) && s.length <= 600) return s;
  if (/^assets\/[\w\-./]+$/.test(s)) return s;
  if (/^demo-file:[\w-]+$/.test(s)) return s;
  return '';
}
function urlLink_(v) {
  const s = String(v == null ? '' : v).trim();
  if (/^https?:\/\/[^\s<>"']+$/i.test(s) && s.length <= 600) return s.replace(/^http:/i, 'https:');
  if (/^tel:/i.test(s)) { const t = tel_(s.slice(4)); return t ? 'tel:+' + t.replace(/^\+/, '') : ''; }
  const w = wa_(s);
  if (w && /^[\d\s+\-()]+$/.test(s)) return 'tel:+' + w;
  return '';
}
function jam_(v) { const s = String(v || '').trim(); return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : ''; }
function tglValid_(v) { const s = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function bersihkan_(v, tipe) {
  if (tipe === 'b') return v === true || v === 'true' || v === 1 || v === '1';
  if (tipe === 'n') { const n = Number(v); return isFinite(n) ? n : null; }
  if (tipe === 'tel') { const t = tel_(v); return t || null; }
  if (tipe === 'wa') { if (v === '' || v == null) return ''; const w = wa_(v); return w || null; }
  if (tipe === 'url') { if (!v) return ''; const u = url_(v); return u || null; }
  if (tipe === 'urlweb') { if (!v) return ''; const u = urlWeb_(v); return u || null; }
  if (tipe === 'link') { const l = urlLink_(v); return l || null; }
  if (tipe === 'd') { if (!v) return ''; const t = tglValid_(v); return t || null; }
  if (tipe === 'jam') { if (!v) return ''; const j = jam_(v); return j || null; }
  if (/^s\d+$/.test(tipe)) return teks_(v, Number(tipe.slice(1)));
  if (/^html\d+$/.test(tipe)) return htmlAman_(v, Number(tipe.slice(4)));
  return null;
}
function pilih_(kunci) { return function (r) { const o = {}; kunci.forEach(function (k) { o[k] = r[k]; }); if (r.is_demo) o.is_demo = true; return o; }; }
function jsonAman_(s, cadangan) { try { return s ? JSON.parse(s) : cadangan; } catch (e) { return cadangan; } }
function iso_(d) { return Utilities.formatDate(d, TZ, "yyyy-MM-dd'T'HH:mm:ss") + '+09:00'; }
function tgl_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }

// ───────────────────────── SETUP & FUNGSI EDITOR (tidak bisa dipanggil dari internet) ─────────────────────────

/** Jalankan sekali dari editor. Aman diulang: tidak menggandakan sheet atau data. */
function setupAppEnvironment() {
  const p = PropertiesService.getScriptProperties();
  let ss;
  if (p.getProperty('SPREADSHEET_ID')) ss = SpreadsheetApp.openById(p.getProperty('SPREADSHEET_ID'));
  else {
    const folder = DriveApp.createFolder('Link Nabire');
    const foto = folder.createFolder('Link Nabire Foto');
    ss = SpreadsheetApp.create('Link Nabire DB');
    DriveApp.getFileById(ss.getId()).moveTo(folder);
    p.setProperties({ SPREADSHEET_ID: ss.getId(), ROOT_FOLDER_ID: folder.getId(), FOTO_FOLDER_ID: foto.getId() });
    Logger.log('Folder Drive: ' + folder.getUrl());
  }
  MEMO.__ss = ss;
  Object.keys(SKEMA).forEach(function (nama) {
    let sh = ss.getSheetByName(nama);
    const h = kolom_(nama);
    if (!sh) {
      sh = ss.insertSheet(nama);
      sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#19628B').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    } else {
      // tambahkan kolom baru bila versi kode lebih baru
      const ada = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
      const kurang = h.filter(function (k) { return ada.indexOf(k) < 0; });
      if (kurang.length) sh.getRange(1, ada.filter(String).length + 1, 1, kurang.length).setValues([kurang]);
    }
  });
  const bawaan = ss.getSheetByName('Sheet1');
  if (bawaan && ss.getSheets().length > 1) ss.deleteSheet(bawaan);

  // pengaturan bawaan (hanya kunci yang belum ada)
  const peng = ss.getSheetByName('Pengaturan');
  const adaKunci = peng.getDataRange().getValues().map(function (r) { return r[0]; });
  Object.keys(SETELAN).forEach(function (k) { if (adaKunci.indexOf(k) < 0) peng.appendRow([k, aman_(SETELAN[k].v), SETELAN[k].ket]); });

  // superadmin pertama = pemilik script
  const pemilik = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (pemilik && !semua_('Users').some(function (u) { return u.peran === 'superadmin'; })) {
    const ada = cariUser_(pemilik);
    if (ada) simpanBaris_('Users', { id: ada.id, peran: 'superadmin', status: 'aktif', lolos: true, cara_lolos: 'admin' });
    else simpanBaris_('Users', { id: Utilities.getUuid(), email: pemilik, nama: 'Superadmin', foto: '', wa: '', distrik: 'Nabire', kelurahan: '', peran: 'superadmin', status: 'aktif', lolos: true, cara_lolos: 'admin', lat: '', lng: '', login_terakhir: '', dibuat: new Date(), diubah: new Date(), is_demo: false });
    Logger.log('Superadmin: ' + pemilik);
  }
  rahasia_();
  if (!p.getProperty('SESI_VER')) p.setProperty('SESI_VER', '1');
  if (!p.getProperty('DATA_CONTOH_DIMUAT')) { isiDataContoh_(); p.setProperty('DATA_CONTOH_DIMUAT', 'ya'); Logger.log('Data contoh dimuat.'); }

  // pemicu tiap jam untuk menyimpan statistik
  const sudah = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'simpanStatistik'; });
  if (!sudah) ScriptApp.newTrigger('simpanStatistik').timeBased().everyHours(1).create();
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'ambilBeritaOtomatis'; })) ScriptApp.newTrigger('ambilBeritaOtomatis').timeBased().everyMinutes(30).create();
  rahasiaSandi_();
  isiSumberAwal_();
  migrasiKehilangan_();
  // v1.3: batas wilayah lama terlalu sempit di utara → ganti ke batas resmi (hanya bila belum diubah admin)
  const rW = peng.getDataRange().getValues();
  for (let i = 0; i < rW.length; i++) {
    if (rW[i][0] === 'wilayah' && String(rW[i][1]).replace(/\s/g, '') === WILAYAH_LAMA) { peng.getRange(i + 1, 2).setValue(SETELAN.wilayah.v); peng.getRange(i + 1, 3).setValue(SETELAN.wilayah.ket); Logger.log('Batas wilayah diperbarui.'); }
  }
  delete MEMO.Pengaturan; delete MEMO.__set; CacheService.getScriptCache().remove('setelan');
  bump_();
  p.setProperty('SETUP_VERSI', VERSI_SKEMA);
  Logger.log('Setup selesai. Spreadsheet: ' + ss.getUrl());
  if (!prop_('GOOGLE_CLIENT_ID')) Logger.log('Langkah berikut: isi Script Property GOOGLE_CLIENT_ID, lalu Deploy sebagai Web app.');
}

/** Editor: hapus data contoh lalu muat ulang. Data asli (is_demo = FALSE) aman. */
function resetDataContoh() { hapusDataContoh_(); isiDataContoh_(); Logger.log('Data contoh dimuat ulang.'); }
/** Editor: hapus semua data contoh sebelum aplikasi dipakai sungguhan. */
function kosongkanDataContoh() { hapusDataContoh_(); Logger.log('Semua data contoh dihapus.'); }

/**
 * Editor: pulihkan akses superadmin (pengganti "reset password", karena login memakai Google).
 * Email superadmin baru = Script Property SUPERADMIN_BARU bila diisi, selain itu akun Google yang menjalankan fungsi ini.
 * Superadmin lain diturunkan menjadi admin, dan SEMUA sesi login dibatalkan.
 */
function resetSuperadmin() {
  const p = PropertiesService.getScriptProperties();
  const email = String(p.getProperty('SUPERADMIN_BARU') || Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  if (!/@/.test(email)) { Logger.log('Email tidak valid. Isi Script Property SUPERADMIN_BARU.'); return; }
  semua_('Users').forEach(function (u) { if (u.peran === 'superadmin' && u.email !== email) simpanBaris_('Users', { id: u.id, peran: 'admin', diubah: new Date() }); });
  const ada = cariUser_(email, true);
  if (ada) simpanBaris_('Users', { id: ada.id, peran: 'superadmin', status: 'aktif', lolos: true, diubah: new Date() });
  else simpanBaris_('Users', { id: Utilities.getUuid(), email: email, nama: 'Superadmin', peran: 'superadmin', status: 'aktif', lolos: true, cara_lolos: 'admin', distrik: 'Nabire', dibuat: new Date(), diubah: new Date(), is_demo: false });
  p.setProperty('SESI_VER', String(Number(p.getProperty('SESI_VER') || '1') + 1));
  p.deleteProperty('SUPERADMIN_BARU');
  bump_();
  catat_(email, 'resetSuperadmin', 'via editor');
  Logger.log('Superadmin sekarang: ' + email + '. Semua sesi lama dibatalkan; silakan masuk lagi dengan Google.');
}

function hapusDataContoh_() {
  denganKunci_(function () {
    ['Links', 'Darurat', 'Lapak', 'Produk', 'Berita', 'Loker', 'Donasi', 'Kehilangan', 'Pengumuman', 'Topik', 'Komentar', 'Chat', 'Laporan', 'Apresiasi', 'StatIsi', 'Notif', 'Ikuti', 'Cerita', 'ProMinta', 'Users', 'Kategori'].forEach(function (n) {
      const sh = sheet_(n);
      const v = sh.getDataRange().getValues();
      const iD = v[0].indexOf('is_demo');
      if (iD < 0) return;
      // kategori contoh hanya dihapus bila tidak dipakai data asli
      for (let i = v.length - 1; i >= 1; i--) {
        if (v[i][iD] === true || String(v[i][iD]).toUpperCase() === 'TRUE') {
          if (n === 'Kategori') continue;
          sh.deleteRow(i + 1);
        }
      }
      delete MEMO[n];
    });
  });
  const pp = jsonAman_(setelan_('popup_items'), []);
  if (pp.some(function (x) { return x && x.demo; })) setSetelan_('popup_items', JSON.stringify(pp.filter(function (x) { return !x || !x.demo; })));
  bump_(); bumpChat_();
}

// ───────────────────────── KATA SANDI (login email / nomor HP) ─────────────────────────
// Daftar tetap wajib lewat Google. Setelah itu warga membuat kata sandi agar bisa masuk dengan email/nomor HP.
// Sandi TIDAK disimpan apa adanya: hanya hash HMAC-SHA256 berulang + garam acak + "pepper" di Script Properties.

const SANDI_ITERASI = 300;
const BATAS_GAGAL = 5;          // percobaan salah sebelum dikunci
const KUNCI_MENIT = 15;
const GANTI_TANPA_LAMA_MENIT = 30; // setelah login Google, boleh ganti sandi tanpa sandi lama (lupa sandi)

function rahasiaSandi_() {
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SANDI_PEPPER');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SANDI_PEPPER', s); }
  return s;
}
function hashSandi_(sandi, garam, iterasi) {
  const pep = rahasiaSandi_();
  let h = String(sandi);
  for (let i = 0; i < iterasi; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h + '|' + garam, pep));
  return h;
}
function cekKebijakanSandi_(s) {
  s = String(s || '');
  if (s.length < 8) return 'Kata sandi minimal 8 karakter.';
  if (s.length > 64) return 'Kata sandi maksimal 64 karakter.';
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'Kata sandi harus berisi huruf dan angka.';
  return '';
}
function sandiCocok_(email, sandi) {
  const r = cariId_('Sandi', email);
  if (!r || !r.hash) return false;
  return hashSandi_(sandi, r.garam, Number(r.iterasi) || SANDI_ITERASI) === r.hash;
}
function setSandi_(u, sandi) {
  const garam = Utilities.getUuid();
  simpanBaris_('Sandi', { id: u.email, garam: garam, hash: hashSandi_(sandi, garam, SANDI_ITERASI), iterasi: SANDI_ITERASI, diubah: new Date() });
  simpanBaris_('Users', { id: u.id, punya_sandi: true, diubah: new Date() });
}
function waDipakai_(wa, kecualiEmail) {
  return semua_('Users').some(function (x) { return x.wa === wa && x.email !== kecualiEmail; });
}
function cariUserWa_(wa) {
  if (!wa) return null;
  const u = semua_('Users').filter(function (x) { return x.wa === wa; })[0];
  return u ? JSON.parse(JSON.stringify(u)) : null;
}

/** Masuk dengan email atau nomor HP + kata sandi. */
function aksiLoginSandi_(b) {
  const id = String(b.id || '').trim().toLowerCase().slice(0, 120);
  const sandi = String(b.sandi || '');
  if (!id || !sandi) return gagal_('Isi email/nomor HP dan kata sandi.');
  const c = CacheService.getScriptCache(), kk = 'gagal_' + id.replace(/[^\w@.]/g, '');
  const n = Number(c.get(kk)) || 0;
  if (n >= BATAS_GAGAL) return gagal_('Terlalu banyak percobaan salah. Coba lagi ' + KUNCI_MENIT + ' menit lagi, atau masuk dengan Google.');
  const u = /@/.test(id) ? cariUser_(id) : cariUserWa_(wa_(id));
  if (!u || !u.punya_sandi || !sandiCocok_(u.email, sandi)) {
    c.put(kk, String(n + 1), KUNCI_MENIT * 60);
    return gagal_(u && !u.punya_sandi ? 'Akun ini belum punya kata sandi. Masuk dengan Google, lalu buat kata sandi.' : 'Email/nomor HP atau kata sandi salah.');
  }
  if (u.status === 'diblokir') return gagal_('Akun Anda diblokir. Hubungi admin.');
  c.remove(kk);
  const ubah = { id: u.id, login_terakhir: new Date() };
  const geo = b.geo && isFinite(Number(b.geo.lat)) && isFinite(Number(b.geo.lng)) ? { lat: Number(b.geo.lat), lng: Number(b.geo.lng) } : null;
  if (geo && !u.lolos && dalamWilayah_(geo.lat, geo.lng)) { ubah.lolos = true; ubah.cara_lolos = 'gps'; if (u.status === 'menunggu') ubah.status = 'aktif'; }
  denganKunci_(function () { simpanBaris_('Users', ubah); });
  return ok_({ token: buatToken_(u.email, false), user: profil_(cariUser_(u.email, true)) }, 'Selamat datang kembali, ' + u.nama + '!');
}

/** Lengkapi akun setelah daftar Google: nomor HP, distrik, kelurahan, kata sandi (wajib). */
function aksiLengkapiAkun_(d, u) {
  const wa = wa_(d.wa);
  if (!wa) return gagal_('Nomor HP tidak valid. Contoh: 0812xxxxxxx.');
  if (waDipakai_(wa, u.email)) return gagal_('Nomor HP ini sudah dipakai akun lain.');
  const distrik = teks_(d.distrik, 60);
  const daftar = jsonAman_(setelan_('distrik'), []);
  if (!distrik || (daftar.length && daftar.indexOf(distrik) < 0)) return gagal_('Pilih distrik dari daftar.');
  const nama = teks_(d.nama, 80) || u.nama;
  if (nama.length < 2) return gagal_('Nama minimal 2 huruf.');
  if (!u.punya_sandi || d.sandi) {
    const salah = cekKebijakanSandi_(d.sandi);
    if (salah) return gagal_(salah);
  }
  const setuju = sudahSetuju_(u);
  if (!setuju && d.setuju !== true) return gagal_('Centang persetujuan Syarat & Ketentuan dan Disclaimer untuk melanjutkan.');
  denganKunci_(function () {
    const ubah = { id: u.id, nama: nama, wa: wa, distrik: distrik, kelurahan: teks_(d.kelurahan, 80), diubah: new Date() };
    if (!setuju) ubah.setuju_pada = capSetuju_();
    simpanBaris_('Users', ubah);
    if (d.sandi) setSandi_(u, d.sandi);
  });
  bump_();
  return ok_({ user: profil_(cariUser_(u.email, true)) }, 'Akun lengkap. Selamat bergabung!');
}

/** Ganti kata sandi: perlu sandi lama, atau login Google dalam 30 menit terakhir (jalur lupa sandi). */
function aksiSandiSimpan_(d, u) {
  const salah = cekKebijakanSandi_(d.baru);
  if (salah) return gagal_(salah);
  if (u.punya_sandi) {
    const lewatGoogle = u.__google && Date.now() - u.__google < GANTI_TANPA_LAMA_MENIT * 60000;
    if (!lewatGoogle && !sandiCocok_(u.email, d.lama || '')) return gagal_('Kata sandi lama salah. Lupa? Keluar lalu masuk dengan Google, kemudian ganti sandi dalam 30 menit.');
  }
  denganKunci_(function () { setSandi_(u, d.baru); });
  catat_(u.email, 'sandiSimpan', '');
  return ok_({ user: profil_(cariUser_(u.email, true)) }, 'Kata sandi tersimpan.');
}

// ───────────────────────── MENU BERANDA & NAVIGASI ─────────────────────────

function bersihMenu_(arr) {
  if (!Array.isArray(arr) || arr.length > 40) return null;
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const m = arr[i] || {};
    const jenis = ['halaman', 'kategori', 'link', 'web'].indexOf(m.jenis) >= 0 ? m.jenis : '';
    const nama = teks_(m.nama, 24);
    if (!jenis || !nama) return null;
    let tujuan = String(m.tujuan || '').trim();
    if (jenis === 'halaman' && !/^#\/[\w\/-]*$/.test(tujuan)) return null;
    if (jenis === 'kategori') { tujuan = tujuan.toLowerCase().replace(/[^a-z0-9-]/g, ''); if (!tujuan) return null; }
    if (jenis === 'link') { tujuan = urlLink_(tujuan); if (!tujuan) return null; }
    if (jenis === 'web') { tujuan = urlWeb_(tujuan); if (!/^https:/.test(tujuan)) return null; }
    out.push({
      id: /^[\w-]{1,40}$/.test(m.id || '') ? m.id : 'm-' + Utilities.getUuid().slice(0, 8),
      nama: nama, ikon: /^[a-z]{1,20}$/.test(m.ikon || '') ? m.ikon : 'link', gambar: url_(m.gambar),
      warna: WARNA_MENU.indexOf(m.warna) >= 0 ? m.warna : 'biru', jenis: jenis, tujuan: tujuan, on: m.on ? 1 : 0
    });
  }
  return out;
}
function bersihNav_(arr, menu) {
  if (!Array.isArray(arr) || !arr.length || arr.length > 5) return null;
  const idMenu = (menu || []).map(function (m) { return 'menu:' + m.id; });
  const out = arr.filter(function (x) { return HALAMAN_SISTEM.indexOf(x) >= 0 || idMenu.indexOf(x) >= 0; });
  return out.length === arr.length ? out : null;
}
function urlWeb_(v) {
  let s = String(v == null ? '' : v).trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  return /^https?:\/\/[^\s<>"']+\.[^\s<>"']+$/i.test(s) && s.length <= 600 ? s : '';
}

// ───────────────────────── AGREGATOR BERITA (RSS / Atom) ─────────────────────────
// Admin memasukkan alamat situs atau RSS. Sistem mencari feed, mengambil judul + waktu terbit + gambar,
// membuang duplikat, menyimpan di sheet BeritaRSS, dan memperbarui otomatis tiap 30 menit.

const RSS_UA_TAMBAHAN = ['/feed/', '/feed', '/rss', '/rss.xml', '/feed.xml', '/atom.xml', '/index.xml', '/feeds/posts/default?alt=rss', '/?feed=rss2'];

function ambilTag_(s, tag) {
  const m = String(s).match(new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>', 'i'));
  return m ? m[1] : '';
}
function atribut_(s, tag, attr) {
  const m = String(s).match(new RegExp('<' + tag + '\\b[^>]*\\b' + attr + '\\s*=\\s*["\\\']([^"\\\']+)["\\\']', 'i'));
  return m ? m[1] : '';
}
function dekodeEntitas_(s) {
  return String(s || '').replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (_, d) { return String.fromCharCode(Number(d)); })
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&hellip;/g, '…')
    .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;|&lsquo;/g, "'").replace(/&rdquo;|&ldquo;/g, '"').replace(/&amp;/g, '&');
}
function teksXml_(s) {
  let t = String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  t = dekodeEntitas_(t);
  return t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
function isiMentah_(s) { return dekodeEntitas_(String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')); }
function httpsKan_(u) { u = String(u || '').trim(); if (/^\/\//.test(u)) u = 'https:' + u; return u.replace(/^http:\/\//i, 'https://'); }
function absolut_(href, dasar) {
  if (!href) return '';
  if (/^https?:\/\//i.test(href)) return href;
  const m = String(dasar).match(/^(https?:\/\/[^\/]+)/i);
  if (!m) return '';
  return href.charAt(0) === '/' ? m[1] + href : m[1] + '/' + href;
}
function cobaParse_(teks) { return /<(rss|feed|rdf:RDF)[\s>]/i.test(String(teks).slice(0, 3000)) ? parseFeed_(teks) : null; }

/** Parser RSS 2.0 / Atom / RDF yang toleran (tanpa XmlService agar tahan feed yang kurang rapi). */
function parseFeed_(xml) {
  xml = String(xml || '');
  const atom = /<feed[\s>]/i.test(xml.slice(0, 3000)) && !/<rss[\s>]/i.test(xml.slice(0, 3000));
  const blok = xml.match(atom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi) || [];
  const kepala = xml.split(atom ? /<entry[\s>]/i : /<item[\s>]/i)[0];
  const judulSitus = teksXml_(ambilTag_(kepala, 'title'));
  const item = blok.slice(0, 60).map(function (b) {
    const judul = teksXml_(ambilTag_(b, 'title'));
    let link = atom ? (atribut_(b.replace(/<link\b(?![^>]*rel=["']alternate)[^>]*rel=[^>]*>/gi, ''), 'link', 'href') || atribut_(b, 'link', 'href')) : teksXml_(ambilTag_(b, 'link'));
    if (!link) { const g = teksXml_(ambilTag_(b, 'guid')); if (/^https?:\/\//.test(g)) link = g; }
    const tglTeks = teksXml_(ambilTag_(b, 'pubDate') || ambilTag_(b, 'published') || ambilTag_(b, 'updated') || ambilTag_(b, 'dc:date'));
    let terbit = tglTeks ? new Date(tglTeks) : null;
    if (!terbit || isNaN(terbit.getTime())) terbit = null;
    const kat = teksXml_(ambilTag_(b, 'category')) || atribut_(b, 'category', 'term');
    const isiPanjang = isiMentah_(ambilTag_(b, 'content:encoded') || ambilTag_(b, 'content') || ambilTag_(b, 'description') || ambilTag_(b, 'summary'));
    let gambar = httpsKan_(pilihGambar_(b, isiPanjang));
    const ringkas = teksXml_(ambilTag_(b, 'description') || ambilTag_(b, 'summary') || isiPanjang).slice(0, 220);
    return { judul: judul.slice(0, 220), link: link.trim(), terbit: terbit, kategori: kat.slice(0, 40), gambar: /^https:\/\/[^\s"'<>]+$/.test(gambar) ? gambar.slice(0, 500) : '', ringkas: ringkas };
  }).filter(function (x) { return x.judul && /^https?:\/\//.test(x.link); });
  return { judul: judulSitus, item: item };
}

/** Pilih gambar terbesar dari satu item RSS: media:content (lebar terbesar), enclosure, srcset/img di isi, lalu thumbnail. */
function pilihGambar_(b, isiPanjang) {
  const calon = [];
  const re = /<media:content\b[^>]*>/gi; let m;
  while ((m = re.exec(b))) {
    const u = (m[0].match(/url=["']([^"']+)["']/i) || [])[1];
    if (u && !/medium=["'](video|audio)/i.test(m[0])) calon.push({ u: u, w: Number((m[0].match(/width=["'](\d+)/i) || [])[1]) || 600 });
  }
  if (/<enclosure\b[^>]*type=["']image/i.test(b)) calon.push({ u: atribut_(b, 'enclosure', 'url'), w: 700 });
  const img = String(isiPanjang || '').match(/<img\b[^>]*>/i);
  if (img) {
    const ss = (img[0].match(/srcset=["']([^"']+)["']/i) || [])[1];
    if (ss) ss.split(',').forEach(function (x) { const p = x.trim().split(/\s+/); if (p[0]) calon.push({ u: p[0], w: Number(String(p[1] || '').replace(/\D/g, '')) || 500 }); });
    const src = (img[0].match(/\ssrc=["']([^"']+)["']/i) || [])[1];
    if (src) calon.push({ u: src, w: Number((img[0].match(/width=["']?(\d+)/i) || [])[1]) || 500 });
  }
  const th = atribut_(b, 'media:thumbnail', 'url'); if (th) calon.push({ u: th, w: 150 });
  const sah = calon.filter(function (c) { return c.u && !/\.(svg|gif)(\?|$)|gravatar|emoji|feedburner|pixel|1x1/i.test(c.u); }).sort(function (a, c) { return c.w - a.w; });
  return sah.length ? dekodeEntitas_(sah[0].u) : '';
}

/** Cari alamat feed dari alamat situs: langsung feed, <link rel=alternate>, lalu jalur umum WordPress/Blogger. */
function temukanFeed_(alamat) {
  const url = urlWeb_(alamat);
  if (!url) return { ok: false, pesan: 'Alamat tidak valid.' };
  const ambil = function (u) {
    try { const r = UrlFetchApp.fetch(u, { muteHttpExceptions: true, followRedirects: true }); return r.getResponseCode() === 200 ? r.getContentText() : ''; }
    catch (e) { return ''; }
  };
  const t = ambil(url);
  let f = cobaParse_(t);
  if (f && f.item.length) return { ok: true, rss: url, feed: f };
  const kandidat = [];
  const re = /<link\b[^>]*type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi; let m;
  while ((m = re.exec(t))) { const h = (m[0].match(/href=["']([^"']+)["']/i) || [])[1]; if (h && !/comments/i.test(h)) kandidat.push(absolut_(dekodeEntitas_(h), url)); }
  const dasar = (url.match(/^https?:\/\/[^\/]+/i) || [url])[0];
  RSS_UA_TAMBAHAN.forEach(function (p) { kandidat.push(dasar + p); });
  for (let i = 0; i < kandidat.length && i < 10; i++) {
    f = cobaParse_(ambil(kandidat[i]));
    if (f && f.item.length) return { ok: true, rss: kandidat[i], feed: f };
  }
  return { ok: false, pesan: 'Feed RSS tidak ditemukan di alamat ini. Coba tempel alamat RSS langsung (misal https://situs.com/feed).' };
}

function kunciLink_(u) {
  return String(u || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\.|^m\./, '').replace(/#.*$/, '')
    .replace(/[?&](utm_[^=&]+|fbclid|gclid|amp)=[^&]*/g, '').replace(/\?$/, '').replace(/\/+$/, '').replace(/\/amp$/, '');
}
function kunciJudul_(j) { return String(j || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90); }

/** Admin: uji alamat situs/RSS sebelum disimpan. */
function admRssUji_(d) {
  const h = temukanFeed_(d.url);
  if (!h.ok) return gagal_(h.pesan);
  return ok_({ rss: h.rss, judul_situs: h.feed.judul, jumlah: h.feed.item.length, contoh: h.feed.item.slice(0, 5).map(function (x) { return { judul: x.judul, terbit: x.terbit ? iso_(x.terbit) : '', gambar: x.gambar }; }) }, 'Feed ditemukan: ' + h.feed.item.length + ' berita.');
}
/** Admin: ambil berita sekarang. */
function admRssAmbil_() { const h = ambilBerita_(); return ok_(h, h.baru + ' berita baru dari ' + h.sumber.length + ' sumber.'); }
/** Pemicu tiap 30 menit. */
function ambilBeritaOtomatis() { ambilBerita_(); }

function ambilBerita_() {
  const sumber = semua_('SumberBerita').filter(function (r) { return r.aktif; });
  const hasil = { baru: 0, sumber: [] };
  if (!sumber.length) return hasil;
  // cari feed untuk sumber yang belum punya alamat RSS
  sumber.forEach(function (s) {
    if (!s.rss) { const f = temukanFeed_(s.situs); if (f.ok) { s.rss = f.rss; simpanBaris_('SumberBerita', { id: s.id, rss: f.rss }); } }
  });
  const siap = sumber.filter(function (s) { return s.rss; });
  let jawab = [];
  try { jawab = UrlFetchApp.fetchAll(siap.map(function (s) { return { url: s.rss, muteHttpExceptions: true, followRedirects: true }; })); }
  catch (e) { jawab = siap.map(function (s) { try { return UrlFetchApp.fetch(s.rss, { muteHttpExceptions: true }); } catch (x) { return null; } }); }
  const ada = semua_('BeritaRSS');
  const kL = {}, kJ = {};
  ada.forEach(function (r) { kL[r.kunci_link] = 1; kJ[r.kunci_judul] = 1; });
  const kini = new Date(), batasHari = Number(setelan_('rss_maks_hari')) || 90, batasT = kini.getTime() - batasHari * 864e5;
  const baris = [];
  sumber.forEach(function (s) {
    const i = siap.indexOf(s);
    const r = i >= 0 ? jawab[i] : null;
    let status, jml = 0;
    if (!s.rss) status = 'Feed tidak ditemukan';
    else if (!r || r.getResponseCode() !== 200) status = 'Gagal diambil (' + (r ? r.getResponseCode() : 'tidak ada jawaban') + ')';
    else {
      const f = cobaParse_(r.getContentText());
      if (!f) status = 'Bukan RSS/Atom';
      else {
        f.item.forEach(function (x) {
          const kl = kunciLink_(x.link), kj = kunciJudul_(x.judul);
          const t = x.terbit && x.terbit.getTime() <= kini.getTime() + 3600000 ? x.terbit : kini;
          if (kL[kl] || kJ[kj] || t.getTime() < batasT) return;   // deteksi duplikat (link atau judul sama)
          kL[kl] = 1; kJ[kj] = 1;
          baris.push({ id: Utilities.getUuid(), sumber_id: s.id, judul: x.judul, link: x.link.replace(/^http:\/\//i, 'https://'), terbit: t, gambar: x.gambar, ringkas: x.ringkas, kategori: x.kategori || s.kategori || 'Berita', kunci_link: kl, kunci_judul: kj, dibuat: kini });
          jml++;
        });
        status = 'OK';
      }
    }
    hasil.sumber.push({ nama: s.nama, status: status, baru: jml });
    simpanBaris_('SumberBerita', { id: s.id, terakhir: kini, status: status, jumlah: jml + ada.filter(function (a) { return a.sumber_id === s.id; }).length });
  });
  // RSS tanpa gambar: ambil og:image dari halaman artikel (maks. 12 per putaran agar cepat)
  const tanpa = baris.filter(function (x) { return !x.gambar; }).slice(0, 12);
  // ditambah berita lama (3 hari terakhir) yang belum bergambar, dicoba sekali per 12 jam
  const cc = CacheService.getScriptCache(), batasLama = iso_(new Date(Date.now() - 3 * 864e5));
  const lama = semua_('BeritaRSS').filter(function (r) { return !r.gambar && r.link && String(r.terbit) >= batasLama && !cc.get('og_' + r.id); }).slice(0, Math.max(0, 12 - tanpa.length));
  lama.forEach(function (r) { cc.put('og_' + r.id, '1', 43200); tanpa.push(r); });
  if (tanpa.length) {
    try {
      const hal = UrlFetchApp.fetchAll(tanpa.map(function (x) { return { url: x.link, muteHttpExceptions: true, followRedirects: true }; }));
      hal.forEach(function (h, i) { if (h && h.getResponseCode() === 200) tanpa[i].gambar = ogImage_(h.getContentText()); });
    } catch (e) { Logger.log('og:image: ' + e); }
  }
  denganKunci_(function () {
    lama.forEach(function (r) { if (r.gambar) simpanBaris_('BeritaRSS', { id: r.id, gambar: r.gambar }); });
    if (baris.length) tambahBanyak_('BeritaRSS', baris);
    rapikanBerita_();
  });
  hasil.baru = baris.length;
  PropertiesService.getScriptProperties().setProperty('RSS_TERAKHIR', iso_(kini));
  bump_();
  return hasil;
}

/** Simpan hanya N berita terbaru dan yang belum lewat batas hari. */
function rapikanBerita_() {
  const sh = sheet_('BeritaRSS');
  const v = sh.getDataRange().getValues();
  if (v.length < 2) return;
  const h = v[0], iT = h.indexOf('terbit');
  const maks = Number(setelan_('rss_maks_item')) || 400, batas = Date.now() - (Number(setelan_('rss_maks_hari')) || 90) * 864e5;
  const isi = v.slice(1).filter(function (r) { const t = new Date(r[iT]).getTime(); return r.join('') !== '' && (!t || t >= batas); })
    .sort(function (a, b) { return new Date(b[iT]) - new Date(a[iT]); }).slice(0, maks);
  if (isi.length === v.length - 1) return;
  sh.getRange(2, 1, v.length - 1, h.length).clearContent();
  if (isi.length) sh.getRange(2, 1, isi.length, h.length).setValues(isi);
  delete MEMO.BeritaRSS;
}

// ───────────────────────── TEKS KAYA (HTML aman) ─────────────────────────
// Pengumuman, syarat loker, dan halaman legal boleh memakai format: tebal, miring, garis bawah, judul kecil,
// daftar berpoin/bernomor, kutipan, tautan. Selain itu dibuang (skrip, gaya, atribut, gambar sisipan, dll.).
const TAG_HTML = ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'ul', 'ol', 'li', 'h3', 'h4', 'blockquote', 'a', 'hr'];
function htmlAman_(s, maks) {
  let t = String(s == null ? '' : s);
  if (!/<[a-z!\/]/i.test(t)) {
    // teks biasa → paragraf
    t = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').trim();
    return t ? t.split(/\n{2,}/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('').slice(0, maks || 8000) : '';
  }
  t = t.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript|textarea|select|button|form)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(\/?)div\b[^>]*>/gi, '<$1p>').replace(/<(\/?)h[12]\b[^>]*>/gi, '<$1h3>').replace(/<(\/?)h[56]\b[^>]*>/gi, '<$1h4>');
  t = t.replace(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/gi, function (m, tutup, tag, attr) {
    tag = tag.toLowerCase();
    if (tag === 'strong') tag = 'b'; if (tag === 'em') tag = 'i';
    if (TAG_HTML.indexOf(tag) < 0) return '';
    if (tutup) return tag === 'br' || tag === 'hr' ? '' : '</' + tag + '>';
    if (tag === 'a') {
      const h = attr.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i) || [];
      const u = dekodeEntitas_(h[1] || h[2] || h[3] || '').trim();
      if (!/^(https:\/\/[^\s"<>]+|tel:\+?[\d\s\-]{3,20}|mailto:[^\s"<>]+)$/i.test(u)) return '<a>';
      return '<a href="' + u.replace(/"/g, '%22') + '">';
    }
    return '<' + tag + '>';
  });
  t = t.replace(/<(p|h3|h4|li|b|i|u|s)>(\s|&nbsp;|<br>)*<\/\1>/gi, '').replace(/(<br>\s*){3,}/gi, '<br><br>').trim();
  return t.slice(0, maks || 8000);
}
/** Teks polos dari HTML (untuk ringkasan & konteks asisten). */
function teksPolos_(html, maks) { return dekodeEntitas_(String(html || '').replace(/<(br|\/p|\/li|\/h3|\/h4)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/\n\s*/g, '\n').trim().slice(0, maks || 400); }

// ───────────────────────── GAMBAR BERITA RESOLUSI PENUH ─────────────────────────
/** Banyak RSS hanya memberi gambar kecil (thumbnail). Ubah alamatnya ke versi besar bila polanya dikenali. */
function gambarBesar_(u) {
  let x = String(u || '').trim();
  if (!x) return '';
  x = x.replace(/-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp|gif))(?=$|\?)/i, '$1');                // WordPress: foto-150x150.jpg
  // Tribun: asset.tribunnews.com/<tanda>=/148x99/filters:quality(30)…/papuatengah/foto/bank/originals/x.jpg → versi 700 px
  const tb = x.match(/^https:\/\/asset\.tribunnews\.com\/[^\/]+=\/\d+x\d+\/(?:filters:[^\/]+\/)?(.+\/foto\/bank\/)(?:originals|images|thumbnails\d?)\/(.+)$/i);
  if (tb) return 'https://asset-2.tstatic.net/' + tb[1] + 'images/' + tb[2];
  x = x.replace(/\/foto\/bank\/thumbnails\d?\//i, '/foto/bank/images/');                      // Tribun (tstatic)
  x = x.replace(/\/s\d{2,4}(?:-[a-z0-9-]+)?\/(?=[^\/]+$)/i, '/s1280/');                       // Blogger: /s72-c/
  x = x.replace(/=(?:s|w)\d{2,4}(?:-[a-z0-9-]+)*$/i, '=s1280');                               // googleusercontent =s72-c
  x = x.replace(/([?&])(resize|fit|w|h|width|height|crop|quality|strip)=[^&#]*/gi, '$1').replace(/\?&+/, '?').replace(/[?&]+$/, '');
  return /^https:\/\/[^\s"'<>]+$/.test(x) ? x : '';
}
/** Ambil og:image dari halaman artikel (dipakai bila RSS tidak memberi gambar). */
function ogImage_(html) {
  const s = String(html || '').slice(0, 60000);
  const m = s.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*>/i);
  if (!m) return '';
  const c = (m[0].match(/content=["']([^"']+)["']/i) || [])[1];
  const u = httpsKan_(dekodeEntitas_(c || ''));
  return /^https:\/\/[^\s"'<>]+$/.test(u) ? u.slice(0, 500) : '';
}

// ───────────────────────── CHAT WARGA (ruang obrolan, diperbarui berkala) ─────────────────────────
function bumpChat_() { PropertiesService.getScriptProperties().setProperty('CHAT_VER', Date.now() + '-' + Math.floor(Math.random() * 1e6)); }
function bersihRuang_(arr) {
  if (!Array.isArray(arr) || !arr.length || arr.length > 10) return null;
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const r = arr[i] || {};
    const nama = teks_(r.nama, 40);
    if (!nama) return null;
    const id = String(r.id || nama).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20) || ('r' + i);
    if (out.some(function (x) { return x.id === id; })) return null;
    out.push({ id: id, nama: nama, ket: teks_(r.ket, 90), ikon: /^[a-z]{2,20}$/.test(r.ikon || '') ? r.ikon : '' });
  }
  return out;
}
function ruangChat_() { return bersihRuang_(jsonAman_(setelan_('chat_ruang'), [])) || [{ id: 'umum', nama: 'Obrolan Umum', ket: '' }]; }
/** GET publik: pesan terakhir satu ruang, atau ringkasan semua ruang bila ruang kosong. */
function chatDaftar_(ruang, sudahCek) {
  if (setelan_('chat_aktif') !== 'on' || setelan_('chat_warga') !== 'on') return ok_({ mati: true, pesan: [], ruang: {} });
  if (!sudahCek && khusus_('chat')) return ok_({ kunci: true, pesan: [], ruang: {} });
  const ver = prop_('CHAT_VER') || '1';
  const kunci = 'chat_' + ver + '_' + String(ruang || '_semua').replace(/[^\w]/g, '').slice(0, 20);
  const hit = cacheAmbil_(kunci);
  if (hit) return ok_(hit);
  const daftarRuang = ruangChat_();
  const peta = petaUser_();
  const orang = function (email) { const u = peta[email]; return u ? { id: u.id, nama: u.nama, foto: u.foto, distrik: u.distrik, admin: PERINGKAT[u.peran] >= 3, pro: proAktif_(u) } : { id: '', nama: 'Warga', foto: '', distrik: '' }; };
  const batas = iso_(new Date(Date.now() - 30 * 864e5));
  const semua = semua_('Chat').filter(function (r) { return r.status === 'tayang' && String(r.dibuat) >= batas; })
    .sort(function (a, b) { return String(a.dibuat).localeCompare(String(b.dibuat)); });
  let out;
  if (!ruang) {
    const ring = {};
    daftarRuang.forEach(function (x) { ring[x.id] = { n: 0, terakhir: null, waktu: [] }; });
    semua.forEach(function (r) { const x = ring[r.ruang]; if (!x) return; const o = orang(r.penulis); x.n++; x.terakhir = { nama: o.nama, uid: o.id, isi: String(r.isi).slice(0, 80), dibuat: r.dibuat }; x.waktu.push([r.dibuat, o.id]); });
    Object.keys(ring).forEach(function (k) { ring[k].waktu = ring[k].waktu.slice(-60); });   // untuk menghitung pesan belum dibaca di HP warga
    out = { ver: ver, ruang: ring };
  } else {
    if (!daftarRuang.some(function (x) { return x.id === ruang; })) return gagal_('Ruang chat tidak ditemukan.');
    const isi = semua.filter(function (r) { return r.ruang === ruang; }).slice(-80);
    const idAda = {}; isi.forEach(function (r) { idAda[r.id] = r; });
    out = {
      ver: ver, ruang_id: ruang,
      pesan: isi.map(function (r) {
        const b = r.balas_id && idAda[r.balas_id];
        return { id: r.id, isi: r.isi, penulis: orang(r.penulis), dibuat: r.dibuat, balas: b ? { id: b.id, nama: orang(b.penulis).nama, isi: String(b.isi).slice(0, 90) } : null };
      })
    };
  }
  cacheSimpan_(kunci, out, 600);
  return ok_(out);
}
function aksiChatKirim_(d, u) {
  if (setelan_('chat_aktif') !== 'on' || setelan_('chat_warga') !== 'on') return gagal_('Chat warga sedang dimatikan admin.');
  const ruang = String(d.ruang || '');
  if (!ruangChat_().some(function (x) { return x.id === ruang; })) return gagal_('Ruang chat tidak ditemukan.');
  const isi = teks_(d.isi, 500);
  if (isi.length < 1) return gagal_('Pesan masih kosong.');
  const c = CacheService.getScriptCache(), kJeda = 'chatjeda_' + u.email;
  if (c.get(kJeda)) return gagal_('Tunggu sebentar sebelum mengirim lagi.');
  if (!batasHarian_(u.email, 'chat', 200)) return gagal_('Batas pesan chat hari ini sudah tercapai.');
  c.put(kJeda, '1', 3);
  const kini = new Date();
  const r = { id: Utilities.getUuid(), ruang: ruang, isi: isi, penulis: u.email, balas_id: teks_(d.balas_id, 60), status: 'tayang', dibuat: kini, diubah: kini, is_demo: false };
  denganKunci_(function () {
    simpanBaris_('Chat', r);
    const sh = sheet_('Chat');
    if (sh.getLastRow() > 4000) {           // simpan 3000 pesan terbaru saja
      sh.deleteRows(2, sh.getLastRow() - 3001);
      delete MEMO.Chat;
    }
  });
  bumpChat_();
  return ok_({ id: r.id }, 'Terkirim.');
}

// ───────────────────────── ASISTEN (tanya-jawab + AI Gemini opsional) ─────────────────────────
// Tanya-jawab dicocokkan di HP warga (cepat, tanpa server). Bila tidak cocok dan admin menyalakan AI,
// pertanyaan dikirim ke sini lalu diteruskan ke Gemini dengan konteks data aplikasi. Kunci API tidak pernah keluar dari server.
function aksiBotTanya_(b) {
  if (setelan_('chat_aktif') !== 'on' || setelan_('chat_bot') !== 'on' || setelan_('bot_ai') !== 'on') return gagal_('Asisten AI belum diaktifkan admin.', 'NOAI');
  const kunci = prop_('GEMINI_API_KEY');
  if (!kunci) return gagal_('Asisten AI belum diaktifkan admin.', 'NOAI');
  const tanya = teks_(b.tanya, 500);
  if (tanya.length < 2) return gagal_('Pertanyaan terlalu pendek.');
  const tok = bacaToken_(b.token);
  const c = CacheService.getScriptCache();
  const jamKini = Utilities.formatDate(new Date(), TZ, 'yyyyMMddHH');
  const kGlobal = 'bot_jam_' + jamKini, nGlobal = Number(c.get(kGlobal)) || 0;
  if (nGlobal >= 150) return gagal_('Asisten sedang ramai. Coba lagi beberapa menit lagi.', 'SIBUK');
  if (tok) { if (!batasHarian_(tok.e, 'bot', 40)) return gagal_('Batas tanya asisten hari ini sudah tercapai.', 'SIBUK'); }
  else { const kT = 'bot_tamu_' + jamKini, nT = Number(c.get(kT)) || 0; if (nT >= 60) return gagal_('Asisten sedang ramai. Masuk akun agar bisa bertanya lagi.', 'SIBUK'); c.put(kT, String(nT + 1), 3700); }
  c.put(kGlobal, String(nGlobal + 1), 3700);

  const riwayat = (Array.isArray(b.riwayat) ? b.riwayat : []).slice(-6).map(function (x) {
    return { role: x && x.r === 'b' ? 'model' : 'user', parts: [{ text: teks_(x && x.t, 600) }] };
  }).filter(function (x) { return x.parts[0].text; });
  const isi = riwayat.concat([{ role: 'user', parts: [{ text: tanya }] }]);
  const payload = {
    systemInstruction: { parts: [{ text: konteksBot_(tanya) }] },
    contents: isi,
    generationConfig: { temperature: 0.3, maxOutputTokens: 500, thinkingConfig: { thinkingBudget: 0 } }
  };
  const model = prop_('GEMINI_MODEL') || 'gemini-2.5-flash';
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
  const kirim = function (p) { return UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': kunci }, payload: JSON.stringify(p), muteHttpExceptions: true }); };
  let res = kirim(payload);
  if (res.getResponseCode() === 400) { delete payload.generationConfig.thinkingConfig; res = kirim(payload); }
  if (res.getResponseCode() !== 200) { Logger.log('Gemini ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300)); return gagal_('Asisten AI sedang tidak bisa menjawab. Coba lagi nanti atau hubungi admin.', 'GAGALAI'); }
  const j = jsonAman_(res.getContentText(), {});
  const teks = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ''; }).join('').trim();
  if (!teks) return gagal_('Asisten belum menemukan jawaban. Coba tanya dengan kalimat lain.', 'KOSONG');
  return ok_({ jawab: teks.slice(0, 2500), ai: true });
}
/** Konteks untuk AI: panduan aplikasi, tanya-jawab admin, dan cuplikan data yang relevan dengan pertanyaan. */
function konteksBot_(tanya) {
  const nama = setelan_('nama_app') || APP_NAME;
  const kata = String(tanya).toLowerCase().split(/[^a-z0-9]+/).filter(function (k) { return k.length >= 3; });
  const skor = function (teks) { const t = String(teks || '').toLowerCase(); let n = 0; kata.forEach(function (k) { if (t.indexOf(k) >= 0) n++; }); return n; };
  const pilihan = function (arr, f, n) { return arr.map(function (x) { return { x: x, s: skor(f(x)) }; }).filter(function (o) { return o.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n).map(function (o) { return o.x; }); };
  const faq = jsonAman_(setelan_('bot_faq'), []);
  const darurat = semua_('Darurat').filter(function (r) { return r.aktif; }).map(function (r) { return '- ' + r.nama + ': ' + r.nomor + (r.keterangan ? ' (' + r.keterangan + ')' : ''); }).join('\n');
  const links = pilihan(semua_('Links').filter(function (r) { return r.status === 'tayang'; }), function (r) { return r.judul + ' ' + r.deskripsi + ' ' + r.kategori; }, 12)
    .map(function (r) { return '- ' + r.judul + ': ' + String(r.url).replace(/^tel:/, '') + (r.deskripsi ? ' — ' + r.deskripsi : ''); }).join('\n');
  const lapak = pilihan(semua_('Lapak').filter(function (r) { return r.status === 'aktif'; }), function (r) { return r.nama + ' ' + r.deskripsi + ' ' + r.distrik; }, 6)
    .map(function (r) { return '- Lapak ' + r.nama + ' (' + r.distrik + '): ' + r.deskripsi; }).join('\n');
  const hariIni = tgl_(new Date());
  const loker = semua_('Loker').filter(function (r) { return r.status === 'tayang' && String(r.batas_waktu).slice(0, 10) >= hariIni; }).slice(0, 8)
    .map(function (r) { return '- ' + r.posisi + (r.perusahaan ? ' di ' + r.perusahaan : '') + ', batas ' + String(r.batas_waktu).slice(0, 10); }).join('\n');
  const umum = semua_('Pengumuman').filter(function (r) { return r.aktif && (!r.selesai || String(r.selesai).slice(0, 10) >= hariIni); }).slice(0, 6)
    .map(function (r) { return '- ' + r.judul + ': ' + teksPolos_(r.isi, 200); }).join('\n');
  return [
    'Kamu adalah "' + (setelan_('bot_nama') || 'Asisten') + '", asisten di aplikasi "' + nama + '" untuk warga Kabupaten Nabire, Papua Tengah.',
    'Jawab dalam bahasa Indonesia yang ramah dan singkat (maks. 6 kalimat atau daftar pendek). Gunakan HANYA informasi di bawah. Jangan mengarang nomor telepon, alamat, harga, atau link.',
    'Bila informasinya tidak ada, katakan terus terang dan sarankan menghubungi admin lewat menu Akun > Hubungi admin.',
    'Untuk jual-beli dan loker, ingatkan agar warga berhati-hati: transaksi langsung dengan penjual/pemberi kerja, jangan transfer uang sebelum yakin, lowongan resmi tidak memungut biaya.',
    'Waktu sekarang: ' + Utilities.formatDate(new Date(), TZ, 'EEEE, d MMMM yyyy HH:mm') + ' WIT.',
    '',
    'CARA MEMAKAI APLIKASI:',
    '- Beranda: menu cepat, nomor darurat, pengumuman, berita terbaru, produk UMKM, loker.',
    '- Daftar akun hanya dengan Google (Gmail), lalu lengkapi nomor HP, distrik, dan kata sandi. Setelah itu bisa masuk dengan email/nomor HP + kata sandi.',
    '- Lupa kata sandi: masuk dengan Google, lalu Akun Saya > Ganti kata sandi dalam 30 menit.',
    '- Buka lapak gratis: Akun Saya > Buka lapak, lalu Tambah produk (maks. 3 foto). Pembeli memesan lewat WhatsApp penjual.',
    '- Pasar UMKM: tab Produk dan Lapak, bisa cari, filter kategori/distrik/harga, dan tampilan kotak atau daftar.',
    '- Kirim link/kontak (grup WA, sosmed, nomor usaha): Direktori > Kirim link / kontak. Tayang setelah disetujui admin.',
    '- Berita: dikumpulkan otomatis dari situs berita lokal. Kontributor bisa mengirim berita & loker (disetujui admin).',
    '- Forum: buat topik, komentar, dan balas komentar. Berita 24 jam terakhir otomatis muncul di forum untuk didiskusikan.',
    '- Chat: tombol chat di pojok kiri bawah untuk ruang obrolan warga dan asisten ini.',
    '- Pasang aplikasi di HP: Akun > Pasang aplikasi.',
    '- Laporkan isi yang salah/penipuan lewat tombol Laporkan.',
    '',
    faq.length ? 'TANYA-JAWAB DARI ADMIN:\n' + faq.slice(0, 40).map(function (x) { return 'T: ' + x.t + '\nJ: ' + x.j; }).join('\n') : '',
    darurat ? 'NOMOR DARURAT:\n' + darurat : '',
    links ? 'KONTAK/LINK YANG MUNGKIN RELEVAN:\n' + links : '',
    lapak ? 'LAPAK YANG MUNGKIN RELEVAN:\n' + lapak : '',
    loker ? 'LOKER AKTIF:\n' + loker : '',
    umum ? 'PENGUMUMAN AKTIF:\n' + umum : ''
  ].filter(String).join('\n').slice(0, 14000);
}

// ───────────────────────── v1.3: HEADER, POPUP, PEMASANGAN APLIKASI ─────────────────────────
/** Ubah satu pengaturan langsung (dipakai fungsi internal, tanpa pemeriksaan peran). */
function setSetelan_(k, v) {
  const sh = sheet_('Pengaturan'), d = sh.getDataRange().getValues();
  let ada = false;
  for (let i = 1; i < d.length; i++) if (d[i][0] === k) { sh.getRange(i + 1, 2).setValue(aman_(v)); ada = true; break; }
  if (!ada) sh.appendRow([k, aman_(v), (SETELAN[k] || {}).ket || '']);
  delete MEMO.Pengaturan; delete MEMO.__set;
  CacheService.getScriptCache().remove('setelan');
}
const TOMBOL_HEADER = ['akun', 'pasang', 'chat', 'tema', 'cari'];
function bersihHeader_(arr, menu) {
  if (!Array.isArray(arr) || arr.length > 2) return null;
  const idMenu = (menu || []).map(function (m) { return 'menu:' + m.id; });
  const out = arr.filter(function (x, i) { return arr.indexOf(x) === i && (TOMBOL_HEADER.indexOf(x) >= 0 || HALAMAN_SISTEM.indexOf(x) >= 0 || idMenu.indexOf(x) >= 0); });
  return out.length === arr.length ? out : null;
}
/** Popup promo/info: judul, isi, gambar, tombol → halaman aplikasi (#/…) atau link https, jeda, frekuensi, periode. */
function bersihPopup_(arr) {
  if (!Array.isArray(arr) || arr.length > 10) return null;
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i] || {};
    const judul = teks_(x.judul, 100);
    if (!judul) return null;
    let tujuan = String(x.tujuan || '').trim();
    if (tujuan && !/^#\/[\w\/%.\-]*$/.test(tujuan)) tujuan = urlWeb_(tujuan).replace(/^http:/i, 'https:');
    out.push({
      id: String(x.id || Utilities.getUuid()).replace(/[^\w-]/g, '').slice(0, 40) || Utilities.getUuid(),
      aktif: !!x.aktif, judul: judul, isi: teks_(x.isi, 600), gambar: url_(x.gambar),
      tombol: teks_(x.tombol, 40), tujuan: tujuan,
      detik: String(Math.max(0, Math.min(600, Math.round(Number(x.detik) || 0)))),
      frek: ['sesi', 'hari', 'minggu', 'sekali', 'selalu'].indexOf(x.frek) >= 0 ? x.frek : 'hari',
      mulai: /^\d{4}-\d{2}-\d{2}$/.test(x.mulai || '') ? x.mulai : '', selesai: /^\d{4}-\d{2}-\d{2}$/.test(x.selesai || '') ? x.selesai : '',
      demo: !!x.demo
    });
  }
  return out;
}
/** Catat pemasangan aplikasi (PWA) — satu baris per perangkat. Publik, dibatasi. */
function aksiPasang_(b) {
  const perangkat = String(b.perangkat || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (perangkat.length < 8) return ok_();
  const c = CacheService.getScriptCache(), kj = 'pasang_jam_' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHH');
  const n = Number(c.get(kj)) || 0; if (n >= 300) return ok_();
  c.put(kj, String(n + 1), 3700);
  if (c.get('pasang_' + perangkat)) return ok_();
  const tok = bacaToken_(b.token), u = tok ? cariUser_(tok.e) : null;
  const plat = ['android', 'ios', 'desktop', 'lain'].indexOf(b.platform) >= 0 ? b.platform : 'lain';
  const cara = ['prompt', 'standalone', 'manual'].indexOf(b.cara) >= 0 ? b.cara : 'standalone';
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) return ok_();
  try {
    if (!semua_('Pemasangan').some(function (r) { return r.perangkat === perangkat; })) {
      const kini = new Date();
      simpanBaris_('Pemasangan', { id: Utilities.getUuid(), perangkat: perangkat, platform: plat, cara: cara, email: u ? u.email : '', nama: u ? u.nama : '', dibuat: kini, diubah: kini, is_demo: false });
    }
  } finally { lock.releaseLock(); }
  c.put('pasang_' + perangkat, '1', 21600);
  return ok_();
}
/** Statistik popup: lihat / klik / tutup, disimpan sebagai angka di Script Properties. */
function aksiPopupStat_(b) {
  const id = String(b.id || '').replace(/[^\w-]/g, '').slice(0, 40), ev = b.ev;
  if (!id || ['lihat', 'klik', 'tutup'].indexOf(ev) < 0) return ok_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1500)) return ok_();
  try {
    const p = PropertiesService.getScriptProperties();
    const st = jsonAman_(p.getProperty('STAT_POPUP'), {});
    st[id] = st[id] || { lihat: 0, klik: 0, tutup: 0 };
    st[id][ev]++;
    const kunci = Object.keys(st); if (kunci.length > 40) delete st[kunci[0]];
    p.setProperty('STAT_POPUP', JSON.stringify(st));
  } finally { lock.releaseLock(); }
  return ok_();
}
/** Dasbor: ringkasan pemasangan aplikasi + statistik popup. */
function aksiAdmPasang_() {
  const rows = semua_('Pemasangan').sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); });
  const now = Date.now(), plat = { android: 0, ios: 0, desktop: 0, lain: 0 }, cara = {};
  const perHari = {}; for (let i = 13; i >= 0; i--) perHari[tgl_(new Date(now - i * 864e5))] = 0;
  let h7 = 0, h30 = 0;
  rows.forEach(function (r) {
    const t = Date.parse(r.dibuat) || 0;
    if (now - t < 7 * 864e5) h7++;
    if (now - t < 30 * 864e5) h30++;
    plat[r.platform] = (plat[r.platform] || 0) + 1;
    cara[r.cara] = (cara[r.cara] || 0) + 1;
    const d = String(r.dibuat).slice(0, 10); if (perHari[d] !== undefined) perHari[d]++;
  });
  return ok_({
    total: rows.length, hari7: h7, hari30: h30, platform: plat, cara: cara,
    per_hari: Object.keys(perHari).map(function (d) { return { tanggal: d, n: perHari[d] }; }),
    terbaru: rows.slice(0, 30).map(function (r) { return { platform: r.platform, cara: r.cara, nama: r.nama || '', dibuat: r.dibuat }; }),
    popup: jsonAman_(prop_('STAT_POPUP'), {})
  });
}

// ───────────────────────── v1.4: SUKA (like) pada postingan forum ─────────────────────────
/** Tekan suka / batal suka pada topik. Berita "maya" (rss-…) diwujudkan dulu menjadi topik. */
function aksiSuka_(d, u) {
  const idT = String(d.id || '');
  if (!batasHarian_(u.email, 'suka', 300)) return gagal_('Batas suka hari ini sudah tercapai.');
  let hasil = null;
  denganKunci_(function () {
    let t = idT.indexOf('rss-') === 0 ? wujudkanTopikRss_(idT.slice(4)) : cariId_('Topik', idT);
    if (!t || t.status !== 'tayang') return;
    const ada = semua_('Suka').filter(function (r) { return r.jenis === 'topik' && r.ref_id === t.id && r.penulis === u.email; })[0];
    if (ada) hapusBaris_('Suka', ada.id);
    else { const kini = new Date(); simpanBaris_('Suka', { id: Utilities.getUuid(), jenis: 'topik', ref_id: t.id, penulis: u.email, dibuat: kini, diubah: kini, is_demo: false }); }
    const n = semua_('Suka').filter(function (r) { return r.jenis === 'topik' && r.ref_id === t.id; }).length;
    simpanBaris_('Topik', { id: t.id, jml_suka: n });
    hasil = { suka: !ada, jml: n, topik_id: t.id };
  });
  if (!hasil) return gagal_('Postingan tidak ditemukan.');
  bump_();
  return ok_(hasil);
}
/** Daftar topik yang disukai warga ini (untuk menyalakan ikon suka). */
function aksiSukaSaya_(d, u) {
  return ok_({ topik: semua_('Suka').filter(function (r) { return r.jenis === 'topik' && r.penulis === u.email; }).slice(-1000).map(function (r) { return r.ref_id; }) });
}


// ═════════════════════════ v1.7: WILAYAH, KONTRIBUSI, APRESIASI, NOTIFIKASI, IKUTI ═════════════════════════
const ENT_KODE = { Kehilangan: 'H', Links: 'L', Berita: 'B', Loker: 'K', Donasi: 'D', Pengumuman: 'U', Produk: 'P', Lapak: 'A', Topik: 'T', Cerita: 'C' };
const KODE_ENT = { H: 'Kehilangan', L: 'Links', B: 'Berita', K: 'Loker', D: 'Donasi', U: 'Pengumuman', P: 'Produk', A: 'Lapak', T: 'Topik', C: 'Cerita' };
/** Jenis isi yang dihitung sebagai kontribusi informasi warga (kolom pemilik). */
const KONTRIBUSI = [['Kehilangan', 'penulis', 'judul'], ['Links', 'pemilik', 'judul'], ['Berita', 'penulis', 'judul'], ['Loker', 'penulis', 'posisi'], ['Donasi', 'penulis', 'judul']];
const LENCANA = [
  { lv: 1, nama: 'Kontributor Pemula', tayang: 1, apresiasi: 0, dilihat: 0 },
  { lv: 2, nama: 'Kontributor Aktif', tayang: 5, apresiasi: 0, dilihat: 0 },
  { lv: 3, nama: 'Kontributor Peduli', tayang: 15, apresiasi: 30, dilihat: 0 },
  { lv: 4, nama: 'Pahlawan Informasi Nabire', tayang: 40, apresiasi: 150, dilihat: 2000 }
];
const MILESTONE_LIHAT = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];

function khusus_(k) {
  if (setelan_('akses_wilayah') !== 'layanan') return false;
  return jsonAman_(setelan_('khusus_warga'), []).indexOf(k) >= 0;
}
/** Warga boleh membuka layanan khusus: akun terverifikasi lokasi/admin, atau admin. */
function bolehKhusus_(u) { return !!u && ((PERINGKAT[u.peran] || 0) >= 3 || (u.lolos && u.status === 'aktif')); }

function aksiWargaData_(d, u) {
  if (!bolehKhusus_(u)) return gagal_('Layanan ini khusus warga Nabire yang sudah terverifikasi lokasi.', 'WILAYAH');
  const kunci = 'warga_' + ver_();
  const hit = cacheAmbil_(kunci); if (hit) return ok_(hit);
  const asli = dataPublikPenuh_();
  const out = { ver: ver_(), links: asli.links, darurat: asli.darurat, pengumuman: asli.pengumuman, donasi: asli.donasi, cerita: asli.cerita };
  cacheSimpan_(kunci, out, 900);
  return ok_(out);
}
/** Data publik tanpa penyaringan wilayah (hanya untuk wargaData). */
function dataPublikPenuh_() { return dataPublik_(true); }

function aksiVerifLokasi_(d, u) {
  const lat = Number(d.lat), lng = Number(d.lng), akurasi = Number(d.akurasi) || 0;
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return gagal_('Lokasi tidak terbaca.');
  if (akurasi > 5000) return gagal_('Lokasi kurang akurat (±' + Math.round(akurasi / 1000) + ' km). Nyalakan GPS lalu coba lagi.');
  if (!dalamWilayah_(lat, lng)) {
    catat_(u.email, 'verifLokasi', 'di luar wilayah');
    return gagal_('Lokasi Anda terbaca di luar Kabupaten Nabire. Bila Anda warga Nabire, ajukan verifikasi ke admin.', 'LUAR');
  }
  const ubah = { id: u.id, lolos: true, cara_lolos: 'gps', lat: Math.round(lat * 100) / 100, lng: Math.round(lng * 100) / 100, diubah: new Date() };
  if (u.status === 'menunggu') ubah.status = 'aktif';
  denganKunci_(function () { simpanBaris_('Users', ubah); });
  const baru = cariUser_(u.email, true);
  return ok_({ user: profil_(baru) }, 'Lokasi terverifikasi. Selamat datang, warga Nabire!');
}

// ---------- statistik dilihat / dibagikan (tercatat nyata, 1× per perangkat per 12 jam) ----------
function aksiLihat_(b) {
  const daftar = (Array.isArray(b.daftar) ? b.daftar : []).slice(0, 40);
  const perangkat = String(b.perangkat || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (!daftar.length || perangkat.length < 8) return ok_();
  const valid = daftar.map(function (x) { return { e: String(x.e || ''), i: String(x.i || '').slice(0, 60), a: x.a === 's' ? 's' : 'v' }; })
    .filter(function (x) { return KODE_ENT[x.e] && x.i; });
  if (!valid.length) return ok_();
  const cache = CacheService.getScriptCache();
  const kunci = valid.map(function (x) { return 'lh' + x.a + '_' + perangkat + '_' + x.e + x.i; }).map(function (k) { return k.slice(0, 240); });
  const sudah = cache.getAll(kunci);
  const baru = valid.filter(function (x, i) { return !sudah[kunci[i]]; });
  if (!baru.length) return ok_();
  const tanda = {}; kunci.forEach(function (k, i) { if (!sudah[k]) tanda[k] = '1'; }); cache.putAll(tanda, 43200);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(2500)) return ok_();
  try {
    const p = PropertiesService.getScriptProperties();
    const buf = jsonAman_(p.getProperty('BUF_LIHAT'), {});
    baru.forEach(function (x) { const k = x.a + ':' + x.e + ':' + x.i; buf[k] = (buf[k] || 0) + 1; });
    const teks = JSON.stringify(buf);
    p.setProperty('BUF_LIHAT', teks);
    if (teks.length > 7000) { lock.releaseLock(); simpanStatIsi_(); return ok_(); }
  } finally { try { lock.releaseLock(); } catch (e) { } }
  return ok_();
}
/** Pindahkan hitungan dilihat/dibagikan ke sheet StatIsi + kabar pencapaian ke pemilik. Dipanggil pemicu tiap jam & dasbor. */
function simpanStatIsi_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    const buf = jsonAman_(p.getProperty('BUF_LIHAT'), {});
    p.deleteProperty('BUF_LIHAT');
    const kunci = Object.keys(buf); if (!kunci.length) return;
    const ada = {}; semua_('StatIsi').forEach(function (r) { ada[r.id] = r; });
    const baru = [], capai = [];
    const kini = new Date();
    const gabung = {};
    kunci.forEach(function (k) { const b = k.split(':'), id = b[1] + ':' + b.slice(2).join(':'); gabung[id] = gabung[id] || { v: 0, s: 0, e: b[1], i: b.slice(2).join(':') }; gabung[id][b[0]] += buf[k]; });
    Object.keys(gabung).forEach(function (id) {
      const g = gabung[id], lama = ada[id];
      const v0 = lama ? Number(lama.dilihat) || 0 : 0, v1 = v0 + g.v;
      const r = { id: id, ent: g.e, ref_id: g.i, dilihat: v1, dibagikan: (lama ? Number(lama.dibagikan) || 0 : 0) + g.s, diubah: kini };
      if (lama) simpanBaris_('StatIsi', r); else { r.dibuat = kini; r.is_demo = false; baru.push(r); }
      const m = MILESTONE_LIHAT.filter(function (x) { return v0 < x && v1 >= x; }).pop();
      if (m) capai.push({ e: g.e, i: g.i, m: m });
    });
    if (baru.length) tambahBanyak_('StatIsi', baru);
    capai.forEach(function (c) {
      const ent = KODE_ENT[c.e], it = cariId_(ent, c.i); if (!it) return;
      const pemilik = it.pemilik || it.penulis; if (!pemilik) return;
      notif_(pemilik, 'dilihat', 'Informasi Anda sudah dilihat ' + c.m.toLocaleString('id-ID') + ' kali', '"' + (it.judul || it.posisi || it.nama) + '" terus dibuka warga. Terima kasih sudah berbagi!', tautanIsi_(ent, it.id), 'lihat:' + c.e + c.i + ':' + c.m);
    });
    delete MEMO.StatIsi; bump_();
  } finally { lock.releaseLock(); }
}
function statPeta_() {
  if (MEMO.__stat) return MEMO.__stat;
  const m = {};
  semua_('StatIsi').forEach(function (r) { m[r.id] = { v: Number(r.dilihat) || 0, s: Number(r.dibagikan) || 0 }; });
  semua_('Apresiasi').forEach(function (r) { const k = r.ent + ':' + r.ref_id; m[k] = m[k] || { v: 0, s: 0 }; const j = r.jenis === 'terimakasih' ? 't' : 'b'; m[k][j] = (m[k][j] || 0) + 1; });
  MEMO.__stat = m; return m;
}

// ---------- apresiasi: Bermanfaat / Terima kasih ----------
function aksiApresiasi_(d, u) {
  const e = String(d.e || ''), id = String(d.id || '').slice(0, 60), jenis = d.jenis === 'terimakasih' ? 'terimakasih' : 'bermanfaat';
  const ent = KODE_ENT[e];
  if (!ent || ['L', 'B', 'K', 'D', 'U', 'C'].indexOf(e) < 0) return gagal_('Isi tidak dikenal.');
  const it = cariId_(ent, id);
  if (!it || (it.status && ['tayang', 'selesai'].indexOf(it.status) < 0) || (ent === 'Pengumuman' && !it.aktif)) return gagal_('Informasi tidak ditemukan.');
  const pemilik = it.pemilik || it.penulis || '';
  let aktif = false;
  denganKunci_(function () {
    const lama = semua_('Apresiasi').filter(function (r) { return r.ent === e && r.ref_id === id && r.jenis === jenis && r.penulis === u.email; })[0];
    if (lama) hapusBaris_('Apresiasi', lama.id);
    else { simpanBaris_('Apresiasi', { id: Utilities.getUuid(), ent: e, ref_id: id, jenis: jenis, penulis: u.email, dibuat: new Date(), diubah: new Date(), is_demo: false }); aktif = true; }
  });
  delete MEMO.__stat;
  const n = semua_('Apresiasi').filter(function (r) { return r.ent === e && r.ref_id === id && r.jenis === jenis; }).length;
  if (aktif && pemilik && pemilik !== u.email) {
    const judul = it.judul || it.posisi || it.nama || (ent === 'Cerita' ? 'cerita Anda' : 'informasi Anda');
    if (ent === 'Cerita') notif_(pemilik, 'bermanfaat', u.nama.split(' ')[0] + ' menyukai cerita Anda ❤️', it.teks ? '"' + String(it.teks).slice(0, 80) + '"' : 'Foto cerita Anda disukai warga.', '#/cerita/' + id, 'apr:C' + id + ':' + tgl_(new Date()));
    else notif_(pemilik, jenis, jenis === 'terimakasih' ? u.nama.split(' ')[0] + ' berterima kasih untuk "' + judul + '"' : 'Warga merasa "' + judul + '" bermanfaat',
      jenis === 'terimakasih' ? 'Informasi yang Anda bagikan benar-benar membantu.' : 'Sudah ' + n + ' warga menandai informasi Anda bermanfaat.', tautanIsi_(ent, id), 'apr:' + jenis + ':' + e + id + ':' + tgl_(new Date()));
    cekLencana_(pemilik);
  }
  bump_();
  return ok_({ aktif: aktif, jumlah: n, jenis: jenis });
}
function aksiApresiasiSaya_(d, u) {
  return ok_({ daftar: semua_('Apresiasi').filter(function (r) { return r.penulis === u.email; }).map(function (r) { return r.ent + ':' + r.ref_id + ':' + r.jenis; }) });
}

// ---------- lencana ----------
function lencanaPeta_() {
  if (MEMO.__lv) return MEMO.__lv;
  const st = statPeta_(), m = {};
  KONTRIBUSI.forEach(function (k) {
    const kode = ENT_KODE[k[0]];
    semua_(k[0]).forEach(function (r) {
      const email = r[k[1]]; if (!email) return;
      const x = m[email] = m[email] || { tayang: 0, menunggu: 0, apresiasi: 0, dilihat: 0, dibagikan: 0, b: 0, t: 0 };
      if (r.status === 'tayang' || r.status === 'selesai') {
        x.tayang++;
        const s = st[kode + ':' + r.id] || {};
        x.dilihat += s.v || 0; x.dibagikan += s.s || 0; x.b += s.b || 0; x.t += s.t || 0; x.apresiasi += (s.b || 0) + (s.t || 0);
      } else if (r.status === 'menunggu') x.menunggu++;
    });
  });
  Object.keys(m).forEach(function (e) { m[e].lv = levelLencana_(m[e]); });
  MEMO.__lv = m; return m;
}
function levelLencana_(x) { let lv = 0; LENCANA.forEach(function (l) { if (x.tayang >= l.tayang && x.apresiasi >= l.apresiasi && x.dilihat >= l.dilihat) lv = l.lv; }); return lv; }
function cekLencana_(email) {
  delete MEMO.__lv; delete MEMO.__stat;
  const u = cariUser_(email); if (!u) return;
  const x = lencanaPeta_()[email]; const lv = x ? x.lv : 0;
  if (lv > (Number(u.lencana) || 0)) {
    simpanBaris_('Users', { id: u.id, lencana: lv });
    delete MEMO.Users; delete MEMO.__peta;
    const L = LENCANA[lv - 1];
    notif_(email, 'lencana', 'Lencana baru: ' + L.nama + ' 🎉', 'Terima kasih! Kontribusi Anda membantu warga Nabire. Lihat lencana Anda di Kontribusi Saya.', '#/kontribusi', 'lencana:' + lv);
  }
}

function aksiKontribusiSaya_(d, u) {
  const st = statPeta_(), lv = lencanaPeta_()[u.email] || { tayang: 0, menunggu: 0, apresiasi: 0, dilihat: 0, dibagikan: 0, b: 0, t: 0, lv: 0 };
  const isi = [];
  KONTRIBUSI.forEach(function (k) {
    const kode = ENT_KODE[k[0]];
    semua_(k[0]).filter(function (r) { return r[k[1]] === u.email; }).forEach(function (r) {
      const s = st[kode + ':' + r.id] || {};
      isi.push({ e: kode, id: r.id, judul: r[k[2]], sub: r.url || r.perusahaan || r.penggalang || '', kategori: r.kategori || '', status: r.status, alasan: r.alasan || '', terverifikasi: !!r.terverifikasi,
        dibuat: r.dibuat, v: s.v || 0, s: s.s || 0, b: s.b || 0, t: s.t || 0, klik: Number(r.klik) || 0 });
    });
  });
  isi.sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); });
  const ikut = pengikutPeta_();
  const sebelum = LENCANA[lv.lv - 1] || null, berikut = LENCANA[lv.lv] || null;
  return ok_({ ringkas: { tayang: lv.tayang, menunggu: lv.menunggu, ditolak: isi.filter(function (x) { return x.status === 'ditolak'; }).length, dilihat: lv.dilihat, dibagikan: lv.dibagikan, bermanfaat: lv.b, terimakasih: lv.t, apresiasi: lv.apresiasi, pengikut: ikut['warga:' + u.id] || 0, klik: isi.reduce(function (n, x) { return n + (x.status === 'tayang' ? x.klik : 0); }, 0) },
    lencana: { lv: lv.lv, nama: sebelum ? sebelum.nama : '', berikut: berikut }, syarat: LENCANA, isi: isi });
}

/** Profil publik kontributor (tanpa email/WA). Isi khusus warga hanya dikirim sebagai id. */
function profilWarga_(id) {
  id = String(id || '').slice(0, 60);
  const sl = id.toLowerCase();
  const u = semua_('Users').filter(function (x) { return (x.id === id || (x.slug && String(x.slug).toLowerCase() === sl && proAktif_(x))) && x.status !== 'dibisukan'; })[0];
  if (!u) return gagal_('Profil tidak ditemukan.');
  const lv = lencanaPeta_()[u.email] || { tayang: 0, apresiasi: 0, dilihat: 0, lv: 0 };
  const ikut = pengikutPeta_();
  const isi = {};
  KONTRIBUSI.forEach(function (k) { isi[ENT_KODE[k[0]]] = semua_(k[0]).filter(function (r) { return r[k[1]] === u.email && (r.status === 'tayang' || r.status === 'selesai'); }).map(function (r) { return r.id; }); });
  return ok_({ uid: u.id, nama: u.nama, foto: u.foto, distrik: u.distrik, admin: PERINGKAT[u.peran] >= 3, sejak: u.dibuat, lv: lv.lv, pro: proAktif_(u), slug: proAktif_(u) ? (u.slug || '') : '',
    ringkas: { tayang: lv.tayang, apresiasi: lv.apresiasi, dilihat: lv.dilihat, pengikut: ikut['warga:' + u.id] || 0 }, isi: isi,
    lapak: semua_('Lapak').filter(function (l) { return l.pemilik === u.email && l.status === 'aktif'; }).map(function (l) { return l.id; }) });
}

// ---------- notifikasi dalam aplikasi ----------
function notif_(email, jenis, judul, isi, tautan, kunci) {
  if (!email) return;
  try {
    const lama = kunci ? semua_('Notif').filter(function (r) { return r.untuk === email && r.kunci === kunci; })[0] : null;
    if (lama) { simpanBaris_('Notif', { id: lama.id, judul: judul, isi: isi, jumlah: (Number(lama.jumlah) || 1) + 1, dibaca: false, diubah: new Date() }); return; }
    simpanBaris_('Notif', { id: Utilities.getUuid(), untuk: email, jenis: jenis, judul: teks_(judul, 160), isi: teks_(isi, 300), tautan: String(tautan || '').slice(0, 200), kunci: kunci || '', jumlah: 1, dibaca: false, dibuat: new Date(), diubah: new Date(), is_demo: false });
  } catch (e) { console.warn('notif gagal', e); }
}
function aksiNotifSaya_(d, u) {
  const semua = semua_('Notif').filter(function (r) { return r.untuk === u.email; }).sort(function (a, b) { return String(b.diubah || b.dibuat).localeCompare(String(a.diubah || a.dibuat)); });
  const belum = semua.filter(function (r) { return !r.dibaca; }).length;
  if (d.ringkas) return ok_({ belum: belum });
  return ok_({ belum: belum, daftar: semua.slice(0, 60).map(function (r) { return { id: r.id, jenis: r.jenis, judul: r.judul, isi: r.isi, tautan: r.tautan, jumlah: Number(r.jumlah) || 1, dibaca: !!r.dibaca, waktu: r.diubah || r.dibuat }; }) });
}
function aksiNotifBaca_(d, u) {
  denganKunci_(function () {
    semua_('Notif').filter(function (r) { return r.untuk === u.email && !r.dibaca && (d.semua || r.id === d.id); }).forEach(function (r) { simpanBaris_('Notif', { id: r.id, dibaca: true }); });
  });
  return ok_();
}

// ---------- ikuti (lapak & warga kontributor) ----------
function pengikutPeta_() {
  if (MEMO.__ikut) return MEMO.__ikut;
  const m = {}; semua_('Ikuti').forEach(function (r) { const k = r.jenis + ':' + r.ref_id; m[k] = (m[k] || 0) + 1; });
  MEMO.__ikut = m; return m;
}
function aksiIkuti_(d, u) {
  const jenis = d.jenis === 'warga' ? 'warga' : 'lapak', id = String(d.id || '').slice(0, 60);
  let target = null, pemilik = '', nama = '';
  if (jenis === 'lapak') { target = semua_('Lapak').filter(function (l) { return l.id === id && l.status === 'aktif'; })[0]; if (target) { pemilik = target.pemilik; nama = target.nama; } }
  else { target = semua_('Users').filter(function (x) { return x.id === id; })[0]; if (target) { pemilik = target.email; nama = target.nama; } }
  if (!target) return gagal_('Tidak ditemukan.');
  if (pemilik === u.email) return gagal_(jenis === 'lapak' ? 'Ini lapak Anda sendiri.' : 'Ini profil Anda sendiri.');
  let aktif = false;
  denganKunci_(function () {
    const lama = semua_('Ikuti').filter(function (r) { return r.pengikut === u.email && r.jenis === jenis && r.ref_id === id; })[0];
    if (lama) hapusBaris_('Ikuti', lama.id);
    else { simpanBaris_('Ikuti', { id: Utilities.getUuid(), pengikut: u.email, jenis: jenis, ref_id: id, dibuat: new Date(), diubah: new Date(), is_demo: false }); aktif = true; }
  });
  delete MEMO.__ikut;
  const n = pengikutPeta_()[jenis + ':' + id] || 0;
  if (aktif) notif_(pemilik, 'ikuti', u.nama.split(' ')[0] + ' mulai mengikuti ' + (jenis === 'lapak' ? 'lapak ' + nama : 'Anda'), 'Sekarang ada ' + n + ' pengikut. Info baru Anda akan dikabarkan kepada mereka.', jenis === 'lapak' ? '#/lapak/' + id : '#/kontribusi', 'ikut:' + jenis + id + ':' + tgl_(new Date()));
  if (jenis === 'lapak') bump_();
  return ok_({ aktif: aktif, jumlah: n });
}
function aksiIkutiSaya_(d, u) {
  const r = semua_('Ikuti').filter(function (x) { return x.pengikut === u.email; });
  return ok_({ lapak: r.filter(function (x) { return x.jenis === 'lapak'; }).map(function (x) { return x.ref_id; }), warga: r.filter(function (x) { return x.jenis === 'warga'; }).map(function (x) { return x.ref_id; }) });
}
/** Kabari pengikut (maks. 300) tentang isi baru. */
function kabariPengikut_(jenis, id, judul, isi, tautan, kecuali) {
  if (!id) return;
  const p = semua_('Ikuti').filter(function (r) { return r.jenis === jenis && r.ref_id === id && r.pengikut !== kecuali; }).slice(0, 300);
  if (!p.length) return;
  const kini = new Date();
  tambahBanyak_('Notif', p.map(function (r) { return { id: Utilities.getUuid(), untuk: r.pengikut, jenis: 'diikuti', judul: teks_(judul, 160), isi: teks_(isi, 300), tautan: tautan, kunci: '', jumlah: 1, dibaca: false, dibuat: kini, diubah: kini, is_demo: false }; }));
}
function tautanIsi_(ent, id) {
  return ({ Kehilangan: '#/kehilangan/d/' + id, Links: '#/direktori/l/' + id, Berita: '#/info/berita/' + id, Loker: '#/info/loker/' + id, Donasi: '#/donasi/' + id, Pengumuman: '#/info/pengumuman/' + id, Produk: '#/produk/' + id, Lapak: '#/lapak/' + id, Topik: '#/forum/' + id })[ent] || '#/kontribusi';
}


// ═════════════════════ v1.8: CEK LOKASI TAMU & CERITA 24 JAM ═════════════════════
/** Cek lokasi tanpa akun: bila di wilayah Nabire, beri token bertanda tangan (berlaku lolos_hari) untuk membuka layanan khusus. */
function aksiLokasiCek_(b) {
  const lat = Number(b.lat), lng = Number(b.lng), akurasi = Number(b.akurasi) || 0;
  const perangkat = String(b.perangkat || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (!isFinite(lat) || !isFinite(lng) || perangkat.length < 8) return gagal_('Lokasi tidak terbaca.');
  if (akurasi > 5000) return gagal_('Lokasi kurang akurat. Nyalakan GPS lalu coba lagi.');
  if (!dalamWilayah_(lat, lng)) return gagal_('Lokasi Anda terbaca di luar Kabupaten Nabire.', 'LUAR');
  const sampai = Date.now() + (Number(setelan_('lolos_hari')) || 30) * 864e5;
  const isi = 'tw|' + perangkat + '|' + sampai;
  return ok_({ tw: perangkat + '.' + sampai + '.' + ttd_(isi), sampai: sampai });
}
function tokenWilayahSah_(tw) {
  const b = String(tw || '').split('.');
  if (b.length !== 3 || !/^[\w-]{8,40}$/.test(b[0])) return false;
  const sampai = Number(b[1]); if (!(sampai > Date.now())) return false;
  return ttd_('tw|' + b[0] + '|' + sampai) === b[2];
}

const WARNA_CERITA = ['biru', 'hijau', 'ungu', 'oranye', 'merah', 'teal', 'gelap'];
function ceritaPublik_(orang) {
  if (setelan_('cerita_aktif') !== 'on') return [];
  const batas = Date.now() - 864e5;
  return semua_('Cerita').filter(function (r) { return r.status === 'tayang' && new Date(r.dibuat).getTime() > batas; })
    .sort(function (a, b) { return String(a.dibuat).localeCompare(String(b.dibuat)); })
    .slice(-300).map(function (r) { return { id: r.id, jenis: r.jenis, gambar: r.gambar, teks: r.teks, warna: r.warna, dibuat: r.dibuat, oleh: orang(r.penulis) }; });
}
function aksiCeritaBuat_(d, u) {
  if (setelan_('cerita_aktif') !== 'on') return gagal_('Fitur cerita sedang dimatikan admin.');
  if (!batasHarian_(u.email, 'cerita', 10)) return gagal_('Batas 10 cerita per hari sudah tercapai.');
  const gambar = url_(d.gambar), teks = teks_(d.teks, 300);
  const jenis = gambar ? 'foto' : 'teks';
  if (jenis === 'teks' && teks.length < 2) return gagal_('Tulis isi cerita atau pilih foto.');
  const r = { id: Utilities.getUuid(), penulis: u.email, jenis: jenis, gambar: gambar, teks: teks, warna: WARNA_CERITA.indexOf(d.warna) >= 0 ? d.warna : 'biru', status: 'tayang', dibuat: new Date(), diubah: new Date(), is_demo: false };
  denganKunci_(function () { simpanBaris_('Cerita', r); });
  bump_();
  kabariPengikut_('warga', u.id, u.nama.split(' ')[0] + ' membagikan cerita baru', teks ? teks.slice(0, 120) : 'Foto baru · lihat sebelum hilang dalam 24 jam', '#/cerita/' + r.id, u.email);
  return ok_({ id: r.id }, 'Cerita dibagikan. Tampil selama 24 jam.');
}

// ───────────────────────── v1.9 AKUN PRO ─────────────────────────
/** Akun PRO aktif? pro_sampai = 'selamanya' atau tanggal (≥ hari ini). */
function proAktif_(u) {
  if (!u || !u.pro_sampai) return false;
  if (String(u.pro_sampai) === 'selamanya') return true;
  const t = new Date(u.pro_sampai); return !isNaN(t) && tgl_(t) >= tgl_(new Date());
}
function batasProduk_(u) { const pro = proAktif_(u); return Math.max(1, Number(setelan_(pro ? 'batas_produk_pro' : 'batas_produk_biasa')) || (pro ? 100 : 10)); }
const SLUG_TERLARANG = ['admin', 'superadmin', 'api', 'lapak', 'warga', 'umkm', 'pro', 'akun', 'masuk', 'daftar', 'link', 'nabire', 'linknabire', 'help', 'bantuan', 'resmi', 'official', 'polisi', 'pemda'];
/** '' = kosong (hapus), null = tidak valid. */
function slugValid_(v) {
  v = String(v == null ? '' : v).trim().toLowerCase();
  if (!v) return '';
  if (!/^[a-z0-9][a-z0-9_.-]{2,29}$/.test(v) || /[_.-]$/.test(v) || SLUG_TERLARANG.indexOf(v) >= 0) return null;
  return v;
}
const SOSMED_JENIS = ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'whatsapp', 'telegram', 'shopee', 'tokopedia', 'website'];
const BAGIAN_LAPAK = ['tentang', 'sosmed', 'produk', 'peta'];
/** Bersihkan pengaturan tampilan lapak PRO. */
function gayaBersih_(g) {
  if (!g || typeof g !== 'object') return null;
  const o = {};
  if (/^#[0-9a-fA-F]{6}$/.test(g.warna || '')) o.warna = g.warna;
  o.sosmed = (Array.isArray(g.sosmed) ? g.sosmed : []).slice(0, 12).map(function (x) {
    if (!x) return null;
    const j = SOSMED_JENIS.indexOf(x.j) >= 0 ? x.j : 'website';
    const u = j === 'whatsapp' && !/^https:/.test(String(x.u || '')) ? (wa_(x.u) ? 'https://wa.me/' + wa_(x.u) : '') : url_(x.u);
    return u ? { j: j, u: u, t: teks_(x.t, 40) } : null;
  }).filter(Boolean);
  const peta = g.peta && typeof g.peta === 'object' ? g.peta : {};
  const q = teks_(peta.q, 300);
  let em = String(peta.embed || '').trim();
  const m = /src="([^"]+)"/.exec(em); if (m) em = m[1];
  em = /^https:\/\/www\.google\.com\/maps\/embed\?pb=[\w!.%:+-]{10,3000}$/.test(em) ? em : '';
  o.peta = { on: !!peta.on && !!(q || em), q: q, embed: em };
  const urut = (Array.isArray(g.urut) ? g.urut : []).filter(function (b, i, a) { return BAGIAN_LAPAK.indexOf(b) >= 0 && a.indexOf(b) === i; });
  BAGIAN_LAPAK.forEach(function (b) { if (urut.indexOf(b) < 0) urut.push(b); });
  o.urut = urut;
  o.mati = (Array.isArray(g.mati) ? g.mati : []).filter(function (b, i, a) { return BAGIAN_LAPAK.indexOf(b) >= 0 && b !== 'produk' && a.indexOf(b) === i; });
  o.cari = g.cari !== false; o.filter = g.filter !== false;
  o.tampil = ['kotak', 'daftar', 'besar'].indexOf(g.tampil) >= 0 ? g.tampil : 'kotak';
  return o;
}
function pemintaPro_(email) { return semua_('ProMinta').filter(function (r) { return r.email === email; }).sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); })[0] || null; }
function jumlahPro_() { return semua_('Users').filter(proAktif_).length; }
function aksiProSaya_(d, u) {
  const lapak = semua_('Lapak').filter(function (r) { return r.pemilik === u.email; })[0] || null;
  const m = pemintaPro_(u.email), kuota = Number(setelan_('pro_kuota')) || 0;
  return ok_({
    pro: proAktif_(u), pro_sampai: u.pro_sampai ? (String(u.pro_sampai) === 'selamanya' ? 'selamanya' : tgl_(new Date(u.pro_sampai))) : '', slug: u.slug || '', uid: u.id,
    lapak: lapak ? { id: lapak.id, nama: lapak.nama, logo: lapak.logo, slug: lapak.slug || '', sampul: lapak.sampul || '', gaya: gayaBersih_(jsonAman_(lapak.gaya, {})) || gayaBersih_({}) } : null,
    permintaan: m ? { id: m.id, status: m.status, dibuat: m.dibuat, catatan: m.catatan } : null,
    produk: semua_('Produk').filter(function (r) { return r.pemilik === u.email; }).length, batas: batasProduk_(u),
    sisa_kuota: kuota ? Math.max(0, kuota - jumlahPro_()) : null
  });
}
function aksiProMinta_(d, u) {
  if (setelan_('pro_aktif') === 'off') return gagal_('Fitur akun PRO sedang tidak dibuka.');
  if (proAktif_(u)) return gagal_('Akun Anda sudah PRO.');
  const m = pemintaPro_(u.email);
  if (m && m.status === 'menunggu') return ok_({ id: m.id, ada: true }, 'Permintaan Anda sudah tercatat. Tunggu admin memeriksa pembayaran.');
  if (!batasHarian_(u.email, 'promint', 3)) return gagal_('Coba lagi besok ya.');
  const r = { id: Utilities.getUuid(), email: u.email, nama: u.nama, catatan: teks_(d.catatan, 300), status: 'menunggu', diproses_oleh: '', hari: '', dibuat: new Date(), diubah: new Date() };
  denganKunci_(function () { simpanBaris_('ProMinta', r); });
  semua_('Users').filter(function (x) { return x.peran === 'superadmin'; }).forEach(function (a) { notif_(a.email, 'pro', 'Permintaan akun PRO', u.nama + ' meminta akun PRO. Periksa pembayaran lalu aktifkan di Dasbor → Akun PRO.', '#/akun', 'pro:' + tgl_(new Date())); });
  return ok_({ id: r.id }, 'Permintaan terkirim. Kirim bukti bayar lewat WhatsApp agar cepat diaktifkan.');
}
function aksiProSimpan_(d, u) {
  if (!proAktif_(u)) return gagal_('Fitur ini khusus akun PRO.', 'BATAS_PRO');
  const lapak = semua_('Lapak').filter(function (r) { return r.pemilik === u.email; })[0] || null;
  const ubahU = {}, ubahL = {};
  if (d.slug_warga !== undefined) {
    const sw = slugValid_(d.slug_warga);
    if (sw === null) return gagal_('Link profil: 3–30 huruf kecil/angka, boleh - _ . di tengah, dan bukan kata khusus.');
    if (sw && semua_('Users').some(function (x) { return x.email !== u.email && String(x.slug || '').toLowerCase() === sw; })) return gagal_('Link profil "' + sw + '" sudah dipakai warga lain.');
    ubahU.slug = sw;
  }
  if (lapak) {
    if (d.slug_lapak !== undefined) {
      const sl = slugValid_(d.slug_lapak);
      if (sl === null) return gagal_('Link lapak: 3–30 huruf kecil/angka, boleh - _ . di tengah, dan bukan kata khusus.');
      if (sl && semua_('Lapak').some(function (x) { return x.id !== lapak.id && String(x.slug || '').toLowerCase() === sl; })) return gagal_('Link lapak "' + sl + '" sudah dipakai lapak lain.');
      ubahL.slug = sl;
    }
    if (d.sampul !== undefined) ubahL.sampul = url_(d.sampul);
    if (d.gaya !== undefined) ubahL.gaya = JSON.stringify(gayaBersih_(d.gaya) || {});
  } else if (d.slug_lapak || d.sampul || d.gaya) return gagal_('Buka lapak dulu untuk mengatur tampilan lapak.');
  denganKunci_(function () {
    if (Object.keys(ubahU).length) { ubahU.id = u.id; simpanBaris_('Users', ubahU); }
    if (lapak && Object.keys(ubahL).length) { ubahL.id = lapak.id; ubahL.diubah = new Date(); simpanBaris_('Lapak', ubahL); }
  });
  delete MEMO.__peta; bump_();
  return ok_({ slug_warga: ubahU.slug, slug_lapak: ubahL.slug }, 'Tampilan PRO disimpan.');
}
/** Superadmin: daftar permintaan & akun PRO, aktifkan / tolak / cabut. */
function admPro_(d, admin) {
  const aksi = d.aksi || 'daftar';
  if (aksi === 'daftar') {
    const peta = petaUser_();
    return ok_({
      permintaan: semua_('ProMinta').sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).slice(0, 200).map(function (r) {
        const x = peta[r.email] || {}; return { id: r.id, email: r.email, nama: x.nama || r.nama, wa: x.wa || '', foto: x.foto || '', catatan: r.catatan, status: r.status, dibuat: r.dibuat, hari: r.hari };
      }),
      pro: semua_('Users').filter(function (x) { return !!x.pro_sampai; }).map(function (x) { return { id: x.id, email: x.email, nama: x.nama, foto: x.foto, wa: x.wa, pro_sampai: String(x.pro_sampai) === 'selamanya' ? 'selamanya' : tgl_(new Date(x.pro_sampai)), aktif: proAktif_(x), slug: x.slug || '' }; }),
      hari: Number(setelan_('pro_hari')) || 0
    });
  }
  const minta = d.id ? cariId_('ProMinta', d.id) : null;
  const target = d.email ? cariUser_(String(d.email).toLowerCase(), true) : (minta ? cariUser_(minta.email, true) : null);
  if (!target) return gagal_('Akun tidak ditemukan.');
  if (aksi === 'aktifkan') {
    const hari = d.hari === 'selamanya' ? 0 : Math.max(0, Math.min(3650, Math.round(Number(d.hari == null || d.hari === '' ? setelan_('pro_hari') : d.hari) || 0)));
    let sampai = 'selamanya';
    if (hari) { const dasar = proAktif_(target) && String(target.pro_sampai) !== 'selamanya' ? new Date(target.pro_sampai) : new Date(); dasar.setDate(dasar.getDate() + hari); sampai = tgl_(dasar); }
    denganKunci_(function () {
      simpanBaris_('Users', { id: target.id, pro_sampai: sampai });
      semua_('ProMinta').filter(function (r) { return r.email === target.email && r.status === 'menunggu'; }).forEach(function (r) { simpanBaris_('ProMinta', { id: r.id, status: 'disetujui', diproses_oleh: admin.email, hari: hari || 'selamanya', diubah: new Date() }); });
    });
    notif_(target.email, 'pro', 'Akun PRO aktif ✔', 'Selamat! Akun Anda sekarang PRO' + (sampai === 'selamanya' ? '.' : ' sampai ' + sampai + '.') + ' Atur tampilan lapak di Dasbor PRO.', '#/pro/atur');
    catat_(admin.email, 'pro_aktifkan', target.email + ' → ' + sampai);
    delete MEMO.__peta; bump_();
    return ok_({ pro_sampai: sampai }, 'Akun PRO ' + target.nama + ' aktif' + (sampai === 'selamanya' ? ' selamanya.' : ' sampai ' + sampai + '.'));
  }
  if (aksi === 'tolak') {
    if (!minta) return gagal_('Permintaan tidak ditemukan.');
    denganKunci_(function () { simpanBaris_('ProMinta', { id: minta.id, status: 'ditolak', diproses_oleh: admin.email, diubah: new Date() }); });
    notif_(target.email, 'pro', 'Permintaan PRO belum disetujui', teks_(d.alasan, 200) || 'Pembayaran belum kami terima. Hubungi admin bila sudah membayar.', '#/pro');
    catat_(admin.email, 'pro_tolak', target.email);
    return ok_(null, 'Permintaan ditolak.');
  }
  if (aksi === 'cabut') {
    denganKunci_(function () { simpanBaris_('Users', { id: target.id, pro_sampai: '' }); });
    catat_(admin.email, 'pro_cabut', target.email);
    delete MEMO.__peta; bump_();
    return ok_(null, 'Akun PRO ' + target.nama + ' dicabut.');
  }
  return gagal_('Aksi tidak dikenal.');
}

// ───────────────────────── v1.10 PUSAT INFORMASI KEHILANGAN & TEMUAN ─────────────────────────
const JENIS_KH = { barang_hilang: 'Barang Hilang', barang_temuan: 'Barang Ditemukan', orang_hilang: 'Orang Hilang', orang_temuan: 'Orang Ditemukan' };
const KATEGORI_KH = {
  barang: ['HP & Elektronik', 'Dompet & Tas', 'Dokumen & Kartu', 'Kunci', 'Kendaraan', 'Perhiasan', 'Hewan Peliharaan', 'Lainnya'],
  orang: ['Anak', 'Remaja', 'Dewasa', 'Lansia']
};
const HUBUNGAN_KH = ['Keluarga', 'Wali', 'Pihak berwenang', 'Penemu / saksi'];
const STATUS_KH_PUBLIK = ['tayang', 'ditemukan', 'selesai'];
/** Sembunyikan data pribadi sensitif yang tidak boleh tayang (NIK/KK 16 digit, nomor identitas). */
function samarkanKh_(t) {
  return String(t || '').replace(/\b\d{16}\b/g, '[nomor identitas disembunyikan]')
    .replace(/\b(NIK|No\.?\s*KK|Nomor\s+KTP|No\.?\s*KTP)\s*[:.]?\s*[\d .-]{8,}/gi, '$1 [disembunyikan]');
}
function khAktif_() { return setelan_('kehilangan_aktif') !== 'off'; }
function khPublik_(r, orang) {
  const anakTanpaIzin = /^orang_/.test(r.jenis) && Number(r.usia) > 0 && Number(r.usia) < 18 && !(r.izin_foto === true || r.izin_foto === 'TRUE');
  return { id: r.id, jenis: r.jenis, judul: r.judul, kategori: r.kategori, tanggal: r.tanggal ? String(r.tanggal).slice(0, 10) : '', lokasi: r.lokasi, deskripsi: r.deskripsi,
    foto1: anakTanpaIzin ? '' : r.foto1, foto2: anakTanpaIzin ? '' : r.foto2, foto3: anakTanpaIzin ? '' : r.foto3,
    wa: r.wa, nama_kontak: r.nama_kontak, hubungan: r.hubungan, usia: r.usia === '' || r.usia == null ? '' : Number(r.usia), status: r.status, topik_id: r.topik_id || '',
    dibuat: r.dibuat, diubah: r.diubah, oleh: orang ? orang(r.penulis) : undefined };
}
/** Daftar publik: yang aktif + yang sudah ditemukan/selesai 30 hari terakhir (maks. 150). */
function khDaftarPublik_(orang) {
  if (!khAktif_()) return [];
  const batas = iso_(new Date(Date.now() - 30 * 864e5));
  return semua_('Kehilangan').filter(function (r) { return STATUS_KH_PUBLIK.indexOf(r.status) >= 0 && (r.status === 'tayang' || String(r.diubah || r.dibuat) >= batas); })
    .sort(function (a, b) { return (a.status === 'tayang' ? 0 : 1) - (b.status === 'tayang' ? 0 : 1) || String(b.dibuat).localeCompare(String(a.dibuat)); })
    .slice(0, 150).map(function (r) { return khPublik_(r, orang); });
}
function labelStatusKh_(r) {
  const temuan = /_temuan$/.test(r.jenis);
  return r.status === 'selesai' ? 'SELESAI' : r.status === 'ditemukan' ? (temuan ? 'SUDAH DIKEMBALIKAN' : 'DITEMUKAN') : (temuan ? 'DITEMUKAN' : 'DICARI');
}
function aksiKehilanganKirim_(d, u) {
  if (!khAktif_()) return gagal_('Pusat Informasi Kehilangan sedang dinonaktifkan admin.');
  if (d.setuju !== true) return gagal_('Centang pernyataan bahwa laporan ini benar dan menjadi tanggung jawab Anda.');
  const jenis = JENIS_KH[d.jenis] ? d.jenis : '';
  if (!jenis) return gagal_('Pilih jenis laporan.');
  const orangJ = /^orang_/.test(jenis);
  const judul = samarkanKh_(teks_(d.judul, 120)), deskripsi = samarkanKh_(teks_(d.deskripsi, 2000)), lokasi = samarkanKh_(teks_(d.lokasi, 120));
  if (judul.length < 5) return gagal_('Judul minimal 5 huruf, mis. "HP Samsung A15 hitam".');
  if (deskripsi.length < 20) return gagal_('Tulis ciri-ciri dan kronologi minimal 20 huruf.');
  const kat = (KATEGORI_KH[orangJ ? 'orang' : 'barang']).indexOf(d.kategori) >= 0 ? d.kategori : '';
  if (!kat) return gagal_('Pilih kategori.');
  const tgl = tglValid_(d.tanggal);
  if (!tgl) return gagal_('Isi tanggal kejadian.');
  if (tgl > tgl_(new Date())) return gagal_('Tanggal kejadian tidak boleh di masa depan.');
  if (!lokasi) return gagal_('Isi perkiraan lokasi (area umum, bukan alamat rumah).');
  const wa = wa_(d.wa);
  if (!wa) return gagal_('Nomor WhatsApp yang bisa dihubungi wajib diisi.');
  const hubungan = HUBUNGAN_KH.indexOf(d.hubungan) >= 0 ? d.hubungan : '';
  let usia = d.usia === '' || d.usia == null ? '' : Math.round(Number(d.usia));
  if (usia !== '' && !(usia >= 0 && usia <= 120)) usia = '';
  const foto = [d.foto1, d.foto2, d.foto3].map(url_).filter(Boolean).slice(0, 3);
  const izin = d.izin_foto === true;
  if (orangJ) {
    if (!hubungan) return gagal_('Pilih hubungan Anda dengan orang tersebut.');
    if (d.konfirmasi !== true) return gagal_('Laporan orang hilang/ditemukan wajib dikonfirmasi keluarga atau pihak berwenang.');
    if (usia !== '' && usia < 18 && foto.length && !izin) return gagal_('Foto anak hanya boleh diunggah dengan persetujuan orang tua/wali. Centang persetujuan atau hapus fotonya.');
  }
  if (!batasHarian_(u.email, 'kehilangan', 5)) return gagal_('Batas laporan hari ini sudah tercapai.');
  const langsung = PERINGKAT[u.peran] >= 3;
  const kini = new Date();
  const r = { id: Utilities.getUuid(), jenis: jenis, judul: judul, kategori: kat, tanggal: tgl, lokasi: lokasi, deskripsi: deskripsi,
    foto1: foto[0] || '', foto2: foto[1] || '', foto3: foto[2] || '', wa: wa, nama_kontak: teks_(d.nama_kontak, 80) || u.nama, hubungan: hubungan, usia: orangJ ? usia : '',
    izin_foto: orangJ ? izin : false, status: langsung ? 'tayang' : 'menunggu', penulis: u.email, topik_id: '', alasan: '', dibuat: kini, diubah: kini, is_demo: false };
  denganKunci_(function () { simpanBaris_('Kehilangan', r); });
  if (langsung) terbitkanKh_(r);
  bump_();
  if (!langsung) notifAdmin_('Laporan ' + JENIS_KH[jenis].toLowerCase() + ' menunggu diperiksa', u.nama + ' melaporkan "' + judul + '". Periksa kebenarannya di dasbor > Antrean > Kehilangan.');
  return ok_({ id: r.id, status: r.status }, langsung ? 'Laporan tayang.' : 'Terkirim. Admin memeriksa laporan sebelum dipublikasikan.');
}
/** Saat laporan tayang: buat topik diskusi di forum (sekali), saling tertaut. */
function terbitkanKh_(r) {
  if (r.topik_id || setelan_('kehilangan_forum') === 'off') return '';
  const kini = new Date(), label = labelStatusKh_(r);
  const isi = JENIS_KH[r.jenis] + ' · ' + r.kategori + '\n📅 ' + r.tanggal + '  📍 ' + r.lokasi + '\n\n' + String(r.deskripsi).slice(0, 600) +
    '\n\nPunya info? Tulis di komentar atau hubungi pelapor lewat halaman laporan.';
  const t = { id: Utilities.getUuid(), judul: '[' + label + '] ' + r.judul, isi: isi, kategori: 'kehilangan', penulis: r.penulis, jml_komentar: 0, jml_suka: 0, terakhir: kini, status: 'tayang',
    gambar: r.foto1 || '', kh_id: r.id, dibuat: kini, diubah: kini, is_demo: !!r.is_demo };
  denganKunci_(function () { simpanBaris_('Topik', t); simpanBaris_('Kehilangan', { id: r.id, topik_id: t.id }); });
  r.topik_id = t.id;
  return t.id;
}
/** Pelapor atau admin mengubah status: dicari (tayang) → ditemukan → selesai. */
function aksiKehilanganStatus_(d, u) {
  const r = cariId_('Kehilangan', d.id);
  if (!r) return gagal_('Laporan tidak ditemukan.');
  const admin = PERINGKAT[u.peran] >= 3;
  if (r.penulis !== u.email && !admin) return gagal_('Hanya pelapor atau admin yang bisa mengubah status.');
  if (STATUS_KH_PUBLIK.indexOf(r.status) < 0) return gagal_('Laporan belum dipublikasikan admin.');
  if (STATUS_KH_PUBLIK.indexOf(d.status) < 0) return gagal_('Status tidak valid.');
  denganKunci_(function () {
    simpanBaris_('Kehilangan', { id: r.id, status: d.status, diubah: new Date() });
    if (r.topik_id) {
      const t = cariId_('Topik', r.topik_id);
      if (t) simpanBaris_('Topik', { id: t.id, judul: String(t.judul).replace(/^\[[^\]]+\]\s*/, '[' + labelStatusKh_({ jenis: r.jenis, status: d.status }) + '] '), terakhir: new Date() });
    }
  });
  bump_();
  if (r.penulis !== u.email) notif_(r.penulis, 'kehilangan', 'Status laporan diperbarui', '"' + r.judul + '" sekarang: ' + labelStatusKh_({ jenis: r.jenis, status: d.status }) + '.', '#/kehilangan/d/' + r.id);
  return ok_({ status: d.status }, d.status === 'selesai' ? 'Laporan ditandai SELESAI. Terima kasih sudah mengabari warga.' : 'Status diperbarui.');
}
/** Migrasi v1.10: menu ubin + kategori forum "Kehilangan" (sekali saja, tidak memaksa bila admin menghapusnya nanti). */
function migrasiKehilangan_() {
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('MIGRASI_KH')) return;
  if (!semua_('Kategori').some(function (k) { return k.jenis === 'forum' && k.kode === 'kehilangan'; }))
    simpanBaris_('Kategori', { id: Utilities.getUuid(), kode: 'kehilangan', nama: 'Kehilangan & Temuan', ikon: 'search', jenis: 'forum', urutan: 999, aktif: true, dibuat: new Date(), diubah: new Date(), is_demo: false });
  const menu = jsonAman_(setelan_('menu_items'), null);
  if (Array.isArray(menu) && !menu.some(function (m) { return m && (m.id === 'm-hilang' || m.tujuan === '#/kehilangan'); })) {
    const i = menu.findIndex(function (m) { return m && m.id === 'm-donasi'; });
    menu.splice(i < 0 ? menu.length : i + 1, 0, MENU_BAWAAN.filter(function (m) { return m.id === 'm-hilang'; })[0]);
    setSetelan_('menu_items', JSON.stringify(menu));
  }
  p.setProperty('MIGRASI_KH', 'ya');
}

/**
 * LINK NABIRE — Data awal & data contoh
 * - Kategori, nomor darurat nasional, dan 46 link dari aplikasi lama = DATA AWAL (is_demo = FALSE, tidak ikut terhapus).
 * - Warga, lapak, produk, berita, loker, pengumuman, forum contoh = DATA CONTOH (is_demo = TRUE).
 *   Hapus dari dasbor (Pengaturan > Data contoh) atau editor: kosongkanDataContoh().
 */

const LINK_AWAL = [
  ["@nabire_update", "Update terkini Nabire di Instagram", "https://instagram.com/nabire_update", "instagram", false],
  ["@info_nabire", "Informasi seputar Nabire", "https://instagram.com/infonabire", "instagram", false],
  ["@kotabalinabire", "jual beli emas", "https://instagram.com/kotabalinabire", "instagram", false],
  ["@nabire_update", "Komunitas Nabire di Facebook", "https://facebook.com/nabire_update", "facebook", false],
  ["@info_nabire", "Berita Nabire di Facebook", "https://facebook.com/info_nabire", "facebook", false],
  ["@nabire_update", "Video seru Nabire di TikTok", "https://tiktok.com/@nabire_update", "tiktok", false],
  ["@info_nabire", "Konten informatif Nabire", "https://tiktok.com/@info_nabire", "tiktok", false],
  ["Nabire Update", "Info terkini seputar Nabire", "https://chat.whatsapp.com/DqQhiYup3TbA71VZkn9tfe?mode=ac_c", "whatsapp", false],
  ["Nabire Update 2", "Berita dan update Nabire", "https://chat.whatsapp.com/HCok99Fh2DL96LrzGbwUwv?mode=ac_c", "whatsapp", false],
  ["Nabire Update 3", "Diskusi komunitas Nabire", "https://chat.whatsapp.com/FVMHMQfNuiGHdx8RzLNXTK", "whatsapp", false],
  ["Toko Emas Kota Bali", "Jual beli emas di Nabire", "https://chat.whatsapp.com/G36NeIB0Vf855BJFHkopv8?mode=ac_c", "whatsapp", false],
  ["Jual Beli Nabire", "Grup jual beli barang di Nabire", "https://chat.whatsapp.com/ChrdpEQTsPwHztI4VB7Vbt", "whatsapp", false],
  ["Pasar Online Nabire", "Jual beli online di Nabire", "https://chat.whatsapp.com/Lnv7W7ZFbiY6Tc9CFjPpX4", "whatsapp", false],
  ["Lapak Murah Nabire", "Penawaran barang murah Nabire", "https://chat.whatsapp.com/C7Ikhg8LtzZ95DAOONXFQr?mode=ac_c", "whatsapp", false],
  ["Nabire Food Explorers", "Komunitas pecinta kuliner Nabire", "https://chat.whatsapp.com/IMANII6q5kC6N5gvTDmpcf", "whatsapp", false],
  ["Buka Lapak Nabire", "Jual beli barang lokal Nabire", "https://chat.whatsapp.com/IqJ7jzIEsfO5dynlcCX11G", "whatsapp", false],
  ["Barang Elektronik Nabire", "Jual beli elektronik di Nabire", "https://chat.whatsapp.com/JlNPS4V4r9B4YavESGKAqn", "whatsapp", false],
  ["Saluran Loker Nabire", "Info lowongan kerja Nabire", "https://whatsapp.com/channel/0029Vb4MRkO4tRrrUtQ3dO3V", "whatsapp", false],
  ["Jamur", "Jasa kurir Murah", "https://wa.me/6285255133323?text=Hallo%20Admin%20Jamur%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir 88", "Biar kami Yang Panas, anda di rumah saja rebahan", "https://wa.me/6285222221394?text=Hallo%20*@Kurir%2088*%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir Al-Hafizh", "On siang dan malam", "https://wa.me/6285322500792?text=Hallo%20*@KurirAl-hafizh*%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kuyang Express", "Melayani person, Cuaca bukan jadi halangan", "https://wa.me/6282346064140?text=Hallo%20Kuyang%20Express%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Fibra Kurir", "Gesit Dan Terpercaya", "https://wa.me/6282398772514?text=Hallo%20Fibra%20Kurir%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir Fatan", "Cepat, Tepat dan pastinya Aman", "https://wa.me/6282297463575?text=Hallo%20KurirFatan%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir Mas Jamal", "Melayani Antar jemput Makanan, Belanjaan dan Sayuran", "https://wa.me/6285344450093?text=Hallo%20Kurir%20Masjamal%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Haqi Express", "Jasa kurir & antar barang", "https://wa.me/6285264415722?text=Hallo%20Haqi%20Express%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir Balap", "Cepat, Tepat, dan Amanah", "https://wa.me/6285217753043?text=Hallo%20Kurir%20Balap%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Butik Kurir", "Ojek Online dan Delivery", "https://wa.me/6281252252345?text=Hallo%20Admin%0A%0AButik%20Kurir%20On/Close%20%3F", "kurir", true],
  ["Ndoro Nyai", "InsyaAllah Amanah", "https://wa.me/6282399442511?text=Hallo%20Ndoro%20Nyai%0A%0AKurir%20On/Close%20%3F", "kurir", false],
  ["Kurir KNH", "Kurir Nabire Hebat", "https://wa.me/6282110070481?text=Hallo%20Admin%20KNH%0A%0AKurir%20On/Close%20%3F", "kurir", true],
  ["Nabire Kreatif", "Platform kreatif Nabire", "https://www.nabirekreatif.com", "web", false],
  ["Info Nabire", "Sumber informasi Nabire", "https://www.infonabire.com", "web", false],
  ["Nabire Net", "Jaringan informasi Nabire", "https://www.nabire.net", "web", false],
  ["Nabire News", "Berita terbaru Nabire", "https://www.nabirenews.com", "web", false],
  ["Kota Bali Nabire", "Toko EMAS KOTA BALI NABIRE", "https://www.kotabalinabire.com", "web", false],
  ["Portal Nabire Tv", "Nobar bersama warga nabire di Portal Nabire Tv", "https://www.nabirekreatif.com/p/portal-nabiretv.html", "web", false],
  ["Nabire Update", "Channel YouTube update Nabire", "https://youtube.com/@nabire_update", "youtube", false],
  ["Info Nabire", "Video informasi Nabire", "https://youtube.com/@info_nabire", "youtube", false],
  ["Nabire Community Bio", "Bio link komunitas Nabire", "https://linktr.ee/nabirecommunity", "bio", false],
  ["Pos Oyehe", "Pos keamanan Oyehe", "tel:+6282335509419", "keamanan", false],
  ["Pos Kalibobo", "Pos keamanan Kalibobo", "tel:+628114872216", "keamanan", true],
  ["Pos Karang tumaritis", "Pos keamanan karang tumaritis", "tel:+628114872214", "keamanan", false],
  ["Pos Jayanti", "Pos keamanan Jayanti", "tel:+628114872215", "keamanan", false],
  ["Pos samabusa", "Pos keamanan samabusa", "tel:+628114872217", "keamanan", false],
  ["Pos Siaga Damkar PPT", "Pos Siaga Dampkar PPT", "tel:+6282198550001", "keamanan", false],
  ["Kontak Admin Nabire", "Hubungi admin untuk info lebih lanjut", "tel:+6281514144442", "kontak", false]
];

const KATEGORI_AWAL = [
  // [kode, nama, ikon, jenis]
  ['kontak', 'Kontak Penting', 'phone', 'link'], ['keamanan', 'Keamanan', 'shield', 'link'], ['whatsapp', 'Grup WA', 'whatsapp', 'link'],
  ['kurir', 'Kurir & Ojek', 'bike', 'link'], ['pemerintahan', 'Pemerintahan', 'landmark', 'link'], ['kesehatan', 'Kesehatan', 'heart', 'link'],
  ['pendidikan', 'Pendidikan', 'book', 'link'], ['transportasi', 'Transportasi', 'ship', 'link'], ['web', 'Website', 'globe', 'link'],
  ['instagram', 'Instagram', 'instagram', 'link'], ['facebook', 'Facebook', 'facebook', 'link'], ['tiktok', 'TikTok', 'tiktok', 'link'],
  ['youtube', 'YouTube', 'youtube', 'link'], ['bio', 'Bio Link', 'id', 'link'],
  ['Kuliner', 'Kuliner', 'food', 'produk'], ['Kerajinan', 'Kerajinan', 'gift', 'produk'], ['Hasil Bumi', 'Hasil Bumi', 'leaf', 'produk'],
  ['Jasa', 'Jasa', 'tool', 'produk'], ['Pulsa & Elektronik', 'Pulsa & Elektronik', 'phone', 'produk'], ['Fashion', 'Fashion', 'shirt', 'produk'],
  ['Lainnya', 'Lainnya', 'tag', 'produk'],
  ['Umum', 'Umum', 'chat', 'forum'], ['Tanya Warga', 'Tanya Warga', 'help', 'forum'], ['Info Jalan', 'Info Jalan & Kejadian', 'alert', 'forum'], ['Jual-Beli', 'Jual-Beli', 'bag', 'forum'], ['kehilangan', 'Kehilangan & Temuan', 'search', 'forum']
];

const DARURAT_AWAL = [
  // [nama, nomor, ikon, keterangan]
  ['Polisi', '110', 'shield', 'Layanan darurat kepolisian (nasional)'],
  ['Pemadam Kebakaran', '113', 'fire', 'Layanan pemadam kebakaran (nasional)'],
  ['Ambulans / Gawat Darurat', '119', 'ambulance', 'Layanan gawat darurat medis (nasional)'],
  ['SAR / Basarnas', '115', 'life', 'Pencarian & pertolongan (nasional)'],
  ['Pos Siaga Damkar PPT', '6282198550001', 'fire', 'Nomor lokal dari data lama, mohon dicek']
];

function tambahBanyak_(nama, objs) {
  if (!objs.length) return;
  const sh = sheet_(nama);
  const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const rows = objs.map(function (o) {
    return h.map(function (k) {
      const x = o[k];
      if (x === undefined || x === null) return '';
      if (x instanceof Date) return x;
      if (k === 'wa' || k === 'nomor' || k === 'jam_buka' || k === 'jam_tutup') return "'" + String(x);
      return aman_(x);
    });
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, h.length).setValues(rows);
  delete MEMO[nama];
  if (nama === 'Users') delete MEMO.__peta;
}

/** Sumber berita lokal (data awal, sekali saja). Alamat RSS yang kosong dicari otomatis saat pengambilan pertama. */
function isiSumberAwal_() {
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('SUMBER_BERITA_DIMUAT')) return;
  const kini = new Date();
  const s = function (nama, situs, rss) { return { id: Utilities.getUuid(), nama: nama, situs: situs, rss: rss, kategori: 'Berita Lokal', aktif: true, terakhir: '', status: 'Belum diambil', jumlah: 0, dibuat: kini, diubah: kini, is_demo: false }; };
  tambahBanyak_('SumberBerita', [s('Nabire.Net', 'https://www.nabire.net', 'https://www.nabire.net/feed/'), s('Info Nabire', 'https://infonabire.com', ''), s('Nabire News', 'https://nabirenews.com', '')]);
  p.setProperty('SUMBER_BERITA_DIMUAT', 'ya');
}

function isiDataContoh_() {
  const p = PropertiesService.getScriptProperties();
  const kini = new Date();
  const jamLalu = function (j) { return new Date(kini.getTime() - j * 3600000); };
  const hari = function (n) { return tgl_(new Date(kini.getTime() + n * 864e5)); };
  const uuid = function () { return Utilities.getUuid(); };
  const dasar = function (o, demo, jam) { o.id = o.id || uuid(); o.dibuat = jamLalu(jam || 1); o.diubah = o.dibuat; o.is_demo = demo; return o; };

  denganKunci_(function () {
    // 1) Kategori yang belum ada (data awal)
    const adaKat = semua_('Kategori').map(function (r) { return r.jenis + '|' + r.kode; });
    tambahBanyak_('Kategori', KATEGORI_AWAL.filter(function (k) { return adaKat.indexOf(k[3] + '|' + k[0]) < 0; })
      .map(function (k, i) { return dasar({ kode: k[0], nama: k[1], ikon: k[2], jenis: k[3], urutan: (i + 1) * 10, aktif: true }, false); }));

    // 2) Data awal sekali saja: nomor darurat + link dari aplikasi lama
    if (!p.getProperty('DATA_AWAL_DIMUAT')) {
      tambahBanyak_('Darurat', DARURAT_AWAL.map(function (d, i) { return dasar({ nama: d[0], nomor: d[1], ikon: d[2], keterangan: d[3], urutan: (i + 1) * 10, aktif: true }, false); }));
      tambahBanyak_('Links', LINK_AWAL.map(function (l, i) {
        return dasar({ judul: l[0], deskripsi: l[1], url: l[2], kategori: l[3], pemilik: '', status: 'tayang', alasan: '', terverifikasi: false, perlu_cek: l[4], klik: 0 }, false, 400 - i);
      }));
      p.setProperty('DATA_AWAL_DIMUAT', 'ya');
    }
    isiSumberAwal_();

    // 3) Data contoh (is_demo = TRUE)
    const W = {
      siti: 'siti.contoh@demo.local', yosefa: 'yosefa.contoh@demo.local', andi: 'andi.contoh@demo.local',
      kurir: 'kurir88.contoh@demo.local', maria: 'maria.contoh@demo.local', admin: 'admin.contoh@demo.local'
    };
    const UA = uuid();
    tambahBanyak_('Users', [
      dasar({ email: W.siti, nama: 'Mama Siti', foto: '', wa: '6281234560001', distrik: 'Nabire', kelurahan: 'Siriwini', peran: 'warga', status: 'aktif', lolos: true, cara_lolos: 'gps', pro_sampai: 'selamanya', slug: 'mamasiti' }, true, 300),
      dasar({ email: W.yosefa, nama: 'Yosefa Wonda', foto: '', wa: '6281234560002', distrik: 'Wanggar', kelurahan: 'Wanggar Sari', peran: 'warga', status: 'aktif', lolos: true, cara_lolos: 'gps' }, true, 250),
      dasar({ id: UA, email: W.andi, nama: 'Andi (Media Nabire)', foto: '', wa: '6281234560003', distrik: 'Nabire', kelurahan: 'Oyehe', peran: 'kontributor', status: 'aktif', lolos: true, cara_lolos: 'gps' }, true, 200),
      dasar({ email: W.kurir, nama: 'Bang Rudi Kurir 88', foto: '', wa: '6285222221394', distrik: 'Nabire', kelurahan: 'Karang Tumaritis', peran: 'warga', status: 'aktif', lolos: true, cara_lolos: 'gps' }, true, 150),
      dasar({ email: W.maria, nama: 'Maria Kotouki', foto: '', wa: '', distrik: 'Yaur', kelurahan: 'Kwatisore', peran: 'warga', status: 'menunggu', lolos: false, cara_lolos: 'admin' }, true, 5),
      dasar({ email: W.admin, nama: 'Admin Contoh', foto: '', wa: '', distrik: 'Nabire', kelurahan: '', peran: 'admin', status: 'aktif', lolos: true, cara_lolos: 'admin' }, true, 500)
    ]);
    statTambah_('warga_baru', 2);

    const L = { siti: uuid(), yosefa: uuid(), kurir: uuid(), andi: uuid() };
    tambahBanyak_('Lapak', [
      dasar({ id: L.siti, pemilik: W.siti, nama: 'Dapur Mama Siti', deskripsi: 'Masakan rumahan & kue basah. Antar area Siriwini, Kalibobo, Oyehe.', logo: '', wa: '6281234560001', distrik: 'Nabire', alamat: 'Jl. Merdeka, Siriwini', jam_buka: '08:00', jam_tutup: '21:00', status: 'aktif' , slug: 'dapurmamasiti', sampul: 'assets/contoh/sampul-dapur.svg', gaya: JSON.stringify({ warna: '#B4532A', sosmed: [{ j: 'instagram', u: 'https://instagram.com/dapurmamasiti.contoh', t: 'Instagram' }, { j: 'facebook', u: 'https://facebook.com/dapurmamasiti.contoh', t: 'Facebook' }, { j: 'tiktok', u: 'https://tiktok.com/@dapurmamasiti.contoh', t: 'TikTok' }], peta: { on: true, q: 'Jl. Merdeka, Siriwini, Nabire, Papua Tengah', embed: '' }, urut: ['tentang', 'sosmed', 'produk', 'peta'], mati: [], cari: true, filter: true, tampil: 'kotak' })}, true, 290),
      dasar({ id: L.yosefa, pemilik: W.yosefa, nama: 'Noken & Hasil Kebun Yosefa', deskripsi: 'Noken anggrek & kulit kayu buatan tangan, pinang dan sayur kebun.', logo: '', wa: '6281234560002', distrik: 'Wanggar', alamat: 'Wanggar Sari', jam_buka: '07:00', jam_tutup: '17:00', status: 'aktif' }, true, 240),
      dasar({ id: L.kurir, pemilik: W.kurir, nama: 'Kurir Nabire 88', deskripsi: 'Antar makanan, belanjaan & paket se-kota Nabire.', logo: '', wa: '6285222221394', distrik: 'Nabire', alamat: 'Karang Tumaritis', jam_buka: '07:00', jam_tutup: '22:00', status: 'aktif' }, true, 140),
      dasar({ id: L.andi, pemilik: W.andi, nama: 'Andi Cell', deskripsi: 'Pulsa, paket data, token listrik & aksesoris HP.', logo: '', wa: '6281234560003', distrik: 'Nabire', alamat: 'Oyehe', jam_buka: '08:00', jam_tutup: '22:00', status: 'aktif' }, true, 190)
    ]);
    const prod = function (lapak, pemilik, nama, harga, kat, des, foto, label, jam) {
      return dasar({ lapak_id: lapak, pemilik: pemilik, nama: nama, harga: harga, kategori: kat, deskripsi: des, foto1: 'assets/contoh/' + foto + '.svg', foto2: '', foto3: '', label: label, status: 'tayang', klik: 0 }, true, jam);
    };
    tambahBanyak_('Produk', [
      prod(L.siti, W.siti, 'Nasi Goreng Jakarta', 20000, 'Kuliner', 'Nasi goreng telur + kerupuk. Menerima pesanan & antar area Siriwini & Kalibobo.', 'nasgor', 'Terlaris', 280),
      prod(L.siti, W.siti, 'Kue Lapis (1 loyang)', 85000, 'Kuliner', 'Kue lapis legit pesanan, pesan H-1.', 'kue', 'Baru', 30),
      prod(L.siti, W.siti, 'Ikan Cakalang Asap', 50000, 'Kuliner', 'Cakalang asap 1 ekor sedang, siap goreng atau masak rica.', 'ikan', '', 120),
      prod(L.yosefa, W.yosefa, 'Noken Anggrek Asli', 350000, 'Kerajinan', 'Noken serat anggrek, anyaman tangan Mama Yosefa. Ukuran sedang.', 'noken', 'Promo', 230),
      prod(L.yosefa, W.yosefa, 'Pinang Segar (1 ikat)', 10000, 'Hasil Bumi', 'Pinang segar dari kebun Wanggar.', 'pinang', '', 220),
      prod(L.yosefa, W.yosefa, 'Sayur Kangkung & Gedi', 10000, 'Hasil Bumi', 'Sayur kebun dipetik pagi hari.', 'sayur', 'Baru', 20),
      prod(L.yosefa, W.yosefa, 'Kopi Bubuk Papua 250 g', 75000, 'Hasil Bumi', 'Kopi arabika pegunungan, sangrai sedang.', 'kopi', '', 160),
      prod(L.kurir, W.kurir, 'Jasa Antar Dalam Kota', 10000, 'Jasa', 'Antar makanan/paket dalam kota mulai 10 ribu.', 'kurir', '', 135),
      prod(L.andi, W.andi, 'Paket Data 25 GB', 95000, 'Pulsa & Elektronik', 'Paket data semua operator, proses cepat.', 'pulsa', 'Promo', 180)
    ]);

    tambahBanyak_('Berita', [
      dasar({ judul: '[Contoh] Festival Pantai Nabire digelar akhir pekan', ringkas: 'Ini berita contoh untuk melihat tampilan. Hapus lewat dasbor sebelum tayang.', isi: 'Ini adalah berita contoh. Isinya tidak nyata dan hanya dipakai untuk melihat tampilan halaman berita di Link Nabire.\n\nAdmin dapat menghapus semua data contoh lewat Dasbor > Pengaturan > Data contoh.', gambar: 'assets/contoh/berita-pantai.svg', sumber_url: '', penulis: W.andi, status: 'tayang', alasan: '', tayang_pada: jamLalu(3) }, true, 3),
      dasar({ judul: '[Contoh] Pedagang Pasar Kalibobo mulai jualan online', ringkas: 'Berita contoh: UMKM pasar memakai lapak online dan pesan lewat WA.', isi: 'Ini adalah berita contoh. Banyak pedagang bisa membuka lapak di Link Nabire secara gratis dan menerima pesanan langsung lewat WhatsApp.', gambar: 'assets/contoh/berita-pasar.svg', sumber_url: '', penulis: W.andi, status: 'tayang', alasan: '', tayang_pada: jamLalu(26) }, true, 26),
      dasar({ judul: '[Contoh] Berita kiriman kontributor yang menunggu persetujuan', ringkas: 'Contoh kiriman di antrean admin.', isi: 'Ini contoh berita dari kontributor yang belum disetujui. Buka dasbor admin > Antrean untuk menyetujui atau menolaknya.', gambar: 'assets/contoh/berita-jalan.svg', sumber_url: '', penulis: W.andi, status: 'menunggu', alasan: '', tayang_pada: '' }, true, 1)
    ]);
    tambahBanyak_('Loker', [
      dasar({ posisi: 'Penjaga Konter Pulsa + Mini ATM', perusahaan: 'Andi Cell (contoh)', tempat: 'Oyehe, Nabire', gambar: 'assets/contoh/loker-konter.svg', syarat: '<p>Dibutuhkan <b>1 orang penjaga konter</b> untuk toko pulsa & mini ATM.</p><h4>Syarat</h4><ul><li>Pria/wanita, usia 18–30 tahun</li><li>Jujur, teliti, dan bisa hitung cepat</li><li>Siap kerja shift pagi/sore</li></ul><h4>Fasilitas</h4><ul><li>Gaji pokok + bonus penjualan</li><li>Makan siang</li></ul><p><i>Lamaran tidak dipungut biaya apa pun.</i></p>', gaji: 'Dibicarakan', batas_waktu: hari(21), wa: '6281514144442', penulis: W.andi, status: 'tayang', alasan: '' }, true, 10),
      dasar({ posisi: 'Kurir Motor', perusahaan: 'Kurir Nabire 88 (contoh)', tempat: 'Kota Nabire', gambar: 'assets/contoh/loker-kurir.svg', syarat: '<p>Bergabung sebagai <b>mitra kurir</b> antar makanan & paket dalam kota.</p><ol><li>Punya motor sendiri & SIM C aktif</li><li>Paham jalan kota Nabire</li><li>Punya HP Android + WhatsApp</li></ol>', gaji: 'Komisi per antar', batas_waktu: hari(14), wa: '6285222221394', penulis: W.andi, status: 'tayang', alasan: '' }, true, 40)
    ]);
    tambahBanyak_('Donasi', [
      dasar({ judul: '[Contoh] Bantu korban kebakaran rumah di Kalibobo', ringkas: 'Tiga rumah warga terbakar. Bantuan dipakai untuk makanan, pakaian, dan bahan bangunan sementara.', gambar: 'assets/contoh/donasi-kebakaran.svg',
        isi: '<p>Kebakaran menghanguskan <b>tiga rumah warga</b> di Kalibobo. Sebanyak 14 orang, termasuk 6 anak, kini mengungsi di rumah keluarga.</p><h4>Bantuan akan dipakai untuk</h4><ul><li>Makanan dan air bersih selama 2 minggu</li><li>Pakaian, selimut, dan perlengkapan sekolah anak</li><li>Bahan bangunan sementara (seng, kayu)</li></ul><p>Laporan penyaluran akan dibagikan di forum warga. <i>(Ini donasi contoh: jangan transfer ke rekening ini.)</i></p>',
        penggalang: 'RT 03 Kalibobo (contoh)', target: 25000000, terkumpul: 8750000, batas_waktu: hari(20), rekening: 'BRI | 0000-01-000000-50-0 | Contoh Penggalang\nBank Papua | 000.00.00000 | Contoh Penggalang', qris: 'assets/contoh/qris-contoh.svg', wa: '6281514144442', penulis: W.andi, status: 'tayang', alasan: '' }, true, 12),
      dasar({ judul: '[Contoh] Galang dana pengobatan warga (menunggu persetujuan)', ringkas: 'Contoh pengajuan donasi dari warga yang menunggu persetujuan superadmin.', gambar: '',
        isi: '<p>Ini contoh pengajuan donasi dari warga. Superadmin dapat menyetujui atau menolaknya di <b>Dasbor &gt; Antrean &gt; Donasi</b>.</p>',
        penggalang: 'Keluarga contoh', target: 10000000, terkumpul: '', batas_waktu: hari(30), rekening: 'BRI | 0000-00-000000-00-0 | Contoh', qris: '', wa: '', penulis: W.siti, status: 'menunggu', alasan: '' }, true, 2)
    ]);
    tambahBanyak_('Pengumuman', [
      dasar({ judul: '[Contoh] Pemadaman listrik bergilir', gambar: 'assets/contoh/umum-listrik.svg', isi: '<p>Akan ada <b>pemeliharaan jaringan listrik</b> di sebagian wilayah Siriwini.</p><h4>Waktu</h4><ul><li>Hari: Sabtu</li><li>Pukul <b>09.00–13.00 WIT</b></li></ul><h4>Wilayah terdampak</h4><ul><li>Jl. Merdeka</li><li>Jl. Pepera</li><li>Sekitar Pasar Kalibobo</li></ul><p>Mohon siapkan penerangan cadangan. <i>(Pengumuman contoh)</i></p>', jenis: 'listrik', mulai: hari(-1), selesai: hari(7), aktif: true }, true, 5),
      dasar({ judul: '[Contoh] Jadwal kapal Nabire–Serui', gambar: 'assets/contoh/umum-kapal.svg', isi: '<p>Cek jadwal kapal terbaru di loket <b>Pelabuhan Samabusa</b>.</p><ol><li>Datang paling lambat 2 jam sebelum berangkat</li><li>Bawa KTP asli</li><li>Beli tiket hanya di loket resmi</li></ol><blockquote>Waspada calo tiket di luar loket.</blockquote>', jenis: 'transportasi', mulai: hari(-1), selesai: hari(14), aktif: true }, true, 8),
      dasar({ judul: '[Contoh] Hujan lebat sore hari', gambar: 'assets/contoh/umum-cuaca.svg', isi: '<p>Prakiraan <b>hujan lebat disertai angin</b> pada sore hingga malam hari.</p><ul><li>Siapkan jas hujan</li><li>Hati-hati di jalan licin & genangan</li><li>Hindari berteduh di bawah pohon besar</li></ul>', jenis: 'cuaca', mulai: hari(-1), selesai: hari(3), aktif: true }, true, 2)
    ]);
    const T = { a: uuid(), b: uuid(), c: uuid() };
    tambahBanyak_('Topik', [
      dasar({ id: T.a, judul: 'Rekomendasi bengkel motor yang jujur di kota?', isi: 'Motor saya sering mati mendadak, ada saran bengkel yang bagus? (topik contoh)', kategori: 'Tanya Warga', penulis: W.siti, jml_komentar: 2, terakhir: jamLalu(2), status: 'tayang' }, true, 6),
      dasar({ id: T.b, judul: 'Jalan berlubang di Jl. Merdeka dekat pasar', isi: 'Hati-hati yang lewat malam hari, lubangnya cukup dalam. (topik contoh)', kategori: 'Info Jalan', penulis: W.kurir, jml_komentar: 1, terakhir: jamLalu(4), status: 'tayang' }, true, 9),
      dasar({ id: T.c, judul: 'Selamat datang di Forum Warga Link Nabire', isi: 'Silakan saling berbagi info dengan sopan. Topik ini contoh.', kategori: 'Umum', penulis: W.andi, jml_komentar: 1, terakhir: jamLalu(20), status: 'tayang' }, true, 30)
    ]);
    const K1 = uuid();
    tambahBanyak_('Komentar', [
      dasar({ id: K1, topik_id: T.a, isi: 'Coba bengkel dekat Kalibobo, harganya wajar. (contoh)', penulis: W.kurir, status: 'tayang', balas_id: '' }, true, 3),
      dasar({ topik_id: T.a, isi: 'Setuju, cepat juga pengerjaannya. (contoh balasan)', penulis: W.yosefa, status: 'tayang', balas_id: K1 }, true, 2),
      dasar({ topik_id: T.b, isi: 'Terima kasih infonya! (contoh)', penulis: W.siti, status: 'tayang' }, true, 4),
      dasar({ topik_id: T.c, isi: 'Mantap, aplikasi warga Nabire! (contoh)', penulis: W.yosefa, status: 'tayang' }, true, 19)
    ]);
    // popup contoh (bertanda demo, terhapus saat data contoh dihapus)
    const ppAda = jsonAman_(setelan_('popup_items'), []);
    if (!ppAda.some(function (x) { return x && x.demo; })) setSetelan_('popup_items', JSON.stringify(ppAda.concat([{ id: 'contoh-umkm', aktif: true, judul: 'Buka lapak UMKM gratis!', isi: 'Jualan langsung ke warga Nabire lewat WhatsApp. Daftar, buka lapak, dan unggah produk dalam 2 menit. (popup contoh)', gambar: 'assets/contoh/popup-umkm.svg', tombol: 'Lihat Pasar UMKM', tujuan: '#/umkm', detik: '5', frek: 'hari', mulai: '', selesai: '', demo: true }])));
    tambahBanyak_('Chat', [
      dasar({ ruang: 'umum', isi: 'Selamat pagi warga Nabire! (pesan contoh)', penulis: W.andi, balas_id: '', status: 'tayang' }, true, 5),
      dasar({ ruang: 'umum', isi: 'Pagi juga. Ada yang tahu bengkel buka hari Minggu? (contoh)', penulis: W.siti, balas_id: '', status: 'tayang' }, true, 4),
      dasar({ ruang: 'umum', isi: 'Bengkel dekat Kalibobo biasanya buka setengah hari. (contoh)', penulis: W.kurir, balas_id: '', status: 'tayang' }, true, 3),
      dasar({ ruang: 'info', isi: 'Jalan Merdeka dekat pasar ada genangan, hati-hati. (contoh)', penulis: W.kurir, balas_id: '', status: 'tayang' }, true, 2),
      dasar({ ruang: 'jualbeli', isi: 'Ada yang jual noken anggrek ukuran kecil? (contoh)', penulis: W.siti, balas_id: '', status: 'tayang' }, true, 6)
    ]);
    tambahBanyak_('Links', [
      dasar({ judul: '[Contoh] Grup WA Arisan Kalibobo', deskripsi: 'Contoh link kiriman warga yang menunggu persetujuan.', url: 'https://chat.whatsapp.com/contoh', kategori: 'whatsapp', pemilik: W.siti, status: 'menunggu', alasan: '', terverifikasi: false, perlu_cek: false, klik: 0 }, true, 1)
    ]);
    // Kontribusi contoh: nomor kiriman Andi dengan statistik & apresiasi (data contoh, bukan hitungan nyata)
    const KA = [uuid(), uuid(), uuid()];
    tambahBanyak_('Links', [
      dasar({ id: KA[0], judul: '[Contoh] Bengkel Motor Jaya Oyehe', deskripsi: 'Servis motor & tambal ban, buka 08.00–21.00', url: 'tel:+6281234560099', kategori: 'kontak', pemilik: W.andi, status: 'tayang', alasan: '', terverifikasi: true, perlu_cek: false, klik: 18 }, true, 120),
      dasar({ id: KA[1], judul: '[Contoh] Grup WA Info Jalan Nabire', deskripsi: 'Kabar kondisi jalan, banjir, dan lalu lintas', url: 'https://chat.whatsapp.com/contoh-info-jalan', kategori: 'whatsapp', pemilik: W.andi, status: 'tayang', alasan: '', terverifikasi: true, perlu_cek: false, klik: 42 }, true, 90),
      dasar({ id: KA[2], judul: '[Contoh] Apotek 24 Jam Siriwini', deskripsi: 'Kiriman yang sedang diperiksa admin', url: 'tel:+6281234560098', kategori: 'kesehatan', pemilik: W.andi, status: 'menunggu', alasan: '', terverifikasi: false, perlu_cek: false, klik: 0 }, true, 2)
    ]);
    tambahBanyak_('Cerita', [
      dasar({ penulis: W.siti, jenis: 'teks', gambar: '', teks: 'Sagu lempeng baru matang pagi ini 🍞 Siapa mau, chat ya! (contoh)', warna: 'oranye', status: 'tayang' }, true, 3),
      dasar({ penulis: W.andi, jenis: 'foto', gambar: 'assets/contoh/umum-cuaca.svg', teks: 'Langit Nabire sore ini cerah. Tetap waspada hujan malam. (contoh)', warna: 'biru', status: 'tayang' }, true, 5),
      dasar({ penulis: W.andi, jenis: 'teks', gambar: '', teks: 'Jalan Merdeka sudah bisa dilewati lagi setelah banjir tadi pagi 🚗 (contoh)', warna: 'teal', status: 'tayang' }, true, 2),
      dasar({ penulis: W.yosefa, jenis: 'foto', gambar: 'assets/contoh/donasi-kebakaran.svg', teks: 'Terima kasih untuk semua yang sudah membantu 🙏 (contoh)', warna: 'ungu', status: 'tayang' }, true, 8)
    ]);
    tambahBanyak_('StatIsi', [
      dasar({ id: 'L:' + KA[0], ent: 'L', ref_id: KA[0], dilihat: 125, dibagikan: 6 }, true, 1),
      dasar({ id: 'L:' + KA[1], ent: 'L', ref_id: KA[1], dilihat: 310, dibagikan: 14 }, true, 1)
    ]);
    const apr = function (ref, jenis, oleh, jam) { return dasar({ ent: 'L', ref_id: ref, jenis: jenis, penulis: oleh }, true, jam); };
    tambahBanyak_('Apresiasi', [apr(KA[0], 'bermanfaat', W.siti, 30), apr(KA[0], 'terimakasih', W.siti, 30), apr(KA[0], 'bermanfaat', W.yosefa, 20), apr(KA[1], 'bermanfaat', W.siti, 10), apr(KA[1], 'bermanfaat', W.kurir, 8), apr(KA[1], 'terimakasih', W.yosefa, 6)]);
    tambahBanyak_('ProMinta', [dasar({ email: W.yosefa, nama: 'Yosefa Wonda', catatan: 'Sudah transfer seikhlasnya lewat Lynk.', status: 'menunggu', diproses_oleh: '', hari: '' }, true, 3)]);
    tambahBanyak_('Ikuti', [dasar({ pengikut: W.siti, jenis: 'lapak', ref_id: L.andi }, true, 40), dasar({ pengikut: W.yosefa, jenis: 'warga', ref_id: UA }, true, 40)]);
    tambahBanyak_('Notif', [
      dasar({ untuk: W.andi, jenis: 'dilihat', judul: 'Informasi Anda sudah dilihat 100 kali', isi: '"[Contoh] Bengkel Motor Jaya Oyehe" terus dibuka warga. Terima kasih sudah berbagi!', tautan: '#/kontribusi', kunci: '', jumlah: 1, dibaca: false }, true, 5),
      dasar({ untuk: W.andi, jenis: 'terimakasih', judul: 'Mama berterima kasih untuk "[Contoh] Bengkel Motor Jaya Oyehe"', isi: 'Informasi yang Anda bagikan benar-benar membantu.', tautan: '#/kontribusi', kunci: '', jumlah: 1, dibaca: false }, true, 30)
    ]);
  });
  // v1.10: contoh Pusat Informasi Kehilangan & Temuan (laporan tayang otomatis dibuatkan topik forum)
  const W = { siti: 'siti.contoh@demo.local', yosefa: 'yosefa.contoh@demo.local', andi: 'andi.contoh@demo.local' };
  const KH = [
    { jenis: 'barang_hilang', judul: '[Contoh] Dompet cokelat berisi KTP & ATM', kategori: 'Dompet & Tas', tanggal: hari(-1), lokasi: 'Sekitar Pasar Oyehe', deskripsi: 'Dompet kulit warna cokelat tua, ada gantungan kunci kecil berbentuk burung cenderawasih. Terjatuh saat belanja sore hari dekat los sayur. Mohon dikembalikan, ada imbalan sepantasnya.', foto1: 'assets/contoh/kh-dompet.svg', wa: '6281234560001', nama_kontak: 'Mama Siti', hubungan: '', usia: '', status: 'tayang', penulis: W.siti, jam: 20 },
    { jenis: 'barang_temuan', judul: '[Contoh] Kunci motor Honda dengan gantungan biru', kategori: 'Kunci', tanggal: hari(0), lokasi: 'Parkiran Kantor Pos Nabire', deskripsi: 'Ditemukan satu kunci motor Honda dengan gantungan karet warna biru dan satu kunci kecil. Pemilik bisa menghubungi saya dengan menyebutkan ciri lain.', foto1: 'assets/contoh/kh-kunci.svg', wa: '6281234560003', nama_kontak: 'Andi', hubungan: '', usia: '', status: 'tayang', penulis: W.andi, jam: 6 },
    { jenis: 'barang_hilang', judul: '[Contoh] Kucing oranye bernama Oyen', kategori: 'Hewan Peliharaan', tanggal: hari(-3), lokasi: 'Kelurahan Karang Tumaritis', deskripsi: 'Kucing jantan warna oranye, kalung merah, ekor panjang. Takut orang asing. Terakhir terlihat di gang dekat masjid pada pagi hari.', foto1: 'assets/contoh/kh-kucing.svg', wa: '6281234560004', nama_kontak: 'Yosefa', hubungan: '', usia: '', status: 'tayang', penulis: W.yosefa, jam: 60 },
    { jenis: 'orang_hilang', judul: '[Contoh] Bapak lansia memakai kemeja batik biru', kategori: 'Lansia', tanggal: hari(0), lokasi: 'Sekitar Taman Gizi, Nabire', deskripsi: 'Laki-laki, sekitar 70 tahun, tinggi kurang lebih 160 cm, rambut putih pendek, memakai kemeja batik biru dan sandal hitam. Sering lupa jalan pulang. Bila melihat, mohon temani beliau dan hubungi keluarga atau Polres Nabire.', foto1: '', wa: '6281234560001', nama_kontak: 'Keluarga (Mama Siti)', hubungan: 'Keluarga', usia: 70, status: 'tayang', penulis: W.siti, jam: 3 },
    { jenis: 'barang_hilang', judul: '[Contoh] Motor Yamaha Mio merah DS 1234 AB', kategori: 'Kendaraan', tanggal: hari(-6), lokasi: 'Jalan Merdeka, Nabire', deskripsi: 'Motor Yamaha Mio warna merah hitam, stiker klub di spakbor belakang. Hilang di depan ruko malam hari. Sudah dilaporkan ke Polsek.', foto1: 'assets/contoh/kh-motor.svg', wa: '6281234560003', nama_kontak: 'Andi', hubungan: '', usia: '', status: 'ditemukan', penulis: W.andi, jam: 150 },
    { jenis: 'barang_hilang', judul: '[Contoh] Map berisi ijazah SMA', kategori: 'Dokumen & Kartu', tanggal: hari(-2), lokasi: 'Bus kota jurusan Oyehe–Kalibobo', deskripsi: 'Map plastik bening berisi ijazah dan transkrip asli. Tertinggal di kursi belakang bus.', foto1: '', wa: '6281234560004', nama_kontak: 'Yosefa', hubungan: '', usia: '', status: 'menunggu', penulis: W.yosefa, jam: 2 }
  ];
  const khBaris = KH.map(function (k) { const j = k.jam; delete k.jam; return dasar(Object.assign({ foto2: '', foto3: '', izin_foto: false, topik_id: '', alasan: '' }, k), true, j); });
  denganKunci_(function () { tambahBanyak_('Kehilangan', khBaris); });
  khBaris.filter(function (k) { return k.status !== 'menunggu'; }).forEach(function (k) { terbitkanKh_(k); });
  bump_();
}

  return { doGet: doGet, doPost: doPost, setupAppEnvironment: setupAppEnvironment, resetDataContoh: resetDataContoh, kosongkanDataContoh: kosongkanDataContoh, resetSuperadmin: resetSuperadmin, simpanStatistik: simpanStatistik, ambilBeritaOtomatis: ambilBeritaOtomatis, _uji: { gambarBesar_: gambarBesar_, dalamWilayah_: dalamWilayah_, bersihHeader_: bersihHeader_, setSetelan_: setSetelan_, simpanStatIsi_: simpanStatIsi_, nilaiBaca_: nilaiBaca_ } };
};
})(typeof window !== "undefined" ? window : globalThis);
