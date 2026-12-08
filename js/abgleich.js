/* Lern-Engine – abgleich.js: zwei Stände zusammenführen, fremden Stand sicher übernehmen, Löschen/Zurücksetzen/
   Wiederherstellen über Geräte hinweg (aus daten.js ausgelagert, E-1207-17). Nur Code, keine Anzeige. */
/* Führt zwei Stände zusammen (für Änderungen, die offline auf zwei Geräten entstanden sind).
   Pro Thema und pro Karte gewinnt der zuletzt geübte Stand; Listen werden vereinigt. */
/* Ganzen Stand ersetzen (Sicherung einspielen, älteren Stand laden, Löschen rückgängig): erst prüfen, dann übernehmen.
   Schlägt die Prüfung fehl, bleibt der bisherige Stand. Die Merkzeichen für Löschen/Zurücksetzen bleiben bekannt, gelten
   aber nicht mehr (restored = jetzt) – sonst würde der Abgleich das Eingespielte gleich wieder entfernen. */
/* Fremden Stand sicher übernehmen (E-1007-64): erst bauen (zusammenführen) und migrieren, bei einem Fehler bleibt der
   bisherige Stand unverändert und der Fehler landet im Fehlerprotokoll (sonst wiederholte er sich bei jedem Start).
   sameApp (E-1007-66): Daten einer anderen App (Opi suomea ↔ Deutsch-Trainer) werden nie übernommen. */
function sameApp(o) {
  return !!o && typeof o === "object" && (!o.app || o.app === APP.id);
}
function adoptState(build, where) {
  const prev = S;
  try {
    const n = build();
    if (!n || typeof n !== "object" || !n.topics || typeof n.topics !== "object") throw new Error("ungültiger Stand");
    S = n;
    migrate();
    SETTINGS_SNAP = JSON.stringify(S.settings || {});
    return true;
  } catch (e) {
    S = prev;
    try {
      rebuildTopics();
    } catch (x) {}
    appErrLog(where, e);
    return false;
  }
}
/* mustCopy (E-1207-40, A-5): ohne Sicherheitskopie nicht ersetzen (Einspielen verspricht eine Kopie) */
function replaceState(o, copyName, mustCopy) {
  if (!o || typeof o !== "object" || !o.topics || typeof o.topics !== "object" || !o.cards) throw new Error("ungültig");
  if (!sameApp(o)) throw new Error("Diese Daten gehören zu einer anderen App");
  const prev = S,
    n = JSON.parse(JSON.stringify(o));
  /* Kopie vor dem Ersetzen anlegen (E-1207-40, A-5) */
  if (copyName && prev && !safeCopy(copyName, prev) && mustCopy)
    throw new Error(
      "Gerätespeicher voll – keine Sicherheitskopie möglich. Bitte zuerst „Sicherung herunterladen“, dann erneut einspielen."
    );
  n.wiped = n.wiped || (prev && prev.wiped);
  n.resets = { ...((prev && prev.resets) || {}), ...(n.resets || {}) };
  /* Merkzeichen, die nach dem Stand dieser Sicherung entstanden sind (bis jetzt), gelten nicht mehr – ältere schon:
     die Sicherung enthält sie bereits, ein veraltetes Gerät soll sie nicht rückgängig machen.
     restoreWins = Liste solcher Zeitfenster; restored/wipeUndone (Zahlen) bleiben für ältere App-Versionen erhalten. */
  const now = Date.now();
  /* fc = jüngster Inhalt der Sicherung: nach einem Abgleich kann updated älter sein als enthaltene Runden –
     applyRestore (E-1203-2) verwirft erst ab fc; from bleibt updated (Merkzeichen wie bisher) */
  n.restoreWins = [
    ...((prev && prev.restoreWins) || []),
    { from: o.updated || 0, at: now, fc: Math.max(o.updated || 0, stateLatest(o)) }
  ].slice(-10);
  n.restored = now;
  n.wipeUndone = now;
  S = n;
  try {
    migrate();
  } catch (e) {
    S = prev;
    rebuildTopics();
    throw e;
  }
  SETTINGS_SNAP = JSON.stringify(S.settings || {});
  onStateReplaced("Wiederherstellen", false);
  save();
}
/* Wort-Erklärungen des Coachs (S.gloss): lokale Fassung gewinnt; dieselbe Erklärung (gleiche aid) mit ⚑ auf einem Gerät –
   die jüngere Markierung (xt) gilt, damit „KI lag falsch?“ beim Abgleich nicht verloren geht (E-1203-2, K-VO-4) */
