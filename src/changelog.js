'use strict';
// What each version brought, shown on the updates page. Newest first; add an entry with every release.
const CHANGELOG = [
  ['0.8.3', ['إذا الحساب ما يحسب، يشغل له الـ VPN لحاله، وإذا ما نفع ينبهك', 'الـ VPN الي نفع أو شغلته بيدك يظل لين تطفيه'], ['An account that stops counting is moved to the VPN; you are told if that does not help', 'A VPN that worked, or was switched on by hand, stays on']],
  ['0.8.2', ['زر «إخفاء الشات»: البث يكبر ويملأ الصفحة، والجدولة تشتغل', 'البث إذا تأخر أكثر من 30 ثانية يرجع للمباشر لحاله'], ['"Hide chat" button: the stream fills the page; schedules keep working', 'A stream more than 30 seconds behind returns to live']],
  ['0.8.1', ['زر «تحديث الآن» يظهر أول ما يوجد إصدار، ويكمل التنزيل والتثبيت لحاله', 'صفحة التحديثات: وش جاب كل إصدار'], ['An "Update now" button as soon as a version is found; it downloads and installs', 'Updates page listing what each version brought']],
  ['0.8.0', ['VPN مدمج للحساب الي ما يقدر يتصل، بدون تثبيت أي برنامج', 'زر VPN فوق كل حساب'], ['Built-in VPN for an account that cannot connect', 'A VPN button on each account']],
  ['0.7.7', ['عمود «يحسب؟» في صفحة النقاط', 'صفحة 404 ما عادت تمسح الكاش لحالها'], ['"Counting?" column on the points page', 'A 404 page no longer clears the cache by itself']],
  ['0.7.6', ['إصلاح محتمل للصفحات البيضاء، والسجل يوضح سبب تعليق الصفحة'], ['Possible fix for blank pages; the log says why a page is stuck']],
  ['0.7.5', ['اكتشاف صفحة 404 الخاصة بـ Kick'], ["Detects Kick's own 404 page"]],
  ['0.7.4', ['قراءة الرصيد الدقيق وإصلاح عداد النقاط المجموعة'], ['Exact balance and a fixed earned counter']],
  ['0.7.3', ['إخفاء الصورة', 'استرجاع الحسابات بعد انقطاع الكهرب'], ['Hide the picture', 'Accounts restored after a power cut']],
  ['0.7.2', ['التحديث ينزل ويتثبت بضغطة'], ['One-click updates']],
  ['0.7.1', ['تنبيه إذا طلع حساب من تسجيل الدخول'], ['Alert when an account is signed out']],
  ['0.7.0', ['تصميم جديد، ونقاط اليوم والأسبوع والشهر'], ['New design; points for today, week and month']]
];
