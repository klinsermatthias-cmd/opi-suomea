/* Lern-Engine – daten.js: Grundlagen, Zustand S, Speichern im Browser, Laden, Sicherungsdatei am PC.
   Abgleich zweier Stände: abgleich.js; Cloud-Sync (Supabase) und Seitenereignisse: sync.js (Aufteilung E-1207-17).
   Alle Dateien teilen sich den globalen Bereich und werden in der Reihenfolge aus index.html geladen. */
/* ============================================================
   GRUNDLAGEN
   ============================================================ */
/* Kurze Texte, die je App anders lauten dürfen (APP.ui in js/app.js); fehlt ein Eintrag, gilt die neutrale Vorgabe */
const UI = {
  welcome: "Willkommen!",
  right: "Richtig!",
  rightShort: "Richtig!",
  wrong: "Leider falsch.",
  praise: "Super!",
  ...(APP.ui || {})
};
/* Kürzel der Richtungen (z. B. fi→de): Lernsprache → Basissprache */
/* Name der Einstellungen-Seite in Hinweistexten (Zahnrad oben rechts, E-1007-72) */
const SET_NAME = "⚙ Einstellungen";
const BASE_CODE = APP.base.code || APP.base.name.slice(0, 2).toLowerCase();
const DIR_FWD = APP.target.code + "→" + BASE_CODE,
  DIR_REV = BASE_CODE + "→" + APP.target.code;
let TOPICS = BASE_TOPICS.slice();
/* Lektionen aus lektionen.json (E-1008-7) liegen NICHT im Lernstand S, sondern getrennt unter <APP.id>-lektionen: sie
   werden nie hochgeladen, nie in Sicherheitskopien, Tagesständen oder Sicherungsdateien mitgeschleppt (sie stehen ja im
   Repository). Im Lernstand bleiben nur von Hand eingespielte Pakete (S.packs). Die Notfall-Version bringt die Lektionen
   eingebettet mit (window.OFFLINE_LESSONS). */
const REPO_KEY = APP.id + "-lektionen";
let REPO_PACKS = [];
/* D-1025-2/-23: Ausgeblendete Übungen (aus: true) braucht die App nie – sie werden beim Laden durch einen kleinen
   gültigen Platzhalter ersetzt (Index bleibt, Karten-/Fehler-IDs stimmen weiter). Spart rund ein Viertel des
   Zwischenspeichers im Gerät; die vollständige Fassung steht in lektionen.json. */
const AUS_STUB = { t: "mc", q: "(ausgeblendet)", o: ["–", "–"], a: 0, aus: true };
function slimPack(t) {
  return t && Array.isArray(t.ex) && t.ex.some(e => e && e.aus && e.q !== AUS_STUB.q)
    ? { ...t, ex: t.ex.map(e => (e && e.aus ? { ...AUS_STUB } : e)) }
    : t;
}
function loadRepoCache() {
  try {
    const a = JSON.parse(localStorage.getItem(REPO_KEY));
    if (Array.isArray(a)) REPO_PACKS = a.map(slimPack);
  } catch (e) {}
  if (!REPO_PACKS.length && Array.isArray(window.OFFLINE_LESSONS)) REPO_PACKS = window.OFFLINE_LESSONS.map(slimPack);
}
function saveRepoCache() {
  try {
    localStorage.setItem(REPO_KEY, JSON.stringify(REPO_PACKS));
  } catch (e) {
    appErrLog("Lektionen speichern", e);
  }
}
const packSize = t => ((t && t.v) || []).length + ((t && t.ex) || []).length;
/* Pakete im Lernstand, die genauso (oder kürzer) in lektionen.json stehen, sind überflüssig – sie kommen aus dem Repository */
function trimRepoPacks() {
  if (!REPO_PACKS.length || !Array.isArray(S.packs)) return 0;
  const n = S.packs.length;
  S.packs = S.packs.filter(p => {
    const r = REPO_PACKS.find(x => x && p && x.id === p.id);
    return !r || packSize(p) > packSize(r);
  });
  return n - S.packs.length;
}
function rebuildTopics() {
  /* je ID die umfangreichere Fassung (Lektionen werden nur hinten ergänzt); Reihenfolge wie in lektionen.json */
  const by = new Map();
  [...REPO_PACKS, ...(S.packs || [])].forEach(t => {
    if (!t || BASE_TOPICS.some(b => b.id === t.id) || !packOk(t)) return;
    const o = by.get(t.id);
    if (!o || packSize(t) > packSize(o)) by.set(t.id, t);
  });
  TOPICS = orderTopics(BASE_TOPICS.concat([...by.values()]));
}
/* Lektionspakete kommen nicht nur aus lektionen.json, sondern auch aus Sicherungen, der Cloud oder einem zweiten Tab:
   vor der Anzeige immer prüfen und die Theorie bereinigen (E-1008-12). Ungültige werden nur ausgeblendet, nie gelöscht. */
