/* Lern-Engine – verwaltung.js: Sicherungen, Notfall-Version, Lektionspakete, Bericht, Einstellungen.
   Alle Dateien teilen sich den globalen Bereich und werden in der Reihenfolge aus index.html geladen. */
/* ---------- Sicherung ---------- */
function dl(text, name, type) {
  const b = new Blob([text], { type }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function backupName() {
  return APP.id + "-sicherung-" + todayKey() + ".json";
}
function markBackup() {
  S.lastBackup = Date.now();
  save();
  CFG.lastDevBackup = Date.now();
  CFG.backupSnooze = 0;
  saveCfg();
}
function backupDue() {
  if (!S.stats.sessions || CFG.autoFile) return false;
  if ((CFG.backupSnooze || 0) > Date.now()) return false;
  return Date.now() - (CFG.lastDevBackup || 0) >= (cloudOn() ? 7 : 1) * DAY;
}
function CAN_SHARE_FILE() {
  try {
    return !!(
      navigator.canShare && navigator.canShare({ files: [new File(["{}"], "x.json", { type: "application/json" })] })
    );
  } catch (e) {
    return false;
  }
}
async function shareBackup() {
  const f = new File([JSON.stringify(S)], backupName(), { type: "application/json" });
  try {
    await navigator.share({ files: [f], title: APP.name + "-Sicherung" });
    markBackup();
    toast("Sicherung gespeichert ✓");
    render();
  } catch (e) {
    if (e && e.name === "AbortError") return;
    downloadBackup(true);
  }
}
/* fallback = nach gescheitertem Teilen: ob der Download wirklich klappt, ist dann unsicher (z. B. iPhone-App vom
   Home-Bildschirm) – die Erinnerung bleibt deshalb stehen */
function downloadBackup(fallback) {
  const txt = JSON.stringify(S);
  try {
    dl(txt, backupName(), "application/json");
    if (!fallback) markBackup();
    toast("Sicherung heruntergeladen ✓");
    if (CUR.tab === "today" && !SESSION) render();
  } catch (e) {
    CUR = { tab: "settings", arg: null };
    render();
    showOut("#out2", txt, "Download nicht möglich – bitte kopieren und sicher ablegen");
  }
}
/* Notfall-Version: die App als EINE Datei (CSS und alle Skripte eingebettet), läuft ohne Internet und ohne GitHub */
async function buildOfflineHTML() {
  const get = async u => {
    const r = await fetch(u, { cache: "no-store" });
    if (!r.ok) throw new Error(u + ": HTTP " + r.status);
    return r.text();
  };
  const base = location.href.split("#")[0].replace(/[^/]*$/, "");
  let html = await get(base + "index.html");
  for (const m of [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)]) {
    const css = await get(base + m[1]);
    html = html.replace(m[0], () => "<style>\n" + css + "\n</style>");
  }
  /* Lektionen einbetten (E-1008-7): sie stehen nicht mehr im Lernstand – ohne sie zeigte die Notfall-Version nach dem
     Einspielen einer Sicherung nur die Grundthemen */
  let lessons = REPO_PACKS;
  try {
    const d = JSON.parse(await get(base + "lektionen/lektionen.json"));
    if (Array.isArray(d) && d.length) lessons = d;
  } catch (e) {}
  html = html.replace(
    /<script src="/,
    () =>
      "<script>window.OFFLINE_LESSONS=" + JSON.stringify(lessons).replace(/</g, "\\u003c") + ';</script>\n<script src="'
  );
  for (const m of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]) {
    const js = (await get(base + m[1])).replace(/<\/script/gi, "<\\/script");
    html = html.replace(m[0], () => "<script>\n" + js + "\n</script>");
  }
  return html;
}
async function downloadOffline() {
  let html;
  try {
    html = await buildOfflineHTML();
  } catch (e) {
    toast("Notfall-Version nicht möglich – bitte online versuchen (" + e.message + ")");
    return;
  }
  try {
    dl(html, APP.id + "-notfall.html", "text/html");
    toast("Notfall-Version heruntergeladen ✓");
  } catch (e) {
    toast("Download nicht möglich");
  }
}
/* K-DA-9 (E-1207-2): aus einer Rohdaten-Datei den besten Stand wählen – „aktuell“ ist nach einem unlesbaren Stand leer.
   Reihenfolge: neuester lesbarer Stand mit Fortschritt (aktuell, gespeicherter Stand), sonst neueste Sicherheitskopie
   mit Fortschritt, sonst wie bisher „aktuell“ */
