/* ============================================================
   THEMENTERMINE (E-1202-9): alles, was bestimmt, wann ein Grammatikthema wiederkommt, an einer Stelle.
   Reihenfolge – wer gewinnt (Einzelheiten: docs/funktionen.md, Knotenpunkt „Thementermin“):
   1. Bewertung nach einer gewerteten Runde (topicRate → topicBase): Das Ergebnis begrenzt die Einschätzung
      (< 60 % höchstens „Nochmal“, < 80 % höchstens „Schwer“), sm2Next rechnet den Abstand, dann in dieser Folge:
      a) erste Lernrunde unter 60 % ist kein Rückfall,  b) Wachstumsbremse (× TOPIC_GROW),
      c) unter 80 %: kürzer statt länger (LOW_MAX),     d) Wiederlernen nach Rückfall (RELEARN_SHARE),
      e) vorgezogen → höchstens gleich,                 f) Deckel topicCap (60 bzw. 30 Tage bei Schwächen),
      g) blockCap (7 Tage, wenn ein gesperrtes Folgethema wartet),
      h) zweite Runde am selben Tag / Kurzrunde: Ease, Wiederholungen, Rückfälle bleiben (E-1203-3).
   2. KI-Rundenauswertung (topicAiDays): darf innerhalb topicIvMax abweichen; unter 80 % und bei vorgezogenen
      Runden nur verkürzen. Setzt nur den Termin, der Abstand des Plans bleibt.
   3. Vorziehen ohne Bewertung (früherer Termin gewinnt, Abstand bleibt): Gesamtanalyse (applyReschedule),
      gemischte Runde und Langzeit-Check (pullTopics), Schwächen-Vorzug (weakPlan, wirkt beim Lesen über topicDue).
   4. Tagesbudget (dueTopicsToday): höchstens topicBudget() Wiederholungen am Tag, dringendste zuerst; der Rest
      bleibt fällig und kommt an den Folgetagen. Warten mehr als TOPIC_BACKLOG_X Budgets, pausieren neue Themen
      (topicBacklog, E-1202-11).
   5. Außerhalb dieser Datei: Abgleich (mergeStates: jüngere Runde gewinnt, bei Gleichstand der frühere Termin),
      Zurücksetzen/Löschen (ansichten.js, abgleich.js).
   ============================================================ */
/* Obergrenze für den Termin der KI nach einer Runde (E-1007-57, E-1202-1): unter 60 % höchstens 2 Tage, unter 80 %
   und bei vorgezogenen Runden höchstens der Plan (die KI darf dann nur verkürzen), sonst höchstens das Doppelte;
   solange ein Thema weniger als 4 Wiederholungen hat, höchstens 45 Tage. Der KI-Termin bestimmt nur den nächsten
   Termin – der Abstand des Plans (s.interval) bleibt der des Algorithmus, sonst schaukelte er sich auf. */
const TOPIC_EARLY_MAX = 45;
/* S-1014-7/-17 (Matthias: „Abstände über lange Zeit sehr lang“): Grammatikthemen kommen höchstens alle TOPIC_MAX_IV
   Tage wieder (Plan und KI-Termin; Vokabeln bleiben bei MAX_IV). Hatte das Thema in den letzten WEAK_CAP_SPAN Tagen
   mindestens WEAK_PLAN_N Schwächen-Treffer, höchstens WEAK_CAP_DAYS (nur mit „Schwächen vorziehen“). Je Wiederholung
   wächst der Abstand höchstens auf das TOPIC_GROW-Fache.
   E-1202-1 (Matthias, 2.12.2026): unter 80 % höchstens der halbe bisherige Abstand (2 bis LOW_MAX Tage) statt
   ×1,2; nach einem Rückfall springt die erste sichere Runde (≥ 80 %, Gut/Einfach) auf RELEARN_SHARE des alten
   Abstands – Gelerntes kommt so schneller wieder auf lange Abstände (1 → 12 → 28 → 60 statt 1, 1, 3, 7, 16, 37, 60). */
const TOPIC_MAX_IV = 60,
  TOPIC_GROW = 2.5,
  WEAK_CAP_SPAN = 30,
  WEAK_CAP_DAYS = 30,
  LOW_MAX = 7,
  RELEARN_SHARE = 0.2;