const PACK_OK = new WeakSet();
function packOk(t) {
  if (PACK_OK.has(t)) return true;
  if (typeof validTopic !== "function" || !validTopic(t)) return false;
  t.th = sanitizeHTML(t.th);
  t.req = Array.isArray(t.req) ? t.req.filter(r => typeof r === "string") : [];
  t.fi = t.fi || "";
  t.lvl = t.lvl || "";
  PACK_OK.add(t);
  return true;
}
/* Unterthemen (E-1007-86): ID = Hauptthema + Buchstabe (t01b, t09c, d03b …). Sie stehen direkt hinter ihrem Hauptthema
   (Themenliste, nächstes neues Thema, Grammatik-Übersicht), sortiert nach Buchstabe. Ohne vorhandenes Hauptthema bleibt
   ein Unterthema an seiner Stelle. Fortschritt hängt an der ID, nicht an der Reihenfolge. */
function subParent(t, ids) {
  const m = /^(.*\d)([a-z])$/.exec(t.id);
  return m && ids.has(m[1]) ? m[1] : null;
}
function orderTopics(list) {
  const ids = new Set(list.map(t => t.id)),
    out = [];
  list.forEach(t => {
    if (subParent(t, ids)) return;
    out.push(t);
    list
      .filter(x => subParent(x, ids) === t.id)
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .forEach(x => out.push(x));
  });
  return out;
}
/* Anzeige-Nummer: Hauptthemen 1, 2, 3 …; Unterthemen „1.2“, „1.3“ (b = .2) */
function topicNum(t) {
  const ids = new Set(TOPICS.map(x => x.id)),
    p = subParent(t, ids);
  if (!p) return String(TOPICS.filter(x => !subParent(x, ids)).findIndex(x => x.id === t.id) + 1);
  return topicNum(T(p)) + "." + (t.id.charCodeAt(t.id.length - 1) - 96);
}
const KEY = APP.id + "-v1";
const DAY = 86400000;
const RATINGS = [
  { k: "again", q: 1, l: "Nochmal", fi: "Uudelleen" },
  { k: "hard", q: 3, l: "Schwer", fi: "Vaikea" },
  { k: "good", q: 4, l: "Gut", fi: "Hyvä" },
  { k: "easy", q: 5, l: "Einfach", fi: "Helppo" }
];
const RQ = { again: 1, hard: 3, good: 4, easy: 5 };
let S = null,
  SESSION = null,
  CUR = { tab: "today", arg: null },
  GLOBAL_RUNNING = false;

const $ = s => document.querySelector(s);
const app = () => document.getElementById("app");
/* Thema nach ID; die Map wird neu gebaut, sobald TOPICS ein neues Array ist (rebuildTopics) */
let TMAP = null,
  TMAP_OF = null;
function T(id) {
  if (TMAP_OF !== TOPICS) {
    TMAP = new Map(TOPICS.map(t => [t.id, t]));
    TMAP_OF = TOPICS;
  }
  return TMAP.get(id);
}
function ucFirst(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}
function todayKey(d = new Date()) {
  const z = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
}
function startOfDay(t = Date.now()) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function endOfDay(t = Date.now()) {
  const d = new Date(t);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}
