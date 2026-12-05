// Firebase の設定（docs/SETUP-FIREBASE.md の手順で取得した値）。
// この値は公開されても問題ありません。データは firestore.rules で守られます。
// FIREBASE_CONFIG を null にすると、ログインなしでこのブラウザの中だけにデータを保存します。
// ページ（window）とサービスワーカーの両方で読むので self に入れています。
self.FIREBASE_CONFIG = {
  apiKey: "AIzaSyD2NJ2cgK9aK5CVM2mQ3aSIRXaJQPxcbWw",
  authDomain: "kurashi-kanri1203.firebaseapp.com",
  projectId: "kurashi-kanri1203",
  storageBucket: "kurashi-kanri1203.firebasestorage.app",
  messagingSenderId: "26978725831",
  appId: "1:26978725831:web:5d5700ec5247f69a5eb3e2"
};

// 通知と AI の設定（docs/SETUP-NOTIFY-AI.md の手順で取得した値を入れます）。
self.KURASHI = {
  // Cloud Messaging の「ウェブプッシュ証明書」の鍵ペア（公開鍵）。null のあいだは通知をオンにできません。
  vapidKey: "BFIlDj1Az2Dq9gpolrP2vq7EUnlsmnlkGdT7TaO6yfMIeeCULlc9D3UT8TD1v-NP2HajC-rGHb1W8Ybdo5irJBY",
  // reCAPTCHA v3 のサイトキー（App Check 用）。null のあいだは AI の提案が使えないことがあります。
  recaptchaSiteKey: "6LcYC0AuAAAAAE_3iF7pTTrjQ5DNRSW45qKxZlPP",
  // "v3"（reCAPTCHA v3・従来の方式）か "enterprise"（Google Cloud Fraud Defense の reCAPTCHA）
  recaptchaProvider: "enterprise",
  // 使う AI のモデル。上から順に試します。
  aiModels: ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.5-flash"]
};
