/*
 * Link Nabire — Tiruan layanan Google Apps Script untuk MODE CONTOH.
 * Dipakai hanya bila GAS_URL di js/config.js masih kosong: backend asli (Kode.gs) dijalankan
 * di browser memakai tiruan ini, data disimpan di localStorage perangkat ini saja.
 * Juga dipakai untuk uji otomatis di Node. Tidak dipakai saat backend asli sudah terpasang.
 */
(function (root) {
  'use strict';

  // ---------- SHA-256 & HMAC (untuk token sesi tiruan) ----------
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256(bytes) {
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = bytes.length, withPad = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(withPad);
    m.set(bytes); m[l] = 0x80;
    const bits = l * 8; m[withPad - 4] = bits >>> 24; m[withPad - 3] = bits >>> 16; m[withPad - 2] = bits >>> 8; m[withPad - 1] = bits;
    const w = new Array(64);
    for (let o = 0; o < withPad; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    const out = []; H.forEach(x => out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255));
    return out;
  }
  const utf8 = s => Array.from(unescape(encodeURIComponent(String(s)))).map(c => c.charCodeAt(0));
  const dariUtf8 = b => decodeURIComponent(escape(b.map(x => String.fromCharCode(x & 255)).join('')));
  function hmac(msg, key) {
    let k = utf8(key); if (k.length > 64) k = sha256(k);
    const kk = new Array(64).fill(0).map((_, i) => k[i] || 0);
    const ip = kk.map(x => x ^ 0x36), op = kk.map(x => x ^ 0x5c);
    return sha256(op.concat(sha256(ip.concat(utf8(msg))))).map(x => (x > 127 ? x - 256 : x));
  }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function b64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i] & 255, b = bytes[i + 1] & 255, c = bytes[i + 2] & 255, n = (a << 16) | (b << 8) | c;
      s += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < bytes.length ? B64[n >> 6 & 63] : '=') + (i + 2 < bytes.length ? B64[n & 63] : '=');
    }
    return s;
  }
  function unb64(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
    const out = [];
    for (let i = 0; i < s.length; i += 4) {
      const n = (B64.indexOf(s[i]) << 18) | (B64.indexOf(s[i + 1]) << 12) | ((B64.indexOf(s[i + 2]) & 63) << 6) | (B64.indexOf(s[i + 3]) & 63);
      out.push(n >> 16 & 255); if (s[i + 2] && s[i + 2] !== '=') out.push(n >> 8 & 255); if (s[i + 3] && s[i + 3] !== '=') out.push(n & 255);
    }
    return out;
  }
  const keBytes = x => (Array.isArray(x) ? x : utf8(x));

  // ---------- serialisasi tanggal ----------
  const simpanJSON = o => JSON.stringify(o, function (k, v) { const raw = this[k]; return raw instanceof Date ? { __d: raw.toISOString() } : v; });
  const bacaJSON = s => JSON.parse(s, (k, v) => (v && typeof v === 'object' && v.__d ? new Date(v.__d) : v));

  function uuid() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  const OFFSET = { 'Asia/Jayapura': 9, 'Asia/Makassar': 8, 'Asia/Jakarta': 7, 'UTC': 0 };
  function formatDate(d, tz, fmt) {
    const t = new Date(new Date(d).getTime() + (OFFSET[tz] || 0) * 3600000);
    const p = n => String(n).padStart(2, '0');
    const map = { yyyy: t.getUTCFullYear(), MM: p(t.getUTCMonth() + 1), dd: p(t.getUTCDate()), HH: p(t.getUTCHours()), mm: p(t.getUTCMinutes()), ss: p(t.getUTCSeconds()) };
    return fmt.replace(/'([^']*)'|yyyy|MM|dd|HH|mm|ss/g, (m, q) => (q !== undefined ? q : map[m]));
  }

  // ---------- feed RSS contoh (mode contoh tidak bisa mengakses internet) ----------
  const JUDUL_CONTOH = ['Pemkab gelar rapat koordinasi pelayanan publik', 'Harga cabai di Pasar Karang Tumaritis mulai turun', 'Jadwal pemadaman listrik bergilir pekan ini', 'Turnamen futsal antar-kampung dibuka', 'Pelabuhan Samabusa ramai penumpang akhir pekan', 'Program vaksinasi anak di puskesmas Siriwini', 'Perbaikan jalan trans Nabire–Enarotali berlanjut', 'Festival budaya Saireri di Nabire', 'Pelatihan UMKM digital untuk mama-mama Papua', 'Cuaca: hujan lebat diprediksi sore hari'];
  function feedContoh(url) {
    const host = (String(url).match(/^https?:\/\/([^\/?#]+)/i) || [, 'contoh'])[1].replace(/^www\./, '');
    if (/tanpa-/.test(host)) return { getResponseCode: () => 404, getContentText: () => '' };
    const situs = /^https?:\/\/[^\/]+\/?$/i.test(url);
    if (situs && !/feed|rss/i.test(url)) {
      return { getResponseCode: () => 200, getContentText: () => '<html><head><title>' + host + '</title><link rel="alternate" type="application/rss+xml" title="RSS" href="/feed/"></head><body>Situs contoh</body></html>' };
    }
    if (!/feed|rss|atom|xml/i.test(url)) return { getResponseCode: () => 404, getContentText: () => 'not found' };
    const n = host.length % 4, kini = Date.now();
    const item = JUDUL_CONTOH.map((j, i) => ({ j, i })).filter(x => (x.i + n) % 3 !== 0 || x.i < 2).map(x =>
      '<item><title><![CDATA[[Contoh] ' + x.j + ']]></title><link>https://' + host + '/berita-contoh-' + (x.i + 1) + '/?utm_source=rss</link>' +
      '<pubDate>' + new Date(kini - (x.i * 5 + n) * 3600000).toUTCString() + '</pubDate><category>' + ['Pemerintahan', 'Ekonomi', 'Olahraga', 'Sosial'][x.i % 4] + '</category>' +
      '<description><![CDATA[<p>Ringkasan berita contoh dari ' + host + '. Berita asli tampil setelah backend dipasang.</p>]]></description></item>').join('');
    return { getResponseCode: () => 200, getContentText: () => '<?xml version="1.0"?><rss version="2.0"><channel><title>' + host + '</title>' + item + '</channel></rss>' };
  }

  /**
   * Membuat lingkungan tiruan.
   * opsi: { state (objek tersimpan atau null), pemilik: email pemilik script, clientId }
   */
  function buatLingkungan(opsi) {
    opsi = opsi || {};
    const st = opsi.state || { props: {}, ss: {}, files: {}, triggers: [], folders: {} };
    const cache = new Map();
    const outbox = [];
    const logs = [];

    function Range(sh, r, c, nr, nc) {
      const self = {
        getValues() {
          const out = [];
          for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const rr = sh.rows[r - 1 + i]; const v = rr ? rr[c - 1 + j] : undefined; row.push(v === undefined || v === null ? '' : v); } out.push(row); }
          return out;
        },
        setValues(vals) {
          vals.forEach((row, i) => row.forEach((v, j) => {
            const ri = r - 1 + i; while (sh.rows.length <= ri) sh.rows.push([]);
            if (typeof v === 'string' && v.charAt(0) === "'") v = v.slice(1);
            sh.rows[ri][c - 1 + j] = v;
          }));
          return self;
        },
        setValue(v) { return self.setValues([[v]]); },
        clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const rr = sh.rows[r - 1 + i]; if (rr) rr[c - 1 + j] = ''; } return self; },
        setFontWeight() { return self; }, setBackground() { return self; }, setFontColor() { return self; }
      };
      return self;
    }
    function Sheet(sh) {
      const lastRow = () => { let n = sh.rows.length; while (n > 0 && (!sh.rows[n - 1] || sh.rows[n - 1].every(v => v === '' || v === undefined || v === null))) n--; return n; };
      const lastCol = () => sh.rows.reduce((m, r) => Math.max(m, (r || []).length), 0);
      return {
        getName: () => sh.name,
        getRange: (r, c, nr, nc) => Range(sh, r, c, nr || 1, nc || 1),
        getDataRange: () => Range(sh, 1, 1, Math.max(1, lastRow()), Math.max(1, lastCol())),
        getLastRow: lastRow, getLastColumn: lastCol,
        appendRow(arr) { const i = lastRow(); sh.rows.length = i; Range(sh, i + 1, 1, 1, arr.length).setValues([arr]); },
        deleteRow(i) { sh.rows.splice(i - 1, 1); },
        setFrozenRows() { }
      };
    }
    function Spreadsheet(id) {
      const s = st.ss[id];
      return {
        getId: () => id, getUrl: () => 'demo://spreadsheet/' + id,
        getSheetByName(n) { const sh = s.sheets.find(x => x.name === n); return sh ? Sheet(sh) : null; },
        insertSheet(n) { const sh = { name: n, rows: [] }; s.sheets.push(sh); return Sheet(sh); },
        getSheets: () => s.sheets.map(Sheet),
        deleteSheet(x) { s.sheets = s.sheets.filter(sh => sh.name !== x.getName()); }
      };
    }
    function Folder(id) {
      return {
        getId: () => id, getUrl: () => 'demo://folder/' + id,
        createFolder(n) { const fid = 'fd-' + uuid(); st.folders[fid] = n; return Folder(fid); },
        createFile(blob) {
          const fid = 'f' + uuid().replace(/-/g, '').slice(0, 20);
          st.files[fid] = 'data:' + blob.getContentType() + ';base64,' + b64(blob.getBytes());
          return File(fid);
        }
      };
    }
    function File(id) { return { getId: () => id, moveTo() { }, setSharing() { } }; }
    function Blob(bytes, type, name) {
      return { getBytes: () => bytes, getDataAsString: () => dariUtf8(bytes), getContentType: () => type || 'application/octet-stream', getName: () => name || '' };
    }

    const env = {
      SpreadsheetApp: {
        openById(id) { if (!st.ss[id]) throw new Error('Spreadsheet tidak ada'); return Spreadsheet(id); },
        create(n) { const id = 'ss-' + uuid(); st.ss[id] = { name: n, sheets: [{ name: 'Sheet1', rows: [] }] }; return Spreadsheet(id); }
      },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: k => (k in st.props ? st.props[k] : null),
          setProperty(k, v) { st.props[k] = String(v); return this; },
          setProperties(o) { Object.keys(o).forEach(k => { st.props[k] = String(o[k]); }); return this; },
          deleteProperty(k) { delete st.props[k]; return this; },
          getProperties: () => Object.assign({}, st.props)
        })
      },
      CacheService: {
        getScriptCache: () => ({
          get(k) { const e = cache.get(k); if (!e) return null; if (e.x < Date.now()) { cache.delete(k); return null; } return e.v; },
          put(k, v, s) { cache.set(k, { v: String(v), x: Date.now() + (s || 600) * 1000 }); },
          putAll(m, s) { Object.keys(m).forEach(k => this.put(k, m[k], s)); },
          getAll(ks) { const o = {}; ks.forEach(k => { const v = this.get(k); if (v != null) o[k] = v; }); return o; },
          remove(k) { cache.delete(k); }, removeAll(ks) { ks.forEach(k => cache.delete(k)); }
        })
      },
      LockService: { getScriptLock: () => ({ waitLock() { }, tryLock: () => true, releaseLock() { } }) },
      Utilities: {
        getUuid: uuid, formatDate,
        computeHmacSha256Signature: (v, k) => hmac(v, k),
        base64Encode: x => b64(keBytes(x)), base64EncodeWebSafe: x => b64(keBytes(x)).replace(/\+/g, '-').replace(/\//g, '_'),
        base64Decode: s => unb64(s), base64DecodeWebSafe: s => unb64(s),
        newBlob: (d, t, n) => Blob(keBytes(d), t, n), sleep() { }, Charset: { UTF_8: 'UTF-8' }
      },
      UrlFetchApp: {
        fetch(url) {
          if (url.indexOf('oauth2.googleapis.com/tokeninfo') >= 0) {
            const tok = decodeURIComponent(url.split('id_token=')[1] || '');
            if (tok.indexOf('demo:') !== 0) return { getResponseCode: () => 400, getContentText: () => '{}' };
            const [email, nama] = tok.slice(5).split('|');
            const isi = { iss: 'https://accounts.google.com', aud: st.props.GOOGLE_CLIENT_ID, exp: String(Math.floor(Date.now() / 1000) + 3600), email, email_verified: 'true', name: nama || email.split('@')[0], picture: '' };
            return { getResponseCode: () => 200, getContentText: () => JSON.stringify(isi) };
          }
          if (/fonnte/.test(url)) { outbox.push({ wa: url }); return { getResponseCode: () => 200, getContentText: () => '{}' }; }
          return feedContoh(url);
        },
        fetchAll(reqs) { return reqs.map(r => env.UrlFetchApp.fetch(typeof r === 'string' ? r : r.url)); }
      },
      MailApp: { sendEmail(o) { outbox.push(o); }, getRemainingDailyQuota: () => 100 },
      DriveApp: {
        createFolder(n) { const id = 'fd-' + uuid(); st.folders[id] = n; return Folder(id); },
        getFolderById: id => Folder(id), getFileById: id => File(id),
        Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { VIEW: 'VIEW' }
      },
      Session: { getEffectiveUser: () => ({ getEmail: () => opsi.pemilik || 'pemilik@demo.local' }), getActiveUser: () => ({ getEmail: () => opsi.pemilik || 'pemilik@demo.local' }) },
      ScriptApp: {
        getProjectTriggers: () => st.triggers.map(n => ({ getHandlerFunction: () => n })),
        newTrigger: n => ({ timeBased: () => ({ everyHours: () => ({ create() { st.triggers.push(n); } }), everyMinutes: () => ({ create() { st.triggers.push(n); } }) }) })
      },
      ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'JSON' } },
      Logger: { log: m => { logs.push(String(m)); } }
    };
    if (!st.props.GOOGLE_CLIENT_ID) st.props.GOOGLE_CLIENT_ID = opsi.clientId || 'demo-client';
    if (!st.props.FOTO_PREFIX) st.props.FOTO_PREFIX = 'demo-file:';
    env.__state = st; env.__outbox = outbox; env.__logs = logs;
    env.__simpan = () => simpanJSON(st);
    return env;
  }

  root.LN_GAS_MOCK = { buatLingkungan, bacaJSON, simpanJSON };
})(typeof window !== 'undefined' ? window : globalThis);