function rawPick(d) {
  const parse = v => {
      try {
        const o = typeof v === "string" ? JSON.parse(v) : v;
        return o && typeof o === "object" && o.topics && typeof o.topics === "object" ? o : null;
      } catch (e) {
        return null;
      }
    },
    best = list =>
      list
        .map(parse)
        .filter(o => o && hasProgress(o))
        .sort((a, b) => (b.updated || 0) - (a.updated || 0))[0],
    key = APP.id + "-v1";
  return (
    best([d.aktuell, d[key]]) ||
    best(
      Object.keys(d)
        .filter(k => k.startsWith(key + "-vor-"))
        .map(k => d[k])
    ) ||
    JSON.parse(d.aktuell || d[key])
  );
}
function importText(txt) {
  try {
    let d = JSON.parse(txt);
    /* „Rohdaten sichern“-Datei aus der Rettungsansicht: den Stand der App heraussuchen (E-1007-69) */
    if (d && !d.topics && (d.aktuell || d[APP.id + "-v1"])) d = rawPick(d);
    if (ptOn() && isPlacementExport(d)) {
      CUR = { tab: "topics", arg: "pt" };
      render();
      return ptImport(txt);
    }
    if (!d || typeof d !== "object" || !d.topics || typeof d.topics !== "object" || !d.cards)
      throw new Error("ungültig");
    if (!sameApp(d)) throw new Error("Diese Daten gehören zu einer anderen App");
    /* E-1207-40 (A-4): Einspielen ersetzt den Stand – immer zeigen, was ersetzt wird, und bestätigen lassen
       (F7, D-1025-22: ältere Sicherung besonders erwähnen) */
    if (!confirm(importAsk(d))) return;
    replaceState(d, "-vor-import", true);
    CUR = { tab: "today", arg: null };
    render();
    toast("Sicherung eingespielt ✓ – Rückgängig unter " + SET_NAME);
  } catch (e) {
    toast(/anderen App|Gerätespeicher voll/.test(e.message || "") ? e.message : "Das ist keine gültige Sicherung");
  }
}
/* Kurzbeschreibung eines Stands für die Rückfrage beim Einspielen (E-1207-40) */
function stateSummary(o) {
  const n = Object.keys(o.cards || {}).length,
    r = (o.stats && o.stats.sessions) || 0;
  return `${o.updated ? "Stand vom " + fmtDate(o.updated) : "ohne Datum"}, ${n} Karten, ${r} Runden`;
}
function importAsk(d) {
  const older = d.updated && S && S.updated && S.updated - d.updated > DAY;
  return (
    (hasProgress(d)
      ? ""
      : "⚠ Diese Datei enthält keinen Lernfortschritt. Einspielen ersetzt deinen Stand durch einen leeren.\n\n") +
    `Sicherung: ${stateSummary(d)}.\nDein Stand: ${S ? stateSummary(S) : "–"}.\n\n` +
    (older
      ? "Die Sicherung ist älter: Alles, was du danach gelernt hast, wird ersetzt. "
      : "Einspielen ersetzt deinen Stand. ") +
    `Den bisherigen Stand kannst du ${COPY_DAYS} Tage lang unter ${SET_NAME} zurückholen. Einspielen?`
  );
}

/* ---------- Lektionspakete (neue Themen ohne neue App-Version) ---------- */
/* Theorie-HTML aus Lektionen: nur harmlose Elemente und Attribute (Allowlist), nie Scripts, Events oder Links nach außen */
const SAFE_TAGS = new Set([
  "P",
  "H3",
  "H4",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TD",
  "TH",
  "I",
  "B",
  "S",
  "DEL",
  "EM",
  "STRONG",
  "U",
  "SMALL",
  "BR",
  "UL",
  "OL",
  "LI",
  "SPAN",
  "DIV",
  "SUP",
  "SUB",
  "CODE"
]);
function sanitizeHTML(h) {
  const tpl = document.createElement("template");
  tpl.innerHTML = String(h || "");
  const walk = node => {
    [...node.children].forEach(el => {
      if (!SAFE_TAGS.has(el.tagName)) {
        if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|svg|math)$/i.test(el.tagName)) el.remove();
        else {
          walk(el);
          el.replaceWith(...el.childNodes);
        }
        return;
      }
      [...el.attributes].forEach(a => {
        if (!["class", "colspan", "rowspan"].includes(a.name)) el.removeAttribute(a.name);
      });
      walk(el);
    });
  };
  walk(tpl.content);
  return tpl.innerHTML;
}
function validEx(e) {
  return !!(e && typeof e === "object" && FMT[e.t] && FMT[e.t].valid(e));
}
/* Streng: ein einziger fehlerhafter Eintrag macht das ganze Thema ungültig. Nie einzelne Einträge
   herausfiltern – Karten-IDs und Fehler hängen am Index, sonst rutschen sie auf falsche Wörter. */
function validTopic(t) {
  if (!(t && typeof t.id === "string" && /^[\w-]+$/.test(t.id) && t.title && Array.isArray(t.v) && Array.isArray(t.ex)))
    return false;
  /* Texte, die angezeigt werden, müssen Texte sein (E-1008-12) */
  if (typeof t.title !== "string" || ["fi", "lvl", "th"].some(k => t[k] != null && typeof t[k] !== "string"))
    return false;
  return t.ex.length > 0 && t.ex.every(validEx) && t.v.every(w => Array.isArray(w) && w.length >= 2 && w[0] && w[1]);
}
/* Ein Update darf in einem bestehenden Thema nichts entfernen (nur hinten anhängen) */
function packUpdateOk(old, t) {
  return !old || (t.v.length >= old.v.length && t.ex.length >= old.ex.length);
}
function importPack(txt) {
  try {
    const d = JSON.parse(
      String(txt)
        .replace(/```json|```/g, "")
        .trim()
    );
    const list = Array.isArray(d) ? d : d.topics;
    if (!Array.isArray(list) || !list.length) throw 0;
    let n = 0;
    list.forEach(t => {
      if (!validTopic(t) || BASE_TOPICS.some(b => b.id === t.id)) return;
      t.th = sanitizeHTML(t.th);
      t.req = Array.isArray(t.req) ? t.req : [];
      t.fi = t.fi || "";
      t.lvl = t.lvl || "";
      const i = S.packs.findIndex(x => x.id === t.id);
      if (i >= 0 && !packUpdateOk(S.packs[i], t)) return;
      if (i >= 0) S.packs[i] = t;
      else S.packs.push(t);
      n++;
    });
    if (!n) throw 0;
    migrate();
    save();
    CUR = { tab: "topics", arg: null };
    render();
    toast(n + " Themen eingespielt ✓ – dein Fortschritt bleibt erhalten");
  } catch (e) {
    toast("Das ist kein gültiges Lektionspaket");
  }
}