function addDays(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.getTime();
}
function fmtDate(t) {
  if (!t) return "–";
  return new Date(t).toLocaleDateString(APP.locale, { day: "numeric", month: "numeric" });
}
function relDays(t) {
  const diff = Math.round((startOfDay(t) - startOfDay()) / DAY);
  if (diff <= 0) return "heute";
  if (diff === 1) return "morgen";
  return "in " + diff + " Tagen";
}
function pct(x) {
  return x == null ? "–" : Math.round(x * 100) + " %";
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function clampInt(v, a, b) {
  const n = parseInt(v, 10);
  if (isNaN(n)) return null;
  return Math.min(b, Math.max(a, n));
}
function norm(s) {
  return String(s || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/(^|\s)[–—-]+(?=\s|$)/g, " ")
    .replace(/[.,!?;:"“”„«»()]/g, "")
    .replace(/[’']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  /* S-1012-117: Liegt unten ein Eingabefeld (z. B. Tabellenzeile), erscheint der Hinweis oben statt darüber */
  const top = innerHeight - 170;
  t.classList.toggle(
    "top",
    [...document.querySelectorAll("input:not([type=hidden]):not(:disabled),textarea:not(:disabled)")].some(e => {
      const r = e.getBoundingClientRect();
      return r.height && r.bottom > top && r.top < innerHeight;
    })
  );
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), Math.max(2400, String(msg).length * 65));
}
/* Knöpfe ein-/ausblenden (z. B. „Prüfen“ und „Weiß ich nicht“, sobald eine Antwort ausgewertet wird) */
const CHECK_BTNS = '[data-act="check"],[data-act="dunno"]';
function showBtns(sel, on) {
  document.querySelectorAll(sel).forEach(b => (b.style.display = on ? "" : "none"));
}
function dots() {
  return '<span class="dots"><i></i><i></i><i></i></span>';
}

/* ============================================================
   ZUSTAND & SPEICHERUNG – sofort lokal + Cloud (Supabase)
   ============================================================ */
/* Fehlerprotokoll (E-1007-13): was im Alltag schiefgeht (Absturz, Ansichtsfehler, Abgleich, Laden), max. 40 Einträge
   {d, dev, w: wo, m: Meldung (gekürzt, keine Inhalte)}; im Bericht „APP-FEHLER“, damit Claude echte Probleme sieht.
   Gleiche Meldung am selben Ort höchstens einmal pro Stunde. */
function appErrLog(where, e) {
  try {
    if (!S || typeof S !== "object") return;
    const m = String((e && (e.message || e)) || "?")
      .replace(/\s+/g, " ")
      .slice(0, 160);
    const L = Array.isArray(S.appErr) ? S.appErr : [];
    if (L.some(x => x.w === where && x.m === m && Date.now() - x.d < 3600e3)) return;
    S.appErr = [{ d: Date.now(), dev: typeof devId === "function" ? devId() : "", w: where, m }, ...L].slice(0, 40);
    if (typeof saveSoon === "function") saveSoon();
  } catch (x) {}
}
function mergeAppErr(L, R) {
  const seen = new Set();
  return [...(L || []), ...(R || [])]
    .filter(x => x && (seen.has(x.d + "|" + x.m) ? false : seen.add(x.d + "|" + x.m)))
    .sort((a, b) => b.d - a.d)
    .slice(0, 40);
}
/* Nutzungszähler (E-1007-19): wie oft welche Funktion angetippt wurde, je Gerät {gerät: {aktion: n}} – damit wir
   später entscheiden können, was weg kann. Beim Abgleich je Gerät der größere Zähler. */
function usageAdd(act) {
  try {
    const d = typeof devId === "function" ? devId() : "x",
      U = (S.usage = S.usage || {}),
      u = (U[d] = U[d] || {});
    u[act] = (u[act] || 0) + 1;
  } catch (x) {}
}
function mergeUsage(L, R) {
  const M = JSON.parse(JSON.stringify(R || {}));
  for (const d in L || {}) {
    M[d] = M[d] || {};
    for (const k in L[d]) M[d][k] = Math.max(M[d][k] || 0, L[d][k] || 0);
  }
  return M;
}
function defaultState() {
  return {
    v: 1,
    app: APP.id,
    created: Date.now(),
    updated: 0,
    topics: {},
    cards: {},
    errors: [],
    reports: [],
    daily: { date: todayKey(), newCards: 0, newTopics: 0, revTopics: 0 },
    stats: { streak: 0, last: null, reviews: 0, sessions: 0 },
    settings: {
      newCardsPerDay: 10,
      maxReviews: 150,
      extraCards: 10,
      newTopicsPerDay: 2,
      topicReviewsPerDay: 2 /* E-1202-2: Themen-Wiederholungen pro Tag, 0 = alle */,
      ai: true,
      slow: false,
      autoplay: true,
      cloudReport: false,
      theme: "auto",
      aiGen: null /* E-1203-9: Neue Übungen von der App-KI; null = Standard der App (APP.features.noAiGen) */
    },
    lastGlobal: 0,
    sinceGlobal: 0,
    active: null,
    lastBackup: 0,
    packs: [],
    aiAudit: [],
    aiStats: {},
    vhelp: [],
    genReview: [],
    own: {},
    days: {},
    practice: [],
    weak: [],
    slips: [],
    vocAlt: [],
    unlearned: [],
    exFlags: [],
    history: [],
    exLog: {},
    exLogSeed: 0,
    appErr: [],
    usage: {},
    longCheck: 0,
    mixDay: "",
    genAutoDay: "",
    checkLog: [],
    mixLog: [],
    listen: {},
    exStats: {},
    activeDone: [],
    placement: defaultPlacement()
  };
}
function migrate() {
  const d = defaultState();
  for (const k in d) if (S[k] === undefined) S[k] = d[k];
  S.app = APP.id;
  S.settings = { ...d.settings, ...S.settings };
  S.stats = { ...d.stats, ...S.stats };
  S.placement = { ...defaultPlacement(), ...(S.placement || {}) };
  if (!Array.isArray(S.packs)) S.packs = [];
  /* E-1207-41 (A-1): gekappte Lösch-/Zurücksetz-Marken {alt: neu}; optional, fehlerhafte Werte fallen weg */
  if (S.clockFix !== undefined && (!S.clockFix || typeof S.clockFix !== "object" || Array.isArray(S.clockFix)))
    delete S.clockFix;
  trimRepoPacks();
  /* Alte Karten-IDs des Deutsch-Trainers (vor der gemeinsamen Engine): "<thema>-<i>-de" = Lernsprache → Basissprache
     (heute "<thema>-<i>"), "<thema>-<i>-en" = Gegenrichtung (heute "<thema>-<i>-r"). Der Lernstand bleibt erhalten. */
  Object.keys(S.cards).forEach(id => {
    const m = /^(.+-\d+)-(de|en)$/.exec(id);
    if (!m) return;
    const nid = m[2] === "de" ? m[1] : m[1] + "-r";
    if (!S.cards[nid]) S.cards[nid] = S.cards[id];
    delete S.cards[id];
  });
  rebuildTopics();
  TOPICS.forEach(t => {
    if (!S.topics[t.id])
      S.topics[t.id] = {
        status: "locked",
        ease: 2.5,
        interval: 0,
        reps: 0,
        lapses: 0,
        due: null,
        last: null,
        best: null,
        hist: [],
        ai: null
      };
  });
  /* Reparatur (E-1008-1): ein gesperrtes Thema mit Runden wurde über „Wörter vorab lernen“ gelernt – es gilt als gelernt,
     sonst käme es nie zur Wiederholung */
  TOPICS.forEach(t => {
    const s = S.topics[t.id];
    if (s.status === "locked" && (s.hist || []).length) s.status = "learning";
  });
  TOPICS.forEach(t => {
    if (S.topics[t.id].status === "learning") addCards(t);
  });
  capTopicIntervals();
  addOwnCards();
  seedDays();
  if (S.daily.date !== todayKey()) S.daily = { date: todayKey(), newCards: 0, newTopics: 0, revTopics: 0 };
  seedExLog();
  refreshUnlocks();
}
/* Einmalig: vor Einführung des Übungsprotokolls Geübtes als gesehen nachtragen (Tabelle in APP.exSeenBefore).
   Datum = letzte Themenrunde vor dem Stichtag; Übungen aus der Fehlerliste zählen als einmal falsch. Nie überschreiben. */
function seedExLog() {
  const sb = APP.exSeenBefore;
  if (S.exLogSeed || !sb || !sb.n) return;
  S.exLog = S.exLog || {};
  for (const [tid, n] of Object.entries(sb.n)) {
    const s = S.topics[tid],
      before = ((s && s.hist) || []).filter(h => h.d < sb.at);
    if (!before.length) continue;
    const d = before[before.length - 1].d,
      wrong = new Set((S.errors || []).filter(e => e.topic === tid && e.ei >= 0 && e.d < sb.at).map(e => e.ei));
    for (let i = 0; i < n; i++) {
      const k = tid + ":" + i;
      if (!S.exLog[k]) S.exLog[k] = { s: d, n: 1, w: wrong.has(i) ? 1 : 0 };
    }
  }
  S.exLogSeed = 1;
}
function hasProgress(x) {
  return !!(x && ((x.stats && x.stats.sessions) || Object.keys(x.cards || {}).length || placementCount(x)));
}

/* --- Gerätekonfiguration: bleibt nur auf diesem Gerät, wird nie synchronisiert --- */
const CFG_KEY = APP.id + "-config";
function loadCfg() {
  try {
    return JSON.parse(localStorage.getItem(CFG_KEY)) || {};
  } catch (e) {
    return {};
  }
}
let CFG = loadCfg();
function saveCfg() {
  const txt = JSON.stringify(CFG);
  try {
    localStorage.setItem(CFG_KEY, txt);
  } catch (e) {
    /* Speicher voll (S-1012-125): sonst geht z. B. ein erneuertes Anmelde-Token verloren → „Bitte neu anmelden“ */
    if (e && e.name === "SecurityError") return;
    if (!freeRoom(() => localStorage.setItem(CFG_KEY, txt), false)) appErrLog("Gerätekonfiguration", e);
  }
}
const cloudOn = () => !!(CFG.sbUrl && CFG.sbKey && CFG.session && CFG.session.refresh_token);
const uid = () => CFG.session.user.id;

/* --- Lokal: wird bei JEDER Änderung sofort geschrieben --- */
let DIRTY = false,
  PUSH_TIMER = null,
  PUSH_AT = 0;
function setSync(st) {
  const el = $("#sync");
  if (!el) return;
  el.classList.toggle("err", st === "err" || st === "foreign");
  el.textContent =
    {
      ok: "Synchronisiert ✓",
      saving: "Speichert …",
      offline: "Offline · lokal gesichert",
      local: "Lokal gespeichert",
      err: "Sync-Fehler · lokal gesichert",
      login: "Bitte neu anmelden",
      foreign: "Cloud gehört zur anderen App · lokal gesichert",
      load: "Lädt …"
    }[st] || st;
}
/* E-1207-41 (A-3): zuletzt von diesem Tab gelesener bzw. geschriebener Stand. Steht im Gerätespeicher etwas anderes,
   hat ein anderer Tab derselben App inzwischen gespeichert (z. B. während dieser im Hintergrund eingefroren war und
   das „storage“-Ereignis verpasst hat) – dann wird zusammengeführt statt überschrieben. */
let LAST_TXT = null;
function foreignLocal() {
  if (LAST_TXT === null) return null;
  let raw, o;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw || raw === LAST_TXT) return null;
    o = JSON.parse(raw);
  } catch (e) {
    return null;
  }
  return o && typeof o === "object" && !Array.isArray(o) && o.topics && typeof o.topics === "object" && sameApp(o)
    ? { o, raw }
    : null;
}
function writeLocal() {
  const f = foreignLocal();
  const txt = JSON.stringify(f ? mergeStates(S, f.o) : S);
  try {
    localStorage.setItem(KEY, txt);
    LAST_TXT = txt;
  } catch (e) {
    if (e && e.name === "SecurityError") return; /* Speicher gesperrt (Hinweis kam schon beim Start), nicht „voll“ */
    /* Speicher voll: zuerst defekte Kopien und Sicherheitskopien opfern, die Rückgängig-Kopie vom Löschen zuletzt –
       der aktuelle Stand geht vor (E-1007-68) */
    appErrLog("Gerätespeicher", "voll – Sicherheitskopien werden entfernt");
    if (freeRoom(() => localStorage.setItem(KEY, txt), true)) LAST_TXT = txt;
    else toast("Gerätespeicher voll – bitte Sicherung herunterladen");
  }
  /* S selbst erst danach übernehmen – der Aufrufer hält evtl. noch Verweise in den alten Stand */
  if (f)
    setTimeout(() => {
      if (!takeLocal(f.o, LAST_TXT))
        LAST_TXT = ""; /* nicht übernommen: beim nächsten Speichern wieder zusammenführen */
    }, 0);
}
/* Stand eines anderen Tabs in S übernehmen (zusammengeführt); raw = der Text, der jetzt im Gerätespeicher steht */
function takeLocal(o, raw) {
  const prev = LAST_TXT;
  LAST_TXT = raw;
  if (!adoptState(() => mergeStates(S, o), "Zweiter Tab")) {
    LAST_TXT = prev;
    return false;
  }
  S.updated = Math.max(S.updated || 0, o.updated || 0);
  writeLocal();
  onStateReplaced("Zweiter Tab", true);
  return true;
}
/* Beim Zurückkehren in einen Tab (sichtbar, aus dem Seiten-Cache): hat ein anderer Tab gespeichert? */
function checkLocal() {
  const f = S && foreignLocal();
  return !!f && takeLocal(f.o, f.raw);
}
/* Platz schaffen und write() nach jedem Schritt erneut versuchen; true = geschrieben. lastCopy: auch die Rückgängig-Kopie
   vom Löschen opfern (nur für den Lernstand selbst) */
function freeRoom(write, lastCopy) {
  const keys = Object.keys(localStorage),
    drop = f => keys.filter(f).forEach(k => localStorage.removeItem(k));
  for (const f of [
    k => k === REPO_KEY /* Lektionen lassen sich jederzeit neu laden (E-1008-28) */,
    k => k.startsWith(KEY + "-vor-") && !k.endsWith("-vor-loeschen"),
    /* K-DA-9 (E-1207-2): unlesbare Stände erst nach den Sicherheitskopien – sie lassen sich nicht neu holen */
    k => k.startsWith(KEY + "-defekt-"),
    /* E-1207-40 (A-2): nur die eigene Kopie – die andere App teilt sich den Gerätespeicher */
    ...(lastCopy ? [k => k === KEY + "-vor-loeschen"] : [])
  ]) {
    try {
      drop(f);
      write();
      return true;
    } catch (e2) {}
  }
  return false;
}
/* Belegter Gerätespeicher in Zeichen – alle Einträge dieser Adresse, also auch die andere App der Engine. Browser
   erlauben etwa 5 Mio.; ab STORE_WARN warnen Bericht und Einstellungen (Simulation S1, E-1008-28) */
const STORE_WARN = 3e6;
function storeChars() {
  let n = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      n += k.length + (localStorage.getItem(k) || "").length;
    }
  } catch (e) {}
  return n;
}
const fmtMio = n => (n / 1e6).toLocaleString(APP.locale, { maximumFractionDigits: 1 });
function storeWarn() {
  const n = storeChars();
  return n >= STORE_WARN
    ? `Gerätespeicher fast voll: ${fmtMio(n)} Mio. Zeichen belegt (Grenze etwa 5 Mio.). Wird er voll, entfernt die App zuerst die Sicherheitskopien.`
    : "";
}
/* E-1031-1: Zeitpunkte der Sicherheitskopien {"-vor-sync": ms, …} in einem eigenen kleinen Schlüssel (kein „-vor-“,
   damit ihn weder pruneCopies noch freeRoom für eine Kopie halten); fehlt ein Eintrag, gilt „updated“ der Kopie */
