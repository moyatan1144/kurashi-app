// 決めた曜日・間隔・時刻になった人に、買い時のものと買い物リストの件数をプッシュ通知で送る。
// GitHub Actions から1時間ごとに実行する（.github/workflows/notify.yml）。
// 必要なもの：リポジトリのシークレット FIREBASE_SERVICE_ACCOUNT（サービスアカウントの JSON）
import admin from 'firebase-admin';

const APP_URL = 'https://moyatan1144.github.io/kurashi-app/';
const DAY = 864e5;
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.log('FIREBASE_SERVICE_ACCOUNT が設定されていないので何もしません'); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();
const force = process.env.FORCE === '1'; // 手動実行で、時刻に関係なく今すぐ送る

// 日本時間の今日・曜日・時
const jst = new Date(Date.now() + 9 * 3600e3);
const todayStr = jst.toISOString().slice(0, 10);
const weekday = jst.getUTCDay();
const hour = jst.getUTCHours();
const dayNum = s => Math.floor(Date.parse(s + 'T00:00:00Z') / DAY);

// アプリと同じ計算：残りの日数 = 開封中の残り + 未開封の量 × もつ日数
function leftDays(it) {
  const per = +it.days || 0;
  if (!(per > 0)) return null;
  let cur = 0;
  if (it.cur && it.cur.at) cur = Math.max(0, Math.round((+it.cur.amount || 1) * per - (dayNum(todayStr) - dayNum(it.cur.at))));
  const stock = (it.stock || []).reduce((a, p) => a + (+p.amount || 0), 0);
  return cur + Math.round(stock * per);
}

function isDue(n) {
  if (!n.on || !(n.tokens || []).length) return false;
  if (force) return true;
  if (!(n.days || []).includes(weekday)) return false;
  const t = +n.time || 9;
  if (hour < t || hour > t + 2) return false; // GitHub の定期実行は遅れることがあるので2時間まで待つ
  if (n.lastSent === todayStr) return false;
  const every = Math.max(1, +n.every || 1);
  const weeks = Math.floor((dayNum(todayStr) - dayNum(n.anchor || todayStr)) / 7);
  return weeks >= 0 && weeks % every === 0;
}

let sent = 0;
const houses = await db.collection('households').get();
for (const h of houses.docs) {
  const notes = (await h.ref.collection('notify').get()).docs.filter(d => isDue(d.data()));
  if (!notes.length) continue;
  const settings = (await h.ref.collection('settings').doc('main').get()).data() || {};
  const th = (+settings.interval || 7) + (+settings.buffer || 7);
  const items = (await h.ref.collection('items').get()).docs.map(d => d.data());
  // 食材（調味料・野菜など）は日持ちしないので、次の買い物までに切れるものだけ（アプリと同じ）
  const isFood = it => it.area === 'food' || (!it.area && ['調味料', '食材'].includes(it.sub));
  const urgent = items.map(it => ({ name: it.name, left: leftDays(it), th: isFood(it) ? (+settings.interval || 7) : th })).filter(x => x.left != null && x.left <= x.th).sort((a, b) => a.left - b.left);
  const listOpen = (await h.ref.collection('list').get()).docs.filter(d => !d.data().done).length;
  const names = urgent.slice(0, 4).map(x => x.name).join('、') + (urgent.length > 4 ? ` ほか${urgent.length - 4}件` : '');
  const body = urgent.length
    ? `買い時：${names}。買い物リストは${Math.max(listOpen, urgent.length)}件です。`
    : listOpen ? `買い物リストに${listOpen}件あります。` : '今は買い足すものはありません。';
  for (const d of notes) {
    const n = d.data();
    const res = await admin.messaging().sendEachForMulticast({
      tokens: n.tokens,
      webpush: { notification: { title: 'うちの日用品帳', body, icon: APP_URL + 'icons/icon-192.png', tag: 'kurashi-weekly' }, fcmOptions: { link: APP_URL + '#list' } }
    });
    const bad = res.responses.map((r, i) => (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(r.error?.code || '')) ? n.tokens[i] : null).filter(Boolean);
    const update = { lastSent: todayStr };
    if (bad.length) update.tokens = n.tokens.filter(t => !bad.includes(t));
    await d.ref.update(update);
    sent += res.successCount;
    console.log(`${h.id}/${d.id}: 送信 ${res.successCount}件, 失敗 ${res.failureCount}件`);
  }
}
console.log(`完了（${todayStr} ${hour}時・送信 ${sent}件）`);