function topicCap(id) {
  return id && weakPlanOn() && weakHits(id, WEAK_CAP_SPAN) >= WEAK_PLAN_N ? WEAK_CAP_DAYS : TOPIC_MAX_IV;
}
function topicIvMax(score, baseDays, reps, id, pulled) {
  if (score < 0.6) return 2;
  const cap = topicCap(id);
  if (score < 0.8 || pulled) return Math.max(1, Math.min(cap, baseDays));
  const m = Math.min(cap, Math.max(7, baseDays * 2));
  return reps != null && reps < 4 ? Math.min(m, Math.max(baseDays, TOPIC_EARLY_MAX)) : m;
}
function topicIv(aiDays, score, baseDays, reps, id, pulled) {
  const d = clampInt(aiDays, 1, MAX_IV) || baseDays;
  return Math.min(d, topicIvMax(score, baseDays, reps, id, pulled));
}
/* Termin der KI nach einer Runde: innerhalb topicIvMax und blockCap */
function topicAiDays(id, aiDays, score, baseDays, reps, pulled) {
  return Math.min(topicIv(aiDays, score, baseDays, reps, id, pulled), blockCap(id, score));
}
/* Plan nach Algorithmus für eine Themen-Bewertung: das Ergebnis begrenzt die Einschätzung (unter 60 % höchstens
   „Nochmal“, unter 80 % höchstens „Schwer“). Wird auch vorab unter den Knöpfen angezeigt.
   S-1014-7 (Simulation D-1014-20: vorgezogene Wiederholungen ließen den Abstand in 12 Tagen von 53 auf 365 Tage
   springen): gerechnet wird mit der seit der letzten Runde vergangenen Zeit, nicht mit dem geplanten Abstand. Wurde
   das Thema wegen Schwächen vorgezogen (Schwächen-Vorzug, gemischte Runde, Langzeit-Check, Gesamtanalyse), bleibt der
   Abstand höchstens gleich. Reihenfolge der Regeln: siehe Kopf dieser Datei. */
function topicBase(s, score, q, id, opt = {}) {
  /* E-1203-3 (K-TE-7): die Kurzrunde der schwachen Teilregel prüft nur einen Teil – kein Rückfall des ganzen Themas */
  const short = !!opt.short;
  if (short) q = Math.max(q, 3);
  if (score < 0.6) q = Math.min(q, 2);
  else if (score < 0.8) q = Math.min(q, 3);
  if (short) q = Math.max(q, 3);
  s = s || {};
  const iv = s.interval || 0,
    lastD = ((s.hist || []).slice(-1)[0] || {}).d || 0,
    gone = lastD ? Math.max(1, Math.round((Date.now() - lastD) / DAY)) : iv,
    early = iv > 0 && gone < iv,
    pulled = early && (topicPulled(id, s, lastD, iv) || false),
    fresh = s.status === "new" || !lastD,
    base = sm2Next(early ? { ...s, interval: gone } : s, q);
  /* a) erste Lernrunde unter 60 %: noch kein Rückfall – Ease und Fehlschläge bleiben (K-TE-9, wie learnDay) */
  if (q < 3 && fresh) {
    base.ease = s.ease ?? 2.5;
    base.lapses = s.lapses ?? 0;
  }
  /* Rückfall: den alten Abstand für das Wiederlernen merken (bei mehreren Rückfällen den größten) */
  base.lapseIv = q < 3 && !fresh ? Math.max(s.lapseIv || 0, iv) : s.lapseIv || 0;
  let days = Math.max(1, base.interval);
  /* b) Wachstumsbremse */
  if (iv > 0 && q >= 3) days = Math.min(days, Math.max(iv + 1, Math.round(iv * TOPIC_GROW)));
  /* c) unter 80 %: kürzer statt länger */
  if (score < 0.8 && q === 3 && iv > 0) days = Math.min(days, Math.max(2, Math.min(LOW_MAX, Math.round(iv / 2))));
  /* d) Wiederlernen: erste sichere Runde nach einem Rückfall */
  if (base.lapseIv && score >= 0.8 && q >= 4) {
    days = Math.max(days, Math.round(base.lapseIv * RELEARN_SHARE));
    base.reps = Math.max(base.reps, 2);
    base.lapseIv = 0;
  }
  /* e) vorgezogen */
  if (pulled) days = Math.min(days, iv);
  /* h) E-1203-3 (K-TE-4): zweite Runde am selben Tag und Kurzrunde ändern Ease, Wiederholungen und Rückfälle nicht
     (höchstens eine Änderung je Thema und Tag); am selben Tag bleibt der Abstand – ein schlechteres Ergebnis verkürzt ihn */
  const sameDay = !fresh && lastD >= startOfDay();
  if (sameDay || short) {
    base.ease = s.ease ?? 2.5;
    base.reps = s.reps || 0;
    base.lapses = s.lapses || 0;
    base.lapseIv = s.lapseIv || 0;
    if (sameDay && iv > 0) days = score < 0.8 ? Math.min(iv, days) : iv;
  }
  /* f), g) Deckel */
  return { base, days: Math.max(1, Math.min(days, topicCap(id), blockCap(id, score))), pulled };
}
/* Bewertung übernehmen: Ease, Wiederholungen, Fehlschläge, Abstand und Termin nach Plan (rateTopic) */
function topicRate(s, score, q, id, opt) {
  const r = topicBase(s, score, q, id, opt);
  s.ease = r.base.ease;
  s.reps = r.base.reps;
  s.lapses = r.base.lapses;
  if (r.base.lapseIv) s.lapseIv = r.base.lapseIv;
  else delete s.lapseIv;
  s.interval = r.days;
  s.due = addDays(r.days);
  delete s.aiIv;
  s.ai = { ...(s.ai || {}), reason: "Plan nach Algorithmus" };
  return r;
}
/* Wurde das Thema wegen Schwächen vor seinem Plan-Termin geholt? (Schwächen-Vorzug oder ein von pullTopics bzw. der
   Gesamtanalyse vorgezogener Termin) */