const COPY_TIMES = "-kopien-zeit";
function copyTimes() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY + COPY_TIMES));
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch (e) {
    return {};
  }
}
/* Sicherheitskopie (z. B. "-vor-sync"); darf nie einen Fehler auslösen */
/* true = Kopie gespeichert (S-1012-126: Aufrufer, die ein Rückgängig versprechen, prüfen das) */
function safeCopy(name, obj) {
  try {
    localStorage.setItem(KEY + name, JSON.stringify(obj));
  } catch (e) {
    appErrLog("Sicherheitskopie " + name, e);
    return false;
  }
  /* E-1031-1 (K-DA-8): Zeitpunkt der Kopie merken – die Kopie selbst bleibt unverändert einspielbar */
  if (String(name).startsWith("-vor-"))
    try {
      const t = copyTimes();
      t[name] = Date.now();
      localStorage.setItem(KEY + COPY_TIMES, JSON.stringify(t));
    } catch (e) {}
  return true;
}
/* D-1014-81: Sicherheitskopien im Gerätespeicher klein halten (Simulation: nach einem Jahr ~1 MB nur Kopien). Von den
   allgemeinen Kopien („-vor-sync“, „-vor-import“, „-vor-wiederherstellung“ …) bleibt die neueste immer, ältere nur
   COPY_DAYS Tage; die Kopie vor dem Zurücksetzen bleibt, solange ihr Rückgängig gilt, höchstens COPY_DAYS Tage;
   unlesbare Stände („-defekt-“) bleiben, bis man sie nach einem Hinweis selbst löscht (K-DA-9, E-1207-2). Die
   Rückgängig-Kopie vom Löschen bleibt unberührt. */