function mergeGloss(L, R) {
  const M = { ...(R || {}) };
  for (const k in L || {}) {
    const l = L[k],
      r = M[k];
    M[k] = r && l && r.aid && r.aid === l.aid && (r.xt || 0) > (l.xt || 0) ? r : l;
  }
  return M;
}
/* Letzte Änderung einer Wortkarte (E-1203-2, K-VO-3): Bewertung (last), Extra-Üben (xp) oder Änderung ohne Bewertung
   (mt: Vokabelhilfe, Folgeantwort beim Extra-Üben, „↶ Zurück“) – sonst ginge sie beim Abgleich verloren */
const cardMod = c => (c ? Math.max(c.last || 0, c.mt || 0, c.xp || 0) : 0);
/* Zeitpunkt der letzten Runde eines Themas (0 = noch nie geübt) */
const topicAct = t => (t && t.hist && t.hist.length ? Math.max(...t.hist.map(h => h.d || 0)) : 0);
/* E-1207-41 (A-1): Lösch- und Zurücksetz-Marken (wiped, resets[id].at) stammen von der Uhr des Geräts, das sie gesetzt
   hat, und werden mit den Zeitstempeln der Lerndaten verglichen. Geht diese Uhr vor, läge die Marke in der Zukunft und
   alles, was bis dahin auf anderen Geräten gelernt wird, gälte als „davor“ und fiele weg. Darum: eine Marke, die mehr
   als MARK_SKEW nach der Uhr dieses Geräts liegt, gilt ab jetzt als gesetzt; die Zuordnung alt → neu steht in
   clockFix und wird mitsynchronisiert, damit alle Geräte (auch das mit der falschen Uhr) dieselbe Marke verwenden und
   sie bei späteren Abgleichen nicht erneut verschoben wird. */
