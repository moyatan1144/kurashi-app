// うちの日用品帳のサービスワーカー：ホーム画面に追加したときの起動と、プッシュ通知の受け取り
const V = '13.4.0';
const CACHE = 'kurashi-v8';
const SHELL = ['./', 'index.html', 'firebase-config.js', 'manifest.webmanifest', 'icons/icon-192.png'];
try { importScripts('firebase-config.js'); } catch (e) {}
if (self.FIREBASE_CONFIG && self.FIREBASE_CONFIG.apiKey) {
  try {
    importScripts(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`, `https://www.gstatic.com/firebasejs/${V}/firebase-messaging-compat.js`);
    firebase.initializeApp(self.FIREBASE_CONFIG);
    firebase.messaging(); // 通知の表示とタップ時に開くページは、送信側の webpush 設定に従って自動で行われる
  } catch (e) {}
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 自分のサイトのページとファイルだけ：ネットを優先し、つながらないときは保存しておいたものを使う
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
