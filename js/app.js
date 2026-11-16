/* Link Nabire — halaman publik: beranda, direktori, UMKM, info, forum, akun. */
(function () {
  'use strict';
  const { S, Api, UI, Auth, Geo, esc } = LN;
  const ik = window.ik;
  let D = null;                     // data publik terakhir
  const I = { lapak: {}, produk: {}, kat: {}, katProduk: [], katForum: [] };
  let SAYA = null;                  // data "Akun Saya"
  const st = { katBeranda: 'semua', katDir: '', qDir: '', batasDir: 20, katUmkm: '', distrikUmkm: '', katForum: '', infoTab: 'berita' };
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
    D = d; LN.cfg = d.cfg || {};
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
    gambarNav();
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
      LN.on('masuk', () => { SAYA = null; gambarAkunTop(); render(true); });
      LN.on('keluar', () => { SAYA = null; gambarAkunTop(); render(true); });
      LN.on('user', gambarAkunTop);
      tombolPasang(); gambarAkunTop(); perbaruiFab();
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
    const peta = { '#/lapak': '#/umkm', '#/cari': '#/' };
    const kandidat = [hash, peta[akar] || akar];
    LN.$$('[data-nav]').forEach(a => a.classList.remove('aktif'));
    for (const k of kandidat) { const el = LN.$$('[data-nav="' + k + '"]'); if (el.length) { el.forEach(a => a.classList.add('aktif')); break; } }
  }
  function gambarAkunTop() {
    const b = document.getElementById('btnAkunTop'); if (!b) return;
    const u = Api.user;
    b.innerHTML = u ? avatar(u, 'kecil') : ik('user');
  }
  function tombolPasang() {
    const b = document.getElementById('btnPasang');
    if (b) b.hidden = LN.pwa.terpasang() || !LN.pwa.prompt;
  }
  function avatar(o, kelas) {
    return o && o.foto ? '<img class="avatar ' + (kelas || '') + '" src="' + esc(LN.img(o.foto, 96)) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : '<span class="avatar ' + (kelas || '') + '">' + esc(LN.inisial(o && o.nama)) + '</span>';
  }

  let hashLama = '';
  function render(tetapPosisi) {
    const h = location.hash || '#/';
    const p = h.slice(2).split('/').map(decodeURIComponent);
    if (Api.user && !Api.user.lengkap && p[0] !== 'lengkapi') { try { history.replaceState(history.state, '', '#/lengkapi'); } catch (e) { location.hash = '#/lengkapi'; } return render(); }
    document.body.classList.toggle('mode-lengkapi', p[0] === 'lengkapi');
    tandaiNav(h);
    const v = view();
    let html;
    switch (p[0]) {
      case 'lengkapi': html = Api.user ? halLengkapi() : halAkun(); break;
      case 'web': html = halWeb(p[1]); break;
      case '': html = halBeranda(); break;
      case 'direktori': st.katDir = p[1] || ''; html = halDirektori(); break;
      case 'umkm': html = halUmkm(); break;
      case 'lapak': html = halLapak(p[1]); break;
      case 'info': st.infoTab = p[1] || 'berita'; html = halInfo(); break;
      case 'forum': html = p[1] ? halTopik(p[1]) : halForum(); break;
      case 'akun': html = halAkun(); break;
      case 'cari': html = halCari(p[1] || ''); break;
      default: html = '<div class="kosong">' + ik('help') + '<b>Halaman tidak ditemukan</b><a class="btn btn-soft" href="#/">Ke beranda</a></div>';
    }
    v.innerHTML = html + footer();
    if (h !== hashLama && !tetapPosisi) window.scrollTo(0, 0);
    hashLama = h;
    const sesudah = SESUDAH[p[0]]; if (sesudah) sesudah(p);
  }
  const SESUDAH = {
    '': () => { const mg = LN.$('.menu-geser'); if (mg) mg.addEventListener('scroll', LN.debounce(() => { const i = Math.round(mg.scrollLeft / mg.clientWidth); LN.$$('.bagian .titik-galeri i', mg.parentNode).forEach((t, j) => t.classList.toggle('aktif', i === j)); }, 60)); const j = LN.$('.jalan'); if (j) { j.addEventListener('touchstart', () => j.classList.add('henti'), { passive: true }); j.addEventListener('touchend', () => setTimeout(() => j.classList.remove('henti'), 2500)); } },
    cari: () => { const i = LN.$('#cariInput'); if (i) { i.focus(); const n = i.value.length; i.setSelectionRange(n, n); } },
    forum: (p) => { if (p[1]) muatTopik(p[1]); },
    akun: () => { if (Api.token && !SAYA) muatSaya(); },
    web: () => { const f = document.getElementById('webFrame'), m = LN.$('.web-muat'); if (f && m) { const t = () => { m.hidden = true; }; f.addEventListener('load', t); setTimeout(t, 8000); } },
    info: () => { if (st.infoTab === 'berita') setTimeout(() => S.set('beritaLihat', Date.now()), 1500); }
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
    return '<button class="loker" data-act="loker" data-id="' + esc(k.id) + '"><span class="baris antara"><b class="potong">' + esc(k.posisi) + '</b>' +
      (sisa != null ? '<span class="lencana ' + (sisa <= 3 ? 'bad' : 'warn') + '">' + (sisa <= 0 ? 'Hari terakhir' : 'Sisa ' + sisa + ' hari') + '</span>' : '') + '</span>' +
      '<span class="muted kecil">' + esc(k.perusahaan || '') + '</span><span class="meta"><span>' + ik('map') + esc(k.tempat || 'Nabire') + '</span>' + (k.gaji ? '<span>' + ik('tag') + esc(k.gaji) + '</span>' : '') + '<span>' + ik('calendar') + 's.d. ' + esc(LN.tanggal(k.batas_waktu)) + '</span></span></button>';
  }
  function kartuTopik(t) {
    return '<a class="topik" href="#/forum/' + esc(t.id) + '"><span class="baris antara" style="margin-bottom:4px"><span class="lencana abu">' + esc(t.kategori) + '</span><span class="muted kecil">' + esc(LN.relatif(t.terakhir)) + '</span></span>' +
      '<b class="potong2">' + esc(t.judul) + '</b><p class="muted kecil potong2" style="margin:4px 0 10px">' + esc(t.isi || '') + '</p>' +
      '<span class="baris antara"><span class="penulis">' + avatar(t.penulis, 'kecil') + '<b>' + esc(t.penulis.nama) + '</b>' + (t.penulis.distrik ? '· ' + esc(t.penulis.distrik) : '') + '</span>' +
      '<span class="muted kecil baris" style="gap:4px">' + ik('chat') + (t.jml_komentar || 0) + '</span></span></a>';
  }
  function tombolDarurat(d) {
    return '<a class="tombol-darurat" href="' + esc(LN.telUrl(d.nomor)) + '" aria-label="Telepon ' + esc(d.nama) + ' ' + esc(d.nomor) + '"><span class="bulat">' + ik(window.ik.ada(d.ikon) ? d.ikon : 'phone') + '</span><span style="min-width:0"><b class="potong2">' + esc(d.nama) + '</b><span>' + esc(LN.fmtNo(d.nomor)) + '</span></span></a>';
  }
  const kosong = (ikon, judul, teks, tombol) => '<div class="kosong">' + ik(ikon) + '<b>' + esc(judul) + '</b><p>' + esc(teks || '') + '</p>' + (tombol || '') + '</div>';
  const kepala = (ikon, judul, href, teks) => '<div class="bagian-kepala"><h2 class="bagian-judul">' + ik(ikon) + esc(judul) + '</h2>' + (href ? '<a class="lihat" href="' + href + '">' + esc(teks || 'Lihat semua') + ik('chevr') + '</a>' : '') + '</div>';
  const IKON_UMUM = { listrik: 'bolt', air: 'droplet', cuaca: 'cloud', transportasi: 'ship', umum: 'megaphone' };

  // ───────────────────── BERANDA ─────────────────────
  function halBeranda() {
    let bagian = [];
    try { bagian = JSON.parse(LN.cfg.bagian_beranda || '[]'); } catch (e) { }
    if (!bagian.length) bagian = ['cari', 'menu', 'darurat', 'pengumuman', 'terbaru', 'kategori', 'umkm', 'loker', 'ajakan'].map(k => ({ k: k, on: 1 }));
    if (!bagian.some(b => b.k === 'menu')) bagian.splice(bagian.findIndex(b => b.k === 'cari') + 1, 0, { k: 'menu', on: 1 });
    const u = Api.user;
    const jam = Number(LN.wit().jam.slice(0, 2));
    const salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';
    const sapa = '<section class="sapa"><span class="sapa-tgl">' + ik('calendar') + esc(LN.tanggal(LN.wit().tgl)) + ' · WIT</span><h1>' + (u ? salam + ', ' + esc(u.nama.split(' ')[0]) + '!' : salam + '!') + '</h1><p>' + esc(LN.cfg.sambutan || '') + '</p>' +
      (bagian.some(b => b.k === 'cari' && b.on) ? '<a class="cari" href="#/cari" style="display:block">' + ik('search') + '<input readonly tabindex="-1" placeholder="Cari kontak, grup WA, produk, loker…" aria-label="Cari"></a>' : '') + '</section>';
    const BAG = {
      darurat: () => D.darurat.length ? '<section class="bagian">' + kepala('phone', 'Nomor darurat', D.darurat.length > 4 ? '#/direktori/darurat' : '', 'Semua nomor') + '<div class="darurat">' + D.darurat.slice(0, 4).map(tombolDarurat).join('') + '</div></section>' : '',
      pengumuman: () => D.pengumuman.length ? '<section class="bagian">' + kepala('megaphone', 'Pengumuman', '#/info/pengumuman') + '<div class="geser">' + D.pengumuman.map(p =>
        '<button class="umum" data-jenis="' + esc(p.jenis) + '" data-act="pengumuman" data-id="' + esc(p.id) + '"><span class="bulat">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + '</span><span style="text-align:left;min-width:0"><b class="potong2">' + esc(p.judul) + '</b><p class="potong2">' + esc(p.isi) + '</p></span></button>').join('') + '</div></section>' : '',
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
      menu: () => {
        const m = LN.Menu.daftar(LN.cfg).filter(x => x.on);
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
        const p = D.produk.slice(0, 12);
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
  function warnaSumber(nama) { let h = 0; String(nama).split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return WARNA_SUMBER[h % WARNA_SUMBER.length]; }
  function itemBerita() {
    const sumber = {}; (D.sumber || []).forEach(x => { sumber[x.id] = x; });
    const lihat = {};
    const out = [];
    (D.rss || []).forEach(r => {
      const k = String(r.judul).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (lihat[k]) return; lihat[k] = 1;
      const s = sumber[r.sumber_id] || {};
      out.push({ id: r.id, judul: r.judul, link: r.link, terbit: r.terbit, gambar: r.gambar, ringkas: r.ringkas, kategori: r.kategori || s.kategori || 'Berita', sumber: s.nama || 'Sumber', sumber_id: r.sumber_id });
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
  function chipSumber(x) { return '<span class="sumber-chip" data-warna="' + warnaSumber(x.sumber) + '"><i>' + esc(LN.inisial(x.sumber).charAt(0)) + '</i>' + esc(x.sumber) + '</span>'; }
  function kartuBeritaRingkas(x, batas) {
    const baru = Date.parse(x.terbit) > batas;
    return tautanBerita(x, (x.gambar ? LN.imgTag(x.gambar, '', 240, 'br-gambar') : '<span class="br-gambar br-kosong" data-warna="' + warnaSumber(x.sumber) + '">' + ik('news') + '</span>') +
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
      html += tautanBerita(u, (u.gambar ? LN.imgTag(u.gambar, u.judul, 900) : '<span class="utama-kosong" data-warna="' + warnaSumber(u.sumber) + '">' + ik('news') + '</span>') +
        '<span class="utama-teks"><span class="br-meta">' + chipSumber(u) + (Date.parse(u.terbit) > batas ? '<span class="lencana-baru">BARU</span>' : '') + '</span><b>' + esc(u.judul) + '</b><span class="kecil">' + esc(LN.relatif(u.terbit)) + ' · ' + esc(u.kategori) + '</span></span>', 'berita-utama');
    }
    let hariLalu = '';
    html += '<ol class="timeline">';
    tampil.forEach(x => {
      const hari = labelHari(x.terbit);
      if (hari !== hariLalu) { html += '<li class="tl-hari"><span>' + esc(hari) + '</span></li>'; hariLalu = hari; }
      const baru = Date.parse(x.terbit) > batas;
      html += '<li class="tl-item' + (baru ? ' baru' : '') + '"><time datetime="' + esc(x.terbit) + '">' + esc(jamWit(x.terbit)) + '</time>' +
        tautanBerita(x, '<span class="tl-teks"><span class="br-meta">' + chipSumber(x) + '<span class="muted kecil">' + esc(x.kategori) + '</span>' + (baru ? '<span class="lencana-baru">BARU</span>' : '') + '</span>' +
          '<b>' + esc(x.judul) + '</b>' + (x.ringkas ? '<span class="muted kecil potong2">' + esc(x.ringkas) + '</span>' : '') + '<span class="tl-buka">' + (x.internal ? 'Baca' : 'Buka di ' + esc(x.sumber)) + ik(x.internal ? 'chevr' : 'external') + '</span></span>' +
          (x.gambar ? LN.imgTag(x.gambar, '', 240, 'tl-gambar') : ''), 'tl-kartu') + '</li>';
    });
    html += '</ol>';
    if (isi.length > sb.batas + mulai - 1 && isi.length > sb.batas) html += '<button class="btn btn-soft btn-blok" style="margin-top:12px" data-act="muatBerita">Tampilkan lebih banyak (' + (isi.length - sb.batas) + ')</button>';
    return html;
  }

  // ───────────────────── LENGKAPI AKUN (wajib setelah daftar Google) ─────────────────────
  function halLengkapi() {
    const u = Api.user;
    const perluSandi = !u.punya_sandi;
    return '<section class="lengkapi"><div class="lengkapi-kepala">' + avatar(u, 'besar') + '<div><span class="lencana">Langkah 2 dari 2</span><h1>Lengkapi akun Anda</h1><p class="muted">' + esc(u.email) + '</p></div></div>' +
      '<p class="muted" style="margin:12px 0 16px">Nomor HP dan kata sandi dipakai untuk masuk berikutnya tanpa Google. Nomor HP tidak ditampilkan publik.</p>' +
      '<form class="kartu pad" data-lengkapi novalidate>' +
      '<label class="field"><span>Nama tampil</span><input name="nama" maxlength="80" value="' + esc(u.nama) + '" autocomplete="name" required></label>' +
      '<label class="field"><span>Nomor HP / WhatsApp</span><input name="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="0812xxxxxxx" value="' + esc(u.wa ? '0' + u.wa.slice(2) : '') + '" required></label>' +
      '<div class="baris" style="gap:12px;align-items:flex-start"><label class="field" style="flex:1"><span>Distrik</span><select name="distrik" required>' + opsiDistrik(u.distrik) + '</select></label>' +
      '<label class="field" style="flex:1"><span>Kelurahan</span><input name="kelurahan" maxlength="80" value="' + esc(u.kelurahan || '') + '" placeholder="Siriwini"></label></div>' +
      (perluSandi ? '<label class="field"><span>Buat kata sandi</span><span class="input-sandi"><input name="sandi" type="password" autocomplete="new-password" minlength="8" required><button type="button" class="btn-ikon" data-lihat aria-label="Tampilkan kata sandi">' + ik('eye') + '</button></span><small data-kekuatan>Minimal 8 karakter, berisi huruf dan angka.</small></label>' +
        '<label class="field"><span>Ulangi kata sandi</span><input name="ulang" type="password" autocomplete="new-password" required></label>' : '') +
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
      ['Nomor darurat', D.darurat.filter(d => cocok(d.nama, d.keterangan, d.nomor)).map(tombolDarurat), 'darurat'],
      ['Kontak & link', D.links.filter(l => cocok(l.judul, l.deskripsi, kat(l.kategori).nama)).slice(0, 30).map(itemLink), 'daftar'],
      ['Produk UMKM', D.produk.filter(p => cocok(p.nama, p.kategori, p.deskripsi, (I.lapak[p.lapak_id] || {}).nama)).slice(0, 24).map(kartuProduk), 'grid-produk'],
      ['Lapak', D.lapak.filter(l => cocok(l.nama, l.deskripsi, l.distrik)).map(l => '<a class="lapak-mini" style="width:auto" href="#/lapak/' + esc(l.id) + '">' + logoLapak(l) + '<span style="min-width:0"><b class="potong" style="display:block;color:var(--ink)">' + esc(l.nama) + '</b><span class="muted kecil">' + esc(l.distrik) + '</span></span></a>'), 'daftar'],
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
    if (st.katDir === 'darurat') return '<div class="darurat">' + D.darurat.map(tombolDarurat).join('') + '</div>';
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
  function halUmkm() {
    let distrik = []; try { distrik = JSON.parse(LN.cfg.distrik || '[]'); } catch (e) { }
    const ada = {}; D.produk.forEach(p => { ada[p.kategori] = 1; });
    const kats = I.katProduk.filter(k => ada[k.nama]);
    const isi = D.produk.filter(p => (!st.katUmkm || p.kategori === st.katUmkm) && (!st.distrikUmkm || (I.lapak[p.lapak_id] || {}).distrik === st.distrikUmkm));
    return '<div class="baris antara"><h1 class="judul-hal">Pasar UMKM</h1><a class="btn btn-soft btn-kecil" href="#/akun">' + ik('store') + ' Buka lapak</a></div>' +
      (D.lapak.length ? '<div class="geser" style="margin-bottom:10px">' + D.lapak.map(l => '<a class="lapak-mini" href="#/lapak/' + esc(l.id) + '">' + logoLapak(l) + '<span style="min-width:0"><b class="potong" style="display:block;color:var(--ink)">' + esc(l.nama) + '</b><span class="muted kecil potong" style="display:block">' + esc(l.distrik) + '</span>' + labelBuka(l) + '</span></a>').join('') + '</div>' : '') +
      '<div class="chips">' + [{ nama: '' }].concat(kats).map(k => '<button class="chip' + (st.katUmkm === k.nama ? ' aktif' : '') + '" data-act="katUmkm" data-k="' + esc(k.nama) + '">' + esc(k.nama || 'Semua') + '</button>').join('') + '</div>' +
      '<label class="field" style="margin:8px 0 12px"><span class="sr-only">Distrik</span><select data-act-ubah="distrikUmkm" aria-label="Saring per distrik"><option value="">Semua distrik</option>' + distrik.map(d => '<option' + (d === st.distrikUmkm ? ' selected' : '') + '>' + esc(d) + '</option>').join('') + '</select></label>' +
      (isi.length ? '<div class="grid-produk">' + isi.map(kartuProduk).join('') + '</div>' : kosong('store', 'Belum ada produk', 'Coba kategori atau distrik lain.'));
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
      '<section class="bagian">' + kepala('bag', p.length + ' produk') + (p.length ? '<div class="grid-produk">' + p.map(kartuProduk).join('') + '</div>' : kosong('bag', 'Belum ada produk', '')) + '</section>';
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
        '<div class="baris antara" style="margin-top:12px"><button class="btn-teks" data-act="bagikanProduk" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-teks" style="color:var(--muted)" data-act="lapor" data-jenis="produk" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan</button></div>',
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
    const tombol = r >= 2 ? (tab === 'berita' ? '<button class="btn btn-primary btn-kecil" data-act="kirimBerita">' + ik('plus') + ' Kirim berita</button>' : tab === 'loker' ? '<button class="btn btn-primary btn-kecil" data-act="kirimLoker">' + ik('plus') + ' Kirim loker</button>' : '') : '';
    let isi;
    if (tab === 'loker') isi = D.loker.length ? '<div class="daftar dua">' + D.loker.map(kartuLoker).join('') + '</div>' : kosong('briefcase', 'Belum ada lowongan', 'Info loker yang disetujui admin tampil di sini.');
    else if (tab === 'pengumuman') isi = D.pengumuman.length ? '<div class="daftar">' + D.pengumuman.map(p => '<button class="umum" style="width:100%" data-jenis="' + esc(p.jenis) + '" data-act="pengumuman" data-id="' + esc(p.id) + '"><span class="bulat">' + ik(IKON_UMUM[p.jenis] || 'megaphone') + '</span><span style="text-align:left;min-width:0"><b>' + esc(p.judul) + '</b><p>' + esc(p.isi) + '</p><p class="kecil">' + (p.selesai ? 'Berlaku s.d. ' + esc(LN.tanggal(p.selesai)) : '') + '</p></span></button>').join('') + '</div>' : kosong('megaphone', 'Tidak ada pengumuman', 'Pengumuman penting dari admin tampil di sini.');
    else isi = halBerita();
    return '<div class="baris antara"><h1 class="judul-hal">Info Nabire</h1>' + tombol + '</div>' +
      '<div class="segmen" role="tablist">' + [['berita', 'Berita'], ['loker', 'Loker'], ['pengumuman', 'Pengumuman']].map(t => '<button role="tab" aria-selected="' + (tab === t[0]) + '" class="' + (tab === t[0] ? 'aktif' : '') + '" data-act="ke" data-h="#/info/' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' + isi +
      (r === 1 && tab !== 'pengumuman' ? '<p class="muted kecil tengah" style="margin-top:16px">Ingin mengirim berita atau loker? Hubungi admin agar akun Anda dijadikan kontributor.</p>' : '');
  }
  function bukaBerita(id) {
    const b = D.berita.find(x => x.id === id); if (!b) return;
    UI.lembar({
      judul: 'Berita', lebar: true,
      isi: (b.gambar ? LN.imgTag(b.gambar, b.judul, 1000, 'artikel-gambar') : '') + '<h2 style="font-size:21px">' + esc(b.judul) + '</h2>' +
        '<div class="penulis" style="margin:10px 0 14px">' + avatar(b.penulis, 'kecil') + '<b>' + esc(b.penulis.nama) + '</b> · ' + esc(LN.tanggal(b.tayang_pada)) + '</div>' +
        '<div class="artikel">' + String(b.isi || '').split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('') + '</div>' +
        (b.sumber_url ? '<a class="btn btn-soft" style="margin-top:16px" href="' + esc(amanUrl(b.sumber_url)) + '" target="_blank" rel="noopener">' + ik('external') + ' Baca sumber asli</a>' : '') +
        '<div class="baris antara" style="margin-top:12px"><button class="btn-teks" data-act="bagikanBerita" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-teks" style="color:var(--muted)" data-act="lapor" data-jenis="berita" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan</button></div>'
    });
  }
  function bukaLoker(id) {
    const k = D.loker.find(x => x.id === id); if (!k) return;
    UI.lembar({
      judul: k.posisi,
      isi: '<p class="muted">' + esc(k.perusahaan || '') + '</p><div class="loker" style="padding:0;border:0;margin:6px 0 12px"><span class="meta"><span>' + ik('map') + esc(k.tempat || 'Nabire') + '</span>' + (k.gaji ? '<span>' + ik('tag') + esc(k.gaji) + '</span>' : '') + '<span>' + ik('calendar') + 'Batas ' + esc(LN.tanggal(k.batas_waktu)) + '</span></span></div>' +
        '<h3 style="font-size:15px;margin-bottom:6px">Syarat & keterangan</h3><p style="white-space:pre-line">' + esc(k.syarat || '-') + '</p>' +
        '<div class="banner warn" style="margin-top:14px">' + ik('alert') + '<span>Hati-hati penipuan: lowongan resmi tidak meminta biaya pendaftaran.</span></div>' +
        '<button class="btn-teks" style="color:var(--muted);margin-top:8px" data-act="lapor" data-jenis="loker" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan loker ini</button>',
      kaki: '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + esc(LN.waUrl(k.wa, 'Halo, saya ingin melamar posisi ' + k.posisi + (k.perusahaan ? ' di ' + k.perusahaan : '') + ' yang saya lihat di ' + (LN.cfg.nama_app || 'Link Nabire') + '.')) + '">' + ik('whatsapp') + ' Lamar via WA</a>'
    });
  }

  // ───────────────────── FORUM ─────────────────────
  function halForum() {
    const isi = D.topik.filter(t => !st.katForum || t.kategori === st.katForum);
    return '<div class="baris antara"><h1 class="judul-hal">Forum Warga</h1><button class="btn btn-primary btn-kecil" data-act="topikBaru">' + ik('plus') + ' Topik baru</button></div>' +
      '<div class="chips" style="margin-bottom:12px">' + [{ nama: '', kode: '' }].concat(I.katForum).map(k => '<button class="chip' + (st.katForum === k.kode ? ' aktif' : '') + '" data-act="katForum" data-k="' + esc(k.kode) + '">' + esc(k.nama || 'Semua') + '</button>').join('') + '</div>' +
      (isi.length ? '<div class="daftar">' + isi.map(kartuTopik).join('') + '</div>' : kosong('chat', 'Belum ada topik', 'Jadilah yang pertama membuka obrolan.')) +
      '<p class="muted kecil tengah" style="margin-top:16px">Jaga sopan santun. Isi yang melanggar bisa dilaporkan dan dihapus admin.</p>';
  }
  function halTopik(id) {
    return '<a class="btn-teks" href="#/forum" style="display:inline-flex;align-items:center;gap:4px;margin-left:-10px">' + ik('chevl') + 'Forum</a><div id="topikIsi"><div class="skeleton" style="height:140px;margin-top:8px"></div><div class="skeleton" style="height:70px;margin-top:12px"></div></div>';
  }
  async function muatTopik(id) {
    const r = await Api.get({ aksi: 'topik', id: id });
    const w = document.getElementById('topikIsi'); if (!w) return;
    if (!r.ok) { w.innerHTML = kosong('chat', 'Topik tidak ditemukan', r.pesan); return; }
    const t = r.data.topik, kom = r.data.komentar;
    const saya = Api.user;
    w.innerHTML = '<article class="kartu pad" style="margin-top:6px"><span class="lencana abu">' + esc(t.kategori) + '</span><h1 style="font-size:20px;margin:8px 0">' + esc(t.judul) + '</h1>' +
      '<div class="penulis">' + avatar(t.penulis, 'kecil') + '<b>' + esc(t.penulis.nama) + '</b>' + (t.penulis.distrik ? '· ' + esc(t.penulis.distrik) : '') + ' · ' + esc(LN.relatif(t.dibuat)) + '</div>' +
      (t.isi ? '<p style="margin-top:12px;white-space:pre-line">' + esc(t.isi) + '</p>' : '') +
      '<div class="baris antara" style="margin-top:8px"><button class="btn-teks" data-act="bagikanTopik" data-id="' + esc(id) + '">' + ik('share') + ' Bagikan</button><button class="btn-teks" style="color:var(--muted)" data-act="lapor" data-jenis="topik" data-id="' + esc(id) + '">' + ik('flag') + ' Laporkan</button></div></article>' +
      '<h2 class="bagian-judul" style="margin:18px 0 4px">' + kom.length + ' komentar</h2>' +
      kom.map(k => '<div class="komentar">' + avatar(k.penulis, 'kecil') + '<div class="gelembung"><div class="penulis"><b>' + esc(k.penulis.nama) + '</b> · ' + esc(LN.relatif(k.dibuat)) + '</div><p style="white-space:pre-line;margin-top:2px">' + esc(k.isi) + '</p></div>' +
        '<button class="btn-ikon" data-act="menuKomentar" data-id="' + esc(k.id) + '" data-milik="' + (saya && saya.nama === k.penulis.nama ? 1 : 0) + '" aria-label="Pilihan komentar">' + ik('more') + '</button></div>').join('') +
      (saya ? '<form class="tulis-komentar" data-komentar="' + esc(id) + '"><textarea name="isi" rows="1" maxlength="1500" placeholder="Tulis komentar…" aria-label="Tulis komentar" required></textarea><button class="btn btn-primary" style="width:50px;padding:0" aria-label="Kirim">' + ik('send') + '</button></form>'
        : '<button class="btn btn-soft btn-blok" style="margin-top:14px" data-act="masuk">' + ik('user') + ' Masuk untuk berkomentar</button>');
  }

  // ───────────────────── AKUN ─────────────────────
  function halAkun() {
    const u = Api.user;
    const pengaturan = '<section class="kartu menu-daftar" style="margin-top:16px">' +
      (!LN.pwa.terpasang() ? '<button data-act="pasang">' + ik('download') + 'Pasang aplikasi di HP<span class="kanan">' + ik('chevr') + '</span></button>' : '') +
      '<button data-act="tema">' + ik('moon') + 'Mode gelap<span class="kanan">' + (document.documentElement.dataset.theme === 'dark' ? 'Aktif' : 'Mati') + '</span></button>' +
      '<a href="#/direktori">' + ik('grid') + 'Direktori lengkap<span class="kanan">' + ik('chevr') + '</span></a>' +
      (LN.cfg.wa_admin ? '<a href="' + esc(LN.waUrl(LN.cfg.wa_admin, 'Halo admin ' + (LN.cfg.nama_app || 'Link Nabire') + ',')) + '" target="_blank" rel="noopener">' + ik('whatsapp') + 'Hubungi admin<span class="kanan">' + ik('external') + '</span></a>' : '') +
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
    const m = { tayang: ['ok', 'Tayang'], menunggu: ['warn', 'Menunggu'], ditolak: ['bad', 'Ditolak'], disembunyikan: ['abu', 'Disembunyikan'], aktif: ['ok', 'Aktif'] };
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
    return lapak + links + kiriman;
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
      '<div class="baris" style="gap:12px"><label class="field" style="flex:1"><span>Jam buka (WIT)</span><input name="jam_buka" type="time" value="' + esc(l ? l.jam_buka : '08:00') + '"></label><label class="field" style="flex:1"><span>Jam tutup</span><input name="jam_tutup" type="time" value="' + esc(l ? l.jam_tutup : '20:00') + '"></label></div>',
      async (d) => {
        d.logo = logo; if (l) d.id = l.id;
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
      '<label class="field"><span>Deskripsi singkat</span><textarea name="deskripsi" maxlength="200" rows="2"></textarea></label>',
      async (d) => { const r = await Api.post('linkKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
  }
  function formBerita() {
    if (!butuhLengkap()) return;
    let gambar = '';
    const L = formLembar('Kirim berita',
      '<div class="field"><span>Gambar utama (opsional)</span><div class="foto-slot" style="aspect-ratio:16/9" data-gambar>' + ik('image') + '<input type="file" accept="image/*" aria-label="Pilih gambar"></div></div>' +
      '<label class="field"><span>Judul</span><input name="judul" maxlength="140" required></label>' +
      '<label class="field"><span>Ringkasan (1–2 kalimat)</span><textarea name="ringkas" maxlength="220" rows="2"></textarea></label>' +
      '<label class="field"><span>Isi berita</span><textarea name="isi" maxlength="8000" rows="8" required></textarea><small>Pisahkan paragraf dengan baris kosong.</small></label>' +
      '<label class="field"><span>Link sumber (opsional)</span><input name="sumber_url" type="url" placeholder="https://"></label>',
      async (d) => { d.gambar = gambar; const r = await Api.post('beritaKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
    pasangUnggah(L.querySelector('[data-gambar]'), u => { gambar = u; }, () => { gambar = ''; });
  }
  function formLoker() {
    if (!butuhLengkap()) return;
    const besok = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    formLembar('Kirim lowongan kerja',
      '<label class="field"><span>Posisi</span><input name="posisi" maxlength="100" required placeholder="Contoh: Kasir toko"></label>' +
      '<label class="field"><span>Perusahaan / usaha</span><input name="perusahaan" maxlength="100"></label>' +
      '<label class="field"><span>Tempat kerja</span><input name="tempat" maxlength="120" placeholder="Contoh: Oyehe, Nabire"></label>' +
      '<label class="field"><span>Syarat & keterangan</span><textarea name="syarat" maxlength="1500"></textarea></label>' +
      '<label class="field"><span>Gaji (opsional)</span><input name="gaji" maxlength="60" placeholder="Contoh: Rp 2,5 jt / dibicarakan"></label>' +
      '<label class="field"><span>Batas lamaran</span><input name="batas_waktu" type="date" required value="' + besok + '"></label>' +
      '<label class="field"><span>Nomor WA untuk melamar</span><input name="wa" type="tel" inputmode="tel" required></label>',
      async (d) => { const r = await Api.post('lokerKirim', d); if (r.ok) segarkanSemua(); return r; }, { tombol: 'Kirim' });
  }
  function formTopik() {
    if (!butuhLengkap()) return;
    formLembar('Topik baru',
      '<label class="field"><span>Kategori</span><select name="kategori">' + I.katForum.map(k => '<option value="' + esc(k.kode) + '">' + esc(k.nama) + '</option>').join('') + '</select></label>' +
      '<label class="field"><span>Judul</span><input name="judul" maxlength="120" required placeholder="Tulis pertanyaan atau info singkat"></label>' +
      '<label class="field"><span>Isi (opsional)</span><textarea name="isi" maxlength="3000"></textarea></label>',
      async (d) => {
        const r = await Api.post('topikBuat', d);
        if (r.ok) { await segarkanSemua(); setTimeout(() => LN.ke('#/forum/' + r.data.id), 350); }
        return r;
      }, { tombol: 'Terbitkan' });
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
    katUmkm: el => { st.katUmkm = el.dataset.k; render(true); },
    katForum: el => { st.katForum = el.dataset.k; render(true); },
    muatDir: () => { st.batasDir += 20; document.getElementById('daftarDir').innerHTML = daftarDir(); },
    produk: el => bukaProduk(el.dataset.id),
    keLapak: (el, e) => { e.preventDefault(); LN.ke(el.getAttribute('href')); },
    berita: el => bukaBerita(el.dataset.id),
    loker: el => bukaLoker(el.dataset.id),
    pengumuman: el => { const p = D.pengumuman.find(x => x.id === el.dataset.id); if (p) UI.lembar({ judul: p.judul, isi: '<p style="white-space:pre-line">' + esc(p.isi) + '</p>' + (p.selesai ? '<p class="muted kecil" style="margin-top:12px">Berlaku sampai ' + esc(LN.tanggal(p.selesai)) + '</p>' : '') }); },
    tambahKeranjang: el => { Keranjang.tambah(el.dataset.id); UI.toast('Masuk keranjang.', 'ok'); },
    menuLink: el => {
      const l = D.links.find(x => x.id === el.dataset.id); if (!l) return;
      UI.lembar({ judul: l.judul, isi: '<p class="muted" style="margin-bottom:12px">' + esc(l.deskripsi || '') + '</p><div class="kartu menu-daftar">' +
        '<a href="' + esc(amanUrl(l.url)) + '"' + (/^tel:/.test(l.url) ? '' : ' target="_blank" rel="noopener"') + ' data-klik="link:' + esc(l.id) + '">' + ik(/^tel:/.test(l.url) ? 'phone' : 'external') + 'Buka<span class="kanan">' + ik('chevr') + '</span></a>' +
        '<button data-salin="' + esc(l.url.replace(/^tel:/, '')) + '">' + ik('copy') + 'Salin</button>' +
        '<button data-act="bagikanLink" data-id="' + esc(l.id) + '">' + ik('share') + 'Bagikan</button>' +
        '<button data-act="lapor" data-jenis="link" data-id="' + esc(l.id) + '" style="color:var(--bad)">' + ik('flag') + 'Laporkan</button></div>' });
    },
    bagikanLink: el => { const l = D.links.find(x => x.id === el.dataset.id); if (l) LN.bagikan({ title: l.judul, text: l.judul + ' — dari ' + (LN.cfg.nama_app || 'Link Nabire'), url: l.url.replace(/^tel:/, '') }); },
    bagikanProduk: el => { const p = I.produk[el.dataset.id]; if (p) LN.bagikan({ title: p.nama, text: p.nama + ' ' + LN.rp(p.harga) + ' di ' + (LN.cfg.nama_app || 'Link Nabire'), url: location.href.split('#')[0] + '#/lapak/' + p.lapak_id }); },
    bagikanLapak: el => { const l = I.lapak[el.dataset.id]; if (l) LN.bagikan({ title: l.nama, text: l.nama + ' di ' + (LN.cfg.nama_app || 'Link Nabire'), url: location.href }); },
    bagikanBerita: el => { const b = D.berita.find(x => x.id === el.dataset.id); if (b) LN.bagikan({ title: b.judul, text: b.judul, url: location.href.split('#')[0] + '#/info' }); },
    bagikanTopik: () => LN.bagikan({ title: 'Forum Warga', url: location.href }),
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
    topikBaru: () => formTopik(),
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
    if (e.target.closest('#btnPasang')) LN.pwa.pasang();
  }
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
      if (!Api.user.punya_sandi) {
        if (nilaiSandi(d.sandi || '') < 2) { UI.toast('Kata sandi minimal 8 karakter, berisi huruf dan angka.', 'bad'); return; }
        if (d.sandi !== d.ulang) { UI.toast('Ulangi kata sandi belum sama.', 'bad'); return; }
      }
      const b = fl.querySelector('[type=submit]'); UI.sibuk(b, true);
      const r = await Api.post('lengkapiAkun', { nama: d.nama, wa: d.wa, distrik: d.distrik, kelurahan: d.kelurahan, sandi: d.sandi || '' });
      UI.sibuk(b, false);
      if (!UI.hasil(r)) return;
      Auth.setUser(r.data.user); SAYA = null;
      LN.ke('#/akun');
      return;
    }
    const f = e.target.closest('[data-komentar]');
    if (!f) return;
    e.preventDefault();
    if (!butuhLengkap()) return;
    const isi = f.isi.value.trim(); if (!isi) return;
    const b = f.querySelector('button'); UI.sibuk(b, true);
    const r = await Api.post('komentarBuat', { topik_id: f.dataset.komentar, isi: isi });
    UI.sibuk(b, false);
    if (UI.hasil(r)) { f.isi.value = ''; muatTopik(f.dataset.komentar); }
  });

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
        '<div class="langkah-gerbang"><button class="btn btn-primary btn-blok" data-g="cek">' + ik('location') + ' Izinkan & cek lokasi</button><p class="muted kecil">Lokasi hanya dipakai untuk pengecekan ini dan tidak ditampilkan ke orang lain.</p></div>';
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