const MARK_SKEW = 5 * 60000;
function fixMarks(L, R) {
  const fix = {};
  [L, R].forEach(x =>
    Object.entries((x && x.clockFix) || {}).forEach(([k, v]) => {
      if (typeof v === "number" && v > 0 && !(fix[k] <= v)) fix[k] = v; /* zwei Geräte kappen → die frühere gilt */
    })
  );
  const now = Date.now(),
    map = t => {
      if (typeof t !== "number" || !t) return t;
      if (fix[t]) return fix[t];
      if (t <= now + MARK_SKEW) return t;
      fix[t] = now;
      return now;
    },
    side = x => {
      if (!x) return x;
      const w = map(x.wiped);
      let rs = x.resets,
        ch = w !== x.wiped;
      if (rs && typeof rs === "object")
        rs = Object.fromEntries(
          Object.entries(rs).map(([id, r]) => {
            if (!r || map(r.at) === r.at) return [id, r];
            ch = true;
            return [id, { ...r, at: map(r.at) }];
          })
        );
      return ch ? { ...x, wiped: w, resets: rs } : x;
    };
  const l = side(L),
    r = side(R) /* erst nach side(): dort kommen neue Kappungen dazu */,
    keys = Object.keys(fix)
      .sort((a, b) => b - a)
      .slice(0, 30);
  return [l, r, keys.length ? Object.fromEntries(keys.map(k => [k, fix[k]])) : undefined];
}
function mergeStates(L0, R0) {
  const [L, R, clockFix] = fixMarks(L0, R0);
  const M = JSON.parse(JSON.stringify(R));
  M.clockFix = clockFix;
  const act = topicAct;
  for (const id in L.topics || {}) {
    const lt = L.topics[id],
      rt = M.topics[id];
    if (!rt || act(lt) > act(rt) || (rt.status === "locked" && lt.status !== "locked")) M.topics[id] = lt;
    else if (lt.vocabDone && !rt.vocabDone) M.topics[id] = { ...rt, vocabDone: lt.vocabDone };
    /* S-1012-124: Runden beider Geräte im Verlauf behalten, bestes Ergebnis als Maximum; ohne neue Runde (Gleichstand)
       gilt der frühere Termin – ein Vorziehen (Gesamtanalyse, gemischte Runde, Langzeit-Check) geht nie verloren */
    if (!rt) continue;
    const o = M.topics[id] === lt ? rt : lt,
      w = (M.topics[id] = { ...M.topics[id] });
    /* nichts von vor einem Zurücksetzen bzw. Löschen zurückholen */
    const cut = Math.max(
        L.wiped || 0,
        R.wiped || 0,
        (L.resets && L.resets[id] && L.resets[id].at) || 0,
        (R.resets && R.resets[id] && R.resets[id].at) || 0
      ),
      oh = (o.hist || []).filter(h => h && (h.d || 0) >= cut),
      hs = new Map();
    [...oh, ...(w.hist || [])].forEach(h => h && hs.set(h.d, h));
    if (hs.size) w.hist = [...hs.values()].sort((a, b) => (a.d || 0) - (b.d || 0)).slice(-30);
    if (oh.length) w.best = Math.max(w.best || 0, ...oh.map(h => (h.sc || 0) / 100));
    /* S-1014-1: Lernschritt – der weitere gewinnt (nicht von vor einem Zurücksetzen) */
    if ((o.std || 0) >= cut && (o.st || 0) > (w.st || 0)) {
      w.st = o.st;
      w.std = o.std;
    }
    if (act(lt) === act(rt) && o.due > 0 && w.due > 0 && o.due < w.due && o.status === w.status) {
      w.due = o.due;
      if (o.ai) w.ai = o.ai;
    }
  }
  for (const id in L.cards || {}) {
    const lc = L.cards[id],
      rc = M.cards[id];
    if (!rc || cardMod(lc) > cardMod(rc)) M.cards[id] = lc;
  }
  const uniq = (a, k) => {
    const seen = new Set();
    return a.filter(x => {
      const kk = k(x);
      if (seen.has(kk)) return false;
      seen.add(kk);
      return true;
    });
  };
  const okKeys = new Set([...(L.errors || []), ...(M.errors || [])].filter(e => e.ok).map(e => e.d + "|" + e.q));
  M.errors = uniq([...(L.errors || []), ...(M.errors || [])], e => e.d + "|" + e.q)
    .map(e => (okKeys.has(e.d + "|" + e.q) ? { ...e, ok: 1 } : e))
    .sort((a, b) => b.d - a.d);
  M.errors = capErrors(M.errors);
  M.reports = uniq([...(L.reports || []), ...(M.reports || [])], r => r.d)
    .sort((a, b) => b.d - a.d)
    .slice(0, 10);
  {
    /* Lektionen werden nur hinten ergänzt: bei gleicher ID gewinnt das Paket mit mehr Vokabeln/Übungen */
    const size = t => ((t && t.v) || []).length + ((t && t.ex) || []).length,
      lp = new Map((L.packs || []).map(t => [t.id, t]));
    M.packs = (M.packs || []).map(t => (lp.has(t.id) && size(lp.get(t.id)) > size(t) ? lp.get(t.id) : t));
    M.packs.push(...(L.packs || []).filter(t => !M.packs.some(x => x.id === t.id)));
  }
  const ls = L.stats || {},
    ms = M.stats || {};
  M.stats = {
    ...ms,
    sessions: Math.max(ls.sessions || 0, ms.sessions || 0),
    reviews: Math.max(ls.reviews || 0, ms.reviews || 0),
    ...((ls.last || "") > (ms.last || "") ? { streak: ls.streak, last: ls.last } : {})
  };
  if (L.daily && M.daily && L.daily.date === M.daily.date)
    M.daily = {
      date: M.daily.date,
      newCards: Math.max(L.daily.newCards, M.daily.newCards),
      newTopics: Math.max(L.daily.newTopics, M.daily.newTopics),
      newRev: Math.max(L.daily.newRev || 0, M.daily.newRev || 0),
      rev: Math.max(L.daily.rev || 0, M.daily.rev || 0),
      revTopics: Math.max(L.daily.revTopics || 0, M.daily.revTopics || 0),
      newPacks: Math.max(L.daily.newPacks || 0, M.daily.newPacks || 0)
    };
  /* Verschiedene Tage: der jüngere Tagesstand gilt (sonst setzte ein Gerät von gestern den heutigen Zähler auf 0) */ else if (
    L.daily &&
    (!M.daily || (L.daily.date || "") > (M.daily.date || ""))
  )
    M.daily = { ...L.daily };
  if (L.exToday && M.exToday && L.exToday.d === M.exToday.d)
    M.exToday.k = [...new Set([...L.exToday.k, ...M.exToday.k])];
  else if (L.exToday && (!M.exToday || (L.exToday.d || "") > (M.exToday.d || "")))
    M.exToday = { ...L.exToday, k: [...(L.exToday.k || [])] };
  /* Pausierte Runde: lokale vor der aus der Cloud – aber nie eine, die ein Gerät schon beendet oder verworfen hat */
  M.activeDone = [...new Set([...(L.activeDone || []), ...(M.activeDone || [])])]
    .filter(Number.isFinite)
    .sort((a, b) => b - a)
    .slice(0, 20);
  const open = a => (a && !M.activeDone.includes(a.d) ? a : null);
  const la = open(L.active),
    ra = open(R.active),
    done = a => ((a && a.results) || []).length;
  /* dieselbe Runde auf zwei Geräten pausiert: die weiter fortgeschrittene gilt (D-1025-22, F1) */
  M.active = la && ra && la.d === ra.d && done(ra) > done(la) ? ra : la || ra;
  M.gloss = mergeGloss(L.gloss, M.gloss);
  M.own = mergeOwn(L.own, M.own);
  M.days = mergeDays(L.days, M.days);
  M.practice = mergePractice(L.practice, M.practice);
  M.weak = mergeWeak(L.weak, M.weak);
  M.slips = mergeSlips(L.slips, M.slips);
  M.vocAlt = mergeVocAlt(L.vocAlt, M.vocAlt);
  M.unlearned = mergeUnlearned(L.unlearned, M.unlearned);
  M.exFlags = mergeExFlags(L.exFlags, M.exFlags);
  M.history = mergeHistory(L.history, M.history);
  if ((L.settingsAt || 0) > (M.settingsAt || 0)) M.settings = { ...L.settings };
  M.settingsAt = Math.max(L.settingsAt || 0, M.settingsAt || 0) || undefined;
  M.exLog = mergeExLog(L.exLog, M.exLog);
  M.exLogSeed = Math.max(L.exLogSeed || 0, M.exLogSeed || 0);
  M.appErr = mergeAppErr(L.appErr, M.appErr);
  M.usage = mergeUsage(L.usage, M.usage);
  M.longCheck = Math.max(L.longCheck || 0, M.longCheck || 0);
  const byD = (a, b, n) => {
    const seen = new Set();
    return [...(a || []), ...(b || [])]
      .filter(x => x && (seen.has(x.d) ? false : seen.add(x.d)))
      .sort((x, y) => y.d - x.d)
      .slice(0, n);
  };
  M.checkLog = byD(L.checkLog, M.checkLog, 6);
  M.mixLog = byD(L.mixLog, M.mixLog, 10);
  M.listen = { ...(M.listen || {}) };
  for (const d in L.listen || {}) {
    const a = L.listen[d],
      b = M.listen[d];
    const pick = k => ((a[k] || [0, 0])[0] >= (b[k] || [0, 0])[0] ? a[k] : b[k]) || [0, 0];
    M.listen[d] = b ? { w: pick("w"), s: pick("s"), ...(a.d || b.d ? { d: pick("d") } : {}) } : a;
  }
  if ((L.mixDay || "") > (M.mixDay || "")) M.mixDay = L.mixDay;
  if ((L.genAutoDay || "") > (M.genAutoDay || "")) M.genAutoDay = L.genAutoDay;
  M.exStats = mergeExStats(L.exStats, M.exStats);
  M.vhelp = uniq([...(L.vhelp || []), ...(M.vhelp || [])], x => x.d + "|" + x.topic)
    .sort((a, b) => b.d - a.d)
    .slice(0, 60);
  {
    const g = new Map();
    [...(M.genReview || []), ...(L.genReview || [])].forEach(x => {
      const o = g.get(x.id);
      g.set(x.id, o ? { ...o, res: { ...(o.res || {}), ...(x.res || {}) }, v: { ...(o.v || {}), ...(x.v || {}) } } : x);
    });
    M.genReview = genReviewCap([...g.values()]);
  }
  {
    const byId = new Map();
    [...(M.aiAudit || []), ...(L.aiAudit || [])].forEach(e => {
      const o = byId.get(e.id);
      byId.set(e.id, o ? { ...o, flag: !!(o.flag || e.flag) } : e);
    });
    M.aiAudit = auditCap([...byId.values()]);
    const tot = x => Object.values((x && x.k) || {}).reduce((s, v) => s + v.n + v.err, 0);
    M.aiStats = { ...(M.aiStats || {}) };
    for (const dv in L.aiStats || {}) if (tot(L.aiStats[dv]) >= tot(M.aiStats[dv])) M.aiStats[dv] = L.aiStats[dv];
  }
  if (L.genUnlock && L.genUnlock.on && !(M.genUnlock && M.genUnlock.on)) M.genUnlock = L.genUnlock;
  /* Runden seit der Gesamtanalyse: vom Gerät mit der jüngsten Gesamtanalyse (sonst löste ein Gerät, das sie
     verpasst hat, sofort die nächste aus) */
  const lg = L.lastGlobal || 0,
    mg = M.lastGlobal || 0;
  M.sinceGlobal =
    lg > mg ? L.sinceGlobal || 0 : lg < mg ? M.sinceGlobal || 0 : Math.max(L.sinceGlobal || 0, M.sinceGlobal || 0);
  ["lastGlobal", "lastBackup"].forEach(k => {
    M[k] = Math.max(L[k] || 0, M[k] || 0);
  });
  M.placement = mergePlacement(L.placement, M.placement, (L.updated || 0) > (R.updated || 0));
  M.created = Math.min(L.created || Date.now(), M.created || Date.now());
  applyResets(M, L, R);
  applyWipe(M, L, R);
  applyRestore(M, L, R);
  return M;
}
/* „Thema zurücksetzen“ (S.resets[id] = {at, voc}): Ergebnisse des Themas aus der Zeit vor dem Zurücksetzen, die ein
   anderes Gerät noch hat, werden durch den zurückgesetzten Stand ersetzt; mit voc ebenso seine Karten, ältere Fehler
   fallen weg. Wurde danach weitergelernt (neuere Runde/Karte), bleibt das. */