/* Lektionen aus dem Repository (lektionen/lektionen.json) automatisch laden.
   Claude legt neue Themen dort ab – die App übernimmt sie beim Start, der Fortschritt bleibt erhalten. */
async function loadRepoLessons() {
  let d;
  try {
    const r = await fetch("lektionen/lektionen.json", { cache: "no-store" });
    if (!r.ok) return;
    d = await r.json();
  } catch (e) {
    return; /* offline oder abgebrochen: still, die zwischengespeicherten Lektionen gelten weiter */
  }
  /* E-1207-40 (H-3): Fehler beim Übernehmen (Prüfen, migrate, Anzeige) ins Fehlerprotokoll, nicht still verschlucken */
  try {
    const list = Array.isArray(d) ? d : d.topics || [];
    let added = 0,
      updated = 0;
    const bad = [],
      next = [],
      /* bisher bekannte Fassung je Thema (Zwischenspeicher oder – vor E-1008-7 – aus dem Lernstand) */
      known = new Map(TOPICS.map(t => [t.id, t]));
    list.forEach(t => {
      if (!t || BASE_TOPICS.some(b => b.id === t.id)) return;
      t = JSON.parse(JSON.stringify(t));
      const o = known.get(t.id);
      if (!validTopic(t) || (o && !packUpdateOk(o, t))) {
        bad.push(t.id || "?");
        if (o) next.push(JSON.parse(JSON.stringify(o))); /* bisherige Fassung behalten */
        return;
      }
      t.th = sanitizeHTML(t.th);
      t.req = Array.isArray(t.req) ? t.req : [];
      t.fi = t.fi || "";
      t.lvl = t.lvl || "";
      t = slimPack(t);
      if (!o) added++;
      else if (JSON.stringify(o) !== JSON.stringify(t)) updated++;
      next.push(t);
    });
    /* Themen, die (entgegen der Regel) aus der Datei verschwunden sind, nicht verlieren */
    REPO_PACKS.forEach(o => o && !next.some(t => t.id === o.id) && next.push(o));
    const changed = JSON.stringify(next) !== JSON.stringify(REPO_PACKS);
    REPO_PACKS = next;
    if (changed) saveRepoCache();
    const trimmed = trimRepoPacks();
    if (added || updated || trimmed || changed) {
      DICT = null;
      migrate();
      if (added || updated || trimmed) save();
      if (!SESSION) render();
      if (added || updated)
        toast(
          added
            ? `${added} neue${added === 1 ? "s Thema" : " Themen"} von Claude geladen ✓`
            : "Lektionen aktualisiert ✓"
        );
    }
    if (bad.length) {
      console.warn("Fehlerhafte Lektionen übersprungen:", bad);
      if (!added && !updated)
        toast("Lektion " + bad.join(", ") + " ist fehlerhaft und wurde übersprungen – bitte Claude Bescheid geben");
    }
  } catch (e) {
    appErrLog("Lektionen laden", e);
  }
}

/* ---------- Fortschritt ---------- */
function buildReport() {
  const r = S.reports[0];
  let s =
    `${APP.name.toUpperCase()} – Fortschrittsbericht für Claude\nStand: ${new Date().toLocaleString(APP.locale)}\nInhaltspaket: ${TOPICS.length ? `Themen ${TOPICS[0].id}–${TOPICS[TOPICS.length - 1].id}` : "noch keine Themen"}\nApp-Version: ${APP_VERSION || "unbekannt"} | KI: ${aiReady() ? `${(CFG.ai || {}).provider || "–"}, eingestelltes Modell ${(CFG.ai || {}).model || "Standard"}` : "nicht eingerichtet"} | Geräte mit Daten: ${Object.keys(S.usage || {}).length || 1} | Gerätespeicher: ${fmtMio(storeChars())} Mio. Zeichen${storeWarn() ? "\n⚠ " + storeWarn() : ""}${clockWarn() ? "\n⚠ " + clockWarn() : ""}\n\n` +
    progressSummary(true);
  if (r)
    s += `\n\nLETZTE KI-ANALYSE (${new Date(r.d).toLocaleDateString(APP.locale)}): Niveau ${r.level}. ${r.summary}\nSchwächen: ${(r.weaknesses || []).join("; ")}`;
  if (ptOn()) s += "\n\n" + ptReport();
  return (
    s +
    ownReport() +
    practiceReport() +
    weakReport() +
    kindReport() +
    slipReport() +
    editReport() +
    unlearnedReport() +
    exFlagReport() +
    histReport() +
    poolReport() +
    genReportSection() +
    vocAltReportSection() +
    aiReport() +
    appErrReport() +
    usageReport()
  );
}
/* Bericht automatisch in die Cloud (E-1010-6): Claude liest ihn mit einem eigenen Lese-Konto (tools/bericht-holen.mjs)
   und wertet ihn aus wie einen eingefügten Bericht. Tabelle berichte(user_id, tag, text, updated_at), ein Eintrag je
   Tag, höchstens alle 30 Minuten und nur bei geändertem Inhalt; die letzten 30 Tage bleiben. Nur mit Schalter in den
   Einstellungen. Fehler stören weder Lernen noch Sync – der Stand steht in den Einstellungen. */