const COPY_DAYS = 7;
function pruneCopies(now = Date.now()) {
  try {
    const old = t => !(t > now - COPY_DAYS * DAY),
      pre = KEY + "-vor-",
      keys = Object.keys(localStorage),
      at = copyTimes(),
      gen = keys
        .filter(k => k.startsWith(pre) && !/-vor-(loeschen|reset|reset-info)$/.test(k))
        .map(k => {
          /* E-1031-1 (K-DA-8): Alter = Zeitpunkt der Kopie; nur ohne Angabe (ältere Kopien) „updated“ des Stands */
          let t = at[k.slice(KEY.length)] || 0;
          if (!t)
            try {
              t = JSON.parse(localStorage.getItem(k)).updated || 0;
            } catch (e) {}
          return { k, t };
        })
        .sort((a, b) => b.t - a.t);
    gen.slice(1).forEach(c => old(c.t) && localStorage.removeItem(c.k));
    /* Zeitpunkte entfernter Kopien vergessen */
    const live = Object.keys(at).filter(n => localStorage.getItem(KEY + n) !== null);
    if (live.length !== Object.keys(at).length) {
      if (live.length)
        localStorage.setItem(KEY + COPY_TIMES, JSON.stringify(Object.fromEntries(live.map(n => [n, at[n]]))));
      else localStorage.removeItem(KEY + COPY_TIMES);
    }
    let ri = null;
    try {
      ri = JSON.parse(localStorage.getItem(pre + "reset-info"));
    } catch (e) {}
    if (localStorage.getItem(pre + "reset") !== null && (!ri || old(ri.at))) {
      localStorage.removeItem(pre + "reset");
      localStorage.removeItem(pre + "reset-info");
    }
  } catch (e) {}
}
/* Unlesbare Stände auf diesem Gerät, neueste zuerst: [{k, t}] (K-DA-9, E-1207-2) */
function brokenCopies() {
  try {
    const pre = KEY + "-defekt-";
    return Object.keys(localStorage)
      .filter(k => k.startsWith(pre))
      .map(k => ({ k, t: +k.slice(pre.length) || 0 }))
      .sort((a, b) => b.t - a.t);
  } catch (e) {
    return [];
  }
}
function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch (e) {
    return null;
  }
}
/* Zuletzt gespeicherte Einstellungen – save() erkennt daran geänderte Einstellungen (E-1007-67) */
let SETTINGS_SNAP = "";
function save() {
  S.updated = Date.now();
  /* geänderte Einstellungen merken – beim Abgleich gewinnt die neuere Fassung (E-1007-67) */
  const st = JSON.stringify(S.settings || {});
  if (SETTINGS_SNAP && st !== SETTINGS_SNAP) S.settingsAt = Date.now();
  SETTINGS_SNAP = st;
  writeLocal();
  DIRTY = true;
  autoFileBackup();
  if (!cloudOn()) {
    setSync("local");
    return;
  }
  setSync("saving");
  clearTimeout(PUSH_TIMER);
  /* während einer Runde seltener hochladen (der ganze Stand je Antwort war zu viel); beim Verlassen/Rundenende sofort */
  PUSH_AT = Date.now() + (SESSION ? 30000 : 1200);
  PUSH_TIMER = setTimeout(() => pushCloud(), PUSH_AT - Date.now());
}
/* Rundenende (E-1007-82): Läuft keine Runde mehr, aber das Hochladen wartet noch auf die 30-s-Frist aus der Runde,
   wird es auf ~1 s vorgezogen – sonst fehlt die gerade beendete Runde auf dem anderen Gerät (Simulation: Handy → PC).
   Gilt für alle Rundenarten, ohne dass jede Abschlussfunktion daran denken muss. */