function applyResets(M, L, R) {
  const all = {};
  [L, R].forEach(x =>
    Object.entries(x.resets || {}).forEach(([id, r]) => {
      if (r && (!all[id] || r.at > all[id].at)) all[id] = r;
    })
  );
  const ids = Object.keys(all)
    .sort((a, b) => all[b].at - all[a].at)
    .slice(0, 50);
  M.resets = Object.fromEntries(ids.map(id => [id, all[id]]));
  const wins = restoreWins(L, R);
  M.restoreWins = wins.length ? wins : undefined;
  ids.forEach(id => {
    if (inWins(wins, all[id].at)) return; /* danach wurde ein älterer Stand bewusst eingespielt */
    const r = all[id],
      src = L.resets && L.resets[id] && L.resets[id].at === r.at ? L : R,
      a = topicAct(M.topics[id]);
    if (a > 0 && a < r.at && src.topics && src.topics[id]) M.topics[id] = JSON.parse(JSON.stringify(src.topics[id]));
    M.errors = (M.errors || []).filter(e => e.topic !== id || e.d >= r.at);
    for (const k in M.exLog || {}) if (k.startsWith(id + ":") && (M.exLog[k].s || 0) < r.at) delete M.exLog[k];
    if (M.exToday && M.exToday.d === todayKey(new Date(r.at)) && src.exToday && src.exToday.d === M.exToday.d)
      M.exToday.k = M.exToday.k.filter(k => !k.startsWith(id + ":") || src.exToday.k.includes(k));
    if (r.voc) dropOld(M, src, cid => (cardParse(cid) || {}).tid === id, r.at);
  });
}
/* Eingespielte Sicherungen als Zeitfenster (from = Stand der Sicherung, at = Zeitpunkt des Einspielens), beider Seiten
   vereinigt. Ältere Stände kennen nur Zahlen (restored, wipeUndone) – das entspricht dem Fenster (0, Zahl]. */
