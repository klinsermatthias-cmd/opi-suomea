/* Lern-Engine – ueberblick.js: Grammatik-Übersicht (Tab Themen) und Lernstatistik (Tab Fortschritt).
   Alle Dateien teilen sich den globalen Bereich und werden in der Reihenfolge aus index.html geladen. */

/* ---------- Lerntage ----------
   S.days["JJJJ-MM-TT"] = Anzahl abgeschlossener Runden an diesem Tag (Themen, Vokabeln, Hören, Spiele).
   Beim ersten Start mit dieser Funktion aus den vorhandenen Daten (Themen-Ergebnisse, letzte Karten-Wiederholung)
   ergänzt, soweit bekannt. Beim Abgleich gewinnt je Tag der höhere Wert. Höchstens 400 Tage. */
function logDay() {
  const k = todayKey();
  S.days = S.days || {};
  S.days[k] = (S.days[k] || 0) + 1;
  capDays(S);
}
function capDays(x) {
  const ks = Object.keys(x.days || {}).sort();
  ks.slice(0, Math.max(0, ks.length - 400)).forEach(k => delete x.days[k]);
}
function seedDays() {
  if (S.days && Object.keys(S.days).length) return;
  S.days = {};
  const add = t => {
    if (!t) return;
    const k = todayKey(new Date(t));
    S.days[k] = Math.max(S.days[k] || 0, 1);
  };
  Object.values(S.topics || {}).forEach(s => (s.hist || []).forEach(h => add(h.d)));
  Object.values(S.cards || {}).forEach(c => add(c.last));
  capDays(S);
}
function mergeDays(L, R) {
  const M = { ...(R || {}) };
  for (const k in L || {}) M[k] = Math.max(M[k] || 0, L[k]);
  const x = { days: M };
  capDays(x);
  return x.days;
}

/* ---------- Statistik-Karte ---------- */
const WEEKS = 12;
function dayLevel(n) {
  return !n ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4;
}
function forecast() {
  /* Ein Durchlauf: jede fällige Karte bzw. jedes Thema landet im Tag seines Termins (Überfälliges zählt zu heute) */
  const out = [],
    day0 = addDays(0),
    slot = due => (due ? Math.max(0, Math.round((startOfDay(due) - day0) / DAY)) : -1);
  for (let i = 0; i < 7; i++) out.push({ i, cards: 0, topics: 0, d: addDays(i) });
  for (const id in S.cards) {
    const c = S.cards[id],
      k = slot(c.due);
    if (!c.isNew && k >= 0 && k < 7 && cardWord(id)) out[k].cards++;
  }
  const wp = weakPlan();
  TOPICS.forEach(t => {
    const s = S.topics[t.id],
      k = slot(topicDue(t.id, wp));
    if (s.status === "learning" && k >= 0 && k < 7) out[k].topics++;
  });
  return out;
}
/* „Meine Schwächen“ (D-1025-19): was die Lernenden selbst sehen – häufigste Fehlerarten und Themen der letzten 30 Tage
   aus S.weak (wie im Bericht an Claude), Trend = letzte 15 Tage gegenüber den 15 davor, je Thema ein Knopf zum Üben */