function topicPulled(id, s, lastD, iv) {
  if (!id) return false;
  const w = weakPlan()[id];
  if (w && w.moved) return true;
  /* Termin der KI (aiIv) zählt als Plan – nur ein noch früherer Termin war ein Vorziehen */
  const plan = Math.min(iv, s.aiIv || iv);
  return !!(s.due && lastD && s.due < lastD + (plan - 1) * DAY);
}
/* Ein Thema unter 80 %, auf das gesperrte Themen warten, kommt spätestens nach BLOCK_MAX Tagen wieder – sonst stünde
   der Fortschritt wochenlang still (E-1008-5); gilt auch für den Termin der KI */
const BLOCK_MAX = 7;
function blockCap(id, score) {
  return id && score < 0.8 && TOPICS.some(t => t.req.includes(id) && (S.topics[t.id] || {}).status === "locked")
    ? BLOCK_MAX
    : Infinity;
}
/* Ergebnis je Thema aus gemischter Runde/Langzeit-Check: schwach (≤ limit bei mind. minN Übungen) → Termin vorziehen */
function pullTopics(chk, minN, limit, days, label) {
  const out = [];
  Object.entries(chk || {}).forEach(([tid, r]) => {
    const s = S.topics[tid],
      sc = r[1] ? r[0] / r[1] : 1;
    if (!s) return;
    let moved = false;
    if (r[1] >= minN && sc <= limit && s.status === "learning") {
      const d = addDays(days);
      if (!s.due || s.due > d) {
        s.due = d;
        moved = true;
      }
      s.ai = { ...(s.ai || {}), reason: `${label}: ${Math.round(sc * 100)} %` };
    }
    out.push({ tid, sc, moved, n: r[1] });
  });
  return out;
}
/* Die Gesamtanalyse darf Themen nur VORZIEHEN (höchstens 4) – nie nach hinten schieben und nie den Abstand des Plans
   verändern (E-1007-56). Früher schob sie Themen endlos hinaus oder hielt eines dauerhaft auf 1 Tag. */
