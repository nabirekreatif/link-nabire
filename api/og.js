/*
 * Link Nabire — pratinjau tautan dinamis (Open Graph) untuk Vercel.
 * Robot media sosial (WhatsApp, Facebook, X, Telegram, Google, dll.) menerima HTML berisi judul, deskripsi,
 * dan gambar milik produk/lapak/donasi/berita yang dibagikan. Pengunjung biasa langsung diarahkan ke aplikasi.
 *   /s/produk/<id>   /s/lapak/<id>   /s/donasi/<id>   /s/forum/<id>   /s/berita/<id>
 *   /s/pengumuman/<id>   /s/loker/<id>   /s/kehilangan/<id>   /s/umkm   /s/forum   /s/donasi   /s/info   /s/darurat   (dan beranda "/")
 * Pengunjung (termasuk browser bawaan WhatsApp/Facebook/Instagram) langsung diarahkan tanpa halaman perantara.
 * Tidak butuh paket npm. GAS_URL dibaca dari variabel lingkungan LN_GAS_URL atau dari js/config.js.
 */
const fs = require('fs');
const path = require('path');

const ROBOT = /bot|crawl|spider|facebookexternalhit|facebookcatalog|whatsapp|telegram|twitter|slack|discord|linkedin|pinterest|skype|line\/|kakaotalk|vkshare|embedly|quora|redditbot|applebot|google|bing|yandex|duckduck|baidu|preview|vercel-screenshot|headless|lighthouse|meta-external|mastodon|signal|viber|snapchat|tumblr|outbrain|nuzzel|w3c_validator|iframely/i;
const JENIS = ['beranda', 'produk', 'lapak', 'donasi', 'forum', 'berita', 'pengumuman', 'loker', 'umkm', 'info', 'darurat', 'direktori', 'chat', 'kehilangan'];
// Browser di dalam aplikasi (WhatsApp, Facebook, Instagram, Line, Telegram, Google app) memuat kata "WhatsApp"/"FBAN"
// di user-agent tetapi dipakai MANUSIA → harus langsung dibuka, bukan diberi halaman pratinjau.
const DALAM_APLIKASI = /Mozilla\/5\.0.*(WhatsApp|FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|Telegram|TelegramBot-like|GSA\/|KAKAOTALK|Snapchat|; wv\))/i;
const ROBOT_PASTI = /bot\b|bot\/|crawl|spider|facebookexternalhit|facebookcatalog|meta-externalagent|preview|embedly|iframely|lighthouse|headless/i;
function robotUA(ua) { ua = String(ua || ''); if (!ROBOT.test(ua)) return false; if (DALAM_APLIKASI.test(ua) && !ROBOT_PASTI.test(ua)) return false; return true; }

