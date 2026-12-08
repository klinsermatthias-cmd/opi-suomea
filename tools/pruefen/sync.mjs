/* Prüfskript – sync.mjs (S-1008-102): Teil 5 – Cloud-Sync mit zwei Geräten gegen die nachgebaute Supabase, Schließen der App, Löschen/Wiederherstellen,
   hängende Cloud, zwei Tabs, kaputter Speicher, Startfehler.
   Aufgerufen von tools/pruefen.mjs; gemeinsame Werte und Ergebnisse früherer Teile stehen im Objekt P. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import vm from "node:vm";
import { execSync, execFile } from "node:child_process";
import { createRequire } from "node:module";

export default async function sync(P) {
  const { ok, fail, db, URL0, device, r } = P;
  /* ---------- 5. Cloud-Sync mit zwei Geräten ---------- */
  const cfg = { setupDone: true, sbUrl: URL0 + "sb", sbKey: "k", session: { access_token: "t", refresh_token: "r", expires_at: Date.now() + 36e5, user: { id: "u1" } } };
  const a = await device(cfg), b = await device(cfg);
  const mark = (p, id) => p.evaluate(async id => { S.cards[id] = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); await pushCloud(); }, id);
  const cloudCards = () => Object.keys((db.progress.get("u1") || { data: { cards: {} } }).data.cards);
  await a.evaluate(() => pullCloud()); await b.evaluate(() => pullCloud());
  await mark(a, "syncA");
  await mark(b, "syncB"); // B kennt A's Stand noch nicht → muss zusammenführen statt überschreiben
  const c1 = cloudCards();
  if (c1.includes("syncA") && c1.includes("syncB")) ok("Sync: zwei Geräte – nichts überschrieben"); else fail("Sync: Änderung eines Geräts ging verloren " + JSON.stringify(c1));
  const bHas = await b.evaluate(() => !!S.cards.syncA);
  if (!bHas) fail("Sync: Gerät B hat den Stand von A nicht übernommen");
  await a.evaluate(() => pullCloud());
  if (!(await a.evaluate(() => !!S.cards.syncB))) fail("Sync: Gerät A hat den Stand von B nicht geholt");
  // Während einer Übung wird nicht zusammengeführt, danach schon
  await a.evaluate(() => { SESSION = { kind: "vocab", queue: [] }; });
  await mark(b, "syncB2"); await mark(a, "syncA2");
  if (cloudCards().includes("syncA2")) fail("Sync: Konflikt während einer Übung hätte warten müssen");
  await a.evaluate(async () => { SESSION = null; await pushCloud(); });
  const c2 = cloudCards();
  if (c2.includes("syncA2") && c2.includes("syncB2")) ok("Sync: Konflikt während einer Übung wird danach zusammengeführt"); else fail("Sync nach Übung: " + JSON.stringify(c2));
  // E-1007-82: während einer Runde 30 s Frist, nach dem Rundenende innerhalb von ~1 s hochladen
  { await a.evaluate(async () => { await pullCloud(); await pushCloud(); }); await a.waitForTimeout(1500);
    await a.evaluate(() => { SESSION = { kind: "vocab", queue: [] }; S.cards.syncEnd = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); });
    await a.waitForTimeout(1800);
    if (cloudCards().includes("syncEnd")) fail("Sync: während einer Runde sofort hochgeladen (30-s-Frist wirkungslos)");
    await a.evaluate(() => { SESSION = null; });
    await a.waitForTimeout(2500);
    if (cloudCards().includes("syncEnd")) ok("Sync: nach dem Rundenende innerhalb von ~2 s hochgeladen (E-1007-82)"); else fail("Sync: Rundenende wartet auf die 30-s-Frist (E-1007-82)"); }
  // Ausweichweg: Cloud lehnt den Vergleich ab → trotzdem nichts überschreiben
  db.noCas = true;
  await mark(a, "syncA3"); await mark(b, "syncB3");
  const c3 = cloudCards();
  if (c3.includes("syncA3") && c3.includes("syncB3")) ok("Sync-Ausweichweg: nichts überschrieben"); else fail("Sync-Ausweichweg: " + JSON.stringify(c3));
  /* a und b nutzen danach den Ausweichweg (NO_CAS, CFG.noCas, K-DA-4) und würden beim Holen sonst immer zusammenführen – die
     folgenden Prüfungen gelten dem normalen Weg, der Ausweichweg hat unten eine eigene Prüfung (K-DA-4) */
  for (const p of [a, b]) await p.evaluate(() => { NO_CAS = false; delete CFG.noCas; saveCfg(); });
  // E-1010-3: Cloud speichert Mikrosekunden – Vergleich muss trotzdem passen, kein „Sync-Konflikt“
  db.noCas = false;
  { db.micro = true;
    const row = db.progress.get("u1"); if (row) row.us = 789;
    /* frische Geräte: a und b nutzen nach dem Ausweichweg-Test keinen Vergleich mehr (NO_CAS) */
    const c = await device(cfg), d = await device(cfg);
    await c.evaluate(() => pullCloud()); await d.evaluate(() => pullCloud());
    await c.waitForTimeout(500); await d.waitForTimeout(500); // Start-Abgleich der frischen Geräte abwarten
    await mark(c, "syncUsA"); await mark(d, "syncUsB"); await mark(c, "syncUsA2");
    /* Hochladen kann hinter einem noch laufenden Abgleich warten (PUSH_AGAIN) – bis zu 5 s auf die Cloud warten */
    for (let i = 0; i < 25 && !["syncUsA", "syncUsB", "syncUsA2"].every(k => cloudCards().includes(k)); i++) await c.waitForTimeout(200);
    const cu = cloudCards(), errs = await c.evaluate(() => (S.appErr || []).filter(e => /Sync-Konflikt/.test(e.m)).length + (document.querySelector("#sync") || {}).textContent);
    const ms = await c.evaluate(() => typeof pgMs === "function" && pgMs("2026-10-10T15:35:07.123456+00:00") === Date.parse("2026-10-10T15:35:07.123Z"));
    if (cu.includes("syncUsA") && cu.includes("syncUsB") && cu.includes("syncUsA2") && /^0/.test(errs) && !/Sync-Fehler/.test(errs) && ms)
      ok("Sync: Zeitstempel mit Mikrosekunden – Vergleich passt, kein Sync-Konflikt (E-1010-3)");
    else fail("Sync mit Mikrosekunden-Zeitstempel: " + JSON.stringify({ cu: cu.filter(x => x.startsWith("syncUs")), errs, ms }));
    db.micro = false; const r2 = db.progress.get("u1"); if (r2) r2.us = 0;
    await c.context().close(); await d.context().close(); }
  // E-1010-4: Cloud übernimmt Änderungen still nicht (PATCH ohne Wirkung) – Ausweichweg, Grund im Fehlerprotokoll
  { db.casSilent = true;
    const c = await device(cfg);
    await c.evaluate(() => pullCloud()); await c.waitForTimeout(500);
    await mark(c, "syncSilent");
    for (let i = 0; i < 25 && !cloudCards().includes("syncSilent"); i++) await c.waitForTimeout(200);
    const info = await c.evaluate(() => ({ e: (S.appErr || []).map(x => x.m).join(" | "), st: (document.querySelector("#sync") || {}).textContent }));
    if (cloudCards().includes("syncSilent") && /Vergleich wirkungslos \(Zeile gefunden\)/.test(info.e) && !/Sync-Konflikt/.test(info.e) && !/Sync-Fehler/.test(info.st))
      ok("Sync: Cloud übernimmt Änderungen still nicht – Ausweichweg, Grund im Fehlerprotokoll (E-1010-4)");
    else fail("Sync bei still abgelehnter Änderung: " + JSON.stringify({ cloud: cloudCards().includes("syncSilent"), ...info }));
    db.casSilent = false; await c.context().close(); }
  // K-DA-4 (E-1207-2): Ausweichweg nicht atomar – ein gleichzeitiger POST eines anderen Geräts geht nicht verloren,
  // und nach dem Ausweichweg führt das Holen zusammen, statt den eigenen (als gesendet geltenden) Stand zu ersetzen
  { db.noCas = true;
    const c = await device(cfg);
    await c.evaluate(() => pullCloud()); await c.waitForTimeout(500);
    const card = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: 1 };
    db.afterPost = (prev, row) => { const d = JSON.parse(JSON.stringify(prev.data)); d.cards.racB = card; d.updated = (row.data.updated || 0) + 1000; row.data = d; row.at = d.updated; };
    await mark(c, "racA");
    for (let i = 0; i < 15 && !(cloudCards().includes("racA") && cloudCards().includes("racB")); i++) await c.waitForTimeout(200);
    const c1 = cloudCards();
    await c.waitForTimeout(300);
    const row = db.progress.get("u1"), d = JSON.parse(JSON.stringify(row.data));
    delete d.cards.racA; d.cards.racC = card; d.updated = Date.now() + 5000; row.data = d; row.at = d.updated;
    /* danach sofort schließen: der Upload beim Schließen darf den eben eingearbeiteten Cloud-Stand nicht erneut als neu
       ansehen (dann wartete er aufs Zusammenführen und lüde nichts hoch) */
    const got = await c.evaluate(async () => { await pullCloud(); clearTimeout(PUSH_TIMER); PUSH_TIMER = null; await pushCloud(true); return { a: !!S.cards.racA, c: !!S.cards.racC }; });
    got.up = cloudCards().includes("racA") && cloudCards().includes("racC");
    if (c1.includes("racA") && c1.includes("racB") && got.a && got.c && got.up) ok("K-DA-4: Ausweichweg – gleichzeitiges Speichern verliert nichts, Holen führt zusammen (E-1207-2)");
    else fail("K-DA-4: " + JSON.stringify({ cloud: c1.filter(x => x.startsWith("rac")), ...got }));
    /* Upload nach dem Zusammenführen abwarten – sonst landet er erst während des nächsten Tests */
    for (let i = 0; i < 25 && (await c.evaluate(() => PUSHING || DIRTY)); i++) await c.waitForTimeout(200);
    db.afterPost = null; db.noCas = false; await c.context().close(); }
  // K-DA-11 (E-1207-2): Cloud-Zeile der anderen App – nichts übernehmen, nichts überschreiben, klarer Hinweis; erste Verbindung bricht ab
  { const keep = db.progress.get("u1"), at = Date.now() + 6e4;
    const fremd = { v: 1, app: "andere-app", updated: at, topics: {}, cards: { fremd1: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: 1 } }, stats: { sessions: 3 } };
    db.progress.set("u1", { data: fremd, at, us: 0 });
    const c = await device(cfg);
    await c.evaluate(() => pullCloud()); await c.waitForTimeout(300);
    await mark(c, "ownX"); await c.waitForTimeout(300);
    const cl = db.progress.get("u1").data;
    const info = await c.evaluate(async () => {
      let fl = "";
      try { await firstLink(); } catch (e) { fl = e.message; }
      return { st: (document.querySelector("#sync") || {}).textContent, own: !!S.cards.ownX, app: S.app === APP.id, fremd: !!S.cards.fremd1, fl };
    });
    if (cl.app === "andere-app" && !cl.cards.ownX && info.own && info.app && !info.fremd && /anderen App/.test(info.st) && /anderen App/.test(info.fl))
      ok("K-DA-11: Cloud der anderen App – nichts übernommen oder überschrieben, klarer Hinweis (E-1207-2)");
    else fail("K-DA-11: " + JSON.stringify({ cloudApp: cl.app, cloudOwn: !!cl.cards.ownX, ...info }));
    db.progress.set("u1", keep); await c.context().close(); }
  // S-1012-121: Uhr von Gerät A geht 5 min vor – B darf seinen ungesendeten Stand nach einem Neustart nicht verlieren
  { const c = await device(cfg), d = await device(cfg);
    await c.evaluate(() => { const n = Date.now; Date.now = () => n() + 3e5; });
    await c.evaluate(() => pullCloud()); await d.evaluate(() => pullCloud()); await c.waitForTimeout(500);
    await mark(c, "skewA1"); await d.evaluate(() => pullCloud());
    await d.evaluate(() => { S.cards.skewB1 = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); clearTimeout(PUSH_TIMER); PUSH_TIMER = null; DIRTY = false; });
    await mark(c, "skewA2"); await d.evaluate(() => pullCloud());
    const st = await d.evaluate(() => ({ B1: !!S.cards.skewB1, A2: !!S.cards.skewA2 }));
    if (st.B1 && st.A2) ok("Sync: Uhr eines Geräts geht vor – ungesendeter Stand wird zusammengeführt, nicht ersetzt (S-1012-121)");
    else fail("Sync mit Uhrenabweichung: " + JSON.stringify(st));
    await c.context().close(); await d.context().close(); }
  // E-1010-6: Bericht für Claude automatisch in die Cloud – nur mit Schalter, höchstens alle 30 min, Leseskript
  { db.berichte.clear();
    const c = await device(cfg);
    await c.evaluate(async () => { await pullCloud(); S.settings.cloudReport = false; S.cards.repOff = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); await pushCloud(); });
    await c.waitForTimeout(300);
    const off = db.berichte.size;
    const btn = await c.evaluate(() => { CUR = { tab: "settings", arg: null }; render(); return !!document.querySelector('[data-act="togglereport"]'); });
    await c.evaluate(async () => { A.togglereport(); await new Promise(r => setTimeout(r, 400)); });
    const on = [...db.berichte.values()];
    await c.evaluate(async () => { S.cards.repOn = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); await pushCloud(); await reportUpload(); });
    const again = [...db.berichte.values()].reduce((n, v) => n + v.n, 0);
    let out = "", list = "", nokey = "";
    const envR = { ...process.env, OPI_SB_URL: URL0 + "sb", OPI_SB_KEY: "sb_publishable_test_0123456789", OPI_BERICHT_EMAIL: "leser@test", OPI_BERICHT_PASSWORT: "pw" };
    /* asynchron: das Skript fragt die nachgebaute Cloud in diesem Prozess – execSync würde sie blockieren */
    const run = (args, env) => new Promise(res => execFile("node", ["tools/bericht-holen.mjs", ...args], { env, encoding: "utf8", timeout: 20000 }, (e, so, se) => res({ e, so: so || "", se: se || "" })));
    { const r1 = await run([], envR), r2 = await run(["--liste"], envR); out = r1.e ? "Fehler: " + r1.se : r1.so; list = r2.so; }
    nokey = (await run([], { ...process.env, OPI_SB_URL: "", OPI_SB_KEY: "" })).se;
    /* vertauschte Felder: Abbruch mit Hinweis, ohne den Wert auszugeben */
    const swap = (await run([], { ...envR, OPI_SB_URL: "sb_publishable_geheim_123456", OPI_SB_KEY: "abc" })).se;
    const swapBad = !/Felder vertauscht/.test(swap) || /geheim/.test(swap) ? swap.slice(0, 120) || "keine Meldung" : "";
    const shown = await c.evaluate(() => { render(); return (document.querySelector('[data-act="togglereport"]') || {}).closest ? document.querySelector('[data-act="togglereport"]').closest(".setrow").textContent : ""; });
    if (off === 0 && btn && on.length === 1 && /Fortschrittsbericht für Claude/.test(on[0].text) && !/sbKey|refresh_token|access_token/.test(on[0].text) && again === 1 &&
        /# Bericht vom \d{4}-\d\d-\d\d/.test(out) && /Fortschrittsbericht für Claude/.test(out) && /\d{4}-\d\d-\d\d/.test(list) && /Fehlende Umgebungsvariablen: OPI_SB_URL, OPI_SB_KEY/.test(nokey) && /zuletzt/.test(shown) && !swapBad)
      ok("Bericht für Claude in der Cloud: nur mit Schalter, höchstens alle 30 min, Leseskript (E-1010-6)");
    else fail("Bericht für Claude in der Cloud: " + JSON.stringify({ off, btn, on: on.length, again, out: out.slice(0, 120), list: list.slice(0, 60), nokey: nokey.slice(0, 80), shown: shown.slice(0, 80), swapBad }));
    db.berichte.clear(); await c.context().close(); }
  // Großer Stand (> 64 KB) beim Schließen der App
  await b.evaluate(() => pullCloud());
  await b.evaluate(async () => { S.gloss = S.gloss || {}; for (let i = 0; i < 3000; i++) S.gloss["w" + i] = { de: "x".repeat(20) }; S.cards.syncBig = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; S.updated = Date.now(); writeLocal(); DIRTY = true; await pushCloud(true); });
  if (cloudCards().includes("syncBig")) ok("Sync beim Schließen auch bei großem Stand"); else fail("Sync beim Schließen: großer Stand nicht hochgeladen");
  // Löschen und Wiederherstellen über die Cloud auf zwei Geräten
  { await a.evaluate(() => pullCloud()); await b.evaluate(() => pullCloud());
    const before = await a.evaluate(() => Object.keys(S.cards).length);
    await a.evaluate(async () => { safeCopy("-vor-loeschen", S); S = defaultState(); S.wiped = Date.now(); /* wie doDelete */ migrate(); save(); clearTimeout(PUSH_TIMER); await pushCloud(); });
    await b.evaluate(() => pullCloud());
    const bEmpty = await b.evaluate(() => Object.keys(S.cards).length === 0);
    await a.evaluate(async () => { undoDelete(); clearTimeout(PUSH_TIMER); await pushCloud(); });
    await b.evaluate(() => pullCloud());
    const bBack = await b.evaluate(() => Object.keys(S.cards).length);
    if (bEmpty && bBack === before && cloudCards().length === before) ok("Löschen und Wiederherstellen kommen über die Cloud auf dem zweiten Gerät an");
    else fail(`Cloud-Wiederherstellung: zweites Gerät leer=${bEmpty}, danach ${bBack}/${before} Karten, Cloud ${cloudCards().length}`); }
  // Cloud hängt: App startet trotzdem sofort, Sync blockiert nicht dauerhaft
  db.hang = true;
  const t0 = Date.now(); const h = await device(cfg); const dt = Date.now() - t0;
  if (dt < 1400) ok(`Start bei hängender Cloud ohne Warten (${dt} ms)`); else fail(`Start wartet auf die Cloud (${dt} ms)`);
  await h.evaluate(async () => { S.cards.syncHang = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); clearTimeout(PUSH_TIMER); await pushCloud(); });
  db.hang = false;
  await h.evaluate(async () => { DIRTY = true; await pushCloud(); });
  if (cloudCards().includes("syncHang")) ok("Sync erholt sich nach hängender Verbindung"); else fail("Sync bleibt nach hängender Verbindung blockiert");
  [...a.errs, ...b.errs, ...h.errs].forEach(e => fail("JS-Fehler beim Sync: " + e));

  // Zwei Tabs auf demselben Gerät (ohne Cloud): kein Tab überschreibt den anderen
  const t1 = await device({ setupDone: true }), t2 = await device(null, t1.context());
  await t1.evaluate(() => { S.cards.tabA = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); });
  await t2.waitForTimeout(200);
  await t2.evaluate(() => { S.cards.tabB = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }; save(); });
  await t1.waitForTimeout(200);
  await t2.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const stored = await t1.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("opi-suomea-v1")).cards));
  const inT1 = await t1.evaluate(() => !!S.cards.tabB);
  if (stored.includes("tabA") && stored.includes("tabB") && inT1) ok("Zwei Tabs: Änderungen beider Tabs bleiben erhalten"); else fail("Zwei Tabs: Daten überschrieben " + JSON.stringify(stored));
  [...t1.errs, ...t2.errs].forEach(e => fail("JS-Fehler mit zwei Tabs: " + e));
  await t1.context().close();
  // E-1207-41 (A-3, S6b): ein Tab hat das „storage“-Ereignis verpasst (im Hintergrund eingefroren) – sein nächstes
  // Speichern führt zusammen statt den neueren Stand zu überschreiben; bei der Rückkehr wird übernommen
  { const q = await device({ setupDone: true });
    const r = await q.evaluate(async () => {
      const card = () => ({ ease: 2.5, interval: 1, reps: 1, lapses: 0, due: 0, isNew: false, last: Date.now() }),
        other = k => { const o = JSON.parse(localStorage.getItem(KEY)); o.cards[k] = card(); o.updated = Date.now() + 5; localStorage.setItem(KEY, JSON.stringify(o)); };
      other("fremd"); /* anderer Tab speichert, dieser Tab bekommt kein Ereignis */
      S.cards.eigen = card(); save();
      const st = Object.keys(JSON.parse(localStorage.getItem(KEY)).cards);
      await new Promise(res => setTimeout(res, 50));
      const inS = !!S.cards.fremd;
      other("fremd2");
      document.dispatchEvent(new Event("visibilitychange"));
      return { stored: st.includes("fremd") && st.includes("eigen"), inS, back: !!S.cards.fremd2 && !!S.cards.eigen };
    });
    if (r.stored && r.inS && r.back) ok("Tab mit verpasstem Ereignis überschreibt keinen neueren Stand (E-1207-41: S6b)");
    else fail("E-1207-41 S6b veralteter Tab: " + JSON.stringify(r));
    q.errs.forEach(e => fail("JS-Fehler veralteter Tab: " + e));
    await q.context().close(); }

  // Kaputter Speicherinhalt: App startet, alter Inhalt bleibt als Kopie erhalten
  const k = await device({ setupDone: true }, null, "{kaputt");
  const kept = await k.evaluate(() => Object.keys(localStorage).some(x => x.startsWith("opi-suomea-v1-defekt-")));
  const shown = await k.evaluate(() => document.querySelector("#app").innerText.length > 50);
  if (kept && shown) ok("Kaputte Daten: App startet, Originaldaten bleiben als Kopie"); else fail(`Kaputte Daten: Kopie ${kept}, Ansicht ${shown}`);
  // K-DA-9 (E-1207-2): Hinweis auf Heute, Kopie bleibt über die Frist hinaus, Löschen nur nach Bestätigung;
  // eine Rohdaten-Datei liefert den gespeicherten Stand mit Fortschritt statt des leeren aktuellen
  { let r9;
    try {
      r9 = await k.evaluate(() => {
        const E = [], n = () => brokenCopies().length, txt = () => document.querySelector("#app").innerText;
        CUR = { tab: "today", arg: null }; render();
        if (!/Unlesbarer Lernstand/.test(txt())) E.push("kein Hinweis auf Heute");
        pruneCopies(Date.now() + 30 * DAY);
        if (!n()) E.push("Kopie nach Ablauf der Frist ohne Bestätigung gelöscht");
        const c0 = window.confirm;
        window.confirm = () => false; A.dropbroken();
        if (!n()) E.push("ohne Bestätigung gelöscht");
        window.confirm = () => true; A.dropbroken(); window.confirm = c0;
        if (n()) E.push("nach Bestätigung nicht gelöscht");
        if (/Unlesbarer Lernstand/.test(txt())) E.push("Hinweis bleibt nach dem Löschen");
        const full = { ...defaultState(), updated: 5, stats: { ...defaultState().stats, sessions: 4 } };
        const pick = rawPick({ aktuell: JSON.stringify(defaultState()), [KEY]: JSON.stringify(full) });
        if (!pick || !pick.stats || pick.stats.sessions !== 4) E.push("Rohdaten-Datei: leerer aktueller Stand statt des gespeicherten Fortschritts");
        return E;
      });
    } catch (e) { r9 = ["Fehler: " + e.message.split("\n")[0]]; }
    if (!r9.length) ok("K-DA-9: unlesbarer Stand – Hinweis, Kopie bleibt bis zur Bestätigung, Rohdaten-Datei mit Fortschritt (E-1207-2)");
    else fail("K-DA-9: " + r9.join("; ")); }
  k.errs.forEach(e => fail("JS-Fehler bei kaputten Daten: " + e));
  // Startfehler: Rettungsansicht statt weißer Seite, Daten unverändert
  const rz = await device({ setupDone: true }, null, '{"topics":{},"daily":null}');
  const rText = await rz.evaluate(() => document.querySelector("#app").innerText);
  const rKept = await rz.evaluate(() => localStorage.getItem("opi-suomea-v1"));
  if (/konnte nicht starten/.test(rText) && rKept === '{"topics":{},"daily":null}') ok("Startfehler: Rettungsansicht, Daten unangetastet"); else fail("Startfehler ohne Rettungsansicht: " + rText.slice(0, 80));

  // E-1207-13: Abgleich-Wächter – jedes Feld des Stands bleibt erhalten, wenn es nur auf einem Gerät geändert wurde
  // (in beiden Richtungen von mergeStates). Neues Feld ohne Beispiel hier → Fehler: erst Abgleich prüfen, dann Beispiel ergänzen.
  const MERGE_EXTRA = ["exToday", "genUnlock", "gloss", "resets", "settingsAt", "wiped", "restoreWins", "restored", "wipeUndone", "clockFix"];
  const MERGE_SKIP = { v: "Datenformat-Version, setzt migrate()", app: "App-Kennung, nie gemischt", updated: "setzt der Aufrufer nach dem Abgleich" };
  {
    const src = fs.readdirSync(path.join(P.ROOT, "js")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(P.ROOT, "js", f), "utf8")).join("\n");
    const used = new Set([...src.matchAll(/\bS\.([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
    const q = await device({ setupDone: true });
    const res = await q.evaluate(({ EXTRA, SKIP, used }) => {
      const now0 = Date.now(), realNow = Date.now;
      Date.now = () => now0;
      try {
        const T = now0 - 5000, day = todayKey(new Date(T)), base = defaultState();
        const SAMPLE = {
          created: s => (s.created = T - 9e6),
          topics: s => (s.topics.gx01 = { status: "learning", hist: [{ d: T, sc: 90 }], best: 0.9, due: T + 1e6 }),
          cards: s => (s.cards["gx01-0"] = { ease: 2.5, interval: 3, reps: 2, lapses: 0, due: T + 1e6, isNew: false, last: T }),
          errors: s => (s.errors = [{ d: T, q: "wq", topic: "gx01" }]),
          reports: s => (s.reports = [{ d: T, txt: "w" }]),
          daily: s => (s.daily = { ...s.daily, newCards: 7, revTopics: 2 }),
          stats: s => (s.stats = { ...s.stats, sessions: 5, reviews: 9, streak: 3, last: day }),
          settings: s => ((s.settings = { ...s.settings, wGuard: 1 }), (s.settingsAt = T)),
          settingsAt: s => (s.settingsAt = T),
          lastGlobal: s => (s.lastGlobal = T),
          sinceGlobal: s => (s.sinceGlobal = 4),
          active: s => (s.active = { d: T, results: [] }),
          activeDone: s => (s.activeDone = [T]),
          lastBackup: s => (s.lastBackup = T),
          packs: s => (s.packs = [{ id: "gxp", v: [], ex: [] }]),
          aiAudit: s => (s.aiAudit = [{ id: "ga1", d: T, k: "x", flag: true }]),
          aiStats: s => (s.aiStats = { gdev: { k: { x: { n: 2, err: 0 } } } }),
          vhelp: s => (s.vhelp = [{ d: T, topic: "gx01" }]),
          genReview: s => (s.genReview = [{ id: "gr1", d: T, ex: [{ gid: "gg1" }], res: {}, v: {} }]),
          own: s => (s.own = { gw: { fi: "talo", de: "Haus", u: T } }),
          days: s => (s.days = { [day]: 2 }),
          practice: s => (s.practice = [{ d: T }]),
          weak: s => (s.weak = [{ d: T, aid: "gw1", g: ["gx01"] }]),
          slips: s => (s.slips = [{ d: T, k: "gk", w: "ww", u: "uu" }]),
          vocAlt: s => (s.vocAlt = [{ id: "gx01-0", a: "talo", d: T }]),
          unlearned: s => (s.unlearned = [{ tid: "gx01", ei: 0, xu: T, d: T }]),
          exFlags: s => (s.exFlags = [{ tid: "gx01", ei: 1, xu: T, d: T }]),
          history: s => (s.history = [{ d: T, k: "gh", t: {} }]),
          exLog: s => (s.exLog = { "gx01:0": { s: T, n: 2, w: 1 } }),
          exLogSeed: s => (s.exLogSeed = 2),
          appErr: s => (s.appErr = [{ d: T, m: "gm" }]),
          usage: s => (s.usage = { gdev: { act: 3 } }),
          longCheck: s => (s.longCheck = T),
          mixDay: s => (s.mixDay = day),
          genAutoDay: s => (s.genAutoDay = day),
          checkLog: s => (s.checkLog = [{ d: T }]),
          mixLog: s => (s.mixLog = [{ d: T }]),
          listen: s => (s.listen = { [day]: { w: [3, 1], s: [0, 0] } }),
          exStats: s => (s.exStats = { gdev: { mc: { n: 4 } } }),
          placement: s => (s.placement = { ...s.placement, c: { gp1: { g: 1 } }, a: { gp1: "x" }, done: true, doneAt: T }),
          exToday: s => (s.exToday = { d: day, k: ["gx01:0"] }),
          genUnlock: s => (s.genUnlock = { on: true, at: T }),
          gloss: s => (s.gloss = { gk: { aid: "ga", xt: T } }),
          resets: s => (s.resets = { gx02: { at: T } }),
          wiped: s => (s.wiped = T - 9e6),
          restoreWins: s => (s.restoreWins = [{ from: 1, at: T - 9e6, fc: 1 }]),
          restored: s => (s.restored = T - 9e6),
          wipeUndone: s => (s.wipeUndone = T - 9e6),
          clockFix: s => (s.clockFix = { [T + 9e6]: T - 9e6 })
        };
        const keys = [...new Set([...Object.keys(base), ...EXTRA, ...used])], out = [];
        const J = x => JSON.stringify(x === undefined ? null : x), C = x => JSON.parse(JSON.stringify(x));
        for (const k of keys) {
          if (k in SKIP) continue;
          if (!SAMPLE[k]) { out.push(k + ": Feld ohne Abgleich-Beispiel – mergeStates prüfen und Beispiel in sync.mjs ergänzen"); continue; }
          const A = C(base), B = C(base);
          SAMPLE[k](A);
          const want = J(mergeStates(C(A), C(A))[k]);
          if (want === J(mergeStates(C(B), C(B))[k])) { out.push(k + ": Beispiel ändert nichts"); continue; }
          if (J(mergeStates(C(A), C(B))[k]) !== want) out.push(k + ": geht verloren, wenn das andere Gerät zuletzt in der Cloud war");
          if (J(mergeStates(C(B), C(A))[k]) !== want) out.push(k + ": geht verloren, wenn dieses Gerät zuletzt in der Cloud war");
        }
        return { out, n: keys.length };
      } finally { Date.now = realNow; }
    }, { EXTRA: MERGE_EXTRA, SKIP: MERGE_SKIP, used: [...used] });
    if (res.out.length) res.out.forEach(m => fail("Abgleich-Wächter: " + m)); else ok(`Abgleich-Wächter: alle ${res.n - Object.keys(MERGE_SKIP).length} Felder bleiben in beiden Richtungen erhalten`);
    q.errs.forEach(e => fail("JS-Fehler im Abgleich-Wächter: " + e));
    await q.context().close();
  }

  Object.assign(P, { cfg, a, b, mark, cloudCards, c1, bHas, c2, c3, t0, h, dt, t1, t2, stored, inT1, k, kept, shown, rz, rText, rKept });
}