/* Gültig: Thema wird gerade gelernt und days ist eine Zahl ab 1 (E-1009-7) – sonst im KI-Protokoll „ungültig“ */
function reschedOk(r) {
  const s = r && S.topics[r.topicId],
    d = r && parseInt(r.days, 10);
  return !!(s && s.status === "learning" && d >= 1);
}
function applyReschedule(list) {
  (Array.isArray(list) ? list : []).slice(0, 4).forEach(r => {
    const s = S.topics[r && r.topicId],
      d = clampInt(r && r.days, 1, 60);
    if (s && s.status === "learning" && d && (!s.due || addDays(d) < s.due)) {
      s.due = addDays(d);
      s.ai = { ...(s.ai || {}), reason: "Gesamtanalyse: " + (r.reason || "") };
    }
  });
}
/* Schwächen wirken auf den Plan (E-1008-22, Idee E-1007-8): Nennt die KI ein gelerntes Thema seit dessen letzter
   Runde mindestens WEAK_PLAN_N-mal (Treffer der letzten WEAK_PLAN_DAYS Tage), kommt es spätestens WEAK_PLAN_GAP Tage
   nach dem entscheidenden Treffer dran – höchstens WEAK_PLAN_MAX Themen zugleich (wer zuerst kommt; S-1008-16).
   Nur vorziehen, nie nach hinten schieben. Gespeichert wird nichts: Der Termin ergibt sich aus S.weak und dem Verlauf
   (beides wird synchronisiert) und ist daher auf allen Geräten gleich. Nach der nächsten Runde des Themas zählen die
   alten Treffer nicht mehr – es gilt wieder der normale Plan. Abschalten: Einstellungen → „Schwächen vorziehen“. */
const WEAK_PLAN_N = 2,
  WEAK_PLAN_DAYS = 14,
  WEAK_PLAN_GAP = 2,
  WEAK_PLAN_MAX = 3;
const weakPlanOn = () => WEAK_TAGS && !!S && S.settings.weakPlan !== false;
function weakPlan() {
  const out = {};
  if (!weakPlanOn()) return out;
  /* Treffer und Runden der letzten WEAK_PLAN_DAYS Tage in zeitlicher Reihenfolge nachspielen (S-1008-16): Ein Thema
     bekommt beim WEAK_PLAN_N-ten Treffer seit seiner letzten Runde einen Platz, wenn einer frei ist, sonst wartet es.
     Den Platz behält es bis zu seiner nächsten Runde – später stärkere Themen verdrängen es nicht. Wird ein Platz frei,
     rückt das am längsten wartende Thema nach; sein Termin zählt dann ab diesem Zeitpunkt. */
  const since = Date.now() - WEAK_PLAN_DAYS * DAY,
    ev = [];
  (S.weak || []).forEach(x => {
    if (!x || !(x.d >= since) || !Array.isArray(x.g) || !weakCounts(x)) return;
    new Set(x.g).forEach(id => {
      const s = S.topics[id];
      if (s && s.status === "learning") ev.push({ d: x.d, id, hit: true });
    });
  });
  new Set(ev.map(e => e.id)).forEach(id =>
    (S.topics[id].hist || []).forEach(h => h && h.d >= since && ev.push({ d: h.d, id, hit: false }))
  );
  ev.sort((a, b) => a.d - b.d || a.hit - b.hit);
  const n = {},
    last = {},
    wait = [],
    admit = (id, t) => {
      const d = new Date(t);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + WEAK_PLAN_GAP);
      out[id] = { due: d.getTime() };
    };
  ev.forEach(e => {
    if (!e.hit) {
      n[e.id] = 0;
      const w = wait.indexOf(e.id);
      if (w >= 0) wait.splice(w, 1);
      if (out[e.id]) {
        delete out[e.id];
        if (wait.length) admit(wait.shift(), e.d);
      }
      return;
    }
    n[e.id] = (n[e.id] || 0) + 1;
    last[e.id] = e.d;
    if (out[e.id] || wait.includes(e.id) || n[e.id] < WEAK_PLAN_N) return;
    if (Object.keys(out).length < WEAK_PLAN_MAX) admit(e.id, e.d);
    else wait.push(e.id);
  });
  for (const id in out) {
    const s = S.topics[id];
    Object.assign(out[id], { n: n[id], last: last[id], moved: !s.due || out[id].due < s.due });
  }
  return out;
}
/* Schwächen-Treffer eines Themas in den letzten days Tagen (S-1014-7: begrenzt den Abstand des Plans) */
function weakHits(id, days) {
  const since = Date.now() - days * DAY;
  return (S.weak || []).filter(x => x && x.d >= since && Array.isArray(x.g) && x.g.includes(id) && weakCounts(x))
    .length;
}
/* Termin eines Themas mit Schwächen-Vorzug; wp = weakPlan() (bei vielen Themen einmal berechnen und mitgeben) */
function topicDue(id, wp) {
  const w = (wp || weakPlan())[id];
  return w && w.moved ? w.due : (S.topics[id] || {}).due;
}
/* Grund für die Anzeige – nur wenn der Vorzug den Termin tatsächlich verändert hat */
function weakPlanText(id, wp) {
  const w = (wp || weakPlan())[id];
  return w && w.moved
    ? `Vorgezogen: In anderen Übungen (Schreiben, Dialog, Übersetzungen …) hast du seit der letzten Runde ${w.n}× Fehler zu diesem Thema gemacht.`
    : "";
}
/* fällige Themen; der Termin berücksichtigt den Schwächen-Vorzug (topicDue, E-1008-22). Wortschatz-Pakete sind keine
   Pflicht-Wiederholung (D-1014-44): ihre fälligen Übungen bietet „Mehr üben“ an (dueWordPacks) */
