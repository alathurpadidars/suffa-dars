/* SUFFA prototype shared store  (version 2)
 *
 * ONE place for every piece of data the website and the admin panel show.
 * The admin panel can change all of it; the website only reads it (and adds what
 * students do: sign-ups, payments, doubts, progress, feedback).
 *
 * PROTOTYPE ONLY. Data lives in this browser: small records in localStorage,
 * uploaded or recorded media (videos, audio, voice messages) in IndexedDB.
 * Open tabs hear every change through the "storage" event. In the real apps the
 * database behind the API (apps/api) is the single source of truth, uploads go to
 * the video service, and payment status comes only from verified webhooks.
 *
 * Open both pages from the same address, for example
 *   http://localhost:8080/website/index.html  and  http://localhost:8080/admin/index.html
 * Money is integer paise. Times shown to people are text; dates are ISO (YYYY-MM-DD).
 * No religious content is stored here: lesson titles, notes and answers come from the
 * academic team and the ustads through the admin panel.
 */
window.SuffaStore = (function () {
  'use strict';
  var KEY = 'suffa-prototype-store-v3';
  var SUBJ_IDS = ['fiqh', 'tasawwuf', 'tahseen', 'qasas'];

  function pad(n) { return String(n).padStart(2, '0'); }

  /* ---------------- first data (also what "Reset" brings back) ---------------- */
  function seed() {
    var subjects = {
      fiqh: { en: 'Fiqh', ml: 'ഫിഖ്ഹ്', img: 'cov-fiqh.jpg', color: '#0859DF', format: 'video', kind: 'Video class', unit: 'Lesson', day: 'Monday', free: false, planned: 30, ustad: 'Ustad for Fiqh',
        about: 'Weekly recorded classes on the Fiqh kitab, with a live session for questions.' },
      tasawwuf: { en: 'Tasawwuf', ml: 'തസവ്വുഫ്', img: 'cov-tasawwuf.jpg', color: '#178A63', format: 'video', kind: 'Video class', unit: 'Lesson', day: 'Wednesday', free: false, planned: 30, ustad: 'Ustad for Tasawwuf',
        about: 'Weekly recorded classes on the Tasawwuf kitab, with a live session for questions.' },
      tahseen: { en: 'Tahseen al-Qira’ah', ml: 'തഹ്സീനുൽ ഖിറാഅ', img: 'cov-tahseen.jpg', color: '#0E7490', format: 'video', kind: 'Video', unit: 'Lesson', day: 'Saturday', free: true, planned: 30, ustad: 'Ustad for Tahseen',
        about: 'Learn to read the Qur’an well, one short lesson at a time.' },
      qasas: { en: 'Qasas al-Nabiyyin', ml: 'ഖസസുന്നബിയ്യീൻ', img: 'cov-qasas.jpg', color: '#6D4AE0', format: 'audio', kind: 'Audio book', unit: 'Part', day: 'Friday', free: true, planned: 30, ustad: 'Ustad for Qasas',
        about: 'Listen to the stories of the prophets, part by part.' }
    };
    // No sample records: lessons, students, payments and the rest are added in the admin panel.
    var plans = {
      '3': { t: 'Every 3 months', p: 50000, reg: 50000, k: 4 },
      '6': { t: 'Every 6 months', p: 89900, reg: 100000, k: 2, best: 1 },
      '12': { t: 'Full year', p: 169900, reg: 200000, k: 1 }
    };
    return {
      v: 3,
      settings: {
        site: 'SUFFA Online Dars',
        heroTitle: 'Study the classical dars kitabs, wherever you live',
        heroSub: 'Recorded and live classes taught by recognised asatid, from the Alathurpadi Dars Students Association in Kerala. Learn in Malayalam on your phone or computer.',
        about: 'SUFFA Online Dars is run by the Alathurpadi Dars Students Association (ADSA), Alathurpadi Dars, Kerala. Students anywhere in the world can study classical dars kitabs with recorded and live classes.',
        batch: '1448', batchStartHijri: '1 Ramadan 1448', batchStartDate: '2027-02-08', hijriOverride: '',
        classTime: '9:30 PM IST', liveJoinMins: 15, previewSecs: 180,
        times: [['India', '9:30 PM'], ['UAE, Oman', '8:00 PM'], ['Saudi Arabia, Qatar, Kuwait, Bahrain', '7:00 PM'], ['United Kingdom', '4:00 PM']],
        supportWhatsApp: '',   // TODO(lead): the official support WhatsApp number, set in admin → Settings
        supportEmail: '',      // TODO(lead): the official support email
        supportHours: ''       // TODO(lead): office hours
      },
      batches: [{ id: '1448', startHijri: '1 Ramadan 1448', startDate: '2027-02-08', status: 'admissions' }],
      programmes: {
        men: { t: 'Men’s course', d: '1 year' },
        women: { t: 'Women’s course', d: '2 years · private to women students and permitted staff' }
      },
      subjects: subjects,
      lessons: [],
      plans: plans,
      flags: { live_classes: true, doubt_voice: true, doubt_hours: false, quizzes: false, offline_dl: false, ios_app: false },
      announcements: [],
      faq: [
        ['Are Tahseen and Qasas really free?', 'Yes. Both are free for life. Guests can watch the first 3 minutes; sign in with your phone number to continue.'],
        ['What does the course fee include?', 'One fee covers all four subjects in your course: Fiqh, Tasawwuf, Tahseen al-Qira’ah and Qasas al-Nabiyyin, with live classes and doubts.'],
        ['How do I pay?', 'Choose a plan, then pay on this website with UPI, card or net banking. Your receipt appears in your account under Payments and receipts.'],
        ['Is the Women’s course private?', 'Yes. Women’s course classes and doubts are visible only to women students and permitted staff.'],
        ['I live outside India. Can I join?', 'Yes. Class times show in your own time zone, and you can sign in with WhatsApp, SMS or email.'],
        ['How do I ask a doubt?', 'Open Ask a doubt, choose the ustad for the subject and type, speak or record your question. The reply comes in the same chat.']
      ],
      students: [],
      progress: {},    // progress[studentId]['fiqh-2'] = { pos: seconds watched, done: true|false }
      payments: [],
      chats: {},             // chats[studentId][subject] = [{ me, t?, v? (voice seconds), audio? ('idb:key'), at, by? }]
      notices: {},           // notices[studentId] = [{ id, kind: 'reply'|'lesson'|'announce'|'access', subj?, t, at, read }]
      feedback: [],          // [{ id, sid?, name, t, at, st: 'new'|'read' }]
      staff: [
        { id: 'S-1', n: 'Ustad for Fiqh', role: 'teacher', scope: 'fiqh', contact: '', twofa: true },
        { id: 'S-2', n: 'Ustad for Tasawwuf', role: 'teacher', scope: 'tasawwuf', contact: '', twofa: true },
        { id: 'S-3', n: 'Ustad for Tahseen', role: 'teacher', scope: 'tahseen', contact: '', twofa: true },
        { id: 'S-4', n: 'Ustad for Qasas', role: 'teacher', scope: 'qasas', contact: '', twofa: true },
        { id: 'S-5', n: 'Media editor', role: 'media_editor', scope: '', contact: '', twofa: true },
        { id: 'S-6', n: 'Finance officer', role: 'finance', scope: '', contact: '', twofa: true },
        { id: 'S-7', n: 'Support agent', role: 'support', scope: '', contact: '', twofa: true }
      ],
      // permission matrix: roles[role] = [permission keys]. Code checks permissions, never role names.
      roles: {
        teacher: ['lesson.watch', 'doubt.answer'], ta: ['lesson.watch', 'doubt.answer'],
        academic_manager: ['lesson.watch', 'doubt.answer', 'media.publish', 'class.schedule'],
        media_editor: ['lesson.watch', 'media.publish'], support: [], finance: ['payment.view', 'payment.refund'],
        admin: ['lesson.watch', 'media.publish', 'class.schedule', 'user.manage', 'payment.view', 'audit.view']
      },
      expenses: [],
      audit: [],
      me: '',   // the student signed in on the website in this browser
      seq: 100
    };
  }

  /* ---------------- records (localStorage) ---------------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw), d = seed();
        for (var k in d) if (!(k in s)) s[k] = d[k];
        for (var j in d.settings) if (!(j in s.settings)) s.settings[j] = d.settings[j];
        return s;
      }
    } catch (e) { /* storage blocked or broken: start from the first data */ }
    return seed();
  }
  var state = load(), subs = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { if (window.console) console.error('SuffaStore: could not save', e); }
  }
  function emit(local) { subs.forEach(function (f) { try { f(state, local); } catch (e) { if (window.console) console.error(e); } }); }
  // change the data and tell this page; other tabs hear it through the storage event
  function update(fn) { fn(state); save(); emit(true); }
  window.addEventListener('storage', function (e) { if (e.key !== KEY) return; state = load(); emit(false); });

  function nextId(prefix) { state.seq = (state.seq || 0) + 1; return prefix + state.seq; }
  function time() { return new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); }
  function day() { return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function iso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------------- media files (IndexedDB) ----------------
     A lesson's media.src is either a file path from the prototypes folder
     ('shared/media/…') or 'idb:<key>' for a file uploaded in the
     admin panel or a voice message recorded on the website. */
  var dbp = null, urls = {};
  function db() {
    if (!dbp) dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('suffa-prototype-media', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('files'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('files', mode), q = fn(t.objectStore('files')); t.oncomplete = function () { res(q && q.result); }; t.onerror = function () { rej(t.error); }; }); }); }
  var media = {
    // save a file or recording; resolves to its src ('idb:<key>')
    put: function (blob) { var key = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return tx('readwrite', function (s) { return s.put(blob, key); }).then(function () { return 'idb:' + key; }); },
    // a URL a <video>/<audio> element can play. base: path from the page to the prototypes folder ('../')
    url: function (src, base) {
      if (!src) return Promise.resolve('');
      if (src.indexOf('idb:') !== 0) return Promise.resolve((base == null ? '../' : base) + src);
      if (urls[src]) return Promise.resolve(urls[src]);
      return tx('readonly', function (s) { return s.get(src.slice(4)); }).then(function (b) { if (!b) return ''; urls[src] = URL.createObjectURL(b); return urls[src]; });
    },
    del: function (src) { if (!src || src.indexOf('idb:') !== 0) return Promise.resolve(); return tx('readwrite', function (s) { return s.delete(src.slice(4)); }); },
    clear: function () { return tx('readwrite', function (s) { return s.clear(); }); }
  };

  /* ---------------- small read helpers both pages use ---------------- */
  function lessonsOf(subj, all) { return state.lessons.filter(function (l) { return l.subj === subj && (all || l.status === 'published'); }).sort(function (a, b) { return a.n - b.n; }); }
  function me() { return state.students.find(function (s) { return s.id === state.me; }) || null; }
  function notify(sid, n) { var a = state.notices[sid] = state.notices[sid] || []; a.unshift(Object.assign({ id: nextId('n'), at: time(), read: false }, n)); if (a.length > 40) a.length = 40; }

  return {
    get: function () { return state; },
    update: update,
    subscribe: function (f) { subs.push(f); },
    nextId: nextId, time: time, day: day, iso: iso, pad: pad,
    SUBJ_IDS: SUBJ_IDS,
    me: me,
    lessonsOf: lessonsOf,
    notify: notify,     // call inside update(): notify(studentId, { kind, t, subj? })
    media: media,
    log: function (who, action, detail) { state.audit.unshift({ t: time(), who: who, a: action, d: detail }); },
    reset: function () { state = seed(); save(); media.clear().catch(function () {}); emit(true); }
  };
})();
