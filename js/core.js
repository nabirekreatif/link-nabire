/* Link Nabire — inti bersama (halaman publik & dasbor): penyimpanan, API, lembar, toast, login, PWA, lokasi. */
(function () {
  'use strict';
  const LN = window.LN = window.LN || {};
  /** Pengaturan publik bawaan (diisi otomatis tools/buat-demo.js dari Kode.gs). Kunci yang belum dikirim server lama tetap punya nilai. */
  LN.CFG_BAWAAN = /*CFG_BAWAAN*/{"nama_app":"Link Nabire","tagline":"Info, kontak penting & UMKM warga Nabire","logo":"","og_gambar":"","og_judul":"","og_deskripsi":"Direktori kontak penting, berita lokal, loker, UMKM, forum, dan donasi warga Kabupaten Nabire dalam satu aplikasi.","warna_primer":"#19628B","warna_aksen":"#41A1C7","sambutan":"Semua info penting Nabire dalam satu aplikasi.","bagian_beranda":"[{\"k\":\"cari\",\"on\":1},{\"k\":\"menu\",\"on\":1},{\"k\":\"darurat\",\"on\":1},{\"k\":\"pengumuman\",\"on\":1},{\"k\":\"terbaru\",\"on\":1},{\"k\":\"kategori\",\"on\":1},{\"k\":\"umkm\",\"on\":1},{\"k\":\"loker\",\"on\":1},{\"k\":\"ajakan\",\"on\":1}]","wilayah":"[[134.55,-2.80],[134.75,-2.62],[135.05,-2.50],[135.55,-2.46],[136.05,-2.46],[136.26,-2.58],[136.26,-3.45],[136.20,-3.80],[135.95,-3.94],[135.25,-3.94],[134.80,-3.80],[134.55,-3.50]]","toleransi_km":"5","lolos_hari":"30","akses_wilayah":"layanan","cerita_aktif":"on","cerita_tempat":"[\"chat\",\"forum\"]","khusus_warga":"[\"direktori\",\"darurat\",\"pengumuman\",\"donasi\",\"chat\"]","distrik":"[\"Nabire\",\"Nabire Barat\",\"Teluk Kimi\",\"Teluk Umar\",\"Uwapa\",\"Wanggar\",\"Siriwo\",\"Yaur\",\"Napan\",\"Makimi\",\"Wapoga\",\"Yaro\",\"Kepulauan Moora\",\"Dipa\",\"Menou\"]","wa_admin":"6281514144442","cache_segar_detik":"120","pesan_wa_produk":"Halo {lapak}, saya lihat di Link Nabire dan mau pesan:","menu_items":"[{\"id\":\"m-darurat\",\"nama\":\"Darurat\",\"ikon\":\"phone\",\"warna\":\"merah\",\"jenis\":\"halaman\",\"tujuan\":\"#/direktori/darurat\",\"on\":1},{\"id\":\"m-grupwa\",\"nama\":\"Grup WA\",\"ikon\":\"whatsapp\",\"warna\":\"hijau\",\"jenis\":\"kategori\",\"tujuan\":\"whatsapp\",\"on\":1},{\"id\":\"m-kurir\",\"nama\":\"Kurir\",\"ikon\":\"bike\",\"warna\":\"oranye\",\"jenis\":\"kategori\",\"tujuan\":\"kurir\",\"on\":1},{\"id\":\"m-umkm\",\"nama\":\"UMKM\",\"ikon\":\"store\",\"warna\":\"teal\",\"jenis\":\"halaman\",\"tujuan\":\"#/umkm\",\"on\":1},{\"id\":\"m-berita\",\"nama\":\"Berita\",\"ikon\":\"news\",\"warna\":\"biru\",\"jenis\":\"halaman\",\"tujuan\":\"#/info\",\"on\":1},{\"id\":\"m-loker\",\"nama\":\"Loker\",\"ikon\":\"briefcase\",\"warna\":\"ungu\",\"jenis\":\"halaman\",\"tujuan\":\"#/info/loker\",\"on\":1},{\"id\":\"m-forum\",\"nama\":\"Forum\",\"ikon\":\"chat\",\"warna\":\"biru\",\"jenis\":\"halaman\",\"tujuan\":\"#/forum\",\"on\":1},{\"id\":\"m-donasi\",\"nama\":\"Donasi\",\"ikon\":\"heart\",\"warna\":\"merah\",\"jenis\":\"halaman\",\"tujuan\":\"#/donasi\",\"on\":1},{\"id\":\"m-hilang\",\"nama\":\"Kehilangan\",\"ikon\":\"kehilangan\",\"warna\":\"oranye\",\"jenis\":\"halaman\",\"tujuan\":\"#/kehilangan\",\"on\":1},{\"id\":\"m-umum\",\"nama\":\"Info Penting\",\"ikon\":\"megaphone\",\"warna\":\"kuning\",\"jenis\":\"halaman\",\"tujuan\":\"#/info/pengumuman\",\"on\":1},{\"id\":\"m-peta\",\"nama\":\"Peta Nabire\",\"ikon\":\"map\",\"warna\":\"teal\",\"jenis\":\"web\",\"tujuan\":\"https://www.google.com/maps?q=Nabire,+Papua+Tengah&output=embed\",\"on\":1},{\"id\":\"m-semua\",\"nama\":\"Direktori\",\"ikon\":\"grid\",\"warna\":\"abu\",\"jenis\":\"halaman\",\"tujuan\":\"#/direktori\",\"on\":1}]","nav_bawah":"[\"#/\",\"#/umkm\",\"#/info\",\"#/forum\",\"#/akun\"]","forum_berita":"on","forum_berita_jam":"24","chat_aktif":"on","chat_warga":"on","chat_bot":"on","chat_ruang":"[{\"id\":\"umum\",\"nama\":\"Obrolan Umum\",\"ket\":\"Ngobrol santai sesama warga Nabire\",\"ikon\":\"chats\"},{\"id\":\"info\",\"nama\":\"Info Jalan & Cuaca\",\"ket\":\"Kondisi jalan, banjir, listrik, cuaca\",\"ikon\":\"megaphone\"},{\"id\":\"jualbeli\",\"nama\":\"Jual Beli\",\"ket\":\"Tawarkan & cari barang\",\"ikon\":\"store\"},{\"id\":\"hilang\",\"nama\":\"Kehilangan & Temuan\",\"ket\":\"Barang/dokumen hilang atau ditemukan\",\"ikon\":\"help\"}]","bot_nama":"Asisten Nabire","bot_sapa":"Halo! Saya asisten aplikasi ini. Tanyakan cara memakai aplikasi, nomor penting, atau cara membuka lapak.","bot_faq":"[{\"t\":\"daftar akun, cara daftar, buat akun, registrasi\",\"j\":\"Buka menu Akun > Daftar baru, lalu pilih akun Google (Gmail). Setelah itu lengkapi nomor HP, distrik, dan kata sandi. Berikutnya Anda bisa masuk dengan email/nomor HP + kata sandi.\"},{\"t\":\"lupa kata sandi, lupa password, reset sandi\",\"j\":\"Masuk dengan tombol Google memakai Gmail yang terdaftar, lalu buka Akun Saya > Ganti kata sandi dalam 30 menit. Tidak perlu kata sandi lama.\"},{\"t\":\"buka lapak, jualan, jual produk, toko online, umkm\",\"j\":\"Buka Akun Saya > Buka lapak (gratis). Isi nama lapak, nomor WA, distrik, dan jam buka. Setelah itu tekan Tambah produk (maks. 3 foto per produk). Pembeli akan memesan langsung lewat WhatsApp Anda.\"},{\"t\":\"pesan produk, beli, cara order, keranjang\",\"j\":\"Buka Pasar UMKM, pilih produk, lalu tekan Pesan via WA atau Keranjang. Pesanan dikirim lewat WhatsApp langsung ke penjual. Pembayaran dan pengantaran disepakati dengan penjual.\"},{\"t\":\"tambah grup wa, kirim link, daftarkan nomor, tambah kontak\",\"j\":\"Buka Direktori > Kirim link / kontak. Link grup WA, akun sosmed, website, atau nomor usaha akan tayang setelah disetujui admin.\"},{\"t\":\"nomor darurat, polisi, ambulans, pemadam, damkar\",\"j\":\"Nomor darurat ada di Beranda bagian Nomor darurat, atau menu Darurat. Tekan kartunya untuk langsung menelepon. Nomor nasional: Polisi 110, Pemadam 113, Ambulans/Gawat darurat 119.\"},{\"t\":\"kirim berita, kirim loker, kontributor\",\"j\":\"Mengirim berita dan loker khusus akun kontributor. Hubungi admin lewat Akun > Hubungi admin agar akun Anda dijadikan kontributor. Kiriman tayang setelah disetujui admin.\"},{\"t\":\"forum, buat topik, komentar, balas\",\"j\":\"Buka Forum > Topik baru untuk membuat diskusi. Di setiap topik Anda bisa berkomentar dan menekan Balas pada komentar warga lain. Berita 24 jam terakhir juga otomatis muncul di forum.\"},{\"t\":\"pasang aplikasi, install, unduh aplikasi\",\"j\":\"Buka Akun > Pasang aplikasi di HP (atau ikon unduh di atas). Di iPhone: tekan Bagikan lalu Tambah ke Layar Utama.\"},{\"t\":\"lokasi ditolak, di luar nabire, verifikasi\",\"j\":\"Aplikasi memeriksa lokasi sekali untuk memastikan Anda di Kabupaten Nabire. Bila lokasi tidak terbaca, pilih \\\"Saya warga Nabire, ajukan verifikasi\\\" lalu daftar; admin akan memeriksa akun Anda.\"},{\"t\":\"penipuan, lapor, laporkan, nomor palsu\",\"j\":\"Tekan tombol Laporkan pada link, produk, lapak, loker, atau komentar yang mencurigakan. Isi yang dilaporkan beberapa warga otomatis disembunyikan sampai diperiksa admin. Jangan transfer uang sebelum yakin.\"}]","bot_ai":"off","header_tombol":"[\"pasang\",\"akun\"]","chat_posisi":"kiri","popup_items":"[]","donasi_aktif":"on","kehilangan_aktif":"on","kehilangan_forum":"on","popup_pasang":"on","popup_pasang_detik":"20","popup_pasang_frek":"minggu","popup_pasang_judul":"Pasang aplikasinya di HP","popup_pasang_teks":"Buka lebih cepat langsung dari layar utama, hemat kuota, dan tetap bisa melihat nomor darurat walau sinyal lemah.","umkm_urut":"acak","pro_aktif":"on","pro_harga":"Bayar seikhlasnya","pro_harga_normal":"Rp 25.000 / bulan","pro_catatan":"Karena aplikasi ini masih baru, untuk sementara Anda cukup bayar seikhlasnya. Kuota terbatas — suatu saat akan berlaku harga normal.","pro_kuota":"50","pro_link_bayar":"","pro_rekening":"","pro_wa":"","batas_produk_biasa":"10","batas_produk_pro":"100","pengelola":"Nabire Kreatif","email_pengelola":"","legal_versi":"1","legal_disclaimer":"","legal_syarat":"","legal_privasi":""}/*CFG_BAWAAN_AKHIR*/;
  LN.pakaiCfg = c => Object.assign({}, LN.CFG_BAWAAN, c || {});
  /** Bandingkan versi "1.4.1" vs "1.4" → -1/0/1. */
  LN.bandingVersi = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; } return 0; };
  /** Server lebih lama dari frontend (versi utama.minor)? */
  LN.cekServerLama = d => !LN.demo && LN.bandingVersi((d && d.versi) || '1.2', String(CONFIG.VERSI).split('.').slice(0, 2).join('.')) < 0;
  const CONFIG = window.CONFIG || {};
  LN.base = window.LN_BASE ? String(window.LN_BASE).replace(/\/?$/, '/') : '';
  LN.demo = !CONFIG.GAS_URL;
  // Alamat halaman: di Blogger (LN_BASE terisi) aplikasi ada di '/', dasbor di '/p/admin.html'
  LN.urlSitus = window.LN_BASE ? '/' : './';
  LN.urlAdmin = window.LN_BASE ? '/p/admin.html' : 'admin.html';
  LN.hakCipta = () => {
    const ke = h => (LN.halAdmin ? LN.urlSitus : '') + '#/legal/' + h;
    return '<nav class="tautan-legal" aria-label="Informasi hukum"><a href="' + ke('disclaimer') + '"' + (LN.halAdmin ? ' data-legal="disclaimer"' : '') + '>Disclaimer</a><a href="' + ke('syarat') + '"' + (LN.halAdmin ? ' data-legal="syarat"' : '') + '>Syarat & Ketentuan</a><a href="' + ke('privasi') + '"' + (LN.halAdmin ? ' data-legal="privasi"' : '') + '>Privasi</a></nav>' +
      '<div class="hak-cipta">© ' + new Date().getFullYear() + ' ' + LN.esc((LN.cfg && LN.cfg.nama_app) || 'Link Nabire') + ' · Dibuat oleh <a href="https://www.nabirekreatif.com" target="_blank" rel="noopener" data-nk-copy>Nabire Kreatif</a> · <a href="https://www.nabirekreatif.com" target="_blank" rel="noopener">www.nabirekreatif.com</a></div>';
  };

  // ---------- penyimpanan lokal (aman bila diblokir) ----------
  const PRE = 'ln:v1:';
  const S = LN.S = {
    get(k, d) { try { const v = localStorage.getItem(PRE + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(PRE + k); } catch (e) { } }
  };

  // ---------- peristiwa sederhana ----------
  const pendengar = {};
  LN.on = (ev, fn) => { (pendengar[ev] = pendengar[ev] || []).push(fn); };
  LN.off = (ev, fn) => { pendengar[ev] = (pendengar[ev] || []).filter(f => f !== fn); };
  LN.sekali = (ev, fn) => { const w = d => { LN.off(ev, w); fn(d); }; LN.on(ev, w); };
  LN.emit = (ev, data) => { (pendengar[ev] || []).slice().forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); };

  // ---------- utilitas ----------
  const esc = LN.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LN.$ = (s, el) => (el || document).querySelector(s);
  LN.$$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  LN.rp = n => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  LN.digit = s => String(s == null ? '' : s).replace(/\D/g, '');
  LN.waUrl = (no, teks) => 'https://wa.me/' + LN.digit(no) + (teks ? '?text=' + encodeURIComponent(teks) : '');
  LN.telUrl = no => 'tel:' + (/^\d{3,4}$/.test(String(no)) ? no : '+' + LN.digit(no));
  LN.fmtNo = no => {
    const s = LN.digit(no);
    if (s.length <= 4) return s;
    const lokal = s.indexOf('62') === 0 ? '0' + s.slice(2) : s;
    return lokal.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
  };
  LN.inisial = n => { const k = String(n || '').replace(/\(.*?\)/g, ' ').replace(/[^A-Za-zÀ-ÿ0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean); return ((k[0] || '?').charAt(0) + (k[1] ? k[1].charAt(0) : '')).toUpperCase(); };
  LN.debounce = (fn, ms) => { let t; return function () { clearTimeout(t); const a = arguments; t = setTimeout(() => fn.apply(this, a), ms); }; };
  const jeda = ms => new Promise(r => setTimeout(r, ms));
  LN.jeda = jeda;

  // waktu (WIT, UTC+9)
  LN.wit = d => { const x = new Date((d ? new Date(d) : new Date()).getTime() + 9 * 3600000); return { tgl: x.toISOString().slice(0, 10), jam: x.toISOString().slice(11, 16), hari: x.getUTCDay() }; };
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  LN.tanggal = iso => { if (!iso) return ''; const s = String(iso).slice(0, 10).split('-'); return s.length < 3 ? '' : Number(s[2]) + ' ' + BULAN[Number(s[1]) - 1] + ' ' + s[0]; };
  LN.relatif = iso => {
    if (!iso) return '';
    const d = new Date(iso); if (isNaN(d)) return LN.tanggal(iso);
    const det = (Date.now() - d.getTime()) / 1000;
    if (det < 60) return 'baru saja';
    if (det < 3600) return Math.floor(det / 60) + ' menit lalu';
    if (det < 86400) return Math.floor(det / 3600) + ' jam lalu';
    if (det < 172800) return 'kemarin';
    if (det < 604800) return Math.floor(det / 86400) + ' hari lalu';
    return LN.tanggal(iso);
  };
  LN.sisaHari = tgl => { if (!tgl) return null; const a = Date.parse(String(tgl).slice(0, 10) + 'T23:59:59+09:00'); return Math.ceil((a - Date.now()) / 864e5); };
  /** Rapikan jam ("09:00", "9.00", "Sat Dec 30 1899 09:00:00 GMT…") → "09:00"; selain itu kosong. */
  LN.jam = v => { const m = /(?:^|\D)([01]?\d|2[0-3])[:.]([0-5]\d)/.exec(String(v == null ? '' : v)); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : ''; };
  LN.statusBuka = (buka, tutup) => {
    buka = LN.jam(buka); tutup = LN.jam(tutup);
    if (!buka || !tutup) return null;
    const j = LN.wit().jam;
    return buka <= tutup ? (j >= buka && j < tutup) : (j >= buka || j < tutup);
  };

  // gambar: relatif → base, file contoh → localStorage, Drive → ukuran
  LN.img = (url, w) => {
    const u = String(url || '');
    if (!u) return '';
    if (u.indexOf('demo-file:') === 0) { const st = LN._demoEnv && LN._demoEnv.__state; return (st && st.files[u.slice(10)]) || ''; }
    if (/^assets\//.test(u)) return LN.base + u;
    if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(u)) return u + '=w' + (w || 600);
    // tautan Google Drive biasa (file/d/ID, open?id=, uc?id=) → alamat gambar langsung yang ringan
    const dv = /^https?:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|(?:open|uc|thumbnail)\?(?:[^#]*&)?id=)([\w-]{20,})/.exec(u);
    if (dv) return 'https://lh3.googleusercontent.com/d/' + dv[1] + '=w' + (w || 600);
    if (/^http:\/\//.test(u)) return 'https://' + u.slice(7);
    return /^https:\/\//.test(u) ? u : '';
  };
  /** asli = alamat cadangan (mis. gambar kecil dari RSS) bila versi besar gagal dimuat. */
  LN.imgTag = (url, alt, w, kelas, asli) => {
    const src = LN.img(url, w), cad = asli ? LN.img(asli, w) : '';
    return src ? '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async"' + (kelas ? ' class="' + kelas + '"' : '') + (cad && cad !== src ? ' data-asli="' + esc(cad) + '"' : '') + ' onerror="LN.gagalGambar(this)">' : '';
  };
  /** Alamat versi terbesar untuk penampil foto (Tribun originals, Google/Drive ukuran penuh). */
  LN.gambarPenuh = (u) => {
    let x = LN.img(u, 2000) || '';
    x = x.replace(/(tstatic\.net\/.+\/foto\/bank\/)images\//i, '$1originals/').replace(/=s1280$/i, '=s2000');
    return x;
  };
  /** Bingkai foto: foto tampil utuh (tidak terpotong); sisa ruang diisi versi buram foto yang sama. Klik → penampil foto.
   *  rasio: 'kartu' (16:9 tetap) atau 'bebas' (menyesuaikan foto, antara 4:5 dan 16:9). */
  LN.fotoBingkai = (url, alt, w, rasio, asli, lihat) => {
    const src = LN.img(url, w || 900); if (!src) return '';
    const cad = asli ? LN.img(asli, w || 900) : '';
    const bisa = lihat !== false;
    return '<span class="bingkai-foto ' + (['bebas', 'kotak'].indexOf(rasio) >= 0 ? rasio : 'kartu') + '"' + (bisa ? ' data-lihat-foto="' + esc(url) + '" role="button" tabindex="0" aria-label="Lihat foto' + (alt ? ': ' + esc(alt) : '') + '"' : '') + '>' +
      '<img class="bf-latar" src="' + esc(src) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">' +
      '<img class="bf-isi" src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async"' + (cad && cad !== src ? ' data-asli="' + esc(cad) + '"' : '') + ' onload="LN.rasioBingkai(this)" onerror="LN.gagalGambar(this)">' +
      (bisa ? '<span class="bf-perbesar" aria-hidden="true">' + window.ik('search') + '</span>' : '') + '</span>';
  };
  LN.rasioBingkai = (img) => {
    const b = img.closest('.bingkai-foto'); if (!b || !img.naturalWidth) return;
    const r = img.naturalWidth / img.naturalHeight;
    if (b.classList.contains('bebas')) b.style.aspectRatio = String(Math.max(0.8, Math.min(1.78, r)));
    const l = b.querySelector('.bf-latar'); if (l && l.src !== img.src) l.src = img.src;
  };
  /** Penampil foto layar penuh: geser/cubit untuk memperbesar, ketuk dua kali untuk zoom, tombol X untuk menutup. */
  LN.lihatFoto = (url, alt) => {
    const besar = LN.gambarPenuh(url), cad = LN.img(url, 1280);
    const el = document.createElement('div');
    el.className = 'penampil-foto'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Foto');
    el.innerHTML = '<div class="pf-wadah"><img src="' + esc(besar) + '" alt="' + esc(alt || '') + '" data-asli="' + esc(cad) + '" onerror="LN.gagalGambar(this)"></div>' +
      '<button class="pf-tutup" aria-label="Tutup foto">' + window.ik('x') + '</button><p class="pf-petunjuk">Ketuk dua kali untuk memperbesar</p>';
    document.body.appendChild(el);
    document.documentElement.classList.add('kunci-gulir');
    requestAnimationFrame(() => el.classList.add('buka'));
    const img = el.querySelector('img'), wadah = el.querySelector('.pf-wadah');
    let zoom = false;
    const tutup = () => { el.classList.remove('buka'); document.documentElement.classList.remove('kunci-gulir'); document.removeEventListener('keydown', esc_); window.removeEventListener('popstate', tutup); setTimeout(() => el.remove(), 220); };
    const esc_ = e => { if (e.key === 'Escape') { history.back(); } };
    el.querySelector('.pf-tutup').onclick = () => history.back();
    img.addEventListener('dblclick', e => {
      zoom = !zoom; el.classList.toggle('zoom', zoom);
      if (zoom) { const r = img.getBoundingClientRect(); requestAnimationFrame(() => { wadah.scrollLeft = (e.clientX - r.left) / r.width * img.scrollWidth - wadah.clientWidth / 2; wadah.scrollTop = (e.clientY - r.top) / r.height * img.scrollHeight - wadah.clientHeight / 2; }); }
    });
    wadah.addEventListener('click', e => { if (e.target === wadah && !zoom) history.back(); });
    document.addEventListener('keydown', esc_);
    try { history.pushState({ foto: 1 }, ''); } catch (e) { }
    window.addEventListener('popstate', tutup, { once: true });
    el.querySelector('.pf-tutup').focus();
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-lihat-foto]'); if (b) { e.preventDefault(); e.stopPropagation(); LN.lihatFoto(b.dataset.lihatFoto, (b.querySelector('.bf-isi') || {}).alt); } }, true);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-lihat-foto]')) { e.preventDefault(); LN.lihatFoto(e.target.dataset.lihatFoto); } });

  // ---------- pemilih emoji (chat, komentar, postingan forum) ----------
  const EMOJI = [
    ['😀', 'Wajah', '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 😎 🤗 🤭 🤔 🤫 😐 😑 😶 🙄 😏 😬 😌 😔 😪 😴 😷 🤒 🤕 🥵 🥶 😵 🤯 🥳 😕 😟 🙁 😮 😯 😲 😳 🥺 😢 😭 😱 😖 😣 😞 😓 😩 😫 😤 😡 😠 🤬'],
    ['👍', 'Tangan', '👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 👋 👏 🙌 👐 🤲 🤝 🙏 💪 ✍️ 👀 🧠 🫶'],
    ['❤️', 'Hati', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 ✨ 🔥 ⭐ 🌟 💫 🎉 🎊 🎁 🏆 🥇'],
    ['🍲', 'Makanan', '🍚 🍛 🍜 🍲 🍝 🍞 🥖 🍗 🍖 🐟 🦐 🦀 🍳 🥚 🥗 🌶️ 🍌 🍍 🥭 🍉 🍊 🥥 🍓 🍰 🍩 🍪 ☕ 🍵 🥤 🧃 🍺'],
    ['🌴', 'Alam', '🌴 🌳 🌿 🍀 🌺 🌸 🌻 🌊 🏝️ ⛰️ 🌋 🌅 🌄 🌙 ☀️ ⛅ 🌧️ ⛈️ 🌈 ⚡ 🐦 🦜 🐕 🐈 🐖 🐓 🐠 🐢'],
    ['⚽', 'Aktivitas', '⚽ 🏀 🏐 🏸 🥊 🎣 🏊 🚴 🎵 🎶 🎤 🎸 🥁 🎮 📚 ✏️ 💼 🛒 🛍️ 💰 💵 📱 💻 📷 🚗 🏍️ 🚤 🚢 ✈️ 🏠 🏫 🏥 ⛪ 🕌'],
    ['✅', 'Simbol', '✅ ☑️ ❌ ⚠️ ❗ ❓ 🆗 🆕 🆘 📍 📌 📢 📣 🔔 ⏰ 📅 📞 ☎️ 📩 🔗 💡 🇮🇩']
  ].map(k => [k[0], k[1], k[2].split(' ')]);
  LN.Emoji = {
    sisip(ta, e) {
      const a = ta.selectionStart != null ? ta.selectionStart : ta.value.length, b = ta.selectionEnd != null ? ta.selectionEnd : a;
      ta.value = ta.value.slice(0, a) + e + ta.value.slice(b);
      const pos = a + e.length; try { ta.setSelectionRange(pos, pos); } catch (x) { }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      const baru = [e].concat(S.get('emojiBaru', []).filter(x => x !== e)).slice(0, 16); S.set('emojiBaru', baru);
    },
    panel(tab) {
      const baru = S.get('emojiBaru', []);
      const kat = (baru.length ? [['🕘', 'Terakhir', baru]] : []).concat(EMOJI);
      const t = Math.min(tab || 0, kat.length - 1);
      return '<div class="emoji-tab" role="tablist">' + kat.map((k, i) => '<button type="button" role="tab" aria-selected="' + (i === t) + '" class="' + (i === t ? 'aktif' : '') + '" data-emoji-tab="' + i + '" aria-label="' + esc(k[1]) + '">' + k[0] + '</button>').join('') + '</div>' +
        '<div class="emoji-grid">' + kat[t][2].map(e => '<button type="button" data-emoji="' + esc(e) + '" aria-label="' + esc(e) + '">' + e + '</button>').join('') + '</div>';
    },
    /** Pasang pada akar yang berisi [data-emoji-tombol], textarea, dan .emoji-panel. */
    pasang(akar) {
      LN.$$('[data-emoji-tombol]', akar).forEach(btn => {
        if (btn.dataset.siap) return; btn.dataset.siap = '1';
        const wadah = btn.closest('form') || akar, ta = wadah.querySelector('textarea'), pn = wadah.querySelector('.emoji-panel');
        if (!ta || !pn) return;
        let tab = 0;
        const tampil = (buka) => {
          pn.hidden = !buka; btn.innerHTML = window.ik(buka ? 'keyboard' : 'smile'); btn.setAttribute('aria-label', buka ? 'Tutup emoji' : 'Emoji');
          wadah.classList.toggle('emoji-buka', buka);
          if (buka) { pn.innerHTML = LN.Emoji.panel(tab); ta.blur(); } else ta.focus();
        };
        btn.addEventListener('mousedown', e => e.preventDefault());
        btn.addEventListener('click', e => { e.preventDefault(); tampil(pn.hidden); });
        pn.addEventListener('mousedown', e => e.preventDefault());
        pn.addEventListener('click', e => {
          const t = e.target.closest('[data-emoji-tab]'); if (t) { tab = Number(t.dataset.emojiTab); pn.innerHTML = LN.Emoji.panel(tab); return; }
          const em = e.target.closest('[data-emoji]'); if (em) LN.Emoji.sisip(ta, em.dataset.emoji);
        });
        ta.addEventListener('focus', () => { if (!pn.hidden) { pn.hidden = true; btn.innerHTML = window.ik('smile'); wadah.classList.remove('emoji-buka'); } });
      });
    }
  };
  /** Pesan berisi 1–3 emoji saja → tampil besar (seperti WhatsApp). */
  LN.emojiSaja = t => { const s = String(t || '').trim(); if (!s || s.length > 24) return false; try { return /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|️|‍|\s|[\u{1F1E6}-\u{1F1FF}])+$/u.test(s) && (s.match(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]{2}/gu) || []).length <= 3; } catch (e) { return false; } };

  /** Ikon asli situs berita: ikon dari admin, atau favicon situs lewat layanan Google; cadangan = huruf awal. */
  LN.ikonSumber = (s, nama) => {
    const n = (s && s.nama) || nama || '';
    let u = s && s.ikon ? LN.img(s.ikon, 64) : '';
    if (!u && s && s.situs) { try { u = 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(new URL(s.situs).hostname); } catch (e) { } }
    const huruf = esc(LN.inisial(n).charAt(0) || '?');
    return u ? '<i class="ikon-sumber"><img src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.textContent=\'' + huruf + '\'"></i>' : '<i>' + huruf + '</i>';
  };

  /** Acak adil: urutan acak yang tetap selama satu sesi (tidak melompat saat halaman digambar ulang). */
  LN.acak = (arr, kunci) => {
    let benih = Number(sessionStorage.getItem('ln:benih'));
    if (!benih) { benih = Math.floor(Math.random() * 2147483646) + 1; try { sessionStorage.setItem('ln:benih', String(benih)); } catch (e) { } }
    const skor = id => { let h = benih ^ 0x9e3779b9; String(id).split('').forEach(c => { h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; }); return h; };
    return arr.slice().sort((a, b) => skor(kunci(a)) - skor(kunci(b)));
  };
  LN.gagalGambar = img => {
    const a = img.getAttribute('data-asli');
    if (a) { img.removeAttribute('data-asli'); img.src = a; return; }
    const hero = img.parentNode && img.parentNode.classList && img.parentNode.classList.contains('berita-utama') ? img.parentNode : null;
    if (hero) { hero.classList.add('tanpa-foto'); img.remove(); return; }   // berita utama: tanpa foto, bukan logo besar
    if (/(^|\s)(tl-gambar|tb-foto|br-gambar)(\s|$)/.test(img.className) || (img.parentNode && img.parentNode.classList && img.parentNode.classList.contains('pb-foto'))) {
      const ph = document.createElement('span'); ph.className = 'ph-berita ' + img.className; ph.setAttribute('aria-hidden', 'true'); ph.innerHTML = window.ik('news'); img.replaceWith(ph); return;   // gambar berita gagal → ikon berita
    }
    img.onerror = null; img.src = LN.base + 'assets/logo.png'; img.classList.add('gambar-gagal');
  };
  /** "PROPAM POLRES NABIRE" → "Propam Polres Nabire" (singkatan umum tetap kapital). */
  const SINGKATAN = ['PLN', 'RSUD', 'BPBD', 'SAR', 'TNI', 'POLRI', 'PDAM', 'KPU', 'DPRD', 'BPJS', 'IGD', 'UGD', 'RS', 'PMI', 'KUA', 'BNN', 'BMKG', 'ATM', 'WA', 'UMKM', 'II', 'III', 'IV', 'RT', 'RW', 'SMA', 'SMP', 'SD', 'SMK', 'PT', 'CV', 'BRI', 'BNI', 'BCA', 'BPN', 'KB', 'KM', 'PKK'];
  LN.rapiNama = t => {
    t = String(t || '').trim();
    const huruf = t.replace(/[^A-Za-z]/g, '');
    if (huruf.length < 6 || huruf !== huruf.toUpperCase()) return t;
    return t.toLowerCase().replace(/[a-z]+/g, (w) => SINGKATAN.indexOf(w.toUpperCase()) >= 0 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1));
  };

  // ---------- teks kaya: sanitasi HTML (izin terbatas) ----------
  const TAG_OK = { P: 'p', BR: 'br', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', UL: 'ul', OL: 'ol', LI: 'li', H3: 'h3', H4: 'h4', BLOCKQUOTE: 'blockquote', A: 'a', HR: 'hr', DIV: 'p', H1: 'h3', H2: 'h3', H5: 'h4', H6: 'h4' };
  /** Kembalikan HTML aman: hanya tag format dasar; tautan https/tel/mailto dibuka di tab baru. */
  LN.htmlAman = (html) => {
    const s = String(html || '');
    if (!/<[a-z!\/]/i.test(s)) return s.trim() ? s.trim().split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('') : '';
    let doc;
    try { doc = new DOMParser().parseFromString('<body>' + s + '</body>', 'text/html'); } catch (e) { return '<p>' + esc(s.replace(/<[^>]+>/g, ' ')) + '</p>'; }
    const jalan = (node) => {
      let out = '';
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) { out += esc(n.nodeValue); return; }
        if (n.nodeType !== 1) return;
        const tag = TAG_OK[n.tagName];
        if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE|NOSCRIPT|TEXTAREA|SELECT|BUTTON|FORM|IMG|VIDEO|AUDIO)$/.test(n.tagName)) return;
        if (!tag) { out += jalan(n); return; }
        if (tag === 'br' || tag === 'hr') { out += '<' + tag + '>'; return; }
        if (tag === 'a') {
          const h = String(n.getAttribute('href') || '').trim();
          const ok = /^(https:\/\/[^\s"<>]+|tel:\+?[\d\s-]{3,20}|mailto:[^\s"<>]+)$/i.test(h);
          out += ok ? '<a href="' + esc(h) + '"' + (/^https:/i.test(h) ? ' target="_blank" rel="noopener noreferrer nofollow"' : '') + '>' + jalan(n) + '</a>' : jalan(n);
          return;
        }
        out += '<' + tag + '>' + jalan(n) + '</' + tag + '>';
      });
      return out;
    };
    // tingkat atas: teks/inline lepas dibungkus <p> agar jarak paragraf konsisten
    const BLOK = /^(P|UL|OL|H[1-6]|BLOCKQUOTE|HR|DIV)$/;
    let out = '', ikat = '';
    const lepasIkat = () => { if (ikat.replace(/<br>/g, '').trim()) out += '<p>' + ikat.replace(/^(<br>)+|(<br>)+$/g, '') + '</p>'; ikat = ''; };
    doc.body.childNodes.forEach(n => {
      const tmp = document.createElement('div'); tmp.appendChild(n.cloneNode(true));
      const h = jalan(tmp);
      if (n.nodeType === 1 && BLOK.test(n.tagName)) { lepasIkat(); out += h; } else ikat += h;
    });
    lepasIkat();
    return out.replace(/<(p|h3|h4|li)>(\s|&nbsp;|<br>)*<\/\1>/g, '');
  };
  /** Teks polos dari HTML (untuk ringkasan di kartu). */
  LN.teksPolos = (html) => {
    const s = String(html || '');
    if (!/<[a-z]/i.test(s)) return s;
    const d = document.createElement('div');
    d.innerHTML = LN.htmlAman(s).replace(/<li>/g, '<li>• ').replace(/<\/(p|li|h3|h4|blockquote)>/g, '$& ').replace(/<br>/g, ' ');
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  };

  // ---------- editor teks kaya (pengumuman, loker, halaman legal) ----------
  // Pemakaian: html = LN.Editor.html(nama, nilai, placeholder); setelah disisipkan: LN.Editor.pasang(akar);
  // Nilai disalin ke <input type=hidden name=nama> setiap kali berubah, jadi formulir biasa tetap bekerja.
  LN.Editor = {
    html(nama, nilai, ph, tinggi) {
      const tb = [['bold', 'bold', 'Tebal'], ['italic', 'italic', 'Miring'], ['underline', 'underline', 'Garis bawah'], ['h', 'heading', 'Judul kecil'], ['ul', 'listul', 'Daftar berpoin'], ['ol', 'listol', 'Daftar bernomor'], ['quote', 'quote', 'Kutipan'], ['link', 'link', 'Tautan'], ['bersih', 'eraser', 'Hapus format']];
      return '<div class="editor" data-editor="' + esc(nama) + '"><div class="editor-alat" role="toolbar" aria-label="Format teks">' +
        tb.map(b => '<button type="button" data-cmd="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[2] + '">' + window.ik(b[1]) + '</button>').join('') + '</div>' +
        '<div class="editor-isi artikel" contenteditable="true" role="textbox" aria-multiline="true" data-ph="' + esc(ph || 'Tulis di sini…') + '"' + (tinggi ? ' style="min-height:' + tinggi + 'px"' : '') + '>' + LN.htmlAman(nilai) + '</div>' +
        '<input type="hidden" name="' + esc(nama) + '" value="' + esc(LN.htmlAman(nilai)) + '"></div>';
    },
    pasang(akar) {
      LN.$$('[data-editor]', akar).forEach(ed => {
        if (ed.dataset.siap) return; ed.dataset.siap = '1';
        const isi = ed.querySelector('.editor-isi'), simpan = ed.querySelector('input[type=hidden]');
        try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { }
        const sinkron = () => { simpan.value = LN.htmlAman(isi.innerHTML); ed.classList.toggle('kosong', !isi.textContent.trim() && !isi.querySelector('li')); };
        const status = () => {
          LN.$$('[data-cmd]', ed).forEach(b => {
            const c = b.dataset.cmd; let on = false;
            try {
              if (['bold', 'italic', 'underline'].indexOf(c) >= 0) on = document.queryCommandState(c);
              else if (c === 'ul') on = document.queryCommandState('insertUnorderedList');
              else if (c === 'ol') on = document.queryCommandState('insertOrderedList');
              else if (c === 'h' || c === 'quote') { const bl = String(document.queryCommandValue('formatBlock') || '').toLowerCase(); on = c === 'h' ? /h3|h4/.test(bl) : /blockquote/.test(bl); }
            } catch (e) { }
            b.classList.toggle('aktif', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        };
        const blok = (tag) => { const bl = String(document.queryCommandValue('formatBlock') || '').toLowerCase(); document.execCommand('formatBlock', false, bl.indexOf(tag) >= 0 ? '<p>' : '<' + tag + '>'); };
        ed.querySelector('.editor-alat').addEventListener('mousedown', e => { if (e.target.closest('[data-cmd]')) e.preventDefault(); });
        ed.querySelector('.editor-alat').addEventListener('click', async e => {
          const b = e.target.closest('[data-cmd]'); if (!b) return;
          const c = b.dataset.cmd;
          isi.focus();
          if (c === 'bold' || c === 'italic' || c === 'underline') document.execCommand(c);
          else if (c === 'ul') document.execCommand('insertUnorderedList');
          else if (c === 'ol') document.execCommand('insertOrderedList');
          else if (c === 'h') blok('h3');
          else if (c === 'quote') blok('blockquote');
          else if (c === 'bersih') { document.execCommand('removeFormat'); document.execCommand('formatBlock', false, '<p>'); document.execCommand('unlink'); }
          else if (c === 'link') {
            const sel = window.getSelection(), rentang = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
            const t = await UI.tanya({ judul: 'Sisipkan tautan', label: 'Alamat (https://…, atau nomor telepon)', placeholder: 'https://', ya: 'Sisipkan', maks: 400 });
            if (!t) return;
            let u = t.trim(); if (/^0\d{6,}|^\+?62\d{6,}/.test(u.replace(/[\s-]/g, ''))) u = 'tel:' + u.replace(/[\s-]/g, ''); else if (!/^(https:|mailto:|tel:)/i.test(u)) u = 'https://' + u.replace(/^http:\/\//i, '');
            isi.focus(); if (rentang) { sel.removeAllRanges(); sel.addRange(rentang); }
            if (rentang && !rentang.collapsed) document.execCommand('createLink', false, u); else document.execCommand('insertHTML', false, '<a href="' + esc(u) + '">' + esc(t.trim()) + '</a>&nbsp;');
          }
          sinkron(); status();
        });
        isi.addEventListener('paste', e => {
          // tempel sebagai teks biasa (format dari WA/Word sering berantakan), baris baru dipertahankan
          const teks = (e.clipboardData || window.clipboardData).getData('text/plain'); if (teks == null) return;
          e.preventDefault();
          document.execCommand('insertHTML', false, teks.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join(''));
          sinkron();
        });
        isi.addEventListener('input', sinkron);
        isi.addEventListener('keyup', status); isi.addEventListener('mouseup', status); isi.addEventListener('focus', status);
        sinkron();
      });
    }
  };
  LN.salin = async teks => {
    try { await navigator.clipboard.writeText(teks); UI.toast('Disalin.'); }
    catch (e) { const t = document.createElement('textarea'); t.value = teks; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); UI.toast('Disalin.'); } catch (x) { UI.toast('Gagal menyalin.', 'bad'); } t.remove(); }
  };
  /** Tautan bagikan. Di hosting yang punya /api/og (Vercel) → /s/<jenis>/<id> berisi pratinjau Open Graph
   *  sendiri (judul, deskripsi, gambar). Di hosting lain → tautan biasa ke halaman aplikasi. */
  LN.ogAktif = (() => { try { const c = JSON.parse(localStorage.getItem('ln:og') || 'null'); return !!(c && c.h === location.host && c.v); } catch (e) { return false; } })();
  LN.cekOg = () => {
    if (location.protocol !== 'https:') return;
    fetch('/api/og?cek=1', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => {
      LN.ogAktif = !!(j && j.og); try { localStorage.setItem('ln:og', JSON.stringify({ h: location.host, v: LN.ogAktif })); } catch (e) { }
    });
  };
  LN.linkApp = () => location.origin + location.pathname.replace(/index\.html$/, '');
  LN.linkBagi = (jenis, id, hash) => LN.ogAktif && location.pathname.replace(/index\.html$/, '') === '/'
    ? location.origin + '/s/' + jenis + (id ? '/' + encodeURIComponent(id) : '')
    : LN.linkApp() + (hash || '');
  LN.bagikan = async (o) => {
    const rekam = o.rekam; delete o.rekam;
    if (navigator.share) { try { await navigator.share(o); if (rekam && LN.rekamBagi) LN.rekamBagi(rekam); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    LN.salin((o.text ? o.text + '\n' : '') + (o.url || ''));
    if (rekam && LN.rekamBagi) LN.rekamBagi(rekam);
  };
  LN.muatSkrip = src => new Promise((ok, gagal) => {
    if (LN.$('script[data-src="' + src + '"]')) return ok();
    const s = document.createElement('script'); s.src = src; s.async = true; s.dataset.src = src;
    s.onload = () => ok(); s.onerror = () => { s.remove(); gagal(new Error('Gagal memuat ' + src)); };
    document.head.appendChild(s);
  });
  async function fetchWaktu(url, opsi, ms) {
    const c = window.AbortController ? new AbortController() : null;
    const t = c ? setTimeout(() => c.abort(), ms) : null;
    try { return await fetch(url, Object.assign({}, opsi, c ? { signal: c.signal } : {})); }
    finally { if (t) clearTimeout(t); }
  }

  // ---------- API ----------
  const Api = LN.Api = {
    token: S.get('token', ''),
    user: S.get('user', null),
    async _demo() {
      if (!LN._demoP) {
        LN._demoP = (async () => {
          await LN.muatSkrip(LN.base + 'demo/gas-mock.js');
          await LN.muatSkrip(LN.base + 'demo/backend-demo.js');
          const M = window.LN_GAS_MOCK;
          let st = null;
          try { const raw = localStorage.getItem('ln:demo:db'); if (raw) st = M.bacaJSON(raw); } catch (e) { st = null; }
          const env = M.buatLingkungan({ state: st, pemilik: 'pemilik@demo.local' });
          const B = window.LN_DEMO_BACKEND(env);
          if (!st) { B.setupAppEnvironment(); if (window.__aksesUji) B._uji.setSetelan_('akses_wilayah', window.__aksesUji); }   // __aksesUji: hanya untuk uji otomatis
          // tiruan pemicu 30 menit: perbarui berita RSS contoh
          const t = Date.parse(env.__state.props.RSS_TERAKHIR || '') || 0;
          if (Date.now() - t > 30 * 60000) { try { B.ambilBeritaOtomatis(); } catch (e) { console.warn(e); } }
          LN._demoEnv = env;
          return { B, env };
        })();
      }
      return LN._demoP;
    },
    _simpanDemo(env) {
      try { localStorage.setItem('ln:demo:db', env.__simpan()); }
      catch (e) { UI.toast('Penyimpanan HP penuh. Hapus beberapa foto contoh.', 'bad'); }
    },
    async get(p) {
      try {
        if (LN.demo) {
          const { B, env } = await this._demo();
          await jeda(120);
          const r = JSON.parse(B.doGet({ parameter: p }).getContent());
          this._simpanDemo(env);
          return r;
        }
        const res = await fetchWaktu(CONFIG.GAS_URL + '?' + new URLSearchParams(p), {}, 25000);
        return await res.json();
      } catch (e) {
        return { ok: false, pesan: navigator.onLine === false ? 'Tidak ada koneksi internet.' : 'Gagal terhubung ke server. Coba lagi.' };
      }
    },
    async post(aksi, data, tambahan) {
      const body = Object.assign({ aksi: aksi, token: this.token || '', data: data || {} }, tambahan || {});
      let r;
      try {
        if (LN.demo) {
          const { B, env } = await this._demo();
          await jeda(180);
          r = JSON.parse(B.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
          this._simpanDemo(env);
        } else {
          const res = await fetchWaktu(CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }, 30000);
          r = await res.json();
        }
      } catch (e) {
        return { ok: false, pesan: navigator.onLine === false ? 'Tidak ada koneksi internet.' : 'Gagal terhubung ke server. Coba lagi.' };
      }
      if (r && !r.ok && r.pesan === 'Aksi tidak dikenal.') { LN.serverLama = true; r.pesan = 'Fitur ini belum aktif di server. Admin perlu memperbarui Kode.gs lalu Deploy → Versi baru.'; LN.emit('serverLama'); }
      if (r && r.kode === 'SESI' && aksi !== 'login') { Auth.hapusSesi(); UI.toast(r.pesan, 'bad'); LN.emit('keluar'); }
      return r || { ok: false, pesan: 'Jawaban server kosong.' };
    },
    klik(jenis, id) { this.post('klik', null, { jenis: jenis, id: id }).catch(() => { }); }
  };

  // ---------- toast ----------
  const UI = LN.UI = window.UI = {};
  UI.toast = (pesan, jenis, ms) => {
    if (!pesan) return;
    let w = LN.$('.toast-wadah');
    if (!w) { w = document.createElement('div'); w.className = 'toast-wadah'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    const t = document.createElement('div');
    t.className = 'toast ' + (jenis || '');
    t.innerHTML = window.ik(jenis === 'bad' ? 'alert' : jenis === 'ok' ? 'checkc' : 'sparkle') + '<span>' + esc(pesan) + '</span>';
    w.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, ms || (jenis === 'bad' ? 4200 : 2800));
  };
  UI.hasil = (r, pesanOk) => { if (r && r.ok) UI.toast(pesanOk || r.pesan || 'Berhasil.', 'ok'); else UI.toast((r && r.pesan) || 'Terjadi masalah.', 'bad'); return r && r.ok; };
  UI.sibuk = (btn, ya) => {
    if (!btn) return;
    if (ya) { btn.dataset.teks = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="putar" style="width:18px;height:18px;border-width:3px;margin:0"></span> Memproses…'; }
    else { btn.disabled = false; if (btn.dataset.teks) btn.innerHTML = btn.dataset.teks; }
  };

  // ---------- lembar (bottom sheet) dengan tombol X dan tombol kembali HP ----------
  const tumpukan = [];
  let abaikanPop = 0, hashTunda = null;
  UI.lembar = (o) => {
    o = o || {};
    const tirai = document.createElement('div'); tirai.className = 'tirai';
    const L = document.createElement('div');
    L.className = 'lembar' + (o.penuh ? ' penuh' : '') + (o.lebar ? ' lebar' : '') + (o.judul ? '' : ' tanpa-judul') + (o.kelas ? ' ' + o.kelas : '');
    L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-label', o.judul || 'Detail');
    L.innerHTML = '<div class="lembar-kepala">' + (o.judul ? '<h2>' + esc(o.judul) + '</h2>' : '') +
      '<button type="button" class="lembar-tutup" aria-label="Tutup">' + window.ik('x') + '</button></div>' +
      '<div class="lembar-isi">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="lembar-kaki">' + o.kaki + '</div>' : '');
    document.body.appendChild(tirai); document.body.appendChild(L);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => { tirai.classList.add('buka'); L.classList.add('buka'); });
    tirai.addEventListener('click', () => {
      if (o.tutupLuar) return UI.tutup();
      L.classList.remove('goyang'); void L.offsetWidth; L.classList.add('goyang');
    });
    L.querySelector('.lembar-tutup').addEventListener('click', () => UI.tutup());
    const item = { L, tirai, o, fokusLama: document.activeElement };
    tumpukan.push(item);
    try { history.pushState({ lembar: tumpukan.length }, ''); } catch (e) { }
    setTimeout(() => { const f = L.querySelector('[autofocus]') || L.querySelector('.lembar-tutup'); if (f) f.focus({ preventScroll: true }); }, 60);
    if (o.siap) o.siap(L);
    return L;
  };
  function lepas(item) {
    item.L.classList.remove('buka'); item.tirai.classList.remove('buka');
    setTimeout(() => { item.L.remove(); item.tirai.remove(); }, 320);
    if (item.o.onTutup) try { item.o.onTutup(); } catch (e) { console.error(e); }
    if (item.fokusLama && item.fokusLama.focus) try { item.fokusLama.focus({ preventScroll: true }); } catch (e) { }
    if (!tumpukan.length) { document.body.style.overflow = ''; LN.emit('lembarKosong'); }
  }
  UI.tutup = (dariPop) => {
    const item = tumpukan.pop();
    if (!item) return;
    lepas(item);
    if (!dariPop) { abaikanPop++; history.back(); }
  };
  UI.adaLembar = () => tumpukan.length > 0;
  UI.lembarAtas = () => (tumpukan.length ? tumpukan[tumpukan.length - 1].L : null);
  /** Pindah halaman: tutup semua lembar dulu lalu ganti hash. */
  LN.ke = (hash) => {
    if (!tumpukan.length) { location.hash = hash; return; }
    const n = tumpukan.length;
    while (tumpukan.length) lepas(tumpukan.pop());
    abaikanPop += n; hashTunda = hash;
    history.go(-n);
  };
  window.addEventListener('popstate', () => {
    if (document.querySelector('.penampil-foto.buka, .cerita-layar')) return;   // penampil foto menangani tombol kembali sendiri
    if (abaikanPop > 0) {
      abaikanPop--;
      if (!abaikanPop && hashTunda) { const h = hashTunda; hashTunda = null; setTimeout(() => { location.hash = h; }, 0); }
      return;
    }
    if (tumpukan.length) lepas(tumpukan.pop());
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tumpukan.length && !document.querySelector('.penampil-foto.buka, .cerita-layar')) UI.tutup(); });

  UI.konfirmasi = (o) => new Promise(selesai => {
    let jawab = false;
    const L = UI.lembar({
      judul: o.judul || 'Yakin?',
      isi: '<p>' + esc(o.isi || '') + '</p>' + (o.ketik ? '<label class="field" style="margin-top:14px"><span>Ketik <b>' + esc(o.ketik) + '</b> untuk melanjutkan</span><input data-ketik autocomplete="off" autocapitalize="characters"></label>' : ''),
      kaki: '<button class="btn btn-soft" data-batal>Batal</button><button class="btn ' + (o.bahaya ? 'btn-bahaya' : 'btn-primary') + '" data-ya>' + esc(o.ya || 'Ya') + '</button>',
      onTutup: () => selesai(jawab)
    });
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    L.querySelector('[data-ya]').onclick = () => {
      if (o.ketik && L.querySelector('[data-ketik]').value.trim().toUpperCase() !== o.ketik) { UI.toast('Ketik ' + o.ketik + ' dulu.', 'bad'); return; }
      jawab = o.ketik ? L.querySelector('[data-ketik]').value.trim().toUpperCase() : true; UI.tutup();
    };
  });
  UI.tanya = (o) => new Promise(selesai => {
    let jawab = null;
    const L = UI.lembar({
      judul: o.judul,
      isi: (o.isi ? '<p class="muted" style="margin-bottom:12px">' + esc(o.isi) + '</p>' : '') +
        (o.pilihan ? '<div class="chips" style="flex-wrap:wrap;margin:0 0 12px;padding:0">' + o.pilihan.map(p => '<button type="button" class="chip" data-pilih="' + esc(p) + '">' + esc(p) + '</button>').join('') + '</div>' : '') +
        '<label class="field"><span>' + esc(o.label || 'Keterangan') + '</span><textarea data-jawab rows="3" maxlength="' + (o.maks || 300) + '" placeholder="' + esc(o.placeholder || '') + '"></textarea></label>',
      kaki: '<button class="btn btn-soft" data-batal>Batal</button><button class="btn ' + (o.bahaya ? 'btn-bahaya' : 'btn-primary') + '" data-ya>' + esc(o.ya || 'Kirim') + '</button>',
      onTutup: () => selesai(jawab)
    });
    let pilih = '';
    LN.$$('[data-pilih]', L).forEach(b => b.onclick = () => { LN.$$('[data-pilih]', L).forEach(x => x.classList.remove('aktif')); b.classList.add('aktif'); pilih = b.dataset.pilih; });
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    L.querySelector('[data-ya]').onclick = () => {
      const t = L.querySelector('[data-jawab]').value.trim();
      if (o.pilihan && !pilih) { UI.toast('Pilih salah satu alasan.', 'bad'); return; }
      if (o.wajib && !t) { UI.toast('Isi keterangan dulu.', 'bad'); return; }
      jawab = o.pilihan ? { pilihan: pilih, teks: t } : t; UI.tutup();
    };
  });

  // ---------- tema ----------
  /** Mode gelap otomatis: aktif malam (18.00–06.00 jam HP), mati siang. Tombol manual berlaku sampai pergantian
   *  siang/malam berikutnya, lalu kembali otomatis. */
  LN.tema = {
    malam: (d) => { const j = (d || new Date()).getHours(); return j >= 18 || j < 6; },
    batas() { const d = new Date(), j = d.getHours(), b = new Date(d); b.setMinutes(0, 0, 0); if (j < 6) b.setHours(6); else if (j < 18) b.setHours(18); else { b.setDate(b.getDate() + 1); b.setHours(6); } return b.getTime(); },
    nilai() { const t = S.get('tema', 'auto'); if (t && typeof t === 'object') return t.s > Date.now() ? t.v : 'auto'; return t === 'gelap' || t === 'terang' ? 'auto' : t; },
    terap() {
      const v = this.nilai();
      const gelap = v === 'gelap' || (v === 'auto' && this.malam());
      document.documentElement.dataset.theme = gelap ? 'dark' : 'light';
      const m = LN.$('meta[name="theme-color"]'); if (m) m.content = gelap ? '#0F2230' : '#ffffff';
    },
    ganti() { const g = document.documentElement.dataset.theme === 'dark'; S.set('tema', { v: g ? 'terang' : 'gelap', s: this.batas() }); this.terap(); },
    ket() { return this.nilai() === 'auto' ? 'Otomatis · gelap 18.00–06.00' : 'Manual sampai ' + (this.malam() ? 'pagi' : 'malam'); }
  };
  LN.tema.terap();
  setInterval(() => { const a = document.documentElement.dataset.theme; LN.tema.terap(); if (a !== document.documentElement.dataset.theme) LN.emit('tema'); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) LN.tema.terap(); });
  LN.terapWarna = (cfg) => {
    if (!cfg) return;
    const r = document.documentElement.style;
    if (/^#[0-9a-f]{6}$/i.test(cfg.warna_primer || '')) r.setProperty('--primary', cfg.warna_primer);
    if (/^#[0-9a-f]{6}$/i.test(cfg.warna_aksen || '')) r.setProperty('--primary-2', cfg.warna_aksen);
    S.set('boot', { primer: cfg.warna_primer, aksen: cfg.warna_aksen, nama: cfg.nama_app, logo: cfg.logo });
  };
  LN.logo = (cfg) => (cfg && cfg.logo ? LN.img(cfg.logo, 256) : '') || LN.base + 'assets/logo.png';

  // ---------- splash berbasis status nyata ----------
  LN.splash = {
    el: () => document.getElementById('splash'),
    step(pct, pesan) {
      const s = this.el(); if (!s) return;
      const bar = s.querySelector('.splash-bar i'); if (bar) bar.style.width = Math.max(8, Math.min(100, pct)) + '%';
      if (pesan) { const p = s.querySelector('.splash-pesan'); if (p) p.textContent = pesan; }
    },
    selesai() {
      const s = this.el(); if (!s) return;
      this.step(100);
      s.classList.add('pudar');
      setTimeout(() => { s.remove(); LN.emit('siap'); }, 420);
    },
    gagal(pesan, ulang) {
      const s = this.el(); if (!s) return;
      this.step(100, pesan || 'Gagal memuat data.');
      const b = s.querySelector('[data-coba]');
      if (b) { b.hidden = false; b.onclick = () => { b.hidden = true; this.step(10, 'Mencoba lagi…'); ulang && ulang(); }; }
    }
  };

  // ---------- PWA ----------
  LN.pwa = {
    prompt: window.__bip || null,
    init(cfg) {
      window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.prompt = e; LN.emit('pwa'); });
      window.addEventListener('appinstalled', () => { this.prompt = null; UI.toast('Aplikasi terpasang. Buka dari layar utama HP.', 'ok'); LN.emit('pwa'); this.catat('prompt'); });
      if (this.terpasang()) { document.documentElement.classList.add('standalone'); setTimeout(() => this.catat('standalone'), 4000); }
      this.manifest(cfg);
      if ('serviceWorker' in navigator && !window.LN_BASE && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        navigator.serviceWorker.register('sw.js').catch(() => { });
      }
    },
    platform() { const u = navigator.userAgent; return /iphone|ipad|ipod/i.test(u) ? 'ios' : /android/i.test(u) ? 'android' : /windows|macintosh|linux|cros/i.test(u) ? 'desktop' : 'lain'; },
    perangkat() { let id = S.get('perangkat'); if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); S.set('perangkat', id); } return id; },
    /** Catat pemasangan satu kali per perangkat (untuk statistik di dasbor). */
    catat(cara) {
      if (LN.halAdmin) return;
      if (S.get('pasangDicatat')) return;
      S.set('pasangDicatat', Date.now());
      Api.post('pasang', null, { perangkat: this.perangkat(), platform: this.platform(), cara: cara, token: Api.token || '' }).catch(() => { });
    },
    bisaPasang() { return !this.terpasang() && (!!this.prompt || this.platform() === 'ios'); },
    terpasang: () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true,
    manifest(cfg) {
      cfg = cfg || {};
      const dir = window.LN_BASE ? location.origin + '/' : location.origin + location.pathname.replace(/[^/]*$/, '');
      const aset = new URL(LN.base + 'assets/', location.href).href;
      const nama = cfg.nama_app || 'Link Nabire';
      const m = {
        id: dir, name: nama, short_name: nama.slice(0, 12), description: cfg.tagline || '', start_url: dir, scope: dir, display: 'standalone',
        background_color: '#F4F8FA', theme_color: cfg.warna_primer || '#19628B', lang: 'id',
        icons: [{ src: aset + 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: aset + 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: aset + 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
      };
      let l = LN.$('link[rel="manifest"]');
      if (!l) { l = document.createElement('link'); l.rel = 'manifest'; document.head.appendChild(l); }
      try { l.href = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' })); } catch (e) { }
    },
    async pasang() {
      if (this.terpasang()) { UI.toast('Aplikasi sudah terpasang di HP ini.'); return; }
      if (this.prompt) {
        const p = this.prompt; this.prompt = null;
        p.prompt();
        try { await p.userChoice; } catch (e) { }
        LN.emit('pwa');
        return;
      }
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      UI.lembar({
        judul: 'Pasang di layar utama',
        isi: ios
          ? '<ol class="tumpuk" style="padding-left:20px"><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambahkan ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol>'
          : '<ol class="tumpuk" style="padding-left:20px"><li>Buka halaman ini di <b>Chrome</b>.</li><li>Ketuk menu <b>⋮</b> di kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li></ol><p class="muted kecil" style="margin-top:12px">Bila dibuka dari WhatsApp/Facebook, pilih dulu "Buka di Chrome".</p>'
      });
    }
  };

  // ---------- lokasi & batas wilayah ----------
  const Geo = LN.Geo = {
    poligon(cfg) { try { const p = JSON.parse(cfg.wilayah); return Array.isArray(p) && p.length > 2 ? p : null; } catch (e) { return null; } },
    dalam(lat, lng, cfg) {
      const poli = this.poligon(cfg); if (!poli) return false;
      let d = false;
      for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
        const xi = poli[i][0], yi = poli[i][1], xj = poli[j][0], yj = poli[j][1];
        if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) d = !d;
      }
      if (d) return true;
      const kx = 111.32 * Math.cos(lat * Math.PI / 180), ky = 110.57; let min = Infinity;
      for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
        const ax = (poli[j][0] - lng) * kx, ay = (poli[j][1] - lat) * ky, bx = (poli[i][0] - lng) * kx, by = (poli[i][1] - lat) * ky;
        const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? -(ax * dx + ay * dy) / L : 0; t = Math.max(0, Math.min(1, t));
        min = Math.min(min, Math.hypot(ax + t * dx, ay + t * dy));
      }
      return min <= (Number(cfg.toleransi_km) || 0);
    },
    cek(cfg, segar) {
      return new Promise(selesai => {
        if (!navigator.geolocation) return selesai({ status: 'galat', pesan: 'HP ini tidak mendukung GPS di browser.' });
        if (!window.isSecureContext) return selesai({ status: 'galat', pesan: 'Lokasi hanya bisa dicek di alamat https.' });
        navigator.geolocation.getCurrentPosition(pos => {
          const lat = pos.coords.latitude, lng = pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0);
          selesai({ status: this.dalam(lat, lng, cfg) ? 'lolos' : 'luar', lat, lng, acc });
        }, err => {
          selesai({ status: 'galat', pesan: err.code === 1 ? 'Izin lokasi ditolak.' : err.code === 3 ? 'GPS terlalu lama merespons.' : 'Lokasi tidak bisa dibaca.' });
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: segar ? 0 : 120000 });
      });
    },
    simpan(h) { S.set('gerbang', { status: h.status, lat: h.lat, lng: h.lng, t: Date.now() }); },
    tersimpan: () => S.get('gerbang', null),
    lolos(cfg) {
      if (Api.user) return true;
      const g = S.get('gerbang', null);
      const hari = Number(cfg && cfg.lolos_hari) || 30;
      return !!(g && g.status === 'lolos' && Date.now() - g.t < hari * 864e5);
    }
  };

  // ---------- halaman legal: Disclaimer, Syarat & Ketentuan, Kebijakan Privasi ----------
  // Teks bawaan memakai {app}, {pengelola}, {kontak}. Admin bisa mengganti isi lewat dasbor (Tampilan > Halaman legal).
  const LEGAL = {
    disclaimer: ['Disclaimer (Penafian)', 'shield', `
<p><b>{app}</b> adalah aplikasi direktori dan informasi komunitas untuk warga Kabupaten Nabire. Isi aplikasi dikirim oleh warga, dikelola admin, dan sebagian dikumpulkan otomatis dari sumber publik seperti situs berita lokal.</p>
<h3>1. Informasi bersifat publik</h3>
<p>Semua nomor telepon, tautan grup WhatsApp, akun media sosial, situs web, lapak, produk, lowongan kerja, pengumuman, dan isi lain yang tampil di {app} bersifat <b>publik</b> dan disajikan <b>"sebagaimana adanya"</b>. Pengelola tidak menjamin kebenaran, kelengkapan, keaslian, ketepatan waktu, maupun keamanan informasi tersebut.</p>
<h3>2. {app} bukan pihak dalam transaksi</h3>
<p>{app} tidak menjual barang atau jasa, tidak menerima pembayaran, dan <b>bukan perantara maupun penjamin</b> transaksi. Pemesanan produk, lamaran kerja, dan komunikasi lain dilakukan langsung antara Anda dan pihak lain melalui WhatsApp, telepon, atau kanal lain, dan sepenuhnya menjadi tanggung jawab masing-masing pihak.</p>
<h3>3. Penipuan dan kerugian</h3>
<p>Pengelola {app} <b>tidak bertanggung jawab</b> atas penipuan, kerugian uang atau barang, kerugian materiil maupun immateriil, atau akibat lain yang timbul dari penggunaan informasi, nomor, tautan, produk, loker, chat, atau interaksi dengan pengguna lain, baik di dalam maupun di luar aplikasi.</p>
<h3>4. Nomor darurat</h3>
<p>Nomor darurat ditampilkan untuk memudahkan warga. Ketersediaan layanan ada pada instansi masing-masing. Bila nomor lokal tidak tersambung, gunakan nomor nasional: <b>110</b> (Polisi), <b>112</b> (Panggilan darurat), <b>113</b> (Pemadam), <b>119</b> (Ambulans).</p>
<h3>5. Konten dan situs pihak ketiga</h3>
<p>Berita dari situs lain tetap milik penerbitnya. {app} hanya menampilkan judul, ringkasan singkat, gambar pratinjau, dan tautan ke artikel asli. Halaman web yang dibuka di dalam aplikasi serta tautan luar dikelola pihak lain dan tunduk pada kebijakan mereka. Pemilik konten dapat meminta penghapusan melalui admin.</p>
<h3>6. Asisten dan chat</h3>
<p>Jawaban asisten (termasuk yang memakai AI) bisa keliru atau tidak lengkap; periksa kembali informasi penting. Isi chat dan forum adalah pendapat masing-masing pengirim, bukan pendapat pengelola.</p>
<h3>7. Tips agar tetap aman</h3>
<ul><li>Jangan mentransfer uang sebelum yakin penjual atau pemberi kerja dapat dipercaya. Utamakan bertemu langsung atau bayar di tempat.</li><li>Lowongan kerja resmi <b>tidak memungut biaya</b> pendaftaran, pelatihan, atau seragam.</li><li>Jangan membagikan kode OTP, PIN, kata sandi, foto KTP, atau data rekening kepada siapa pun.</li><li>Waspadai harga yang terlalu murah, desakan untuk cepat membayar, dan tautan mencurigakan.</li><li>Laporkan isi mencurigakan lewat tombol <b>Laporkan</b>, dan laporkan penipuan ke polisi.</li></ul>
<p>Dengan memakai {app}, Anda memahami dan menerima Disclaimer ini. Hubungi admin: {kontak}.</p>`],
    syarat: ['Syarat & Ketentuan', 'doc', `
<p>Syarat & Ketentuan ini mengatur penggunaan aplikasi <b>{app}</b> yang dikelola oleh <b>{pengelola}</b>. Dengan membuat akun, mengirim isi, atau memakai aplikasi, Anda menyatakan telah membaca, memahami, dan <b>menyetujui</b> Syarat & Ketentuan, Disclaimer, dan Kebijakan Privasi. Bila tidak setuju, mohon tidak menggunakan aplikasi ini.</p>
<h3>1. Akun</h3>
<ul><li>Pendaftaran memakai akun Google; data yang Anda isi (nama, nomor HP, distrik) harus benar.</li><li>Satu orang satu akun. Dilarang meniru identitas orang atau instansi lain.</li><li>Anda bertanggung jawab menjaga kerahasiaan kata sandi dan atas semua aktivitas di akun Anda.</li><li>Pengguna di bawah 17 tahun sebaiknya memakai aplikasi dengan pendampingan orang tua atau wali.</li></ul>
<h3>2. Isi yang Anda kirim</h3>
<p>Isi meliputi link dan kontak, lapak, produk, berita, loker, topik, komentar, chat, foto, dan laporan. Dengan mengirim isi, Anda menyatakan bahwa:</p>
<ul><li>isi tersebut <b>benar</b>, tidak menyesatkan, dan Anda berhak membagikannya;</li><li>isi tersebut <b>menjadi tanggung jawab Anda sepenuhnya</b>, termasuk secara hukum;</li><li>Anda mengizinkan isi itu ditampilkan secara publik di {app}. Nomor WA pada lapak dan loker akan terlihat publik.</li></ul>
<h3>3. Yang dilarang</h3>
<ul><li>Penipuan, investasi bodong, arisan/pinjaman ilegal, judi, dan skema berantai.</li><li>Narkoba, minuman keras ilegal, senjata, satwa dilindungi, barang curian, dan barang/jasa terlarang lainnya.</li><li>Pornografi, kekerasan, SARA, ujaran kebencian, perundungan, ancaman, dan hoaks.</li><li>Menyebarkan data pribadi orang lain tanpa izin.</li><li>Lowongan kerja yang memungut biaya dari pelamar.</li><li>Spam, iklan berulang, dan pelanggaran hak cipta atau merek.</li></ul>
<h3>4. Moderasi</h3>
<p>Admin berhak menyetujui, menolak, menyembunyikan, atau menghapus isi, serta membisukan atau memblokir akun yang melanggar, dengan atau tanpa pemberitahuan. Isi yang dilaporkan beberapa warga dapat disembunyikan otomatis sampai diperiksa.</p>
<h3>5. Batasan tanggung jawab</h3>
<p>Sejauh diizinkan hukum, pengelola, admin, dan pembuat aplikasi tidak bertanggung jawab atas kerugian apa pun yang timbul dari penggunaan aplikasi, isi yang dikirim pengguna, atau transaksi antara pengguna dan pihak lain. Anda setuju <b>membebaskan pengelola dari tuntutan</b> pihak mana pun yang timbul akibat isi atau perbuatan Anda.</p>
<h3>6. Layanan</h3>
<p>{app} disediakan gratis tanpa jaminan selalu tersedia. Fitur dapat diubah, dihentikan sementara, atau dihentikan sewaktu-waktu.</p>
<h3>7. Perubahan syarat</h3>
<p>Syarat ini dapat diperbarui. Bila ada perubahan penting, Anda akan diminta menyetujui versi terbaru sebelum mengirim isi lagi.</p>
<h3>8. Hukum yang berlaku</h3>
<p>Syarat ini tunduk pada hukum Republik Indonesia. Perselisihan diupayakan selesai secara musyawarah terlebih dahulu.</p>
<p>Kontak pengelola: {kontak}.</p>`],
    privasi: ['Kebijakan Privasi', 'lock', `
<p>Kebijakan ini menjelaskan data apa yang dikumpulkan <b>{app}</b>, untuk apa, dan pilihan Anda. Kami berupaya mengikuti prinsip Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
<h3>1. Data yang dikumpulkan</h3>
<ul><li><b>Dari akun Google:</b> nama, alamat email, dan foto profil.</li><li><b>Yang Anda isi:</b> nomor HP/WhatsApp, distrik, kelurahan, serta isi yang Anda kirim (lapak, produk, link, komentar, chat, foto).</li><li><b>Lokasi:</b> titik GPS saat pengecekan wilayah, untuk memastikan Anda warga Kabupaten Nabire.</li><li><b>Data teknis:</b> jumlah kunjungan dan klik (tanpa identitas), serta pengaturan yang disimpan di HP Anda.</li></ul>
<h3>2. Yang tampil ke publik</h3>
<p>Nama tampil, foto profil, dan distrik muncul bersama isi, komentar, dan chat Anda. Nomor WA tampil hanya pada lapak dan loker yang Anda buat. <b>Email dan nomor HP akun tidak ditampilkan</b> ke publik.</p>
<h3>3. Untuk apa data dipakai</h3>
<ul><li>Memverifikasi warga dan menjaga keamanan aplikasi.</li><li>Menampilkan isi yang Anda kirim dan menghubungi Anda bila perlu (misalnya hasil persetujuan kiriman).</li><li>Menindaklanjuti laporan penyalahgunaan.</li></ul>
<h3>4. Penyimpanan dan keamanan</h3>
<p>Data disimpan di Google Sheets dan Google Drive milik pengelola. Kata sandi tidak disimpan apa adanya, melainkan dalam bentuk acak (hash). Hanya admin yang dapat melihat data akun.</p>
<h3>5. Layanan pihak ketiga</h3>
<p>Aplikasi memakai Google (login, penyimpanan), WhatsApp (saat Anda menekan tombol WA), situs berita (saat membuka artikel), dan bila diaktifkan admin, Google Gemini untuk menjawab pertanyaan di asisten (pertanyaan Anda dikirim ke layanan tersebut tanpa email/nomor HP).</p>
<h3>6. Hak Anda</h3>
<p>Anda dapat melihat dan mengubah profil di menu Akun, menghapus kiriman sendiri, serta meminta penghapusan akun dan data kepada admin.</p>
<p>Kontak pengelola: {kontak}.</p>`]
  };
  LN.Legal = {
    JENIS: LEGAL,
    judul: j => (LEGAL[j] || [])[0] || '',
    ikon: j => (LEGAL[j] || [])[1] || 'doc',
    html(j, cfg) {
      cfg = cfg || LN.cfg || {};
      const app = esc(cfg.nama_app || 'Link Nabire'), pengelola = esc(cfg.pengelola || 'pengelola aplikasi');
      const wa = cfg.wa_admin ? '<a href="https://wa.me/' + esc(cfg.wa_admin) + '">WhatsApp admin</a>' : 'menu Akun › Hubungi admin';
      const kontak = wa + (cfg.email_pengelola ? ' atau email <a href="mailto:' + esc(cfg.email_pengelola) + '">' + esc(cfg.email_pengelola) + '</a>' : '');
      const sumber = String(cfg['legal_' + j] || '').trim() || (LEGAL[j] || [])[2] || '';
      return LN.htmlAman(sumber.replace(/\{app\}/g, app).replace(/\{pengelola\}/g, pengelola).replace(/\{kontak\}/g, kontak));
    },
    /** Kotak centang persetujuan (dipakai saat daftar & lengkapi akun). */
    centang(nama, teks) {
      return '<label class="setuju"><input type="checkbox" name="' + esc(nama || 'setuju') + '" value="1"><span>' + (teks || 'Saya telah membaca dan menyetujui <a href="#/legal/syarat" data-legal="syarat">Syarat & Ketentuan</a>, <a href="#/legal/disclaimer" data-legal="disclaimer">Disclaimer</a>, dan <a href="#/legal/privasi" data-legal="privasi">Kebijakan Privasi</a>.') + '</span></label>';
    },
    /** Pernyataan tanggung jawab sebelum mengirim data (link, lapak, loker, berita). */
    pernyataan() { return this.centang('setuju', 'Saya menyatakan data ini <b>benar</b> dan <b>menjadi tanggung jawab saya</b>. Saya memahami data ini tampil publik sesuai <a href="#/legal/syarat" data-legal="syarat">Syarat & Ketentuan</a>.'); },
    /** Buka teks legal sebagai lembar (tanpa meninggalkan formulir yang sedang diisi). */
    buka(j) { UI.lembar({ judul: LN.Legal.judul(j), lebar: true, isi: '<div class="artikel legal">' + LN.Legal.html(j) + '</div>' }); }
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-legal], a[href^="#/legal/"]'); if (!a) return;
    const g = document.getElementById('gerbang');
    if (UI.adaLembar() || (g && !g.hidden) || LN.halAdmin) { e.preventDefault(); LN.Legal.buka(a.dataset.legal || a.getAttribute('href').split('/').pop()); }
  });

  // ---------- login: daftar wajib Google, masuk bisa email/nomor HP + kata sandi ----------
  const Auth = LN.Auth = {
    dalamAplikasi: () => /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|;\s?wv\)/i.test(navigator.userAgent),
    hapusSesi() { Api.token = ''; Api.user = null; S.del('token'); S.del('user'); },
    setUser(u) { Api.user = u; S.set('user', u); LN.emit('user', u); },
    geo() { const g = Geo.tersimpan(); return g && g.lat != null ? { lat: g.lat, lng: g.lng } : null; },
    _hasil(r) {
      if (!r.ok) { UI.toast(r.pesan, 'bad'); return false; }
      Api.token = r.data.token; S.set('token', r.data.token);
      Auth.setUser(r.data.user);
      UI.toast(r.pesan, 'ok');
      LN.emit('masuk', r.data.user);
      return true;
    },
    async kredensial(idToken, opsi) {
      opsi = opsi || {};
      return Auth._hasil(await Api.post('login', null, { idToken: idToken, geo: Auth.geo(), distrik: opsi.distrik || '', kelurahan: opsi.kelurahan || '', setuju: opsi.setuju === true }));
    },
    async masukSandi(id, sandi) { return Auth._hasil(await Api.post('loginSandi', null, { id: id, sandi: sandi, geo: Auth.geo() })); },
    keluar() {
      Auth.hapusSesi();
      try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) { }
      UI.toast('Anda sudah keluar.');
      LN.emit('keluar');
    },
    async muatGsi() { await LN.muatSkrip('https://accounts.google.com/gsi/client'); let n = 0; while (!(window.google && google.accounts && google.accounts.id) && n++ < 50) await jeda(100); },
    /** Bagian tombol Google (atau akun contoh di mode contoh). */
    _google(teksTombol) {
      const ik = window.ik;
      if (LN.demo) {
        const akun = [
          ['demo:siti.contoh@demo.local|Mama Siti', 'Mama Siti', 'Warga, punya lapak'],
          ['demo:andi.contoh@demo.local|Andi', 'Andi', 'Kontributor berita & loker'],
          ['demo:admin.contoh@demo.local|Admin Contoh', 'Admin Contoh', 'Admin'],
          ['demo:pemilik@demo.local|Pemilik', 'Pemilik', 'Superadmin'],
          ['demo:warga.baru@demo.local|Warga Baru', 'Warga Baru', 'Akun baru (alur daftar)']
        ];
        return '<div class="banner warn" style="margin-bottom:10px">' + ik('sparkle') + '<span><b>Mode contoh:</b> pilih akun Google tiruan.</span></div>' +
          '<div class="kartu menu-daftar">' + akun.map(a => '<button type="button" data-demo="' + esc(a[0]) + '"><span class="avatar kecil">' + esc(LN.inisial(a[1])) + '</span><span><b>' + esc(a[1]) + '</b><br><small class="muted">' + esc(a[2]) + '</small></span><span class="kanan">' + ik('chevr') + '</span></button>').join('') + '</div>';
      }
      if (Auth.dalamAplikasi()) {
        const intent = /android/i.test(navigator.userAgent) ? 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end' : '';
        return '<div class="banner warn">' + ik('alert') + '<span>Google tidak mengizinkan login dari browser bawaan WhatsApp/Facebook/Instagram. Buka di Chrome atau Safari.</span></div>' +
          '<div class="tumpuk" style="margin-top:12px">' + (intent ? '<a class="btn btn-primary btn-blok" href="' + esc(intent) + '">' + ik('external') + ' Buka di Chrome</a>' : '') +
          '<button type="button" class="btn btn-soft btn-blok" data-salin-url>' + ik('copy') + ' Salin link aplikasi</button></div>';
      }
      if (!window.CONFIG.GOOGLE_CLIENT_ID) return '<div class="banner bad">' + ik('alert') + '<span>GOOGLE_CLIENT_ID belum diisi di js/config.js.</span></div>';
      return '<div class="google-wadah" data-google data-teks="' + (teksTombol || 'continue_with') + '"><div class="putar"></div></div>';
    },
    /** Lembar masuk/daftar. opsi.tab = 'masuk' | 'daftar'; opsi.verifikasi = minta distrik (jalur verifikasi admin). */
    buka(opsi) {
      opsi = opsi || {};
      const ik = window.ik;
      const cfg = LN.cfg || {};
      let distrik = [];
      try { distrik = JSON.parse(cfg.distrik || '[]'); } catch (e) { }
      let tab = opsi.verifikasi ? 'daftar' : (opsi.tab || 'masuk');
      const pilihDistrik = opsi.verifikasi ? '<div class="banner" style="margin-bottom:12px">' + ik('help') + '<span>Lokasi Anda belum terbaca di Kabupaten Nabire. Pilih distrik, lalu daftar dengan Google. Admin akan memverifikasi akun Anda.</span></div>' +
        '<label class="field"><span>Distrik</span><select data-distrik><option value="">Pilih distrik…</option>' + distrik.map(d => '<option>' + esc(d) + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Kelurahan / kampung</span><input data-kelurahan maxlength="80" placeholder="Contoh: Siriwini"></label>' : '';
      const panelMasuk = '<form data-panel="masuk" class="auth-panel" novalidate autocomplete="on">' +
        '<label class="field"><span>Email atau nomor HP</span><input name="id" autocomplete="username" inputmode="email" placeholder="nama@gmail.com atau 0812…" required></label>' +
        '<label class="field"><span>Kata sandi</span><span class="input-sandi"><input name="sandi" type="password" autocomplete="current-password" required><button type="button" class="btn-ikon" data-lihat-sandi aria-label="Tampilkan kata sandi">' + ik('eye') + '</button></span></label>' +
        '<button class="btn btn-primary btn-blok" type="submit">' + ik('lock') + ' Masuk</button>' +
        '<button type="button" class="btn-teks btn-blok" data-lupa>Lupa kata sandi?</button>' +
        '<div class="pemisah-teks"><span>atau masuk dengan Google</span></div>' + Auth._google('signin_with') + '</form>';
      const panelDaftar = '<div data-panel="daftar" class="auth-panel">' +
        '<ol class="langkah-daftar"><li><b>Daftar dengan akun Google (Gmail)</b><small>Nama, email, dan foto terisi otomatis.</small></li><li><b>Lengkapi akun</b><small>Nomor HP, distrik, dan kata sandi untuk masuk berikutnya.</small></li></ol>' +
        pilihDistrik + LN.Legal.centang('setujuDaftar') + '<div class="kunci-setuju terkunci" data-kunci-setuju>' + Auth._google('signup_with') + '</div><p class="muted kecil tengah" style="margin-top:12px">Pendaftaran hanya lewat Google agar setiap akun terverifikasi.</p></div>';
      const L = UI.lembar({
        judul: opsi.judul || 'Akun ' + (cfg.nama_app || 'Link Nabire'),
        isi: (opsi.alasan ? '<p class="muted" style="margin-bottom:12px">' + esc(opsi.alasan) + '</p>' : '') +
          '<div class="segmen" role="tablist"><button type="button" role="tab" data-tab="masuk">Masuk</button><button type="button" role="tab" data-tab="daftar">Daftar baru</button></div>' + panelMasuk + panelDaftar
      });
      const atur = t => {
        tab = t;
        LN.$$('[data-tab]', L).forEach(b => { b.classList.toggle('aktif', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
        LN.$$('[data-panel]', L).forEach(p => { p.hidden = p.dataset.panel !== t; });
      };
      atur(tab);
      LN.$$('[data-tab]', L).forEach(b => b.onclick = () => atur(b.dataset.tab));
      const cs = L.querySelector('[name="setujuDaftar"]'), ks = L.querySelector('[data-kunci-setuju]');
      if (cs && ks) { cs.onchange = () => ks.classList.toggle('terkunci', !cs.checked); ks.addEventListener('click', () => { if (!cs.checked) UI.toast('Centang persetujuan Syarat & Ketentuan dulu.', 'bad'); }, true); }
      const lanjut = () => LN.ke(opsi.lalu || location.hash || '#/');
      const ambilOpsi = () => {
        if (tab === 'daftar') { const c = L.querySelector('[name="setujuDaftar"]'); if (c && !c.checked) { UI.toast('Centang persetujuan Syarat & Ketentuan dulu.', 'bad'); return null; } }
        const setuju = tab === 'daftar';
        if (!opsi.verifikasi || tab !== 'daftar') return { setuju: setuju };
        const d = L.querySelector('[data-distrik]').value;
        if (!d) { UI.toast('Pilih distrik dulu.', 'bad'); return null; }
        return { distrik: d, kelurahan: L.querySelector('[data-kelurahan]').value.trim(), setuju: setuju };
      };
      const f = L.querySelector('[data-panel="masuk"]');
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const id = f.id.value.trim(), sandi = f.sandi.value;
        if (!id || !sandi) { UI.toast('Isi email/nomor HP dan kata sandi.', 'bad'); return; }
        const b = f.querySelector('[type=submit]'); UI.sibuk(b, true);
        const ok = await Auth.masukSandi(id, sandi);
        UI.sibuk(b, false);
        if (ok) lanjut();
      });
      L.querySelector('[data-lihat-sandi]').onclick = (e) => { const i = f.sandi; i.type = i.type === 'password' ? 'text' : 'password'; e.currentTarget.setAttribute('aria-label', i.type === 'password' ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'); };
      L.querySelector('[data-lupa]').onclick = () => UI.lembar({ judul: 'Lupa kata sandi', isi: '<ol class="tumpuk" style="padding-left:20px"><li>Masuk dengan <b>Google</b> memakai Gmail yang terdaftar.</li><li>Buka <b>Akun Saya → Ganti kata sandi</b> dalam 30 menit, lalu buat kata sandi baru (tanpa perlu sandi lama).</li></ol><p class="muted kecil" style="margin-top:12px">Tidak perlu menunggu admin.</p>' });
      LN.$$('[data-demo]', L).forEach(b => b.onclick = async () => {
        const o = ambilOpsi(); if (!o) return;
        UI.sibuk(b, true);
        const ok = await Auth.kredensial(b.dataset.demo, o);
        UI.sibuk(b, false);
        if (ok) lanjut();
      });
      LN.$$('[data-salin-url]', L).forEach(b => b.onclick = () => LN.salin(location.href));
      const wadah = LN.$$('[data-google]', L);
      if (wadah.length) {
        Auth.muatGsi().then(() => {
          google.accounts.id.initialize({
            client_id: window.CONFIG.GOOGLE_CLIENT_ID, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true,
            callback: async (resp) => { const o = ambilOpsi(); if (!o) return; if (await Auth.kredensial(resp.credential, o)) lanjut(); }
          });
          wadah.forEach(w => { w.innerHTML = ''; google.accounts.id.renderButton(w, { theme: 'outline', size: 'large', shape: 'pill', text: w.dataset.teks, locale: 'id', width: Math.min(320, w.clientWidth || 300) }); });
        }).catch(() => { wadah.forEach(w => { w.innerHTML = '<div class="banner bad">' + ik('alert') + '<span>Tombol Google gagal dimuat. Periksa koneksi lalu coba lagi.</span></div>'; }); });
      }
    }
  };

  // ---------- registri menu (menu ubin beranda & navigasi bawah) ----------
  LN.Menu = {
    SISTEM: [['#/', 'Beranda', 'home'], ['#/chat', 'Chat', 'chats'], ['#/direktori', 'Direktori', 'grid'], ['#/direktori/darurat', 'Darurat', 'phone'], ['#/umkm', 'UMKM', 'store'], ['#/info', 'Berita', 'news'], ['#/info/loker', 'Loker', 'briefcase'], ['#/info/pengumuman', 'Pengumuman', 'megaphone'], ['#/forum', 'Forum', 'chat'], ['#/donasi', 'Donasi', 'heart'], ['#/akun', 'Akun', 'user'], ['#/cari', 'Cari', 'search']],
    WARNA: ['biru', 'hijau', 'merah', 'oranye', 'ungu', 'teal', 'kuning', 'abu'],
    daftar(cfg) { try { const m = JSON.parse((cfg || LN.cfg || {}).menu_items || '[]'); return Array.isArray(m) ? m : []; } catch (e) { return []; } },
    href(m) {
      if (m.jenis === 'kategori') return '#/direktori/' + encodeURIComponent(m.tujuan);
      if (m.jenis === 'web') return '#/web/' + encodeURIComponent(m.id);
      if (m.jenis === 'link') return /^(https:\/\/|tel:\+?\d)/i.test(m.tujuan) ? m.tujuan : '#';
      return /^#\//.test(m.tujuan) ? m.tujuan : '#/';
    },
    ikon(m, kelas) { return m.gambar && LN.img(m.gambar, 96) ? '<img src="' + esc(LN.img(m.gambar, 96)) + '" alt="" class="' + (kelas || '') + '" loading="lazy">' : window.ik(window.ik.ada(m.ikon) ? m.ikon : 'link', kelas); },
    /** Daftar tujuan navigasi bawah → [{href, nama, ikon(html)}] */
    nav(cfg) {
      let n; try { n = JSON.parse((cfg || LN.cfg || {}).nav_bawah || '[]'); } catch (e) { n = []; }
      if (!Array.isArray(n) || !n.length) n = ['#/', '#/umkm', '#/info', '#/forum', '#/akun'];
      const menu = this.daftar(cfg);
      return n.slice(0, 5).map(t => {
        if (String(t).indexOf('menu:') === 0) { const m = menu.find(x => 'menu:' + x.id === t); return m ? { href: this.href(m), nama: m.nama, ikon: this.ikon(m), luar: m.jenis === 'link' } : null; }
        const sys = this.SISTEM.find(x => x[0] === t);
        return sys ? { href: sys[0], nama: sys[1], ikon: window.ik(sys[2]) } : null;
      }).filter(Boolean);
    }
  };

  // ---------- foto: kecilkan di HP lalu unggah ----------
  LN.kecilkanFoto = (file, maks, kualitas) => new Promise((ok, gagal) => {
    if (!file || !/^image\//.test(file.type)) return gagal(new Error('Pilih file gambar.'));
    const fr = new FileReader();
    fr.onerror = () => gagal(new Error('Gagal membaca foto.'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => gagal(new Error('Format foto tidak didukung.'));
      img.onload = () => {
        const m = maks || 1200, s = Math.min(1, m / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', kualitas || 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  LN.unggahFoto = async (file) => {
    const data = await LN.kecilkanFoto(file, LN.demo ? 800 : 1200, LN.demo ? 0.72 : 0.8);
    const r = await Api.post('unggah', { data: data, jenis: 'jpg' });
    if (!r.ok) throw new Error(r.pesan);
    return r.data.url;
  };

  // ---------- data publik: cache cerdas ----------
  LN.cachePub = {
    ambil: () => S.get('pub', null),
    simpan: (d) => { if (!S.set('pub', { t: Date.now(), d: d })) { S.del('pub'); } },
    segar(c) { const det = Number(c && c.d && c.d.cfg && c.d.cfg.cache_segar_detik); const batas = isFinite(det) ? det : 120; return !!(c && batas > 0 && Date.now() - c.t < batas * 1000); }
  };
  LN.ambilPublik = async () => {
    let r;
    if (window.__lnPub) { try { r = await window.__lnPub; } catch (e) { r = null; } window.__lnPub = null; }
    if (!r || !r.ok) r = await Api.get({ aksi: 'public' });
    if (r && r.ok) LN.cachePub.simpan(r.data);
    return r;
  };
})();