const REPORT_EVERY = 30 * 60000;
function reportHash(t) {
  let h = 5381;
  const x = t.replace(/^Stand: .*$/m, "");
  for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0;
  return x.length + ":" + h;
}
let REPORT_BUSY = false;
async function reportUpload(force) {
  if (!S.settings.cloudReport || !cloudOn() || !navigator.onLine || REPORT_BUSY) return;
  if (!force && Date.now() - (CFG.reportAt || 0) < REPORT_EVERY) return;
  const text = buildReport(),
    h = reportHash(text);
  if (!force && h === CFG.reportHash) return;
  REPORT_BUSY = true;
  CFG.reportAt = Date.now();
  try {
    const d = todayKey();
    await sbFetch("/rest/v1/berichte?on_conflict=user_id,tag", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ user_id: uid(), tag: d, text, updated_at: new Date().toISOString() })
    });
    if (CFG.reportDelDay !== d) {
      const old = new Date();
      old.setDate(old.getDate() - 30);
      await sbFetch(`/rest/v1/berichte?user_id=eq.${uid()}&tag=lt.${todayKey(old)}`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" }
      });
      CFG.reportDelDay = d;
    }
    CFG.reportHash = h;
    CFG.reportOk = Date.now();
    CFG.reportErr = "";
  } catch (e) {
    CFG.reportErr = String((e && e.message) || e).slice(0, 120);
  } finally {
    REPORT_BUSY = false;
    saveCfg();
  }
}
/* Übungssammlung je gelerntem Thema: Lektion + geprüfte KI-Übungen, wie viele schon gesehen, Langzeit-Check */
function poolReport() {
  const L = learningTopics();
  if (!L.length) return "";
  const lines = L.map(t => {
    const pool = topicPool(t.id, true),
      seen = pool.filter(c => ((S.exLog || {})[exKey(c.src, c.ex)] || {}).n).length,
      gen = pool.filter(c => c.src.ei < 0).length,
      rest = pool.length - topicAvail(t.id);
    return `- ${t.id} ${t.title}: ${t.ex.length} aus der Lektion + ${gen} geprüfte KI-Übungen, ${seen}/${pool.length} schon gesehen, ${rest} ruhen (3× richtig, Zeitraster), zuletzt geübt ${lastPracticed(t.id) ? fmtDate(lastPracticed(t.id)) : "–"}`;
  });
  return `\n\nÜBUNGSSAMMLUNG (Runden wählen daraus aus; nie Gesehenes zuerst):\n${lines.join("\n")}\nLangzeit-Check zuletzt: ${S.longCheck ? fmtDate(S.longCheck) : "noch nie"} · Gemischte Wiederholung zuletzt: ${S.mixDay || "noch nie"}`;
}
function appErrReport() {
  const E = (S.appErr || []).filter(x => x.d >= Date.now() - 30 * DAY);
  return E.length
    ? `\n\nAPP-FEHLER (letzte 30 Tage, ${E.length}):\n${E.slice(0, 20)
        .map(x => `- ${new Date(x.d).toLocaleString(APP.locale)} [${x.dev}] ${x.w}: ${x.m}`)
        .join("\n")}`
    : "\n\nAPP-FEHLER (letzte 30 Tage): keine";
}
function usageReport() {
  const sum = {};
  Object.values(S.usage || {}).forEach(u => Object.entries(u).forEach(([k, n]) => (sum[k] = (sum[k] || 0) + n)));
  const top = Object.entries(sum).sort((a, b) => b[1] - a[1]);
  return top.length
    ? `\n\nNUTZUNG (Antippen je Funktion, alle Geräte): ${top.map(([k, n]) => k + " " + n).join(", ")}`
    : "";
}
const AUDIT_BAD = 8,
  AUDIT_OK = 6;
