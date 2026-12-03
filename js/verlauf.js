/* Lern-Engine – verlauf.js: Verlaufsprotokoll des Lernstands (S-1013-39).
   S.history = [{d, k, lvl?, t:{Thema: %}, w, ok, weak:{Thema: n}, sl}] – ein kurzer Eintrag nach jeder Analyse der
   KI-Lehrkraft (k "analyse"), nach jedem Langzeit-Check (k "check") und sonst höchstens einmal pro Woche nach einer
   Themenrunde (k "woche"). t = letztes Ergebnis je gelerntem Thema, w = gelernte Karten, ok = sichere Themen,
   weak = Schwächen nach Thema der letzten 30 Tage, sl = Ausrutscher der letzten 30 Tage. Bis HIST_MAX Einträge (mehrere
   Jahre), synchronisiert; sichtbar unter Fortschritt („Verlauf“) und im Bericht (VERLAUF), damit Fortschritt und neu
   auftauchende Problemfelder über Wochen erkennbar sind. Alle Dateien teilen sich den globalen Bereich.
   E-1202-5 (Langzeit-Verlauf): zusätzlich f = Fehlerarten der letzten 30 Tage, fq = Übungsarten bisher {Typ: [Versuche,
   richtig]} (für Quoten zwischen zwei Einträgen), vr = gelernte Karten [Zielsprache → Muttersprache, umgekehrt]. Einträge
   älter als HIST_SLIM Tage behalten f/fq nur im jeweils letzten Eintrag des Monats; der Bericht zeigt die jüngsten
   HIST_REP Einträge einzeln und alles Ältere als Monatsübersicht. */
const HIST_MAX = 400,
  HIST_SLIM = 180,
  HIST_REP = 15,
  HIST_KIND = { analyse: "Analyse", check: "Langzeit-Check", woche: "Wochenstand" };