function dueTopics(packs) {
  const wp = weakPlan(),
    due = id => topicDue(id, wp);
  return TOPICS.filter(
    t => !t.wort === !packs && S.topics[t.id].status === "learning" && due(t.id) && due(t.id) <= endOfDay()
  ).sort((a, b) => due(a.id) - due(b.id));
}
const dueWordPacks = () => dueTopics(true);
/* Tagesbudget (E-1202-2, Matthias 2.12.2026; Simulation: Ø 41 statt 20 Minuten am Tag): höchstens topicBudget()
   Themen-Wiederholungen am Tag (Einstellung „Wiederholungen pro Tag“, 0 = alle). Gezählt werden gewertete Runden
   bereits gelernter Themen (S.daily.revTopics). Reihenfolge: zuerst Themen unter 80 % (halten den Fortschritt auf),
   dann vom Schwächen-Vorzug geholte, dann die im Verhältnis zu ihrem Abstand am stärksten überfälligen. Was nicht
   drankommt, bleibt fällig und steht am nächsten Tag vorn; freiwillig geht es jederzeit über „Mehr üben“. */
const TOPIC_DAY_DEFAULT = 2;
function topicBudget() {
  const n = S.settings.topicReviewsPerDay;
  return n === 0 ? Infinity : n > 0 ? n : TOPIC_DAY_DEFAULT;
}
/* E-1202-11 (K-TE-17): Warten mehr als TOPIC_BACKLOG_X Tagesbudgets an fälligen Themen, pausieren neue Themen –
   sonst wüchse der Rückstand, weil das Budget ihn nur verteilt. Bei „alle“ (Budget ∞) nie. */
const TOPIC_BACKLOG_X = 2;
function topicBacklog(all) {
  const b = topicBudget();
  return Number.isFinite(b) && b > 0 && (all || dueTopics()).length > TOPIC_BACKLOG_X * b;
}
function topicUrgency(t, wp) {
  const s = S.topics[t.id],
    w = wp[t.id],
    over = (endOfDay() - (topicDue(t.id, wp) || 0)) / DAY / Math.max(1, s.interval || 1);
  return (s.last != null && s.last < 0.8 ? 2000 : 0) + (w && w.moved ? 1000 : 0) + Math.min(999, over);
}
function dueTopicsToday() {
  const all = dueTopics(),
    left = topicBudget() - ((S.daily && S.daily.revTopics) || 0);
  if (left >= all.length) return all;
  const wp = weakPlan();
  return all
    .map(t => ({ t, u: topicUrgency(t, wp) }))
    .sort((a, b) => b.u - a.u)
    .slice(0, Math.max(0, left))
    .map(x => x.t);
}
/* S-1014-17: Höchstabstand für Themen auch für bestehende Stände – Termin spätestens TOPIC_MAX_IV Tage nach der
   letzten Runde (wiederholbar, auf allen Geräten gleich) */
function capTopicIntervals() {
  TOPICS.forEach(t => {
    const s = S.topics[t.id];
    if (!s || !(s.interval > TOPIC_MAX_IV)) return;
    s.interval = TOPIC_MAX_IV;
    const last = ((s.hist || []).slice(-1)[0] || {}).d;
    if (last && s.due && s.due > last + TOPIC_MAX_IV * DAY) s.due = last + TOPIC_MAX_IV * DAY;
  });
}