function gasUrl() {
  if (process.env.LN_GAS_URL) return process.env.LN_GAS_URL;
  for (const p of [path.join(process.cwd(), 'js', 'config.js'), path.join(__dirname, '..', 'js', 'config.js')]) {
    try { const m = fs.readFileSync(p, 'utf8').match(/GAS_URL\s*:\s*['"]([^'"]+)['"]/); if (m) return m[1]; } catch (e) { }
  }
  return '';
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Gambar → URL https absolut, ukuran besar untuk pratinjau (Drive/lh3 diperbesar ke 1200 px). */
function gambarAbs(u, asal) {
  u = String(u || '').trim();
  if (!u) return '';
  if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(u)) return u + '=w1200';
  if (/^https:\/\/drive\.google\.com\/.*[?&/]id=([\w-]+)/.test(u)) return 'https://lh3.googleusercontent.com/d/' + RegExp.$1 + '=w1200';
  if (/^https:\/\//.test(u)) return u;
  if (/^\/?assets\//.test(u) && !/\.svg$/i.test(u)) return asal + '/' + u.replace(/^\//, '');
  return '';   // SVG/data-URI tidak didukung WhatsApp & Facebook
}

async function ambilData(jenis, id) {
  const url = gasUrl();
  if (!url) return null;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4500);
  try {
    const r = await fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'aksi=og&jenis=' + encodeURIComponent(jenis) + '&id=' + encodeURIComponent(id || ''), { redirect: 'follow', signal: ctl.signal });
    const j = await r.json();
    return j && j.ok ? j.data : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

function halaman(o) {
  const ld = o.tipe === 'product'
    ? { '@context': 'https://schema.org', '@type': 'Product', name: o.judulPolos, description: o.deskripsi, image: o.gambar ? [o.gambar] : undefined, category: o.kategori || undefined,
        offers: { '@type': 'Offer', price: String(o.harga || 0), priceCurrency: 'IDR', availability: 'https://schema.org/InStock', url: o.url, seller: { '@type': 'Organization', name: o.penjual } } }
    : o.tipe === 'article'
      ? { '@context': 'https://schema.org', '@type': 'Article', headline: o.judulPolos.slice(0, 110), description: o.deskripsi, image: o.gambar ? [o.gambar] : undefined, datePublished: o.terbit || undefined, publisher: { '@type': 'Organization', name: o.situs, logo: o.logo ? { '@type': 'ImageObject', url: o.logo } : undefined }, mainEntityOfPage: o.url }
      : { '@context': 'https://schema.org', '@type': 'WebSite', name: o.situs, url: o.asal + '/', description: o.deskripsi };
  return '<!DOCTYPE html><html lang="id" prefix="og: https://ogp.me/ns#"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(o.judul) + '</title>' +
    '<meta name="description" content="' + esc(o.deskripsi) + '">' +
    '<link rel="canonical" href="' + esc(o.url) + '">' +
    '<meta property="og:site_name" content="' + esc(o.situs) + '">' +
    '<meta property="og:locale" content="id_ID">' +
    '<meta property="og:type" content="' + (o.tipe === 'product' ? 'product' : o.tipe === 'article' ? 'article' : 'website') + '">' +
    '<meta property="og:title" content="' + esc(o.judul) + '">' +
    '<meta property="og:description" content="' + esc(o.deskripsi) + '">' +
    '<meta property="og:url" content="' + esc(o.url) + '">' +
    (o.gambar ? '<meta property="og:image" content="' + esc(o.gambar) + '"><meta property="og:image:secure_url" content="' + esc(o.gambar) + '"><meta property="og:image:alt" content="' + esc(o.judulPolos) + '">' +
      (o.ukuranTetap ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg">' : '') : '') +
    (o.tipe === 'product' ? '<meta property="product:price:amount" content="' + esc(o.harga || 0) + '"><meta property="product:price:currency" content="IDR"><meta property="product:availability" content="in stock">' : '') +
    (o.tipe === 'article' && o.terbit ? '<meta property="article:published_time" content="' + esc(o.terbit) + '">' : '') +
    '<meta name="twitter:card" content="' + (o.gambar ? 'summary_large_image' : 'summary') + '">' +
    '<meta name="twitter:title" content="' + esc(o.judul) + '"><meta name="twitter:description" content="' + esc(o.deskripsi) + '">' + (o.gambar ? '<meta name="twitter:image" content="' + esc(o.gambar) + '">' : '') +
    (o.logo ? '<link rel="icon" href="' + esc(o.logo) + '">' : '<link rel="icon" href="/assets/favicon.png">') +
    '<meta http-equiv="refresh" content="0;url=' + esc(o.tujuan) + '">' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>' +
    // pengunjung manusia: langsung pindah sebelum apa pun digambar
    '<script>location.replace(' + JSON.stringify(o.tujuan).replace(/</g, '\\u003c') + ')</script>' +
    '<style>html,body{margin:0;height:100%;background:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}@media(prefers-color-scheme:dark){html,body{background:#0B1220}}' +
    '.sp{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}.sp img{width:72px;height:72px;border-radius:20px;box-shadow:0 10px 30px -12px rgba(25,98,139,.6)}' +
    '.sp b{font-size:15px;color:#19628B}.bar{width:140px;height:4px;border-radius:9px;background:rgba(25,98,139,.15);overflow:hidden}.bar i{display:block;width:40%;height:100%;border-radius:9px;background:#19628B;animation:j 1s ease-in-out infinite}' +
    '@keyframes j{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}.sp a{position:absolute;bottom:28px;font-size:13px;color:#64748B}</style>' +
    '</head><body><div class="sp" role="status" aria-live="polite"><img src="' + esc(o.logo) + '" alt=""><b>Membuka ' + esc(o.situs) + '…</b><span class="bar"><i></i></span>' +
    '<noscript><a href="' + esc(o.tujuan) + '">Buka ' + esc(o.situs) + '</a></noscript></div></body></html>';
}

module.exports = async (req, res) => {
  const q = req.query || {};
  if (q.cek) { res.setHeader('Cache-Control', 'public, max-age=300'); return res.status(200).json({ ok: true, og: true }); }
  let jenis = String(q.jenis || 'beranda').toLowerCase();
  if (JENIS.indexOf(jenis) < 0) jenis = 'beranda';
  const id = String(q.id || '').slice(0, 80);
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0];
  const asal = proto + '://' + (req.headers['x-forwarded-host'] || req.headers.host);
  const robot = robotUA(req.headers['user-agent']);
  const hashTebak = jenis === 'beranda' ? '#/' : '#/' + ({ darurat: 'direktori/darurat', berita: 'info/berita', pengumuman: 'info/pengumuman', loker: 'info/loker' }[jenis] || jenis) + (id ? (jenis === 'kehilangan' ? '/d/' : '/') + encodeURIComponent(id) : '');
  // Pengunjung biasa: langsung ke aplikasi (tanpa menunggu server data).
  // (beranda memakai /index.html agar tidak berputar kembali ke aturan rewrite "/")
  if (!robot && !q.lihat) { res.setHeader('Cache-Control', 'no-store'); res.setHeader('Vary', 'User-Agent'); res.setHeader('Location', asal + '/' + (hashTebak === '#/' ? 'index.html' : hashTebak)); return res.status(302).end(); }
  const d = await ambilData(jenis, id) || {};
  const s = d.situs || {};
  const situs = s.nama || 'Link Nabire';
  const logo = gambarAbs(s.logo, asal) || asal + '/assets/icon-512.png';
  let gambar = gambarAbs(d.gambar, asal), ukuranTetap = false;
  if (!gambar) { gambar = gambarAbs(s.gambar, asal); if (!gambar) { gambar = asal + '/assets/og.jpg'; ukuranTetap = true; } }
  const judulPolos = d.judul || (situs + (s.tagline ? ' — ' + s.tagline : ''));
  const judul = d.beranda || !d.judul ? judulPolos : judulPolos + ' | ' + situs;
  const url = jenis === 'beranda' ? asal + '/' : asal + '/s/' + jenis + (id ? '/' + encodeURIComponent(id) : '');
  const tujuan = asal + '/' + ((d.hash || hashTebak) === '#/' ? 'index.html' : (d.hash || hashTebak));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', d.judul ? 'public, s-maxage=600, stale-while-revalidate=86400' : 'public, s-maxage=60');
  res.setHeader('Vary', 'User-Agent');
  res.setHeader('X-Robots-Tag', d.ditemukan === false ? 'noindex' : 'all');
  res.status(200).send(halaman({ tipe: d.tipe || 'website', judul, judulPolos, deskripsi: d.deskripsi || s.tagline || 'Info, kontak penting & UMKM warga Nabire', gambar, ukuranTetap, logo, situs, url, tujuan, asal,
    harga: d.harga, penjual: d.penjual, kategori: d.kategori, terbit: d.terbit }));
};
module.exports._uji = { gambarAbs, ROBOT, halaman, robotUA };