function restoreWins(L, R) {
  const list = [];
  [L, R].forEach(x => {
    if (!x) return;
    (Array.isArray(x.restoreWins) ? x.restoreWins : []).forEach(
      w => w && w.at && list.push({ from: w.from || 0, at: w.at, ...(w.fc ? { fc: w.fc } : {}) })
    );
    const legacy = Math.max(typeof x.restored === "number" ? x.restored : 0, x.wipeUndone || 0);
    if (legacy && !list.some(w => w.at === legacy)) list.push({ from: 0, at: legacy });
  });
  const seen = new Set();
  return list
    .filter(w => (seen.has(w.from + ":" + w.at) ? false : seen.add(w.from + ":" + w.at)))
    .sort((a, b) => a.at - b.at)
    .slice(-10);
}
const inWins = (wins, t) => wins.some(w => t > w.from && t <= w.at);
/* Karten aus der Zeit vor `at` (für die `match` gilt) durch den Stand von src ersetzen bzw. entfernen */
function dropOld(M, src, match, at) {
  Object.keys(M.cards).forEach(cid => {
    if (!match(cid) || (M.cards[cid].last || 0) >= at) return;
    const sc = src.cards && src.cards[cid];
    if (sc) M.cards[cid] = sc;
    else delete M.cards[cid];
  });
}
/* Jüngster Zeitstempel im Stand – über alles, was applyRestore prüft (Runden, Karten, Listen, eigene Wörter, exLog) */
const RESTORE_LISTS = [
  "errors",
  "reports",
  "vhelp",
  "practice",
  "weak",
  "slips",
  "vocAlt",
  "unlearned",
  "exFlags",
  "checkLog",
  "mixLog",
  "history"
];
function stateLatest(o) {
  let m = 0;
  const up = t => (t > m ? (m = t) : 0);
  Object.values(o.topics || {}).forEach(t => up(topicAct(t)));
  Object.values(o.cards || {}).forEach(c => up(cardMod(c)));
  RESTORE_LISTS.forEach(k => Array.isArray(o[k]) && o[k].forEach(x => x && up(x.d || 0)));
  Object.values(o.own || {}).forEach(w => w && up(w.u || 0));
  Object.values(o.exLog || {}).forEach(l => l && up(l.s || 0));
  if (o.active) up(o.active.d || 0);
  return m;
}
/* Eingespielte Sicherung / „Älterer Stand“ (E-1203-2, K-DA-2): Was ein anderes Gerät im Fenster (from, at] gelernt hat –
   nach dem Stand der Sicherung und vor dem Einspielen –, kann im eingespielten Stand nicht stehen und fällt weg, sonst
   holte der Abgleich die verworfenen Tage zurück. Themen und Karten aus dem Fenster nimmt die App von der Seite, deren
   Fassung nicht im Fenster liegt (sonst neu). Nur Fenster mit bekanntem Sicherungsstand (from > 0): alte Zahlenfelder
   (restored, wipeUndone) wirken wie bisher nur auf Merkzeichen. */