/* KI-Protokoll für den Bericht: Token-Statistik je Funktion + die gespeicherten Antworten zur Qualitätsprüfung */
function aiReport() {
  const devs = Object.values(S.aiStats || {}),
    agg = {};
  let since = Infinity;
  devs.forEach(dv => {
    since = Math.min(since, dv.since || Infinity);
    for (const k in dv.k) {
      const s = dv.k[k],
        a = agg[k] || (agg[k] = { n: 0, err: 0, i: 0, o: 0, t: 0, ms: 0, m: {}, ek: {} });
      ["n", "err", "i", "o", "t", "ms"].forEach(f => (a[f] += s[f] || 0));
      for (const m in s.m) a.m[m] = (a.m[m] || 0) + s.m[m];
      for (const e in s.ek || {}) a.ek[e] = (a.ek[e] || 0) + s.ek[e];
    }
  });
  const au = S.aiAudit || [];
  if (!Object.keys(agg).length && !au.length) return "\n\nKI-PROTOKOLL: noch keine KI-Anfragen erfasst.";
  const days = Math.max(1, (Date.now() - since) / DAY);
  let s = `\n\nKI-PROTOKOLL (Anbieter: ${(CFG.ai && CFG.ai.provider) || "–"}; erfasst seit ${isFinite(since) ? new Date(since).toLocaleDateString(APP.locale) : "–"}, ${devs.length} Gerät(e))`;
  s += "\nFunktion: Aufrufe (Fehler) | Ø Token ein/aus/Denken | Ø Dauer | Modelle | Token pro Monat (hochgerechnet)";
  let tin = 0,
    tout = 0;
  Object.keys(agg).forEach(k => {
    const a = agg[k],
      n = Math.max(1, a.n);
    tin += a.i;
    tout += a.o + a.t;
    s += `\n- ${AI_KINDS[k] || k}: ${a.n} (${a.err}${
      a.err
        ? ": " +
          Object.entries(a.ek)
            .map(([e, c]) => e + "×" + c)
            .join(",")
        : ""
    }) | ${Math.round(a.i / n)}/${Math.round(a.o / n)}/${Math.round(a.t / n)} | ${(a.ms / n / 1000).toFixed(1)} s | ${
      Object.entries(a.m)
        .map(([m, c]) => m + "×" + c)
        .join(", ") || "–"
    } | ~${Math.round((((a.i + a.o + a.t) / days) * 30) / 1000)}k`;
  });
  s += `\nGesamt hochgerechnet: ~${Math.round(((tin / days) * 30) / 1000)}k Eingabe- und ~${Math.round(((tout / days) * 30) / 1000)}k Ausgabe-Token pro Monat.`;
  /* Qualität je Modell über alle Aufrufe (E-1008-43) – für den Vergleich von Modellen/Anbietern */
  const mq = {};
  devs.forEach(dv =>
    Object.entries(dv.mm || {}).forEach(([m, x]) => {
      const a = mq[m] || (mq[m] = { since: Infinity, n: 0, err: 0, i: 0, o: 0, t: 0, ok: 0, bad: 0, flag: 0 });
      a.since = Math.min(a.since, x.since || Infinity);
      ["n", "err", "i", "o", "t", "ok", "bad", "flag"].forEach(f => (a[f] += x[f] || 0));
    })
  );
  if (Object.keys(mq).length) {
    s += "\nQUALITÄT JE MODELL (alle Aufrufe; Urteile = Prüfungen mit richtig/falsch; ⚑ = als falsch markiert):";
    Object.entries(mq)
      .sort((x, y) => y[1].n - x[1].n)
      .forEach(([m, a]) => {
        const n = Math.max(1, a.n);
        s += `\n- ${m} (seit ${isFinite(a.since) ? new Date(a.since).toLocaleDateString(APP.locale) : "–"}): ${a.n} Aufrufe, ${a.err} Fehler | Urteile ${a.ok} richtig / ${a.bad} falsch | ⚑ ${a.flag} | Ø Token ${Math.round(a.i / n)}/${Math.round(a.o / n)}/${Math.round(a.t / n)}`;
      });
  }
  if (au.length) {
    const fl = au.filter(e => e.flag);
    /* S-1014-13 (Simulation D-1014-24: Bericht ~70.000 Zeichen): je Art nur eine Stichprobe – alle ⚑, die neuesten
       AUDIT_BAD „falsch“-Urteile und AUDIT_OK übrige (darunter „richtig“-Urteile, in denen durchgelassene Fehler stecken
       können); Einträge, auf die andere Abschnitte verweisen, stehen dort mit Text */
    let shown = 0;
    const pick = L => {
      const bad = L.filter(e => !e.flag && e.ok === false).slice(0, AUDIT_BAD),
        rest = L.filter(e => !e.flag && e.ok !== false).slice(0, AUDIT_OK);
      return [...L.filter(e => e.flag), ...bad, ...rest].sort(
        (a, b) => (b.flag ? 1 : 0) - (a.flag ? 1 : 0) || b.d - a.d
      );
    };
    const parts = Object.keys(AI_KINDS).map(k => {
      const all = au.filter(e => e.k === k).sort((a, b) => b.d - a.d),
        L = pick(all);
      shown += L.length;
      return { k, L, n: all.length };
    });
    s += `\n\nKI-ANTWORTEN zur Qualitätsprüfung (Stichprobe ${shown} von ${au.length}${fl.length ? `, darin alle ${fl.length} von ${APP.learner} als falsch markierten ⚑` : ""}):`;
    parts.forEach(({ k, L, n }) => {
      if (!L.length) return;
      s += `\n[${AI_KINDS[k]}${L.length < n ? ` – ${L.length} von ${n}` : ""}]`;
      L.forEach(e => {
        s +=
          `\n${e.flag ? "⚑ " : "- "}${new Date(e.d).toLocaleDateString(APP.locale, { day: "numeric", month: "numeric" })} ${e.m || "?"}: ${e.q}` +
          (e.sol != null ? ` | Lösung: ${e.sol}` : "") +
          (e.u != null ? ` | Antwort: ${e.u}` : "") +
          ` → ${e.r}`;
      });
    });
  }
  return s;
}
/* „Wörter, die oft danebengehen“: beide Richtungen eines Wortes zusammengefasst (statt jedes Wort doppelt) */
function weakWordsByWord() {
  const m = {};
  weakCards().forEach(([id, c]) => {
    const k = id.replace(/-r$/, "");
    (m[k] = m[k] || { id: k, n: 0, dirs: [] }).n += c.lapses || 0;
    m[k].dirs.push(DIRL(id));
  });
  return Object.values(m).sort((a, b) => b.n - a.n);
}
function renderProgress() {
  const r = S.reports[0] && aiBools({ ...S.reports[0] }), // alte Berichte mit Text statt Liste (D-1025-21)
    seen = learnedCardIds().map(id => S.cards[id]),
    weak = weakWordsByWord().slice(0, 10);
  let h = `<h2>Fortschritt</h2><div class="grid2" style="margin-bottom:14px">
  <div class="stat"><b>${streakNow()}</b><span>Tage in Folge</span></div><div class="stat"><b>${masteredTopics()}/${TOPICS.length}</b><span>Themen sicher</span></div>
  <div class="stat"><b>${seen.length}</b><span>Wörter gelernt</span></div><div class="stat"><b>${seen.filter(c => c.interval >= 21).length}</b><span>Wörter langfristig sicher</span></div></div>`;
  h += statsCardHTML() + myWeakCardHTML() + histCardHTML() + placementProgressCard();
  h += `<div class="card" id="globalbox">`;
  if (r)
    h += `<div class="label">Analyse von ${APP.teacher} · ${fmtDate(r.d)}</div>${flagLink(r.aid)}<p><span class="level">${esc(r.level)}</span>${esc(r.summary)}</p>${(r.strengths || []).length ? `<h3>Das sitzt</h3><ul>${r.strengths.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${(r.weaknesses || []).length ? `<h3>Daran arbeiten wir</h3><ul>${r.weaknesses.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${(r.tips || []).length ? `<h3>Tipps</h3><ul>${r.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${
      r.skills && ["lesen", "schreiben", "dialog"].some(k => r.skills[k])
        ? `<h3>Fertigkeiten</h3><ul>${[
            ["lesen", "Lesen"],
            ["schreiben", "Schreiben"],
            ["dialog", "Gespräch"]
          ]
            .filter(([k]) => r.skills[k])
            .map(([k, l]) => `<li><b>${l}:</b> ${esc(r.skills[k])}</li>`)
            .join("")}</ul>`
        : ""
    }`;
  else
    h += `<div class="label">Analyse von ${APP.teacher}</div><p class="muted">Nach ein paar Übungsrunden analysiert ${APP.teacher} automatisch dein Niveau, deine Fehlermuster und passt den Plan an.</p>`;
  h += `<div class="btnrow"><button class="btn ghost" data-act="global">Jetzt analysieren</button></div></div>`;
  /* E-1202-4/E-1203-9: neue Übungen schreibt nur Claude, solange die Einstellung aus ist (aiGenOn) */
  if (!aiGenOn())
    h += `<div class="card"><div class="label">Neue Übungen</div><p class="muted">Neue Übungen schreibt Claude aus deinen Berichten (${SET_NAME} → Bericht für Claude) – passend zu deinen Fehlern und geprüft mit Wörterbüchern. Die App erzeugt keine eigenen (umstellen: ${SET_NAME}).</p></div>`;
  else {
    const b = basicsStatus();
    h += `<div class="card"><div class="label">Neue Übungen von ${APP.teacher}</div>${
      genUnlocked()
        ? `<p>✓ Freigeschaltet am ${fmtDate(S.genUnlock.d)}. ${esc(S.genUnlock.reason || "")}</p><p class="muted">${APP.teacher} schreibt laufend neue Übungen (etwa einmal am Tag, auf der Themenseite auch auf Wunsch). Nach Claudes Prüfung kommen sie zufällig in deine Runden.</p>`
        : `${
            genSolidTopics().length
              ? `<p>✓ Schon frei für die Themen, die sitzen (zuletzt ≥ 80 % und gefestigt) oder noch unsicher sind (unter 80 %, dann gezielt zu deinen Fehlern – D-1014-48): ${genSolidTopics()
                  .map(t => esc(t.title))
                  .join(
                    ", "
                  )}. ${APP.teacher} schreibt dafür etwa einmal am Tag neue Übungen; nach Claudes Prüfung kommen sie in deine Runden (S-1013-48).</p>`
              : ""
          }<p class="muted">Für alle Themen auf einmal: frei erzeugte Übungen kommen, wenn die Grundlagen gefestigt sind: alle ${b.total} Grundlagen-Themen zuletzt mit ≥ 80 % und gefestigt (zweimal wiederholt oder oft richtig in gemischten Runden) – <b>und</b> ${APP.teacher}s Analyse bestätigt das.</p><div class="bar"><i style="width:${Math.round((b.solid / b.total) * 100)}%"></i></div><p class="muted" style="margin-top:6px">${b.solid} von ${b.total} Grundlagen-Themen gefestigt${b.ok ? " – die nächste Analyse entscheidet." : ""}</p>`
    }</div>`;
  }
  h += `<div class="card"><div class="label">Themen im Überblick</div>${TOPICS.map(t => {
    const s = S.topics[t.id];
    return `<div class="row"><div style="flex:1;min-width:0"><b>${esc(t.title)}</b><small>${s.status === "learning" ? `Zuletzt ${pct(s.last)} · nächste Wiederholung ${relDays(topicDue(t.id))}${weakPlanText(t.id) ? " – wegen Schwäche vorgezogen" : s.ai && s.ai.reason ? ` – ${esc(s.ai.reason)}` : ""}` : s.status === "new" ? "Bereit zum Lernen" : "Noch gesperrt"}</small>${s.last != null ? `<div class="bar"><i style="width:${Math.round(s.last * 100)}%"></i></div>` : ""}</div></div>`;
  }).join("")}</div>`;
  if (weak.length)
    h += `<div class="card"><div class="label">Wörter, die oft danebengehen</div>${weak
      .map(x => {
        const w = cardWord(x.id);
        return `<div class="vrow"><span class="w">${esc(w[0])}</span><span class="d">${esc(w[1])}</span><span class="st lernt">${x.n}× vergessen${x.dirs.length > 1 ? " (beide Richtungen)" : " · " + x.dirs[0]}</span></div>`;
      })
      .join("")}</div>`;
  h += `<p class="muted" style="margin:4px 0 0">„Themen sicher“ = letztes Ergebnis mindestens 80 %. Bericht für Claude, Sicherung und alle Einstellungen findest du unter <a href="#" data-act="tab" data-id="settings">${SET_NAME}</a>.</p>`;
  app().innerHTML = h;
}
/* Einstellungen (Zahnrad oben rechts): Bericht, Lektionen, Cloud & KI, Sicherung, Lernplan-Einstellungen */
function renderSettings() {
  let h = `<h2>Einstellungen</h2>`;
  h += `<div class="card"><div class="label">Mit Claude teilen</div><p class="muted">Kopiere den Bericht und füge ihn im Chat mit Claude (Code) ein. Claude wertet ihn aus und legt passende neue Lektionen ab – beim nächsten Öffnen sind sie in der App.</p><div class="btnrow"><button class="btn" data-act="report">Bericht für Claude</button></div><div id="out"></div></div>`;
  h += `<details class="card fold"><summary><b>Lektionspaket als Text einspielen</b><small class="muted"> · selten nötig</small></summary><p class="muted">Neue Themen legt Claude direkt im Repository ab – die App lädt sie beim Start automatisch. Falls du ein Lektionspaket als Text bekommst, kannst du es hier einfügen. Dein Fortschritt bleibt immer vollständig erhalten.${S.packs.length ? ` Bisher eingespielt: ${S.packs.length} Themen.` : ""}</p><textarea class="out" id="packta" placeholder="Lektionspaket hier einfügen"></textarea><div class="btnrow"><button class="btn ghost" data-act="importpack">Lektionen einspielen</button></div></details>`;
  h += `<div class="card"><div class="label">Daten & Einstellungen</div>
  <p class="muted">${cloudOn() ? `Angemeldet als <b>${esc(CFG.session.user.email || "")}</b>. Jede Antwort wird sofort auf diesem Gerät und in der Cloud gespeichert. Die Cloud hebt zusätzlich die letzten 30 Tagesstände auf.` : "Derzeit nur auf diesem Gerät gespeichert. Verbinde die Cloud, damit dein Fortschritt sicher ist und auf allen Geräten gleich bleibt."}</p>
  <div class="btnrow"><button class="btn ghost" data-act="setup">Cloud & KI einrichten</button>${cloudOn() ? `<button class="btn ghost" data-act="snaps">Älteren Stand laden</button>` : ""}</div><div id="snaplist"></div>
  ${HAS_FSA ? `<div class="setrow"><span>Automatische Sicherungsdatei (PC)${CFG.autoFile ? `<small style="display:block">aktiv${CFG.autoFileName ? " · " + esc(CFG.autoFileName) : ""}${CFG.lastFileWrite ? " · zuletzt " + fmtDate(CFG.lastFileWrite) : ""}</small>` : ""}</span>${CFG.autoFile ? `<span style="display:flex;gap:6px;flex-shrink:0"><button class="btn sm ghost" data-act="autofilechange">Ändern</button><button class="btn sm ghost" data-act="autofileoff">Aus</button></span>` : `<button class="btn sm ghost" data-act="autofile">Einrichten</button>`}</div>` : ""}
  <div class="setrow"><span>KI-Anbieter<small style="display:block">${aiReady() ? esc((CFG.ai.provider === "gemini" ? "Gemini" : "anderer Anbieter") + (CFG.ai.model ? " · " + CFG.ai.model : "")) : "nicht eingerichtet"}</small></span><button class="btn sm ghost" data-act="aidiag">Verbindung prüfen</button></div><div id="aidiagbox"></div>
  <div class="setrow"><span>Neue Wörter pro Tag</span><select id="newper" class="inp" style="width:auto">${[5, 10, 15, 20, 30, 40, 50].map(n => `<option ${n === S.settings.newCardsPerDay ? "selected" : ""}>${n}</option>`).join("")}</select></div>
  <div class="setrow"><span>Zusätzliche Vokabeln pro Runde<small style="display:block">„Zusätzlich Vokabeln lernen“ auf Heute</small></span><select id="extranum" class="inp" style="width:auto">${[5, 10, 15, 20, 30, 40, 50].map(n => `<option ${n === S.settings.extraCards ? "selected" : ""}>${n}</option>`).join("")}</select></div>
  <div class="setrow"><span>Wiederholungen pro Tag (höchstens)<small style="display:block">nach Pausen wird der Rückstand verteilt</small></span><select id="maxrev" class="inp" style="width:auto">${[50, 100, 150, 200, 300, 0].map(n => `<option value="${n}" ${n === (S.settings.maxReviews ?? 150) ? "selected" : ""}>${n || "ohne Limit"}</option>`).join("")}</select></div>
  <div class="setrow"><span>Themen-Wiederholungen pro Tag</span><select id="revtop" class="inp" style="width:auto">${[1, 2, 3, 4, 0].map(n => `<option value="${n}" ${n === (S.settings.topicReviewsPerDay ?? 2) ? "selected" : ""}>${n || "alle"}</option>`).join("")}</select></div>
  <div class="setrow"><span>Neue Themen pro Tag</span><select id="newtop" class="inp" style="width:auto">${[1, 2, 3].map(n => `<option ${n === S.settings.newTopicsPerDay ? "selected" : ""}>${n}</option>`).join("")}</select></div>
  <div class="setrow"><span>${esc(APP.teacherRole || "KI-Lehrkraft")} ${APP.teacher}</span><button class="btn sm ${S.settings.ai ? "" : "ghost"}" data-act="toggleai">${S.settings.ai ? "An" : "Aus"}</button></div>
  <div class="setrow"><span>Neue Übungen von ${APP.teacher}<small style="display:block">An: ${APP.teacher} schreibt zusätzlich eigene Übungen, sobald ein Thema sitzt; geübt erst nach Claudes Prüfung. Aus: neue Übungen nur von Claude aus deinen Berichten</small></span><button class="btn sm ${aiGenOn() ? "" : "ghost"}" data-act="toggleaigen">${aiGenOn() ? "An" : "Aus"}</button></div>
  ${WEAK_TAGS ? `<div class="setrow"><span>Schwächen vorziehen<small style="display:block">Themen, zu denen ${APP.teacher} in freien Antworten wiederholt Fehler findet, kommen früher dran</small></span><button class="btn sm ${weakPlanOn() ? "" : "ghost"}" data-act="toggleweak">${weakPlanOn() ? "An" : "Aus"}</button></div>` : ""}
  <div class="setrow"><span>Nachtmodus</span><span style="display:flex;gap:6px">${[
    ["auto", "Auto"],
    ["light", "Hell"],
    ["dark", "Dunkel"]
  ]
    .map(
      ([k, l]) =>
        `<button class="btn sm ${S.settings.theme === k ? "" : "ghost"}" data-act="theme" data-id="${k}">${l}</button>`
    )
    .join("")}</span></div>
  <div class="setrow"><span>Prüfmodus (nur dieses Gerät)<small style="display:block">alle Themen mit Theorie, Wörtern und Übungen samt Lösungen ansehen – ändert keinen Lernstand</small></span><button class="btn sm ${CFG.pruef ? "" : "ghost"}" data-act="togglepruef">${CFG.pruef ? "An" : "Aus"}</button></div>
  ${cloudOn() ? `<div class="setrow"><span>Bericht für Claude automatisch in die Cloud<small style="display:block">${S.settings.cloudReport ? (CFG.reportErr ? "Fehler: " + esc(CFG.reportErr) : CFG.reportOk ? "zuletzt " + new Date(CFG.reportOk).toLocaleString(APP.locale, { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "noch nicht hochgeladen") : "Claude holt ihn selbst ab und wertet ihn aus"}</small></span><button class="btn sm ${S.settings.cloudReport ? "" : "ghost"}" data-act="togglereport">${S.settings.cloudReport ? "An" : "Aus"}</button></div>` : ""}
  <div class="setrow"><span>Automatisch vorlesen</span><button class="btn sm ${S.settings.autoplay ? "" : "ghost"}" data-act="toggleauto">${S.settings.autoplay ? "An" : "Aus"}</button></div>
  <div class="setrow"><span>Langsam vorlesen</span><button class="btn sm ${S.settings.slow ? "" : "ghost"}" data-act="toggleslow">${S.settings.slow ? "An" : "Aus"}</button></div>
  <div class="setrow"><span>${ucFirst(APP.target.adj)}e Stimme</span><span style="display:flex;align-items:center;gap:6px">${
    targetVoices().length > 1
      ? `<select id="voicesel" class="inp" style="width:auto;max-width:190px" aria-label="Stimme wählen">${targetVoices()
          .map(
            v =>
              `<option value="${esc(v.voiceURI)}" ${FI_VOICE && v.voiceURI === FI_VOICE.voiceURI ? "selected" : ""}>${esc(v.name)}</option>`
          )
          .join("")}</select>`
      : `<small>${voiceStatus()}</small>`
  }${spk(APP.target.sample)}</span></div>
  ${HAS_TTS && !FI_VOICE ? `<p class="muted">Dein Gerät hat noch keine ${APP.target.adj}e Stimme. So installierst du sie (die Menüs heißen je nach Version leicht anders): <b>iPhone</b> Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → ${APP.target.name}. <b>Android</b> Einstellungen → Text-in-Sprache → Sprachdaten installieren → ${APP.target.name}. <b>Windows</b> Einstellungen → Zeit und Sprache → Sprache → ${APP.target.name} hinzufügen (mit Sprachausgabe). <b>Mac</b> Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimme verwalten → ${APP.target.name}. Danach die App neu laden.</p>` : ""}
  ${storeWarn() ? `<p class="muted">⚠ ${esc(storeWarn())} Bitte eine Sicherung herunterladen und Claude Bescheid geben.</p>` : ""}
  ${clockWarn() ? `<p class="muted">⚠ ${esc(clockWarn())}</p>` : ""}
  <div class="btnrow"><button class="btn" data-act="download">Sicherung herunterladen</button><button class="btn ghost" data-act="offline">Notfall-Version herunterladen</button></div>
  <div class="btnrow"><button class="btn ghost" data-act="export">Backup kopieren</button><button class="btn ghost" data-act="importopen">Sicherung einspielen</button></div>
  <div id="out2"></div>
  ${resetUndoHTML()}${importUndoHTML()}${!hasProgress(S) && deletedCopy() ? `<div class="card" style="border:2px solid var(--kuusi);margin-top:12px"><b>Gelöschter Stand vorhanden</b><p class="muted">Vom Löschen ist noch eine Kopie auf diesem Gerät.</p><div class="btnrow"><button class="btn" data-act="undodelete">Gelöschten Stand wiederherstellen</button></div></div>` : ""}
  <div id="delbox"><div class="btnrow"><button class="btn danger" data-act="reset">Fortschritt löschen</button></div></div></div>`;
  app().innerHTML = h;
}
function showOut(target, text, title) {
  $(target).innerHTML =
    `<p style="margin-top:14px"><b>${esc(title)}</b><small style="display:block">${text.split("\n").length} Zeilen · ${text.length.toLocaleString(APP.locale)} Zeichen</small></p><textarea class="out" id="outta" readonly>${esc(text)}</textarea><div class="btnrow"><button class="btn sm" data-act="copy">Kopieren</button></div>`;
  const ta = $("#outta");
  if (ta && ta.scrollIntoView) ta.scrollIntoView({ behavior: "smooth", block: "center" });
}
async function copyOut() {
  const ta = $("#outta");
  try {
    await navigator.clipboard.writeText(ta.value);
    toast(`Kopiert ✓ (${ta.value.length.toLocaleString(APP.locale)} Zeichen) – jetzt im Chat einfügen`);
  } catch (e) {
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      toast("Kopiert ✓");
    } catch (e2) {
      toast("Bitte Text markieren und manuell kopieren");
    }
  }
}