setInterval(() => {
  if (PUSH_TIMER && !SESSION && PUSH_AT - Date.now() > 1500) {
    clearTimeout(PUSH_TIMER);
    PUSH_AT = Date.now() + 1000;
    PUSH_TIMER = setTimeout(() => pushCloud(), 1000);
  }
}, 500);

async function load() {
  /* Gesperrter Browser-Speicher (z. B. Website-Daten blockiert): App läuft trotzdem, Hinweis statt Absturz */
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch (e) {
    setTimeout(
      () => toast("Der Browser-Speicher ist gesperrt – ohne Cloud geht der Fortschritt beim Schließen verloren"),
      1500
    );
  }
  loadRepoCache();
  S = readLocal();
  if (!S || typeof S !== "object" || Array.isArray(S) || typeof S.topics !== "object" || !S.topics) {
    if (raw) safeCopy("-defekt-" + Date.now(), raw); /* unlesbarer Stand: aufheben statt überschreiben */
    S = defaultState();
  }
  migrate();
  SETTINGS_SNAP = JSON.stringify(S.settings || {});
  pruneCopies();
  LAST_TXT = raw; /* das Gelesene ist der Ausgangspunkt (E-1207-41) */
  writeLocal();
  setSync(cloudOn() ? "load" : "local");
}
/* Speichern beim Tippen (Einstufungstest): gebündelt nach 400 ms statt bei jedem Buchstaben den ganzen Stand zu
   schreiben; beim Verlassen der Seite wird Offenes sofort gespeichert. */