function applyRestore(M, L, R) {
  const wins = restoreWins(L, R)
    /* nur Fenster dieser Version (mit fc): ältere kennen den Inhalt der Sicherung nicht und wirken wie bisher nur auf Merkzeichen */
    .filter(w => w.from > 0 && w.fc > 0)
    .map(w => ({ from: Math.max(w.from, w.fc), at: w.at }))
    .filter(w => w.at > w.from);
  if (!wins.length) return;
  const inW = t => !!t && inWins(wins, t);
  Object.keys(M.topics || {}).forEach(id => {
    const pick = [L, R].map(x => x.topics && x.topics[id]).find(t => t && !inW(topicAct(t)));
    let t = M.topics[id];
    if (inW(topicAct(t))) {
      if (pick) t = M.topics[id] = JSON.parse(JSON.stringify(pick));
      else return delete M.topics[id];
    }
    const h = (t.hist || []).filter(x => x && !inW(x.d));
    if (h.length !== (t.hist || []).length) {
      t = M.topics[id] = { ...t, hist: h };
      t.best = Math.max((pick && pick.best) || 0, ...h.map(x => (x.sc || 0) / 100));
    }
  });
  Object.keys(M.cards || {}).forEach(cid => {
    if (!inW(cardMod(M.cards[cid]))) return;
    const sc = [L, R].map(x => x.cards && x.cards[cid]).find(c => c && !inW(cardMod(c)));
    if (sc) M.cards[cid] = sc;
    else delete M.cards[cid];
  });
  RESTORE_LISTS.forEach(k => Array.isArray(M[k]) && (M[k] = M[k].filter(x => !x || !inW(x.d))));
  M.own = Object.fromEntries(Object.entries(M.own || {}).filter(([, w]) => !w || !inW(w.u)));
  M.exLog = Object.fromEntries(Object.entries(M.exLog || {}).filter(([, l]) => !l || !inW(l.s)));
  if (M.active && inW(M.active.d)) M.active = null;
}
/* „Fortschritt löschen“ (S.wiped = Zeitpunkt): alles aus der Zeit davor, das ein anderes Gerät noch hat, fällt weg –
   Themen, Karten, Fehler, Analysen, eigene Wörter, Lerntage, Zähler. Was danach entstanden ist, bleibt.
   „Gelöschten Stand wiederherstellen“ setzt wipeUndone; ist das neuer als das Löschen, gilt das Löschen nicht mehr. */