function myWeakCardHTML() {
  const now = Date.now(),
    half = now - 15 * DAY,
    W = (S.weak || []).filter(x => x && x.d >= now - 30 * DAY && weakCounts(x));
  if (!W.length) return "";
  const tr = L => {
    const n = L.filter(x => x.d >= half).length;
    return n > L.length - n ? "↑" : n < L.length - n ? "↓" : "→";
  };
  const byK = {},
    byT = {};
  W.forEach(x => {
    (Array.isArray(x.f) ? x.f : []).forEach(k =>
      (byK[String(k).replace(/^neu: /, "")] = byK[String(k).replace(/^neu: /, "")] || []).push(x)
    );
    /* E-1031-1 (K-KI-14): im Lernschritt nicht gewertete Fehler (m) zählen wie im Bericht (kindSummary) nur als
       Vermerk bei der Fehlerart, nicht als volle Fehlerart und nicht für die Themen (sie ziehen nichts vor) */
    if (!x.m)
      new Set(Array.isArray(x.g) ? x.g : []).forEach(id => T(id) && S.topics[id] && (byT[id] = byT[id] || []).push(x));
  });
  const full = L => L.filter(x => !x.m).length,
    ks = Object.keys(byK)
      .sort((a, b) => full(byK[b]) - full(byK[a]) || byK[b].length - byK[a].length)
      .slice(0, 5),
    ts = Object.keys(byT)
      .sort((a, b) => byT[b].length - byT[a].length)
      .slice(0, 5);
  if (!ks.length && !ts.length) return "";
  return `<div class="card"><div class="label">Meine Schwächen · letzte 30 Tage</div>${
    ks.length
      ? `<h3>Fehlerarten</h3><ul>${ks
          .map(k => {
            const n = full(byK[k]),
              mi = byK[k].length - n;
            return `<li>${esc(k)}: ${n}×${mi ? ` (+ ${mi}× im Lernschritt, nicht gewertet)` : ""} ${tr(byK[k])}</li>`;
          })
          .join("")}</ul>`
      : ""
  }${
    ts.length
      ? `<h3>Themen</h3>${ts
          .map(
            id =>
              `<div class="row"><div><b>${esc(T(id).title)}</b><small>${byT[id].length}× ${tr(byT[id])}</small></div><button class="btn sm ghost" data-act="topic" data-id="${id}">Üben</button></div>`
          )
          .join("")}`
      : ""
  }<p class="muted">↑ mehr als in den 15 Tagen davor · ↓ weniger. Themen mit wiederholten Fehlern holt ${APP.teacher} früher in die Wiederholung.</p></div>`;
}
function statsCardHTML() {
  /* Noch nichts gelernt: keine leere Statistik zeigen */
  if (!Object.keys(S.days || {}).length && !learnedCardIds().length) return "";
  const fDay = new Intl.DateTimeFormat(APP.locale, { weekday: "short", day: "numeric", month: "numeric" }),
    fWd = new Intl.DateTimeFormat(APP.locale, { weekday: "short" });
  const days = S.days || {},
    today = new Date();
  today.setHours(12, 0, 0, 0);
  /* Spalten = Wochen (Montag oben), letzte Spalte = aktuelle Woche */
  const dow = (today.getDay() + 6) % 7,
    first = new Date(today.getTime() - (dow + (WEEKS - 1) * 7) * DAY);
  let cells = "";
  for (let w = 0; w < WEEKS; w++)
    for (let d = 0; d < 7; d++) {
      const dt = new Date(first.getTime() + (w * 7 + d) * DAY);
      if (dt > today) {
        cells += `<i class="cal0 calf" style="grid-column:${w + 1};grid-row:${d + 1}"></i>`;
        continue;
      }
      const k = todayKey(dt),
        n = days[k] || 0;
      cells += `<i class="cal${dayLevel(n)}" style="grid-column:${w + 1};grid-row:${d + 1}" title="${fDay.format(dt)}: ${n ? n + (n === 1 ? " Runde" : " Runden") : "nicht gelernt"}"></i>`;
    }
  let last30 = 0;
  for (let i = 0; i < 30; i++) if (days[todayKey(new Date(Date.now() - i * DAY))]) last30++;
  const fc = forecast(),
    max = Math.max(1, ...fc.map(x => x.cards));
  const bars = fc
    .map(
      x =>
        `<div class="fcol" title="${x.i === 0 ? "Heute (inkl. überfällig)" : fmtDate(x.d)}: ${x.cards} ${x.cards === 1 ? "Karte" : "Karten"}${x.topics ? `, ${x.topics} ${x.topics === 1 ? "Thema" : "Themen"}` : ""}"><span class="fbar"><b>${x.cards}</b><i style="height:${Math.round((x.cards / max) * 72)}px"></i></span><small>${x.i === 0 ? "heute" : fWd.format(new Date(x.d))}</small><small class="ftop">${x.topics ? `+${x.topics} Th.` : "&nbsp;"}</small></div>`
    )
    .join("");
  return `<div class="card"><div class="label">Lernkalender</div><p class="muted" style="margin:0 0 10px">${last30} von 30 Tagen gelernt · ${streakNow()} ${streakNow() === 1 ? "Tag" : "Tage"} in Folge. Je kräftiger die Farbe, desto mehr Runden.</p><div class="calwrap"><div class="calwd">${[0, 1, 2, 3, 4, 5, 6].map(d => `<span>${d % 2 ? "" : fWd.format(new Date(first.getTime() + d * DAY))}</span>`).join("")}</div><div><div class="cal">${cells}</div><div class="calax"><span>vor ${WEEKS - 1} Wochen</span><span>diese Woche →</span></div></div></div><div class="calleg"><span>weniger</span><i class="cal0"></i><i class="cal1"></i><i class="cal2"></i><i class="cal3"></i><i class="cal4"></i><span>mehr</span></div>
  <div class="label" style="margin-top:16px">Fällige Karten in den nächsten 7 Tagen</div><div class="fc">${bars}</div><p class="muted" style="margin:6px 0 0;font-size:13px">„Th.“ = Themen-Wiederholungen am selben Tag.</p></div>`;
}

/* ---------- Grammatik-Übersicht: Theorie aller freigeschalteten Themen zum Nachschlagen ---------- */
function renderGrammar() {
  const open = TOPICS.filter(t => S.topics[t.id].status !== "locked" && t.th);
  let h = `<button class="back" data-act="back">‹ Alle Themen</button><h2>Grammatik-Übersicht</h2><p class="muted">Die Erklärungen und Tabellen aller freigeschalteten Themen zum Nachschlagen. Tippe ein Thema an, um es aufzuklappen.</p>`;
  if (!open.length) h += `<p class="muted">Noch kein Thema freigeschaltet.</p>`;
  h += open
    .map(
      t =>
        `<details class="card gram"><summary><b>${esc(t.title)}</b><small>${esc(t.fi)} · ${esc(t.lvl || "")}</small></summary><div class="theory">${t.th}</div><p class="aiflagp"><a href="#" class="aiflag" data-act="topic" data-id="${esc(t.id)}">Zum Thema</a></p></details>`
    )
    .join("");
  app().innerHTML = h;
  /* Vorlese-Knöpfe erst beim ersten Aufklappen einbauen */
  app()
    .querySelectorAll("details.gram")
    .forEach(d =>
      d.addEventListener("toggle", () => {
        if (d.open && !d.dataset.deco) {
          d.dataset.deco = "1";
          decorateTheory(d.querySelector(".theory"));
        }
      })
    );
}
