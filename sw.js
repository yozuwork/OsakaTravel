const build = {"version":"taxfree1-664363f8f161b7f7e2bb1df4e3be729158a1706f4a00e1d7fab9eda1e58acac1","files":["tax-free.html","tax-free/90.webp","tax-free/1.webp","tax-free/305.webp","tax-free/3.webp","tax-free/440.webp","tax-free/575.webp","tax-free/7.webp","tax-free/1030.webp","tax-free/8.webp","tax-free/1165.webp","tax-free/1250.webp","assets/AirportTab-ue386x02.js","assets/AuthContext-Dyv6bSuy.js","assets/BookingPage-Ht6W1NqC.js","assets/Button-DxvMaqEY.js","assets/CheckinPage-DqsOf8Iw.js","assets/DialogueEditor-BoCiJcQT.js","assets/DialogueEditor-DJWrMf7y.css","assets/EntryQrPage-B1NOXeDI.js","assets/EntryQrPage-CYa_C_Eo.css","assets/IdeasPage-LVM-2psW.js","assets/ItineraryPage-LYFejwgG.js","assets/JourneyHeader-DnEMy4dg.js","assets/JourneyHeader-DrG2L3nc.css","assets/KV-z4Hkccn0.js","assets/KixGuide-B2ofx1gM.js","assets/KixGuide-BZILRKet.css","assets/LineBadge-D-FD7qJA.js","assets/LinesTab-DlqbFp3B.js","assets/MapPage-DKe4EJxP.js","assets/ModalContext-DRNGyt4l.js","assets/PrivateApp-BfyyNLzU.js","assets/PrivateApp-J4Tv5lIM.css","assets/PublicSharePage-MYX5pY2t.js","assets/ReferencesPage-BWpYse4z.css","assets/ReferencesPage-Dm9GoSiB.js","assets/RouteTab-80-eusoc.js","assets/StayPage-CefTp9ai.css","assets/StayPage-bzsLR6X5.js","assets/TimeField-DYBu8n-i.js","assets/TodoLayout-BUdH8iOH.js","assets/TodoListTab-DChkewK_.js","assets/TransitLayout-CJ0C90n4.js","assets/UsjPage-D-ViI4oy.js","assets/UsjPage-Ny1hOCHv.css","assets/bootstrap-icons-BeopsB42.woff","assets/bootstrap-icons-mSm7cUeB.woff2","assets/checkinStore-8UnSC_G8.js","assets/cloudSync-DOyazq42.js","assets/components-CtGSKaP0.js","assets/hooks-WkvcOuzH.js","assets/html2canvas-Dn6bw578.js","assets/index-BcvFyNdZ.css","assets/index-BkgnOm8e.js","assets/index.es-W8QOrGxn.js","assets/itemEditor-CgOwJFaO.js","assets/itemEditor-DG34tGx7.css","assets/jspdf.es.min-PVO3j82B.js","assets/lines-B2y5IcwZ.js","assets/modalStore-CuLJB4t5.js","assets/parseTripVoice-Hav4cSaD.js","assets/parseVoice-_eb9-yU7.js","assets/purify-BjiX-A7X.js","assets/rolldown-runtime-hePW80VL.js","assets/share-BeW7u76r.css","assets/share-D3ya9Dws.js","assets/transit-Qk1g1SpN.js","assets/transitStore-BlLsrd7t.js","assets/tripStore-CNCmF0Lo.js","assets/uiStore-CEOn4VWl.js","assets/useClipboardLink-BHwbZh4j.js","assets/voiceTodo-BKRL0kLE.js","characters/char-rongge-v1.webp","characters/char-yongqing-v1.webp","characters/char-yuzu-v1.webp","covers/d1-kix-station.jpg","covers/d1-kix-t1.jpg","covers/d1-namba.jpg","covers/d1-rapit.jpg","covers/d1-starlux.jpg","covers/d1-tpe-checkin.jpg","covers/kix-map_t2bus.png","covers/kix-map_train.png","covers/stable/airport.webp","covers/stable/animate.webp","covers/stable/books.webp","covers/stable/dotonbori.webp","covers/stable/hall.webp","covers/stable/hep.webp","covers/stable/hotel.webp","covers/stable/library.webp","covers/stable/mandarake.webp","covers/stable/nakka.webp","covers/stable/nambaDinner.webp","covers/stable/nipponbashi.webp","covers/stable/nmao.webp","covers/stable/park.webp","covers/stable/peach.webp","covers/stable/rapit.webp","covers/stable/shuttle.webp","covers/stable/sky.webp","covers/stable/usj.webp","covers/usj-Y15_.jpg","covers/usj-road-map-train.jpg","covers/usj-time-nishikujo.jpg","covers/usj-time-osaka-namba.jpg","covers/usj-walk-0.jpg","covers/usj-walk-1.jpg","covers/usj-walk-2.jpg","covers/usj-walk-3.jpg","covers/usj-walk-4.jpg","covers/usj-walk-5.jpg","index.html","manifest.webmanifest","osaka-192.png","osaka-512.png","splash/splash-desktop.webp","splash/splash-mobile.webp"]};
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