let SAVE_T = null;
function saveSoon() {
  /* sofort als geändert markieren, damit ein Abgleich in den 400 ms zusammenführt statt zu ersetzen */
  S.updated = Date.now();
  DIRTY = true;
  clearTimeout(SAVE_T);
  SAVE_T = setTimeout(() => {
    SAVE_T = null;
    save();
  }, 400);
}
function flushSave() {
  if (!SAVE_T) return;
  clearTimeout(SAVE_T);
  SAVE_T = null;
  save();
}
/* --- Automatische Sicherungsdatei am PC (Chrome / Edge) --- */
const HAS_FSA = "showSaveFilePicker" in window;
let FILE_HANDLE = null,
  FILE_TIMER = null,
  NEED_FILE_PERM = false;
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(APP.id, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbGet(k) {
  const db = await idb();
  return new Promise(res => {
    const q = db.transaction("kv").objectStore("kv").get(k);
    q.onsuccess = () => res(q.result);
    q.onerror = () => res(null);
  });
}
async function idbSet(k, v) {
  const db = await idb();
  return new Promise(res => {
    const tx = db.transaction("kv", "readwrite");
    tx.objectStore("kv").put(v, k);
    tx.oncomplete = () => res(true);
    tx.onerror = () => res(false);
  });
}
async function setupAutoFile(change) {
  try {
    const opts = {
      suggestedName: (change && CFG.autoFileName) || APP.id + "-sicherung.json",
      types: [{ description: APP.name + "-Sicherung", accept: { "application/json": [".json"] } }]
    };
    if (change && FILE_HANDLE) opts.startIn = FILE_HANDLE;
    const h = await window.showSaveFilePicker(opts);
    FILE_HANDLE = h;
    NEED_FILE_PERM = false;
    await idbSet("fileHandle", FILE_HANDLE);
    CFG.autoFile = true;
    CFG.autoFileName = h.name;
    saveCfg();
    await writeAutoFile(true);
    toast(
      (change ? "Neuer Speicherort gewählt" : "Sicherungsdatei eingerichtet") +
        " – wird nach jeder Änderung überschrieben ✓"
    );
    return true;
  } catch (e) {
    return false;
  }
}
async function stopAutoFile() {
  clearTimeout(FILE_TIMER);
  FILE_HANDLE = null;
  NEED_FILE_PERM = false;
  await idbSet("fileHandle", null);
  CFG.autoFile = false;
  CFG.autoFileName = "";
  CFG.lastFileWrite = 0;
  saveCfg();
  toast("Automatische Sicherung ausgeschaltet – die bisherige Datei bleibt erhalten");
}
async function writeAutoFile(interactive) {
  if (!CFG.autoFile) return;
  try {
    if (!FILE_HANDLE) FILE_HANDLE = await idbGet("fileHandle");
    if (!FILE_HANDLE) return;
    let p = await FILE_HANDLE.queryPermission({ mode: "readwrite" });
    if (p !== "granted" && interactive) p = await FILE_HANDLE.requestPermission({ mode: "readwrite" });
    if (p !== "granted") {
      NEED_FILE_PERM = true;
      return;
    }
    NEED_FILE_PERM = false;
    const w = await FILE_HANDLE.createWritable();
    await w.write(JSON.stringify(S));
    await w.close();
    CFG.lastFileWrite = Date.now();
    saveCfg();
  } catch (e) {
    /* E-1207-40 (H-2): Schreibfehler sichtbar machen (Datei gesperrt, Datenträger voll …) */
    appErrLog("Sicherungsdatei", e);
  }
}
function autoFileBackup() {
  if (!CFG.autoFile) return;
  clearTimeout(FILE_TIMER);
  FILE_TIMER = setTimeout(() => writeAutoFile(false), 3000);
}
