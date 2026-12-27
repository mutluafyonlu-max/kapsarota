'use strict';

const CACHE_NAME = 'kapsarota-offline-v13';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/kr-kesfet.css',
  '/kr-sinav-sayac.js?v=3',
  '/kr-gunluk-okuma.js?v=4',
  '/kr-kutuphane.js?v=1',
  '/kr-tercih-menu.js?v=2',
  '/kr-arama.js',
  '/kr-arama.js?v=seo4',
  '/donem-sonu-asistani.html',
  '/kr-tedbir-saha-rehberi.js?v=2',
  '/manifest.json',
  '/rehberlik-servisi-2.html',
  '/kr-yillik.js?v=annual4',
  '/kr-docx.js?v=annual1',
  '/kr-oturum.js',
  '/logo.png',
  '/kr-docx.js',
  '/kr-student-code.js',
  '/bep-data-okuloncesi.json',
  '/bep-pro.html',
  '/bep-materyal.html',
  '/rotaai.js',
  '/kr-xlsx.js',
  '/kr-tymm-codes.js',
  '/kr-backup.js',
  '/kr-pwa.js',
  '/kr-tercih-menu.js',
  '/kr-kocluk-core.js',
  '/kr-kocluk-web.js',
  '/kr-kocluk-ui.js?v=code32a',
  '/kocluk-data.json',
  '/ogrenci-kocluk-paneli.html',
  '/otomatik-bep-olusturucu.html',
  '/danismanlik-tedbiri-formlari.html',
  '/destek-egitim-odasi-cizelgesi.html',
  '/ram-ogrenci-yonlendirme-sureci.html',
  '/tymm-yillik-ve-gunluk-plan.html',
  '/karne-gorusu-ve-gelisim-raporu.html',
  '/riba-analiz-ve-rpd-programi.html',
  '/sok-toplanti-tutanagi-ornegi.html',
  '/zumre-ve-sok-tutanaklari.html',
  '/risk-haritasi-analizi.html',
  '/veli-akademileri.html',
  '/ortak-yazili-sinav-tarihleri-2027.html',
  '/turkiye-lise-tercih-robotu-2026.html',
  '/lgs-zirve-akademisi.html',
  '/bilsem-turkiye-geneli.html',
  '/egitim-koclari.html',
  '/yks-2027-konu-ve-kazanimlar.html',
  '/site-haritasi.html',
  '/veri-guvenligi.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(Array.from({length:3},async (_,i)=>{
        for(let j=i;j<PRECACHE_URLS.length;j+=3){
          try{await cache.add(new Request(PRECACHE_URLS[j],{cache:'default',priority:'low'}))}catch{}
        }
      }))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('kapsarota-offline-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if(url.pathname==='/ogrenci-arsivi.html'||url.pathname==='/panel.html'||url.searchParams.has('arsiv'))return;
  const isDocOrData =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json') ||
    url.pathname === '/';

  if (isDocOrData) {
    // Network-first so fresh deployments appear immediately online, with seamless offline cache fallback
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(url.pathname==='/bep-pro.html'?url.pathname:req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('/index.html'))
        )
    );
    return;
  }

  // Stale-while-revalidate for local JS, CSS, PNG and static assets
  event.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
