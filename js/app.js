/* Link Nabire — halaman publik: beranda, direktori, UMKM, info, forum, akun. */
(function () {
  'use strict';
  const { S, Api, UI, Auth, Geo, esc } = LN;
  const ik = window.ik;
  let D = null;                     // data publik terakhir
  const I = { lapak: {}, produk: {}, kat: {}, katProduk: [], katForum: [] };
  let SAYA = null;                  // data "Akun Saya"
  const st = { katBeranda: 'semua', katDir: '', qDir: '', batasDir: 20, katUmkm: '', distrikUmkm: '', katForum: '', tabForum: 'baru', infoTab: 'berita' };
  const sb = { q: '', kat: '', sumber: '', batas: 30, baruBatas: 0 };   // status halaman berita
  const view = () => document.getElementById('view');
  const PERINGKAT = { warga: 1, kontributor: 2, admin: 3, superadmin: 4 };
  const peringkat = () => (Api.user ? PERINGKAT[Api.user.peran] || 0 : 0);
  const amanUrl = u => (/^(https:\/\/|tel:\+?\d)/i.test(String(u || '')) ? String(u) : '#');

  // ───────────────────── BOOT ─────────────────────
  async function boot() {
    LN.splash.step(15, 'Memuat data…');
    const cache = LN.cachePub.ambil();
    if (document.documentElement.classList.contains('warm') && cache && cache.d) {
      pakai(cache.d); await mulai(false);
      LN.ambilPublik().then(r => { if (r && r.ok && r.data.ver !== cache.d.ver) { pakai(r.data); if (!UI.adaLembar()) render(true); } });
      return;
    }
    let selesai = false;
    const t1 = setTimeout(() => LN.splash.step(40, 'Koneksi agak lambat, tetap memuat…'), 6000);
    const t2 = setTimeout(() => LN.splash.step(55, 'Masih memuat… sinyal sedang lemah.'), 14000);
    const tc = cache ? setTimeout(() => { if (selesai) return; selesai = true; pakai(cache.d); mulai(false); UI.toast('Sinyal lemah — menampilkan data terakhir yang tersimpan.', 'bad', 5000); }, 10000) : null;
    const tb = setTimeout(() => { if (selesai) return; selesai = true; LN.splash.gagal('Tidak bisa memuat data. Periksa koneksi internet lalu coba lagi.', boot); }, 25000);
    LN.splash.step(30, 'Mengambil info terbaru…');
    const r = await LN.ambilPublik();
    [t1, t2, tc, tb].forEach(t => t && clearTimeout(t));
    if (selesai) { if (r && r.ok) { pakai(r.data); if (!UI.adaLembar()) render(true); } return; }
    selesai = true;
    if (!r || !r.ok) {
      if (cache) { pakai(cache.d); mulai(false); UI.toast('Gagal memuat data terbaru — menampilkan data tersimpan.', 'bad', 5000); }
      else LN.splash.gagal((r && r.pesan) || 'Tidak bisa memuat data.', boot);
      return;
    }
    LN.splash.step(72, 'Menyiapkan tampilan…');
    pakai(r.data);
    await mulai(true);
  }

  function pakai(d) {
    D = d; LN.cfg = LN.pakaiCfg(d.cfg);
    LN.terapWarna(LN.cfg);
    I.lapak = {}; (d.lapak || []).forEach(l => { I.lapak[l.id] = l; });
    I.produk = {}; (d.produk || []).forEach(p => { I.produk[p.id] = p; });
    I.kat = {}; (d.kategori || []).filter(k => k.jenis === 'link').forEach(k => { I.kat[k.kode] = k; });
    I.katProduk = (d.kategori || []).filter(k => k.jenis === 'produk');
    I.katForum = (d.kategori || []).filter(k => k.jenis === 'forum');
    const nama = LN.cfg.nama_app || 'Link Nabire';
    document.title = nama;
    const n = document.getElementById('namaApp'); if (n) n.textContent = nama;
    const t = document.getElementById('taglineApp'); if (t) t.textContent = LN.cfg.tagline || '';
    const lg = document.getElementById('logoTop'); if (lg) lg.src = LN.logo(LN.cfg);
    gambarNav(); gambarHeader(); perbaruiFabChat();
    const db = document.getElementById('demoBanner');
    if (db) db.innerHTML = d.ada_demo ? '<div class="demo-banner">' + (LN.demo ? 'Mode contoh — data tersimpan di HP ini saja.' : 'Masih ada data contoh. Admin bisa menghapusnya di dasbor.') + '</div>' : '';
  }

  async function mulai(tungguGambar) {
    if (!LN._mulai) {
      LN._mulai = true;
      LN.pwa.prompt = LN.pwa.prompt || window.__bip || null;
      LN.pwa.init(LN.cfg);
      window.addEventListener('hashchange', () => render());
      document.addEventListener('click', klikGlobal);
      LN.on('pwa', tombolPasang);
      LN.on('masuk', () => { Chat.pantau(); SAYA = null; gambarAkunTop(); render(true); });
      LN.on('keluar', () => { Suka.bersih(); SAYA = null; gambarAkunTop(); render(true); });
      LN.on('user', gambarAkunTop);
      tombolPasang(); gambarAkunTop(); perbaruiFab(); Chat.pantau(); LN.cekOg();
      document.addEventListener('visibilitychange', () => { if (!document.hidden && /^#\/chat/.test(location.hash)) Chat.tarik(true); });
      ['keydown', 'touchstart', 'scroll'].forEach(ev => document.addEventListener(ev, () => { Chat.terakhirAksi = Date.now(); }, { passive: true }));
      // tombol chat mengecil (ikon saja) saat menggulir ke bawah agar tidak menutupi isi
      let yLalu = 0;
      window.addEventListener('scroll', () => { const y = window.scrollY, f = document.getElementById('fabChat'); if (!f) return; if (y > yLalu + 6 && y > 120) f.classList.add('ciut'); else if (y < yLalu - 6 || y < 60) f.classList.remove('ciut'); yLalu = y; }, { passive: true });
    }
    render(true);
    if (tungguGambar) {
      LN.splash.step(85, 'Hampir siap…');
      const imgs = LN.$$('#view img').slice(0, 6).map(im => im.complete ? Promise.resolve() : new Promise(ok => { im.onload = im.onerror = ok; }));
      await Promise.race([Promise.all(imgs.concat(document.fonts ? [document.fonts.ready] : [])), LN.jeda(3500)]);
    }
    LN.splash.selesai();
    if (!Geo.lolos(LN.cfg)) Gerbang.tampil();
    const hari = LN.wit().tgl;
    if (S.get('kunjung') !== hari) { S.set('kunjung', hari); Api.klik('kunjungan', ''); }
    if (Api.token) Api.post('saya').then(r => { if (r.ok) { SAYA = r.data; Auth.setUser(r.data.user); } });
  }

  // ───────────────────── NAVIGASI ─────────────────────
  function gambarNav() {
    const nav = LN.Menu.nav(LN.cfg);
    const a = n => '<a href="' + esc(n.href) + '" data-nav="' + esc(n.href) + '"' + (n.luar ? ' target="_blank" rel="noopener"' : '') + '>' + n.ikon + '<span class="potong">' + esc(n.nama) + '</span></a>';
    const bn = document.getElementById('bnav'); if (!bn) return;
    bn.innerHTML = nav.map(a).join('');
    bn.style.gridTemplateColumns = 'repeat(' + nav.length + ', 1fr)';
    const tambahan = [['#/direktori', 'Direktori', 'grid'], ['#/info', 'Berita', 'news'], ['#/akun', 'Akun', 'user']].filter(x => !nav.some(n => n.href === x[0]));
    document.getElementById('snav').innerHTML = nav.map(a).join('') + tambahan.map(x => a({ href: x[0], nama: x[1], ikon: ik(x[2]) })).join('') +
      '<div class="snav-kaki"><p>Aplikasi warga Kabupaten Nabire</p></div>';
  }
  function tandaiNav(hash) {
    const akar = '#/' + (hash.split('/')[1] || '');
    const peta = { '#/lapak': '#/umkm', '#/cari': '#/', '#/legal': '#/akun' };
    const kandidat = [hash, peta[akar] || akar];
    LN.$$('[data-nav]').forEach(a => a.classList.remove('aktif'));
    for (const k of kandidat) { const el = LN.$$('[data-nav="' + k + '"]'); if (el.length) { el.forEach(a => a.classList.add('aktif')); break; } }
  }
  /** Tombol header (maks. 2) sesuai pengaturan admin: akun, pasang, chat, tema, halaman, atau menu. */
  function gambarHeader() {
    const w = document.getElementById('aksiTop'); if (!w) return;
    let pilih; try { pilih = JSON.parse(LN.cfg.header_tombol || '[]'); } catch (e) { pilih = []; }
    if (!Array.isArray(pilih)) pilih = ['pasang', 'akun'];
    const menu = LN.Menu.daftar(LN.cfg);
    w.innerHTML = pilih.slice(0, 2).map(k => {
      if (k === 'akun') return '<a class="btn-ikon" id="btnAkunTop" href="#/akun" aria-label="Akun">' + (Api.user ? avatar(Api.user, 'kecil') : ik('user')) + '</a>';
      if (k === 'pasang') return LN.pwa.bisaPasang() ? '<button class="btn-ikon" id="btnPasang" aria-label="Pasang aplikasi" title="Pasang aplikasi">' + ik('download') + '</button>' : '';
      if (k === 'chat') return Chat.aktif() ? '<a class="btn-ikon" href="#/chat" aria-label="Chat" title="Chat">' + ik('chats') + '</a>' : '';
      if (k === 'tema') return '<button class="btn-ikon" data-act="tema" aria-label="Ganti mode terang/gelap" title="Mode gelap">' + ik('moon') + '</button>';
      if (k === 'cari') return '';
      if (String(k).indexOf('menu:') === 0) { const m = menu.find(x => 'menu:' + x.id === k); return m ? '<a class="btn-ikon" href="' + esc(LN.Menu.href(m)) + '"' + (m.jenis === 'link' && !/^tel:/.test(m.tujuan) ? ' target="_blank" rel="noopener"' : '') + ' aria-label="' + esc(m.nama) + '" title="' + esc(m.nama) + '">' + LN.Menu.ikon(m) + '</a>' : ''; }
      const sys = LN.Menu.SISTEM.find(x => x[0] === k);
      return sys ? '<a class="btn-ikon" href="' + sys[0] + '" aria-label="' + esc(sys[1]) + '" title="' + esc(sys[1]) + '">' + ik(sys[2]) + '</a>' : '';
    }).join('');
  }
  function gambarAkunTop() { gambarHeader(); }
  function tombolPasang() { gambarHeader(); }
  function avatar(o, kelas) {
    return o && o.foto ? '<img class="avatar ' + (kelas || '') + '" src="' + esc(LN.img(o.foto, 96)) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : '<span class="avatar ' + (kelas || '') + '">' + esc(LN.inisial(o && o.nama)) + '</span>';
  }

  let hashLama = '', hashSebelum = '';
  function render(tetapPosisi) {
    const h = location.hash || '#/';
    const p = h.slice(2).split('/').map(decodeURIComponent);
    if (Api.user && !Api.user.lengkap && p[0] !== 'lengkapi') { try { history.replaceState(history.state, '', '#/lengkapi'); } catch (e) { location.hash = '#/lengkapi'; } return render(); }
    document.body.classList.toggle('mode-lengkapi', p[0] === 'lengkapi');
    document.body.classList.toggle('mode-chat', p[0] === 'chat' && !!p[1]);
    document.body.classList.toggle('mode-penuh', (p[0] === 'chat' && !!p[1]) || (p[0] === 'forum' && p[1] === 'baru'));
    if (p[0] !== 'chat') Chat.berhenti();
    tandaiNav(h);
    const v = view();
    let html;
    switch (p[0]) {
      case 'lengkapi': html = Api.user ? halLengkapi() : halAkun(); break;
      case 'web': html = halWeb(p[1]); break;
      case '': html = halBeranda(); break;
      case 'direktori': st.katDir = p[1] || ''; html = halDirektori(); break;
      case 'umkm': html = halUmkm(p[1]); break;
      case 'lapak': html = halLapak(p[1]); break;
      case 'produk': html = I.produk[p[1]] ? halLapak(I.produk[p[1]].lapak_id) : kosong('bag', 'Produk tidak ditemukan', 'Mungkin sudah habis atau disembunyikan penjual.', '<a class="btn btn-soft" href="#/umkm">Lihat produk lain</a>'); break;
      case 'info': st.infoTab = p[1] || 'berita'; html = halInfo(); break;
      case 'forum': html = p[1] ? halTopik(p[1]) : halForum(); break;
      case 'donasi': html = halDonasi(p[1]); break;
      case 'akun': html = halAkun(); break;
      case 'cari': html = halCari(p[1] || ''); break;
      case 'legal': html = halLegal(p[1]); break;
      case 'chat': html = p[1] === 'bot' ? Chat.halBot() : p[1] === 'r' ? Chat.halRuang(p[2]) : Chat.hub(); break;
      default: html = '<div class="kosong">' + ik('help') + '<b>Halaman tidak ditemukan</b><a class="btn btn-soft" href="#/">Ke beranda</a></div>';
    }
    v.innerHTML = html + footer();
    if (h !== hashLama && !tetapPosisi) window.scrollTo(0, 0);
    if (h !== hashLama) hashSebelum = hashLama;
    hashLama = h;
    const sesudah = SESUDAH[p[0]]; if (sesudah) sesudah(p);
    perbaruiFabChat();
    if (p[0] !== 'lengkapi' && D) Popup.mulai();
  }
  const SESUDAH = {
    '': () => { const mg = LN.$('.menu-geser'); if (mg) mg.addEventListener('scroll', LN.debounce(() => { const i = Math.round(mg.scrollLeft / mg.clientWidth); LN.$$('.bagian .titik-galeri i', mg.parentNode).forEach((t, j) => t.classList.toggle('aktif', i === j)); }, 60)); const j = LN.$('.jalan'); if (j) { j.addEventListener('touchstart', () => j.classList.add('henti'), { passive: true }); j.addEventListener('touchend', () => setTimeout(() => j.classList.remove('henti'), 2500)); } },
    cari: () => { const i = LN.$('#cariInput'); if (i) { i.focus(); const n = i.value.length; i.setSelectionRange(n, n); } },
    forum: (p) => { if (p[1]) muatTopik(p[1]); else { Suka.muat(); Suka.tandai(); } },
    akun: () => { if (Api.token && !SAYA) muatSaya(); },
    web: () => { const f = document.getElementById('webFrame'), m = LN.$('.web-muat'); if (f && m) { const t = () => { m.hidden = true; }; f.addEventListener('load', t); setTimeout(t, 8000); } },
    info: (p) => {
      if (st.infoTab === 'berita') setTimeout(() => S.set('beritaLihat', Date.now()), 1500);
      if (p[2]) setTimeout(() => { if (p[1] === 'pengumuman') bukaPengumuman(p[2]); else if (p[1] === 'loker') bukaLoker(p[2]); else if (p[1] === 'berita') bukaBerita(p[2]); }, 120);
    },
    produk: (p) => { if (I.produk[p[1]]) setTimeout(() => bukaProduk(p[1]), 120); },
    chat: (p) => {
      if (p[1] === 'r') {
        Chat._sudahGulir = false; if (Chat.pesan.length && Chat.ruang === p[2]) Chat.gambarPesan(); Chat.tarik(true);
        const w = document.getElementById('chatPesan');
        if (w) w.addEventListener('scroll', LN.debounce(() => { if (w.scrollTop + w.clientHeight >= w.scrollHeight - 160) Chat.tandaiBaca(p[2]); }, 200), { passive: true });
      } else if (p[1] === 'bot') { const w = document.getElementById('botPesan'); if (w) w.scrollTop = w.scrollHeight; }
      else { if (Chat.ringkas) Chat.gambarRingkas(); Chat.tarik(); }
      LN.Emoji.pasang(document.getElementById('view'));
      const bb = LN.$('[data-batal-balas-chat]'); if (bb) bb.onclick = () => Chat.aturBalas(null);
    }
  };
  function footer() {
    return '<div class="footer">' + LN.hakCipta() + '<div class="kecil" style="margin-top:4px">Versi ' + esc(window.CONFIG.VERSI || '1.0') + '</div></div>';
  }

  // ───────────────────── KOMPONEN ─────────────────────
  function kat(kode) { return I.kat[kode] || { nama: kode ? kode.charAt(0).toUpperCase() + kode.slice(1) : 'Lainnya', ikon: 'link' }; }
  function itemLink(l) {
    const k = kat(l.kategori);
    const tel = /^tel:/i.test(l.url);
    const sub = l.deskripsi || (tel ? LN.fmtNo(l.url) : '');
    return '<div class="item"><a class="baris" style="flex:1;min-width:0;gap:12px" href="' + esc(amanUrl(l.url)) + '"' + (tel ? '' : ' target="_blank" rel="noopener"') + ' data-klik="link:' + esc(l.id) + '">' +
      '<span class="item-ikon" data-k="' + esc(l.kategori) + '">' + ik(window.ik.ada(k.ikon) ? k.ikon : 'link') + '</span>' +
      '<span class="item-teks"><span class="item-judul"><span class="potong">' + esc(l.judul) + '</span>' + (l.terverifikasi ? ik('verified', 'centang') : '') + '</span>' +
      '<span class="item-sub potong" style="display:block">' + esc(sub) + '</span></span></a>' +
      '<button class="btn-ikon" data-act="menuLink" data-id="' + esc(l.id) + '" aria-label="Pilihan untuk ' + esc(l.judul) + '">' + ik('more') + '</button></div>';
  }
  function kartuProduk(p) {
    const l = I.lapak[p.lapak_id] || {};
    return '<button class="produk" data-act="produk" data-id="' + esc(p.id) + '"><div class="foto">' + (LN.imgTag(p.foto1, p.nama, 400) || '') +
      (p.label ? '<span class="label" data-l="' + esc(p.label) + '">' + esc(p.label) + '</span>' : '') + '</div>' +
      '<div class="teks"><span class="nama potong2">' + esc(p.nama) + '</span><span class="harga">' + LN.rp(p.harga) + '</span>' +
      '<span class="toko potong">' + esc(l.nama || '') + (l.distrik ? ' · ' + esc(l.distrik) : '') + '</span></div></button>';
  }
  function kartuBerita(b) {
    return '<button class="berita" data-act="berita" data-id="' + esc(b.id) + '">' + (LN.imgTag(b.gambar, '', 240) || '<span class="logo-lapak" style="width:96px;height:96px">' + ik('news') + '</span>') +
      '<span style="min-width:0"><b class="potong2">' + esc(b.judul) + '</b><span class="muted kecil potong2" style="margin-top:4px">' + esc(b.ringkas || '') + '</span>' +
      '<span class="muted kecil" style="display:block;margin-top:6px">' + esc(LN.relatif(b.tayang_pada)) + ' · ' + esc(b.penulis && b.penulis.nama || '') + '</span></span></button>';
  }
  function kartuLoker(k) {
    const sisa = LN.sisaHari(k.batas_waktu);
    return '<button class="loker' + (k.gambar ? ' berfoto' : '') + '" data-act="loker" data-id="' + esc(k.id) + '">' +
      (k.gambar ? '<span class="loker-foto">' + LN.fotoBingkai(k.gambar, '', 240, 'kotak', '', false) + '</span>' : '<span class="loker-ikon">' + ik('briefcase') + '</span>') +
      '<span class="loker-badan"><span class="baris antara" style="gap:8px;align-items:flex-start"><b class="potong2">' + esc(k.posisi) + '</b>' +
      (sisa != null ? '<span class="lencana ' + (sisa <= 3 ? 'bad' : 'warn') + '" style="flex:none">' + (sisa <= 0 ? 'Hari terakhir' : 'Sisa ' + sisa + ' hari') + '</span>' : '') + '</span>' +
      '<span class="muted kecil potong">' + esc(k.perusahaan || '') + '</span><span class="meta"><span>' + ik('map') + esc(k.tempat || 'Nabire') + '</span>' + (k.gaji ? '<span>' + ik('tag') + esc(k.gaji) + '</span>' : '') + '<span>' + ik('calendar') + 's.d. ' + esc(LN.tanggal(k.batas_waktu)) + '</span></span></span></button>';
  }
  /** Kartu nomor darurat (beranda & gerbang): ikon + tombol telepon di atas, nama 2 baris, nomor utuh tidak terpotong. */
  function tombolDarurat(d) {
    const nama = LN.rapiNama(d.nama);
    return '<a class="tombol-darurat" href="' + esc(LN.telUrl(d.nomor)) + '" aria-label="Telepon ' + esc(nama) + ' ' + esc(d.nomor) + '">' +
      '<span class="bulat">' + ik(window.ik.ada(d.ikon) ? d.ikon : 'phone') + '</span>' +
      '<span class="td-teks"><b class="td-nama">' + esc(nama) + '</b><span class="td-nomor">' + ik('phone') + esc(LN.fmtNo(d.nomor)) + '</span></span></a>';
  }
  /** Baris nomor darurat (halaman semua nomor): nama + keterangan + nomor, tombol salin & telepon. */
  function barisDarurat(d) {
    const nama = LN.rapiNama(d.nama);
    return '<div class="darurat-baris"><a class="db-utama" href="' + esc(LN.telUrl(d.nomor)) + '" aria-label="Telepon ' + esc(nama) + '"><span class="bulat">' + ik(window.ik.ada(d.ikon) ? d.ikon : 'phone') + '</span>' +
      '<span class="db-teks"><b>' + esc(nama) + '</b>' + (d.keterangan ? '<small>' + esc(d.keterangan) + '</small>' : '') + '<span class="db-nomor">' + esc(LN.fmtNo(d.nomor)) + '</span></span></a>' +
      '<button class="btn-ikon" data-salin="' + esc(d.nomor) + '" aria-label="Salin nomor ' + esc(nama) + '">' + ik('copy') + '</button>' +
      '<a class="db-telp" href="' + esc(LN.telUrl(d.nomor)) + '" aria-label="Telepon ' + esc(nama) + '">' + ik('phone') + '</a></div>';
  }
  // ───────────────────── BAGIKAN NOMOR DARURAT SEBAGAI GAMBAR ─────────────────────
  const KartuDarurat = {
    muatGambar(src, silang) {
      return new Promise(res => { const im = new Image(); if (silang) im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; setTimeout(() => res(null), 6000); });
    },
    svgUrl(nama, warna) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.ik.svg(nama, warna, 96, 2.1)); },
    bulat(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
    bungkus(c, teks, lebar, maks) {
      const kata = String(teks).split(/\s+/), baris = []; let b = '';
      kata.forEach(k => { const coba = b ? b + ' ' + k : k; if (c.measureText(coba).width <= lebar || !b) b = coba; else { baris.push(b); b = k; } });
      if (b) baris.push(b);
      if (baris.length > maks) { baris.length = maks; let t = baris[maks - 1]; while (t.length > 1 && c.measureText(t + '…').width > lebar) t = t.slice(0, -1); baris[maks - 1] = t + '…'; }
      return baris;
    },
    warnaIkon(ik) { return ({ fire: ['#F97316', '#FFEDD5'], shield: ['#3B82F6', '#DBEAFE'], ambulance: ['#EF4444', '#FEE2E2'], heart: ['#EC4899', '#FCE7F3'], life: ['#F59E0B', '#FEF3C7'], ship: ['#0EA5E9', '#E0F2FE'], bolt: ['#EAB308', '#FEF9C3'], droplet: ['#06B6D4', '#CFFAFE'] })[ik] || ['#EF4444', '#FEE2E2']; },
    /** Gambar 1080 px: kepala bermerek, kartu 2 kolom (ikon, nama, nomor), kaki hak cipta. */
    async buat() {
      const daftar = D.darurat.slice(0, 30);
      const cfg = LN.cfg, nama = cfg.nama_app || 'Link Nabire';
      const gaya = getComputedStyle(document.body), huruf = (gaya.fontFamily || 'sans-serif');
      const primer = /^#[0-9a-f]{6}$/i.test(cfg.warna_primer || '') ? cfg.warna_primer : '#19628B';
      try { await document.fonts.ready; } catch (e) { }
      const W = 1080, P = 56, G = 22, kolom = 2, kw = (W - P * 2 - G) / kolom, kh = 176;
      const baris = Math.ceil(daftar.length / kolom);
      const atas = 330, H = atas + 104 + baris * (kh + G) + 190;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      // latar
      const lg = c.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#0B2233'); lg.addColorStop(1, '#071722'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
      const kp = c.createLinearGradient(0, 0, W, atas); kp.addColorStop(0, primer); kp.addColorStop(1, '#0B2A3C');
      c.fillStyle = kp; this.bulat(c, 0, -40, W, atas + 40, 48); c.fill();
      c.globalAlpha = .08; c.fillStyle = '#fff'; c.beginPath(); c.arc(W - 90, 40, 210, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(W - 40, 260, 120, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
      // logo
      const logo = await this.muatGambar(cfg.logo ? LN.img(cfg.logo, 256) : LN.base + 'assets/logo.png', !!cfg.logo) || await this.muatGambar(LN.base + 'assets/logo.png');
      c.fillStyle = '#fff'; this.bulat(c, P, 58, 112, 112, 30); c.fill();
      if (logo) { c.save(); this.bulat(c, P + 10, 68, 92, 92, 22); c.clip(); c.drawImage(logo, P + 10, 68, 92, 92); c.restore(); }
      c.fillStyle = '#fff'; c.font = '800 34px ' + huruf; c.textBaseline = 'alphabetic';
      c.fillText(nama, P + 138, 104);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '500 25px ' + huruf; c.fillText(this.bungkus(c, cfg.tagline || 'Info & kontak penting warga Nabire', W - P * 2 - 138, 1)[0], P + 138, 146);
      c.fillStyle = '#fff'; c.font = '900 66px ' + huruf; c.fillText('NOMOR DARURAT', P, 262);
      c.fillStyle = 'rgba(255,255,255,.82)'; c.font = '600 27px ' + huruf; c.fillText('Kabupaten Nabire · simpan & bagikan ke keluarga', P, 304);
      // pita info
      let y = atas + 28;
      c.fillStyle = 'rgba(239,68,68,.16)'; this.bulat(c, P, y, W - P * 2, 64, 20); c.fill();
      c.strokeStyle = 'rgba(239,68,68,.45)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#FCA5A5'; c.font = '700 25px ' + huruf;
      c.fillText('Tekan nomor untuk menelepon · Nomor tunggal nasional: 112', P + 26, y + 41);
      y += 104;
      // ikon (dimuat sekaligus)
      const ikonUnik = Array.from(new Set(daftar.map(d => window.ik.ada(d.ikon) ? d.ikon : 'phone')));
      const gb = {}; await Promise.all(ikonUnik.map(async n => { gb[n] = await this.muatGambar(this.svgUrl(n, this.warnaIkon(n)[0])); }));
      daftar.forEach((d, i) => {
        const x = P + (i % kolom) * (kw + G), yy = y + Math.floor(i / kolom) * (kh + G);
        c.fillStyle = '#112F43'; this.bulat(c, x, yy, kw, kh, 30); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; c.stroke();
        const n = window.ik.ada(d.ikon) ? d.ikon : 'phone', wr = this.warnaIkon(n);
        c.fillStyle = wr[1]; this.bulat(c, x + 24, yy + (kh - 92) / 2, 92, 92, 26); c.fill();
        if (gb[n]) c.drawImage(gb[n], x + 24 + 22, yy + (kh - 92) / 2 + 22, 48, 48);
        const tx = x + 136, tw = kw - 136 - 22;
        c.font = '800 28px ' + huruf; const bn = this.bungkus(c, LN.rapiNama(d.nama), tw, 2);
        const tinggi = bn.length * 34 + 46, ty = yy + (kh - tinggi) / 2 + 28;
        c.fillStyle = '#fff'; bn.forEach((t, k) => c.fillText(t, tx, ty + k * 34));
        c.font = '800 36px ' + huruf; c.fillStyle = wr[0] === '#3B82F6' ? '#7CC4FF' : '#FF9A8A';
        let no = LN.fmtNo(d.nomor); while (no.length > 4 && c.measureText(no).width > tw) { c.font = c.font.replace(/(\d+)px/, (m, a) => (a - 2) + 'px'); }
        c.fillText(no, tx, ty + bn.length * 34 + 14);
      });
      // kaki
      const yk = H - 150;
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(P, yk); c.lineTo(W - P, yk); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.88)'; c.font = '700 26px ' + huruf;
      c.fillText('Lengkap & terbaru di aplikasi ' + nama, P, yk + 52);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '500 22px ' + huruf;
      const alamat = location.host + (location.pathname.replace(/index\.html$/, '').replace(/\/$/, ''));
      c.fillText(alamat, P, yk + 90);
      const hak = '© ' + new Date().getFullYear() + ' ' + nama + ' · Diperbarui ' + LN.tanggal(new Date().toISOString());
      c.textAlign = 'right'; c.fillText(hak, W - P, yk + 90); c.textAlign = 'left';
      return await new Promise(res => cv.toBlob(b => res(b), 'image/png'));
    },
    async bagikan(btn) {
      if (!D.darurat.length) return UI.toast('Belum ada nomor darurat.', 'bad');
      if (btn) UI.sibuk(btn, true);
      let blob = null; try { blob = await this.buat(); } catch (e) { console.error(e); }
      if (btn) UI.sibuk(btn, false);
      if (!blob) return UI.toast('Gagal membuat gambar. Coba lagi.', 'bad');
      const nama = (LN.cfg.nama_app || 'Link Nabire'), file = new File([blob], 'nomor-darurat-nabire.png', { type: 'image/png' });
      const url = URL.createObjectURL(blob);
      const teks = 'Nomor darurat Kabupaten Nabire. Simpan ya! Lengkapnya di aplikasi ' + nama + ': ' + location.origin + location.pathname;
      const bisaBagi = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      const L = UI.lembar({ judul: 'Bagikan nomor darurat', isi: '<div class="pratinjau-darurat"><img src="' + url + '" alt="Gambar daftar nomor darurat"></div>' +
        '<div class="tombol-baris">' + (bisaBagi ? '<button class="btn btn-primary" data-c="bagi">' + ik('share') + ' Bagikan gambar</button>' : '') +
        '<a class="btn ' + (bisaBagi ? 'btn-soft' : 'btn-primary') + '" href="' + url + '" download="nomor-darurat-nabire.png">' + ik('download') + ' Simpan gambar</a></div>' +
        '<p class="muted kecil" style="margin-top:10px">' + (bisaBagi ? 'Pilih WhatsApp, Facebook, Instagram, atau aplikasi lain.' : 'Simpan gambar, lalu unggah ke WhatsApp/Facebook/Instagram.') + '</p>' });
      L.addEventListener('click', async e => {
        const b = e.target.closest('[data-c="bagi"]'); if (!b) return;
        try { await navigator.share({ files: [file], title: 'Nomor darurat Nabire', text: teks }); } catch (x) { if (x && x.name !== 'AbortError') UI.toast('Tidak bisa membagikan langsung. Simpan gambar dulu.', 'bad'); }
      });
    }
  };
  const kosong = (ikon, judul, teks, tombol) => '<div class="kosong">' + ik(ikon) + '<b>' + esc(judul) + '</b><p>' + esc(teks || '') + '</p>' + (tombol || '') + '</div>';
  const kepala = (ikon, judul, href, teks) => '<div class="bagian-kepala"><h2 class="bagian-judul">' + ik(ikon) + esc(judul) + '</h2>' + (href ? '<a class="lihat" href="' + href + '">' + esc(teks || 'Lihat semua') + ik('chevr') + '</a>' : '') + '</div>';
  const IKON_UMUM = { listrik: 'bolt', air: 'droplet', cuaca: 'cloud', transportasi: 'ship', umum: 'megaphone' };
  const NAMA_UMUM = { listrik: 'Listrik', air: 'Air bersih', cuaca: 'Cuaca', transportasi: 'Transportasi', umum: 'Umum' };
  /** Kartu pengumuman: foto (bila ada), jenis, judul, cuplikan 2–3 baris. ringkas = versi geser di beranda. */
  function kartuUmum(p, ringkas) {
    const foto = p.gambar ? LN.fotoBingkai(p.gambar, '', ringkas ? 480 : 800, 'kartu', '', false) : '';
    return '<button class="umum' + (ringkas ? ' ringkas' : '') + (foto ? ' berfoto' : '') + '" data-jenis="' + esc(p.jenis) + '" data-act="pengumuman" data-id="' + esc(p.id) + '">' +
      (foto ? '<span class="umum-media">' + foto + '</span>' : '') +
      '<span class="umum-badan"><span class="umum-meta"><span class="umum-jenis">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + esc(NAMA_UMUM[p.jenis] || 'Umum') + '</span>' + (p.selesai ? '<span class="muted kecil">s.d. ' + esc(LN.tanggal(p.selesai)) + '</span>' : '') + '</span>' +
      '<b class="potong2">' + esc(p.judul) + '</b><span class="umum-cuplik ' + (ringkas ? 'potong2' : 'potong3') + '">' + esc(LN.teksPolos(p.isi)) + '</span>' +
      (ringkas ? '' : '<span class="umum-baca">Baca selengkapnya' + ik('chevr') + '</span>') + '</span></button>';
  }
  /** Kartu pengumuman beranda: pita warna per jenis + ikon besar (atau foto), judul, cuplikan, tanggal. */
  function kartuUmumBeranda(p, i) {
    const tgl = LN.wit(p.mulai || p.dibuat), sisa = p.selesai ? LN.sisaHari(p.selesai) : null;
    return '<button class="umum-b' + (p.gambar ? ' berfoto' : '') + '" data-jenis="' + esc(p.jenis) + '" data-act="pengumuman" data-id="' + esc(p.id) + '" style="--i:' + (i || 0) + '">' +
      '<span class="ub-kepala">' + (p.gambar ? LN.imgTag(p.gambar, '', 640, 'ub-foto') : '<span class="ub-pola" aria-hidden="true">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + '</span>') +
      '<span class="ub-label">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + esc(NAMA_UMUM[p.jenis] || 'Umum') + '</span>' +
      '<span class="ub-tgl"><b>' + esc(tgl.tgl.slice(8, 10)) + '</b>' + esc(['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(tgl.tgl.slice(5, 7)) - 1] || '') + '</span></span>' +
      '<span class="ub-badan"><b class="potong2">' + esc(p.judul) + '</b><span class="ub-cuplik potong2">' + esc(LN.teksPolos(p.isi)) + '</span>' +
      '<span class="ub-kaki"><span class="ub-baca">Baca' + ik('arrowr') + '</span>' + (sisa != null && sisa >= 0 ? '<span class="ub-sisa">' + ik('clock') + (sisa === 0 ? 'Berakhir hari ini' : 's.d. ' + esc(LN.tanggal(p.selesai))) + '</span>' : '') + '</span></span></button>';
  }
  /** Kartu donasi beranda: foto + judul di atas foto, bilah kemajuan berpersen, penggalang, tombol ajakan. */
  function kartuDonasiBeranda(x) {
    const t = Number(x.target) || 0, k = Number(x.terkumpul) || 0, pct = t ? Math.min(100, Math.round(k / t * 100)) : 0;
    const sisa = LN.sisaHari(x.batas_waktu);
    return '<a class="donasi-b" href="#/donasi/' + esc(x.id) + '"><span class="db-foto">' + (x.gambar ? LN.imgTag(x.gambar, x.judul, 720) : '<span class="ph-berita" data-warna="merah">' + ik('heart') + '</span>') +
      '<span class="db-lapis"></span>' + (sisa != null && sisa >= 0 ? '<span class="db-sisa' + (sisa <= 3 ? ' genting' : '') + '">' + ik('clock') + (sisa === 0 ? 'Hari terakhir' : sisa + ' hari lagi') + '</span>' : '') +
      '<b class="db-judul potong2">' + esc(x.judul) + '</b></span>' +
      '<span class="db-badan">' + (t ? '<span class="db-angka"><span><small>Terkumpul</small><b>' + LN.rp(k) + '</b></span><span class="db-pct">' + pct + '%</span></span><span class="dn-bar"><i style="width:' + pct + '%"></i></span><small class="muted">dari target ' + LN.rp(t) + '</small>'
        : (k ? '<span class="db-angka"><span><small>Terkumpul</small><b>' + LN.rp(k) + '</b></span></span>' : '<span class="muted kecil potong2">' + esc(x.ringkas || '') + '</span>')) +
      '<span class="db-kaki"><span class="db-oleh">' + avatar(x.oleh || { nama: x.penggalang }, 'kecil') + '<span class="potong">' + esc(x.penggalang || (x.oleh && x.oleh.nama) || 'Warga') + '</span></span><span class="db-ajak">' + ik('heart') + 'Bantu</span></span></span></a>';
  }
  function bukaPengumuman(id) {
    const p = D.pengumuman.find(x => x.id === id); if (!p) return UI.toast('Pengumuman sudah berakhir.', 'bad');
    UI.lembar({
      judul: 'Pengumuman', lebar: true,
      isi: (p.gambar ? '<div class="artikel-gambar-wadah">' + LN.fotoBingkai(p.gambar, p.judul, 1200, 'bebas') + '</div>' : '') +
        '<span class="umum-jenis besar" data-jenis="' + esc(p.jenis) + '">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + esc(NAMA_UMUM[p.jenis] || 'Umum') + '</span>' +
        '<h2 class="artikel-judul">' + esc(p.judul) + '</h2>' +
        '<p class="artikel-meta">' + ik('calendar') + 'Diterbitkan ' + esc(LN.tanggal(p.mulai || p.dibuat)) + (p.selesai ? ' · berlaku s.d. ' + esc(LN.tanggal(p.selesai)) : '') + '</p>' +
        '<div class="artikel">' + LN.htmlAman(p.isi) + '</div>' +
        '<div class="baris antara" style="margin-top:16px"><button class="btn-teks" data-act="bagikanUmum" data-id="' + esc(p.id) + '">' + ik('share') + ' Bagikan</button><span class="muted kecil">' + esc(LN.cfg.nama_app || 'Link Nabire') + '</span></div>'
    });
  }

  // ───────────────────── BERANDA ─────────────────────
  function halBeranda() {
    let bagian = [];
    try { bagian = JSON.parse(LN.cfg.bagian_beranda || '[]'); } catch (e) { }
    if (!bagian.length) bagian = ['cari', 'menu', 'darurat', 'pengumuman', 'terbaru', 'kategori', 'umkm', 'loker', 'ajakan'].map(k => ({ k: k, on: 1 }));
    if (!bagian.some(b => b.k === 'menu')) bagian.splice(bagian.findIndex(b => b.k === 'cari') + 1, 0, { k: 'menu', on: 1 });
    if (!bagian.some(b => b.k === 'donasi')) { const i = bagian.findIndex(b => b.k === 'darurat'); bagian.splice(i < 0 ? bagian.length : i + 1, 0, { k: 'donasi', on: 1 }); }
    const u = Api.user;
    const jam = Number(LN.wit().jam.slice(0, 2));
    const salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';
    const sapa = '<section class="sapa"><span class="sapa-tgl">' + ik('calendar') + esc(LN.tanggal(LN.wit().tgl)) + ' · WIT</span><h1>' + (u ? salam + ', ' + esc(u.nama.split(' ')[0]) + '!' : salam + '!') + '</h1><p>' + esc(LN.cfg.sambutan || '') + '</p>' +
      (bagian.some(b => b.k === 'cari' && b.on) ? '<a class="cari" href="#/cari" style="display:block">' + ik('search') + '<input readonly tabindex="-1" placeholder="Cari kontak, grup WA, produk, loker…" aria-label="Cari"></a>' : '') + '</section>';
    const BAG = {
      darurat: () => D.darurat.length ? '<section class="bagian">' + kepala('phone', 'Nomor darurat', D.darurat.length > 4 ? '#/direktori/darurat' : '', 'Semua nomor') + '<div class="darurat">' + D.darurat.slice(0, 4).map(tombolDarurat).join('') + '</div></section>' : '',
      pengumuman: () => D.pengumuman.length ? '<section class="bagian">' + kepala('megaphone', 'Pengumuman', '#/info/pengumuman') + '<div class="geser geser-umum">' + D.pengumuman.map((p, i) => kartuUmumBeranda(p, i)).join('') + '</div></section>' : '',
      kategori: () => {
        const ada = {}; D.links.forEach(l => { ada[l.kategori] = (ada[l.kategori] || 0) + 1; });
        const daftar = Object.keys(I.kat).filter(k => ada[k]);
        const k0 = st.katBeranda === 'semua' || ada[st.katBeranda] ? st.katBeranda : 'semua';
        const isi = (k0 === 'semua' ? D.links : D.links.filter(l => l.kategori === k0)).slice(0, 6);
        return '<section class="bagian" id="bagKategori">' + kepala('grid', 'Kategori', '#/direktori/' + (k0 === 'semua' ? '' : k0), 'Direktori') +
          '<div class="geser" role="tablist" aria-label="Kategori">' + ['semua'].concat(daftar).map(kd => {
            const k = kd === 'semua' ? { nama: 'Semua', ikon: 'grid' } : I.kat[kd];
            return '<button class="kat' + (kd === k0 ? ' aktif' : '') + '" role="tab" aria-selected="' + (kd === k0) + '" data-act="katBeranda" data-k="' + esc(kd) + '"><span class="bulat">' + ik(window.ik.ada(k.ikon) ? k.ikon : 'link') + '</span>' + esc(k.nama) + '</button>';
          }).join('') + '</div><div class="daftar dua" style="margin-top:12px">' + isi.map(itemLink).join('') + '</div>' +
          ((k0 === 'semua' ? D.links.length : ada[k0]) > 6 ? '<a class="btn btn-soft btn-blok" style="margin-top:10px" href="#/direktori/' + (k0 === 'semua' ? '' : esc(k0)) + '">Lihat semua (' + (k0 === 'semua' ? D.links.length : ada[k0]) + ')</a>' : '') + '</section>';
      },
      donasi: () => { const x = (D.donasi || []).filter(d => d.status !== 'selesai'); return donasiAktif() && x.length ? '<section class="bagian bagian-donasi"><div class="bagian-kepala"><h2 class="bagian-judul">' + ik('heart') + 'Donasi warga</h2><a class="lihat" href="#/donasi">Semua' + ik('chevr') + '</a></div><p class="bagian-sub">Ulurkan tangan untuk sesama warga Nabire</p><div class="geser">' + x.slice(0, 8).map(kartuDonasiBeranda).join('') + '<button class="donasi-ajak geser-item" data-act="galangDonasi">' + ik('plus') + '<b>Galang donasi</b><small>Ada warga yang butuh bantuan? Ajukan di sini.</small></button></div></section>' : ''; },
      menu: () => {
        const m = LN.Menu.daftar(LN.cfg).filter(x => x.on);
        if (donasiAktif() && !LN.Menu.daftar(LN.cfg).some(x => x.id === 'm-donasi' || x.tujuan === '#/donasi')) m.splice(Math.min(1, m.length), 0, { id: 'm-donasi', nama: 'Donasi', ikon: 'heart', warna: 'merah', jenis: 'halaman', tujuan: '#/donasi', on: 1 });
        if (!m.length) return '';
        const hal = []; for (let i = 0; i < m.length; i += 10) hal.push(m.slice(i, i + 10));
        return '<section class="bagian"><nav class="menu-geser" aria-label="Menu cepat">' + hal.map(h => '<div class="menu-ubin">' + h.map(ubinMenu).join('') + '</div>').join('') + '</nav>' +
          (hal.length > 1 ? '<div class="titik-galeri">' + hal.map((_, i) => '<i class="' + (i ? '' : 'aktif') + '"></i>').join('') + '</div>' : '') + '</section>';
      },
      terbaru: () => {
        const b = itemBerita().slice(0, 4);
        if (!b.length) return '';
        const batas = batasBaru();
        return '<section class="bagian">' + kepala('news', 'Berita terbaru', '#/info') + '<div class="daftar dua">' + b.map(x => kartuBeritaRingkas(x, batas)).join('') + '</div></section>';
      },
      umkm: () => {
        const p = (urutBawaan() === 'acak' ? LN.acak(D.produk, x => x.id) : D.produk).slice(0, 12);
        if (!p.length) return '';
        const kartu = p.map(kartuProduk).join('');
        return '<section class="bagian">' + kepala('store', 'Produk UMKM', '#/umkm') + '<div class="jalan" aria-label="Produk UMKM bergeser"><div class="jalan-trek">' + kartu + (p.length > 3 ? kartu.replace(/data-act="produk"/g, 'data-act="produk" tabindex="-1" aria-hidden="true"') : '') + '</div></div></section>';
      },
      loker: () => D.loker.length ? '<section class="bagian">' + kepala('briefcase', 'Info loker', '#/info/loker') + '<div class="daftar dua">' + D.loker.slice(0, 3).map(kartuLoker).join('') + '</div></section>' : '',
      ajakan: () => '<section class="bagian kartu pad tengah"><h2 style="font-size:18px">Punya grup WA, usaha, atau lapak?</h2><p class="muted" style="margin:6px 0 14px">Daftarkan gratis supaya warga Nabire mudah menemukan Anda.</p><a class="btn btn-primary" href="#/akun">' + ik('plus') + ' Daftarkan sekarang</a></section>'
    };
    return sapa + bagian.filter(b => b.on && BAG[b.k]).map(b => BAG[b.k]()).join('');
  }

  function ubinMenu(m) {
    const href = LN.Menu.href(m), luar = m.jenis === 'link';
    return '<a class="ubin-menu" data-warna="' + esc(m.warna || 'biru') + '" href="' + esc(href) + '"' + (luar && !/^tel:/.test(href) ? ' target="_blank" rel="noopener"' : '') + '><span class="ubin-ikon">' + LN.Menu.ikon(m) + '</span><span class="ubin-nama">' + esc(m.nama) + '</span></a>';
  }

  // ───────────────────── HALAMAN WEB (iframe dari menu) ─────────────────────
  function halWeb(id) {
    const m = LN.Menu.daftar(LN.cfg).find(x => x.id === id && x.jenis === 'web');
    if (!m) return kosong('globe', 'Halaman tidak ditemukan', 'Menu ini mungkin sudah dihapus admin.', '<a class="btn btn-soft" href="#/">Ke beranda</a>');
    const url = /^https:\/\//.test(m.tujuan) ? m.tujuan : '';
    return '<div class="web-bar"><span class="ubin-ikon kecil" data-warna="' + esc(m.warna || 'biru') + '">' + LN.Menu.ikon(m) + '</span><h1 class="potong">' + esc(m.nama) + '</h1>' +
      '<button class="btn-ikon" data-act="muatWeb" aria-label="Muat ulang">' + ik('refresh') + '</button><a class="btn-ikon" href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="Buka di browser">' + ik('external') + '</a></div>' +
      '<div class="web-bingkai"><div class="web-muat"><div class="putar"></div></div><iframe id="webFrame" src="' + esc(url) + '" title="' + esc(m.nama) + '" referrerpolicy="no-referrer-when-downgrade" allow="fullscreen; geolocation" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"></iframe></div>' +
      '<p class="web-catatan">' + ik('help') + '<span>Halaman kosong? Sebagian situs menolak dibuka di dalam aplikasi. <a href="' + esc(url) + '" target="_blank" rel="noopener">Buka di browser</a>.</span></p>';
  }

  // ───────────────────── BERITA (agregator RSS + kabar warga) ─────────────────────
  const WARNA_SUMBER = ['biru', 'hijau', 'oranye', 'ungu', 'teal', 'merah', 'kuning'];
  /** Gambar pengganti berita tanpa foto: ikon berita di latar warna sumber (seragam dengan yang berfoto). */
  function phBerita(sumber, kelas) { return '<span class="ph-berita ' + (kelas || '') + '" data-warna="' + warnaSumber(sumber || '') + '" aria-hidden="true">' + ik('news') + '</span>'; }
  function warnaSumber(nama) { let h = 0; String(nama).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return WARNA_SUMBER[h % WARNA_SUMBER.length]; }
  function itemBerita() {
    const sumber = {}; (D.sumber || []).forEach(x => { sumber[x.id] = x; });
    const lihat = {};
    const out = [];
    (D.rss || []).forEach(r => {
      const k = String(r.judul).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (lihat[k]) return; lihat[k] = 1;
      const s = sumber[r.sumber_id] || {};
      out.push({ id: r.id, judul: r.judul, link: r.link, terbit: r.terbit, gambar: r.gambar, gambar_asli: r.gambar_asli, ringkas: r.ringkas, kategori: r.kategori || s.kategori || 'Berita', sumber: s.nama || 'Sumber', sumber_id: r.sumber_id });
    });
    (D.berita || []).forEach(b => out.push({ id: b.id, judul: b.judul, internal: true, terbit: b.tayang_pada, gambar: b.gambar, ringkas: b.ringkas, kategori: 'Kabar Warga', sumber: LN.cfg.nama_app || 'Link Nabire', sumber_id: '_lokal' }));
    return out.sort((a, b) => String(b.terbit).localeCompare(String(a.terbit)));
  }
  function batasBaru() {
    if (!sb.baruBatas) sb.baruBatas = Math.max(S.get('beritaLihat', 0) || 0, Date.now() - 24 * 3600000);
    return sb.baruBatas;
  }
  const jamWit = iso => LN.wit(iso).jam;
  function labelHari(iso) {
    const t = LN.wit(iso).tgl, hari = LN.wit().tgl, kemarin = LN.wit(Date.now() - 864e5).tgl;
    if (t === hari) return 'Hari ini';
    if (t === kemarin) return 'Kemarin';
    return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][LN.wit(iso).hari] + ', ' + LN.tanggal(t);
  }
  function tautanBerita(x, isi, kelas) {
    return x.internal ? '<button class="' + kelas + '" data-act="berita" data-id="' + esc(x.id) + '">' + isi + '</button>'
      : '<a class="' + kelas + '" href="' + esc(amanUrl(x.link)) + '" target="_blank" rel="noopener noreferrer">' + isi + '</a>';
  }
  /** Data sumber berita (untuk ikon asli) dari id atau nama. */
  function dataSumber(id, nama) {
    if (id === '_lokal') return { nama: nama, ikon: LN.logo(LN.cfg) };
    return (D.sumber || []).find(s => s.id === id) || (D.sumber || []).find(s => s.nama === nama) || { nama: nama };
  }
  function chipSumber(x) { return '<span class="sumber-chip" data-warna="' + warnaSumber(x.sumber) + '">' + LN.ikonSumber(dataSumber(x.sumber_id, x.sumber), x.sumber) + '<span class="sc-nama">' + esc(x.sumber) + '</span></span>'; }
  function chipSumberNama(nama) { return '<span class="sumber-chip" data-warna="' + warnaSumber(nama) + '">' + LN.ikonSumber(dataSumber('', nama), nama) + '<span class="sc-nama">' + esc(nama) + '</span></span>'; }
  function kartuBeritaRingkas(x, batas) {
    const baru = Date.parse(x.terbit) > batas;
    return tautanBerita(x, (x.gambar ? LN.imgTag(x.gambar, '', 240, 'br-gambar', x.gambar_asli) : phBerita(x.sumber, 'br-gambar')) +
      '<span class="br-teks"><span class="br-meta">' + chipSumber(x) + (baru ? '<span class="lencana-baru">BARU</span>' : '') + '</span><b class="potong2">' + esc(x.judul) + '</b><span class="muted kecil">' + esc(LN.relatif(x.terbit)) + '</span></span>', 'berita-ringkas');
  }
  function halBerita() {
    const semua = itemBerita();
    const batas = batasBaru();
    const hitung = {}; semua.forEach(x => { hitung[x.kategori] = (hitung[x.kategori] || 0) + 1; });
    const kats = Object.keys(hitung).sort((a, b) => hitung[b] - hitung[a]).slice(0, 10);
    const sumberList = [{ id: '', nama: 'Semua sumber' }].concat(D.sumber || []).concat(D.berita.length ? [{ id: '_lokal', nama: LN.cfg.nama_app || 'Link Nabire' }] : []);
    const diperbarui = D.rss_diperbarui ? 'Diperbarui ' + LN.relatif(D.rss_diperbarui) : 'Belum ada pembaruan';
    return '<div class="berita-alat"><div class="cari polos">' + ik('search') + '<input id="cariBerita" type="search" placeholder="Cari judul berita…" value="' + esc(sb.q) + '" aria-label="Cari judul berita"></div>' +
      '<select class="input" data-act-ubah="sumberBerita" aria-label="Saring sumber">' + sumberList.map(x => '<option value="' + esc(x.id) + '"' + (sb.sumber === x.id ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select></div>' +
      '<div class="chips" style="margin:10px -16px 6px">' + [''].concat(kats).map(k => '<button class="chip' + (sb.kat === k ? ' aktif' : '') + '" data-act="katBerita" data-k="' + esc(k) + '">' + esc(k || 'Semua') + (k ? ' <span class="muted kecil">' + hitung[k] + '</span>' : '') + '</button>').join('') + '</div>' +
      '<div class="baris antara muted kecil" style="margin-bottom:8px"><span>' + ik('clock') + ' ' + esc(diperbarui) + ' · ' + (D.sumber || []).length + ' sumber</span><button class="btn-teks" data-act="segarBerita">' + ik('refresh') + ' Segarkan</button></div>' +
      '<div id="daftarBerita">' + daftarBerita(semua, batas) + '</div>';
  }
  function daftarBerita(semua, batas) {
    semua = semua || itemBerita(); batas = batas || batasBaru();
    const q = sb.q.trim().toLowerCase();
    const isi = semua.filter(x => (!sb.kat || x.kategori === sb.kat) && (!sb.sumber || x.sumber_id === sb.sumber) && (!q || x.judul.toLowerCase().indexOf(q) >= 0));
    if (!isi.length) return kosong('news', semua.length ? 'Tidak ada berita yang cocok' : 'Belum ada berita', semua.length ? 'Ubah kata kunci atau filter.' : 'Berita dari sumber lokal akan tampil otomatis setelah diambil sistem.');
    const tampil = isi.slice(0, sb.batas);
    let html = '';
    let mulai = 0;
    if (!q && !sb.kat && !sb.sumber) {
      const u = tampil.find(x => x.gambar) || tampil[0];
      mulai = 1; tampil.splice(tampil.indexOf(u), 1);
      html += tautanBerita(u, (u.gambar ? LN.imgTag(u.gambar, u.judul, 1280, '', u.gambar_asli) : '') +
        '<span class="utama-teks"><span class="br-meta">' + chipSumber(u) + (Date.parse(u.terbit) > batas ? '<span class="lencana-baru">BARU</span>' : '') + '</span><b>' + esc(u.judul) + '</b><span class="kecil">' + esc(LN.relatif(u.terbit)) + ' · ' + esc(u.kategori) + '</span></span>', 'berita-utama' + (u.gambar ? '' : ' tanpa-foto'));
    }
    let hariLalu = '';
    html += '<ol class="timeline">';
    tampil.forEach(x => {
      const hari = labelHari(x.terbit);
      if (hari !== hariLalu) { html += '<li class="tl-hari"><span>' + esc(hari) + '</span></li>'; hariLalu = hari; }
      const baru = Date.parse(x.terbit) > batas;
      html += '<li class="tl-item' + (baru ? ' baru' : '') + '"><time datetime="' + esc(x.terbit) + '">' + esc(jamWit(x.terbit)) + '</time>' +
        tautanBerita(x, '<span class="br-meta tl-meta">' + chipSumber(x) + (x.kategori ? '<span class="muted kecil tl-kat">· ' + esc(x.kategori) + '</span>' : '') + (baru ? '<span class="lencana-baru">BARU</span>' : '') + '</span>' +
          '<b class="tl-judul potong3">' + esc(x.judul) + '</b>' +
          (x.gambar ? LN.imgTag(x.gambar, '', 240, 'tl-gambar', x.gambar_asli) : phBerita(x.sumber, 'tl-gambar')) +
          (x.ringkas ? '<span class="tl-ring muted kecil potong2">' + esc(x.ringkas) + '</span>' : '') +
          '<span class="tl-buka">' + (x.internal ? 'Baca selengkapnya' : 'Baca di situs sumber') + ik(x.internal ? 'chevr' : 'external') + '</span>', 'tl-kartu') + '</li>';
    });
    html += '</ol>';
    if (isi.length > sb.batas + mulai - 1 && isi.length > sb.batas) html += '<button class="btn btn-soft btn-blok" style="margin-top:12px" data-act="muatBerita">Tampilkan lebih banyak (' + (isi.length - sb.batas) + ')</button>';
    return html;
  }

  // ───────────────────── LENGKAPI AKUN (wajib setelah daftar Google) ─────────────────────
  function halLengkapi() {
    const u = Api.user;
    const perluSandi = !u.punya_sandi;
    const hanyaSetuju = u.punya_sandi && u.wa && u.distrik && !u.setuju;
    return '<section class="lengkapi"><div class="lengkapi-kepala">' + avatar(u, 'besar') + '<div><span class="lencana">' + (hanyaSetuju ? 'Pembaruan syarat' : 'Langkah 2 dari 2') + '</span><h1>' + (hanyaSetuju ? 'Setujui syarat terbaru' : 'Lengkapi akun Anda') + '</h1><p class="muted">' + esc(u.email) + '</p></div></div>' +
      '<p class="muted" style="margin:12px 0 16px">' + (hanyaSetuju ? 'Syarat & Ketentuan diperbarui. Periksa data Anda lalu setujui untuk melanjutkan.' : 'Nomor HP dan kata sandi dipakai untuk masuk berikutnya tanpa Google. Nomor HP tidak ditampilkan publik.') + '</p>' +
      '<form class="kartu pad" data-lengkapi novalidate>' +
      '<label class="field"><span>Nama tampil</span><input name="nama" maxlength="80" value="' + esc(u.nama) + '" autocomplete="name" required></label>' +
      '<label class="field"><span>Nomor HP / WhatsApp</span><input name="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="0812xxxxxxx" value="' + esc(u.wa ? '0' + u.wa.slice(2) : '') + '" required></label>' +
      '<div class="baris" style="gap:12px;align-items:flex-start"><label class="field" style="flex:1"><span>Distrik</span><select name="distrik" required>' + opsiDistrik(u.distrik) + '</select></label>' +
      '<label class="field" style="flex:1"><span>Kelurahan</span><input name="kelurahan" maxlength="80" value="' + esc(u.kelurahan || '') + '" placeholder="Siriwini"></label></div>' +
      (perluSandi ? '<label class="field"><span>Buat kata sandi</span><span class="input-sandi"><input name="sandi" type="password" autocomplete="new-password" minlength="8" required><button type="button" class="btn-ikon" data-lihat aria-label="Tampilkan kata sandi">' + ik('eye') + '</button></span><small data-kekuatan>Minimal 8 karakter, berisi huruf dan angka.</small></label>' +
        '<label class="field"><span>Ulangi kata sandi</span><input name="ulang" type="password" autocomplete="new-password" required></label>' : '') +
      (u.setuju ? '' : LN.Legal.centang('setuju')) +
      '<button class="btn btn-primary btn-blok" type="submit">' + ik('check') + ' Simpan & mulai</button></form>' +
      '<button class="btn-teks btn-blok" style="margin-top:8px;color:var(--muted)" data-act="keluar">' + ik('logout') + ' Bukan akun Anda? Keluar</button></section>';
  }
  function nilaiSandi(s) {
    let n = 0; if (s.length >= 8) n++; if (s.length >= 12) n++; if (/[A-Za-z]/.test(s) && /\d/.test(s)) n++; if (/[^A-Za-z0-9]/.test(s)) n++;
    return n;
  }

  // ───────────────────── CARI ─────────────────────
  function halCari(q) {
    return '<div class="cari polos" style="margin-top:4px">' + ik('search') + '<input id="cariInput" type="search" enterkeyhint="search" value="' + esc(q) + '" placeholder="Cari kontak, grup WA, produk, loker, forum…" aria-label="Cari" autocomplete="off"></div><div id="hasilCari" style="margin-top:14px">' + hasilCari(q) + '</div>';
  }
  function hasilCari(q) {
    q = String(q || '').trim().toLowerCase();
    if (q.length < 2) return kosong('search', 'Ketik minimal 2 huruf', 'Contoh: kurir, damkar, noken, loker.');
    const cocok = (...x) => x.join(' ').toLowerCase().indexOf(q) >= 0;
    const g = [
      ['Nomor darurat', D.darurat.filter(d => cocok(d.nama, d.keterangan, d.nomor)).map(barisDarurat), 'darurat-daftar'],
      ['Kontak & link', D.links.filter(l => cocok(l.judul, l.deskripsi, kat(l.kategori).nama)).slice(0, 30).map(itemLink), 'daftar'],
      ['Produk UMKM', D.produk.filter(p => cocok(p.nama, p.kategori, p.deskripsi, (I.lapak[p.lapak_id] || {}).nama)).slice(0, 24).map(kartuProduk), 'grid-produk'],
      ['Lapak', D.lapak.filter(l => cocok(l.nama, l.deskripsi, l.distrik)).map(l => kartuLapak(l, true)), 'daftar dua'],
      ['Berita', D.berita.filter(b => cocok(b.judul, b.ringkas)).slice(0, 10).map(kartuBerita), 'daftar'],
      ['Loker', D.loker.filter(k => cocok(k.posisi, k.perusahaan, k.tempat, k.syarat)).map(kartuLoker), 'daftar'],
      ['Forum', D.topik.filter(t => cocok(t.judul, t.isi)).slice(0, 10).map(kartuTopik), 'daftar']
    ].filter(x => x[1].length);
    if (!g.length) return kosong('search', 'Tidak ada hasil untuk "' + q + '"', 'Coba kata lain atau lebih pendek.');
    return g.map(x => '<section class="bagian"><h2 class="bagian-judul" style="margin-bottom:10px">' + esc(x[0]) + ' <span class="lencana abu">' + x[1].length + '</span></h2><div class="' + x[2] + '">' + x[1].join('') + '</div></section>').join('');
  }
  document.addEventListener('input', LN.debounce(e => {
    if (e.target.id === 'cariInput') {
      const q = e.target.value;
      document.getElementById('hasilCari').innerHTML = hasilCari(q);
      try { history.replaceState(history.state, '', '#/cari/' + encodeURIComponent(q)); hashLama = location.hash; } catch (x) { }
    }
    if (e.target.name === 'sandi' && e.target.closest('[data-lengkapi]')) {
      const n = nilaiSandi(e.target.value), k = e.target.closest('form').querySelector('[data-kekuatan]');
      if (k) { k.textContent = ['Terlalu pendek', 'Lemah — tambahkan huruf & angka', 'Cukup', 'Kuat', 'Sangat kuat'][n] || ''; k.dataset.n = n; }
    }
    if (e.target.id === 'cariBerita') { sb.q = e.target.value; sb.batas = 30; const w = document.getElementById('daftarBerita'); if (w) w.innerHTML = daftarBerita(); }
    if (e.target.id === 'cariUmkm') { U.q = e.target.value; U.batas = 24; segarUmkm(); }
    if (e.target.id === 'cariDir') { st.qDir = e.target.value; st.batasDir = 20; const w = document.getElementById('daftarDir'); if (w) w.innerHTML = daftarDir(); }
  }, 180));

  // ───────────────────── DIREKTORI ─────────────────────
  function halDirektori() {
    const ada = {}; D.links.forEach(l => { ada[l.kategori] = (ada[l.kategori] || 0) + 1; });
    const chips = [['', 'Semua', D.links.length], ['darurat', 'Darurat', D.darurat.length]].concat(Object.keys(I.kat).filter(k => ada[k]).map(k => [k, I.kat[k].nama, ada[k]]));
    return '<h1 class="judul-hal">Direktori Nabire</h1><div class="cari polos">' + ik('search') + '<input id="cariDir" type="search" value="' + esc(st.qDir) + '" placeholder="Cari di direktori…" aria-label="Cari di direktori"></div>' +
      '<div class="chips" style="margin-top:12px">' + chips.map(c => '<a class="chip' + (st.katDir === c[0] ? ' aktif' : '') + '" href="#/direktori/' + esc(c[0]) + '">' + esc(c[1]) + ' <span class="muted kecil">' + c[2] + '</span></a>').join('') + '</div>' +
      '<div id="daftarDir" style="margin-top:12px">' + daftarDir() + '</div>' +
      '<div class="kartu pad tengah" style="margin-top:16px"><p class="muted">Ada nomor atau grup yang belum terdaftar?</p><button class="btn btn-soft" style="margin-top:10px" data-act="kirimLink">' + ik('plus') + ' Kirim link / kontak</button></div>';
  }
  function daftarDir() {
    if (st.katDir === 'darurat') return '<div class="banner bad" style="margin-bottom:12px">' + ik('alert') + '<span>Keadaan darurat? Tekan nomor untuk langsung menelepon. Bila nomor lokal tidak tersambung, hubungi <b>112</b>.</span></div><button class="btn btn-primary btn-blok bagi-darurat" style="margin-bottom:12px" data-act="bagiDarurat">' + ik('share') + ' Bagikan semua nomor sebagai gambar</button><div class="darurat-daftar">' + D.darurat.map(barisDarurat).join('') + '</div>';
    const q = st.qDir.trim().toLowerCase();
    const isi = D.links.filter(l => (!st.katDir || l.kategori === st.katDir) && (!q || (l.judul + ' ' + l.deskripsi).toLowerCase().indexOf(q) >= 0));
    if (!isi.length) return kosong('search', 'Tidak ditemukan', 'Coba kata lain atau pilih kategori Semua.');
    return '<div class="daftar dua">' + isi.slice(0, st.batasDir).map(itemLink).join('') + '</div>' +
      (isi.length > st.batasDir ? '<button class="btn btn-soft btn-blok" style="margin-top:12px" data-act="muatDir">Tampilkan lebih banyak (' + (isi.length - st.batasDir) + ')</button>' : '');
  }

  // ───────────────────── UMKM & LAPAK ─────────────────────
  function logoLapak(l, besar) {
    return l.logo ? '<img class="logo-lapak' + (besar ? ' besar' : '') + '" src="' + esc(LN.img(l.logo, 160)) + '" alt="" loading="lazy">' : '<span class="logo-lapak' + (besar ? ' besar' : '') + '">' + esc(LN.inisial(l.nama)) + '</span>';
  }
  function labelBuka(l) {
    const b = LN.statusBuka(l.jam_buka, l.jam_tutup);
    return b == null ? '' : '<span class="status-buka ' + (b ? 'buka' : 'tutup') + '">' + (b ? 'Buka' : 'Tutup') + ' · ' + esc(l.jam_buka) + '–' + esc(l.jam_tutup) + ' WIT</span>';
  }
  // Pasar UMKM: satu halaman dengan tab Produk | Lapak, cari, filter, urutkan, tampilan kotak/daftar
  const U = Object.assign({ tab: 'produk', q: '', kat: '', distrik: '', urut: '', min: '', maks: '', buka: false, tampil: 'kotak', batas: 24 }, { tampil: S.get('umkmTampil', 'kotak') });
  const urutBawaan = () => (LN.cfg && LN.cfg.umkm_urut === 'baru' ? 'baru' : 'acak');
  const URUT_PRODUK = [['acak', 'Acak (adil)'], ['baru', 'Terbaru'], ['murah', 'Harga termurah'], ['mahal', 'Harga termahal'], ['populer', 'Paling dilihat'], ['nama', 'Nama A–Z']];
  const URUT_LAPAK = [['acak', 'Acak (adil)'], ['baru', 'Terbaru'], ['nama', 'Nama A–Z'], ['produk', 'Produk terbanyak']];
  function kartuProdukBaris(p) {
    const l = I.lapak[p.lapak_id] || {};
    return '<button class="produk-baris" data-act="produk" data-id="' + esc(p.id) + '"><span class="pb-foto">' + (LN.imgTag(p.foto1, p.nama, 240) || ik('bag')) + (p.label ? '<span class="label" data-l="' + esc(p.label) + '">' + esc(p.label) + '</span>' : '') + '</span>' +
      '<span class="pb-teks"><span class="nama potong2">' + esc(p.nama) + '</span><span class="harga">' + LN.rp(p.harga) + '</span><span class="toko potong">' + ik('store') + esc(l.nama || '') + (l.distrik ? ' · ' + esc(l.distrik) : '') + '</span>' +
      '<span class="pb-kat">' + esc(p.kategori || '') + '</span></span></button>';
  }
  function kartuLapak(l, baris) {
    const prod = D.produk.filter(p => p.lapak_id === l.id);
    const kat = Array.from(new Set(prod.map(p => p.kategori).filter(Boolean))).slice(0, 3);
    return '<a class="lapak-kartu' + (baris ? ' baris-mode' : '') + '" href="#/lapak/' + esc(l.id) + '">' +
      '<span class="lk-kepala">' + logoLapak(l) + '<span class="lk-nama"><b class="potong">' + esc(l.nama) + '</b><span class="muted kecil potong">' + ik('map') + esc(l.distrik || '-') + '</span></span></span>' +
      (l.deskripsi ? '<span class="lk-des potong2">' + esc(l.deskripsi) + '</span>' : '') +
      (prod.length && !baris ? '<span class="lk-foto">' + prod.slice(0, 3).map(p => '<span>' + (LN.imgTag(p.foto1, '', 160) || ik('bag')) + '</span>').join('') + '</span>' : '') +
      '<span class="lk-kaki">' + (labelBuka(l) || '<span></span>') + '<span class="lencana abu">' + prod.length + ' produk</span></span>' +
      (kat.length ? '<span class="lk-tag">' + kat.map(k => '<span>' + esc(k) + '</span>').join('') + '</span>' : '') + '</a>';
  }
  function jumlahFilterUmkm() { return (U.kat ? 1 : 0) + (U.distrik ? 1 : 0) + (U.min || U.maks ? 1 : 0) + (U.buka ? 1 : 0) + (U.urut !== urutBawaan() ? 1 : 0); }
  function produkTersaring() {
    const q = U.q.trim().toLowerCase(), min = Number(U.min) || 0, maks = Number(U.maks) || 0;
    const isi = D.produk.filter(p => {
      const l = I.lapak[p.lapak_id] || {};
      if (U.kat && p.kategori !== U.kat) return false;
      if (U.distrik && l.distrik !== U.distrik) return false;
      if (min && p.harga < min) return false;
      if (maks && p.harga > maks) return false;
      if (U.buka && LN.statusBuka(l.jam_buka, l.jam_tutup) !== true) return false;
      return !q || (p.nama + ' ' + p.kategori + ' ' + p.deskripsi + ' ' + (l.nama || '')).toLowerCase().indexOf(q) >= 0;
    });
    if (U.urut === 'acak') return LN.acak(isi, p => p.id);
    const f = { murah: (a, b) => a.harga - b.harga, mahal: (a, b) => b.harga - a.harga, populer: (a, b) => (b.klik || 0) - (a.klik || 0), nama: (a, b) => String(a.nama).localeCompare(String(b.nama), 'id') }[U.urut];
    return f ? isi.slice().sort(f) : isi;
  }
  function lapakTersaring() {
    const q = U.q.trim().toLowerCase(), jml = {};
    D.produk.forEach(p => { jml[p.lapak_id] = (jml[p.lapak_id] || 0) + 1; });
    const isi = D.lapak.filter(l => (!U.distrik || l.distrik === U.distrik) && (!U.buka || LN.statusBuka(l.jam_buka, l.jam_tutup) === true) &&
      (!U.kat || D.produk.some(p => p.lapak_id === l.id && p.kategori === U.kat)) &&
      (!q || (l.nama + ' ' + l.deskripsi + ' ' + l.distrik + ' ' + D.produk.filter(p => p.lapak_id === l.id).map(p => p.nama).join(' ')).toLowerCase().indexOf(q) >= 0));
    if (U.urut === 'acak') return LN.acak(isi, l => l.id);
    if (U.urut === 'nama') return isi.slice().sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'));
    if (U.urut === 'produk') return isi.slice().sort((a, b) => (jml[b.id] || 0) - (jml[a.id] || 0));
    return isi;
  }
  function halUmkm(sub) {
    U.tab = sub === 'lapak' ? 'lapak' : 'produk';
    if (!U.urut) U.urut = urutBawaan();
    const ada = {}; D.produk.forEach(p => { ada[p.kategori] = (ada[p.kategori] || 0) + 1; });
    const kats = Object.keys(ada).sort((a, b) => ada[b] - ada[a]);
    const nf = jumlahFilterUmkm();
    return '<div class="kepala-hal"><h1 class="judul-hal">Pasar UMKM</h1><a class="btn-kepala lembut" href="#/akun">' + ik('store') + '<span>Buka lapak</span></a></div>' +
      '<div class="segmen" role="tablist">' + [['produk', 'Produk', D.produk.length, 'bag'], ['lapak', 'Lapak', D.lapak.length, 'store']].map(t => '<button role="tab" aria-selected="' + (U.tab === t[0]) + '" class="' + (U.tab === t[0] ? 'aktif' : '') + '" data-act="ke" data-h="#/umkm' + (t[0] === 'lapak' ? '/lapak' : '') + '">' + ik(t[3]) + t[1] + ' <span class="segmen-n">' + t[2] + '</span></button>').join('') + '</div>' +
      '<div class="umkm-alat"><div class="cari polos">' + ik('search') + '<input id="cariUmkm" type="search" enterkeyhint="search" value="' + esc(U.q) + '" placeholder="' + (U.tab === 'lapak' ? 'Cari lapak…' : 'Cari produk…') + '" aria-label="Cari di Pasar UMKM"></div>' +
      '<button class="btn-alat' + (nf ? ' aktif' : '') + '" data-act="filterUmkm" aria-label="Filter dan urutkan">' + ik('filter') + '<span>Filter</span>' + (nf ? '<i>' + nf + '</i>' : '') + '</button>' +
      '<button class="btn-alat ikon-saja" data-act="tampilUmkm" aria-label="' + (U.tampil === 'kotak' ? 'Tampilan daftar' : 'Tampilan kotak') + '" title="' + (U.tampil === 'kotak' ? 'Tampilan daftar' : 'Tampilan kotak') + '">' + ik(U.tampil === 'kotak' ? 'rows' : 'tiles') + '</button></div>' +
      (kats.length ? '<div class="chips" style="margin-bottom:8px">' + [''].concat(kats).map(k => '<button class="chip' + (U.kat === k ? ' aktif' : '') + '" data-act="katUmkm" data-k="' + esc(k) + '">' + esc(k || 'Semua kategori') + (k ? ' <span class="muted kecil">' + ada[k] + '</span>' : '') + '</button>').join('') + '</div>' : '') +
      '<div id="umkmHasil">' + hasilUmkm() + '</div>' +
      '<p class="muted kecil tengah" style="margin-top:18px">' + ik('shield') + ' Transaksi langsung dengan penjual lewat WhatsApp. Selalu cek produk & penjual sebelum membayar. <a href="#/legal/disclaimer">Disclaimer</a></p>';
  }
  function hasilUmkm() {
    const filterAktif = [];
    if (U.distrik) filterAktif.push(['distrik', U.distrik]);
    if (U.min || U.maks) filterAktif.push(['harga', (U.min ? LN.rp(U.min) : 'Rp 0') + ' – ' + (U.maks ? LN.rp(U.maks) : '∞')]);
    if (U.buka) filterAktif.push(['buka', 'Buka sekarang']);
    const urut = (U.tab === 'lapak' ? URUT_LAPAK : URUT_PRODUK).find(x => x[0] === U.urut) || URUT_PRODUK[0];
    const isi = U.tab === 'lapak' ? lapakTersaring() : produkTersaring();
    const info = '<div class="umkm-info"><span><b>' + isi.length + '</b> ' + (U.tab === 'lapak' ? 'lapak' : 'produk') + ' · ' + esc(urut[1]) + '</span>' +
      (filterAktif.length ? '<span class="filter-aktif">' + filterAktif.map(f => '<button class="chip kecil" data-act="hapusFilterUmkm" data-f="' + f[0] + '">' + esc(f[1]) + ik('x') + '</button>').join('') + '</span>' : '') + '</div>';
    if (!isi.length) return info + kosong(U.tab === 'lapak' ? 'store' : 'bag', U.tab === 'lapak' ? 'Lapak tidak ditemukan' : 'Produk tidak ditemukan', 'Ubah kata kunci atau filter.', jumlahFilterUmkm() || U.q ? '<button class="btn btn-soft" data-act="resetUmkm">' + ik('refresh') + ' Hapus semua filter</button>' : '');
    const tampil = isi.slice(0, U.batas);
    const lagi = isi.length > U.batas ? '<button class="btn btn-soft btn-blok" style="margin-top:14px" data-act="muatUmkm">Tampilkan lebih banyak (' + (isi.length - U.batas) + ')</button>' : '';
    if (U.tab === 'lapak') return info + '<div class="' + (U.tampil === 'kotak' ? 'grid-lapak' : 'daftar dua') + '">' + tampil.map(l => kartuLapak(l, U.tampil !== 'kotak')).join('') + '</div>' + lagi;
    return info + (U.tampil === 'kotak' ? '<div class="grid-produk">' + tampil.map(kartuProduk).join('') + '</div>' : '<div class="daftar dua">' + tampil.map(kartuProdukBaris).join('') + '</div>') + lagi;
  }
  function segarUmkm() { const w = document.getElementById('umkmHasil'); if (w) w.innerHTML = hasilUmkm(); }
  function bukaFilterUmkm() {
    let distrik = []; try { distrik = JSON.parse(LN.cfg.distrik || '[]'); } catch (e) { }
    const kats = Array.from(new Set(D.produk.map(p => p.kategori).filter(Boolean)));
    const urutan = U.tab === 'lapak' ? URUT_LAPAK : URUT_PRODUK;
    const L = UI.lembar({
      judul: 'Filter & urutkan',
      isi: '<form data-filter-umkm>' +
        '<div class="field"><span>Urutkan</span><div class="pilih-chip">' + urutan.map(u => '<label class="chip"><input type="radio" name="urut" value="' + u[0] + '"' + (U.urut === u[0] ? ' checked' : '') + '>' + esc(u[1]) + '</label>').join('') + '</div></div>' +
        '<div class="field"><span>Kategori produk</span><div class="pilih-chip"><label class="chip"><input type="radio" name="kat" value=""' + (!U.kat ? ' checked' : '') + '>Semua</label>' + kats.map(k => '<label class="chip"><input type="radio" name="kat" value="' + esc(k) + '"' + (U.kat === k ? ' checked' : '') + '>' + esc(k) + '</label>').join('') + '</div></div>' +
        '<label class="field"><span>Distrik</span><select name="distrik"><option value="">Semua distrik</option>' + distrik.map(d => '<option' + (d === U.distrik ? ' selected' : '') + '>' + esc(d) + '</option>').join('') + '</select></label>' +
        (U.tab === 'produk' ? '<div class="field"><span>Rentang harga (Rp)</span><div class="baris" style="gap:10px"><input name="min" inputmode="numeric" placeholder="Terendah" value="' + esc(U.min) + '" aria-label="Harga terendah"><span class="muted">–</span><input name="maks" inputmode="numeric" placeholder="Tertinggi" value="' + esc(U.maks) + '" aria-label="Harga tertinggi"></div></div>' : '') +
        '<label class="saklar"><span><b style="color:var(--ink)">Hanya yang buka sekarang</b><br><small class="muted">Berdasarkan jam buka lapak (WIT)</small></span><input type="checkbox" name="buka"' + (U.buka ? ' checked' : '') + '></label></form>',
      kaki: '<button type="button" class="btn btn-soft" data-reset>Reset</button><button type="button" class="btn btn-primary" data-terap>' + ik('check') + ' Terapkan</button>'
    });
    const f = L.querySelector('form');
    L.querySelector('[data-reset]').onclick = () => { Object.assign(U, { kat: '', distrik: '', urut: urutBawaan(), min: '', maks: '', buka: false, batas: 24 }); UI.tutup(); render(true); };
    L.querySelector('[data-terap]').onclick = () => {
      const angka = v => String(v || '').replace(/[^\d]/g, '');
      Object.assign(U, { urut: (f.querySelector('[name=urut]:checked') || {}).value || urutBawaan(), kat: (f.querySelector('[name=kat]:checked') || {}).value || '', distrik: f.distrik.value, min: f.min ? angka(f.min.value) : '', maks: f.maks ? angka(f.maks.value) : '', buka: f.buka.checked, batas: 24 });
      UI.tutup(); render(true);
    };
  }
  function halLapak(id) {
    const l = I.lapak[id];
    if (!l) return kosong('store', 'Lapak tidak ditemukan', 'Mungkin sudah ditutup pemiliknya.', '<a class="btn btn-soft" href="#/umkm">Ke Pasar UMKM</a>');
    const p = D.produk.filter(x => x.lapak_id === id);
    return '<a class="btn-teks" href="#/umkm" style="display:inline-flex;align-items:center;gap:4px;margin-left:-10px">' + ik('chevl') + 'Pasar UMKM</a>' +
      '<section class="kartu pad" style="margin-top:4px"><div class="profil">' + logoLapak(l, true) + '<div style="min-width:0"><h1 style="font-size:20px">' + esc(l.nama) + '</h1><p class="muted kecil">' + esc(l.distrik) + (l.alamat ? ' · ' + esc(l.alamat) : '') + '</p>' + labelBuka(l) + '</div></div>' +
      (l.deskripsi ? '<p style="margin-top:12px">' + esc(l.deskripsi) + '</p>' : '') +
      '<div class="aksi-baris"><a class="btn btn-wa" href="' + esc(LN.waUrl(l.wa, 'Halo ' + l.nama + ', saya lihat lapak Anda di ' + (LN.cfg.nama_app || 'Link Nabire') + '.')) + '" target="_blank" rel="noopener">' + ik('whatsapp') + ' Chat WA</a>' +
      '<button class="btn btn-soft" data-act="bagikanLapak" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-ikon" data-act="lapor" data-jenis="lapak" data-id="' + esc(id) + '" aria-label="Laporkan lapak">' + ik('flag') + '</button></div></section>' +
      '<section class="bagian">' + kepala('bag', p.length + ' produk') + (p.length ? '<div class="grid-produk">' + p.map(kartuProduk).join('') + '</div>' : kosong('bag', 'Belum ada produk', '')) + '</section>' +
      '<p class="catatan-aman">' + ik('shield') + '<span>Lapak dikelola langsung oleh pemiliknya. Pesanan, pembayaran, dan pengantaran disepakati dengan penjual. <a href="#/legal/disclaimer">Disclaimer</a></span></p>';
  }
  function bukaProduk(id) {
    const p = I.produk[id]; if (!p) return UI.toast('Produk sudah tidak tersedia.', 'bad');
    const l = I.lapak[p.lapak_id] || {};
    Api.klik('produk', id);
    const foto = [p.foto1, p.foto2, p.foto3].filter(Boolean);
    const L = UI.lembar({
      judul: p.nama,
      isi: (foto.length ? '<div class="galeri" data-galeri>' + foto.map(f => LN.imgTag(f, p.nama, 900)).join('') + '</div>' + (foto.length > 1 ? '<div class="titik-galeri">' + foto.map((_, i) => '<i class="' + (i ? '' : 'aktif') + '"></i>').join('') + '</div>' : '') : '') +
        '<div style="margin-top:14px"><span class="lencana abu">' + esc(p.kategori) + '</span>' + (p.label ? ' <span class="lencana bad">' + esc(p.label) + '</span>' : '') + '<div style="font-size:24px;font-weight:800;color:var(--accent-text);margin-top:8px">' + LN.rp(p.harga) + '</div>' +
        (p.deskripsi ? '<p style="margin-top:8px;white-space:pre-line">' + esc(p.deskripsi) + '</p>' : '') + '</div>' +
        '<a class="item" style="margin-top:16px" href="#/lapak/' + esc(l.id) + '" data-act="keLapak">' + logoLapak(l) + '<span class="item-teks"><span class="item-judul">' + esc(l.nama || '') + '</span><span class="item-sub">' + esc(l.distrik || '') + '</span>' + labelBuka(l) + '</span>' + ik('chevr') + '</a>' +
        '<div class="baris antara" style="margin-top:12px"><button class="btn-teks" data-act="bagikanProduk" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-teks" style="color:var(--muted)" data-act="lapor" data-jenis="produk" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan</button></div>' +
        '<p class="catatan-aman">' + ik('shield') + '<span>Transaksi langsung dengan penjual. ' + esc(LN.cfg.nama_app || 'Link Nabire') + ' tidak menerima pembayaran dan tidak menjamin transaksi. Jangan transfer sebelum yakin. <a href="#/legal/disclaimer" data-legal="disclaimer">Disclaimer</a></span></p>',
      kaki: '<button class="btn btn-soft" data-act="tambahKeranjang" data-id="' + esc(id) + '">' + ik('cart') + ' Keranjang</button><a class="btn btn-wa" target="_blank" rel="noopener" href="' + esc(LN.waUrl(l.wa, pesanWa(l, [{ p: p, n: 1 }]))) + '">' + ik('whatsapp') + ' Pesan via WA</a>'
    });
    const g = L.querySelector('[data-galeri]');
    if (g) g.addEventListener('scroll', LN.debounce(() => { const i = Math.round(g.scrollLeft / g.clientWidth); LN.$$('.titik-galeri i', L).forEach((t, j) => t.classList.toggle('aktif', i === j)); }, 60));
  }
  function pesanWa(l, baris) {
    const u = Api.user;
    let total = 0;
    const isi = baris.map((b, i) => { const sub = (Number(b.p.harga) || 0) * b.n; total += sub; return (i + 1) + '. ' + b.p.nama + ' x' + b.n + ' = ' + LN.rp(sub); }).join('\n');
    return String(LN.cfg.pesan_wa_produk || 'Halo {lapak}, saya mau pesan:').replace('{lapak}', l.nama || '') + '\n\n' + isi + '\n\nTotal: ' + LN.rp(total) +
      (u ? '\n\nNama: ' + u.nama + (u.distrik ? '\nDistrik: ' + u.distrik + (u.kelurahan ? ', ' + u.kelurahan : '') : '') : '') + '\n\n(dikirim dari ' + (LN.cfg.nama_app || 'Link Nabire') + ')';
  }

  // keranjang: { idProduk: jumlah }
  const Keranjang = {
    isi: () => S.get('keranjang', {}),
    simpan(k) { S.set('keranjang', k); perbaruiFab(); },
    tambah(id) { const k = this.isi(); k[id] = Math.min(99, (k[id] || 0) + 1); this.simpan(k); },
    ubah(id, d) { const k = this.isi(); k[id] = (k[id] || 0) + d; if (k[id] <= 0) delete k[id]; this.simpan(k); },
    hapusLapak(lid) { const k = this.isi(); Object.keys(k).forEach(id => { const p = I.produk[id]; if (!p || p.lapak_id === lid) delete k[id]; }); this.simpan(k); },
    jumlah() { const k = this.isi(); return Object.keys(k).filter(id => I.produk[id]).reduce((a, id) => a + k[id], 0); }
  };
  function perbaruiFab() {
    const f = document.getElementById('fab'); if (!f || !D) return;
    const n = Keranjang.jumlah();
    f.hidden = !n;
    f.innerHTML = ik('cart') + 'Keranjang <span class="jml">' + n + '</span>';
  }
  function bukaKeranjang() {
    const k = Keranjang.isi();
    const per = {};
    Object.keys(k).forEach(id => { const p = I.produk[id]; if (p) (per[p.lapak_id] = per[p.lapak_id] || []).push({ p: p, n: k[id] }); });
    const html = Object.keys(per).length ? Object.keys(per).map(lid => {
      const l = I.lapak[lid] || {}; const total = per[lid].reduce((a, b) => a + b.p.harga * b.n, 0);
      return '<section class="kartu pad" style="margin-bottom:12px"><div class="baris antara"><b style="color:var(--ink)">' + esc(l.nama) + '</b>' + labelBuka(l) + '</div>' +
        per[lid].map(b => '<div class="baris-keranjang">' + (LN.imgTag(b.p.foto1, '', 120) || '<span class="logo-lapak">' + ik('bag') + '</span>') + '<div style="flex:1;min-width:0"><div class="potong tebal" style="color:var(--ink)">' + esc(b.p.nama) + '</div><div class="muted kecil">' + LN.rp(b.p.harga) + '</div></div>' +
          '<div class="qty"><button data-qty="-1" data-id="' + esc(b.p.id) + '" aria-label="Kurangi">−</button><span>' + b.n + '</span><button data-qty="1" data-id="' + esc(b.p.id) + '" aria-label="Tambah">+</button></div></div>').join('') +
        '<div class="baris antara" style="margin-top:12px"><span class="muted">Total</span><b style="font-size:18px;color:var(--ink)">' + LN.rp(total) + '</b></div>' +
        '<a class="btn btn-wa btn-blok" style="margin-top:12px" target="_blank" rel="noopener" data-kirim-lapak="' + esc(lid) + '" href="' + esc(LN.waUrl(l.wa, pesanWa(l, per[lid]))) + '">' + ik('whatsapp') + ' Pesan ke ' + esc(l.nama) + '</a></section>';
    }).join('') + '<p class="muted kecil tengah">Pesanan dikirim lewat WhatsApp langsung ke penjual. Pembayaran & antar disepakati dengan penjual.</p>' : kosong('cart', 'Keranjang kosong', 'Tambahkan produk dari Pasar UMKM.');
    const L = UI.lembar({ judul: 'Keranjang', isi: html });
    L.addEventListener('click', e => {
      const q = e.target.closest('[data-qty]');
      if (q) { Keranjang.ubah(q.dataset.id, Number(q.dataset.qty)); UI.tutup(); setTimeout(bukaKeranjang, 340); }
      const kirim = e.target.closest('[data-kirim-lapak]');
      if (kirim) setTimeout(async () => { if (await UI.konfirmasi({ judul: 'Pesanan sudah dikirim?', isi: 'Kosongkan produk dari lapak ini di keranjang?', ya: 'Ya, kosongkan' })) { Keranjang.hapusLapak(kirim.dataset.kirimLapak); UI.tutup(); } }, 800);
    });
  }

  // ───────────────────── INFO ─────────────────────
  function halInfo() {
    const tab = st.infoTab;
    const r = peringkat();
    const tombol = r >= 2 ? (tab === 'berita' ? '<button class="btn-kepala" data-act="kirimBerita">' + ik('plus') + '<span>Kirim berita</span></button>' : tab === 'loker' ? '<button class="btn-kepala" data-act="kirimLoker">' + ik('plus') + '<span>Kirim loker</span></button>' : '') : '';
    let isi;
    if (tab === 'loker') isi = D.loker.length ? '<div class="daftar dua">' + D.loker.map(kartuLoker).join('') + '</div>' : kosong('briefcase', 'Belum ada lowongan', 'Info loker yang disetujui admin tampil di sini.');
    else if (tab === 'pengumuman') isi = D.pengumuman.length ? '<div class="umum-daftar">' + D.pengumuman.map(p => kartuUmum(p, false)).join('') + '</div>' : kosong('megaphone', 'Tidak ada pengumuman', 'Pengumuman penting dari admin tampil di sini.');
    else isi = halBerita();
    return '<div class="kepala-hal"><h1 class="judul-hal">Info Nabire</h1>' + tombol + '</div>' +
      '<div class="segmen" role="tablist">' + [['berita', 'Berita'], ['loker', 'Loker'], ['pengumuman', 'Pengumuman']].map(t => '<button role="tab" aria-selected="' + (tab === t[0]) + '" class="' + (tab === t[0] ? 'aktif' : '') + '" data-act="ke" data-h="#/info/' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' + isi +
      (r === 1 && tab !== 'pengumuman' ? '<p class="muted kecil tengah" style="margin-top:16px">Ingin mengirim berita atau loker? Hubungi admin agar akun Anda dijadikan kontributor.</p>' : '');
  }
  function bukaBerita(id) {
    const b = D.berita.find(x => x.id === id); if (!b) return;
    UI.lembar({
      judul: 'Berita', lebar: true,
      isi: (b.gambar ? '<div class="artikel-gambar-wadah">' + LN.fotoBingkai(b.gambar, b.judul, 1200, 'bebas') + '</div>' : '') + '<h2 style="font-size:21px">' + esc(b.judul) + '</h2>' +
        '<div class="penulis" style="margin:10px 0 14px">' + avatar(b.penulis, 'kecil') + '<b>' + esc(b.penulis.nama) + '</b> · ' + esc(LN.tanggal(b.tayang_pada)) + '</div>' +
        '<div class="artikel">' + String(b.isi || '').split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('') + '</div>' +
        (b.sumber_url ? '<a class="btn btn-soft" style="margin-top:16px" href="' + esc(amanUrl(b.sumber_url)) + '" target="_blank" rel="noopener">' + ik('external') + ' Baca sumber asli</a>' : '') +
        '<div class="baris antara" style="margin-top:12px"><button class="btn-teks" data-act="bagikanBerita" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-teks" style="color:var(--muted)" data-act="lapor" data-jenis="berita" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan</button></div>'
    });
  }
  function bukaLoker(id) {
    const k = D.loker.find(x => x.id === id); if (!k) return;
    UI.lembar({
      judul: 'Lowongan kerja', lebar: true,
      isi: (k.gambar ? '<div class="artikel-gambar-wadah">' + LN.fotoBingkai(k.gambar, k.posisi, 1200, 'bebas') + '</div>' : '') +
        '<h2 class="artikel-judul">' + esc(k.posisi) + '</h2><p class="muted" style="font-weight:600">' + esc(k.perusahaan || '') + '</p>' +
        '<div class="loker-info"><span>' + ik('map') + esc(k.tempat || 'Nabire') + '</span>' + (k.gaji ? '<span>' + ik('tag') + esc(k.gaji) + '</span>' : '') + '<span>' + ik('calendar') + 'Batas ' + esc(LN.tanggal(k.batas_waktu)) + '</span></div>' +
        '<h3 class="sub-judul">Syarat & keterangan</h3><div class="artikel">' + (LN.htmlAman(k.syarat) || '<p>-</p>') + '</div>' +
        '<div class="banner warn" style="margin-top:14px">' + ik('alert') + '<span>Hati-hati penipuan: lowongan resmi tidak meminta biaya pendaftaran.</span></div>' +
        '<button class="btn-teks" style="color:var(--muted);margin-top:8px" data-act="lapor" data-jenis="loker" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan loker ini</button><button class="btn-teks" style="margin-top:8px" data-act="bagikanLoker" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button>',
      kaki: '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + esc(LN.waUrl(k.wa, 'Halo, saya ingin melamar posisi ' + k.posisi + (k.perusahaan ? ' di ' + k.perusahaan : '') + ' yang saya lihat di ' + (LN.cfg.nama_app || 'Link Nabire') + '.')) + '">' + ik('whatsapp') + ' Lamar via WA</a>'
    });
  }

  // ───────────────────── FORUM (gaya linimasa: postingan, suka, bahas berita) ─────────────────────
  /** Status suka milik warga ini (disimpan juga di HP agar ikon langsung menyala). */
  const Suka = {
    set: new Set(S.get('sukaSaya', [])), dimuat: false,
    async muat() {
      if (!Api.user || this.dimuat) return; this.dimuat = true;
      const r = await Api.post('sukaSaya', {});
      if (r.ok) { this.set = new Set(r.data.topik || []); S.set('sukaSaya', Array.from(this.set)); this.tandai(); }
    },
    bersih() { this.set = new Set(); this.dimuat = false; S.del('sukaSaya'); },
    ada(id) { return this.set.has(id); },
    tandai() { LN.$$('[data-act="suka"]').forEach(b => { const on = this.set.has(b.dataset.id); b.classList.toggle('aktif', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); },
    jumlah(id, n) {
      LN.$$('[data-act="suka"][data-id="' + id + '"] .n').forEach(x => { x.textContent = n > 0 ? n : ''; });
      const t = D.topik.find(x => x.id === id); if (t) t.jml_suka = n;
    },
    async tekan(el) {
      if (!butuhLogin('Masuk untuk menyukai postingan.')) return;
      const id = el.dataset.id, on = !this.set.has(id);
      const t = D.topik.find(x => x.id === id), awal = t ? Number(t.jml_suka) || 0 : Number((el.querySelector('.n') || {}).textContent) || 0;
      if (on) this.set.add(id); else this.set.delete(id);
      this.tandai(); this.jumlah(id, Math.max(0, awal + (on ? 1 : -1)));
      if (on) { el.classList.remove('denyut'); void el.offsetWidth; el.classList.add('denyut'); }
      const r = await Api.post('suka', { id: id });
      if (!r.ok) { if (on) this.set.delete(id); else this.set.add(id); this.tandai(); this.jumlah(id, awal); return UI.toast(r.pesan, 'bad'); }
      if (r.data.topik_id !== id) {   // berita "maya" kini jadi topik nyata
        this.set.delete(id); this.set.add(r.data.topik_id);
        LN.$$('[data-id="' + id + '"]').forEach(x => { x.dataset.id = r.data.topik_id; });
        if (location.hash === '#/forum/' + id) { try { history.replaceState(history.state, '', '#/forum/' + r.data.topik_id); hashLama = location.hash; } catch (x) { } }
        Api.get({ aksi: 'public' }).then(p => { if (p.ok) { LN.cachePub.simpan(p.data); pakai(p.data); } });
      }
      if (r.data.suka) this.set.add(r.data.topik_id); else this.set.delete(r.data.topik_id);
      S.set('sukaSaya', Array.from(this.set)); this.tandai(); this.jumlah(r.data.topik_id, r.data.jml);
    }
  };
  function tombolSuka(t) {
    const on = Suka.ada(t.id), n = Number(t.jml_suka) || 0;
    return '<button class="pos-aksi suka' + (on ? ' aktif' : '') + '" data-act="suka" data-id="' + esc(t.id) + '" aria-pressed="' + on + '" aria-label="Suka">' + ik('jempol') + '<span class="n">' + (n || '') + '</span></button>';
  }
  function barisAksiPos(t, detail) {
    const n = t.jml_komentar || 0;
    return '<div class="pos-aksi-baris">' + tombolSuka(t) +
      (detail ? '<button class="pos-aksi" data-act="fokusKomentar">' + ik('chat') + '<span class="n">' + (n || '') + '</span></button>' : '<a class="pos-aksi" href="#/forum/' + esc(t.id) + '" aria-label="Komentar">' + ik('chat') + '<span class="n">' + (n || '') + '</span></a>') +
      '<button class="pos-aksi" data-act="bagikanTopik" data-id="' + esc(t.id) + '" aria-label="Bagikan">' + ik('share') + '</button></div>';
  }
  function namaPenulis(p) {
    return '<b class="potong">' + esc(p.nama) + '</b>' + (p.admin ? ik('centang', 'pos-centang') : '');
  }
  /** Isi postingan: judul (bila beda dari kalimat pertama) + teks; dipotong di linimasa. */
  function teksPos(t, penuh) {
    const isi = String(t.isi || ''), judul = String(t.judul || '').replace(/…$/, '');
    const adaJudul = judul && isi.replace(/\s+/g, ' ').indexOf(judul.replace(/\s+/g, ' ')) !== 0;
    const panjang = isi.length > 280 || isi.split('\n').length > 6;
    return (adaJudul ? '<b class="pos-judul">' + esc(t.judul) + '</b>' : '') +
      (isi ? '<p class="pos-teks' + (penuh ? '' : ' potong5') + '">' + tautkan(esc(isi)) + '</p>' : '') +
      (!penuh && panjang ? '<a class="pos-lagi" href="#/forum/' + esc(t.id) + '">Selengkapnya</a>' : '');
  }
  function kartuPos(t) {
    if (t.kategori === 'berita') return kartuBeritaForum(t);
    const kt = (I.katForum.find(k => k.kode === t.kategori) || {}).nama || t.kategori;
    return '<article class="pos" data-pos="' + esc(t.id) + '"><header class="pos-kepala">' + avatar(t.penulis) +
      '<span class="pos-siapa"><span class="pos-nama">' + namaPenulis(t.penulis) + '</span><span class="pos-meta">' + (t.penulis.distrik ? esc(t.penulis.distrik) + ' · ' : '') + esc(LN.relatif(t.dibuat)) + ' · <a href="#/forum" data-act="katForum" data-k="' + esc(t.kategori) + '">' + esc(kt) + '</a></span></span>' +
      '<button class="btn-ikon" data-act="menuPos" data-id="' + esc(t.id) + '" aria-label="Pilihan postingan">' + ik('more') + '</button></header>' +
      '<a class="pos-badan" href="#/forum/' + esc(t.id) + '">' + teksPos(t) + '</a>' +
      (t.gambar ? '<div class="pos-foto">' + LN.fotoBingkai(t.gambar, '', 900, 'kartu', '', true) + '</div>' : '') +
      barisAksiPos(t) + '</article>';
  }
  /** Berita di forum: judul kiri, gambar kecil kanan, ikon sumber · tanggal, aksi. */
  function kartuBeritaForum(t) {
    return '<article class="pos pos-berita"><a class="pb-isi" href="#/forum/' + esc(t.id) + '"><span class="pb-teks">' +
      '<span class="pos-meta">' + chipSumberNama(t.sumber || t.penulis.nama) + '<span>· ' + esc(LN.relatif(t.dibuat)) + '</span></span>' +
      '<b class="potong3">' + esc(t.judul) + '</b></span>' +
      '<span class="pb-foto">' + (t.gambar ? LN.imgTag(t.gambar, '', 240) : phBerita(t.sumber || t.penulis.nama)) + '</span></a>' + barisAksiPos(t) + '</article>';
  }
  /** Kartu berita geser (bagian "Bahas berita hari ini"). */
  function kartuTopikBerita(t) {
    const n = t.jml_komentar || 0;
    return '<a class="topik topik-berita geser-item" href="#/forum/' + esc(t.id) + '">' +
      (t.gambar ? LN.imgTag(t.gambar, '', 480, 'tb-foto') : phBerita(t.sumber || t.penulis.nama, 'tb-foto')) +
      '<span class="tb-teks"><span class="br-meta">' + chipSumberNama(t.sumber || t.penulis.nama) + '<span class="muted kecil">' + esc(LN.relatif(t.dibuat)) + '</span></span>' +
      '<b class="potong2">' + esc(t.judul) + '</b>' +
      '<span class="tb-aksi">' + ik('chat') + (n ? n + ' komentar' : 'Mulai diskusi') + '</span></span></a>';
  }
  const kartuTopik = kartuPos;
  function halForum() {
    const jam = Number(LN.cfg.forum_berita_jam) || 24;
    const berita = D.topik.filter(t => t.kategori === 'berita');
    const beritaBaru = berita.filter(t => Date.parse(t.dibuat) > Date.now() - jam * 3600000);
    const tab = st.tabForum || 'baru', k = st.katForum;
    let isi;
    if (tab === 'berita') isi = berita.slice().sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));
    else {
      isi = D.topik.filter(t => t.kategori !== 'berita' || t.jml_komentar > 0 || t.jml_suka > 0).filter(t => !k || t.kategori === k);
      if (tab === 'populer') { const batas = Date.now() - 30 * 864e5; isi = isi.filter(t => Date.parse(t.terakhir || t.dibuat) > batas && ((t.jml_suka || 0) + (t.jml_komentar || 0)) > 0).sort((a, b) => ((b.jml_suka || 0) * 2 + (b.jml_komentar || 0) * 3) - ((a.jml_suka || 0) * 2 + (a.jml_komentar || 0) * 3)); }
      else isi.sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));
    }
    const u = Api.user;
    const tabs = [['baru', 'Terbaru'], ['populer', 'Populer']].concat(berita.length ? [['berita', 'Berita']] : []);
    return '<div class="forum"><div class="kepala-hal"><h1 class="judul-hal">Forum Warga</h1><a class="btn-kepala" href="#/forum/baru">' + ik('pena') + '<span>Posting</span></a></div>' +
      '<a class="pos-ajak" href="#/forum/baru">' + (u ? avatar(u) : '<span class="avatar">' + ik('user') + '</span>') + '<span>Apa yang ingin kamu bahas hari ini?</span>' + ik('image') + '</a>' +
      '<div class="tab-garis" role="tablist">' + tabs.map(x => '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'aktif' : '') + '" data-act="tabForum" data-t="' + x[0] + '">' + esc(x[1]) + (x[0] === 'berita' && beritaBaru.length ? ' <i>' + beritaBaru.length + '</i>' : '') + '</button>').join('') + '</div>' +
      (tab !== 'berita' && I.katForum.length ? '<div class="chips kecil-chip" style="margin:10px 0 2px">' + [{ nama: 'Semua', kode: '' }].concat(I.katForum.filter(x => x.kode !== 'berita')).map(c => '<button class="chip' + (k === c.kode ? ' aktif' : '') + '" data-act="katForum" data-k="' + esc(c.kode) + '">' + esc(c.nama) + '</button>').join('') + '</div>' : '') +
      (tab === 'baru' && !k && beritaBaru.length ? '<section class="bagian" style="margin-top:10px">' + kepalaForumBerita(beritaBaru.length) + '<div class="geser">' + beritaBaru.slice(0, 12).map(t => kartuTopikBerita(t)).join('') + '</div></section>' : '') +
      (tab === 'berita' ? '<p class="muted kecil" style="margin:10px 0 2px">' + ik('clock') + ' Berita ' + jam + ' jam terakhir muncul otomatis. Berita yang sudah dibahas tetap tersimpan.</p>' : '') +
      (isi.length ? '<div class="linimasa">' + isi.map(kartuPos).join('') + '</div>'
        : kosong(tab === 'berita' ? 'news' : 'chat', tab === 'berita' ? 'Belum ada berita baru' : tab === 'populer' ? 'Belum ada postingan populer' : 'Belum ada postingan', tab === 'berita' ? 'Berita dari sumber lokal akan muncul otomatis.' : 'Jadilah yang pertama membuka obrolan.', '<a class="btn btn-primary" href="#/forum/baru">' + ik('pena') + ' Buat postingan</a>')) +
      '<p class="muted kecil tengah" style="margin-top:16px">Jaga sopan santun. Isi yang melanggar bisa dilaporkan dan dihapus admin.</p></div>';
  }
  function kepalaForumBerita(n) {
    return '<div class="bagian-kepala"><h2 class="bagian-judul">' + ik('news') + 'Bahas berita hari ini <span class="lencana abu">' + n + '</span></h2><button class="lihat" data-act="tabForum" data-t="berita">Semua' + ik('chevr') + '</button></div>';
  }
  // ---- halaman Buat Postingan (layar penuh) ----
  function halPosBaru() {
    const u = Api.user;
    if (!u) return '<section class="tulis-pos"><header class="tp-kepala"><a class="btn-ikon" href="#/forum" aria-label="Kembali">' + ik('chevl') + '</a><b>Buat Postingan</b><span></span></header>' + kosong('pena', 'Masuk untuk memposting', 'Warga yang sudah masuk bisa berbagi info dan bertanya di forum.', '<button class="btn btn-primary" data-act="masuk">' + ik('user') + ' Masuk</button>') + '</section>';
    const d = S.get('drafPos', {}) || {};
    const kats = I.katForum.filter(x => x.kode !== 'berita');
    const kat = kats.find(x => x.kode === d.kategori) || kats[0] || { kode: 'Umum', nama: 'Umum' };
    return '<form class="tulis-pos" id="formPos" data-kat="' + esc(kat.kode) + '"><header class="tp-kepala"><button type="button" class="btn-ikon" data-act="tutupPos" aria-label="Kembali">' + ik('chevl') + '</button><b>Buat Postingan</b>' +
      '<button class="btn btn-primary tp-kirim" disabled>Posting</button></header>' +
      '<div class="tp-badan"><div class="tp-siapa">' + avatar(u) + '<span><b>' + esc(u.nama) + '</b><button type="button" class="tp-pill" data-act="katPos">' + ik('tag') + '<span>' + esc(kat.nama) + '</span>' + ik('chevd') + '</button></span></div>' +
      '<textarea name="isi" maxlength="3000" placeholder="Tulis ide kamu di sini…" aria-label="Isi postingan">' + esc(d.isi || '') + '</textarea>' +
      '<div class="tp-foto" id="tpFoto"' + (d.gambar ? '' : ' hidden') + '>' + (d.gambar ? fotoDraf(d.gambar) : '') + '</div></div>' +
      '<div class="tp-alat"><label class="btn-ikon" aria-label="Tambah foto">' + ik('image') + '<input type="file" accept="image/*" hidden id="tpBerkas"></label>' +
      '<button type="button" class="btn-ikon" data-emoji-tombol aria-label="Emoji">' + ik('smile') + '</button>' +
      '<span class="tp-hitung" id="tpHitung">' + (d.isi || '').length + '/3000</span></div><div class="emoji-panel" hidden></div></form>';
  }
  function fotoDraf(url) { return LN.fotoBingkai(url, '', 800, 'kartu', '', false) + '<button type="button" class="hapus-foto" data-act="hapusFotoPos" aria-label="Hapus foto">' + ik('x') + '</button>'; }
  function siapkanPosBaru() {
    const f = document.getElementById('formPos'); if (!f) return;
    const ta = f.isi, kirim = f.querySelector('.tp-kirim'), hitung = document.getElementById('tpHitung');
    const simpan = LN.debounce(() => { const d = S.get('drafPos', {}) || {}; d.isi = ta.value; d.kategori = f.dataset.kat; S.set('drafPos', d); }, 300);
    const cek = () => { kirim.disabled = ta.value.trim().length < 5; hitung.textContent = ta.value.length + '/3000'; ta.style.height = 'auto'; ta.style.height = Math.max(180, ta.scrollHeight) + 'px'; };
    ta.addEventListener('input', () => { cek(); simpan(); }); cek();
    setTimeout(() => { if (!LN.$('.emoji-panel:not([hidden])', f)) ta.focus(); }, 250);
    LN.Emoji.pasang(f);
    document.getElementById('tpBerkas').addEventListener('change', async e => {
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      const w = document.getElementById('tpFoto'); w.hidden = false; w.innerHTML = '<div class="skeleton" style="aspect-ratio:16/10;border-radius:14px"></div>';
      try { const url = await LN.unggahFoto(file); const d = S.get('drafPos', {}) || {}; d.gambar = url; S.set('drafPos', d); w.innerHTML = fotoDraf(url); }
      catch (x) { w.hidden = true; w.innerHTML = ''; UI.toast(x.message || 'Gagal unggah foto.', 'bad'); }
    });
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (kirim.disabled || !butuhLengkap()) return;
      const d = S.get('drafPos', {}) || {};
      UI.sibuk(kirim, true);
      const r = await Api.post('topikBuat', { isi: ta.value.trim(), kategori: f.dataset.kat, gambar: d.gambar || '' });
      UI.sibuk(kirim, false);
      if (!UI.hasil(r, 'Postingan terbit.')) return;
      S.del('drafPos'); st.tabForum = 'baru'; st.katForum = '';
      await segarkanSemua();
      try { history.replaceState(history.state, '', '#/forum/' + r.data.id); } catch (x) { }
      render();
    });
  }
  // ---- detail postingan ----
  function halTopik(id) {
    if (id === 'baru') return halPosBaru();
    return '<div class="pos-detail"><div class="kepala-detail"><a class="btn-ikon" href="#/forum" data-act="kembaliForum" aria-label="Kembali">' + ik('chevl') + '</a><b>Postingan</b></div><div id="topikIsi"><div class="skeleton" style="height:140px;margin-top:8px"></div><div class="skeleton" style="height:70px;margin-top:12px"></div></div></div>';
  }
  async function muatTopik(id) {
    if (id === 'baru') return siapkanPosBaru();
    Suka.muat();
    const r = await Api.get({ aksi: 'topik', id: id });
    const w = document.getElementById('topikIsi'); if (!w) return;
    if (!r.ok) { w.innerHTML = kosong('chat', 'Postingan tidak ditemukan', r.pesan, '<a class="btn btn-soft" href="#/forum">Kembali ke Forum</a>'); return; }
    const t = r.data.topik, kom = r.data.komentar;
    const saya = Api.user;
    const berita = !!t.rss_id;
    const anak = {}; kom.forEach(k => { if (k.balas_id) (anak[k.balas_id] = anak[k.balas_id] || []).push(k); });
    const utama = kom.filter(k => !k.balas_id || !kom.some(x => x.id === k.balas_id));
    const satu = (k, balasan) => '<div class="komentar' + (balasan ? ' balasan' : '') + '" id="k-' + esc(k.id) + '">' + avatar(k.penulis, 'kecil') +
      '<div class="komentar-badan"><div class="penulis">' + namaPenulis(k.penulis) + '<span class="muted">· ' + esc(LN.relatif(k.dibuat)) + '</span></div><p>' + tautkan(esc(k.isi)) + '</p>' +
      '<div class="komentar-aksi"><button data-act="balasKomentar" data-id="' + esc(k.balas_id || k.id) + '" data-nama="' + esc(k.penulis.nama) + '">' + ik('reply') + 'Balas</button>' +
      '<button class="btn-ikon kecil" data-act="menuKomentar" data-id="' + esc(k.id) + '" data-milik="' + (saya && saya.nama === k.penulis.nama ? 1 : 0) + '" aria-label="Pilihan komentar">' + ik('more') + '</button></div></div></div>';
    const kt = (I.katForum.find(x => x.kode === t.kategori) || {}).nama || t.kategori;
    w.innerHTML = '<article class="pos pos-penuh">' +
      (berita ? '<div class="pos-meta" style="margin-bottom:8px">' + chipSumberNama(t.sumber || 'Berita') + '<span>· ' + esc(LN.relatif(t.dibuat)) + '</span><span class="lencana abu">Bahas berita</span></div><h1 class="pos-h1">' + esc(t.judul) + '</h1>' +
        (t.gambar ? '<div class="pos-foto">' + LN.fotoBingkai(t.gambar, t.judul, 1200, 'kartu') + '</div>' : '') + (t.isi ? '<p class="pos-teks">' + esc(LN.teksPolos(t.isi)) + '</p>' : '') +
        (t.link ? '<a class="btn btn-soft btn-blok" style="margin-top:12px" href="' + esc(amanUrl(t.link)) + '" target="_blank" rel="noopener noreferrer">' + ik('external') + ' Baca artikel lengkap di ' + esc(t.sumber || 'sumber') + '</a>' : '')
        : '<header class="pos-kepala">' + avatar(t.penulis) + '<span class="pos-siapa"><span class="pos-nama">' + namaPenulis(t.penulis) + '</span><span class="pos-meta">' + (t.penulis.distrik ? esc(t.penulis.distrik) + ' · ' : '') + esc(LN.relatif(t.dibuat)) + ' · ' + esc(kt) + '</span></span>' +
          '<button class="btn-ikon" data-act="menuPos" data-id="' + esc(t.id) + '" aria-label="Pilihan postingan">' + ik('more') + '</button></header>' + teksPos(t, true) +
          (t.gambar ? '<div class="pos-foto">' + LN.fotoBingkai(t.gambar, '', 1200, 'kartu') + '</div>' : '')) +
      '<p class="pos-waktu">' + esc(LN.tanggal(t.dibuat)) + ' · ' + esc(LN.wit(t.dibuat).jam) + ' WIT</p>' +
      barisAksiPos(Object.assign({}, t, { jml_komentar: kom.length }), true) + '</article>' +
      '<h2 class="komentar-judul">Komentar <span class="muted">' + kom.length + '</span></h2>' +
      (kom.length ? '<div class="daftar-komentar">' + utama.map(k => satu(k) + (anak[k.id] || []).map(b => satu(b, true)).join('')).join('') + '</div>' : '<p class="muted" style="margin:6px 0 10px">' + (berita ? 'Belum ada yang membahas berita ini. Jadilah yang pertama!' : 'Belum ada komentar. Jadilah yang pertama!') + '</p>') +
      (saya ? '<form class="tulis-komentar" data-komentar="' + esc(id) + '"><div class="balas-ke" hidden><span></span><button type="button" class="btn-ikon kecil" data-batal-balas aria-label="Batal membalas">' + ik('x') + '</button></div><input type="hidden" name="balas_id" value="">' +
        '<div class="tulis-baris">' + avatar(saya, 'kecil') + '<div class="wa-kolom"><textarea name="isi" rows="1" maxlength="1500" placeholder="Tulis komentar…" aria-label="Tulis komentar" required></textarea><button type="button" class="btn-ikon wa-emoji" data-emoji-tombol aria-label="Emoji">' + ik('smile') + '</button></div>' +
        '<button class="wa-kirim" aria-label="Kirim">' + ik('send') + '</button></div><div class="emoji-panel" hidden></div></form>'
        : '<button class="btn btn-soft btn-blok" style="margin-top:14px" data-act="masuk">' + ik('user') + ' Masuk untuk berkomentar</button>');
    const fb = w.querySelector('[data-batal-balas]');
    if (fb) fb.onclick = () => aturBalas(null);
    LN.Emoji.pasang(w); Suka.tandai();
  }
  function aturBalas(el) {
    const f = LN.$('.tulis-komentar'); if (!f) { if (!Api.user) Auth.buka({ alasan: 'Masuk untuk membalas komentar.' }); return; }
    const bar = f.querySelector('.balas-ke');
    f.balas_id.value = el ? el.dataset.id : '';
    bar.hidden = !el;
    if (el) { bar.querySelector('span').innerHTML = ik('reply') + ' Membalas <b>' + esc(el.dataset.nama) + '</b>'; f.isi.placeholder = 'Tulis balasan…'; f.isi.focus(); }
    else f.isi.placeholder = 'Tulis komentar…';
  }
  function menuPos(id) {
    const t = D.topik.find(x => x.id === id);
    const milik = t && Api.user && t.penulis && t.penulis.nama === Api.user.nama;
    const L = UI.lembar({ judul: 'Postingan', isi: '<div class="kartu menu-daftar"><button data-c="bagikan">' + ik('share') + 'Bagikan</button><button data-c="salin">' + ik('copy') + 'Salin teks</button>' +
      (milik ? '<button data-c="hapus" style="color:var(--bad)">' + ik('trash') + 'Hapus postingan saya</button>' : '<button data-c="lapor" style="color:var(--bad)">' + ik('flag') + 'Laporkan</button>') + '</div>' });
    L.addEventListener('click', async e => {
      const c = e.target.closest('[data-c]'); if (!c) return;
      const a = c.dataset.c; UI.tutup();
      if (a === 'bagikan') setTimeout(() => AKSI.bagikanTopik({ dataset: { id: id } }), 340);
      if (a === 'salin') LN.salin(t ? (t.isi || t.judul) : '');
      if (a === 'lapor') setTimeout(() => lapor('topik', id), 340);
      if (a === 'hapus') {
        setTimeout(async () => {
          if (!await UI.konfirmasi({ judul: 'Hapus postingan?', isi: 'Postingan dan komentarnya tidak tampil lagi.', ya: 'Hapus', bahaya: true })) return;
          const r = await Api.post('kirimanHapus', { jenis: 'topik', id: id });
          if (UI.hasil(r, 'Postingan dihapus.')) { await segarkanSemua(); if (/^#\/forum\//.test(location.hash)) LN.ke('#/forum'); else render(true); }
        }, 340);
      }
    });
  }

  // ───────────────────── AKUN ─────────────────────
  function halAkun() {
    const u = Api.user;
    const pengaturan = '<section class="kartu menu-daftar" style="margin-top:16px">' +
      (!LN.pwa.terpasang() ? '<button data-act="pasang">' + ik('download') + 'Pasang aplikasi di HP<span class="kanan">' + ik('chevr') + '</span></button>' : '') +
      '<button data-act="tema">' + ik('moon') + 'Mode gelap<span class="kanan">' + (document.documentElement.dataset.theme === 'dark' ? 'Aktif' : 'Mati') + '</span></button>' +
      '<a href="#/direktori">' + ik('grid') + 'Direktori lengkap<span class="kanan">' + ik('chevr') + '</span></a>' +
      (LN.cfg.wa_admin ? '<a href="' + esc(LN.waUrl(LN.cfg.wa_admin, 'Halo admin ' + (LN.cfg.nama_app || 'Link Nabire') + ',')) + '" target="_blank" rel="noopener">' + ik('whatsapp') + 'Hubungi admin<span class="kanan">' + ik('external') + '</span></a>' : '') +
      '<a href="#/legal/syarat">' + ik('doc') + 'Syarat & Ketentuan<span class="kanan">' + ik('chevr') + '</span></a>' +
      '<a href="#/legal/disclaimer">' + ik('shield') + 'Disclaimer<span class="kanan">' + ik('chevr') + '</span></a>' +
      '<a href="#/legal/privasi">' + ik('lock') + 'Kebijakan Privasi<span class="kanan">' + ik('chevr') + '</span></a>' +
      (u ? '<button data-act="keluar" style="color:var(--bad)">' + ik('logout') + 'Keluar</button>' : '') + '</section>';
    if (!u) {
      return '<h1 class="judul-hal">Akun</h1><section class="kartu pad tengah"><img src="' + esc(LN.logo(LN.cfg)) + '" alt="" style="width:64px;height:64px;margin:0 auto 10px"><h2 style="font-size:19px">Akun warga Nabire</h2>' +
        '<p class="muted" style="margin:6px 0 14px">Gratis. Buka lapak, daftarkan grup WA & kontak usaha, ikut forum warga.</p><div class="tumpuk"><button class="btn btn-primary btn-blok" data-act="masuk">' + ik('lock') + ' Masuk</button><button class="btn btn-garis btn-blok" data-act="daftar">' + ik('user') + ' Daftar baru dengan Google</button></div>' +
        '<p class="muted kecil" style="margin-top:10px">Saat ini Anda masuk sebagai <b>Tamu</b> (hanya melihat).</p></section>' + pengaturan;
    }
    const s = SAYA;
    const status = u.status === 'menunggu' ? '<div class="banner warn" style="margin-top:12px">' + ik('clock') + '<span><b>Menunggu verifikasi admin.</b> Lokasi Anda belum terbaca di Kabupaten Nabire. Sementara ini Anda bisa melihat semua isi.</span></div>'
      : u.status === 'dibisukan' ? '<div class="banner bad" style="margin-top:12px">' + ik('alert') + '<span>Akun Anda sedang dibisukan admin, belum bisa mengirim isi.</span></div>' : '';
    const lengkapi = !u.lengkap ? '<div class="banner" style="margin-top:12px">' + ik('help') + '<span>Lengkapi <b>nomor WA</b> dan <b>distrik</b> dulu supaya bisa membuka lapak, mengirim link, dan ikut forum.</span></div>' : '';
    const PERAN = { warga: 'Warga', kontributor: 'Kontributor', admin: 'Admin', superadmin: 'Superadmin' };
    return '<h1 class="judul-hal">Akun Saya</h1><section class="kartu pad"><div class="profil">' + avatar(u, 'besar') + '<div style="min-width:0"><h2 style="font-size:19px" class="potong">' + esc(u.nama) + '</h2><p class="muted kecil potong">' + esc(u.email) + '</p>' +
      '<span class="lencana">' + esc(PERAN[u.peran] || u.peran) + '</span> ' + (u.status === 'aktif' ? '<span class="lencana ok">Terverifikasi</span>' : '') + '</div></div>' + status + lengkapi +
      '<div class="aksi-baris"><button class="btn btn-soft btn-kecil" data-act="profil">' + ik('edit') + ' Ubah profil</button><button class="btn btn-soft btn-kecil" data-act="gantiSandi">' + ik('lock') + ' Ganti kata sandi</button></div>' +
      (peringkat() >= 3 ? '<a class="btn btn-primary btn-blok" style="margin-top:10px" href="' + LN.urlAdmin + '">' + ik('settings') + ' Buka dasbor admin</a>' : '') + '</section>' +
      '<div id="sayaIsi">' + (s ? isiSaya(s) : '<div class="skeleton" style="height:120px;margin-top:16px"></div><div class="skeleton" style="height:120px;margin-top:12px"></div>') + '</div>' + pengaturan;
  }
  async function muatSaya() {
    const r = await Api.post('saya');
    if (!r.ok) return;
    SAYA = r.data; Auth.setUser(r.data.user);
    const w = document.getElementById('sayaIsi');
    if (w && location.hash.indexOf('#/akun') === 0) render(true);
  }
  function lencanaStatus(s, alasan) {
    const m = { tayang: ['ok', 'Tayang'], menunggu: ['warn', 'Menunggu'], ditolak: ['bad', 'Ditolak'], disembunyikan: ['abu', 'Disembunyikan'], aktif: ['ok', 'Aktif'], selesai: ['abu', 'Selesai'] };
    const x = m[s] || ['abu', s];
    return '<span class="lencana ' + x[0] + '"' + (alasan ? ' title="' + esc(alasan) + '"' : '') + '>' + x[1] + '</span>';
  }
  function isiSaya(s) {
    const l = s.lapak;
    const lapak = '<section class="bagian">' + kepala('store', 'Lapak saya') +
      (l ? '<div class="kartu pad"><div class="profil">' + logoLapak(l) + '<div style="min-width:0;flex:1"><b class="potong" style="display:block;color:var(--ink)">' + esc(l.nama) + '</b><span class="muted kecil">' + esc(l.distrik) + '</span> ' + lencanaStatus(l.status) + '</div></div>' +
        '<div class="aksi-baris"><button class="btn btn-soft btn-kecil" data-act="lapakForm">' + ik('edit') + ' Ubah lapak</button>' + (l.status === 'aktif' ? '<a class="btn btn-soft btn-kecil" href="#/lapak/' + esc(l.id) + '">' + ik('eye') + ' Lihat</a>' : '') + '<button class="btn btn-primary btn-kecil" data-act="produkForm">' + ik('plus') + ' Tambah produk</button></div>' +
        (s.produk.length ? '<div style="margin-top:12px">' + s.produk.map(p => '<button class="baris-keranjang" style="width:100%;text-align:left" data-act="produkForm" data-id="' + esc(p.id) + '">' + (LN.imgTag(p.foto1, '', 120) || '<span class="logo-lapak">' + ik('bag') + '</span>') + '<span style="flex:1;min-width:0"><span class="potong tebal" style="display:block;color:var(--ink)">' + esc(p.nama) + '</span><span class="muted kecil">' + LN.rp(p.harga) + '</span></span>' + lencanaStatus(p.status) + '</button>').join('') + '</div>' : '<p class="muted kecil" style="margin-top:10px">Belum ada produk. Tambahkan produk pertama Anda.</p>') + '</div>'
        : '<div class="kartu pad tengah"><p class="muted">Buka lapak gratis. Pembeli langsung memesan lewat WhatsApp Anda.</p><button class="btn btn-primary" style="margin-top:12px" data-act="lapakForm">' + ik('store') + ' Buka lapak</button></div>') + '</section>';
    const links = '<section class="bagian">' + kepala('link', 'Link & kontak saya') + '<div class="kartu pad">' +
      (s.links.length ? s.links.map(x => '<div class="baris antara" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="min-width:0"><b class="potong" style="display:block;color:var(--ink)">' + esc(x.judul) + '</b><span class="muted kecil potong" style="display:block">' + esc(x.url) + '</span>' + (x.status === 'ditolak' && x.alasan ? '<span class="kecil" style="color:var(--bad)">Alasan: ' + esc(x.alasan) + '</span>' : '') + '</span><span class="baris" style="gap:4px">' + lencanaStatus(x.status) + '<button class="btn-ikon" data-act="hapusKiriman" data-jenis="link" data-id="' + esc(x.id) + '" aria-label="Hapus">' + ik('trash') + '</button></span></div>').join('') : '<p class="muted kecil">Belum ada. Daftarkan grup WA, akun sosmed, website, atau nomor usaha Anda.</p>') +
      '<button class="btn btn-soft btn-blok" style="margin-top:12px" data-act="kirimLink">' + ik('plus') + ' Kirim link / kontak</button></div></section>';
    const kiriman = peringkat() >= 2 ? '<section class="bagian">' + kepala('news', 'Kiriman berita & loker') + '<div class="kartu pad">' +
      (s.berita.concat(s.loker).length ? s.berita.map(b => ['berita', b.judul, b]).concat(s.loker.map(k => ['loker', k.posisi, k])).map(x => '<div class="baris antara" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="min-width:0"><span class="lencana abu">' + (x[0] === 'berita' ? 'Berita' : 'Loker') + '</span> <b style="color:var(--ink)">' + esc(x[1]) + '</b>' + (x[2].status === 'ditolak' && x[2].alasan ? '<br><span class="kecil" style="color:var(--bad)">Alasan: ' + esc(x[2].alasan) + '</span>' : '') + '</span><span class="baris" style="gap:4px">' + lencanaStatus(x[2].status) + '<button class="btn-ikon" data-act="hapusKiriman" data-jenis="' + x[0] + '" data-id="' + esc(x[2].id) + '" aria-label="Hapus">' + ik('trash') + '</button></span></div>').join('') : '<p class="muted kecil">Belum ada kiriman.</p>') +
      '<div class="aksi-baris"><button class="btn btn-soft btn-kecil" data-act="kirimBerita">' + ik('plus') + ' Berita</button><button class="btn btn-soft btn-kecil" data-act="kirimLoker">' + ik('plus') + ' Loker</button></div></div></section>' : '';
    const dn = s.donasi || [];
    const donasi = donasiAktif() || dn.length ? '<section class="bagian">' + kepala('heart', 'Penggalangan donasi saya') + '<div class="kartu pad">' +
      (dn.length ? dn.map(x => '<div class="baris antara" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="min-width:0"><b class="potong" style="display:block;color:var(--ink)">' + esc(x.judul) + '</b>' + (x.alasan ? '<span class="muted kecil">Alasan: ' + esc(x.alasan) + '</span>' : '<span class="muted kecil">' + esc(LN.relatif(x.dibuat)) + '</span>') + '</span>' + lencanaStatus(x.status, x.alasan) + '</div>').join('') : '<p class="muted">Belum ada penggalangan.</p>') +
      (donasiAktif() ? '<button class="btn btn-soft btn-blok" style="margin-top:12px" data-act="galangDonasi">' + ik('plus') + ' Galang donasi</button>' : '') + '</div></section>' : '';
    return lapak + links + kiriman + donasi;
  }

  // ───────────────────── FORMULIR ─────────────────────
  function opsiDistrik(pilih) { let d = []; try { d = JSON.parse(LN.cfg.distrik || '[]'); } catch (e) { } return '<option value="">Pilih distrik…</option>' + d.map(x => '<option' + (x === pilih ? ' selected' : '') + '>' + esc(x) + '</option>').join(''); }
  function butuhLogin(alasan) {
    if (Api.user) return true;
    Auth.buka({ alasan: alasan });
    return false;
  }
  function butuhLengkap() {
    if (!butuhLogin()) return false;
    const u = Api.user;
    if (u.status === 'menunggu') { UI.toast('Akun Anda masih menunggu verifikasi admin.', 'bad'); return false; }
    if (u.status === 'dibisukan') { UI.toast('Akun Anda sedang dibisukan admin.', 'bad'); return false; }
    if (!u.lengkap) { UI.toast('Lengkapi akun dulu.', 'bad'); LN.ke('#/lengkapi'); return false; }
    return true;
  }
  /** Lembar formulir layar penuh dengan tombol Batal/Simpan menempel. */
  function formLembar(judul, isi, simpan, opsi) {
    const L = UI.lembar(Object.assign({ judul: judul, penuh: true, isi: '<form data-form novalidate>' + isi + '</form>', kaki: '<button type="button" class="btn btn-soft" data-batal>Batal</button><button type="button" class="btn btn-primary" data-simpan>' + esc((opsi && opsi.tombol) || 'Simpan') + '</button>' }, opsi || {}));
    const f = L.querySelector('[data-form]');
    L.querySelector('[data-batal]').onclick = () => UI.tutup();
    const btn = L.querySelector('[data-simpan]');
    const jalan = async () => {
      const data = {}; new FormData(f).forEach((v, k) => { data[k] = typeof v === 'string' ? v.trim() : v; });
      UI.sibuk(btn, true);
      try {
        const r = await simpan(data, L);
        if (r && r.ok) { UI.toast(r.pesan || 'Tersimpan.', 'ok'); UI.tutup(); }
        else if (r) UI.toast(r.pesan || 'Gagal menyimpan.', 'bad');
      } finally { UI.sibuk(btn, false); }
    };
    btn.onclick = jalan;
    f.addEventListener('submit', e => { e.preventDefault(); jalan(); });
    return L;
  }
  async function segarkanSemua() {
    const r = await Api.get({ aksi: 'public' });
    if (r.ok) { LN.cachePub.simpan(r.data); pakai(r.data); }
    const s = Api.token ? await Api.post('saya') : null;
    if (s && s.ok) { SAYA = s.data; Auth.setUser(s.data.user); }
    perbaruiFab();
    if (!UI.adaLembar()) render(true); else LN.sekali('lembarKosong', () => render(true));
  }
  function formSandi() {
    if (!butuhLogin()) return;
    const u = Api.user;
    formLembar('Ganti kata sandi',
      (u.punya_sandi ? '<label class="field"><span>Kata sandi lama</span><input name="lama" type="password" autocomplete="current-password"><small>Lupa? Keluar, masuk lagi dengan Google, lalu ganti di sini dalam 30 menit tanpa sandi lama.</small></label>' : '') +
      '<label class="field"><span>Kata sandi baru</span><input name="baru" type="password" autocomplete="new-password" minlength="8" required><small>Minimal 8 karakter, berisi huruf dan angka.</small></label>' +
      '<label class="field"><span>Ulangi kata sandi baru</span><input name="ulang" type="password" autocomplete="new-password" required></label>',
      async (d) => {
        if (d.baru !== d.ulang) return { ok: false, pesan: 'Ulangi kata sandi belum sama.' };
        const r = await Api.post('sandiSimpan', { lama: d.lama || '', baru: d.baru });
        if (r.ok) Auth.setUser(r.data.user);
        return r;
      });
  }
  function formProfil() {
    if (!butuhLogin()) return;
    const u = Api.user;
    formLembar('Profil saya',
      '<label class="field"><span>Nama tampil</span><input name="nama" maxlength="80" value="' + esc(u.nama) + '" required></label>' +
      '<label class="field"><span>Nomor WhatsApp</span><input name="wa" type="tel" inputmode="tel" placeholder="0812xxxxxxx" value="' + esc(u.wa ? '0' + u.wa.slice(2) : '') + '" required><small>Tidak ditampilkan publik, kecuali di lapak Anda.</small></label>' +
      '<label class="field"><span>Distrik</span><select name="distrik" required>' + opsiDistrik(u.distrik) + '</select></label>' +
      '<label class="field"><span>Kelurahan / kampung</span><input name="kelurahan" maxlength="80" value="' + esc(u.kelurahan || '') + '" placeholder="Contoh: Siriwini"></label>',
      async (d) => {
        if (!d.wa || !d.distrik) return { ok: false, pesan: 'Nomor WA dan distrik wajib diisi.' };
        const r = await Api.post('profilSimpan', d);
        if (r.ok) { Auth.setUser(r.data.user); segarkanSemua(); }
        return r;
      });
  }
  function formLapak() {
    if (!butuhLengkap()) return;
    const l = SAYA && SAYA.lapak; const u = Api.user;
    let logo = l ? l.logo : '';
    const L = formLembar(l ? 'Ubah lapak' : 'Buka lapak',
      '<div class="field"><span>Logo / foto lapak (opsional)</span><div class="baris"><div class="foto-slot" style="width:88px" data-logo>' + (logo ? LN.imgTag(logo, '', 200) : ik('image')) + '<input type="file" accept="image/*" aria-label="Pilih logo"></div><small>Foto dikecilkan otomatis sebelum diunggah.</small></div></div>' +
      '<label class="field"><span>Nama lapak</span><input name="nama" maxlength="80" required value="' + esc(l ? l.nama : '') + '" placeholder="Contoh: Dapur Mama Siti"></label>' +
      '<label class="field"><span>Deskripsi singkat</span><textarea name="deskripsi" maxlength="500" placeholder="Jual apa, area antar, dll.">' + esc(l ? l.deskripsi : '') + '</textarea></label>' +
      '<label class="field"><span>Nomor WA pesanan</span><input name="wa" type="tel" inputmode="tel" required value="' + esc(l ? '0' + String(l.wa).slice(2) : (u.wa ? '0' + u.wa.slice(2) : '')) + '"></label>' +
      '<label class="field"><span>Distrik</span><select name="distrik">' + opsiDistrik(l ? l.distrik : u.distrik) + '</select></label>' +
      '<label class="field"><span>Alamat / patokan</span><input name="alamat" maxlength="160" value="' + esc(l ? l.alamat : '') + '" placeholder="Contoh: Jl. Merdeka dekat pasar"></label>' +
      '<div class="baris" style="gap:12px"><label class="field" style="flex:1"><span>Jam buka (WIT)</span><input name="jam_buka" type="time" value="' + esc(l ? l.jam_buka : '08:00') + '"></label><label class="field" style="flex:1"><span>Jam tutup</span><input name="jam_tutup" type="time" value="' + esc(l ? l.jam_tutup : '20:00') + '"></label></div>' +
      (l ? '' : '<p class="muted kecil" style="margin:4px 0 8px">Nomor WA lapak akan tampil publik agar pembeli bisa memesan.</p>' + LN.Legal.pernyataan()),
      async (d) => {
        d.logo = logo; if (l) d.id = l.id;
        d.setuju = !!d.setuju; if (!l && !d.setuju) return { ok: false, pesan: 'Centang pernyataan tanggung jawab dulu.' };
        const r = await Api.post('lapakSimpan', d);
        if (r.ok) segarkanSemua();
        return r;
      }, { tombol: l ? 'Simpan' : 'Buka lapak' });
    pasangUnggah(L.querySelector('[data-logo]'), url => { logo = url; }, () => { logo = ''; });
  }
  function pasangUnggah(slot, saatAda, saatHapus) {
    const input = slot.querySelector('input');
    const gambar = url => {
      slot.innerHTML = LN.imgTag(url, '', 300) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>';
      slot.querySelector('.hapus-foto').onclick = (e) => { e.preventDefault(); saatHapus(); slot.innerHTML = ik('image') + '<input type="file" accept="image/*" aria-label="Pilih foto">'; pasangUnggah(slot, saatAda, saatHapus); };
    };
    if (input) input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      slot.innerHTML = '<div class="putar"></div>';
      try { const url = await LN.unggahFoto(f); saatAda(url); gambar(url); }
      catch (e) { UI.toast(e.message || 'Gagal unggah foto.', 'bad'); slot.innerHTML = ik('image') + '<input type="file" accept="image/*" aria-label="Pilih foto">'; pasangUnggah(slot, saatAda, saatHapus); }
    };
    const hapus = slot.querySelector('.hapus-foto');
    if (hapus) hapus.onclick = (e) => { e.preventDefault(); saatHapus(); slot.innerHTML = ik('image') + '<input type="file" accept="image/*" aria-label="Pilih foto">'; pasangUnggah(slot, saatAda, saatHapus); };
  }
  function formProduk(id) {
    if (!butuhLengkap()) return;
    if (!SAYA || !SAYA.lapak) { UI.toast('Buka lapak dulu.', 'bad'); return formLapak(); }
    const p = id ? SAYA.produk.find(x => x.id === id) : null;
    const foto = p ? [p.foto1, p.foto2, p.foto3] : ['', '', ''];
    const slot = i => '<div class="foto-slot" data-slot="' + i + '">' + (foto[i] ? LN.imgTag(foto[i], '', 300) + '<button type="button" class="hapus-foto" aria-label="Hapus foto">' + ik('x') + '</button>' : ik('image') + '<input type="file" accept="image/*" aria-label="Pilih foto ' + (i + 1) + '">') + '</div>';
    const L = formLembar(p ? 'Ubah produk' : 'Tambah produk',
      '<div class="field"><span>Foto (maks. 3)</span><div class="foto-unggah">' + [0, 1, 2].map(slot).join('') + '</div><small>Foto pertama jadi foto utama.</small></div>' +
      '<label class="field"><span>Nama produk</span><input name="nama" maxlength="100" required value="' + esc(p ? p.nama : '') + '"></label>' +
      '<label class="field"><span>Harga (Rp)</span><input name="harga" inputmode="numeric" required value="' + esc(p ? p.harga : '') + '" placeholder="25000"></label>' +
      '<label class="field"><span>Kategori</span><input name="kategori" list="dlKatProduk" maxlength="40" value="' + esc(p ? p.kategori : '') + '" placeholder="Pilih atau ketik kategori baru"><datalist id="dlKatProduk">' + I.katProduk.map(k => '<option value="' + esc(k.nama) + '">').join('') + '</datalist></label>' +
      '<label class="field"><span>Deskripsi</span><textarea name="deskripsi" maxlength="800">' + esc(p ? p.deskripsi : '') + '</textarea></label>' +
      '<label class="field"><span>Label</span><select name="label">' + ['', 'Baru', 'Promo', 'Terlaris'].map(x => '<option value="' + x + '"' + (p && p.label === x ? ' selected' : '') + '>' + (x || 'Tanpa label') + '</option>').join('') + '</select></label>' +
      '<label class="saklar"><span><b style="color:var(--ink)">Tampilkan di Pasar UMKM</b><br><small class="muted">Matikan bila stok habis.</small></span><input type="checkbox" name="tampil"' + (!p || p.status === 'tayang' ? ' checked' : '') + '></label>' +
      (p ? '<button type="button" class="btn btn-soft btn-blok" style="color:var(--bad);margin-top:8px" data-hapus-produk>' + ik('trash') + ' Hapus produk</button>' : ''),
      async (d) => {
        const data = { nama: d.nama, harga: d.harga, kategori: d.kategori, deskripsi: d.deskripsi, label: d.label, foto: foto.filter(Boolean), status: d.tampil ? 'tayang' : 'disembunyikan' };
        if (p) data.id = p.id;
        const r = await Api.post('produkSimpan', data);
        if (r.ok) segarkanSemua();
        return r;
      });
    LN.$$('[data-slot]', L).forEach(s => { const i = Number(s.dataset.slot); pasangUnggah(s, url => { foto[i] = url; }, () => { foto[i] = ''; }); });
    const hp = L.querySelector('[data-hapus-produk]');
    if (hp) hp.onclick = async () => {
      if (!(await UI.konfirmasi({ judul: 'Hapus produk?', isi: '"' + p.nama + '" akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
      const r = await Api.post('produkHapus', { id: p.id });
      if (UI.hasil(r)) { UI.tutup(); segarkanSemua(); }
    };
  }
  function formLink() {
    if (!butuhLengkap()) return;
    const kats = Object.keys(I.kat).map(k => I.kat[k]);
    formLembar('Kirim link / kontak',
      '<p class="muted" style="margin-bottom:14px">Link tayang setelah disetujui admin.</p>' +
      '<label class="field"><span>Nama / judul</span><input name="judul" maxlength="100" required placeholder="Contoh: Grup Kuliner Nabire"></label>' +
      '<label class="field"><span>Link atau nomor telepon</span><input name="url" required placeholder="https://chat.whatsapp.com/… atau 0812…"><small>Link harus diawali https://. Nomor telepon ditulis biasa.</small></label>' +
      '<label class="field"><span>Kategori</span><select name="kategori">' + kats.map(k => '<option value="' + esc(k.kode) + '">' + esc(k.nama) + '</option>').join('') + '</select></label>' +
      '<label class="field"><span>Deskripsi singkat</span><textarea name="deskripsi" maxlength="200" rows="2"></textarea></label>' + LN.Legal.pernyataan(),
      async (d) => { d.setuju = !!d.setuju; if (!d.setuju) return { ok: false, pesan: 'Centang pernyataan tanggung jawab dulu.' }; const r = await Api.post('linkKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
  }
  function formBerita() {
    if (!butuhLengkap()) return;
    let gambar = '';
    const L = formLembar('Kirim berita',
      '<div class="field"><span>Gambar utama (opsional)</span><div class="foto-slot" style="aspect-ratio:16/9" data-gambar>' + ik('image') + '<input type="file" accept="image/*" aria-label="Pilih gambar"></div></div>' +
      '<label class="field"><span>Judul</span><input name="judul" maxlength="140" required></label>' +
      '<label class="field"><span>Ringkasan (1–2 kalimat)</span><textarea name="ringkas" maxlength="220" rows="2"></textarea></label>' +
      '<label class="field"><span>Isi berita</span><textarea name="isi" maxlength="8000" rows="8" required></textarea><small>Pisahkan paragraf dengan baris kosong.</small></label>' +
      '<label class="field"><span>Link sumber (opsional)</span><input name="sumber_url" type="url" placeholder="https://"></label>' + LN.Legal.pernyataan(),
      async (d) => { d.gambar = gambar; d.setuju = !!d.setuju; if (!d.setuju) return { ok: false, pesan: 'Centang pernyataan tanggung jawab dulu.' }; const r = await Api.post('beritaKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
    pasangUnggah(L.querySelector('[data-gambar]'), u => { gambar = u; }, () => { gambar = ''; });
  }
  function formLoker() {
    if (!butuhLengkap()) return;
    const besok = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    let gambar = '';
    const L = formLembar('Kirim lowongan kerja',
      '<div class="field"><span>Gambar / poster lowongan (opsional)</span><div class="foto-slot lebar" data-gambar>' + ik('image') + '<small>Pilih foto</small><input type="file" accept="image/*" aria-label="Pilih gambar lowongan"></div></div>' +
      '<label class="field"><span>Posisi</span><input name="posisi" maxlength="100" required placeholder="Contoh: Kasir toko"></label>' +
      '<label class="field"><span>Perusahaan / usaha</span><input name="perusahaan" maxlength="100"></label>' +
      '<label class="field"><span>Tempat kerja</span><input name="tempat" maxlength="120" placeholder="Contoh: Oyehe, Nabire"></label>' +
      '<div class="field"><span>Syarat & keterangan</span>' + LN.Editor.html('syarat', '', 'Tulis syarat, tugas, fasilitas. Gunakan tombol daftar untuk poin-poin.') + '</div>' +
      '<label class="field"><span>Gaji (opsional)</span><input name="gaji" maxlength="60" placeholder="Contoh: Rp 2,5 jt / dibicarakan"></label>' +
      '<label class="field"><span>Batas lamaran</span><input name="batas_waktu" type="date" required value="' + besok + '"></label>' +
      '<label class="field"><span>Nomor WA untuk melamar</span><input name="wa" type="tel" inputmode="tel" required></label>' +
      '<div class="banner warn" style="margin:4px 0 10px">' + ik('alert') + '<span>Lowongan yang memungut biaya dari pelamar akan ditolak.</span></div>' + LN.Legal.pernyataan(),
      async (d) => { d.gambar = gambar; d.setuju = !!d.setuju; if (!d.setuju) return { ok: false, pesan: 'Centang pernyataan tanggung jawab dulu.' }; const r = await Api.post('lokerKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
    LN.Editor.pasang(L);
    pasangUnggah(L.querySelector('[data-gambar]'), u => { gambar = u; }, () => { gambar = ''; });
  }
  // ───────────────────── DONASI ─────────────────────
  const donasiAktif = () => LN.cfg.donasi_aktif === 'on';
  const LINK_APP = () => LN.linkApp();
  function rekeningDaftar(t) { return String(t || '').split('\n').map(b => b.split('|').map(x => x.trim())).filter(k => k[0] && k[1]); }
  function progresDonasi(x, besar) {
    const t = Number(x.target) || 0, k = Number(x.terkumpul) || 0;
    if (!t) return k ? '<p class="dn-angka"><span><b>' + LN.rp(k) + '</b> terkumpul</span></p>' : '';
    const pct = Math.min(100, Math.round(k / t * 100));
    return '<span class="dn-progres' + (besar ? ' besar' : '') + '"><span class="dn-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></span>' +
      '<span class="dn-angka"><span><b>' + LN.rp(k) + '</b> terkumpul</span><span>' + pct + '% dari ' + LN.rp(t) + '</span></span></span>';
  }
  function sisaDonasi(x) {
    if (x.status === 'selesai') return '<span class="lencana abu">Selesai</span>';
    const s = LN.sisaHari(x.batas_waktu);
    return s == null ? '' : '<span class="lencana ' + (s <= 3 ? 'bad' : 'warn') + '">' + (s < 0 ? 'Berakhir' : s === 0 ? 'Hari terakhir' : 'Sisa ' + s + ' hari') + '</span>';
  }
  function kartuDonasi(x, geser) {
    return '<a class="donasi-kartu' + (geser ? ' geser-item' : '') + '" href="#/donasi/' + esc(x.id) + '"><span class="dn-foto">' + (x.gambar ? LN.imgTag(x.gambar, x.judul, 720) : '<span class="ph-berita" data-warna="merah">' + ik('heart') + '</span>') + sisaDonasi(x) + '</span>' +
      '<span class="dn-badan"><span class="dn-oleh">' + ik('users') + '<span class="potong">' + esc(x.penggalang || (x.oleh && x.oleh.nama) || 'Warga') + '</span></span><b class="potong2">' + esc(x.judul) + '</b>' + progresDonasi(x) + '</span></a>';
  }
  function halDonasi(id) {
    if (!donasiAktif()) return kosong('heart', 'Donasi sedang tidak aktif', 'Admin sedang menonaktifkan halaman donasi.', '<a class="btn btn-soft" href="#/">Ke beranda</a>');
    if (id) return halDonasiDetail(id);
    const semua = D.donasi || [], buka = semua.filter(x => x.status !== 'selesai'), tutup = semua.filter(x => x.status === 'selesai');
    return '<div class="kepala-hal"><h1 class="judul-hal">Donasi</h1><button class="btn-kepala" data-act="galangDonasi">' + ik('plus') + '<span>Galang donasi</span></button></div>' +
      '<p class="muted" style="margin:-4px 0 14px">Bantu sesama warga Nabire yang sedang kesusahan. Setiap penggalangan diperiksa superadmin sebelum tayang.</p>' +
      (buka.length ? '<div class="donasi-daftar">' + buka.map(x => kartuDonasi(x)).join('') + '</div>' : kosong('heart', 'Belum ada penggalangan donasi', 'Ada warga yang butuh bantuan, misalnya korban kebakaran? Ajukan penggalangan donasi.', '<button class="btn btn-primary" data-act="galangDonasi">' + ik('plus') + ' Galang donasi</button>')) +
      (tutup.length ? '<section class="bagian">' + kepala('checkc', 'Sudah selesai') + '<div class="donasi-daftar">' + tutup.map(x => kartuDonasi(x)).join('') + '</div></section>' : '');
  }
  function halDonasiDetail(id) {
    const x = (D.donasi || []).find(d => d.id === id);
    if (!x) return kosong('heart', 'Donasi tidak ditemukan', 'Mungkin sudah ditutup atau belum disetujui.', '<a class="btn btn-soft" href="#/donasi">Lihat donasi lain</a>');
    const selesai = x.status === 'selesai' || (LN.sisaHari(x.batas_waktu) != null && LN.sisaHari(x.batas_waktu) < 0);
    return '<article class="donasi-detail"><div class="kepala-detail"><a class="btn-ikon" href="#/donasi" aria-label="Kembali">' + ik('chevl') + '</a><b style="flex:1">Donasi</b><button class="btn-ikon" data-act="bagiDonasi" data-id="' + esc(x.id) + '" aria-label="Bagikan">' + ik('share') + '</button></div>' +
      (x.gambar ? '<div class="dn-hero">' + LN.fotoBingkai(x.gambar, x.judul, 1200, 'kartu') + '</div>' : '') +
      '<h1 class="dn-judul">' + esc(x.judul) + '</h1>' +
      '<div class="dn-penggalang">' + avatar(x.oleh || { nama: x.penggalang }) + '<span><small>Penggalang</small><b>' + esc(x.penggalang || (x.oleh && x.oleh.nama) || 'Warga') + '</b>' + (x.oleh && x.oleh.nama && x.oleh.nama !== x.penggalang ? '<small>Diajukan oleh ' + esc(x.oleh.nama) + '</small>' : '') + '</span>' + sisaDonasi(x) + '</div>' +
      progresDonasi(x, true) +
      (x.ringkas ? '<p class="dn-ringkas">' + esc(x.ringkas) + '</p>' : '') +
      '<div class="artikel dn-isi">' + LN.htmlAman(x.isi || '') + '</div>' +
      '<div class="banner warn" style="margin-top:16px">' + ik('alert') + '<span>Pastikan nama pemilik rekening sesuai penggalang. ' + esc(LN.cfg.nama_app || 'Aplikasi ini') + ' tidak menampung dana; penyaluran menjadi tanggung jawab penggalang.</span></div>' +
      '<button class="btn-teks" style="margin-top:8px;color:var(--muted)" data-act="laporDonasi" data-id="' + esc(x.id) + '">' + ik('flag') + ' Laporkan penggalangan ini</button>' +
      '<div class="dn-bawah"><button class="btn btn-garis" data-act="bagiDonasi" data-id="' + esc(x.id) + '">' + ik('share') + '<span>Bagikan</span></button>' +
      (selesai ? '<button class="btn btn-soft" disabled>Penggalangan sudah ditutup</button>' : '<button class="btn btn-primary" data-act="bayarDonasi" data-id="' + esc(x.id) + '">' + ik('heart') + '<span>Donasi sekarang</span></button>') + '</div></article>';
  }
  function bayarDonasi(id) {
    const x = (D.donasi || []).find(d => d.id === id); if (!x) return;
    const rek = rekeningDaftar(x.rekening);
    const L = UI.lembar({ judul: 'Salurkan donasi', isi:
      '<p class="muted" style="margin-bottom:12px">Transfer ke salah satu rekening atau pindai QRIS di bawah. Sebutkan "' + esc(x.judul.replace(/^\[Contoh\]\s*/, '').slice(0, 40)) + '" pada berita transfer bila bisa.</p>' +
      (rek.length ? '<div class="dn-rek-daftar">' + rek.map(k => '<div class="dn-rek"><span class="dn-bank">' + ik('landmark') + '</span><span class="dn-rek-teks"><small>' + esc(k[0]) + '</small><b>' + esc(k[1]) + '</b>' + (k[2] ? '<small>a.n. ' + esc(k[2]) + '</small>' : '') + '</span><button class="btn btn-soft btn-kecil" data-salin="' + esc(k[1].replace(/[^\d]/g, '')) + '">' + ik('copy') + ' Salin</button></div>').join('') + '</div>' : '') +
      (x.qris ? '<div class="dn-qris"><b>' + ik('grid') + ' QRIS</b><button class="dn-qris-gbr" data-qris="' + esc(x.qris) + '" aria-label="Perbesar QRIS"><img src="' + esc(LN.img(x.qris, 900)) + '" alt="QRIS donasi ' + esc(x.judul) + '" loading="lazy"></button><a class="btn btn-soft btn-blok" href="' + esc(LN.img(x.qris, 1600)) + '" download="qris-donasi.png" target="_blank" rel="noopener">' + ik('download') + ' Simpan gambar QRIS</a></div>' : '') +
      (x.wa ? '<a class="btn btn-wa btn-blok" style="margin-top:12px" target="_blank" rel="noopener" href="' + esc(LN.waUrl(x.wa, 'Halo, saya sudah berdonasi untuk "' + x.judul + '" sebesar Rp ... . Terima kasih.')) + '">' + ik('whatsapp') + ' Konfirmasi ke penggalang via WhatsApp</a>' : '') });
    L.addEventListener('click', e => { const q = e.target.closest('[data-qris]'); if (q) LN.lihatFoto(LN.img(q.dataset.qris, 1600), 'QRIS donasi'); });
  }
  function bagiDonasi(id) {
    const x = (D.donasi || []).find(d => d.id === id); if (!x) return;
    LN.bagikan({ title: x.judul, text: x.judul + ' — mari bantu lewat ' + (LN.cfg.nama_app || 'Link Nabire') + ':', url: LN.linkBagi('donasi', x.id, '#/donasi/' + x.id) });
  }
  function formDonasi() {
    if (!butuhLengkap()) return;
    let gambar = '', qris = '';
    const barisRek = (k) => '<div class="baris-rek" data-rek><input class="input" placeholder="Bank / e-wallet" maxlength="40" value="' + esc(k[0] || '') + '" aria-label="Nama bank"><input class="input" placeholder="Nomor rekening" inputmode="numeric" maxlength="40" value="' + esc(k[1] || '') + '" aria-label="Nomor rekening"><input class="input" placeholder="Atas nama" maxlength="60" value="' + esc(k[2] || '') + '" aria-label="Atas nama"><button type="button" class="btn-ikon" data-hapus-rek aria-label="Hapus rekening">' + ik('trash') + '</button></div>';
    const L = formLembar('Galang donasi',
      '<div class="banner" style="margin-bottom:12px">' + ik('help') + '<span>Penggalangan tayang setelah <b>disetujui superadmin</b>. Isi data yang benar; laporan penipuan akan ditindak.</span></div>' +
      '<div class="field"><span>Foto penggalangan</span><div class="foto-slot lebar" data-gambar>' + ik('image') + '<small>Pilih foto</small><input type="file" accept="image/*" aria-label="Pilih foto donasi"></div></div>' +
      '<label class="field"><span>Judul</span><input name="judul" maxlength="140" required placeholder="Contoh: Bantu korban kebakaran di Kalibobo"></label>' +
      '<label class="field"><span>Ringkasan singkat</span><input name="ringkas" maxlength="240" placeholder="Satu kalimat: siapa yang dibantu dan untuk apa"></label>' +
      '<div class="field"><span>Cerita & rincian kebutuhan</span>' + LN.Editor.html('isi', '', 'Ceritakan kejadiannya, siapa yang dibantu, dan dana dipakai untuk apa.') + '</div>' +
      '<label class="field"><span>Nama penggalang (perorangan/lembaga)</span><input name="penggalang" maxlength="100" value="' + esc((Api.user && Api.user.nama) || '') + '"></label>' +
      '<div class="baris" style="gap:10px"><label class="field" style="flex:1"><span>Target dana (opsional)</span><input name="target" type="number" min="0" step="1000" inputmode="numeric" placeholder="Rp"></label>' +
      '<label class="field" style="flex:1"><span>Batas waktu</span><input name="batas_waktu" type="date" value="' + new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10) + '"></label></div>' +
      '<div class="field"><span>Rekening tujuan (maks. 5)</span><div data-rek-daftar>' + barisRek([]) + '</div><button type="button" class="btn btn-soft btn-kecil" data-tambah-rek style="margin-top:6px">' + ik('plus') + ' Tambah rekening</button></div>' +
      '<div class="field"><span>Gambar QRIS (opsional)</span><div class="foto-slot" data-qris-slot>' + ik('grid') + '<small>Unggah QRIS</small><input type="file" accept="image/*" aria-label="Pilih gambar QRIS"></div></div>' +
      '<label class="field"><span>Nomor WA untuk konfirmasi (opsional)</span><input name="wa" type="tel" inputmode="tel" placeholder="08…"></label>' +
      LN.Legal.pernyataan(),
      async (d) => {
        d.gambar = gambar; d.qris = qris; d.setuju = !!d.setuju;
        if (!d.setuju) return { ok: false, pesan: 'Centang pernyataan tanggung jawab dulu.' };
        d.rekening = LN.$$('[data-rek]', L).map(b => LN.$$('input', b).map(i => i.value.replace(/\|/g, ' ').trim())).filter(k => k[0] && k[1]).map(k => k.join(' | ')).join('\n');
        const r = await Api.post('donasiKirim', d); if (r.ok) segarkanSemua(); return r;
      }, { tombol: 'Ajukan' });
    LN.Editor.pasang(L);
    pasangUnggah(L.querySelector('[data-gambar]'), u => { gambar = u; }, () => { gambar = ''; });
    pasangUnggah(L.querySelector('[data-qris-slot]'), u => { qris = u; }, () => { qris = ''; });
    L.addEventListener('click', e => {
      if (e.target.closest('[data-tambah-rek]')) { const w = L.querySelector('[data-rek-daftar]'); if (w.children.length < 5) w.insertAdjacentHTML('beforeend', barisRek([])); else UI.toast('Maksimal 5 rekening.'); }
      const h = e.target.closest('[data-hapus-rek]'); if (h) { const w = L.querySelector('[data-rek-daftar]'); if (w.children.length > 1) h.closest('[data-rek]').remove(); else LN.$$('input', h.closest('[data-rek]')).forEach(i => { i.value = ''; }); }
    });
  }

  async function lapor(jenis, id) {
    if (!butuhLogin('Masuk untuk melaporkan isi yang melanggar.')) return;
    const j = await UI.tanya({ judul: 'Laporkan', isi: 'Laporan Anda dibaca admin. Isi yang dilaporkan beberapa warga otomatis disembunyikan sementara.', pilihan: ['Penipuan', 'Nomor/link salah', 'SARA / kasar', 'Spam', 'Lainnya'], label: 'Keterangan (opsional)', ya: 'Kirim laporan', bahaya: true });
    if (!j) return;
    UI.hasil(await Api.post('lapor', { jenis: jenis, id: id, alasan: j.pilihan, catatan: j.teks }));
  }

  // ───────────────────── KLIK GLOBAL ─────────────────────
  const AKSI = {
    ke: el => LN.ke(el.dataset.h),
    katBeranda: el => { st.katBeranda = el.dataset.k; const s = document.getElementById('bagKategori'); if (s) { const tmp = document.createElement('div'); tmp.innerHTML = halBeranda(); const baru = tmp.querySelector('#bagKategori'); if (baru) { const x = s.querySelector('.geser').scrollLeft; s.replaceWith(baru); baru.querySelector('.geser').scrollLeft = x; } } },
    katUmkm: el => { U.kat = el.dataset.k; U.batas = 24; render(true); },
    filterUmkm: () => bukaFilterUmkm(),
    tampilUmkm: () => { U.tampil = U.tampil === 'kotak' ? 'daftar' : 'kotak'; S.set('umkmTampil', U.tampil); render(true); },
    muatUmkm: () => { U.batas += 24; segarUmkm(); },
    resetUmkm: () => { Object.assign(U, { q: '', kat: '', distrik: '', urut: urutBawaan(), min: '', maks: '', buka: false, batas: 24 }); render(true); },
    hapusFilterUmkm: el => { const f = el.dataset.f; if (f === 'distrik') U.distrik = ''; if (f === 'harga') { U.min = ''; U.maks = ''; } if (f === 'buka') U.buka = false; segarUmkm(); const b = LN.$('[data-act="filterUmkm"]'); if (b) { const n = jumlahFilterUmkm(); b.classList.toggle('aktif', !!n); const i = b.querySelector('i'); if (i) { if (n) i.textContent = n; else i.remove(); } } },
    katForum: (el, e) => { if (e) e.preventDefault(); st.katForum = el.dataset.k; if (st.tabForum === 'berita') st.tabForum = 'baru'; if (location.hash !== '#/forum') LN.ke('#/forum'); else render(true); },
    tabForum: el => { st.tabForum = el.dataset.t; st.katForum = ''; if (location.hash !== '#/forum') LN.ke('#/forum'); else render(true); },
    suka: el => Suka.tekan(el),
    bagiDarurat: el => KartuDarurat.bagikan(el),
    galangDonasi: () => formDonasi(),
    bayarDonasi: el => bayarDonasi(el.dataset.id),
    bagiDonasi: el => bagiDonasi(el.dataset.id),
    laporDonasi: el => lapor('donasi', el.dataset.id),
    menuPos: el => menuPos(el.dataset.id),
    fokusKomentar: () => { const t = LN.$('.tulis-komentar textarea'); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.focus(); } else if (!Api.user) Auth.buka({ alasan: 'Masuk untuk berkomentar.' }); },
    katPos: () => {
      const f = document.getElementById('formPos'); if (!f) return;
      const kats = I.katForum.filter(x => x.kode !== 'berita');
      const L = UI.lembar({ judul: 'Pilih topik', isi: '<div class="kartu menu-daftar">' + kats.map(k => '<button data-k="' + esc(k.kode) + '">' + ik(window.ik.ada(k.ikon) ? k.ikon : 'tag') + esc(k.nama) + (f.dataset.kat === k.kode ? '<span class="kanan">' + ik('check') + '</span>' : '') + '</button>').join('') + '</div>' });
      L.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f.dataset.kat = b.dataset.k; f.querySelector('.tp-pill span').textContent = (kats.find(k => k.kode === b.dataset.k) || {}).nama || b.dataset.k; const d = S.get('drafPos', {}) || {}; d.kategori = b.dataset.k; S.set('drafPos', d); UI.tutup(); });
    },
    hapusFotoPos: () => { const d = S.get('drafPos', {}) || {}; delete d.gambar; S.set('drafPos', d); const w = document.getElementById('tpFoto'); if (w) { w.hidden = true; w.innerHTML = ''; } },
    tutupPos: () => { if (hashSebelum && hashSebelum !== '#/forum/baru') history.back(); else LN.ke('#/forum'); },
    kembaliForum: (el, e) => { if (/^#\/forum(\/baru)?$/.test(hashSebelum) || /^#\/(info|cari)/.test(hashSebelum)) { if (hashSebelum !== '#/forum/baru') { e.preventDefault(); history.back(); } } },
    balasKomentar: el => aturBalas(el),
    menuChat: (el, e) => Chat.menu(el, e),
    infoChat: () => UI.lembar({ judul: 'Aturan ruang chat', isi: '<ul class="tumpuk" style="padding-left:20px"><li>Saling menghormati. Dilarang SARA, kata kasar, dan ancaman.</li><li>Jangan membagikan OTP, PIN, kata sandi, foto KTP, atau data rekening.</li><li>Jual beli dilakukan langsung antarwarga dan menjadi tanggung jawab masing-masing.</li><li>Pesan yang melanggar bisa dilaporkan dan dihapus admin. Pesan lebih dari 30 hari tidak ditampilkan.</li></ul><p class="muted kecil" style="margin-top:12px"><a href="#/legal/syarat" data-legal="syarat">Syarat & Ketentuan</a> · <a href="#/legal/disclaimer" data-legal="disclaimer">Disclaimer</a></p>' }),
    saranBot: el => Chat.tanya(el.dataset.t),
    hapusBot: async () => { if (await UI.konfirmasi({ judul: 'Hapus riwayat?', isi: 'Riwayat tanya-jawab di HP ini akan dihapus.', ya: 'Hapus' })) { S.del('bot:riwayat'); Chat.gambarBot(); } },
    muatDir: () => { st.batasDir += 20; document.getElementById('daftarDir').innerHTML = daftarDir(); },
    produk: el => bukaProduk(el.dataset.id),
    keLapak: (el, e) => { e.preventDefault(); LN.ke(el.getAttribute('href')); },
    berita: el => bukaBerita(el.dataset.id),
    loker: el => bukaLoker(el.dataset.id),
    pengumuman: el => bukaPengumuman(el.dataset.id),
    bagikanUmum: el => { const p = D.pengumuman.find(x => x.id === el.dataset.id); if (p) LN.bagikan({ title: p.judul, text: p.judul + '\n\n' + LN.teksPolos(p.isi).slice(0, 300), url: LN.linkBagi('pengumuman', p.id, '#/info/pengumuman/' + p.id) }); },
    tambahKeranjang: el => { Keranjang.tambah(el.dataset.id); UI.toast('Masuk keranjang.', 'ok'); },
    menuLink: el => {
      const l = D.links.find(x => x.id === el.dataset.id); if (!l) return;
      UI.lembar({ judul: l.judul, isi: '<p class="muted" style="margin-bottom:12px">' + esc(l.deskripsi || '') + '</p><div class="kartu menu-daftar">' +
        '<a href="' + esc(amanUrl(l.url)) + '"' + (/^tel:/.test(l.url) ? '' : ' target="_blank" rel="noopener"') + ' data-klik="link:' + esc(l.id) + '">' + ik(/^tel:/.test(l.url) ? 'phone' : 'external') + 'Buka<span class="kanan">' + ik('chevr') + '</span></a>' +
        '<button data-salin="' + esc(l.url.replace(/^tel:/, '')) + '">' + ik('copy') + 'Salin</button>' +
        '<button data-act="bagikanLink" data-id="' + esc(l.id) + '">' + ik('share') + 'Bagikan</button>' +
        '<button data-act="lapor" data-jenis="link" data-id="' + esc(l.id) + '" style="color:var(--bad)">' + ik('flag') + 'Laporkan</button></div>' +
        '<p class="catatan-aman">' + ik('shield') + '<span>Info publik kiriman warga/admin. Pastikan kebenarannya sebelum bertransaksi. <a href="#/legal/disclaimer" data-legal="disclaimer">Disclaimer</a></span></p>' });
    },
    bagikanLink: el => { const l = D.links.find(x => x.id === el.dataset.id); if (l) LN.bagikan({ title: l.judul, text: l.judul + ' — dari ' + (LN.cfg.nama_app || 'Link Nabire'), url: l.url.replace(/^tel:/, '') }); },
    bagikanProduk: el => { const p = I.produk[el.dataset.id]; if (p) LN.bagikan({ title: p.nama, text: p.nama + ' ' + LN.rp(p.harga) + ' di ' + (LN.cfg.nama_app || 'Link Nabire'), url: LN.linkBagi('produk', p.id, '#/produk/' + p.id) }); },
    bagikanLapak: el => { const l = I.lapak[el.dataset.id]; if (l) LN.bagikan({ title: l.nama, text: l.nama + ' di ' + (LN.cfg.nama_app || 'Link Nabire'), url: LN.linkBagi('lapak', l.id, '#/lapak/' + l.id) }); },
    bagikanLoker: el => { const k = D.loker.find(x => x.id === el.dataset.id); if (k) LN.bagikan({ title: 'Lowongan: ' + k.posisi, text: 'Lowongan ' + k.posisi + (k.perusahaan ? ' di ' + k.perusahaan : ''), url: LN.linkBagi('loker', k.id, '#/info/loker/' + k.id) }); },
    bagikanBerita: el => { const b = D.berita.find(x => x.id === el.dataset.id); if (b) LN.bagikan({ title: b.judul, text: b.judul, url: LN.linkBagi('berita', b.id, '#/info/berita/' + b.id) }); },
    bagikanTopik: el => { const id = el && el.dataset && el.dataset.id; const t = id && D.topik.find(x => x.id === id); LN.bagikan({ title: t ? (t.judul || 'Forum Warga') : 'Forum Warga', url: id ? LN.linkBagi('forum', id, '#/forum/' + id) : LN.linkBagi('forum', '', '#/forum') }); },
    lapor: el => lapor(el.dataset.jenis, el.dataset.id),
    menuKomentar: el => {
      const milik = el.dataset.milik === '1';
      const L = UI.lembar({ judul: 'Komentar', isi: '<div class="kartu menu-daftar">' + (milik ? '<button data-hapus>' + ik('trash') + 'Hapus komentar saya</button>' : '') + '<button data-act="lapor" data-jenis="komentar" data-id="' + esc(el.dataset.id) + '" style="color:var(--bad)">' + ik('flag') + 'Laporkan</button></div>' });
      const h = L.querySelector('[data-hapus]');
      if (h) h.onclick = async () => { const r = await Api.post('kirimanHapus', { jenis: 'komentar', id: el.dataset.id }); if (UI.hasil(r)) { UI.tutup(); const m = location.hash.match(/#\/forum\/(.+)/); if (m) muatTopik(decodeURIComponent(m[1])); } };
    },
    masuk: () => Auth.buka(),
    daftar: () => Auth.buka({ tab: 'daftar' }),
    gantiSandi: () => formSandi(),
    katBerita: el => { sb.kat = el.dataset.k; sb.batas = 30; render(true); },
    muatBerita: () => { sb.batas += 30; document.getElementById('daftarBerita').innerHTML = daftarBerita(); },
    segarBerita: async el => { UI.sibuk(el, true); const r = await Api.get({ aksi: 'public' }); UI.sibuk(el, false); if (r.ok) { LN.cachePub.simpan(r.data); pakai(r.data); render(true); UI.toast('Berita diperbarui.', 'ok'); } else UI.toast(r.pesan, 'bad'); },
    muatWeb: () => { const f = document.getElementById('webFrame'); if (f) { LN.$('.web-muat') && (LN.$('.web-muat').hidden = false); f.src = f.src; } },
    keluar: async () => { if (await UI.konfirmasi({ judul: 'Keluar?', isi: 'Anda akan keluar dari akun ini di HP ini.', ya: 'Keluar' })) Auth.keluar(); },
    tema: () => { LN.tema.ganti(); render(true); },
    pasang: () => LN.pwa.pasang(),
    profil: () => formProfil(),
    lapakForm: () => formLapak(),
    produkForm: el => formProduk(el.dataset.id),
    kirimLink: () => formLink(),
    kirimBerita: () => formBerita(),
    kirimLoker: () => formLoker(),
    topikBaru: () => LN.ke('#/forum/baru'),
    hapusKiriman: async el => {
      if (!(await UI.konfirmasi({ judul: 'Hapus kiriman?', isi: 'Kiriman ini akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
      if (UI.hasil(await Api.post('kirimanHapus', { jenis: el.dataset.jenis, id: el.dataset.id }))) segarkanSemua();
    }
  };
  function klikGlobal(e) {
    const k = e.target.closest('[data-klik]');
    if (k) { const [j, id] = k.dataset.klik.split(':'); Api.klik(j, id); }
    const s = e.target.closest('[data-salin]');
    if (s) { LN.salin(s.dataset.salin); return; }
    const lihat = e.target.closest('[data-lihat]');
    if (lihat) { const i = lihat.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; return; }
    const el = e.target.closest('[data-act]');
    if (el && AKSI[el.dataset.act]) { if (el.tagName === 'BUTTON' || el.dataset.act === 'keLapak') e.preventDefault(); AKSI[el.dataset.act](el, e); return; }
    if (e.target.closest('#fab')) bukaKeranjang();
    if (e.target.closest('#fabChat')) LN.ke('#/chat');
    if (e.target.closest('#btnPasang')) LN.pwa.pasang();
  }
  // kolom tulis komentar/chat: tinggi mengikuti isi; Enter = kirim di chat (Shift+Enter = baris baru)
  document.addEventListener('input', e => { const t = e.target; if (t.matches('.tulis-baris textarea, .wa-tulis textarea, .tulis-pos textarea')) { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches('.wa-tulis textarea') && window.matchMedia('(pointer:fine)').matches) { e.preventDefault(); const f = e.target.form; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-act-ubah="distrikUmkm"]')) { st.distrikUmkm = e.target.value; render(true); }
    if (e.target.matches('[data-act-ubah="sumberBerita"]')) { sb.sumber = e.target.value; sb.batas = 30; document.getElementById('daftarBerita').innerHTML = daftarBerita(); }
  });
  document.addEventListener('submit', async e => {
    const fl = e.target.closest('[data-lengkapi]');
    if (fl) {
      e.preventDefault();
      const d = {}; new FormData(fl).forEach((v, k) => { d[k] = String(v).trim(); });
      if (!d.wa || !d.distrik) { UI.toast('Nomor HP dan distrik wajib diisi.', 'bad'); return; }
      if (!Api.user.setuju && !d.setuju) { UI.toast('Centang persetujuan Syarat & Ketentuan dulu.', 'bad'); return; }
      if (!Api.user.punya_sandi) {
        if (nilaiSandi(d.sandi || '') < 2) { UI.toast('Kata sandi minimal 8 karakter, berisi huruf dan angka.', 'bad'); return; }
        if (d.sandi !== d.ulang) { UI.toast('Ulangi kata sandi belum sama.', 'bad'); return; }
      }
      const b = fl.querySelector('[type=submit]'); UI.sibuk(b, true);
      const r = await Api.post('lengkapiAkun', { nama: d.nama, wa: d.wa, distrik: d.distrik, kelurahan: d.kelurahan, sandi: d.sandi || '', setuju: !!d.setuju });
      UI.sibuk(b, false);
      if (!UI.hasil(r)) return;
      Auth.setUser(r.data.user); SAYA = null;
      LN.ke('#/akun');
      return;
    }
    const fc = e.target.closest('[data-chat]');
    if (fc) { e.preventDefault(); Chat.kirim(fc); return; }
    const fbot = e.target.closest('[data-bot]');
    if (fbot) { e.preventDefault(); const t = fbot.isi.value; fbot.isi.value = ''; fbot.isi.style.height = ''; Chat.tanya(t); return; }
    const f = e.target.closest('[data-komentar]');
    if (!f) return;
    e.preventDefault();
    if (!butuhLengkap()) return;
    const isi = f.isi.value.trim(); if (!isi) return;
    const b = f.querySelector('.wa-kirim') || f.querySelector('button[type=submit], button:not([type])'); UI.sibuk(b, true);
    const r = await Api.post('komentarBuat', { topik_id: f.dataset.komentar, isi: isi, balas_id: f.balas_id ? f.balas_id.value : '' });
    UI.sibuk(b, false);
    if (UI.hasil(r)) {
      f.isi.value = '';
      const idBaru = r.data && r.data.id;
      // berita "maya" sekarang jadi topik nyata: pakai alamat barunya
      if (r.data && r.data.topik_id && r.data.topik_id !== f.dataset.komentar) { try { history.replaceState(history.state, '', '#/forum/' + r.data.topik_id); hashLama = location.hash; } catch (x) { } }
      await muatTopik(r.data && r.data.topik_id || f.dataset.komentar);
      const el = idBaru && document.getElementById('k-' + idBaru); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      Api.get({ aksi: 'public' }).then(p => { if (p.ok) { LN.cachePub.simpan(p.data); pakai(p.data); } });
    }
  });

  // ───────────────────── HALAMAN LEGAL ─────────────────────
  function halLegal(j) {
    if (!LN.Legal.JENIS[j]) j = 'disclaimer';
    const lain = Object.keys(LN.Legal.JENIS).filter(x => x !== j);
    return '<article class="legal-hal"><span class="legal-ikon">' + ik(LN.Legal.ikon(j)) + '</span><h1 class="judul-hal">' + esc(LN.Legal.judul(j)) + '</h1>' +
      '<p class="muted kecil" style="margin-bottom:14px">' + esc(LN.cfg.nama_app || 'Link Nabire') + ' · versi ' + esc(LN.cfg.legal_versi || '1') + '</p>' +
      '<div class="kartu pad"><div class="artikel legal">' + LN.Legal.html(j) + '</div></div>' +
      '<div class="daftar dua" style="margin-top:14px">' + lain.map(x => '<a class="item" href="#/legal/' + x + '"><span class="item-ikon">' + ik(LN.Legal.ikon(x)) + '</span><span class="item-teks"><span class="item-judul">' + esc(LN.Legal.judul(x)) + '</span></span>' + ik('chevr') + '</a>').join('') + '</div></article>';
  }

  // ───────────────────── CHAT: ruang warga + asisten (gaya WhatsApp) ─────────────────────
  const warnaNama = id => { let h = 0; String(id || '').split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h % 8; };
  function jamPendek(iso) {
    if (!iso) return '';
    const w = LN.wit(iso), kini = LN.wit(), kemarin = LN.wit(Date.now() - 864e5);
    if (w.tgl === kini.tgl) return w.jam.replace(':', '.');
    if (w.tgl === kemarin.tgl) return 'Kemarin';
    return w.tgl.slice(8, 10) + '/' + w.tgl.slice(5, 7) + '/' + w.tgl.slice(2, 4);
  }
  function avatarRuang(r, bot) {
    if (bot) return '<span class="wa-avatar bot">' + ik('bot') + '</span>';
    return '<span class="wa-avatar" data-wn="' + warnaNama(r.id) + '">' + ik(r.ikon && window.ik.ada(r.ikon) ? r.ikon : 'chats') + '</span>';
  }
  function tulisChat(attr, ph) {
    return '<form class="wa-tulis" ' + attr + '><div class="balas-ke" hidden><span></span><button type="button" class="btn-ikon kecil" data-batal-balas-chat aria-label="Batal membalas">' + ik('x') + '</button></div>' +
      '<div class="wa-tulis-baris"><div class="wa-kolom"><button type="button" class="btn-ikon wa-emoji" data-emoji-tombol aria-label="Emoji">' + ik('smile') + '</button>' +
      '<textarea name="isi" rows="1" maxlength="500" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" enterkeyhint="send"></textarea></div>' +
      '<button class="wa-kirim" aria-label="Kirim">' + ik('send') + '</button></div><div class="emoji-panel" hidden></div></form>';
  }
  const Chat = {
    timer: null, timerRingkas: null, ver: '', ruang: '', pesan: [], balas: null, ringkas: null, sibuk: false, batasBaca: null,
    aktif: () => LN.cfg.chat_aktif === 'on' && (LN.cfg.chat_warga === 'on' || LN.cfg.chat_bot === 'on'),
    wargaAktif: () => LN.cfg.chat_aktif === 'on' && LN.cfg.chat_warga === 'on',
    daftarRuang() { try { const r = JSON.parse(LN.cfg.chat_ruang || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } },
    // ---- pesan belum dibaca (disimpan per HP) ----
    bacaTerakhir(id) { let b = S.get('chatBaca:' + id); if (!b) { b = new Date(Date.now() - 864e5).toISOString(); S.set('chatBaca:' + id, b); } return b; },
    belumDibaca(id) {
      const x = this.ringkas && this.ringkas[id]; if (!x) return 0;
      const baca = this.bacaTerakhir(id), saya = Api.user && Api.user.id;
      return (x.waktu || []).filter(w => w[0] > baca && (!saya || w[1] !== saya)).length;
    },
    totalBelum() { return this.wargaAktif() ? this.daftarRuang().reduce((n, r) => n + this.belumDibaca(r.id), 0) : 0; },
    tandaiBaca(id) {
      const akhir = this.pesan.length ? this.pesan[this.pesan.length - 1].dibuat : new Date().toISOString();
      if (akhir > (S.get('chatBaca:' + id) || '')) S.set('chatBaca:' + id, akhir);
      perbaruiLencanaChat();
    },
    async tarikRingkas() {
      if (!this.wargaAktif()) return;
      const r = await Api.get({ aksi: 'chat' });
      if (r.ok && r.data.ruang) { this.ringkas = r.data.ruang; this.gambarRingkas(); perbaruiLencanaChat(); }
    },
    /** Cek pesan baru di latar setiap 90 detik (untuk angka di tombol chat). */
    pantau() {
      clearInterval(this.timerRingkas);
      if (!this.wargaAktif()) return;
      this.tarikRingkas();
      this.timerRingkas = setInterval(() => { if (!document.hidden && !/^#\/chat/.test(location.hash)) this.tarikRingkas(); }, 90000);
    },
    berhenti() { clearTimeout(this.timer); this.timer = null; },
    jadwal(ms) { this.berhenti(); this.timer = setTimeout(() => this.tarik(), ms); },
    terakhirAksi: Date.now(),
    idle() { return Date.now() - this.terakhirAksi > 120000; },
    async tarik(paksa) {
      const h = location.hash;
      if (!/^#\/chat/.test(h)) return this.berhenti();
      if (document.hidden) return this.jadwal(15000);
      const m = h.match(/^#\/chat\/r\/([\w-]+)/);
      if (m) {
        const r = await Api.get({ aksi: 'chat', ruang: m[1] });
        if (!/^#\/chat\/r\//.test(location.hash)) return;
        if (r.ok && r.data.mati) { const w = document.getElementById('chatPesan'); if (w) w.innerHTML = kosong('chats', 'Chat warga dimatikan', 'Admin sedang menonaktifkan ruang chat.'); return; }
        if (r.ok && (paksa || r.data.ver !== this.ver || this.ruang !== m[1])) { this.ver = r.data.ver; this.ruang = m[1]; this.pesan = r.data.pesan || []; this.gambarPesan(); }
        this.jadwal(this.idle() ? 20000 : 7000);
      } else if (h === '#/chat') { await this.tarikRingkas(); this.jadwal(30000); }
    },
    // ---- daftar obrolan ----
    hub() {
      if (!this.aktif()) return kosong('chats', 'Chat belum diaktifkan', 'Admin dapat menyalakan chat dari dasbor.');
      const bot = LN.cfg.chat_bot === 'on', warga = this.wargaAktif();
      const rb = this.riwayat(), akhirBot = rb[rb.length - 1];
      return '<div class="wa-hub"><div class="kepala-hal"><h1 class="judul-hal">Chat</h1>' + (Api.user ? '' : '<button class="btn-kepala lembut" data-act="masuk">' + ik('user') + '<span>Masuk</span></button>') + '</div>' +
        '<div class="wa-daftar">' +
        (bot ? '<a class="wa-baris" href="#/chat/bot">' + avatarRuang(null, true) + '<span class="wa-baris-isi"><span class="wa-baris-atas"><b>' + esc(LN.cfg.bot_nama || 'Asisten') + ' <span class="lencana info">Asisten</span></b><time>' + (akhirBot && akhirBot.w ? esc(jamPendek(akhirBot.w)) : '') + '</time></span>' +
          '<span class="wa-baris-bawah"><span class="pratinjau">' + esc(akhirBot ? (akhirBot.r === 'u' ? 'Anda: ' : '') + LN.teksPolos(akhirBot.t).slice(0, 80) : 'Tanya cara pakai aplikasi, nomor penting, lapak, loker') + '</span></span></span></a>' : '') +
        (warga ? '<div id="chatRuang">' + this.daftarRuang().map(r => this.barisRuang(r)).join('') + '</div>' : '') + '</div>' +
        (LN.cfg.wa_admin ? '<a class="wa-baris admin" href="' + esc(LN.waUrl(LN.cfg.wa_admin, 'Halo admin ' + (LN.cfg.nama_app || 'Link Nabire') + ',')) + '" target="_blank" rel="noopener"><span class="wa-avatar wa">' + ik('whatsapp') + '</span><span class="wa-baris-isi"><span class="wa-baris-atas"><b>Hubungi admin</b>' + ik('external') + '</span><span class="wa-baris-bawah"><span class="pratinjau">Lewat WhatsApp: verifikasi akun, laporan, kerja sama</span></span></span></a>' : '') +
        '<p class="muted kecil tengah" style="margin-top:16px">' + ik('lock') + ' Jaga sopan santun. Jangan bagikan OTP, PIN, atau data pribadi. <a href="#/legal/syarat">Syarat & Ketentuan</a></p></div>';
    },
    barisRuang(r) {
      const x = this.ringkas && this.ringkas[r.id], t = x && x.terakhir, n = this.belumDibaca(r.id);
      const saya = Api.user && t && t.uid === Api.user.id;
      return '<a class="wa-baris' + (n ? ' ada-baru' : '') + '" href="#/chat/r/' + esc(r.id) + '">' + avatarRuang(r) +
        '<span class="wa-baris-isi"><span class="wa-baris-atas"><b>' + esc(r.nama) + '</b><time>' + (t ? esc(jamPendek(t.dibuat)) : '') + '</time></span>' +
        '<span class="wa-baris-bawah"><span class="pratinjau">' + (t ? (saya ? ik('cek2') + ' ' : '<b>' + esc(String(t.nama).split(' ')[0]) + ':</b> ') + esc(t.isi) : esc(r.ket || 'Belum ada pesan')) + '</span>' +
        (n ? '<span class="wa-angka" aria-label="' + n + ' pesan belum dibaca">' + (n > 99 ? '99+' : n) + '</span>' : '') + '</span></span></a>';
    },
    gambarRingkas() { const w = document.getElementById('chatRuang'); if (w) w.innerHTML = this.daftarRuang().map(r => this.barisRuang(r)).join(''); },
    // ---- ruang obrolan (layar penuh) ----
    halRuang(id) {
      const r = this.daftarRuang().find(x => x.id === id);
      if (!r || !this.wargaAktif()) return kosong('chats', 'Ruang tidak ditemukan', '', '<a class="btn btn-soft" href="#/chat">Kembali ke Chat</a>');
      if (this.ruang !== id) { this.pesan = []; this.ver = ''; }
      this.balas = null; this.batasBaca = this.bacaTerakhir(id); this._sudahGulir = false;
      const n = this.ringkas && this.ringkas[id] ? this.ringkas[id].n : 0;
      return '<section class="wa-layar" data-ruang="' + esc(id) + '"><header class="wa-kepala"><a class="btn-ikon" href="#/chat" aria-label="Kembali">' + ik('chevl') + '</a>' + avatarRuang(r) +
        '<span class="wa-judul"><b>' + esc(r.nama) + '</b><small>' + esc(r.ket || 'Ruang obrolan warga') + (n ? ' · ' + n + ' pesan' : '') + '</small></span>' +
        '<button class="btn-ikon" data-act="infoChat" aria-label="Aturan chat">' + ik('help') + '</button></header>' +
        '<div class="wa-isi" id="chatPesan" aria-live="polite"><div class="skeleton" style="height:52px;margin:10px 0;width:66%;border-radius:12px"></div><div class="skeleton" style="height:52px;margin:10px 0 10px auto;width:56%;border-radius:12px"></div></div>' +
        (Api.user ? tulisChat('data-chat="' + esc(id) + '"', 'Ketik pesan') : '<div class="wa-tulis tamu"><button class="btn btn-primary btn-blok" data-act="masuk">' + ik('user') + ' Masuk untuk ikut mengobrol</button></div>') + '</section>';
    },
    gambarPesan() {
      const w = document.getElementById('chatPesan'); if (!w) return;
      const dekatBawah = w.scrollTop + w.clientHeight >= w.scrollHeight - 140;
      const saya = Api.user;
      if (!this.pesan.length) { w.innerHTML = '<div class="wa-info"><span>' + ik('lock') + ' Belum ada pesan. Sapa warga lain untuk memulai obrolan.</span></div>'; return; }
      let hariLalu = '', html = '<div class="wa-info"><span>' + ik('lock') + ' Pesan di ruang ini dapat dibaca semua warga. Jangan bagikan data pribadi.</span></div>', garis = false;
      this.pesan.forEach((m, i) => {
        const hari = labelHari(m.dibuat);
        if (hari !== hariLalu) { html += '<div class="wa-tanggal"><span>' + esc(hari) + '</span></div>'; hariLalu = hari; }
        const milik = saya && m.penulis.id && m.penulis.id === saya.id;
        if (!garis && this.batasBaca && !milik && m.dibuat > this.batasBaca && !this._sudahGulir) {
          const n = this.pesan.slice(i).filter(x => !(saya && x.penulis.id === saya.id)).length;
          html += '<div class="wa-belum" id="waBelum"><span>' + n + ' pesan belum dibaca</span></div>'; garis = true;
        }
        const sebelum = this.pesan[i - 1];
        const lanjut = sebelum && sebelum.penulis.id === m.penulis.id && labelHari(sebelum.dibuat) === hari && Date.parse(m.dibuat) - Date.parse(sebelum.dibuat) < 300000;
        const wn = warnaNama(m.penulis.id || m.penulis.nama), besar = !m.balas && LN.emojiSaja(m.isi);
        html += '<div class="wa-pesan' + (milik ? ' saya' : '') + (lanjut ? ' lanjut' : '') + '" id="m-' + esc(m.id) + '">' + (milik ? '' : (lanjut ? '<span class="avatar kecil kosong"></span>' : avatar(m.penulis, 'kecil'))) +
          '<div class="wa-gelembung' + (besar ? ' emoji-besar' : '') + '" data-act="menuChat" data-id="' + esc(m.id) + '" data-milik="' + (milik ? 1 : 0) + '" tabindex="0">' +
          (milik || lanjut ? '' : '<span class="wa-nama" data-wn="' + wn + '">' + esc(m.penulis.nama) + (m.penulis.admin ? ' <span class="lencana-admin">Admin</span>' : '') + (m.penulis.distrik ? '<small>~ ' + esc(m.penulis.distrik) + '</small>' : '') + '</span>') +
          (m.balas ? '<span class="wa-kutip" data-wn="' + warnaNama(m.balas.nama) + '" data-ke="' + esc(m.balas.id) + '"><b>' + esc(m.balas.nama) + '</b>' + esc(m.balas.isi) + '</span>' : '') +
          '<span class="wa-teks">' + tautkan(esc(m.isi)) + '<span class="wa-jam">' + esc(LN.wit(m.dibuat).jam.replace(':', '.')) + (milik ? ik('cek2') : '') + '</span></span></div></div>';
      });
      w.innerHTML = html;
      const belum = document.getElementById('waBelum');
      if (!this._sudahGulir && belum) belum.scrollIntoView({ block: 'center' });
      else if (dekatBawah || !this._sudahGulir) w.scrollTop = w.scrollHeight;
      this._sudahGulir = true;
      if (w.scrollTop + w.clientHeight >= w.scrollHeight - 160 || !belum) this.tandaiBaca(this.ruang);
    },
    async kirim(f) {
      const isi = f.isi.value.trim(); if (!isi || this.sibuk) return;
      if (!butuhLengkap()) return;
      this.sibuk = true; const b = f.querySelector('.wa-kirim'); b.disabled = true;
      const r = await Api.post('chatKirim', { ruang: f.dataset.chat, isi: isi, balas_id: this.balas ? this.balas.id : '' });
      this.sibuk = false; b.disabled = false;
      if (!r.ok) return UI.toast(r.pesan, 'bad');
      f.isi.value = ''; f.isi.style.height = ''; this.aturBalas(null); this.terakhirAksi = Date.now();
      this.batasBaca = null;
      const w = document.getElementById('chatPesan'); await this.tarik(true); if (w) w.scrollTop = w.scrollHeight;
    },
    aturBalas(m) {
      this.balas = m; const f = LN.$('.wa-tulis'); if (!f || !f.querySelector) return;
      const bar = f.querySelector('.balas-ke'); if (!bar) return;
      bar.hidden = !m;
      if (m) { bar.dataset.wn = warnaNama(m.penulis.id || m.penulis.nama); bar.querySelector('span').innerHTML = '<b>' + esc(m.penulis.nama) + '</b>' + esc(String(m.isi).slice(0, 90)); f.isi.focus(); }
    },
    menu(el, e) {
      if (e && e.target.closest('a')) return;
      const k = e && e.target.closest('[data-ke]');
      if (k) { const t = document.getElementById('m-' + k.dataset.ke); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.add('sorot'); setTimeout(() => t.classList.remove('sorot'), 1400); } return; }
      const m = this.pesan.find(x => x.id === el.dataset.id); if (!m) return;
      const milik = el.dataset.milik === '1';
      const L = UI.lembar({ judul: 'Pesan', isi: '<p class="muted" style="margin-bottom:12px">' + esc(String(m.isi).slice(0, 140)) + '</p><div class="kartu menu-daftar">' +
        (Api.user ? '<button data-c="balas">' + ik('reply') + 'Balas</button>' : '') + '<button data-c="salin">' + ik('copy') + 'Salin teks</button>' +
        (milik ? '<button data-c="hapus" style="color:var(--bad)">' + ik('trash') + 'Hapus pesan saya</button>' : '<button data-c="lapor" style="color:var(--bad)">' + ik('flag') + 'Laporkan</button>') + '</div>' });
      L.addEventListener('click', async ev => {
        const c = ev.target.closest('[data-c]'); if (!c) return;
        const a = c.dataset.c;
        if (a === 'salin') { UI.tutup(); LN.salin(m.isi); }
        if (a === 'balas') { UI.tutup(); setTimeout(() => this.aturBalas(m), 340); }
        if (a === 'lapor') { UI.tutup(); setTimeout(() => lapor('chat', m.id), 340); }
        if (a === 'hapus') { const r = await Api.post('kirimanHapus', { jenis: 'chat', id: m.id }); if (UI.hasil(r, 'Pesan dihapus.')) { UI.tutup(); this.tarik(true); } }
      });
    },
    // ---- asisten (layar penuh) ----
    riwayat() { return S.get('bot:riwayat', []); },
    simpanRiwayat(r) { S.set('bot:riwayat', r.slice(-40)); },
    halBot() {
      const nama = LN.cfg.bot_nama || 'Asisten';
      if (LN.cfg.chat_bot !== 'on') return kosong('bot', 'Asisten belum diaktifkan', '', '<a class="btn btn-soft" href="#/chat">Kembali</a>');
      return '<section class="wa-layar bot"><header class="wa-kepala"><a class="btn-ikon" href="#/chat" aria-label="Kembali">' + ik('chevl') + '</a>' + avatarRuang(null, true) +
        '<span class="wa-judul"><b>' + esc(nama) + '</b><small>' + (LN.cfg.bot_ai === 'on' ? 'Dibantu AI · jawaban bisa keliru' : 'Selalu aktif · menjawab dari data aplikasi') + '</small></span>' +
        '<button class="btn-ikon" data-act="hapusBot" aria-label="Hapus riwayat">' + ik('trash') + '</button></header>' +
        '<div class="wa-isi" id="botPesan">' + this.htmlBot() + '</div>' +
        '<div class="bot-saran" id="botSaran">' + this.saran().map(x => '<button class="chip" data-act="saranBot" data-t="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' +
        tulisChat('data-bot', 'Tanya sesuatu…') + '</section>';
    },
    saran() { return ['Nomor darurat', 'Grup WA Nabire', 'Kurir & ojek', 'Cara buka lapak', 'Info loker', 'Cara daftar akun', 'Lupa kata sandi']; },
    htmlBot() {
      const r = this.riwayat();
      const gel = (isi, jam, extra) => '<div class="wa-pesan"><span class="avatar kecil bot">' + ik('bot') + '</span><div class="wa-gelembung"><span class="wa-teks">' + isi + (jam ? '<span class="wa-jam">' + jam + '</span>' : '') + '</span>' + (extra || '') + '</div></div>';
      return '<div class="wa-info"><span>' + ik('bot') + ' Asisten menjawab dari panduan & data aplikasi. Riwayat hanya tersimpan di HP ini.</span></div>' +
        gel(esc(LN.cfg.bot_sapa || 'Halo! Ada yang bisa saya bantu?')) +
        r.map(x => x.r === 'u' ? '<div class="wa-pesan saya"><div class="wa-gelembung"><span class="wa-teks">' + esc(x.t) + '<span class="wa-jam">' + (x.w ? esc(LN.wit(x.w).jam.replace(':', '.')) : '') + ik('cek2') + '</span></span></div></div>'
          : gel(teksBot(x.t), x.w ? esc(LN.wit(x.w).jam.replace(':', '.')) : '', (x.h || '') + (x.ai ? '<span class="wa-ai">AI · periksa kembali</span>' : ''))).join('');
    },
    gambarBot(ketik) {
      const w = document.getElementById('botPesan'); if (!w) return;
      w.innerHTML = this.htmlBot() + (ketik ? '<div class="wa-pesan"><span class="avatar kecil bot">' + ik('bot') + '</span><div class="wa-gelembung"><span class="mengetik"><i></i><i></i><i></i></span></div></div>' : '');
      w.scrollTop = w.scrollHeight;
    },
    async tanya(t) {
      t = String(t || '').trim(); if (!t || this.sibuk) return;
      const r = this.riwayat(); r.push({ r: 'u', t: t, w: new Date().toISOString() }); this.simpanRiwayat(r);
      this.sibuk = true; this.gambarBot(true);
      const j = await jawabBot(t, r);
      this.sibuk = false;
      const r2 = this.riwayat(); r2.push(Object.assign({ r: 'b', w: new Date().toISOString() }, j)); this.simpanRiwayat(r2);
      this.gambarBot(false);
    }
  };
  LN.Chat = Chat;
  /** Angka pesan belum dibaca di tombol chat (melayang, header, navigasi bawah). */
  function perbaruiLencanaChat() {
    const n = Chat.totalBelum(), teks = n > 99 ? '99+' : String(n);
    LN.$$('#fabChat, #aksiTop a[href="#/chat"], #bnav a[href="#/chat"], #snav a[href="#/chat"]').forEach(el => {
      let b = el.querySelector('.lencana-chat');
      if (!n) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'lencana-chat'; el.appendChild(b); }
      b.textContent = teks; b.setAttribute('aria-label', n + ' pesan belum dibaca');
    });
  }
  function tautkan(teks) {
    return teks.replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer nofollow">$1</a>');
  }
  function teksBot(t) {
    let h = esc(t).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|\n)\s*[-*•]\s+/g, '$1• ');
    h = tautkan(h).replace(/\b(0\d{2,3}[-\s]?\d{3,4}[-\s]?\d{3,5}|1(?:10|12|13|15|19))\b/g, m => '<a href="tel:' + m.replace(/[^\d]/g, '') + '">' + m + '</a>');
    return h.replace(/\n/g, '<br>');
  }
  const KATA_ABAIKAN = 'yang di ke dari dan atau untuk dengan ini itu ada apa bagaimana cara gimana mau ingin saya aku kami bisa tolong mohon minta info nomor no nmr berapa dimana mana kapan siapa apakah adakah tidak sudah belum juga lagi dong ya kah nya cari carikan tampilkan lihat daftar semua kontak telepon hp wa whatsapp grup group link nabire'.split(' ');
  function kataKunci(t) { return String(t).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(k => k.length >= 3 && KATA_ABAIKAN.indexOf(k) < 0); }
  // Niat pencarian: kata di pertanyaan → jenis data yang dicari + tautan "Lihat semua"
  const NIAT = [
    { re: /darurat|polisi|ambulan|pemadam|damkar|kebakaran|basarnas|\bsar\b|gawat/, jenis: 'darurat', label: 'nomor darurat', semua: '#/direktori/darurat' },
    { re: /grup|group|\bwa\b|whatsapp/, jenis: 'link', kat: ['whatsapp'], label: 'grup WhatsApp', semua: '#/direktori/whatsapp' },
    { re: /kurir|ojek|antar|delivery/, jenis: 'link', kat: ['kurir'], label: 'kurir & ojek', semua: '#/direktori/kurir', pakaiKata: false },
    { re: /instagram|\big\b|facebook|\bfb\b|tiktok|youtube|sosmed|media sosial/, jenis: 'link', kat: ['instagram', 'facebook', 'tiktok', 'youtube'], label: 'akun media sosial', semua: '#/direktori' },
    { re: /rumah sakit|\brs\b|puskesmas|dokter|apotek|kesehatan|bidan|klinik/, jenis: 'link', kat: ['kesehatan'], label: 'kontak kesehatan', semua: '#/direktori/kesehatan', pakaiKata: false },
    { re: /kantor|dinas|pemerintah|kelurahan|distrik|bupati|dukcapil/, jenis: 'link', kat: ['pemerintahan'], label: 'kontak pemerintahan', semua: '#/direktori/pemerintahan', pakaiKata: false },
    { re: /kapal|pesawat|bandara|pelabuhan|tiket|speed|transport/, jenis: 'link', kat: ['transportasi'], label: 'kontak transportasi', semua: '#/direktori/transportasi', pakaiKata: false },
    { re: /nomor|kontak|telepon|telpon|\bhp\b|hubungi|call/, jenis: 'link', label: 'nomor & kontak', semua: '#/direktori' },
    { re: /loker|lowongan|kerja|karyawan/, jenis: 'loker', label: 'lowongan kerja', semua: '#/info/loker' },
    { re: /lapak|toko|umkm|jual|beli|produk|harga|pesan makanan/, jenis: 'umkm', label: 'produk & lapak', semua: '#/umkm' },
    { re: /pengumuman|pemadaman|listrik|air mati|jadwal/, jenis: 'umum', label: 'pengumuman', semua: '#/info/pengumuman' },
    { re: /berita|kabar|terkini/, jenis: 'berita', label: 'berita terbaru', semua: '#/info/berita' }
  ];
  function kartuHasilBot(hasil, label, semua) {
    if (!hasil.length) return '';
    return '<div class="bot-hasil-daftar">' + hasil.slice(0, 5).map(x => x.h).join('') + '</div>' +
      (semua ? '<a class="bot-semua" href="' + esc(semua) + '">' + ik('search') + ' Lihat semua' + (hasil.length > 5 ? ' (' + hasil.length + ')' : '') + ' ' + esc(label) + ik('chevr') + '</a>' : '');
  }
  function itemLinkBot(l) {
    const tel = /^tel:/.test(l.url);
    return '<a class="bot-hasil" href="' + esc(amanUrl(l.url)) + '"' + (tel ? '' : ' target="_blank" rel="noopener"') + '><span class="bh-ikon">' + ik(tel ? 'phone' : (window.ik.ada(kat(l.kategori).ikon) ? kat(l.kategori).ikon : 'link')) + '</span><span><b>' + esc(l.judul) + '</b><small>' + esc(tel ? LN.fmtNo(l.url) : (l.deskripsi || kat(l.kategori).nama)) + '</small></span>' + ik(tel ? 'phone' : 'external') + '</a>';
  }
  /** Asisten: cari data sesuai niat pertanyaan → tanya-jawab admin → AI (bila aktif) → saran. */
  async function jawabBot(t, riwayat) {
    const q = String(t).toLowerCase(), kata = kataKunci(t);
    const cocok = teks => { const x = String(teks || '').toLowerCase(); return kata.filter(k => x.indexOf(k) >= 0).length; };
    // 1) pencarian data sesuai niat
    const niat = NIAT.find(n => n.re.test(q));
    if (niat) {
      let hasil = [];
      const saring = (arr, f) => arr.map(x => ({ x: x, n: kata.length && niat.pakaiKata !== false ? cocok(f(x)) : 1 })).filter(o => o.n > 0 || !kata.length || niat.pakaiKata === false).sort((a, b) => b.n - a.n);
      if (niat.jenis === 'darurat') hasil = saring(D.darurat, d => d.nama + ' ' + d.keterangan).map(o => ({ h: '<a class="bot-hasil darurat" href="' + esc(LN.telUrl(o.x.nomor)) + '"><span class="bh-ikon">' + ik(window.ik.ada(o.x.ikon) ? o.x.ikon : 'phone') + '</span><span><b>' + esc(LN.rapiNama(o.x.nama)) + '</b><small>' + esc(LN.fmtNo(o.x.nomor)) + '</small></span>' + ik('phone') + '</a>' }));
      else if (niat.jenis === 'link') {
        let sumber = D.links.filter(l => !niat.kat || niat.kat.indexOf(l.kategori) >= 0);
        if (!niat.kat) sumber = sumber.filter(l => /^tel:/.test(l.url) || l.kategori === 'whatsapp' || l.kategori === 'kontak');
        let s1 = saring(sumber, l => l.judul + ' ' + l.deskripsi + ' ' + kat(l.kategori).nama);
        if (!s1.length && kata.length) s1 = sumber.map(x => ({ x: x, n: 0 }));   // kata tak cocok → tampilkan semua kategori itu
        hasil = s1.map(o => ({ h: itemLinkBot(o.x) }));
        if (!niat.kat && kata.length) hasil = saring(D.darurat, d => d.nama + ' ' + d.keterangan).filter(o => o.n > 0).map(o => ({ h: '<a class="bot-hasil darurat" href="' + esc(LN.telUrl(o.x.nomor)) + '"><span class="bh-ikon">' + ik('phone') + '</span><span><b>' + esc(LN.rapiNama(o.x.nama)) + '</b><small>' + esc(LN.fmtNo(o.x.nomor)) + '</small></span>' + ik('phone') + '</a>' })).concat(hasil);
      } else if (niat.jenis === 'loker') hasil = saring(D.loker, k => k.posisi + ' ' + k.perusahaan + ' ' + k.tempat).map(o => ({ h: '<a class="bot-hasil" href="#/info/loker"><span class="bh-ikon">' + ik('briefcase') + '</span><span><b>' + esc(o.x.posisi) + '</b><small>' + esc(o.x.perusahaan || 'Loker') + ' · s.d. ' + esc(LN.tanggal(o.x.batas_waktu)) + '</small></span>' + ik('chevr') + '</a>' }));
      else if (niat.jenis === 'umkm') {
        const pr = saring(D.produk, p => p.nama + ' ' + p.kategori + ' ' + p.deskripsi).filter(o => o.n > 0 || !kata.length).map(o => ({ h: '<a class="bot-hasil" href="#/lapak/' + esc(o.x.lapak_id) + '"><span class="bh-ikon foto">' + (LN.imgTag(o.x.foto1, '', 120) || ik('bag')) + '</span><span><b>' + esc(o.x.nama) + '</b><small>' + LN.rp(o.x.harga) + ' · ' + esc((I.lapak[o.x.lapak_id] || {}).nama || '') + '</small></span>' + ik('chevr') + '</a>' }));
        const lp = saring(D.lapak, l => l.nama + ' ' + l.deskripsi + ' ' + l.distrik).filter(o => o.n > 0).map(o => ({ h: '<a class="bot-hasil" href="#/lapak/' + esc(o.x.id) + '"><span class="bh-ikon">' + ik('store') + '</span><span><b>' + esc(o.x.nama) + '</b><small>Lapak · ' + esc(o.x.distrik) + '</small></span>' + ik('chevr') + '</a>' }));
        hasil = lp.concat(pr);
      } else if (niat.jenis === 'umum') hasil = D.pengumuman.map(p => ({ h: '<a class="bot-hasil" href="#/info/pengumuman"><span class="bh-ikon">' + ik('megaphone') + '</span><span><b>' + esc(p.judul) + '</b><small>' + esc(LN.teksPolos(p.isi).slice(0, 60)) + '</small></span>' + ik('chevr') + '</a>' }));
      else if (niat.jenis === 'berita') hasil = itemBerita().slice(0, 12).map(b => ({ h: '<a class="bot-hasil" href="' + esc(amanUrl(b.link) || '#/info/berita') + '"' + (b.link ? ' target="_blank" rel="noopener"' : '') + '><span class="bh-ikon">' + ik('news') + '</span><span><b>' + esc(b.judul) + '</b><small>' + esc(b.sumber) + ' · ' + esc(LN.relatif(b.terbit)) + '</small></span>' + ik('external') + '</a>' }));
      if (hasil.length) {
        // tambahkan jawaban tanya-jawab bila juga cocok (mis. "cara buka lapak")
        const fq = cocokFaq(q);
        const pembuka = fq && fq.s >= 3 && /cara|gimana|bagaimana|apa itu|kenapa|lupa/.test(q) ? fq.f.j + '\n\n' : '';
        return { t: pembuka + 'Saya menemukan **' + hasil.length + ' ' + niat.label + '**' + (kata.length && niat.pakaiKata !== false ? ' untuk "' + kata.join(' ') + '"' : '') + ':', h: kartuHasilBot(hasil, niat.label, niat.semua + (niat.jenis === 'link' && !niat.kat && kata.length ? '' : '')) };
      }
    }
    // 2) tanya-jawab admin
    const fq = cocokFaq(q);
    if (fq && fq.s >= 3) return { t: fq.f.j };
    // 3) pencarian umum di semua data
    const umum = [];
    if (kata.length) {
      D.darurat.forEach(d => { const n = cocok(d.nama + ' ' + d.keterangan); if (n) umum.push({ n: n + 1, h: '<a class="bot-hasil darurat" href="' + esc(LN.telUrl(d.nomor)) + '"><span class="bh-ikon">' + ik('phone') + '</span><span><b>' + esc(LN.rapiNama(d.nama)) + '</b><small>' + esc(LN.fmtNo(d.nomor)) + '</small></span>' + ik('phone') + '</a>' }); });
      D.links.forEach(l => { const n = cocok(l.judul + ' ' + l.deskripsi + ' ' + kat(l.kategori).nama); if (n) umum.push({ n: n, h: itemLinkBot(l) }); });
      D.lapak.forEach(l => { const n = cocok(l.nama + ' ' + l.deskripsi + ' ' + D.produk.filter(p => p.lapak_id === l.id).map(p => p.nama).join(' ')); if (n) umum.push({ n: n, h: '<a class="bot-hasil" href="#/lapak/' + esc(l.id) + '"><span class="bh-ikon">' + ik('store') + '</span><span><b>' + esc(l.nama) + '</b><small>Lapak · ' + esc(l.distrik) + '</small></span>' + ik('chevr') + '</a>' }); });
      D.loker.forEach(k => { const n = cocok(k.posisi + ' ' + k.perusahaan); if (n) umum.push({ n: n, h: '<a class="bot-hasil" href="#/info/loker"><span class="bh-ikon">' + ik('briefcase') + '</span><span><b>' + esc(k.posisi) + '</b><small>' + esc(k.perusahaan || 'Loker') + '</small></span>' + ik('chevr') + '</a>' }); });
      umum.sort((a, b) => b.n - a.n);
    }
    if (LN.cfg.bot_ai === 'on') {
      const r = await Api.post('botTanya', null, { tanya: t, riwayat: riwayat.slice(-7, -1).map(x => ({ r: x.r, t: x.t })), token: Api.token || '' });
      if (r.ok) return { t: r.data.jawab, ai: true, h: kartuHasilBot(umum, 'hasil pencarian', '#/cari/' + encodeURIComponent(kata.join(' '))) };
      if (r.kode !== 'NOAI') return { t: r.pesan, h: kartuHasilBot(umum, 'hasil pencarian', '#/cari/' + encodeURIComponent(kata.join(' '))) };
    }
    if (umum.length) return { t: 'Ini yang saya temukan untuk "' + kata.join(' ') + '":', h: kartuHasilBot(umum, 'hasil pencarian', '#/cari/' + encodeURIComponent(kata.join(' '))) };
    if (fq && fq.s >= 1.6) return { t: fq.f.j };
    return { t: 'Maaf, saya belum menemukan jawabannya. Coba tulis dengan kata lain, misalnya "nomor ambulans", "grup WA jual beli", atau "cara buka lapak".' + (LN.cfg.wa_admin ? ' Anda juga bisa bertanya langsung ke admin.' : ''), h: LN.cfg.wa_admin ? '<div class="bot-hasil-daftar"><a class="bot-hasil" href="' + esc(LN.waUrl(LN.cfg.wa_admin, 'Halo admin, saya mau bertanya: ' + t)) + '" target="_blank" rel="noopener"><span class="bh-ikon wa">' + ik('whatsapp') + '</span><span><b>Tanya admin lewat WhatsApp</b><small>Pertanyaan Anda ikut terkirim</small></span>' + ik('external') + '</a></div>' : '' };
  }
  function cocokFaq(q) {
    let faq = []; try { faq = JSON.parse(LN.cfg.bot_faq || '[]'); } catch (e) { }
    let terbaik = null, s = 0;
    faq.forEach(f => {
      let n = 0;
      String(f.t).toLowerCase().split(',').map(x => x.trim()).filter(Boolean).forEach(fr => {
        const kk = fr.split(/\s+/);
        if (q.indexOf(fr) >= 0) n += 3 + kk.length;
        else { const c = kk.filter(k => k.length >= 3 && q.indexOf(k) >= 0).length; if (c === kk.length) n += 2 + c; else n += c * 0.8; }
      });
      if (n > s) { s = n; terbaik = f; }
    });
    return terbaik ? { f: terbaik, s: s } : null;
  }
  function perbaruiFabChat() {
    const f = document.getElementById('fabChat'); if (!f || !D) return;
    const pos = LN.cfg.chat_posisi || 'kiri';
    f.classList.toggle('kanan', pos === 'kanan');
    f.hidden = !Chat.aktif() || pos === 'tidak' || /^#\/(chat|lengkapi)/.test(location.hash);
    perbaruiLencanaChat();
  }

  // ───────────────────── POPUP (promo/info & ajakan pasang aplikasi) ─────────────────────
  const Popup = {
    jadwal: false, antre: [], tampil: false,
    hariIni: () => LN.wit().tgl,
    bolehFrek(id, frek) {
      const k = 'popup:' + id, lalu = S.get(k);
      if (frek === 'selalu') return !sessionStorage.getItem('ln:' + k + ':muat');
      if (frek === 'sesi') return !sessionStorage.getItem('ln:' + k);
      if (!lalu) return true;
      if (frek === 'sekali') return false;
      if (frek === 'minggu') return Date.now() - lalu.t > 7 * 864e5;
      return lalu.d !== this.hariIni();   // hari
    },
    tandai(id) {
      S.set('popup:' + id, { t: Date.now(), d: this.hariIni() });
      try { sessionStorage.setItem('ln:popup:' + id, '1'); sessionStorage.setItem('ln:popup:' + id + ':muat', '1'); } catch (e) { }
    },
    stat(id, ev) { Api.post('popupStat', null, { id: id, ev: ev }); },
    mulai() {
      if (this.jadwal || window.__tanpaPopup) return; this.jadwal = true;
      let daftar = []; try { daftar = JSON.parse(LN.cfg.popup_items || '[]'); } catch (e) { }
      const hari = this.hariIni();
      daftar.filter(p => p && p.aktif && (!p.mulai || p.mulai <= hari) && (!p.selesai || p.selesai >= hari) && this.bolehFrek(p.id, p.frek))
        .slice(0, 3).forEach(p => setTimeout(() => this.minta(() => this.promo(p)), Math.max(0, Number(p.detik) || 0) * 1000));
      if (LN.cfg.popup_pasang === 'on' && this.bolehFrek('pasang', LN.cfg.popup_pasang_frek || 'minggu')) {
        setTimeout(() => this.minta(() => LN.pwa.bisaPasang() ? this.pasang() : false), Math.max(0, Number(LN.cfg.popup_pasang_detik) || 0) * 1000);
      }
    },
    /** Tunggu sampai tidak ada lembar/popup lain dan pengguna tidak sedang di formulir. */
    minta(fn) {
      const coba = () => {
        if (this.tampil || UI.adaLembar() || document.querySelector('.penampil-foto') || /^#\/(lengkapi|chat\/)/.test(location.hash) || !document.getElementById('gerbang') || !document.getElementById('gerbang').hidden) return setTimeout(coba, 3000);
        fn();
      };
      coba();
    },
    kotak(o) {
      this.tampil = true;
      const el = document.createElement('div');
      el.className = 'popup-tirai'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'popupJudul');
      el.innerHTML = '<div class="popup-kotak' + (o.gambar ? ' berfoto' : '') + '">' +
        '<button class="popup-x" aria-label="Tutup">' + ik('x') + '</button>' +
        (o.gambar ? '<div class="popup-foto">' + o.gambar + '</div>' : '') +
        '<div class="popup-badan">' + (o.ikon || '') + '<h2 id="popupJudul">' + esc(o.judul) + '</h2>' + (o.isi ? '<p>' + esc(o.isi).replace(/\n/g, '<br>') + '</p>' : '') +
        '<div class="popup-aksi">' + (o.tombol ? '<button class="btn btn-primary btn-blok" data-popup-ya>' + (o.ikonTombol || '') + esc(o.tombol) + '</button>' : '') + '<button class="btn btn-teks" data-popup-nanti>' + esc(o.nanti || 'Nanti saja') + '</button></div></div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(() => el.classList.add('buka'));
      const tutup = (alasan) => {
        el.classList.remove('buka'); this.tampil = false;
        setTimeout(() => el.remove(), 250);
        document.removeEventListener('keydown', kunci);
        if (alasan === 'tutup' && o.onTutup) o.onTutup();
      };
      const kunci = e => { if (e.key === 'Escape') tutup('tutup'); };
      document.addEventListener('keydown', kunci);
      el.querySelector('.popup-x').onclick = () => tutup('tutup');
      el.querySelector('[data-popup-nanti]').onclick = () => tutup('tutup');
      el.addEventListener('click', e => { if (e.target === el) { el.querySelector('.popup-kotak').classList.add('goyang'); setTimeout(() => el.querySelector('.popup-kotak').classList.remove('goyang'), 400); } });
      const ya = el.querySelector('[data-popup-ya]'); if (ya) ya.onclick = () => { tutup('ya'); o.onYa && o.onYa(); };
      (ya || el.querySelector('.popup-x')).focus();
    },
    promo(p) {
      this.tandai(p.id); this.stat(p.id, 'lihat');
      const luar = /^https:/i.test(p.tujuan || '');
      this.kotak({
        judul: p.judul, isi: p.isi, gambar: p.gambar ? LN.fotoBingkai(p.gambar, p.judul, 900, 'bebas', '', false) : '',
        tombol: p.tujuan ? (p.tombol || 'Lihat') : '', ikonTombol: luar ? ik('external') : '', nanti: p.tujuan ? 'Nanti saja' : 'Tutup',
        onTutup: () => this.stat(p.id, 'tutup'),
        onYa: () => { this.stat(p.id, 'klik'); if (luar) window.open(p.tujuan, '_blank', 'noopener'); else LN.ke(p.tujuan); }
      });
    },
    pasang() {
      this.tandai('pasang'); this.stat('pasang', 'lihat');
      const ios = LN.pwa.platform() === 'ios' && !LN.pwa.prompt;
      this.kotak({
        ikon: '<img class="popup-ikon-app" src="' + esc(LN.logo(LN.cfg)) + '" alt="">',
        judul: LN.cfg.popup_pasang_judul || 'Pasang aplikasinya di HP',
        isi: (LN.cfg.popup_pasang_teks || '') + (ios ? '\n\nDi iPhone: ketuk Bagikan lalu "Tambah ke Layar Utama".' : ''),
        tombol: ios ? 'Lihat caranya' : 'Pasang sekarang', ikonTombol: ik('download'),
        onTutup: () => this.stat('pasang', 'tutup'),
        onYa: () => { this.stat('pasang', 'klik'); LN.pwa.pasang(); }
      });
    }
  };
  LN.Popup = Popup;

  // ───────────────────── GERBANG LOKASI ─────────────────────
  const Gerbang = {
    el: () => document.getElementById('gerbang'),
    tampil() { const g = this.el(); g.hidden = false; document.body.style.overflow = 'hidden'; this.gambar('awal'); },
    tutup() { const g = this.el(); g.hidden = true; document.body.style.overflow = ''; },
    gambar(keadaan, info) {
      const cfg = LN.cfg;
      const logo = '<div class="gerbang-logo"><img src="' + esc(LN.logo(cfg)) + '" alt=""></div>';
      const nama = esc(cfg.nama_app || 'Link Nabire');
      const darurat = '<div class="bagian"><h2 class="bagian-judul" style="margin-bottom:10px">' + ik('phone') + 'Nomor darurat tetap bisa dihubungi</h2><div class="darurat">' + (D ? D.darurat.map(tombolDarurat).join('') : '') + '</div></div>';
      let isi;
      if (keadaan === 'awal') isi = logo + '<h1>' + nama + '</h1><p>Aplikasi khusus warga Kabupaten Nabire. Izinkan akses lokasi sekali untuk memastikan Anda berada di wilayah Nabire.</p>' +
        '<div class="langkah-gerbang"><button class="btn btn-primary btn-blok" data-g="cek">' + ik('location') + ' Izinkan & cek lokasi</button><p class="muted kecil">Lokasi hanya dipakai untuk pengecekan ini dan tidak ditampilkan ke orang lain.</p>' +
        '<p class="muted kecil">Dengan melanjutkan, Anda menyetujui <a href="#/legal/syarat" data-legal="syarat">Syarat & Ketentuan</a> dan memahami <a href="#/legal/disclaimer" data-legal="disclaimer">Disclaimer</a>: semua info di aplikasi ini bersifat publik dan transaksi menjadi tanggung jawab masing-masing.</p></div>';
      else if (keadaan === 'cek') isi = logo + '<h1>Mengecek lokasi…</h1><p>Pastikan GPS/Lokasi di HP aktif.</p><div style="margin-top:22px"><div class="putar"></div></div>';
      else if (keadaan === 'lolos') isi = '<div class="ikon-status ok">' + ik('check') + '</div><h1>Selamat datang, warga Nabire!</h1><p>Lokasi Anda terbaca di wilayah Kabupaten Nabire. Mau masuk sebagai apa?</p>' +
        '<div class="langkah-gerbang"><button class="btn btn-primary btn-blok" data-g="masuk">' + ik('user') + ' Masuk / daftar dengan Google</button><button class="btn btn-garis btn-blok" data-g="tamu">' + ik('eye') + ' Lihat-lihat sebagai Tamu</button><p class="muted kecil">Tamu bisa melihat semua info. Untuk membuka lapak, mengirim link, dan ikut forum, silakan masuk.</p></div>';
      else isi = '<div class="ikon-status bad">' + ik(keadaan === 'luar' ? 'lock' : 'alert') + '</div><h1>' + (keadaan === 'luar' ? 'Akses ditolak' : 'Lokasi belum terbaca') + '</h1>' +
        '<p>' + (keadaan === 'luar' ? 'Lokasi Anda terbaca di luar wilayah Kabupaten Nabire. Aplikasi ini khusus warga Nabire.' : esc(info && info.pesan || 'Lokasi tidak bisa dibaca.') + ' Aktifkan GPS lalu coba lagi.') + '</p>' +
        '<div class="langkah-gerbang"><button class="btn btn-primary btn-blok" data-g="cek">' + ik('refresh') + ' Coba cek lagi</button><button class="btn btn-garis btn-blok" data-g="verifikasi">' + ik('user') + ' Saya warga Nabire, ajukan verifikasi</button></div>' + darurat;
      const g = this.el();
      g.innerHTML = '<div class="gerbang-isi" role="dialog" aria-modal="true" aria-label="Pengecekan lokasi">' + isi + '<div class="footer">' + LN.hakCipta() + '</div></div>';
      const f = g.querySelector('[data-g]'); if (f) f.focus({ preventScroll: true });
      g.onclick = async e => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        const a = b.dataset.g;
        if (a === 'cek') {
          this.gambar('cek');
          const h = await Geo.cek(cfg);
          Geo.simpan(h);
          this.gambar(h.status === 'lolos' ? 'lolos' : h.status, h);
        }
        if (a === 'tamu') this.tutup();
        if (a === 'masuk') { this.tutup(); Auth.buka({ lalu: '#/akun' }); }
        if (a === 'verifikasi') { this.tutup(); Auth.buka({ verifikasi: true, judul: 'Ajukan verifikasi', lalu: '#/akun' }); LN.sekali('lembarKosong', () => { if (!Api.user && !Geo.lolos(LN.cfg)) Gerbang.tampil(); }); }
      };
    }
  };
  LN.Gerbang = Gerbang;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