const histMonth = d => todayKey(new Date(d)).slice(0, 7);
/* Fehlerarten der letzten 30 Tage (gewertete Fehler), häufigste zuerst, höchstens 8 */
function histKinds() {
  const since = Date.now() - 30 * DAY,
    by = {};
  (S.weak || [])
    .filter(x => x && x.d >= since && !x.m && weakCounts(x))
    .forEach(x => (x.f || []).forEach(k => (by[k] = (by[k] || 0) + 1)));
  return Object.fromEntries(
    Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
  );
}
function histWeak() {
  const since = Date.now() - 30 * DAY,
    by = {};
  (S.weak || [])
    .filter(x => x.d >= since && weakCounts(x))
    .forEach(x => (x.g || []).forEach(id => (by[id] = (by[id] || 0) + 1)));
  return by;
}
function histAdd(k, lvl) {
  const t = {},
    since = Date.now() - 30 * DAY;
  TOPICS.forEach(x => {
    const s = S.topics[x.id];
    if (s && s.status === "learning" && s.last != null) t[x.id] = Math.round(s.last * 100);
  });
  const e = {
    d: Date.now(),
    k,
    t,
    w: learnedCardIds().length,
    ok: masteredTopics(),
    weak: histWeak(),
    sl: (S.slips || []).filter(x => x.d >= since && x.k !== "edit").length
  };
  if (lvl) e.lvl = String(lvl).slice(0, 40);
  /* E-1202-5 */
  const f = histKinds(),
    fq = {},
    ids = learnedCardIds();
  if (Object.keys(f).length) e.f = f;
  Object.entries(exStatsTotal()).forEach(([t, s]) => s.n && (fq[t] = [s.n, s.ok]));
  if (Object.keys(fq).length) e.fq = fq;
  e.vr = [ids.filter(id => !/-r$/.test(id)).length, ids.filter(id => /-r$/.test(id)).length];
  S.history = histSlim([e, ...(Array.isArray(S.history) ? S.history : [])].slice(0, HIST_MAX));
}
/* ältere Einträge schlank halten: f/fq nur im letzten Eintrag jedes Monats (reicht für die Monatsübersicht) */
function histSlim(H) {
  const old = Date.now() - HIST_SLIM * DAY,
    seen = new Set();
  return H.map(x => {
    if (!x || x.d >= old || !(x.f || x.fq)) return x;
    const m = histMonth(x.d);
    if (!seen.has(m)) {
      seen.add(m);
      return x;
    }
    const { f, fq, ...rest } = x;
    return rest;
  });
}
/* nach einer Themenrunde: Wochenstand, wenn der letzte Eintrag mindestens 7 Tage alt ist */
function histTick() {
  const h = (S.history || [])[0];
  if (!h || Date.now() - h.d >= 7 * DAY) histAdd("woche");
}
function mergeHistory(L, R) {
  const m = new Map();
  [...(Array.isArray(R) ? R : []), ...(Array.isArray(L) ? L : [])].forEach(x => x && x.d && m.set(x.d + "|" + x.k, x));
  return [...m.values()].sort((a, b) => b.d - a.d).slice(0, HIST_MAX);
}
/* Vergleich: neuester Eintrag gegen den jüngsten, der mindestens 14 Tage älter ist (sonst den ältesten) */
function histTrend() {
  const H = S.history || [];
  if (H.length < 2) return null;
  const a = H[0],
    b = H.find(x => a.d - x.d >= 14 * DAY) || H[H.length - 1],
    up = [],
    down = [];
  for (const id in a.t) {
    if (b.t[id] == null) continue;
    const diff = a.t[id] - b.t[id];
    if (diff >= 5) up.push([id, diff]);
    else if (diff <= -5) down.push([id, diff]);
  }
  const newWeak = Object.keys(a.weak || {}).filter(id => a.weak[id] >= 2 && !((b.weak || {})[id] >= 2));
  return { a, b, up, down, newWeak };
}
const histTitle = id => (T(id) || {}).title || id;
function histCardHTML() {
  const H = S.history || [];
  if (!H.length) return "";
  const tr = histTrend();
  let h = `<div class="card"><div class="label">Verlauf</div><p class="muted">${H.length} Einträge seit ${fmtDate(H[H.length - 1].d)} – nach jeder Analyse, jedem Langzeit-Check und sonst einmal pro Woche.</p>`;
  if (tr) {
    const li = (L, s) => L.map(([id, d]) => `<li>${s} ${esc(histTitle(id))}: ${d > 0 ? "+" : ""}${d} %</li>`).join("");
    h += `<p><b>Seit ${fmtDate(tr.b.d)}:</b></p><ul>${li(tr.up, "↑")}${li(tr.down, "↓")}${tr.newWeak.map(id => `<li>⚠ neu als Schwäche: ${esc(histTitle(id))}</li>`).join("")}${!tr.up.length && !tr.down.length && !tr.newWeak.length ? "<li>keine großen Änderungen</li>" : ""}</ul>`;
  }
  h += `<table class="hist"><tr><th>Datum</th><th>Art</th><th>Themen sicher</th><th>Wörter</th></tr>${H.slice(0, 8)
    .map(
      x =>
        `<tr><td>${fmtDate(x.d)}</td><td>${esc(HIST_KIND[x.k] || x.k)}${x.lvl ? " · " + esc(x.lvl) : ""}</td><td>${x.ok}</td><td>${x.w}</td></tr>`
    )
    .join("")}</table></div>`;
  return h;
}
/* Quoten je Übungsart zwischen zwei Einträgen (neu, alt): „gap 78 % (120)“ – nur Arten mit mindestens 5 Versuchen */
function histQuota(a, b) {
  const A = (a && a.fq) || {},
    B = (b && b.fq) || {};
  return Object.keys(A)
    .map(t => {
      const n = A[t][0] - ((B[t] || [])[0] || 0),
        ok = A[t][1] - ((B[t] || [])[1] || 0);
      return n >= 5 ? [t, Math.round((ok / n) * 100), n] : null;
    })
    .filter(Boolean)
    .sort((x, y) => y[2] - x[2])
    .map(([t, p, n]) => `${t} ${p} % (${n})`)
    .join(", ");
}
const histTop = (o, n) =>
  Object.entries(o || {})
    .sort((p, q) => q[1] - p[1])
    .slice(0, n)
    .map(([k, v]) => k + " " + v)
    .join(", ");
