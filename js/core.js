/* Link Nabire — inti bersama (halaman publik & dasbor): penyimpanan, API, lembar, toast, login, PWA, lokasi. */
(function () {
  'use strict';
  const LN = window.LN = window.LN || {};
  const CONFIG = window.CONFIG || {};
  LN.base = window.LN_BASE ? String(window.LN_BASE).replace(/\/?$/, '/') : '';
  LN.demo = !CONFIG.GAS_URL;
  // Alamat halaman: di Blogger (LN_BASE terisi) aplikasi ada di '/', dasbor di '/p/admin.html'
  LN.urlSitus = window.LN_BASE ? '/' : './';
  LN.urlAdmin = window.LN_BASE ? '/p/admin.html' : 'admin.html';
  LN.hakCipta = () => '<div class="hak-cipta">© ' + new Date().getFullYear() + ' ' + LN.esc((LN.cfg && LN.cfg.nama_app) || 'Link Nabire') + ' · Dibuat oleh <a href="https://www.nabirekreatif.com" target="_blank" rel="noopener" data-nk-copy>Nabire Kreatif</a> · <a href="https://www.nabirekreatif.com" target="_blank" rel="noopener">www.nabirekreatif.com</a></div>';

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
  LN.inisial = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x.charAt(0)).join('').toUpperCase() || '?';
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
  LN.statusBuka = (buka, tutup) => {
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
    return /^https:\/\//.test(u) ? u : '';
  };
  LN.imgTag = (url, alt, w, kelas) => {
    const src = LN.img(url, w);
    return src ? '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async"' + (kelas ? ' class="' + kelas + '"' : '') + ' onerror="this.onerror=null;this.src=\'' + LN.base + 'assets/logo.png\';this.style.objectFit=\'contain\';this.style.padding=\'18%\'">' : '';
  };
  LN.salin = async teks => {
    try { await navigator.clipboard.writeText(teks); UI.toast('Disalin.'); }
    catch (e) { const t = document.createElement('textarea'); t.value = teks; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); UI.toast('Disalin.'); } catch (x) { UI.toast('Gagal menyalin.', 'bad'); } t.remove(); }
  };
  LN.bagikan = async (o) => {
    if (navigator.share) { try { await navigator.share(o); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    LN.salin((o.text ? o.text + '\n' : '') + (o.url || ''));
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
          if (!st) B.setupAppEnvironment();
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
    if (abaikanPop > 0) {
      abaikanPop--;
      if (!abaikanPop && hashTunda) { const h = hashTunda; hashTunda = null; setTimeout(() => { location.hash = h; }, 0); }
      return;
    }
    if (tumpukan.length) lepas(tumpukan.pop());
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tumpukan.length) UI.tutup(); });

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
  LN.tema = {
    nilai: () => S.get('tema', 'auto'),
    terap() {
      const v = this.nilai();
      const gelap = v === 'gelap' || (v === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = gelap ? 'dark' : 'light';
      const m = LN.$('meta[name="theme-color"]'); if (m) m.content = gelap ? '#0F2230' : '#ffffff';
    },
    ganti() { const g = document.documentElement.dataset.theme === 'dark'; S.set('tema', g ? 'terang' : 'gelap'); this.terap(); }
  };
  LN.tema.terap();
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
      window.addEventListener('appinstalled', () => { this.prompt = null; UI.toast('Aplikasi terpasang. Buka dari layar utama HP.', 'ok'); LN.emit('pwa'); });
      if (this.terpasang()) document.documentElement.classList.add('standalone');
      this.manifest(cfg);
      if ('serviceWorker' in navigator && !window.LN_BASE && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        navigator.serviceWorker.register('sw.js').catch(() => { });
      }
    },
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
    cek(cfg) {
      return new Promise(selesai => {
        if (!navigator.geolocation) return selesai({ status: 'galat', pesan: 'HP ini tidak mendukung GPS di browser.' });
        if (!window.isSecureContext) return selesai({ status: 'galat', pesan: 'Lokasi hanya bisa dicek di alamat https.' });
        navigator.geolocation.getCurrentPosition(pos => {
          const lat = pos.coords.latitude, lng = pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0);
          selesai({ status: this.dalam(lat, lng, cfg) ? 'lolos' : 'luar', lat, lng, acc });
        }, err => {
          selesai({ status: 'galat', pesan: err.code === 1 ? 'Izin lokasi ditolak.' : err.code === 3 ? 'GPS terlalu lama merespons.' : 'Lokasi tidak bisa dibaca.' });
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 120000 });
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
      return Auth._hasil(await Api.post('login', null, { idToken: idToken, geo: Auth.geo(), distrik: opsi.distrik || '', kelurahan: opsi.kelurahan || '' }));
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
        pilihDistrik + Auth._google('signup_with') + '<p class="muted kecil tengah" style="margin-top:12px">Pendaftaran hanya lewat Google agar setiap akun terverifikasi.</p></div>';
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
      const lanjut = () => LN.ke(opsi.lalu || location.hash || '#/');
      const ambilOpsi = () => {
        if (!opsi.verifikasi || tab !== 'daftar') return {};
        const d = L.querySelector('[data-distrik]').value;
        if (!d) { UI.toast('Pilih distrik dulu.', 'bad'); return null; }
        return { distrik: d, kelurahan: L.querySelector('[data-kelurahan]').value.trim() };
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
    SISTEM: [['#/', 'Beranda', 'home'], ['#/direktori', 'Direktori', 'grid'], ['#/direktori/darurat', 'Darurat', 'phone'], ['#/umkm', 'UMKM', 'store'], ['#/info', 'Berita', 'news'], ['#/info/loker', 'Loker', 'briefcase'], ['#/info/pengumuman', 'Pengumuman', 'megaphone'], ['#/forum', 'Forum', 'chat'], ['#/akun', 'Akun', 'user'], ['#/cari', 'Cari', 'search']],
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
