/* Link Nabire — dasbor admin (ramah HP): ringkasan, antrean, laporan, isi, warga, tampilan, pengaturan. */
(function () {
  'use strict';
  const { S, Api, UI, Auth, esc } = LN;
  const ik = window.ik;
  LN.halAdmin = true;
  const PERINGKAT = { warga: 1, kontributor: 2, admin: 3, superadmin: 4 };
  const superadmin = () => Api.user && Api.user.peran === 'superadmin';
  const view = () => document.getElementById('view');
  let RING = null, SETELAN = null, PUB = null;
  const CACHE = {};                       // daftar per entitas
  const st = { antrean: 'link', cariWarga: '', filterWarga: '', cariIsi: '' };

  const NAV_BAWAH = [['#/', 'home', 'Beranda'], ['#/antrean', 'inbox', 'Antrean'], ['#/isi', 'database', 'Isi'], ['#/tampilan', 'palette', 'Tampilan'], ['#/menu', 'grid', 'Menu']];
  const NAV_SAMPING = [['#/', 'home', 'Ringkasan'], ['#/antrean', 'inbox', 'Antrean'], ['#/laporan', 'flag', 'Laporan'], ['#/isi', 'database', 'Kelola isi'], ['#/warga', 'users', 'Warga'], ['#/tampilan', 'palette', 'Tampilan'], ['#/pengaturan', 'settings', 'Pengaturan']];
  const IKON_PILIHAN = ['phone', 'shield', 'fire', 'ambulance', 'life', 'heart', 'whatsapp', 'bike', 'landmark', 'book', 'ship', 'globe', 'instagram', 'facebook', 'tiktok', 'youtube', 'id', 'link', 'tag', 'food', 'gift', 'leaf', 'tool', 'shirt', 'chat', 'help', 'alert', 'bag', 'store', 'news', 'megaphone', 'bolt', 'droplet', 'cloud', 'map', 'briefcase', 'user'];

  // Skema formulir per jenis data: [kunci, label, tipe, pilihan]
  const STATUS_KIRIMAN = ['tayang', 'menunggu', 'ditolak', 'disembunyikan'];
  const FORM = {
    Darurat: { judul: 'Nomor darurat', baru: true, f: [['nama', 'Nama', 'text'], ['nomor', 'Nomor telepon', 'tel'], ['ikon', 'Ikon', 'ikon'], ['keterangan', 'Keterangan', 'text'], ['urutan', 'Urutan', 'number'], ['aktif', 'Tampilkan', 'bool']] },
    Pengumuman: { judul: 'Pengumuman', baru: true, f: [['judul', 'Judul', 'text'], ['gambar', 'Foto / poster (opsional)', 'imgLebar'], ['isi', 'Isi pengumuman', 'html'], ['jenis', 'Jenis', 'select', ['umum', 'listrik', 'air', 'transportasi', 'cuaca']], ['mulai', 'Mulai tampil', 'date'], ['selesai', 'Berhenti tampil', 'date'], ['aktif', 'Aktif', 'bool']] },
    Links: { judul: 'Link & kontak', baru: true, f: [['judul', 'Judul', 'text'], ['url', 'Link (https://…) atau tel:+62…', 'text'], ['kategori', 'Kategori', 'katlink'], ['deskripsi', 'Deskripsi', 'area'], ['status', 'Status', 'select', STATUS_KIRIMAN], ['terverifikasi', 'Lencana terverifikasi', 'bool'], ['perlu_cek', 'Tandai perlu dicek', 'bool']] },
    Lapak: { judul: 'Lapak UMKM', f: [['nama', 'Nama lapak', 'text'], ['deskripsi', 'Deskripsi', 'area'], ['logo', 'Logo', 'img'], ['wa', 'Nomor WA', 'tel'], ['distrik', 'Distrik', 'distrik'], ['alamat', 'Alamat', 'text'], ['jam_buka', 'Jam buka', 'time'], ['jam_tutup', 'Jam tutup', 'time'], ['status', 'Status', 'select', ['aktif', 'disembunyikan']]] },
    Produk: { judul: 'Produk UMKM', f: [['nama', 'Nama', 'text'], ['harga', 'Harga (Rp)', 'number'], ['kategori', 'Kategori', 'text'], ['deskripsi', 'Deskripsi', 'area'], ['foto1', 'Foto 1', 'img'], ['foto2', 'Foto 2', 'img'], ['foto3', 'Foto 3', 'img'], ['label', 'Label', 'select', ['', 'Baru', 'Promo', 'Terlaris']], ['status', 'Status', 'select', ['tayang', 'disembunyikan']]] },
    Berita: { judul: 'Berita', baru: true, f: [['judul', 'Judul', 'text'], ['ringkas', 'Ringkasan', 'area'], ['isi', 'Isi berita', 'area'], ['gambar', 'Gambar', 'img'], ['sumber_url', 'Link sumber', 'text'], ['status', 'Status', 'select', STATUS_KIRIMAN]] },
    Cerita: { judul: 'Cerita 24 jam', f: [['teks', 'Teks / keterangan', 'area'], ['gambar', 'Foto', 'img'], ['status', 'Status', 'select', ['tayang', 'disembunyikan']]] },
    Donasi: { judul: 'Donasi', baru: true, f: [['judul', 'Judul', 'text'], ['gambar', 'Foto penggalangan', 'imgLebar'], ['ringkas', 'Ringkasan singkat', 'text'], ['isi', 'Cerita & rincian', 'html'], ['penggalang', 'Nama penggalang', 'text'], ['target', 'Target dana (Rp, 0 = tanpa target)', 'number'], ['terkumpul', 'Dana terkumpul (Rp, perbarui manual)', 'number'], ['batas_waktu', 'Batas waktu', 'date'], ['rekening', 'Rekening (satu per baris: Bank | Nomor | Atas nama)', 'area'], ['qris', 'Gambar QRIS', 'img'], ['wa', 'WA konfirmasi', 'tel'], ['status', 'Status', 'select', ['tayang', 'menunggu', 'ditolak', 'disembunyikan', 'selesai']]] },
    Loker: { judul: 'Lowongan kerja', baru: true, f: [['posisi', 'Posisi', 'text'], ['gambar', 'Gambar / poster (opsional)', 'imgLebar'], ['perusahaan', 'Perusahaan', 'text'], ['tempat', 'Tempat', 'text'], ['syarat', 'Syarat & keterangan', 'html'], ['gaji', 'Gaji', 'text'], ['batas_waktu', 'Batas lamaran', 'date'], ['wa', 'Nomor WA', 'tel'], ['status', 'Status', 'select', STATUS_KIRIMAN]] },
    Kehilangan: { judul: 'Kehilangan & Temuan', f: [['judul', 'Judul', 'text'], ['kategori', 'Kategori', 'text'], ['tanggal', 'Tanggal kejadian', 'date'], ['lokasi', 'Perkiraan lokasi (bukan alamat rumah)', 'text'], ['deskripsi', 'Ciri-ciri & kronologi', 'area'], ['foto1', 'Foto 1', 'img'], ['foto2', 'Foto 2', 'img'], ['foto3', 'Foto 3', 'img'], ['wa', 'WhatsApp pelapor', 'tel'], ['nama_kontak', 'Nama kontak', 'text'], ['status', 'Status', 'select', ['tayang', 'menunggu', 'ditemukan', 'selesai', 'disembunyikan', 'ditolak']]] },
    Topik: { judul: 'Topik forum', f: [['judul', 'Judul', 'text'], ['isi', 'Isi', 'area'], ['kategori', 'Kategori', 'text'], ['status', 'Status', 'select', ['tayang', 'disembunyikan']]] },
    Komentar: { judul: 'Komentar forum', f: [['isi', 'Isi', 'area'], ['status', 'Status', 'select', ['tayang', 'disembunyikan']]] },
    Chat: { judul: 'Pesan chat', f: [['isi', 'Isi pesan', 'area'], ['status', 'Status', 'select', ['tayang', 'disembunyikan', 'dihapus']]] },
    SumberBerita: { judul: 'Sumber berita', baru: true, f: [['nama', 'Nama sumber', 'text'], ['situs', 'Alamat situs', 'text'], ['rss', 'Alamat RSS (kosong = dicari otomatis)', 'text'], ['kategori', 'Kategori bawaan', 'text'], ['aktif', 'Aktif (tampilkan beritanya)', 'bool'], ['ikon', 'Ikon sumber (kosong = ikon asli situs otomatis)', 'img']] },
    Kategori: { judul: 'Kategori', baru: true, f: [['nama', 'Nama', 'text'], ['kode', 'Kode (unik, huruf kecil)', 'text'], ['jenis', 'Untuk', 'select', ['link', 'produk', 'forum']], ['ikon', 'Ikon', 'ikon'], ['urutan', 'Urutan', 'number'], ['aktif', 'Aktif', 'bool']] }
  };
  const UBIN_ISI = [['SumberBerita', 'news', 'Agregator berita RSS lokal'], ['Darurat', 'phone', 'Nomor darurat di beranda'], ['Pengumuman', 'megaphone', 'Listrik, air, kapal, cuaca'], ['Links', 'link', 'Direktori kontak & grup'], ['Lapak', 'store', 'Lapak UMKM warga'], ['Produk', 'bag', 'Produk di Pasar UMKM'], ['Berita', 'news', 'Berita Nabire'], ['Loker', 'briefcase', 'Lowongan kerja'], ['Donasi', 'heart', 'Penggalangan donasi warga'], ['Kehilangan', 'kehilangan', 'Laporan kehilangan & temuan'], ['Cerita', 'sparkle', 'Cerita 24 jam warga (moderasi)'], ['Topik', 'chat', 'Topik forum warga'], ['Komentar', 'chat', 'Komentar forum'], ['Chat', 'chats', 'Pesan ruang chat warga'], ['Kategori', 'grid', 'Kategori link, produk, forum']];

  // ───────────────────── BOOT ─────────────────────
  async function boot() {
    LN.splash.step(20, 'Memeriksa sesi…');
    LN.ambilPublik().then(r => { if (r && r.ok) { PUB = r.data; LN.cfg = LN.pakaiCfg(r.data.cfg); LN.terapWarna(LN.cfg); LN.pwa.manifest(LN.cfg); } });
    if (!Api.token) { LN.splash.selesai(); return halMasuk(); }
    const r = await Api.post('admRingkas');
    if (!r.ok) { LN.splash.selesai(); return halMasuk(r.kode === 'IZIN' ? 'Akun Anda bukan admin.' : ''); }
    RING = r.data;
    LN.splash.step(70, 'Menyiapkan dasbor…');
    const p = await LN.ambilPublik(); if (p && p.ok) { PUB = p.data; LN.cfg = LN.pakaiCfg(p.data.cfg); LN.terapWarna(LN.cfg); }
    mulai();
    LN.splash.selesai();
  }
  function halMasuk(pesan) {
    document.getElementById('kerangka').hidden = true;
    const w = document.getElementById('masuk'); w.hidden = false;
    w.innerHTML = '<div class="gerbang-isi"><div class="gerbang-logo"><img src="' + esc(LN.logo(LN.cfg)) + '" alt=""></div><h1>Dasbor Admin</h1><p>Masuk dengan akun Google yang terdaftar sebagai admin.</p>' +
      (pesan ? '<div class="banner bad" style="margin-top:14px;text-align:left">' + ik('alert') + '<span>' + esc(pesan) + '</span></div>' : '') +
      '<div class="langkah-gerbang"><button class="btn btn-primary btn-blok" data-masuk>' + ik('lock') + ' Masuk</button><a class="btn btn-garis btn-blok" href="' + LN.urlSitus + '">' + ik('home') + ' Kembali ke aplikasi</a></div></div>';
    w.querySelector('.gerbang-isi').insertAdjacentHTML('beforeend', '<div class="footer">' + LN.hakCipta() + '</div>');
    w.querySelector('[data-masuk]').onclick = () => Auth.buka({ judul: 'Masuk dasbor admin', alasan: 'Hanya akun dengan peran admin atau superadmin.', lalu: '#/' });
  }
  let sudahMulai = false;
  function mulai() {
    document.getElementById('masuk').hidden = true;
    document.getElementById('kerangka').hidden = false;
    if (!sudahMulai) {
      sudahMulai = true;
      LN.pwa.init(LN.cfg);
      window.addEventListener('hashchange', () => render());
      document.addEventListener('click', klik);
    }
    gambarNav(); render(); peringatanServer();
  }
  /** Backend di Apps Script lebih lama dari tampilan ini → beri tahu admin cara memperbarui. */
  function peringatanServer() {
    const lama = LN.serverLama || (PUB && LN.cekServerLama(PUB));
    let el = document.getElementById('serverLama');
    if (!lama) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'serverLama'; el.className = 'peringatan-server'; const v = document.getElementById('view'); v.parentNode.insertBefore(el, v); }
    el.innerHTML = ik('alert') + '<div><b>Server (Apps Script) masih versi ' + esc((PUB && PUB.versi) || 'lama') + '</b>, tampilan sudah versi ' + esc((window.CONFIG || {}).VERSI || '') + '. Beberapa pengaturan, suka, dan komentar gagal disimpan sampai server diperbarui.' +
      '<ol><li>Buka Apps Script → ganti isi <code>Kode.gs</code> &amp; <code>DataContoh.gs</code> dengan berkas terbaru → Simpan.</li><li>Jalankan <code>setupAppEnvironment</code> sekali.</li><li><b>Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan.</b></li></ol></div>';
  }
  LN.on('serverLama', () => { if (sudahMulai) peringatanServer(); });
  LN.on('masuk', async (u) => {
    if (PERINGKAT[u.peran] < 3) { halMasuk('Akun ' + u.email + ' bukan admin.'); return; }
    const r = await Api.post('admRingkas'); if (r.ok) { RING = r.data; mulai(); }
  });
  LN.on('keluar', () => halMasuk());

  // ───────────────────── NAVIGASI ─────────────────────
  function lencanaAntrean() { return RING && RING.antrean_total ? '<span class="titik">' + RING.antrean_total + '</span>' : ''; }
  function gambarNav() {
    document.getElementById('bnav').innerHTML = NAV_BAWAH.map(n => '<a href="' + n[0] + '" data-nav="' + n[0] + '">' + ik(n[1]) + '<span>' + n[2] + '</span>' + (n[0] === '#/antrean' ? lencanaAntrean() : '') + '</a>').join('');
    document.getElementById('snav').innerHTML = NAV_SAMPING.filter(n => n[0] !== '#/pengaturan' || superadmin()).map(n => '<a href="' + n[0] + '" data-nav="' + n[0] + '">' + ik(n[1]) + '<span>' + n[2] + '</span>' + (n[0] === '#/antrean' ? lencanaAntrean() : n[0] === '#/laporan' && RING && RING.laporan_baru ? '<span class="titik">' + RING.laporan_baru + '</span>' : '') + '</a>').join('') +
      '<div class="pemisah"></div><a href="' + LN.urlSitus + '">' + ik('eye') + '<span>Lihat situs</span></a><a href="#/keluar" data-keluar>' + ik('logout') + '<span>Keluar</span></a>';
  }
  const JUDUL = { pro: 'Akun PRO', pemasangan: 'Pemasangan aplikasi', '': 'Ringkasan', antrean: 'Antrean', laporan: 'Laporan warga', isi: 'Kelola isi', warga: 'Warga', tampilan: 'Tampilan', pengaturan: 'Pengaturan', menu: 'Menu' };
  function render() {
    const h = location.hash || '#/';
    const p = h.slice(2).split('/').map(decodeURIComponent);
    if (p[0] === 'keluar') { keluar(); return; }
    const akar = '#/' + p[0];
    const petaBawah = { '#/pro': '#/menu', '#/pemasangan': '#/menu', '#/laporan': '#/menu', '#/warga': '#/menu', '#/pengaturan': '#/menu' };
    LN.$$('#bnav [data-nav]').forEach(a => a.classList.toggle('aktif', a.dataset.nav === (petaBawah[akar] || akar)));
    LN.$$('#snav [data-nav]').forEach(a => a.classList.toggle('aktif', a.dataset.nav === akar));
    // bilah atas: tombol kembali di sub-halaman
    const sub = p.length > 1 && p[1];
    const judul = sub && p[0] === 'isi' && FORM[p[1]] ? FORM[p[1]].judul : sub && p[0] === 'tampilan' ? (SUB_TAMPILAN[p[1]] || [''])[0] : sub && p[0] === 'pengaturan' ? (SUB_ATUR[p[1]] || [''])[0] : JUDUL[p[0]] || 'Dasbor';
    document.getElementById('judulAtas').textContent = judul;
    document.getElementById('btnKembali').hidden = !(sub || petaBawah[akar]);
    document.getElementById('btnKembali').dataset.ke = sub ? '#/' + p[0] : '#/menu';
    const v = view();
    v.onclick = null; v.onchange = null;
    const HAL = { pro: halProAdm, pemasangan: halPemasangan, '': halRingkas, antrean: halAntrean, laporan: halLaporan, isi: halIsi, warga: halWarga, tampilan: halTampilan, pengaturan: halPengaturan, menu: halMenu };
    Promise.resolve((HAL[p[0]] || halRingkas)(v, p)).then(() => { if (!v.querySelector('.footer')) v.insertAdjacentHTML('beforeend', '<div class="footer">' + LN.hakCipta() + '</div>'); });
    window.scrollTo(0, 0);
  }
  /** Segarkan halaman saat ini; bila ada lembar terbuka, tunggu sampai semua tertutup. */
  function segarkan() {
    if (UI.adaLembar()) LN.sekali('lembarKosong', segarkan);
    else { Object.keys(CACHE).forEach(k => delete CACHE[k]); Api.post('admRingkas').then(r => { if (r.ok) { RING = r.data; gambarNav(); } render(); }); }
  }
  const muat = (v) => { v.innerHTML = '<div class="skeleton" style="height:96px;margin-bottom:12px"></div><div class="skeleton" style="height:220px"></div>'; };
  const kosong = (ikon, judul, teks) => '<div class="kosong">' + ik(ikon) + '<b>' + esc(judul) + '</b><p>' + esc(teks || '') + '</p></div>';
  const lencana = s => { const m = { tayang: 'ok', aktif: 'ok', menunggu: 'warn', ditolak: 'bad', disembunyikan: 'abu', dibisukan: 'warn', diblokir: 'bad', baru: 'warn', selesai: 'abu', dihapus: 'abu' }; return '<span class="lencana ' + (m[s] || 'abu') + '">' + esc(s || '-') + '</span>'; };
  async function daftar(ent, paksa) {
    if (CACHE[ent] && !paksa) return CACHE[ent];
    const r = await Api.post('admList', { ent: ent });
    if (!r.ok) { UI.toast(r.pesan, 'bad'); return []; }
    CACHE[ent] = r.data; return r.data;
  }

  // ───────────────────── RINGKASAN ─────────────────────
  function halRingkas(v) {
    const r = RING; const u = Api.user;
    if (!r) { muat(v); return; }
    const jam = Number(LN.wit().jam.slice(0, 2));
    const salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';
    const maks = Math.max(1, ...r.minggu.map(m => m.kunjungan));
    const tindakan = [];
    if (r.antrean.warga) tindakan.push(['#/antrean/warga', r.antrean.warga + ' warga menunggu verifikasi', 'users']);
    if (r.antrean.link) tindakan.push(['#/antrean/link', r.antrean.link + ' link menunggu persetujuan', 'link']);
    if (r.antrean.berita + r.antrean.loker) tindakan.push(['#/antrean/berita', (r.antrean.berita + r.antrean.loker) + ' berita/loker menunggu', 'news']);
    if (r.laporan_baru) tindakan.push(['#/laporan', r.laporan_baru + ' laporan baru dari warga', 'flag']);
    v.innerHTML = '<h1 class="judul-hal" style="margin-bottom:2px">' + salam + ', ' + esc((u.nama || '').split(' ')[0]) + '</h1><p class="muted" style="margin-bottom:14px">' + esc(LN.tanggal(LN.wit().tgl)) + ' · ' + (u.peran === 'superadmin' ? 'Superadmin' : 'Admin') + '</p>' +
      (r.ada_demo ? '<div class="banner warn" style="margin-bottom:14px">' + ik('sparkle') + '<span>Ada <b>' + r.ada_demo + '</b> data contoh. ' + (superadmin() ? '<a href="#/pengaturan/demo" style="text-decoration:underline">Hapus sebelum dipakai warga</a>.' : 'Superadmin dapat menghapusnya.') + '</span></div>' : '') +
      '<div class="kpis"><a class="kpi' + (r.antrean_total ? ' penting' : '') + '" href="#/antrean"><span class="lbl">' + ik('inbox') + 'Perlu persetujuan</span><div class="angka">' + r.antrean_total + '</div></a>' +
      '<a class="kpi' + (r.laporan_baru ? ' penting' : '') + '" href="#/laporan"><span class="lbl">' + ik('flag') + 'Laporan baru</span><div class="angka">' + r.laporan_baru + '</div></a>' +
      '<a class="kpi" href="#/warga"><span class="lbl">' + ik('users') + 'Warga terdaftar</span><div class="angka">' + r.warga + '</div><span class="muted kecil">+' + r.warga_baru_7 + ' minggu ini</span></a>' +
      '<a class="kpi" href="#/isi/Topik"><span class="lbl">' + ik('chat') + 'Forum 7 hari</span><div class="angka">' + r.topik_7 + '</div><span class="muted kecil">topik · ' + r.komentar_7 + ' komentar</span></a>' +
      '<a class="kpi" href="#/pemasangan"><span class="lbl">' + ik('download') + 'Aplikasi terpasang</span><div class="angka">' + (r.pasang_total || 0) + '</div><span class="muted kecil">+' + (r.pasang_7 || 0) + ' minggu ini</span></a></div>' +
      '<section class="bagian kartu pad"><h2 class="bagian-judul" style="margin-bottom:8px">' + ik('check') + 'Perlu tindakan</h2>' +
      (tindakan.length ? '<div class="menu-daftar">' + tindakan.slice(0, 4).map(t => '<a href="' + t[0] + '">' + ik(t[2]) + esc(t[1]) + '<span class="kanan">' + ik('chevr') + '</span></a>').join('') + '</div>' : '<p class="muted">Semua beres. Tidak ada yang menunggu.</p>') + '</section>' +
      '<section class="bagian kartu pad"><div class="baris antara"><h2 class="bagian-judul">' + ik('chart') + 'Kunjungan per minggu</h2><span class="muted kecil">8 minggu</span></div><div class="grafik" role="img" aria-label="Grafik kunjungan 8 minggu terakhir">' +
      r.minggu.map(m => '<div class="kol"><span class="nilai">' + m.kunjungan + '</span><div class="batang" style="height:' + Math.round(m.kunjungan / maks * 100) + '%"></div><span class="tgl">' + esc(m.label) + '</span></div>').join('') + '</div>' +
      '<p class="muted kecil" style="margin-top:8px">Warga baru 8 minggu: <b>' + r.minggu.reduce((a, m) => a + m.warga_baru, 0) + '</b> · Klik link & produk: <b>' + r.minggu.reduce((a, m) => a + m.klik, 0) + '</b> · ' + r.lapak + ' lapak, ' + r.produk + ' produk tayang</p></section>' +
      '<div class="daftar dua">' + [['Link paling banyak diklik', r.top_link], ['Produk paling banyak dilihat', r.top_produk]].map(x => '<section class="kartu pad"><h2 class="bagian-judul" style="font-size:16px;margin-bottom:8px">' + esc(x[0]) + '</h2>' +
        (x[1].length ? '<ol style="padding-left:20px">' + x[1].map(t => '<li class="baris antara" style="padding:6px 0;border-bottom:1px solid var(--line);display:flex"><span class="potong">' + esc(t.nama) + '</span><b style="font-variant-numeric:tabular-nums">' + t.klik + '</b></li>').join('') + '</ol>' : '<p class="muted kecil">Belum ada klik tercatat.</p>') + '</section>').join('') + '</div>';
  }

  // ───────────────────── ANTREAN ─────────────────────
  async function halAntrean(v, p) {
    st.antrean = p[1] || st.antrean;
    const tab = st.antrean;
    const peta = { link: 'Links', berita: 'Berita', loker: 'Loker', donasi: 'Donasi', kehilangan: 'Kehilangan', warga: 'Users' };
    const n = RING ? RING.antrean : {};
    const tabs = '<div class="segmen" role="tablist">' + [['link', 'Link'], ['berita', 'Berita'], ['loker', 'Loker'], ['donasi', 'Donasi'], ['kehilangan', 'Kehilangan'], ['warga', 'Warga']].map(t => '<button role="tab" class="' + (tab === t[0] ? 'aktif' : '') + '" data-ke="#/antrean/' + t[0] + '">' + t[1] + (n[t[0]] ? ' (' + n[t[0]] + ')' : '') + '</button>').join('') + '</div>';
    v.innerHTML = tabs + '<div id="isiAntrean"><div class="skeleton" style="height:120px"></div></div>';
    const rows = (await daftar(peta[tab])).filter(r => r.status === 'menunggu');
    const w = document.getElementById('isiAntrean'); if (!w) return;
    if (!rows.length) { w.innerHTML = kosong('checkc', 'Antrean kosong', 'Tidak ada ' + tab + ' yang menunggu.'); return; }
    w.innerHTML = '<div class="daftar">' + rows.map(r => {
      let isi;
      if (tab === 'warga') isi = '<div class="profil"><span class="avatar">' + esc(LN.inisial(r.nama)) + '</span><div style="min-width:0"><b style="color:var(--ink)">' + esc(r.nama) + '</b><p class="muted kecil potong">' + esc(r.email) + '</p></div></div><p class="kecil" style="margin-top:8px">Distrik: <b>' + esc(r.distrik || '-') + '</b> · Kelurahan: <b>' + esc(r.kelurahan || '-') + '</b> · WA: <b>' + esc(r.wa ? LN.fmtNo(r.wa) : '-') + '</b></p><p class="muted kecil">Daftar ' + esc(LN.relatif(r.dibuat)) + ' · Lokasi GPS tidak lolos/ditolak</p>';
      else if (tab === 'link') isi = '<b style="color:var(--ink)">' + esc(r.judul) + '</b><p class="kecil kode potong" style="margin:4px 0">' + esc(r.url) + '</p><p class="muted kecil">' + esc(r.deskripsi || '') + '</p><p class="muted kecil">Kategori ' + esc(r.kategori) + ' · oleh ' + esc(r.oleh || '-') + ' · ' + esc(LN.relatif(r.dibuat)) + '</p>' + (/^https:/.test(r.url) ? '<a class="btn-teks" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + ik('external') + ' Cek link</a>' : '');
      else if (tab === 'berita') isi = '<b style="color:var(--ink)">' + esc(r.judul) + '</b><p class="kecil potong3" style="margin:4px 0">' + esc(r.isi) + '</p><p class="muted kecil">oleh ' + esc(r.oleh || '-') + ' · ' + esc(LN.relatif(r.dibuat)) + '</p><button class="btn-teks" data-lihat="Berita" data-id="' + esc(r.id) + '">' + ik('eye') + ' Baca lengkap / ubah</button>';
      else if (tab === 'donasi') isi = (r.gambar ? '<img src="' + esc(LN.img(r.gambar, 600)) + '" alt="" style="width:100%;max-height:180px;object-fit:cover;border-radius:12px;margin-bottom:8px">' : '') + '<b style="color:var(--ink)">' + esc(r.judul) + '</b><p class="kecil potong3" style="margin:4px 0">' + esc(LN.teksPolos(r.isi || '').slice(0, 300)) + '</p>' +
        '<p class="muted kecil">Penggalang: <b>' + esc(r.penggalang || '-') + '</b>' + (Number(r.target) ? ' · target ' + LN.rp(r.target) : '') + ' · oleh ' + esc(r.oleh || '-') + ' · ' + esc(LN.relatif(r.dibuat)) + '</p>' +
        '<p class="kecil" style="white-space:pre-line;margin-top:4px">' + esc(r.rekening || '') + '</p>' + (r.qris ? '<p class="kecil">' + ik('grid') + ' Ada gambar QRIS</p>' : '') +
        '<button class="btn-teks" data-lihat="Donasi" data-id="' + esc(r.id) + '">' + ik('eye') + ' Baca lengkap / ubah</button>' + (superadmin() ? '' : '<p class="muted kecil" style="margin-top:6px">' + ik('lock') + ' Persetujuan donasi khusus superadmin.</p>');
      else if (tab === 'kehilangan') {
        const JN = { barang_hilang: 'Barang hilang', barang_temuan: 'Barang ditemukan', orang_hilang: 'Orang hilang', orang_temuan: 'Orang ditemukan' };
        const orangJ = /^orang_/.test(r.jenis), fotos = [r.foto1, r.foto2, r.foto3].filter(Boolean);
        isi = (fotos.length ? '<div class="kh-adm-foto">' + fotos.map(f => '<img src="' + esc(LN.img(f, 400)) + '" alt="" loading="lazy">').join('') + '</div>' : '') +
          '<span class="lencana ' + (orangJ ? 'bad' : 'abu') + '">' + esc(JN[r.jenis] || r.jenis) + '</span> <span class="lencana abu">' + esc(r.kategori) + '</span>' +
          '<b style="display:block;color:var(--ink);margin-top:6px">' + esc(r.judul) + '</b><p class="kecil" style="margin:4px 0;white-space:pre-line">' + esc(r.deskripsi) + '</p>' +
          '<p class="muted kecil">' + ik('calendar') + ' ' + esc(LN.tanggal(r.tanggal)) + ' · ' + ik('location') + ' ' + esc(r.lokasi) + '</p>' +
          '<p class="muted kecil">Kontak: <b>' + esc(r.nama_kontak || '-') + '</b> · WA ' + esc(LN.fmtNo(r.wa)) + (r.hubungan ? ' · ' + esc(r.hubungan) : '') + (r.usia !== '' && r.usia != null ? ' · usia ' + esc(r.usia) : '') + ' · oleh ' + esc(r.oleh || '-') + ' · ' + esc(LN.relatif(r.dibuat)) + '</p>' +
          (orangJ ? '<div class="banner warn" style="margin-top:8px">' + ik('shield') + '<span>Orang hilang/ditemukan: pastikan pelapor keluarga/wali/pihak berwenang (hubungi WA bila perlu), tidak ada alamat rumah, NIK, atau data pribadi lain. Foto anak hanya dengan persetujuan wali' + (r.izin_foto === true || r.izin_foto === 'TRUE' ? ' — <b>izin wali dicentang</b>' : '') + '.</span></div>' : '') +
          (r.wa ? '<a class="btn-teks" target="_blank" rel="noopener" href="' + esc(LN.waUrl(r.wa, 'Halo, kami dari admin ' + (LN.cfg.nama_app || 'Link Nabire') + ' ingin mengonfirmasi laporan "' + r.judul + '".')) + '">' + ik('whatsapp') + ' Konfirmasi ke pelapor</a> ' : '') +
          '<button class="btn-teks" data-lihat="Kehilangan" data-id="' + esc(r.id) + '">' + ik('eye') + ' Ubah sebelum tayang</button>';
      }
      else isi = '<b style="color:var(--ink)">' + esc(r.posisi) + '</b> <span class="muted">' + esc(r.perusahaan || '') + '</span><p class="kecil potong3" style="margin:4px 0">' + esc(r.syarat) + '</p><p class="muted kecil">Batas ' + esc(LN.tanggal(r.batas_waktu)) + ' · WA ' + esc(LN.fmtNo(r.wa)) + ' · oleh ' + esc(r.oleh || '-') + '</p>';
      return '<article class="kartu pad">' + isi + '<div class="aksi-baris">' +
        (tab === 'warga' ? '<button class="btn btn-primary btn-kecil" data-warga-status="aktif" data-id="' + esc(r.id) + '">' + ik('check') + ' Verifikasi</button><button class="btn btn-soft btn-kecil" style="color:var(--bad)" data-warga-status="diblokir" data-id="' + esc(r.id) + '">Tolak & blokir</button>'
          : tab === 'donasi' && !superadmin() ? '' : '<button class="btn btn-primary btn-kecil" data-setuju="' + peta[tab] + '" data-id="' + esc(r.id) + '">' + ik('check') + ' Setujui</button><button class="btn btn-soft btn-kecil" data-tolak="' + peta[tab] + '" data-id="' + esc(r.id) + '">' + ik('x') + ' Tolak</button>') + '</div></article>';
    }).join('') + '</div>';
  }

  // ───────────────────── LAPORAN ─────────────────────
  async function halLaporan(v) {
    muat(v);
    const rows = await daftar('Laporan');
    const baru = rows.filter(r => r.status === 'baru'), lama = rows.filter(r => r.status !== 'baru').slice(0, 30);
    const kartu = r => '<article class="kartu pad"><div class="baris antara"><span><span class="lencana abu">' + esc(r.jenis) + '</span> <span class="lencana bad">' + esc(r.alasan) + '</span></span>' + lencana(r.status) + '</div>' +
      '<p style="margin:8px 0 4px;color:var(--ink)"><b>' + esc(r.cuplikan) + '</b></p>' + (r.catatan ? '<p class="kecil">"' + esc(r.catatan) + '"</p>' : '') +
      '<p class="muted kecil">Status isi: ' + esc(r.isi_status) + ' · dilaporkan ' + esc(LN.relatif(r.dibuat)) + (r.tindakan ? ' · tindakan: ' + esc(r.tindakan) : '') + '</p>' +
      (r.status === 'baru' ? '<label class="saklar" style="min-height:40px"><span class="kecil">Bisukan penulis isi ini</span><input type="checkbox" data-bisu="' + esc(r.id) + '"></label><div class="aksi-baris">' +
        '<button class="btn btn-soft btn-kecil" data-lapor="sembunyikan" data-id="' + esc(r.id) + '">' + ik('eyeoff') + ' Sembunyikan</button><button class="btn btn-soft btn-kecil" style="color:var(--bad)" data-lapor="hapus" data-id="' + esc(r.id) + '">' + ik('trash') + ' Hapus isi</button><button class="btn btn-soft btn-kecil" data-lapor="abaikan" data-id="' + esc(r.id) + '">' + ik('check') + ' Aman, abaikan</button></div>' : '') + '</article>';
    v.innerHTML = '<p class="muted" style="margin-bottom:12px">Isi yang dilaporkan ' + '3' + ' warga atau lebih otomatis disembunyikan sampai Anda menindaklanjuti. "Aman, abaikan" menayangkannya kembali.</p>' +
      (baru.length ? '<div class="daftar">' + baru.map(kartu).join('') + '</div>' : kosong('checkc', 'Tidak ada laporan baru', '')) +
      (lama.length ? '<h2 class="bagian-judul" style="margin:22px 0 10px">Riwayat</h2><div class="daftar">' + lama.map(kartu).join('') + '</div>' : '');
  }

  // ───────────────────── KELOLA ISI ─────────────────────
  async function halIsi(v, p) {
    const ent = p[1];
    if (ent === 'SumberBerita') return halSumber(v);
    if (!ent || !FORM[ent]) {
      v.innerHTML = '<p class="muted" style="margin-bottom:12px">Pilih data yang ingin dikelola.</p><div class="ubin">' + UBIN_ISI.map(u => '<a href="#/isi/' + u[0] + '"><span class="bulat">' + ik(u[1]) + '</span><b>' + esc(FORM[u[0]].judul) + '</b><small>' + esc(u[2]) + '</small></a>').join('') + '</div>';
      return;
    }
    muat(v);
    const rows = await daftar(ent);
    const cfg = FORM[ent];
    const judulBaris = r => r.judul || r.nama || r.posisi || r.isi || r.teks || (r.gambar ? 'Foto cerita' : '-');
    const subBaris = r => ent === 'Links' ? r.url : ent === 'Produk' ? LN.rp(r.harga) + ' · ' + (r.lapak_nama || '') : ent === 'Darurat' ? r.nomor : ent === 'Kategori' ? r.jenis + ' · ' + r.kode : ent === 'Pengumuman' ? (r.mulai || '') + ' s.d. ' + (r.selesai || '') : ent === 'Loker' ? 'Batas ' + LN.tanggal(r.batas_waktu) : ent === 'Donasi' ? (Number(r.target) ? LN.rp(r.terkumpul || 0) + ' / ' + LN.rp(r.target) + ' · ' : '') + (r.penggalang || '') : ent === 'Lapak' ? r.distrik : ent === 'Chat' ? (r.oleh || '') + ' · ruang ' + r.ruang : (r.oleh || '');
    const statusBaris = r => r.status !== undefined && r.status !== '' ? r.status : (r.aktif ? 'aktif' : 'disembunyikan');
    const q = st.cariIsi.toLowerCase();
    const tampil = rows.filter(r => !q || (judulBaris(r) + ' ' + subBaris(r)).toLowerCase().indexOf(q) >= 0);
    v.innerHTML = '<div class="baris" style="gap:10px;margin-bottom:12px"><div class="cari polos" style="margin:0;flex:1">' + ik('search') + '<input id="cariIsi" type="search" placeholder="Cari ' + esc(cfg.judul.toLowerCase()) + '…" value="' + esc(st.cariIsi) + '" aria-label="Cari"></div>' +
      (cfg.baru ? '<button class="btn btn-primary" data-edit="' + ent + '">' + ik('plus') + '<span class="sr-only">Tambah</span></button>' : '') + '</div>' +
      '<p class="muted kecil" style="margin-bottom:8px">' + tampil.length + ' data' + (ent === 'Links' ? ' · ' + rows.filter(r => r.perlu_cek).length + ' ditandai perlu dicek' : '') + '</p>' +
      (tampil.length ? '<div class="tabel-wadah kartu"><table class="tabel"><thead><tr><th>Judul</th><th>Keterangan</th><th>Status</th><th>Diubah</th></tr></thead><tbody>' +
        tampil.slice(0, 300).map(r => '<tr class="klik" data-edit="' + ent + '" data-id="' + esc(r.id) + '" tabindex="0"><td>' + esc(String(judulBaris(r)).slice(0, 80)) + (r.is_demo ? ' <span class="lencana warn">contoh</span>' : '') + (r.perlu_cek ? ' <span class="lencana bad">cek</span>' : '') + '</td><td data-label="Keterangan"><span class="potong" style="max-width:260px;display:inline-block">' + esc(subBaris(r)) + '</span></td><td data-label="Status">' + lencana(statusBaris(r)) + '</td><td data-label="Diubah">' + esc(LN.relatif(r.diubah || r.dibuat)) + '</td></tr>').join('') + '</tbody></table></div>'
        : kosong('database', 'Belum ada data', ''));
    const c = document.getElementById('cariIsi');
    if (c) c.addEventListener('input', LN.debounce(() => { st.cariIsi = c.value; const pos = c.selectionStart; halIsi(v, p).then(() => { const c2 = document.getElementById('cariIsi'); if (c2) { c2.focus(); c2.setSelectionRange(pos, pos); } }); }, 250));
  }
  function inputField(k, label, tipe, nilai, pilihan) {
    const n = 'name="' + k + '"';
    const val = nilai == null ? '' : nilai;
    if (tipe === 'bool') return '<label class="saklar"><span style="font-weight:700;color:var(--ink)">' + esc(label) + '</span><input type="checkbox" ' + n + (val === true || val === 'true' ? ' checked' : '') + '></label>';
    if (tipe === 'area') return '<label class="field"><span>' + esc(label) + '</span><textarea ' + n + ' rows="4">' + esc(val) + '</textarea></label>';
    if (tipe === 'select') return '<label class="field"><span>' + esc(label) + '</span><select ' + n + '>' + pilihan.map(o => '<option value="' + esc(o) + '"' + (o === val ? ' selected' : '') + '>' + esc(o || '(kosong)') + '</option>').join('') + '</select></label>';
    if (tipe === 'ikon') return '<label class="field"><span>' + esc(label) + '</span><select ' + n + '>' + IKON_PILIHAN.map(o => '<option' + (o === val ? ' selected' : '') + '>' + o + '</option>').join('') + '</select></label>';
    if (tipe === 'katlink') { const k2 = (PUB ? PUB.kategori : []).filter(x => x.jenis === 'link'); return '<label class="field"><span>' + esc(label) + '</span><select ' + n + '>' + k2.map(o => '<option value="' + esc(o.kode) + '"' + (o.kode === val ? ' selected' : '') + '>' + esc(o.nama) + '</option>').join('') + '</select></label>'; }
    if (tipe === 'distrik') { let d = []; try { d = JSON.parse(LN.cfg.distrik); } catch (e) { } return '<label class="field"><span>' + esc(label) + '</span><select ' + n + '><option value=""></option>' + d.map(o => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>'; }
    if (tipe === 'html') return '<div class="field"><span>' + esc(label) + '</span>' + LN.Editor.html(k, val, 'Tulis isi di sini. Pakai tombol di atas untuk tebal, judul kecil, dan daftar poin.', 180) + '</div>';
    if (tipe === 'imgLebar') return '<div class="field"><span>' + esc(label) + '</span><div class="foto-slot lebar" data-img="' + k + '">' + (val ? LN.imgTag(val, '', 800) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>' : ik('image') + '<small>Pilih foto</small><input type="file" accept="image/*" aria-label="Pilih ' + esc(label) + '">') + '</div><input ' + n + ' type="hidden" value="' + esc(val) + '"><small>Disarankan foto mendatar (16:9). Dikecilkan otomatis sebelum diunggah.</small></div>';
    if (tipe === 'img') return '<div class="field"><span>' + esc(label) + '</span><div class="baris"><div class="foto-slot" style="width:96px" data-img="' + k + '">' + (val ? LN.imgTag(val, '', 200) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>' : ik('image') + '<input type="file" accept="image/*" aria-label="Pilih ' + esc(label) + '">') + '</div><input ' + n + ' type="hidden" value="' + esc(val) + '"></div></div>';
    const t = { number: 'number', date: 'date', time: 'time', tel: 'tel' }[tipe] || 'text';
    const v2 = tipe === 'tel' && /^62/.test(val) ? '0' + String(val).slice(2) : val;
    return '<label class="field"><span>' + esc(label) + '</span><input ' + n + ' type="' + t + '" value="' + esc(String(v2).slice(0, tipe === 'date' ? 10 : 9999)) + '"></label>';
  }
  function pasangImg(L) {
    LN.$$('[data-img]', L).forEach(slot => {
      const k = slot.dataset.img, hidden = L.querySelector('input[name="' + k + '"]');
      const kosongkan = () => { hidden.value = ''; slot.innerHTML = ik('image') + (slot.classList.contains('lebar') ? '<small>Pilih foto</small>' : '') + '<input type="file" accept="image/*" aria-label="Pilih foto">'; pasang(); };
      const pasang = () => {
        const inp = slot.querySelector('input[type=file]');
        if (inp) inp.onchange = async () => {
          const f = inp.files[0]; if (!f) return;
          slot.innerHTML = '<div class="putar"></div>';
          try { const url = await LN.unggahFoto(f); hidden.value = url; slot.innerHTML = LN.imgTag(url, '', slot.classList.contains('lebar') ? 800 : 200) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>'; slot.querySelector('.hapus-foto').onclick = kosongkan; }
          catch (e) { UI.toast(e.message, 'bad'); kosongkan(); }
        };
        const h = slot.querySelector('.hapus-foto'); if (h) h.onclick = kosongkan;
      };
      pasang();
    });
  }
  async function bukaEdit(ent, id) {
    const cfg = FORM[ent];
    const rows = await daftar(ent);
    const r = id ? rows.find(x => x.id === id) : null;
    if (id && !r) return UI.toast('Data tidak ditemukan.', 'bad');
    const bawaan = { aktif: true, status: ent === 'Links' || ent === 'Berita' || ent === 'Loker' || ent === 'Donasi' ? 'tayang' : undefined, urutan: rows.length * 10 + 10, mulai: LN.wit().tgl };
    const nilai = k => (r ? r[k] : bawaan[k]);
    const info = r ? '<p class="muted kecil" style="margin-bottom:12px">' + (r.oleh ? 'Dibuat oleh <b>' + esc(r.oleh) + '</b> · ' : '') + 'diubah ' + esc(LN.relatif(r.diubah)) + (r.is_demo ? ' · <span class="lencana warn">data contoh</span>' : '') + (r.klik ? ' · ' + r.klik + ' klik' : '') + '</p>' : '';
    const L = UI.lembar({
      judul: (r ? 'Ubah ' : 'Tambah ') + cfg.judul.toLowerCase(), penuh: true,
      isi: info + '<form data-form novalidate>' + cfg.f.map(f => inputField(f[0], f[1], f[2], nilai(f[0]), f[3])).join('') + '</form>' +
        (r ? '<button type="button" class="btn btn-soft btn-blok" style="color:var(--bad);margin-top:6px" data-hapus>' + ik('trash') + ' Hapus</button>' : ''),
      kaki: '<button type="button" class="btn btn-soft" data-batal>Batal</button><button type="button" class="btn btn-primary" data-simpan>Simpan</button>'
    });
    pasangImg(L); LN.Editor.pasang(L);
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    L.querySelector('[data-simpan]').onclick = async (e) => {
      const f = L.querySelector('[data-form]'); const row = r ? { id: r.id } : {};
      cfg.f.forEach(x => { const el = f.elements[x[0]]; if (!el) return; row[x[0]] = x[2] === 'bool' ? el.checked : el.value.trim(); });
      UI.sibuk(e.currentTarget, true);
      const res = await Api.post('admSimpan', { ent: ent, row: row });
      UI.sibuk(e.currentTarget, false);
      if (UI.hasil(res)) { UI.tutup(); segarkan(); }
    };
    const h = L.querySelector('[data-hapus]');
    if (h) h.onclick = async () => {
      if (!(await UI.konfirmasi({ judul: 'Hapus data?', isi: '"' + (r.judul || r.nama || r.posisi || 'data ini') + '" akan dihapus permanen' + (ent === 'Lapak' ? ' beserta semua produknya' : ent === 'Topik' ? ' beserta komentarnya' : '') + '.', ya: 'Hapus', bahaya: true }))) return;
      if (UI.hasil(await Api.post('admHapus', { ent: ent, id: r.id }))) { UI.tutup(); segarkan(); }
    };
  }

  // ───────────────────── WARGA ─────────────────────
  async function halWarga(v) {
    muat(v);
    const rows = await daftar('Users');
    const q = st.cariWarga.toLowerCase();
    const tampil = rows.filter(r => (!st.filterWarga || r.status === st.filterWarga || r.peran === st.filterWarga) && (!q || (r.nama + ' ' + r.email + ' ' + r.distrik).toLowerCase().indexOf(q) >= 0))
      .sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));
    const F = [['', 'Semua'], ['menunggu', 'Menunggu'], ['kontributor', 'Kontributor'], ['admin', 'Admin'], ['dibisukan', 'Dibisukan'], ['diblokir', 'Diblokir']];
    v.innerHTML = '<div class="cari polos" style="margin:0 0 10px">' + ik('search') + '<input id="cariWarga" type="search" placeholder="Cari nama, email, distrik…" value="' + esc(st.cariWarga) + '" aria-label="Cari warga"></div>' +
      '<div class="chips" style="margin-bottom:10px">' + F.map(f => '<button class="chip' + (st.filterWarga === f[0] ? ' aktif' : '') + '" data-filter-warga="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>' +
      '<p class="muted kecil" style="margin-bottom:8px">' + tampil.length + ' dari ' + rows.length + ' akun</p>' +
      '<div class="tabel-wadah kartu"><table class="tabel"><thead><tr><th>Nama</th><th>Distrik</th><th>Peran</th><th>Status</th></tr></thead><tbody>' +
      tampil.slice(0, 300).map(r => '<tr class="klik" data-warga="' + esc(r.id) + '" tabindex="0"><td>' + esc(r.nama) + '<br><span class="muted kecil">' + esc(r.email) + '</span></td><td data-label="Distrik">' + esc(r.distrik || '-') + '</td><td data-label="Peran">' + esc(r.peran) + '</td><td data-label="Status">' + lencana(r.status) + '</td></tr>').join('') + '</tbody></table></div>';
    const c = document.getElementById('cariWarga');
    c.addEventListener('input', LN.debounce(() => { st.cariWarga = c.value; const pos = c.selectionStart; halWarga(v).then(() => { const c2 = document.getElementById('cariWarga'); c2.focus(); c2.setSelectionRange(pos, pos); }); }, 250));
  }
  async function bukaWarga(id) {
    const r = (await daftar('Users')).find(x => x.id === id); if (!r) return;
    const saya = Api.user, bisa = PERINGKAT[r.peran] < PERINGKAT[saya.peran] && r.email !== saya.email;
    const L = UI.lembar({
      judul: r.nama,
      isi: '<p class="muted">' + esc(r.email) + '</p><div class="kartu pad" style="margin:12px 0"><p>WA: <b>' + esc(r.wa ? LN.fmtNo(r.wa) : '-') + '</b></p><p>Distrik: <b>' + esc(r.distrik || '-') + '</b>, ' + esc(r.kelurahan || '') + '</p><p>Cek lokasi: <b>' + (r.lolos ? 'lolos (' + esc(r.cara_lolos) + ')' : 'belum') + '</b></p><p>Peran: <b>' + esc(r.peran) + '</b> · Status: ' + lencana(r.status) + '</p><p class="muted kecil">Daftar ' + esc(LN.tanggal(r.dibuat)) + ' · login terakhir ' + esc(LN.relatif(r.login_terakhir)) + '</p></div>' +
        (r.wa ? '<a class="btn btn-wa btn-kecil" href="' + esc(LN.waUrl(r.wa)) + '" target="_blank" rel="noopener">' + ik('whatsapp') + ' Hubungi</a>' : '') +
        (bisa ? '<h3 style="font-size:15px;margin:16px 0 8px">Status akun</h3><div class="aksi-baris">' + [['aktif', 'Aktifkan'], ['dibisukan', 'Bisukan'], ['diblokir', 'Blokir']].map(s => '<button class="btn btn-soft btn-kecil' + (r.status === s[0] ? ' aktif' : '') + '" data-warga-status="' + s[0] + '" data-id="' + esc(r.id) + '"' + (r.status === s[0] ? ' disabled' : '') + '>' + s[1] + '</button>').join('') + '</div>' +
          (superadmin() ? '<h3 style="font-size:15px;margin:16px 0 8px">Peran</h3><div class="aksi-baris">' + [['warga', 'Warga'], ['kontributor', 'Kontributor'], ['admin', 'Admin']].map(s => '<button class="btn btn-soft btn-kecil" data-warga-peran="' + s[0] + '" data-id="' + esc(r.id) + '"' + (r.peran === s[0] ? ' disabled' : '') + '>' + s[1] + '</button>').join('') + '</div><p class="muted kecil" style="margin-top:6px">Kontributor bisa mengirim berita & loker (tetap lewat persetujuan admin).</p>' : '<p class="muted kecil" style="margin-top:12px">Mengubah peran hanya bisa dilakukan superadmin.</p>')
          : '<p class="muted kecil" style="margin-top:12px">Anda tidak bisa mengubah akun ini.</p>')
    });
    return L;
  }


  // ───────────────────── v1.9: AKUN PRO (superadmin) ─────────────────────
  async function halProAdm(v) {
    if (!superadmin()) { v.innerHTML = kosong('lock', 'Khusus superadmin', 'Aktivasi akun PRO hanya bisa dilakukan superadmin.'); return; }
    muat(v);
    const [r, s] = await Promise.all([Api.post('admPro', {}), ambilSetelan()]);
    if (!r.ok) { v.innerHTML = kosong('alert', 'Gagal memuat', r.pesan); return; }
    const d = r.data, n = k => (s[k] ? s[k].nilai : '');
    const opsiHari = (pilih) => '<select data-pro-hari aria-label="Lama aktif">' + [['30', '30 hari'], ['90', '3 bulan'], ['180', '6 bulan'], ['365', '1 tahun'], ['selamanya', 'Selamanya']].map(o => '<option value="' + o[0] + '"' + (o[0] === pilih ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    const hariBawaan = d.hari ? String(d.hari) : 'selamanya';
    const menunggu = d.permintaan.filter(x => x.status === 'menunggu'), riwayat = d.permintaan.filter(x => x.status !== 'menunggu').slice(0, 20);
    const avt = x => '<span class="avatar">' + esc(LN.inisial(x.nama || '?')) + '</span>';
    const kartuMinta = x => '<div class="kartu pad pro-adm" data-id="' + esc(x.id) + '" data-email="' + esc(x.email) + '"><div class="baris" style="gap:10px">' + avt(x) + '<div style="min-width:0;flex:1"><b class="potong" style="display:block;color:var(--ink)">' + esc(x.nama) + '</b><span class="muted kecil potong" style="display:block">' + esc(x.email) + ' · ' + esc(LN.relatif(x.dibuat)) + '</span></div>' + lencana(x.status === 'disetujui' ? 'aktif' : x.status) + '</div>' +
      (x.catatan ? '<p class="muted kecil" style="margin-top:8px">“' + esc(x.catatan) + '”</p>' : '') +
      (x.status === 'menunggu' ? '<div class="pro-adm-aksi">' + opsiHari(hariBawaan) + '<button class="btn btn-primary btn-kecil" data-pro-aktif>' + ik('check') + ' Aktifkan</button><button class="btn btn-soft btn-kecil" data-pro-tolak>Tolak</button>' + (x.wa ? '<a class="btn btn-wa btn-kecil" href="' + esc(LN.waUrl(x.wa, 'Halo ' + x.nama + ', terkait akun PRO ' + (LN.cfg.nama_app || 'Link Nabire') + ':')) + '" target="_blank" rel="noopener" aria-label="Chat WhatsApp">' + ik('whatsapp') + '</a>' : '') + '</div>' : '') + '</div>';
    const kartuPro = x => '<div class="kartu pad pro-adm" data-email="' + esc(x.email) + '"><div class="baris" style="gap:10px">' + avt(x) + '<div style="min-width:0;flex:1"><b class="potong" style="display:block;color:var(--ink)">' + esc(x.nama) + '</b><span class="muted kecil potong" style="display:block">' + esc(x.email) + (x.slug ? ' · /' + esc(x.slug) : '') + '</span></div>' +
      '<span class="lencana ' + (x.aktif ? 'ok' : 'abu') + '">' + (x.aktif ? (x.pro_sampai === 'selamanya' ? 'Selamanya' : 's.d. ' + esc(LN.tanggal(x.pro_sampai))) : 'Berakhir') + '</span></div>' +
      '<div class="pro-adm-aksi">' + opsiHari(hariBawaan) + '<button class="btn btn-soft btn-kecil" data-pro-aktif>' + ik('refresh') + ' Perpanjang</button><button class="btn btn-soft btn-kecil" style="color:var(--bad)" data-pro-cabut>Cabut</button></div></div>';
    v.innerHTML = '<div class="kpis" style="margin-bottom:14px"><div class="kpi' + (menunggu.length ? ' penting' : '') + '"><span class="lbl">' + ik('inbox') + 'Menunggu</span><div class="angka">' + menunggu.length + '</div></div><div class="kpi"><span class="lbl">' + ik('centang') + 'PRO aktif</span><div class="angka">' + d.pro.filter(x => x.aktif).length + (Number(n('pro_kuota')) ? '<small class="muted" style="font-size:14px"> / ' + Number(n('pro_kuota')) + '</small>' : '') + '</div></div></div>' +
      '<h2 class="sub-judul">' + ik('inbox') + ' Permintaan menunggu</h2>' + (menunggu.length ? menunggu.map(kartuMinta).join('') : '<p class="muted kartu pad">Belum ada permintaan baru. Warga yang menekan “Saya sudah bayar” muncul di sini.</p>') +
      '<h2 class="sub-judul">' + ik('centang') + ' Akun PRO</h2>' + (d.pro.length ? d.pro.map(kartuPro).join('') : '<p class="muted kartu pad">Belum ada akun PRO.</p>') +
      '<form class="kartu pad" data-pro-manual style="margin-top:12px"><b style="color:var(--ink)">Aktifkan manual lewat email</b><div class="pro-adm-aksi"><input name="email" type="email" placeholder="email@warga.com" required style="flex:1;min-width:180px">' + opsiHari(hariBawaan) + '<button class="btn btn-primary btn-kecil" type="submit">' + ik('check') + ' Aktifkan</button></div></form>' +
      (riwayat.length ? '<details class="kartu pad" style="margin-top:12px"><summary><b>Riwayat permintaan (' + riwayat.length + ')</b></summary>' + riwayat.map(kartuMinta).join('') + '</details>' : '') +
      '<h2 class="sub-judul">' + ik('settings') + ' Pengaturan PRO</h2><form class="kartu pad" data-pro-setel novalidate>' +
      inputField('pro_aktif', 'Buka fitur Akun PRO untuk warga', 'bool', n('pro_aktif') !== 'off') +
      inputField('pro_harga', 'Harga sekarang (teks)', 'text', n('pro_harga')) + inputField('pro_harga_normal', 'Harga normal nanti (teks)', 'text', n('pro_harga_normal')) +
      inputField('pro_catatan', 'Keterangan untuk warga', 'area', n('pro_catatan')) + inputField('pro_kuota', 'Kuota akun PRO promo (0 = tanpa batas)', 'number', n('pro_kuota')) +
      inputField('pro_link_bayar', 'Link pembayaran (mis. https://lynk.id/namaanda)', 'text', n('pro_link_bayar')) + inputField('pro_rekening', 'Rekening / e-wallet (boleh beberapa baris)', 'area', n('pro_rekening')) +
      inputField('pro_wa', 'WA superadmin untuk konfirmasi (kosong = Nomor WA admin)', 'tel', n('pro_wa')) + inputField('pro_hari', 'Lama aktif bawaan (hari, 0 = selamanya)', 'number', n('pro_hari')) +
      inputField('batas_produk_biasa', 'Maks. produk akun biasa', 'number', n('batas_produk_biasa')) + inputField('batas_produk_pro', 'Maks. produk akun PRO', 'number', n('batas_produk_pro')) +
      '<button type="submit" class="btn btn-primary btn-blok" style="margin-top:8px">' + ik('check') + ' Simpan pengaturan PRO</button></form>';
    const jalan = async (btn, data, tanya) => {
      if (tanya && !(await UI.konfirmasi(tanya))) return;
      UI.sibuk(btn, true);
      const x = await Api.post('admPro', data);
      UI.sibuk(btn, false);
      UI.toast(x.pesan || (x.ok ? 'Selesai.' : 'Gagal.'), x.ok ? 'ok' : 'bad');
      if (x.ok) halProAdm(v);
    };
    v.onclick = e => {
      const k = e.target.closest('.pro-adm'); if (!k) return;
      const hari = (k.querySelector('[data-pro-hari]') || {}).value;
      const b1 = e.target.closest('[data-pro-aktif]'); if (b1) return jalan(b1, k.dataset.id ? { aksi: 'aktifkan', id: k.dataset.id, hari: hari } : { aksi: 'aktifkan', email: k.dataset.email, hari: hari });
      const b2 = e.target.closest('[data-pro-tolak]'); if (b2) return jalan(b2, { aksi: 'tolak', id: k.dataset.id }, { judul: 'Tolak permintaan PRO?', isi: 'Warga mendapat notifikasi bahwa pembayaran belum diterima.', ya: 'Tolak' });
      const b3 = e.target.closest('[data-pro-cabut]'); if (b3) return jalan(b3, { aksi: 'cabut', email: k.dataset.email }, { judul: 'Cabut akun PRO?', isi: 'Centang biru, tampilan lapak PRO, dan link khusus langsung nonaktif.', ya: 'Cabut' });
    };
    v.querySelector('[data-pro-manual]').addEventListener('submit', e => { e.preventDefault(); const f = e.target; jalan(f.querySelector('[type=submit]'), { aksi: 'aktifkan', email: f.email.value.trim(), hari: f.querySelector('[data-pro-hari]').value }); });
    const fs = v.querySelector('[data-pro-setel]');
    fs.addEventListener('submit', async e => {
      e.preventDefault();
      const ambil = k => fs[k].value.trim();
      await simpanSetelan({ pro_aktif: fs.pro_aktif.checked ? 'on' : 'off', pro_harga: ambil('pro_harga'), pro_harga_normal: ambil('pro_harga_normal'), pro_catatan: ambil('pro_catatan'), pro_kuota: ambil('pro_kuota'), pro_link_bayar: ambil('pro_link_bayar'), pro_rekening: ambil('pro_rekening'), pro_wa: ambil('pro_wa'), pro_hari: ambil('pro_hari'), batas_produk_biasa: ambil('batas_produk_biasa'), batas_produk_pro: ambil('batas_produk_pro') }, fs.querySelector('[type=submit]'));
    });
  }

  // ───────────────────── TAMPILAN & PENGATURAN ─────────────────────
  const SUB_TAMPILAN = { menu: ['Menu beranda', 'grid', 'Ubin menu 2 baris: tambah, ubah, ikon, urutan'], navigasi: ['Navigasi bawah', 'home', 'Pilih maks. 5 menu di bawah layar'], identitas: ['Identitas', 'id', 'Nama, tagline, logo, sambutan'], warna: ['Warna', 'palette', 'Warna utama & aksen'], beranda: ['Susunan beranda', 'grid', 'Urutan & saklar tiap bagian'], pesan: ['Pesan WA', 'whatsapp', 'Kalimat pembuka pesanan'], chat: ['Chat & asisten', 'chats', 'Tombol chat, ruang warga, tanya-jawab, AI'], forum: ['Forum', 'chat', 'Berita 24 jam jadi topik diskusi'], legal: ['Halaman legal', 'scale', 'Disclaimer, syarat & ketentuan, privasi'], donasi: ['Donasi', 'heart', 'Halaman donasi on/off, persetujuan superadmin'], kehilangan: ['Kehilangan & Temuan', 'kehilangan', 'Halaman on/off, topik forum otomatis'], tautan: ['Pratinjau tautan', 'share', 'Gambar, judul & deskripsi saat link dibagikan'], akses: ['Menu terkunci (wilayah)', 'lock', 'Pilih menu yang khusus warga Nabire'], cerita: ['Cerita (story)', 'sparkle', 'Nyalakan/matikan cerita 24 jam di Chat & Forum'], header: ['Header & tombol chat', 'chats', 'Maks. 2 tombol di header, posisi tombol chat'], popup: ['Popup', 'megaphone', 'Popup promo/info & ajakan pasang aplikasi'] };
  const SUB_ATUR = { wilayah: ['Wilayah & lokasi', 'map', 'Batas Kabupaten Nabire, toleransi, distrik'], aturan: ['Batas & laporan', 'shield', 'Batas kiriman per hari, batas laporan'], notifikasi: ['Notifikasi', 'megaphone', 'Email, WA Fonnte, nomor admin'], cache: ['Kecepatan', 'bolt', 'Cache tampilan cepat'], demo: ['Data contoh', 'database', 'Hapus atau muat ulang data contoh'] };
  async function ambilSetelan(paksa) { if (!SETELAN || paksa) { const r = await Api.post('admSetelan'); if (r.ok) SETELAN = r.data; } return SETELAN || {}; }
  async function simpanSetelan(pasangan, btn) {
    UI.sibuk(btn, true);
    const r = await Api.post('admSetel', { pasangan: pasangan });
    UI.sibuk(btn, false);
    if (UI.hasil(r)) { await ambilSetelan(true); const p = await Api.get({ aksi: 'public' }); if (p.ok) { PUB = p.data; LN.cfg = LN.pakaiCfg(p.data.cfg); LN.cachePub.simpan(p.data); LN.terapWarna(LN.cfg); } }
    return r.ok;
  }
  function ubin(peta, akar) { return '<div class="ubin">' + Object.keys(peta).map(k => '<a href="#/' + akar + '/' + k + '"><span class="bulat">' + ik(peta[k][1]) + '</span><b>' + esc(peta[k][0]) + '</b><small>' + esc(peta[k][2]) + '</small></a>').join('') + '</div>'; }
  async function halTampilan(v, p) {
    if (p[1] === 'menu') return halMenuEditor(v);
    if (p[1] === 'navigasi') return halNavEditor(v);
    if (p[1] === 'header') return halHeaderEditor(v);
    if (p[1] === 'popup') return halPopupEditor(v);
    if (!p[1] || !SUB_TAMPILAN[p[1]]) { v.innerHTML = '<p class="muted" style="margin-bottom:12px">Semua yang tampil di aplikasi warga bisa diubah dari sini.</p>' + ubin(SUB_TAMPILAN, 'tampilan'); return; }
    muat(v);
    const s = await ambilSetelan();
    const n = k => (s[k] ? s[k].nilai : '');
    let isi = '', kumpul;
    if (p[1] === 'identitas') {
      isi = inputField('nama_app', 'Nama aplikasi', 'text', n('nama_app')) + inputField('tagline', 'Tagline', 'text', n('tagline')) + inputField('logo', 'Logo (kosong = logo bawaan)', 'img', n('logo')) + inputField('sambutan', 'Teks sambutan beranda', 'area', n('sambutan'));
      kumpul = f => ({ nama_app: f.nama_app.value, tagline: f.tagline.value, logo: f.logo.value, sambutan: f.sambutan.value });
    } else if (p[1] === 'warna') {
      const preset = [['Biru logo', '#19628B', '#41A1C7'], ['Laut dalam', '#0E4C6B', '#2BB3C0'], ['Hijau hutan', '#2F6F45', '#5FB37A'], ['Senja', '#9A3412', '#F59E0B']];
      isi = '<div class="baris" style="gap:12px"><label class="field" style="flex:1"><span>Warna utama</span><input type="color" name="warna_primer" value="' + esc(n('warna_primer')) + '" style="height:56px;padding:4px"></label><label class="field" style="flex:1"><span>Warna aksen</span><input type="color" name="warna_aksen" value="' + esc(n('warna_aksen')) + '" style="height:56px;padding:4px"></label></div>' +
        '<p class="muted kecil" style="margin-bottom:8px">Pilihan cepat:</p><div class="aksi-baris" style="margin-bottom:14px">' + preset.map(x => '<button type="button" class="chip" data-preset="' + x[1] + ',' + x[2] + '"><span style="width:16px;height:16px;border-radius:50%;background:' + x[1] + '"></span>' + x[0] + '</button>').join('') + '</div>' +
        '<div class="sapa" data-pratinjau><h1>Pratinjau</h1><p>Warna kartu sapaan & tombol.</p></div><button type="button" class="btn btn-primary" style="margin-top:12px" tabindex="-1">Tombol utama</button><p class="muted kecil" style="margin-top:8px">Pilih warna gelap untuk warna utama agar teks putih tetap terbaca.</p>';
      kumpul = f => ({ warna_primer: f.warna_primer.value, warna_aksen: f.warna_aksen.value });
    } else if (p[1] === 'beranda') {
      let b = []; try { b = JSON.parse(n('bagian_beranda')); } catch (e) { }
      const NAMA = { cari: 'Kolom pencarian', menu: 'Menu ubin (2 baris)', darurat: 'Nomor darurat', donasi: 'Donasi warga', pengumuman: 'Pengumuman', kategori: 'Kartu kategori + direktori', terbaru: 'Terbaru', umkm: 'Produk UMKM bergeser', loker: 'Info loker', ajakan: 'Ajakan daftar' };
      Object.keys(NAMA).forEach(k => { if (!b.some(x => x.k === k)) b.push({ k: k, on: 0 }); });
      isi = '<p class="muted" style="margin-bottom:12px">Atur urutan dengan tombol panah, dan nyalakan/matikan tiap bagian.</p><div class="kartu" data-bagian>' + b.map((x, i) => '<div class="baris" style="padding:8px 12px;border-bottom:1px solid var(--line)" data-k="' + esc(x.k) + '"><span style="flex:1;font-weight:600;color:var(--ink)">' + esc(NAMA[x.k] || x.k) + '</span>' +
        '<button type="button" class="btn-ikon" data-naik aria-label="Naikkan">' + ik('chevl', '') .replace('class="ik "', 'class="ik" style="transform:rotate(90deg)"') + '</button><button type="button" class="btn-ikon" data-turun aria-label="Turunkan">' + ik('chevr').replace('class="ik "', 'class="ik" style="transform:rotate(90deg)"') + '</button>' +
        '<label class="saklar" style="min-height:44px"><span class="sr-only">Tampilkan</span><input type="checkbox"' + (x.on ? ' checked' : '') + '></label></div>').join('') + '</div>';
      kumpul = f => ({ bagian_beranda: JSON.stringify(LN.$$('[data-bagian] [data-k]', f).map(el => ({ k: el.dataset.k, on: el.querySelector('input').checked ? 1 : 0 }))) });
    } else if (p[1] === 'pesan') {
      isi = inputField('pesan_wa_produk', 'Pembuka pesan pesanan ({lapak} = nama lapak)', 'area', n('pesan_wa_produk'));
      kumpul = f => ({ pesan_wa_produk: f.pesan_wa_produk.value });
    } else if (p[1] === 'forum') {
      isi = '<p class="muted" style="margin-bottom:12px">Berita dari sumber RSS otomatis muncul di Forum sebagai topik. Warga bisa berkomentar dan saling membalas. Berita yang sudah dikomentari tetap tersimpan di forum.</p>' +
        inputField('forum_berita', 'Tampilkan berita terbaru di forum', 'bool', n('forum_berita') === 'on') +
        inputField('forum_berita_jam', 'Berita berapa jam terakhir yang tampil (1–168)', 'number', n('forum_berita_jam'));
      kumpul = f => ({ forum_berita: f.forum_berita.checked ? 'on' : 'off', forum_berita_jam: f.forum_berita_jam.value });
    } else if (p[1] === 'donasi') {
      isi = '<p class="muted" style="margin-bottom:12px">Halaman donasi berisi penggalangan dana dari warga (misalnya korban kebakaran). Semua akun bisa mengajukan; <b>tayang setelah disetujui superadmin</b> di Antrean → Donasi. Aplikasi tidak menampung dana: warga mentransfer langsung ke rekening/QRIS penggalang.</p>' +
        inputField('donasi_aktif', 'Tampilkan halaman & menu Donasi', 'bool', n('donasi_aktif') === 'on') +
        '<div class="aksi-baris" style="margin:4px 0 12px"><a class="btn btn-soft btn-kecil" href="#/antrean/donasi">' + ik('inbox') + ' Antrean donasi</a><a class="btn btn-soft btn-kecil" href="#/isi/Donasi">' + ik('database') + ' Semua penggalangan</a></div>';
      kumpul = f => ({ donasi_aktif: f.donasi_aktif.checked ? 'on' : 'off' });
    } else if (p[1] === 'kehilangan') {
      isi = '<p class="muted" style="margin-bottom:12px">Pusat Informasi Kehilangan & Temuan: warga melaporkan barang, kendaraan, hewan, atau orang hilang/ditemukan. <b>Setiap laporan diperiksa admin</b> di Antrean → Kehilangan sebelum tayang. Pelapor bisa menandai DITEMUKAN / SELESAI sendiri.</p>' +
        inputField('kehilangan_aktif', 'Tampilkan halaman & menu Kehilangan', 'bool', n('kehilangan_aktif') !== 'off') +
        inputField('kehilangan_forum', 'Buat topik diskusi di forum saat laporan tayang', 'bool', n('kehilangan_forum') !== 'off') +
        '<div class="aksi-baris" style="margin:4px 0 12px"><a class="btn btn-soft btn-kecil" href="#/antrean/kehilangan">' + ik('inbox') + ' Antrean laporan</a><a class="btn btn-soft btn-kecil" href="#/isi/Kehilangan">' + ik('database') + ' Semua laporan</a></div>';
      kumpul = f => ({ kehilangan_aktif: f.kehilangan_aktif.checked ? 'on' : 'off', kehilangan_forum: f.kehilangan_forum.checked ? 'on' : 'off' });
    } else if (p[1] === 'cerita') {
      let tp = []; try { tp = JSON.parse(n('cerita_tempat') || '[]'); } catch (e) { }
      isi = '<p class="muted" style="margin-bottom:12px">Warga yang sudah masuk bisa membagikan cerita berupa teks berwarna atau foto. Cerita tampil di bagian atas halaman yang dipilih dan <b>hilang otomatis setelah 24 jam</b>. Warga lain bisa melihat, menyukai, membagikan, dan melaporkan. Pengikut dikabari saat ada cerita baru.</p>' +
        inputField('cerita_aktif', 'Fitur cerita aktif', 'bool', n('cerita_aktif') === 'on') +
        '<div class="field"><span>Tampilkan di</span><label class="saklar"><span>Halaman Chat</span><input type="checkbox" name="ct_chat"' + (tp.indexOf('chat') >= 0 ? ' checked' : '') + '></label><label class="saklar"><span>Halaman Forum</span><input type="checkbox" name="ct_forum"' + (tp.indexOf('forum') >= 0 ? ' checked' : '') + '></label></div>' +
        '<div class="aksi-baris" style="margin:4px 0 12px"><a class="btn btn-soft btn-kecil" href="#/isi/Cerita">' + ik('database') + ' Moderasi cerita</a></div>' +
        '<p class="muted kecil" style="margin-bottom:12px">Batas 10 cerita per warga per hari. Ingin hanya warga Nabire yang bisa melihat? Kunci "Cerita warga" di Menu terkunci.</p>';
      kumpul = f => ({ cerita_aktif: f.cerita_aktif.checked ? 'on' : 'off', cerita_tempat: JSON.stringify(['chat', 'forum'].filter(x => f['ct_' + x].checked)) });
    } else if (p[1] === 'akses') {
      let kh = []; try { kh = JSON.parse(n('khusus_warga') || '[]'); } catch (e) { }
      const M = [['layanan', 'Hanya menu yang dikunci perlu cek lokasi (disarankan)', 'Menu lain bisa dibuka siapa saja tanpa cek lokasi atau login.'], ['semua', 'Seluruh aplikasi dicek lokasi saat dibuka', 'Cara lama: semua pengunjung harus lolos cek lokasi dulu.'], ['off', 'Tanpa batasan wilayah', 'Semua menu terbuka untuk siapa saja.']];
      const DATA = ['direktori', 'darurat', 'pengumuman', 'donasi', 'chat', 'cerita'];
      const K = [['direktori', 'Direktori nomor penting & grup WA', 'book'], ['darurat', 'Kontak darurat lokal', 'phone'], ['pengumuman', 'Pengumuman masyarakat', 'megaphone'], ['donasi', 'Donasi & kegiatan sosial', 'heart'], ['chat', 'Chat warga', 'chats'], ['cerita', 'Cerita warga (story)', 'sparkle'],
        ['forum', 'Forum warga', 'chat'], ['berita', 'Berita & info', 'news'], ['loker', 'Lowongan kerja', 'briefcase'], ['umkm', 'Pasar UMKM, lapak & produk', 'store'], ['peta', 'Peta Nabire', 'location'], ['kehilangan', 'Kehilangan & Temuan', 'kehilangan']];
      let menuK = []; try { menuK = JSON.parse(n('menu_items') || '[]').filter(m => m.jenis === 'web' || m.jenis === 'link').map(m => ['menu:' + m.id, m.nama + (m.jenis === 'link' ? ' (tautan luar)' : ' (halaman web)'), window.ik.ada(m.ikon) ? m.ikon : 'link']); } catch (e) { }
      const semuaK = K.concat(menuK);
      const baris = k => '<label class="kunci-baris"><span class="kb-ikon">' + ik(k[2]) + '</span><span class="kb-teks"><b>' + esc(k[1]) + '</b><small>' + (DATA.indexOf(k[0]) >= 0 ? ik('shield') + ' Data ikut dirahasiakan server' : 'Tampilan & akses dikunci di aplikasi') + '</small></span>' +
        '<span class="kb-pilih"><input type="checkbox" name="kh_' + esc(k[0]) + '"' + (kh.indexOf(k[0]) >= 0 ? ' checked' : '') + '><i>' + ik('lock') + 'Dikunci</i><em>' + ik('eye') + 'Umum</em></span></label>';
      isi = '<p class="muted" style="margin-bottom:12px">Pilih menu yang <b>dikunci</b> untuk warga Kabupaten Nabire. Saat pengunjung membuka menu terkunci, aplikasi meminta izin cek lokasi; bila lolos, ia bisa <b>masuk dengan akun</b> atau <b>lanjut sebagai tamu</b>. Menu yang tidak dikunci bisa dibuka siapa saja tanpa cek lokasi atau login.</p>' +
        (superadmin() ? '' : '<div class="banner warn" style="margin-bottom:12px">' + ik('lock') + '<span>Hanya superadmin yang bisa mengubah pengaturan ini.</span></div>') +
        '<div class="field"><span>Mode akses</span>' + M.map(m => '<label class="mode-akses"><input type="radio" name="akses_wilayah" value="' + m[0] + '"' + ((n('akses_wilayah') || 'layanan') === m[0] ? ' checked' : '') + '><span><b>' + esc(m[1]) + '</b><small>' + esc(m[2]) + '</small></span></label>').join('') + '</div>' +
        '<div class="field"><span>Menu & layanan</span><div class="kunci-daftar">' + semuaK.map(baris).join('') + '</div></div>' +
        '<div class="aksi-baris" style="margin:-4px 0 12px"><button type="button" class="btn btn-soft btn-kecil" data-kunci-semua="1">' + ik('lock') + ' Kunci semua</button><button type="button" class="btn btn-soft btn-kecil" data-kunci-semua="0">' + ik('eye') + ' Buka semua</button></div>' +
        '<div class="banner" style="margin-bottom:12px">' + ik('alert') + '<span>Nomor darurat nasional (110, 112, 113, 115, 119) selalu tampil untuk semua orang walau kontak darurat lokal dikunci. Beranda & Akun tidak bisa dikunci.</span></div>';
      kumpul = f => ({ akses_wilayah: (f.querySelector('[name=akses_wilayah]:checked') || {}).value || 'layanan', khusus_warga: JSON.stringify(semuaK.map(k => k[0]).filter(k => f['kh_' + k] && f['kh_' + k].checked)) });
    } else if (p[1] === 'tautan') {
      isi = '<p class="muted" style="margin-bottom:12px">Tampilan kartu saat alamat aplikasi dibagikan ke WhatsApp, Facebook, Telegram, atau X. Produk, lapak, donasi, berita, loker, dan postingan forum otomatis memakai foto & judulnya sendiri.</p>' +
        '<div class="og-pratinjau" data-og-pratinjau><span class="og-gbr"></span><span class="og-teks"><small></small><b></b><span></span></span></div>' +
        inputField('og_judul', 'Judul (kosong = nama + slogan aplikasi)', 'text', n('og_judul')) +
        inputField('og_deskripsi', 'Deskripsi (maks. ±160 huruf)', 'area', n('og_deskripsi')) +
        inputField('og_gambar', 'Gambar pratinjau (1200×630, mendatar)', 'imgLebar', n('og_gambar')) +
        '<button type="button" class="btn btn-soft btn-blok" data-og-buat style="margin:-4px 0 14px">' + ik('sparkle') + ' Buat gambar otomatis</button>' +
        '<div class="banner" style="margin-bottom:12px">' + ik('help') + '<span>Pratinjau dinamis aktif bila aplikasi di-hosting di <b>Vercel</b> (berkas <code>api/og.js</code> + <code>vercel.json</code> ikut terunggah). WhatsApp & Facebook menyimpan pratinjau lama beberapa jam; uji ulang lewat <a href="https://developers.facebook.com/tools/debug/" target="_blank" rel="noopener">Sharing Debugger</a>.</span></div>';
      kumpul = f => ({ og_judul: f.og_judul.value.trim(), og_deskripsi: f.og_deskripsi.value.trim(), og_gambar: f.og_gambar.value });
    } else if (p[1] === 'chat') { return halAturChat(v, s, n); }
    else if (p[1] === 'legal') { return halAturLegal(v, s, n); }
    formHalaman(v, isi, kumpul);
    if (p[1] === 'warna') {
      const f = v.querySelector('form'), pr = v.querySelector('[data-pratinjau]');
      const terap = () => { v.style.setProperty('--primary', f.warna_primer.value); v.style.setProperty('--primary-2', f.warna_aksen.value); };
      f.addEventListener('input', terap); terap();
      LN.$$('[data-preset]', v).forEach(b => b.onclick = () => { const [a, c] = b.dataset.preset.split(','); f.warna_primer.value = a; f.warna_aksen.value = c; terap(); });
      void pr;
    }
    if (p[1] === 'tautan') pasangPratinjauTautan(v);
    if (p[1] === 'akses') v.addEventListener('click', e => { const b = e.target.closest('[data-kunci-semua]'); if (b) LN.$$('.kunci-daftar input', v).forEach(x => { x.checked = b.dataset.kunciSemua === '1'; }); });
    if (p[1] === 'beranda') v.querySelector('[data-bagian]').addEventListener('click', e => {
      const baris = e.target.closest('[data-k]'); if (!baris) return;
      if (e.target.closest('[data-naik]') && baris.previousElementSibling) baris.parentNode.insertBefore(baris, baris.previousElementSibling);
      if (e.target.closest('[data-turun]') && baris.nextElementSibling) baris.parentNode.insertBefore(baris.nextElementSibling, baris);
    });
  }
  // ---- Pratinjau tautan (Open Graph) ----
  function pasangPratinjauTautan(v) {
    const f = v.querySelector('form'), pr = v.querySelector('[data-og-pratinjau]');
    const segar = () => {
      const nama = LN.cfg.nama_app || 'Link Nabire', g = f.og_gambar.value;
      pr.querySelector('.og-gbr').innerHTML = '<img alt="" src="' + esc(g ? LN.img(g, 800) : LN.base + 'assets/og.jpg') + '">';
      pr.querySelector('small').textContent = location.host || 'link-nabire.vercel.app';
      pr.querySelector('b').textContent = f.og_judul.value.trim() || nama + (LN.cfg.tagline ? ' — ' + LN.cfg.tagline : '');
      pr.querySelector('.og-teks > span').textContent = f.og_deskripsi.value.trim() || LN.cfg.tagline || '';
    };
    f.addEventListener('input', segar); f.addEventListener('change', segar);
    new MutationObserver(segar).observe(v.querySelector('[data-img="og_gambar"]'), { childList: true, subtree: true });
    segar();
    v.querySelector('[data-og-buat]').onclick = async (e) => {
      const b = e.currentTarget; UI.sibuk(b, true);
      try {
        const blob = await gambarOgOtomatis();
        const url = await LN.unggahFoto(new File([blob], 'pratinjau-tautan.jpg', { type: 'image/jpeg' }));
        f.og_gambar.value = url;
        const slot = v.querySelector('[data-img="og_gambar"]'); slot.innerHTML = LN.imgTag(url, '', 800) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>';
        slot.querySelector('.hapus-foto').onclick = () => { f.og_gambar.value = ''; slot.innerHTML = ik('image') + '<small>Pilih foto</small>'; segar(); };
        segar(); UI.toast('Gambar dibuat. Tekan Simpan untuk memakainya.');
      } catch (x) { UI.toast((x && x.message) || 'Gagal membuat gambar.', 'bad'); }
      UI.sibuk(b, false);
    };
  }
  /** Gambar 1200×630 dari warna utama, logo, nama, dan slogan aplikasi. */
  async function gambarOgOtomatis() {
    const cfg = LN.cfg, W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), huruf = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const pr = /^#[0-9a-f]{6}$/i.test(cfg.warna_primer || '') ? cfg.warna_primer : '#19628B';
    try { await document.fonts.ready; } catch (e) { }
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, pr); g.addColorStop(1, '#0A2738'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath(); c.arc(1080, 60, 300, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.arc(820, 700, 220, 0, 7); c.fill();
    const muat = (src, silang) => new Promise(ok => { const im = new Image(); if (silang) im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 6000); });
    const logo = (cfg.logo && await muat(LN.img(cfg.logo, 256), true)) || await muat(LN.base + 'assets/logo.png');
    const kotak = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    c.fillStyle = '#fff'; kotak(80, 70, 112, 112, 30); c.fill(); if (logo) c.drawImage(logo, 94, 84, 84, 84);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 28px ' + huruf; c.fillText('KABUPATEN NABIRE', 216, 138);
    const bungkus = (t, maks, n) => { const k = String(t).split(/\s+/), out = []; let b = ''; k.forEach(w => { const x = b ? b + ' ' + w : w; if (c.measureText(x).width > maks && b) { out.push(b); b = w; } else b = x; }); if (b) out.push(b); return out.slice(0, n); };
    c.fillStyle = '#fff'; c.font = '800 76px ' + huruf; bungkus(cfg.nama_app || 'Link Nabire', 1020, 2).forEach((t, i) => c.fillText(t, 80, 300 + i * 84));
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '500 32px ' + huruf; bungkus(cfg.tagline || '', 1000, 2).forEach((t, i) => c.fillText(t, 80, 390 + i * 42));
    let x = 80; c.font = '700 24px ' + huruf;
    ['Darurat', 'Berita', 'Loker', 'UMKM', 'Forum', 'Donasi'].forEach((t, i) => { const w = c.measureText(t).width + 44; c.fillStyle = i ? 'rgba(255,255,255,.16)' : '#EF4444'; kotak(x, 500, w, 52, 26); c.fill(); c.fillStyle = '#fff'; c.fillText(t, x + 22, 535); x += w + 14; });
    return await new Promise((ok, gagal) => { try { cv.toBlob(b => b ? ok(b) : gagal(new Error('Logo tidak bisa dipakai di gambar (CORS). Unggah gambar sendiri.')), 'image/jpeg', .88); } catch (e) { gagal(new Error('Logo tidak bisa dipakai di gambar. Unggah gambar sendiri.')); } });
  }
  // ---- Chat & asisten ----
  function halAturChat(v, s, n) {
    let ruang = []; try { ruang = JSON.parse(n('chat_ruang') || '[]'); } catch (e) { }
    let faq = []; try { faq = JSON.parse(n('bot_faq') || '[]'); } catch (e) { }
    const sa = superadmin();
    const IKON_RUANG = [['chats', 'Obrolan umum'], ['megaphone', 'Info & pengumuman'], ['store', 'Jual beli'], ['briefcase', 'Loker'], ['bike', 'Ojek & kurir'], ['heart', 'Kesehatan'], ['ship', 'Transportasi'], ['users', 'Komunitas'], ['help', 'Tanya jawab'], ['food', 'Kuliner'], ['leaf', 'Pertanian & alam'], ['alert', 'Darurat']];
    const baris = (r) => '<div class="baris-edit ruang" data-ruang><span class="ruang-ikon" aria-hidden="true">' + ik(r.ikon || 'chats') + '</span>' +
      '<input class="input" data-k="nama" maxlength="40" placeholder="Nama ruang" value="' + esc(r.nama || '') + '"><input class="input" data-k="ket" maxlength="90" placeholder="Keterangan singkat" value="' + esc(r.ket || '') + '">' +
      '<select class="input" data-k="ikon" aria-label="Ikon ruang">' + IKON_RUANG.map(x => '<option value="' + x[0] + '"' + ((r.ikon || 'chats') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select>' +
      '<input type="hidden" data-k="id" value="' + esc(r.id || '') + '"><button type="button" class="btn-ikon" data-hapus-baris aria-label="Hapus ruang">' + ik('trash') + '</button></div>';
    const barisFaq = (x) => '<div class="baris-edit faq" data-faq><input class="input" data-k="t" maxlength="200" placeholder="Kata kunci, pisahkan koma (mis: buka lapak, jualan)" value="' + esc(x.t || '') + '"><textarea class="input" data-k="j" maxlength="1200" rows="3" placeholder="Jawaban">' + esc(x.j || '') + '</textarea><button type="button" class="btn-ikon" data-hapus-baris aria-label="Hapus tanya-jawab">' + ik('trash') + '</button></div>';
    v.innerHTML = '<form class="tumpuk" data-form novalidate>' +
      '<section class="kartu pad"><h2 class="bagian-judul" style="margin-bottom:10px">' + ik('chats') + 'Tombol chat</h2>' +
      inputField('chat_aktif', 'Tampilkan tombol chat di pojok kiri bawah', 'bool', n('chat_aktif') === 'on') +
      inputField('chat_warga', 'Ruang obrolan warga (live)', 'bool', n('chat_warga') === 'on') +
      inputField('chat_bot', 'Asisten tanya-jawab', 'bool', n('chat_bot') === 'on') + '</section>' +
      '<section class="kartu pad"><h2 class="bagian-judul" style="margin-bottom:6px">' + ik('chats') + 'Ruang obrolan warga</h2><p class="muted kecil" style="margin-bottom:10px">Maks. 10 ruang. Pesan diperbarui otomatis tiap ±7 detik saat ruang dibuka. Pesan lebih dari 30 hari tidak ditampilkan.</p>' +
      '<div data-daftar-ruang>' + ruang.map(baris).join('') + '</div><button type="button" class="btn btn-soft btn-kecil" data-tambah-ruang>' + ik('plus') + ' Tambah ruang</button></section>' +
      '<section class="kartu pad"><h2 class="bagian-judul" style="margin-bottom:6px">' + ik('bot') + 'Asisten</h2>' +
      inputField('bot_nama', 'Nama asisten', 'text', n('bot_nama')) + inputField('bot_sapa', 'Kalimat sapaan', 'area', n('bot_sapa')) +
      '<p class="field" style="margin-bottom:6px"><span>Tanya-jawab</span></p><p class="muted kecil" style="margin-bottom:10px">Asisten mencocokkan kata kunci pertanyaan warga dengan daftar ini (langsung di HP, tanpa biaya). Asisten juga mencari nomor, link, lapak, dan loker yang cocok.</p>' +
      '<div data-daftar-faq>' + faq.map(barisFaq).join('') + '</div><button type="button" class="btn btn-soft btn-kecil" data-tambah-faq>' + ik('plus') + ' Tambah tanya-jawab</button></section>' +
      '<section class="kartu pad"><h2 class="bagian-judul" style="margin-bottom:6px">' + ik('sparkle') + 'AI Gemini (opsional)</h2>' +
      '<p class="muted kecil" style="margin-bottom:10px">Bila tanya-jawab tidak cocok, pertanyaan diteruskan ke Google Gemini dengan konteks data aplikasi. Buat kunci API gratis di <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>. Kuota gratis terbatas; aplikasi membatasi 150 pertanyaan/jam dan 40/warga/hari.</p>' +
      (sa ? inputField('bot_ai', 'Aktifkan jawaban AI', 'bool', n('bot_ai') === 'on') +
        '<label class="field"><span>Kunci API Gemini</span><input name="gemini_key" type="password" autocomplete="off" value="' + esc(s.gemini_key ? s.gemini_key.nilai : '') + '" placeholder="Tempel kunci dari AI Studio"><small>Disimpan aman di Script Properties, tidak tampil lagi setelah disimpan. Kosongkan lalu simpan untuk menghapus.</small></label>'
        : '<div class="banner">' + ik('lock') + '<span>Status AI: <b>' + (n('bot_ai') === 'on' ? 'aktif' : 'mati') + '</b>. Hanya superadmin yang bisa mengubah AI & kunci API.</span></div>') + '</section>' +
      '<button type="submit" class="btn btn-primary btn-blok">' + ik('check') + ' Simpan</button></form>';
    const f = v.querySelector('form');
    v.addEventListener('change', e => { const sel = e.target.closest('[data-ruang] select[data-k="ikon"]'); if (sel) sel.closest('[data-ruang]').querySelector('.ruang-ikon').innerHTML = ik(sel.value); });
    v.querySelector('[data-tambah-ruang]').onclick = () => { const w = v.querySelector('[data-daftar-ruang]'); if (w.children.length >= 10) return UI.toast('Maksimal 10 ruang.', 'bad'); w.insertAdjacentHTML('beforeend', baris({})); w.lastElementChild.querySelector('input').focus(); };
    v.querySelector('[data-tambah-faq]').onclick = () => { const w = v.querySelector('[data-daftar-faq]'); w.insertAdjacentHTML('beforeend', barisFaq({})); w.lastElementChild.querySelector('input').focus(); };
    v.addEventListener('click', e => { const h = e.target.closest('[data-hapus-baris]'); if (h) h.parentNode.remove(); });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const ambil = (sel, keys) => LN.$$(sel, f).map(el => { const o = {}; keys.forEach(k => { o[k] = el.querySelector('[data-k="' + k + '"]').value.trim(); }); return o; });
      const r = ambil('[data-ruang]', ['id', 'nama', 'ket', 'ikon']).filter(x => x.nama);
      if (!r.length) return UI.toast('Isi minimal 1 ruang chat.', 'bad');
      const q = ambil('[data-faq]', ['t', 'j']).filter(x => x.t && x.j);
      const pasangan = { chat_aktif: f.chat_aktif.checked ? 'on' : 'off', chat_warga: f.chat_warga.checked ? 'on' : 'off', chat_bot: f.chat_bot.checked ? 'on' : 'off', chat_ruang: JSON.stringify(r), bot_nama: f.bot_nama.value, bot_sapa: f.bot_sapa.value, bot_faq: JSON.stringify(q) };
      if (sa) { pasangan.bot_ai = f.bot_ai.checked ? 'on' : 'off'; pasangan.gemini_key = f.gemini_key.value; }
      if (await simpanSetelan(pasangan, f.querySelector('[type=submit]'))) halAturChat(v, SETELAN, k => (SETELAN[k] ? SETELAN[k].nilai : ''));
    });
  }
  // ---- Halaman legal ----
  function halAturLegal(v, s, n) {
    const rapi = h => String(h || '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
    const J = ['disclaimer', 'syarat', 'privasi'];
    const nilaiEditor = j => n('legal_' + j) || LN.htmlAman(LN.Legal.JENIS[j][2]);
    v.innerHTML = '<form class="tumpuk" data-form novalidate>' +
      '<div class="banner">' + ik('help') + '<span>Teks bawaan sudah disiapkan untuk melindungi pengelola: info bersifat publik, aplikasi bukan pihak transaksi, tidak bertanggung jawab atas penipuan, dan aturan isi. Pakai <span class="kode">{app}</span>, <span class="kode">{pengelola}</span>, <span class="kode">{kontak}</span> agar terisi otomatis. Untuk kepastian hukum, sebaiknya teks ditinjau ahli hukum.</span></div>' +
      '<section class="kartu pad">' + inputField('pengelola', 'Nama pengelola (perorangan/komunitas/usaha)', 'text', n('pengelola')) + inputField('email_pengelola', 'Email kontak pengelola (opsional)', 'text', n('email_pengelola')) +
      (superadmin() ? inputField('legal_versi', 'Versi Syarat & Ketentuan (naikkan bila isi berubah penting → semua warga diminta menyetujui ulang)', 'number', n('legal_versi')) : '<p class="muted kecil">Versi syarat saat ini: <b>' + esc(n('legal_versi') || '1') + '</b> (hanya superadmin yang bisa menaikkan).</p>') + '</section>' +
      J.map(j => '<section class="kartu pad"><div class="baris antara" style="margin-bottom:8px"><h2 class="bagian-judul">' + ik(LN.Legal.ikon(j)) + esc(LN.Legal.judul(j)) + '</h2><button type="button" class="btn-teks" data-bawaan="' + j + '">' + ik('refresh') + ' Teks bawaan</button></div>' +
        LN.Editor.html('legal_' + j, nilaiEditor(j), '', 260) + '<p class="muted kecil" style="margin-top:6px">' + (n('legal_' + j) ? 'Memakai teks buatan admin.' : 'Memakai teks bawaan.') + ' <a href="' + LN.urlSitus + '#/legal/' + j + '" target="_blank" rel="noopener">Lihat di aplikasi</a></p></section>').join('') +
      '<button type="submit" class="btn btn-primary btn-blok">' + ik('check') + ' Simpan</button></form>';
    LN.Editor.pasang(v);
    const f = v.querySelector('form');
    LN.$$('[data-bawaan]', v).forEach(b => b.onclick = async () => {
      if (!(await UI.konfirmasi({ judul: 'Kembalikan teks bawaan?', isi: 'Isi ' + LN.Legal.judul(b.dataset.bawaan) + ' di editor diganti teks bawaan. Simpan untuk menerapkan.', ya: 'Kembalikan' }))) return;
      const ed = v.querySelector('[data-editor="legal_' + b.dataset.bawaan + '"]');
      ed.querySelector('.editor-isi').innerHTML = LN.htmlAman(LN.Legal.JENIS[b.dataset.bawaan][2]);
      ed.querySelector('.editor-isi').dispatchEvent(new Event('input'));
    });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const pasangan = { pengelola: f.pengelola.value, email_pengelola: f.email_pengelola.value };
      if (superadmin() && f.legal_versi) pasangan.legal_versi = f.legal_versi.value;
      J.forEach(j => { const h = f['legal_' + j].value; pasangan['legal_' + j] = rapi(h) === rapi(LN.htmlAman(LN.Legal.JENIS[j][2])) ? '' : h; });
      if (pasangan.legal_versi && Number(pasangan.legal_versi) !== Number(n('legal_versi') || 1) && !(await UI.konfirmasi({ judul: 'Naikkan versi syarat?', isi: 'Semua warga akan diminta menyetujui ulang Syarat & Ketentuan sebelum bisa mengirim isi lagi.', ya: 'Ya, naikkan' }))) return;
      if (await simpanSetelan(pasangan, f.querySelector('[type=submit]'))) halAturLegal(v, SETELAN, k => (SETELAN[k] ? SETELAN[k].nilai : ''));
    });
  }
  // ---- Header & posisi tombol chat ----
  async function halHeaderEditor(v) {
    muat(v);
    const s = await ambilSetelan();
    let menu = []; try { menu = JSON.parse(s.menu_items.nilai); } catch (e) { }
    let pilih = []; try { pilih = JSON.parse(s.header_tombol.nilai); } catch (e) { pilih = ['pasang', 'akun']; }
    let posisi = (s.chat_posisi && s.chat_posisi.nilai) || 'kiri';
    const opsi = [{ k: 'akun', nama: 'Profil / akun', ikon: ik('user') }, { k: 'pasang', nama: 'Pasang aplikasi (unduh)', ikon: ik('download') }, { k: 'chat', nama: 'Chat', ikon: ik('chats') }, { k: 'tema', nama: 'Mode gelap/terang', ikon: ik('moon') }]
      .concat(LN.Menu.SISTEM.filter(x => ['#/', '#/akun', '#/cari', '#/chat'].indexOf(x[0]) < 0).map(x => ({ k: x[0], nama: x[1], ikon: ik(x[2]) })))
      .concat(menu.map(m => ({ k: 'menu:' + m.id, nama: m.nama + ' (menu)', ikon: LN.Menu.ikon(m) })));
    const gambar = () => {
      const urut = pilih.map(k => opsi.find(o => o.k === k)).filter(Boolean).concat(opsi.filter(o => pilih.indexOf(o.k) < 0));
      v.innerHTML = '<section class="kartu pad" style="margin-bottom:12px"><h2 class="bagian-judul" style="margin-bottom:6px">' + ik('home') + 'Tombol di header</h2>' +
        '<p class="muted kecil" style="margin-bottom:10px">Pilih maksimal <b>2</b> tombol di samping ikon cari. Terpilih: <b>' + pilih.length + '/2</b>. Tombol "Pasang aplikasi" otomatis tersembunyi bila aplikasi sudah terpasang.</p>' +
        '<div class="pratinjau-header"><span class="ph-merek"><img src="' + esc(LN.logo(LN.cfg)) + '" alt=""><b>' + esc(LN.cfg.nama_app || 'Link Nabire') + '</b></span><span class="btn-ikon">' + ik('search') + '</span>' + pilih.map(k => opsi.find(o => o.k === k)).filter(Boolean).map(o => '<span class="btn-ikon">' + o.ikon + '</span>').join('') + '</div></section>' +
        '<div class="kartu">' + urut.map(o => { const i = pilih.indexOf(o.k); return '<div class="baris baris-menu" data-k="' + esc(o.k) + '"><span class="ubin-ikon kecil" data-warna="abu">' + o.ikon + '</span><span class="isi-baris"><b>' + esc(o.nama) + '</b></span>' +
          (i >= 0 && pilih.length > 1 ? '<button type="button" class="btn-ikon" data-nav-geser="' + (i ? -1 : 1) + '" aria-label="Tukar urutan">' + panah(i ? 'naik' : 'turun') + '</button>' : '') +
          '<label class="saklar" style="min-height:44px"><span class="sr-only">Pilih</span><input type="checkbox"' + (i >= 0 ? ' checked' : '') + '></label></div>'; }).join('') + '</div>' +
        '<section class="kartu pad" style="margin-top:12px"><h2 class="bagian-judul" style="margin-bottom:6px">' + ik('chats') + 'Tombol chat melayang</h2><p class="muted kecil" style="margin-bottom:10px">Chat juga bisa ditaruh di header (pilih "Chat" di atas) atau di navigasi bawah (Tampilan › Navigasi bawah).</p>' +
        '<div class="pilih-chip">' + [['kiri', 'Melayang di kiri'], ['kanan', 'Melayang di kanan'], ['tidak', 'Tidak melayang']].map(x => '<label class="chip"><input type="radio" name="chatPosisi" value="' + x[0] + '"' + (posisi === x[0] ? ' checked' : '') + '>' + x[1] + '</label>').join('') + '</div></section>' +
        '<button class="btn btn-primary btn-blok" style="margin-top:12px" data-simpan-header>' + ik('check') + ' Simpan</button>';
    };
    gambar();
    v.onclick = async e => {
      const bar = e.target.closest('[data-k]');
      if (e.target.closest('[data-nav-geser]') && bar) { pilih.reverse(); gambar(); return; }
      if (e.target.closest('[data-simpan-header]')) { if (await simpanSetelan({ header_tombol: JSON.stringify(pilih), chat_posisi: posisi }, e.target.closest('button'))) gambar(); }
    };
    v.onchange = e => {
      if (e.target.name === 'chatPosisi') { posisi = e.target.value; return; }
      const bar = e.target.closest('[data-k]'); if (!bar) return;
      const k = bar.dataset.k;
      if (e.target.checked) { if (pilih.length >= 2) { e.target.checked = false; return UI.toast('Maksimal 2 tombol di header.', 'bad'); } pilih.push(k); } else pilih = pilih.filter(x => x !== k);
      gambar();
    };
  }

  // ---- Popup promo/info & ajakan pasang aplikasi ----
  const FREK = [['sesi', 'Setiap kali aplikasi dibuka'], ['hari', 'Sekali sehari'], ['minggu', 'Sekali seminggu'], ['sekali', 'Hanya sekali'], ['selalu', 'Setiap muat halaman']];
  async function halPopupEditor(v) {
    muat(v);
    const s = await ambilSetelan(true);
    const n = k => (s[k] ? s[k].nilai : '');
    let daftar = []; try { daftar = JSON.parse(n('popup_items') || '[]'); } catch (e) { }
    const st = await Api.post('admPasang'); const stat = st.ok ? st.data.popup : {};
    const angka = id => { const x = stat[id] || {}; return '<span class="lencana abu">' + (x.lihat || 0) + ' dilihat</span><span class="lencana info">' + (x.klik || 0) + ' diklik</span><span class="lencana abu">' + (x.tutup || 0) + ' ditutup</span>'; };
    const frekNama = f => (FREK.find(x => x[0] === f) || ['', f])[1];
    v.innerHTML = '<div class="banner" style="margin-bottom:12px">' + ik('megaphone') + '<span>Popup muncul setelah warga melewati cek lokasi dan berada di aplikasi selama jeda yang Anda atur. Popup tidak menutupi formulir yang sedang diisi.</span></div>' +
      '<section class="kartu pad" style="margin-bottom:12px"><div class="baris antara" style="margin-bottom:8px"><h2 class="bagian-judul">' + ik('megaphone') + 'Popup promo & info</h2><button class="btn-kepala" data-popup-baru>' + ik('plus') + '<span>Tambah</span></button></div>' +
      (daftar.length ? '<div class="daftar">' + daftar.map((p, i) => '<article class="popup-item">' + (p.gambar ? LN.fotoBingkai(p.gambar, '', 200, 'kotak', '', false) : '<span class="ubin-ikon" data-warna="biru">' + ik('megaphone') + '</span>') +
        '<div style="min-width:0;flex:1"><b class="potong" style="display:block;color:var(--ink)">' + esc(p.judul) + '</b><span class="muted kecil">' + (p.detik || 0) + ' detik · ' + esc(frekNama(p.frek)) + (p.tujuan ? ' · ke ' + esc(p.tujuan) : '') + '</span>' +
        '<div class="baris" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + (p.aktif ? '<span class="lencana ok">Aktif</span>' : '<span class="lencana abu">Mati</span>') + angka(p.id) + '</div></div>' +
        '<button class="btn-ikon" data-popup-ubah="' + i + '" aria-label="Ubah popup">' + ik('edit') + '</button></article>').join('') + '</div>' : '<p class="muted">Belum ada popup. Tekan Tambah untuk membuat popup bergambar yang mengarah ke halaman aplikasi atau link lain.</p>') + '</section>' +
      '<form class="kartu pad tumpuk" data-form-pasang novalidate><h2 class="bagian-judul">' + ik('download') + 'Popup ajakan pasang aplikasi</h2>' +
      '<p class="muted kecil">Hanya tampil di HP/browser yang bisa memasang aplikasi dan belum memasangnya. ' + angka('pasang').replace(/<span/g, '<span style="margin-right:4px"') + '</p>' +
      inputField('popup_pasang', 'Tampilkan popup pasang aplikasi', 'bool', n('popup_pasang') === 'on') +
      inputField('popup_pasang_detik', 'Muncul setelah (detik di aplikasi)', 'number', n('popup_pasang_detik')) +
      '<label class="field"><span>Seberapa sering</span><select name="popup_pasang_frek">' + FREK.filter(x => x[0] !== 'selalu').map(x => '<option value="' + x[0] + '"' + (n('popup_pasang_frek') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' +
      inputField('popup_pasang_judul', 'Judul', 'text', n('popup_pasang_judul')) + inputField('popup_pasang_teks', 'Teks', 'area', n('popup_pasang_teks')) +
      '<button type="submit" class="btn btn-primary btn-blok">' + ik('check') + ' Simpan popup pasang</button></form>';
    const simpanDaftar = async (baru, btn) => { if (await simpanSetelan({ popup_items: JSON.stringify(baru) }, btn)) { UI.tutup(); halPopupEditor(v); } };
    const fPasang = v.querySelector('[data-form-pasang]');
    fPasang.addEventListener('submit', async e => { e.preventDefault(); await simpanSetelan({ popup_pasang: fPasang.popup_pasang.checked ? 'on' : 'off', popup_pasang_detik: fPasang.popup_pasang_detik.value, popup_pasang_frek: fPasang.popup_pasang_frek.value, popup_pasang_judul: fPasang.popup_pasang_judul.value, popup_pasang_teks: fPasang.popup_pasang_teks.value }, fPasang.querySelector('[type=submit]')); });
    v.onclick = e => {
      const b = e.target.closest('[data-popup-baru], [data-popup-ubah]'); if (!b) return;
      const i = b.dataset.popupUbah != null ? Number(b.dataset.popupUbah) : -1;
      bukaPopup(i >= 0 ? daftar[i] : { aktif: true, judul: '', isi: '', gambar: '', tombol: 'Lihat', tujuan: '#/', detik: '5', frek: 'hari' }, i, daftar, simpanDaftar);
    };
  }
  function bukaPopup(p, i, daftar, simpanDaftar) {
    let menu = []; try { menu = JSON.parse(LN.cfg.menu_items || '[]'); } catch (e) { }
    const tujuanOpsi = LN.Menu.SISTEM.map(x => [x[0], x[1]]).concat(menu.filter(m => m.jenis !== 'link').map(m => [LN.Menu.href(m), m.nama + ' (menu)']));
    const luar = /^https:/i.test(p.tujuan || '');
    const L = UI.lembar({
      judul: i >= 0 ? 'Ubah popup' : 'Popup baru', penuh: true,
      isi: '<form class="tumpuk" novalidate>' + inputField('aktif', 'Aktif', 'bool', !!p.aktif) + inputField('judul', 'Judul', 'text', p.judul) +
        inputField('gambar', 'Foto / poster (opsional; foto tampil utuh, sisa ruang buram)', 'imgLebar', p.gambar) + inputField('isi', 'Teks singkat', 'area', p.isi) +
        '<div class="field"><span>Tombol mengarah ke</span><div class="pilih-chip"><label class="chip"><input type="radio" name="jenisTujuan" value="hal"' + (luar ? '' : ' checked') + '>Halaman aplikasi</label><label class="chip"><input type="radio" name="jenisTujuan" value="link"' + (luar ? ' checked' : '') + '>Link baru (https)</label><label class="chip"><input type="radio" name="jenisTujuan" value="tidak"' + (p.tujuan ? '' : ' checked') + '>Tanpa tombol</label></div></div>' +
        '<label class="field" data-tj="hal"><span>Halaman</span><select name="tujuanHal">' + tujuanOpsi.map(x => '<option value="' + esc(x[0]) + '"' + (p.tujuan === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></label>' +
        '<label class="field" data-tj="link"><span>Alamat link</span><input name="tujuanLink" type="url" placeholder="https://" value="' + esc(luar ? p.tujuan : '') + '"></label>' +
        inputField('tombol', 'Teks tombol', 'text', p.tombol || 'Lihat') +
        '<div class="baris" style="gap:12px"><label class="field" style="flex:1"><span>Jeda (detik)</span><input name="detik" type="number" min="0" max="600" value="' + esc(p.detik || '0') + '"><small>0 = langsung saat masuk</small></label>' +
        '<label class="field" style="flex:1.4"><span>Seberapa sering</span><select name="frek">' + FREK.map(x => '<option value="' + x[0] + '"' + (p.frek === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label></div>' +
        '<div class="baris" style="gap:12px"><label class="field" style="flex:1"><span>Mulai tampil (opsional)</span><input name="mulai" type="date" value="' + esc(p.mulai || '') + '"></label><label class="field" style="flex:1"><span>Berhenti tampil</span><input name="selesai" type="date" value="' + esc(p.selesai || '') + '"></label></div></form>',
      kaki: (i >= 0 ? '<button type="button" class="btn btn-soft" data-hapus style="color:var(--bad)">' + ik('trash') + '</button>' : '') + '<button type="button" class="btn btn-soft" data-batal>Batal</button><button type="button" class="btn btn-primary" data-ok>' + ik('check') + ' Simpan</button>'
    });
    pasangImg(L);
    const f = L.querySelector('form');
    const atur = () => { const j = (f.querySelector('[name=jenisTujuan]:checked') || {}).value; LN.$$('[data-tj]', f).forEach(el => { el.hidden = el.dataset.tj !== j; }); f.tombol.closest('.field').hidden = j === 'tidak'; };
    f.addEventListener('change', e => { if (e.target.name === 'jenisTujuan') atur(); }); atur();
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    const hapus = L.querySelector('[data-hapus]');
    if (hapus) hapus.onclick = async () => { if (await UI.konfirmasi({ judul: 'Hapus popup?', isi: '"' + p.judul + '" akan dihapus.', ya: 'Hapus' })) simpanDaftar(daftar.filter((_, j) => j !== i), hapus); };
    L.querySelector('[data-ok]').onclick = (e) => {
      const j = (f.querySelector('[name=jenisTujuan]:checked') || {}).value;
      const tujuan = j === 'hal' ? f.tujuanHal.value : j === 'link' ? f.tujuanLink.value.trim() : '';
      if (!f.judul.value.trim()) return UI.toast('Judul wajib diisi.', 'bad');
      if (j === 'link' && !/^https:\/\/\S+\.\S+/i.test(tujuan)) return UI.toast('Link harus diawali https://', 'bad');
      const baru = { id: p.id || ('p' + Date.now().toString(36)), aktif: f.aktif.checked, judul: f.judul.value.trim(), isi: f.isi.value.trim(), gambar: f.gambar.value, tombol: f.tombol.value.trim(), tujuan: tujuan, detik: f.detik.value, frek: f.frek.value, mulai: f.mulai.value, selesai: f.selesai.value };
      const d = daftar.slice(); if (i >= 0) d[i] = baru; else d.push(baru);
      if (d.length > 10) return UI.toast('Maksimal 10 popup.', 'bad');
      simpanDaftar(d, e.currentTarget);
    };
  }

  // ---- Statistik pemasangan aplikasi ----
  async function halPemasangan(v) {
    muat(v);
    const r = await Api.post('admPasang');
    if (!r.ok) { v.innerHTML = kosong('alert', 'Gagal memuat', r.pesan); return; }
    const d = r.data, maks = Math.max(1, ...d.per_hari.map(x => x.n));
    const plat = [['android', 'Android', 'phone'], ['ios', 'iPhone/iPad', 'phone'], ['desktop', 'Komputer', 'grid'], ['lain', 'Lainnya', 'help']];
    const totPlat = Math.max(1, d.total);
    const cara = { prompt: 'Tombol pasang', standalone: 'Dibuka dari layar utama', manual: 'Manual' };
    const p = d.popup.pasang || {};
    v.innerHTML = '<p class="muted" style="margin-bottom:12px">Jumlah HP/komputer yang memasang aplikasi warga (dihitung satu kali per perangkat, saat aplikasi dipasang atau pertama kali dibuka dari layar utama).</p>' +
      '<div class="kpis"><div class="kpi"><span class="lbl">' + ik('download') + 'Total terpasang</span><div class="angka">' + d.total + '</div></div><div class="kpi"><span class="lbl">' + ik('calendar') + '7 hari</span><div class="angka">' + d.hari7 + '</div></div><div class="kpi"><span class="lbl">' + ik('calendar') + '30 hari</span><div class="angka">' + d.hari30 + '</div></div>' +
      '<div class="kpi"><span class="lbl">' + ik('megaphone') + 'Popup pasang</span><div class="angka">' + (p.klik || 0) + '</div><span class="muted kecil">klik dari ' + (p.lihat || 0) + ' tampil</span></div></div>' +
      '<section class="bagian kartu pad"><div class="baris antara"><h2 class="bagian-judul">' + ik('chart') + 'Pemasangan per hari</h2><span class="muted kecil">14 hari</span></div><div class="grafik" role="img" aria-label="Grafik pemasangan 14 hari terakhir">' +
      d.per_hari.map(x => '<div class="kol"><span class="nilai">' + (x.n || '') + '</span><div class="batang" style="height:' + Math.round(x.n / maks * 100) + '%"></div><span class="tgl">' + esc(x.tanggal.slice(8)) + '</span></div>').join('') + '</div></section>' +
      '<div class="daftar dua"><section class="kartu pad"><h2 class="bagian-judul" style="font-size:16px;margin-bottom:10px">Jenis perangkat</h2>' +
      plat.map(x => { const nn = d.platform[x[0]] || 0; return '<div class="batang-datar"><span>' + ik(x[2]) + esc(x[1]) + '</span><b>' + nn + '</b><i style="width:' + Math.round(nn / totPlat * 100) + '%"></i></div>'; }).join('') + '</section>' +
      '<section class="kartu pad"><h2 class="bagian-judul" style="font-size:16px;margin-bottom:10px">Pemasangan terbaru</h2>' +
      (d.terbaru.length ? '<div class="menu-daftar">' + d.terbaru.slice(0, 12).map(x => '<div class="baris antara" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>' + esc((plat.find(y => y[0] === x.platform) || ['', 'Lainnya'])[1]) + (x.nama ? ' · <b>' + esc(x.nama) + '</b>' : '') + '<br><small class="muted">' + esc(cara[x.cara] || x.cara) + '</small></span><small class="muted">' + esc(LN.relatif(x.dibuat)) + '</small></div>').join('') + '</div>' : '<p class="muted kecil">Belum ada yang memasang.</p>') + '</section></div>' +
      '<p class="muted kecil" style="margin-top:12px">Catatan: iPhone tidak memberi tahu saat aplikasi dipasang, jadi dihitung saat pertama kali dibuka dari layar utama. Data popup lain ada di Tampilan › Popup.</p>';
  }
  function formHalaman(v, isi, kumpul) {
    v.innerHTML = '<form class="kartu pad" data-form novalidate>' + isi + '<button type="submit" class="btn btn-primary btn-blok" style="margin-top:8px">' + ik('check') + ' Simpan</button></form>';
    const f = v.querySelector('form');
    pasangImg(f);
    f.addEventListener('submit', async e => { e.preventDefault(); await simpanSetelan(kumpul(f), f.querySelector('[type=submit]')); });
  }
  async function halPengaturan(v, p) {
    if (!superadmin()) { v.innerHTML = kosong('lock', 'Khusus superadmin', 'Pengaturan wilayah, notifikasi, dan data contoh hanya untuk superadmin.'); return; }
    if (!p[1] || !SUB_ATUR[p[1]]) { v.innerHTML = ubin(SUB_ATUR, 'pengaturan') + '<div class="banner" style="margin-top:16px">' + ik('help') + '<span><b>Lupa akses superadmin?</b> Buka Apps Script, isi Script Property <span class="kode">SUPERADMIN_BARU</span> dengan email baru, lalu jalankan fungsi <span class="kode">resetSuperadmin</span>. Semua sesi lama otomatis keluar.</span></div>'; return; }
    muat(v);
    const s = await ambilSetelan();
    const n = k => (s[k] ? s[k].nilai : '');
    let isi = '', kumpul;
    if (p[1] === 'wilayah') {
      let d = []; try { d = JSON.parse(n('distrik')); } catch (e) { }
      isi = '<div class="banner warn" style="margin-bottom:14px">' + ik('alert') + '<span>Batas bawaan adalah <b>perkiraan</b> wilayah Kabupaten Nabire. Bila punya data batas resmi (GeoJSON), tempel titik-titiknya di sini dalam format [[bujur, lintang], …].</span></div>' +
        inputField('wilayah', 'Titik batas wilayah [[lng,lat],…]', 'area', n('wilayah')) + inputField('toleransi_km', 'Toleransi di luar batas (km)', 'number', n('toleransi_km')) + inputField('lolos_hari', 'Hasil cek lokasi berlaku (hari)', 'number', n('lolos_hari')) +
        '<label class="field"><span>Daftar distrik (satu per baris)</span><textarea name="distrik" rows="8">' + esc(d.join('\n')) + '</textarea></label>' +
        '<button type="button" class="btn btn-soft btn-blok" data-uji-lokasi>' + ik('location') + ' Uji: apakah lokasi saya di dalam batas?</button><div style="height:12px"></div>';
      kumpul = f => ({ wilayah: f.wilayah.value.trim(), toleransi_km: f.toleransi_km.value, lolos_hari: f.lolos_hari.value, distrik: JSON.stringify(f.distrik.value.split('\n').map(x => x.trim()).filter(Boolean)) });
    } else if (p[1] === 'aturan') {
      isi = ['laporan_batas', 'batas_produk_hari', 'batas_topik_hari', 'batas_komentar_hari'].map(k => inputField(k, s[k].ket, 'number', n(k))).join('');
      kumpul = f => ({ laporan_batas: f.laporan_batas.value, batas_produk_hari: f.batas_produk_hari.value, batas_topik_hari: f.batas_topik_hari.value, batas_komentar_hari: f.batas_komentar_hari.value });
    } else if (p[1] === 'notifikasi') {
      isi = inputField('notif_email', 'Kirim email notifikasi (gratis, maks. ±100/hari)', 'bool', n('notif_email') === 'on') +
        inputField('notif_wa', 'Kirim WA otomatis lewat Fonnte (berbayar)', 'bool', n('notif_wa') === 'on') +
        '<label class="field"><span>Token Fonnte</span><input name="fonnte_token" type="password" autocomplete="off" value="' + esc(s.fonnte_token.nilai) + '" placeholder="Tempel token dari fonnte.com"><small>Disimpan aman di Script Properties, tidak tampil lagi setelah disimpan.</small></label>' +
        inputField('wa_admin', 'Nomor WA admin (penerima notifikasi & tombol "Hubungi admin")', 'tel', n('wa_admin'));
      kumpul = f => ({ notif_email: f.notif_email.checked ? 'on' : 'off', notif_wa: f.notif_wa.checked ? 'on' : 'off', fonnte_token: f.fonnte_token.value, wa_admin: f.wa_admin.value });
    } else if (p[1] === 'cache') {
      isi = inputField('cache_segar_detik', s.cache_segar_detik.ket + '. 0 = selalu ambil data terbaru.', 'number', n('cache_segar_detik'));
      kumpul = f => ({ cache_segar_detik: f.cache_segar_detik.value });
    } else if (p[1] === 'demo') {
      v.innerHTML = '<section class="kartu pad"><h2 class="bagian-judul">' + ik('database') + 'Data contoh</h2><p style="margin:8px 0">Saat ini ada <b>' + (RING ? RING.ada_demo : 0) + '</b> data contoh (warga, lapak, produk, berita, loker, pengumuman, forum contoh). Data asli warga dan 46 link awal <b>tidak ikut terhapus</b>.</p>' +
        '<div class="aksi-baris"><button class="btn btn-bahaya" data-demo="hapus">' + ik('trash') + ' Hapus semua data contoh</button><button class="btn btn-soft" data-demo="muat">' + ik('refresh') + ' Muat ulang data contoh</button></div>' +
        '<p class="muted kecil" style="margin-top:12px">Bisa juga dari editor Apps Script: <span class="kode">kosongkanDataContoh</span> / <span class="kode">resetDataContoh</span>.</p></section>';
      return;
    }
    formHalaman(v, isi, kumpul);
    const uji = v.querySelector('[data-uji-lokasi]');
    if (uji) uji.onclick = async () => {
      const f = v.querySelector('form');
      UI.sibuk(uji, true);
      const h = await LN.Geo.cek({ wilayah: f.wilayah.value, toleransi_km: f.toleransi_km.value });
      UI.sibuk(uji, false);
      UI.toast(h.status === 'lolos' ? 'Lokasi Anda DI DALAM batas.' : h.status === 'luar' ? 'Lokasi Anda DI LUAR batas.' : h.pesan, h.status === 'lolos' ? 'ok' : 'bad', 5000);
    };
  }

  function halMenu(v) {
    const u = Api.user;
    const item = [['#/laporan', 'flag', 'Laporan warga', (RING && RING.laporan_baru ? RING.laporan_baru + ' baru' : 'Tindak lanjut laporan')], ['#/warga', 'users', 'Warga', 'Verifikasi, peran, blokir'], ['#/antrean', 'inbox', 'Antrean', 'Setujui kiriman'], ['#/isi', 'database', 'Kelola isi', 'Darurat, link, berita, dll.'], ['#/tampilan', 'palette', 'Tampilan', 'Nama, logo, warna, beranda'], ['#/tampilan/chat', 'chats', 'Ruang chat', 'Tambah ruang obrolan, asisten'], ['#/tampilan/donasi', 'heart', 'Donasi', 'Saklar on/off, kelola penggalangan'], ['#/tampilan/akses', 'lock', 'Menu terkunci', 'Pilih menu khusus warga Nabire'], ['#/tampilan/cerita', 'sparkle', 'Cerita (story)', 'On/off & moderasi cerita 24 jam'], ['#/pemasangan', 'download', 'Pemasangan aplikasi', (RING && RING.pasang_total != null ? RING.pasang_total + ' perangkat' : 'Statistik PWA & popup')]]
      .concat(superadmin() ? [['#/pro', 'centang', 'Akun PRO', (RING && RING.pro_menunggu ? RING.pro_menunggu + ' menunggu aktivasi' : 'Aktivasi, harga, batas produk')], ['#/pengaturan', 'settings', 'Pengaturan', 'Wilayah, notifikasi, data contoh']] : [])
      .concat([[LN.urlSitus, 'eye', 'Lihat situs', 'Buka aplikasi warga'], ['#/keluar', 'logout', 'Keluar', u ? u.email : '']]);
    v.innerHTML = '<div class="kartu pad profil" style="margin-bottom:14px"><span class="avatar besar">' + esc(LN.inisial(u.nama)) + '</span><div style="min-width:0"><b style="color:var(--ink);font-size:17px">' + esc(u.nama) + '</b><p class="muted kecil potong">' + esc(u.email) + '</p><span class="lencana">' + esc(u.peran) + '</span></div></div>' +
      '<div class="ubin">' + item.map(x => '<a href="' + x[0] + '"' + (x[0] === '#/keluar' ? ' data-keluar' : '') + '><span class="bulat">' + ik(x[1]) + '</span><b>' + esc(x[2]) + '</b><small>' + esc(x[3]) + '</small></a>').join('') + '</div>' +
      '<div class="kartu menu-daftar" style="margin-top:14px"><button data-tema>' + ik('moon') + '<span style="display:flex;flex-direction:column;min-width:0">Mode gelap<small class="muted" style="font-weight:500">' + LN.tema.ket() + '</small></span><span class="kanan">' + (document.documentElement.dataset.theme === 'dark' ? 'Aktif' : 'Mati') + '</span></button>' + (!LN.pwa.terpasang() ? '<button data-pasang>' + ik('download') + 'Pasang dasbor di HP</button>' : '') + '</div>';
  }
  async function keluar() {
    if (await UI.konfirmasi({ judul: 'Keluar dari dasbor?', isi: 'Anda perlu masuk lagi dengan Google.', ya: 'Keluar' })) Auth.keluar();
    else history.replaceState(null, '', '#/menu'), render();
  }

  // ───────────────────── MENU BERANDA & NAVIGASI ─────────────────────
  const JENIS_MENU = { halaman: 'Halaman aplikasi', kategori: 'Kategori direktori', link: 'Link luar / telepon', web: 'Halaman web di dalam aplikasi (iframe)' };
  let MENU_EDIT = null;
  const panah = (arah) => ik(arah === 'naik' ? 'chevl' : 'chevr').replace('class="ik "', 'class="ik" style="transform:rotate(90deg)"');
  function ketMenu(m) {
    if (m.jenis === 'halaman') { const sys = LN.Menu.SISTEM.find(x => x[0] === m.tujuan); return 'Halaman: ' + (sys ? sys[1] : m.tujuan); }
    if (m.jenis === 'kategori') { const k = (PUB ? PUB.kategori : []).find(x => x.jenis === 'link' && x.kode === m.tujuan); return 'Kategori: ' + (k ? k.nama : m.tujuan); }
    return (m.jenis === 'web' ? 'Web: ' : 'Link: ') + m.tujuan;
  }
  async function halMenuEditor(v) {
    muat(v);
    const s = await ambilSetelan();
    if (!MENU_EDIT) { try { MENU_EDIT = JSON.parse(s.menu_items.nilai); } catch (e) { MENU_EDIT = []; } }
    const m = MENU_EDIT;
    v.innerHTML = '<p class="muted" style="margin-bottom:12px">Menu tampil di beranda dalam 2 baris × 5 kolom. Lebih dari 10 menu otomatis menjadi halaman berikutnya yang bisa digeser.</p>' +
      '<div class="kartu pad" style="margin-bottom:12px"><p class="muted kecil" style="margin-bottom:8px">Pratinjau (10 menu per halaman, 5 per baris)</p><div class="menu-ubin">' + m.filter(x => x.on).slice(0, 10).map(x => '<span class="ubin-menu" data-warna="' + esc(x.warna) + '"><span class="ubin-ikon">' + LN.Menu.ikon(x) + '</span><span class="ubin-nama">' + esc(x.nama) + '</span></span>').join('') + '</div></div>' +
      '<div class="kartu" data-daftar-menu>' + m.map((x, i) => '<div class="baris baris-menu" data-i="' + i + '"><span class="ubin-ikon kecil" data-warna="' + esc(x.warna) + '">' + LN.Menu.ikon(x) + '</span><button type="button" class="isi-baris" data-ubah-menu="' + i + '"><b class="potong" style="display:block">' + esc(x.nama) + '</b><small class="muted potong" style="display:block">' + esc(ketMenu(x)) + '</small></button>' +
        '<button type="button" class="btn-ikon" data-geser="-1" aria-label="Naikkan">' + panah('naik') + '</button><button type="button" class="btn-ikon" data-geser="1" aria-label="Turunkan">' + panah('turun') + '</button>' +
        '<label class="saklar" style="min-height:44px"><span class="sr-only">Tampilkan</span><input type="checkbox" data-on' + (x.on ? ' checked' : '') + '></label></div>').join('') + '</div>' +
      '<div class="aksi-baris" style="margin-top:12px"><button class="btn btn-soft" data-ubah-menu="baru">' + ik('plus') + ' Tambah menu</button><button class="btn btn-primary" data-simpan-menu>' + ik('check') + ' Simpan menu</button></div>';
    const d = v.querySelector('[data-daftar-menu]');
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = Number(b.dataset.i);
      const g2 = e.target.closest('[data-geser]');
      if (g2) { const j = i + Number(g2.dataset.geser); if (j >= 0 && j < m.length) { const t = m[i]; m[i] = m[j]; m[j] = t; halMenuEditor(v); } }
    });
    d.addEventListener('change', e => { const b = e.target.closest('[data-i]'); if (b && e.target.matches('[data-on]')) { m[Number(b.dataset.i)].on = e.target.checked ? 1 : 0; } });
    v.querySelector('[data-simpan-menu]').onclick = async (e) => { if (await simpanSetelan({ menu_items: JSON.stringify(m) }, e.currentTarget)) { MENU_EDIT = null; halMenuEditor(v); } };
  }
  function bukaEditMenu(i) {
    const baru = i === 'baru';
    const m = baru ? { id: '', nama: '', ikon: 'link', warna: 'biru', jenis: 'halaman', tujuan: '#/', on: 1, gambar: '' } : Object.assign({}, MENU_EDIT[Number(i)]);
    const katLink = (PUB ? PUB.kategori : []).filter(x => x.jenis === 'link');
    const tujuanHtml = (j) => j === 'halaman' ? '<select name="tujuan">' + LN.Menu.SISTEM.map(x => '<option value="' + x[0] + '"' + (x[0] === m.tujuan ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select>'
      : j === 'kategori' ? '<select name="tujuan">' + katLink.map(x => '<option value="' + esc(x.kode) + '"' + (x.kode === m.tujuan ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select>'
        : '<input name="tujuan" value="' + esc(/^#/.test(m.tujuan) ? '' : m.tujuan) + '" placeholder="' + (j === 'link' ? 'https://… atau 0812…' : 'https://situs-yang-ditampilkan.com') + '">';
    const L = UI.lembar({
      judul: baru ? 'Tambah menu' : 'Ubah menu', penuh: true,
      isi: '<form data-form-menu novalidate><div class="pratinjau-menu"><span class="ubin-menu" data-warna="' + esc(m.warna) + '" data-pratinjau-menu><span class="ubin-ikon">' + LN.Menu.ikon(m) + '</span><span class="ubin-nama">' + esc(m.nama || 'Nama menu') + '</span></span></div>' +
        '<label class="field"><span>Nama menu (maks. 24 huruf)</span><input name="nama" maxlength="24" value="' + esc(m.nama) + '" required></label>' +
        '<div class="field"><span>Ikon</span><div class="pilih-ikon" role="radiogroup" aria-label="Pilih ikon">' + window.ik.daftar.map(n => '<button type="button" role="radio" aria-checked="' + (n === m.ikon) + '" aria-label="' + n + '" data-ikon="' + n + '" class="' + (n === m.ikon ? 'aktif' : '') + '">' + ik(n) + '</button>').join('') + '</div></div>' +
        '<div class="field"><span>Atau gambar ikon sendiri (opsional)</span><div class="baris"><div class="foto-slot" style="width:72px" data-img="gambar">' + (m.gambar ? LN.imgTag(m.gambar, '', 120) + '<button type="button" class="hapus-foto" aria-label="Hapus">' + ik('x') + '</button>' : ik('image') + '<input type="file" accept="image/*" aria-label="Pilih gambar ikon">') + '</div><input type="hidden" name="gambar" value="' + esc(m.gambar || '') + '"><small>Gambar persegi, latar polos.</small></div></div>' +
        '<div class="field"><span>Warna</span><div class="pilih-warna">' + LN.Menu.WARNA.map(w => '<button type="button" data-w="' + w + '" class="ubin-ikon kecil' + (w === m.warna ? ' aktif' : '') + '" data-warna="' + w + '" aria-label="' + w + '">' + (w === m.warna ? ik('check') : '') + '</button>').join('') + '</div></div>' +
        '<label class="field"><span>Jenis menu</span><select name="jenis">' + Object.keys(JENIS_MENU).map(j => '<option value="' + j + '"' + (j === m.jenis ? ' selected' : '') + '>' + JENIS_MENU[j] + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Tujuan</span><span data-tujuan>' + tujuanHtml(m.jenis) + '</span><small data-catatan-web' + (m.jenis === 'web' ? '' : ' hidden') + '>Halaman dibuka di dalam aplikasi. Sebagian situs menolak ditampilkan begini; pengunjung tetap mendapat tombol "Buka di browser".</small></label>' +
        '</form>' + (!baru ? '<button type="button" class="btn btn-soft btn-blok" style="color:var(--bad)" data-hapus-menu>' + ik('trash') + ' Hapus menu</button>' : ''),
      kaki: '<button type="button" class="btn btn-soft" data-batal>Batal</button><button type="button" class="btn btn-primary" data-ok>Simpan</button>'
    });
    const f = L.querySelector('form');
    pasangImg(L);
    const pratinjau = () => {
      const pv = L.querySelector('[data-pratinjau-menu]');
      pv.dataset.warna = m.warna;
      pv.querySelector('.ubin-ikon').innerHTML = LN.Menu.ikon({ ikon: m.ikon, gambar: f.gambar.value });
      pv.querySelector('.ubin-nama').textContent = f.nama.value || 'Nama menu';
    };
    f.addEventListener('input', pratinjau);
    L.addEventListener('click', e => {
      const bi = e.target.closest('[data-ikon]'); if (bi) { m.ikon = bi.dataset.ikon; LN.$$('[data-ikon]', L).forEach(x => { x.classList.toggle('aktif', x === bi); x.setAttribute('aria-checked', x === bi); }); pratinjau(); }
      const bw = e.target.closest('[data-w]'); if (bw) { m.warna = bw.dataset.w; LN.$$('[data-w]', L).forEach(x => { x.classList.toggle('aktif', x === bw); x.innerHTML = x === bw ? ik('check') : ''; }); pratinjau(); }
    });
    L.addEventListener('change', () => setTimeout(pratinjau, 50));
    f.jenis.onchange = () => { L.querySelector('[data-tujuan]').innerHTML = tujuanHtml(f.jenis.value); L.querySelector('[data-catatan-web]').hidden = f.jenis.value !== 'web'; };
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    L.querySelector('[data-ok]').onclick = () => {
      const nm = f.nama.value.trim(), tj = (f.tujuan.value || '').trim();
      if (!nm) return UI.toast('Isi nama menu.', 'bad');
      if (!tj) return UI.toast('Isi tujuan menu.', 'bad');
      if (f.jenis.value === 'web' && !/^(https:\/\/)?[^\s]+\.[^\s]+$/i.test(tj)) return UI.toast('Isi alamat web yang valid (https://…).', 'bad');
      const hasil = { id: m.id || 'm-' + Date.now().toString(36), nama: nm, ikon: m.ikon, gambar: f.gambar.value, warna: m.warna, jenis: f.jenis.value, tujuan: f.jenis.value === 'web' && !/^https?:/i.test(tj) ? 'https://' + tj : tj, on: m.on };
      if (baru) MENU_EDIT.push(hasil); else MENU_EDIT[Number(i)] = hasil;
      UI.tutup(); UI.toast('Menu diubah. Tekan "Simpan menu" untuk menerapkan.');
      LN.sekali('lembarKosong', () => halMenuEditor(view()));
    };
    const h = L.querySelector('[data-hapus-menu]');
    if (h) h.onclick = async () => { if (await UI.konfirmasi({ judul: 'Hapus menu?', isi: '"' + m.nama + '" akan dihapus dari beranda.', ya: 'Hapus', bahaya: true })) { MENU_EDIT.splice(Number(i), 1); UI.tutup(); LN.sekali('lembarKosong', () => halMenuEditor(view())); } };
  }
  async function halNavEditor(v) {
    muat(v);
    const s = await ambilSetelan();
    let menu = []; try { menu = JSON.parse(s.menu_items.nilai); } catch (e) { }
    let pilih = []; try { pilih = JSON.parse(s.nav_bawah.nilai); } catch (e) { }
    const opsi = LN.Menu.SISTEM.map(x => ({ k: x[0], nama: x[1], ikon: ik(x[2]) })).concat(menu.map(m => ({ k: 'menu:' + m.id, nama: m.nama + ' (menu)', ikon: LN.Menu.ikon(m) })));
    const gambar = () => {
      const urut = pilih.map(k => opsi.find(o => o.k === k)).filter(Boolean).concat(opsi.filter(o => pilih.indexOf(o.k) < 0));
      v.innerHTML = '<p class="muted" style="margin-bottom:12px">Pilih 1–5 menu untuk navigasi bawah (HP) dan menu samping (desktop). Terpilih: <b>' + pilih.length + '/5</b></p>' +
        '<div class="kartu pad" style="margin-bottom:12px"><p class="muted kecil" style="margin-bottom:6px">Pratinjau</p><div class="bnav-isi pratinjau-nav" style="grid-template-columns:repeat(' + Math.max(1, pilih.length) + ',1fr)">' + pilih.map(k => opsi.find(o => o.k === k)).filter(Boolean).map((o, i) => '<a class="' + (i ? '' : 'aktif') + '">' + o.ikon + '<span class="potong">' + esc(o.nama.replace(' (menu)', '')) + '</span></a>').join('') + '</div></div>' +
        '<div class="kartu">' + urut.map(o => { const i = pilih.indexOf(o.k); return '<div class="baris baris-menu" data-k="' + esc(o.k) + '"><span class="ubin-ikon kecil" data-warna="abu">' + o.ikon + '</span><span class="isi-baris"><b>' + esc(o.nama) + '</b></span>' +
          (i >= 0 ? '<button type="button" class="btn-ikon" data-nav-geser="-1" aria-label="Naikkan">' + panah('naik') + '</button><button type="button" class="btn-ikon" data-nav-geser="1" aria-label="Turunkan">' + panah('turun') + '</button>' : '') +
          '<label class="saklar" style="min-height:44px"><span class="sr-only">Pilih</span><input type="checkbox"' + (i >= 0 ? ' checked' : '') + '></label></div>'; }).join('') + '</div>' +
        '<button class="btn btn-primary btn-blok" style="margin-top:12px" data-simpan-nav>' + ik('check') + ' Simpan navigasi</button>';
    };
    gambar();
    v.onclick = async e => {
      const bar = e.target.closest('[data-k]');
      const gs = e.target.closest('[data-nav-geser]');
      if (gs && bar) { const i = pilih.indexOf(bar.dataset.k), j = i + Number(gs.dataset.navGeser); if (j >= 0 && j < pilih.length) { pilih[i] = pilih[j]; pilih[j] = bar.dataset.k; gambar(); } return; }
      if (e.target.closest('[data-simpan-nav]')) { if (!pilih.length) return UI.toast('Pilih minimal 1 menu.', 'bad'); if (await simpanSetelan({ nav_bawah: JSON.stringify(pilih) }, e.target.closest('button'))) gambar(); }
    };
    v.onchange = e => {
      const bar = e.target.closest('[data-k]'); if (!bar) return;
      const k = bar.dataset.k;
      if (e.target.checked) { if (pilih.length >= 5) { e.target.checked = false; return UI.toast('Maksimal 5 menu.', 'bad'); } pilih.push(k); } else pilih = pilih.filter(x => x !== k);
      gambar();
    };
  }

  // ───────────────────── SUMBER BERITA (RSS) ─────────────────────
  async function halSumber(v) {
    muat(v);
    const rows = await daftar('SumberBerita', true);
    const jml = PUB && PUB.rss ? PUB.rss.length : 0;
    v.innerHTML = '<div class="banner" style="margin-bottom:12px">' + ik('news') + '<span>Masukkan alamat situs berita lokal (misalnya <b>www.nabire.net</b>). Sistem mencari RSS-nya, mengambil judul & waktu terbit tiap 30 menit, membuang berita dobel, lalu menampilkannya di halaman Berita. Pengunjung yang mengeklik diarahkan ke artikel asli.</span></div>' +
      '<div class="aksi-baris" style="margin-bottom:12px"><button class="btn btn-primary" data-sumber-baru>' + ik('plus') + ' Tambah sumber</button><button class="btn btn-soft" data-ambil-berita>' + ik('refresh') + ' Ambil berita sekarang</button></div>' +
      '<p class="muted kecil" style="margin-bottom:8px">' + rows.length + ' sumber · ' + jml + ' berita tampil · diperbarui ' + esc(PUB && PUB.rss_diperbarui ? LN.relatif(PUB.rss_diperbarui) : 'belum pernah') + '</p>' +
      (rows.length ? '<div class="daftar">' + rows.map(r => '<article class="kartu pad"><div class="baris antara"><span style="min-width:0"><b style="color:var(--ink)">' + esc(r.nama) + '</b><span class="muted kecil potong" style="display:block">' + esc(r.rss || r.situs) + '</span></span>' +
        '<label class="saklar" style="min-height:44px"><span class="sr-only">Aktif</span><input type="checkbox" data-sumber-aktif="' + esc(r.id) + '"' + (r.aktif ? ' checked' : '') + '></label></div>' +
        '<div class="baris" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + (r.aktif ? '<span class="lencana ok">Aktif</span>' : '<span class="lencana abu">Nonaktif</span>') + '<span class="lencana ' + (r.status === 'OK' ? 'info' : r.status === 'Belum diambil' ? 'abu' : 'bad') + '">' + esc(r.status || '-') + '</span><span class="lencana abu">' + (Number(r.jumlah) || 0) + ' berita</span><span class="lencana abu">' + esc(r.kategori || '-') + '</span></div>' +
        '<p class="muted kecil" style="margin-top:6px">Terakhir diambil: ' + esc(r.terakhir ? LN.relatif(r.terakhir) : 'belum') + '</p><button class="btn-teks" data-edit="SumberBerita" data-id="' + esc(r.id) + '">' + ik('edit') + ' Ubah</button></article>').join('') + '</div>' : kosong('news', 'Belum ada sumber', 'Tambahkan situs berita lokal.'));
  }
  function bukaSumberBaru() {
    let hasil = null;
    const L = UI.lembar({
      judul: 'Tambah sumber berita', penuh: true,
      isi: '<label class="field"><span>Alamat situs atau RSS</span><span class="baris" style="gap:8px"><input name="url" placeholder="www.nabire.net" style="flex:1"><button type="button" class="btn btn-soft" data-cek>' + ik('search') + ' Cek</button></span><small>Contoh: www.nabire.net, infonabire.com, atau langsung https://situs.com/feed</small></label>' +
        '<div data-hasil-cek></div>' +
        '<label class="field"><span>Nama sumber</span><input name="nama" maxlength="80" placeholder="Nabire.Net"></label>' +
        '<label class="field"><span>Kategori bawaan</span><input name="kategori" maxlength="40" value="Berita Lokal"></label>',
      kaki: '<button type="button" class="btn btn-soft" data-batal>Batal</button><button type="button" class="btn btn-primary" data-ok>Simpan</button>'
    });
    const q = n => L.querySelector('[name=' + n + ']');
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    L.querySelector('[data-cek]').onclick = async (e) => {
      const url = q('url').value.trim(); if (!url) return UI.toast('Isi alamat dulu.', 'bad');
      UI.sibuk(e.currentTarget, true);
      const r = await Api.post('admRssUji', { url: url });
      UI.sibuk(e.currentTarget, false);
      const w = L.querySelector('[data-hasil-cek]');
      if (!r.ok) { hasil = null; w.innerHTML = '<div class="banner bad" style="margin-bottom:14px">' + ik('alert') + '<span>' + esc(r.pesan) + '</span></div>'; return; }
      hasil = r.data;
      if (!q('nama').value) q('nama').value = (r.data.judul_situs || '').slice(0, 80);
      w.innerHTML = '<div class="banner ok" style="margin-bottom:10px">' + ik('checkc') + '<span>' + esc(r.pesan) + '<br><span class="kode">' + esc(r.data.rss) + '</span></span></div><div class="kartu pad" style="margin-bottom:14px"><p class="muted kecil" style="margin-bottom:6px">Contoh berita terbaru:</p>' +
        r.data.contoh.map(c => '<p style="padding:6px 0;border-bottom:1px solid var(--line)"><b style="color:var(--ink)">' + esc(c.judul) + '</b><br><small class="muted">' + esc(LN.relatif(c.terbit)) + '</small></p>').join('') + '</div>';
    };
    L.querySelector('[data-ok]').onclick = async (e) => {
      if (!hasil) return UI.toast('Tekan "Cek" dulu untuk memastikan RSS ditemukan.', 'bad');
      const nama = q('nama').value.trim(); if (!nama) return UI.toast('Isi nama sumber.', 'bad');
      UI.sibuk(e.currentTarget, true);
      const r = await Api.post('admSimpan', { ent: 'SumberBerita', row: { nama: nama, situs: q('url').value.trim(), rss: hasil.rss, kategori: q('kategori').value.trim(), aktif: true } });
      if (r.ok) await Api.post('admRssAmbil');
      UI.sibuk(e.currentTarget, false);
      if (UI.hasil(r, 'Sumber ditambahkan & berita diambil.')) { UI.tutup(); segarkanPub(); segarkan(); }
    };
  }
  async function segarkanPub() { const p = await Api.get({ aksi: 'public' }); if (p.ok) { PUB = p.data; LN.cfg = LN.pakaiCfg(p.data.cfg); LN.cachePub.simpan(p.data); } }

  // ───────────────────── KLIK ─────────────────────
  async function klik(e) {
    const t = e.target;
    const ke = t.closest('[data-ke]'); if (ke) { e.preventDefault(); LN.ke(ke.dataset.ke); return; }
    if (t.closest('[data-keluar]')) { e.preventDefault(); keluar(); return; }
    if (t.closest('[data-tema]')) { LN.tema.ganti(); render(); return; }
    if (t.closest('[data-pasang]')) { LN.pwa.pasang(); return; }
    const ed = t.closest('[data-edit]'); if (ed) { bukaEdit(ed.dataset.edit, ed.dataset.id); return; }
    const um = t.closest('[data-ubah-menu]'); if (um) { bukaEditMenu(um.dataset.ubahMenu); return; }
    if (t.closest('[data-sumber-baru]')) { bukaSumberBaru(); return; }
    const ab = t.closest('[data-ambil-berita]');
    if (ab) { UI.sibuk(ab, true); const r = await Api.post('admRssAmbil'); UI.sibuk(ab, false); if (UI.hasil(r)) { await segarkanPub(); segarkan(); } return; }
    const lh = t.closest('[data-lihat]'); if (lh) { bukaEdit(lh.dataset.lihat, lh.dataset.id); return; }
    const w = t.closest('[data-warga]'); if (w) { bukaWarga(w.dataset.warga); return; }
    const fw = t.closest('[data-filter-warga]'); if (fw) { st.filterWarga = fw.dataset.filterWarga; halWarga(view()); return; }
    const sj = t.closest('[data-setuju]');
    if (sj) { UI.sibuk(sj, true); const r = await Api.post('admStatus', { ent: sj.dataset.setuju, id: sj.dataset.id, status: 'tayang' }); UI.sibuk(sj, false); if (UI.hasil(r)) { UI.tutup(); segarkan(); } return; }
    const tl = t.closest('[data-tolak]');
    if (tl) { const a = await UI.tanya({ judul: 'Tolak kiriman', isi: 'Alasan dikirim ke email pengirim.', pilihan: ['Link/nomor tidak valid', 'Bukan untuk warga Nabire', 'Isi tidak pantas', 'Duplikat', 'Lainnya'], label: 'Keterangan tambahan (opsional)', ya: 'Tolak', bahaya: true }); if (!a) return; if (UI.hasil(await Api.post('admStatus', { ent: tl.dataset.tolak, id: tl.dataset.id, status: 'ditolak', alasan: a.pilihan + (a.teks ? ': ' + a.teks : '') }))) segarkan(); return; }
    const ws = t.closest('[data-warga-status]');
    if (ws) {
      const s = ws.dataset.wargaStatus;
      if (s !== 'aktif' && !(await UI.konfirmasi({ judul: s === 'diblokir' ? 'Blokir akun?' : 'Bisukan akun?', isi: s === 'diblokir' ? 'Akun tidak bisa masuk lagi sampai diaktifkan kembali.' : 'Akun tetap bisa melihat, tetapi tidak bisa mengirim isi.', ya: s === 'diblokir' ? 'Blokir' : 'Bisukan', bahaya: true }))) return;
      if (UI.hasil(await Api.post('admWarga', { id: ws.dataset.id, status: s }))) { UI.tutup(); segarkan(); }
      return;
    }
    const wp = t.closest('[data-warga-peran]');
    if (wp) { if (UI.hasil(await Api.post('admWarga', { id: wp.dataset.id, peran: wp.dataset.wargaPeran }))) { UI.tutup(); segarkan(); } return; }
    const lp = t.closest('[data-lapor]');
    if (lp) {
      const bisu = LN.$('[data-bisu="' + lp.dataset.id + '"]');
      if (lp.dataset.lapor === 'hapus' && !(await UI.konfirmasi({ judul: 'Hapus isi?', isi: 'Isi yang dilaporkan akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
      if (UI.hasil(await Api.post('admLaporan', { id: lp.dataset.id, tindakan: lp.dataset.lapor, bisukan: !!(bisu && bisu.checked) }))) segarkan();
      return;
    }
    const dm = t.closest('[data-demo]');
    if (dm) {
      const hapus = dm.dataset.demo === 'hapus';
      const kata = await UI.konfirmasi({ judul: hapus ? 'Hapus semua data contoh?' : 'Muat ulang data contoh?', isi: hapus ? 'Semua data contoh dihapus. Data asli warga tetap aman.' : 'Data contoh dihapus lalu dimuat lagi seperti baru. Data asli tetap aman.', ketik: hapus ? 'HAPUS' : 'RESET', ya: hapus ? 'Hapus' : 'Muat ulang', bahaya: hapus });
      if (!kata) return;
      UI.sibuk(dm, true);
      const r = await Api.post('admDemo', { mode: dm.dataset.demo, konfirmasi: kata });
      UI.sibuk(dm, false);
      if (UI.hasil(r)) { S.del('pub'); segarkan(); }
    }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr.klik')) e.target.click(); });
  document.addEventListener('change', async e => {
    const sa = e.target.closest('[data-sumber-aktif]');
    if (!sa) return;
    const r = await Api.post('admSimpan', { ent: 'SumberBerita', row: { id: sa.dataset.sumberAktif, aktif: sa.checked } });
    if (UI.hasil(r, sa.checked ? 'Sumber diaktifkan.' : 'Sumber dinonaktifkan. Beritanya disembunyikan.')) { await segarkanPub(); segarkan(); }
  });
  document.getElementById('btnKembali').addEventListener('click', e => LN.ke(e.currentTarget.dataset.ke || '#/'));

  { const ls = document.getElementById('lihatSitus'); if (ls) ls.href = LN.urlSitus; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