/* Monatsübersicht der älteren Einträge: je Monat der letzte Stand, Ø Ergebnis, Schwächen, Fehlerarten, Quoten */
function histMonths(H) {
  const by = new Map();
  H.forEach(x => {
    const m = histMonth(x.d);
    if (!by.has(m)) by.set(m, []);
    by.get(m).push(x);
  });
  const months = [...by.keys()];
  return months.map((m, i) => {
    const L = by.get(m),
      a = L[0],
      prev = months[i + 1] ? by.get(months[i + 1])[0] : null,
      ps = Object.values(a.t || {}),
      avg = ps.length ? Math.round(ps.reduce((s, p) => s + p, 0) / ps.length) : null,
      q = histQuota(a, prev);
    return `- ${m}: ${L.length} Einträge | sicher ${a.ok} | Karten ${a.w}${a.vr ? ` (→ ${a.vr[0]}, ← ${a.vr[1]})` : ""}${avg != null ? ` | Ø ${avg} % in ${ps.length} Themen` : ""}${Object.keys(a.weak || {}).length ? " | Schwächen: " + histTop(a.weak, 3) : ""}${a.f ? " | Fehlerarten: " + histTop(a.f, 3) : ""}${q ? " | Übungsarten: " + q : ""}`;
  });
}
function histReport() {
  const H = S.history || [];
  if (!H.length) return "";
  const line = x =>
    `- ${fmtDate(x.d)} ${HIST_KIND[x.k] || x.k}${x.lvl ? " | Niveau " + x.lvl : ""} | sicher ${x.ok} | Karten ${x.w}${x.vr ? ` (→ ${x.vr[0]}, ← ${x.vr[1]})` : ""} | Ausrutscher ${x.sl} | Themen: ${
      Object.entries(x.t)
        .map(([id, p]) => id + " " + p)
        .join(", ") || "–"
    }${
      Object.keys(x.weak || {}).length
        ? " | Schwächen: " +
          Object.entries(x.weak)
            .sort((p, q) => q[1] - p[1])
            .map(([id, n]) => id + " " + n)
            .join(", ")
        : ""
    }${x.f ? " | Fehlerarten: " + histTop(x.f, 5) : ""}`;
  const tr = histTrend(),
    q = tr ? histQuota(tr.a, tr.b) : "",
    older = H.slice(HIST_REP);
  return (
    `\n\nVERLAUF (${H.length} Einträge seit ${fmtDate(H[H.length - 1].d)}, neueste zuerst – Ergebnis in % je Thema, Karten → Zielsprache/← umgekehrt, Schwächen und Fehlerarten der letzten 30 Tage):\n` +
    H.slice(0, HIST_REP).map(line).join("\n") +
    (tr
      ? `\nTrend seit ${fmtDate(tr.b.d)}: ${[...tr.up.map(([id, d]) => `↑ ${id} +${d}`), ...tr.down.map(([id, d]) => `↓ ${id} ${d}`)].join(", ") || "keine großen Änderungen"}${tr.newWeak.length ? " | neu als Schwäche: " + tr.newWeak.join(", ") : ""}${q ? " | Übungsarten seitdem: " + q : ""}`
      : "") +
    (older.length
      ? `\nMONATSÜBERSICHT (ältere ${older.length} Einträge, je Monat der letzte Stand):\n` +
        histMonths(older).join("\n")
      : "")
  );
}
