const build = {"version":"20c6bb39210ec8763b28c13fe6134e3ff9688bad208c7cc0d69247d360ade23a","files":["assets/AirportTab-jd699MPI.js","assets/AuthContext-BA9JFWzk.js","assets/BookingPage-Dr6uYW8g.js","assets/Button-BJMUePI5.js","assets/CheckinPage-CLHxgQQW.js","assets/DialogueEditor-DJWrMf7y.css","assets/DialogueEditor-R6PqzdON.js","assets/EntryQrPage-BQoFF35O.js","assets/EntryQrPage-CYa_C_Eo.css","assets/IdeasPage--DVVdExG.js","assets/ItineraryPage-CsDZ5nCw.js","assets/JourneyHeader-DrG2L3nc.css","assets/JourneyHeader-DxyAyFUl.js","assets/KV-CXGCc41W.js","assets/KixGuide-BZILRKet.css","assets/KixGuide-Daxlw8Yu.js","assets/LineBadge-DFdiPthY.js","assets/LinesTab-rH9QZmvm.js","assets/MapPage-Ckof9a3g.js","assets/ModalContext-BFGIvfH4.js","assets/PrivateApp-J4Tv5lIM.css","assets/PrivateApp-UjnY8Dp5.js","assets/PublicSharePage-BIClTITh.js","assets/ReferencesPage-BWpYse4z.css","assets/ReferencesPage-CmgThWpB.js","assets/RouteTab-q-zco29V.js","assets/StayPage-BStqA2Jg.js","assets/StayPage-CefTp9ai.css","assets/TimeField-BTIyR_JV.js","assets/TodoLayout-vHA7rW96.js","assets/TodoListTab-nr-cW0tb.js","assets/TransitLayout-BHs9Kk7T.js","assets/UsjPage-DWBKwKM4.js","assets/UsjPage-Ny1hOCHv.css","assets/bootstrap-icons-BeopsB42.woff","assets/bootstrap-icons-mSm7cUeB.woff2","assets/checkinStore-k3xIJsFM.js","assets/cloudSync-BFrY5DBl.js","assets/components-CmF9tTa2.js","assets/hooks-b8kXb027.js","assets/html2canvas-Dn6bw578.js","assets/index-BcvFyNdZ.css","assets/index-BlJkdaWA.js","assets/index.es-BNHYuAHK.js","assets/itemEditor-BecL0GcU.js","assets/itemEditor-DG34tGx7.css","assets/jspdf.es.min-BayFtJNM.js","assets/lines-B2y5IcwZ.js","assets/modalStore-CEJX2i2P.js","assets/parseTripVoice-Bkx_5XML.js","assets/parseVoice-CzINmpG-.js","assets/purify-BjiX-A7X.js","assets/rolldown-runtime-hePW80VL.js","assets/share-BeW7u76r.css","assets/share-Divrt_WC.js","assets/transit-Qk1g1SpN.js","assets/transitStore-jTmhER2x.js","assets/tripStore-CBxca6Mn.js","assets/uiStore-DT2j4FCd.js","assets/useClipboardLink-r3wDcx2j.js","assets/voiceTodo-jTicL7Vy.js","characters/char-rongge-v1.webp","characters/char-yongqing-v1.webp","characters/char-yuzu-v1.webp","covers/d1-kix-station.jpg","covers/d1-kix-t1.jpg","covers/d1-namba.jpg","covers/d1-rapit.jpg","covers/d1-starlux.jpg","covers/d1-tpe-checkin.jpg","covers/kix-map_t2bus.png","covers/kix-map_train.png","covers/stable/airport.webp","covers/stable/animate.webp","covers/stable/books.webp","covers/stable/dotonbori.webp","covers/stable/hall.webp","covers/stable/hep.webp","covers/stable/hotel.webp","covers/stable/library.webp","covers/stable/mandarake.webp","covers/stable/nakka.webp","covers/stable/nambaDinner.webp","covers/stable/nipponbashi.webp","covers/stable/nmao.webp","covers/stable/park.webp","covers/stable/peach.webp","covers/stable/rapit.webp","covers/stable/shuttle.webp","covers/stable/sky.webp","covers/stable/usj.webp","covers/usj-Y15_.jpg","covers/usj-road-map-train.jpg","covers/usj-time-nishikujo.jpg","covers/usj-time-osaka-namba.jpg","covers/usj-walk-0.jpg","covers/usj-walk-1.jpg","covers/usj-walk-2.jpg","covers/usj-walk-3.jpg","covers/usj-walk-4.jpg","covers/usj-walk-5.jpg","index.html","manifest.webmanifest","osaka-192.png","osaka-512.png","splash/splash-desktop.webp","splash/splash-mobile.webp"]};
// Build injects the list of public assets. Private documents use their own stores.
const scope = self.registration.scope;
const prefix = 'osaka-shell:' + scope + ':';
const name = prefix + build.version;
const assets = new Set(build.files.map(path => new URL(path, scope).href));
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = url.hash = '';
  const key = request.mode === 'navigate' && url.href === scope ? index : url.href;
  if (!assets.has(key)) return;
  event.respondWith(caches.open(name).then(async cache => (await cache.match(key)) || fetch(request)));
});