const wdKey = W => todayKey(new Date(W));
function applyWipe(M, L, R) {
  const W = Math.max(L.wiped || 0, R.wiped || 0);
  M.wiped = W || undefined;
  /* Zahlenfelder für ältere App-Versionen weiterführen */
  const num = k => Math.max(typeof L[k] === "number" ? L[k] : 0, typeof R[k] === "number" ? R[k] : 0) || undefined;
  M.restored = num("restored");
  M.wipeUndone = num("wipeUndone");
  if (!W || inWins(restoreWins(L, R), W)) return;
  const src = (L.wiped || 0) === W ? L : R,
    other = src === L ? R : L,
    old = d => (d || 0) < W;
  Object.keys(M.topics).forEach(id => {
    const a = topicAct(M.topics[id]);
    if (a > 0 && a < W) {
      if (src.topics && src.topics[id]) M.topics[id] = JSON.parse(JSON.stringify(src.topics[id]));
      else delete M.topics[id];
    }
  });
  /* auch Themen ohne Runde (nur Status „neu“, Wörter-Fortschritt) und Zähler vom löschenden Gerät (E-1007-69) */
  Object.keys(M.topics).forEach(id => {
    if (topicAct(M.topics[id]) === 0 && src.topics && src.topics[id])
      M.topics[id] = JSON.parse(JSON.stringify(src.topics[id]));
  });
  ["exStats", "listen"].forEach(k => (M[k] = JSON.parse(JSON.stringify(src[k] || {}))));
  dropOld(M, src, () => true, W);
  [
    "errors",
    "reports",
    "vhelp",
    "practice",
    "weak",
    "slips",
    "vocAlt",
    "unlearned",
    "exFlags",
    "checkLog",
    "mixLog",
    "history" /* E-1031-1 (K-DA-1): Verlauf der Analysen, sonst kommt er per Abgleich zurück */
  ].forEach(k => (M[k] = (M[k] || []).filter(x => !old(x.d))));
  M.own = Object.fromEntries(Object.entries(M.own || {}).filter(([n, w]) => !old(w.u) || (src.own && src.own[n])));
  M.exLog = Object.fromEntries(Object.entries(M.exLog || {}).filter(([, l]) => !old(l.s)));
  if (old(M.longCheck)) M.longCheck = src.longCheck || 0;
  if ((M.mixDay || "") < wdKey(W)) M.mixDay = src.mixDay || "";
  const wd = todayKey(new Date(W));
  M.days = Object.fromEntries(Object.entries(M.days || {}).filter(([k]) => k >= wd || (src.days && src.days[k])));
  if ((other.stats && other.stats.last ? other.stats.last : "") < wd) M.stats = { ...(src.stats || M.stats) };
  if (M.active && old(M.active.d)) M.active = null;
  if (M.genUnlock && old(M.genUnlock.d) && !(src.genUnlock && src.genUnlock.on)) M.genUnlock = src.genUnlock || null;
  /* Einstufungstest (keine Zeitstempel je Antwort): wurde er auf dem anderen Gerät vor dem Löschen begonnen, gilt der
     Stand des löschenden Geräts; ein danach begonnener Test wird normal zusammengeführt */
  const op = other.placement;
  if (src.placement && op && !((op.started || 0) > W)) M.placement = JSON.parse(JSON.stringify(src.placement));
}
