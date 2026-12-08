/* Lern-Engine – sync.js: Cloud-Sync über Supabase (Anmeldung, Hochladen, Holen, erste Verknüpfung), Start-Abgleich
   und Seitenereignisse (Tab-Wechsel, zweiter Tab, online/offline). Aus daten.js ausgelagert (E-1207-17). */
/* --- Supabase (direkt über REST, ohne Zusatzbibliothek) --- */
const sbBase = () => CFG.sbUrl.replace(/\/+$/, "");
const SB_TIMEOUT = window.OPI_SB_TIMEOUT || 25000;
/* fetch mit Zeitlimit: ein hängender Request darf den Sync nie dauerhaft blockieren */
async function fetchSB(url, opt) {
  const c = new AbortController(),
    tm = setTimeout(() => c.abort(), SB_TIMEOUT);
  try {
    const res = await fetch(url, { ...opt, signal: c.signal });
    const text = await res.text();
    return { res, text };
  } finally {
    clearTimeout(tm);
  }
}
async function authCall(kind, body) {
  const { res, text } = await fetchSB(sbBase() + "/auth/v1/" + kind, {
    method: "POST",
    headers: { apikey: CFG.sbKey, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  let j = {};
  try {
    j = JSON.parse(text);
  } catch (e) {}
  if (!res.ok) {
    const e = new Error(j.error_description || j.msg || j.message || j.error || "HTTP " + res.status);
    e.status = res.status;
    throw e;
  }
  return j;
}
function setSession(j) {
  const old = CFG.session || {};
  CFG.session = {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: Date.now() + (j.expires_in || 3600) * 1000,
    user: {
      id: (j.user && j.user.id) || (old.user && old.user.id),
      email: (j.user && j.user.email) || (old.user && old.user.email)
    }
  };
  saveCfg();
}
let REFRESHING = null;
async function ensureToken(force) {
  if (!force && CFG.session.expires_at - 60000 > Date.now()) return;
  const used = CFG.session.refresh_token;
  if (!REFRESHING)
    REFRESHING = authCall("token?grant_type=refresh_token", { refresh_token: used })
      .then(setSession)
      .catch(e => {
        /* 408/429 (Zeitüberschreitung, zu viele Anfragen) wie Netzfehler: später erneut, nicht abmelden (S-1012-125) */
        if (e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) {
          const c = loadCfg();
          if (c.session && c.session.refresh_token && c.session.refresh_token !== used) {
            CFG.session = c.session;
            return;
          }
          CFG.session = null;
          saveCfg();
          setSync("login");
          toast("Bitte unter Einstellungen → Cloud & KI neu anmelden");
        }
        throw e;
      })
      .finally(() => {
        REFRESHING = null;
      });
  await REFRESHING;
}
async function sbFetch(path, opt = {}, retried) {
  await ensureToken();
  const { res, text: t } = await fetchSB(sbBase() + path, {
    ...opt,
    headers: {
      apikey: CFG.sbKey,
      Authorization: "Bearer " + CFG.session.access_token,
      "Content-Type": "application/json",
      ...(opt.headers || {})
    }
  });
  if (res.status === 401 && !retried) {
    await ensureToken(true);
    return sbFetch(path, opt, true);
  }
  if (!res.ok) {
    /* Meldung der Cloud mitgeben (z. B. Berechtigung), nur Code und Kurztext – keine Lerninhalte (E-1010-4) */
    let m = "";
    try {
      const j = JSON.parse(t);
      m = [j.code, j.message].filter(Boolean).join(" ").slice(0, 120);
    } catch (x) {}
    const e = new Error("HTTP " + res.status + (m ? ": " + m : ""));
    e.status = res.status;
    throw e;
  }
  return t ? JSON.parse(t) : null;
}
/* Hochladen nur, wenn die Cloud seit dem letzten Abgleich unverändert ist (CFG.remoteAt).
   Hat ein anderes Gerät inzwischen gespeichert, wird zuerst zusammengeführt – so überschreibt
   kein Gerät die Übungen eines anderen. */
let PUSHING = false,
  PUSH_AGAIN = false,
  NO_CAS = false,
  VIS_AT = 0;
/* Netzabbruch im Hintergrund (E-1009-8): iOS bricht beim Wegwischen laufende Anfragen ab („Load failed“), auch kurz
   nach der Rückkehr ist das Netz oft noch nicht da. Nichts geht verloren (DIRTY bleibt, Wiederholung jede Minute und
   beim nächsten Wechsel) – daher nicht als App-Fehler melden. */
function syncErrQuiet(keepalive) {
  return !!keepalive || document.visibilityState === "hidden" || Date.now() - VIS_AT < 5000;
}
async function pushCloud(keepalive) {
  PUSH_TIMER = null;
  if (!cloudOn() || !DIRTY) return;
  if (!navigator.onLine) {
    setSync("offline");
    return;
  }
  if (PUSHING) {
    PUSH_AGAIN = true;
    return;
  }
  PUSHING = true;
  /* Gründe der Fehlversuche fürs Fehlerprotokoll (E-1010-3), ohne Lerninhalte */
  const why = [];
  /* schon in diesem Durchgang eingearbeiteter Cloud-Stand – gilt beim nächsten Versuch nicht wieder als neu (E-1010-4) */
  /* auch der in pullCloud schon eingearbeitete Cloud-Stand (Ausweichweg ohne Vergleich, K-DA-4, E-1207-2) */
  let merged = CFG.mergedRemote || null;
  try {
    for (let i = 0; i < 3; i++) {
      const upd = S.updated,
        base = Number.isFinite(CFG.remoteAt) ? CFG.remoteAt : Number.isFinite(CFG.syncedAt) ? CFG.syncedAt : 0;
      const body = JSON.stringify({ data: S, updated_at: new Date(upd).toISOString() });
      /* keepalive (beim Schließen) erlaubt nur ~64 KB – größere Stände normal senden */
      const ka = !!keepalive && body.length < 60000;
      if (base && !NO_CAS) {
        let rows = null;
        try {
          /* Vergleich auf die Millisekunde genau (die Cloud speichert Mikrosekunden, E-1010-3) */
          const iso = ms => encodeURIComponent(new Date(ms).toISOString());
          rows = await sbFetch(
            `/rest/v1/progress?user_id=eq.${uid()}&updated_at=gte.${iso(base)}&updated_at=lt.${iso(base + 1)}&select=user_id`,
            { method: "PATCH", keepalive: ka, headers: { Prefer: "return=representation" }, body }
          );
        } catch (e) {
          if (e.status !== 400) throw e;
          NO_CAS = true;
        }
        if (rows && rows.length) {
          pushDone(upd);
          return;
        }
        if (!NO_CAS && (SESSION || keepalive)) {
          setSync("saving");
          return;
        }
      }
      const row = await fetchRemote();
      /* K-DA-11 (E-1207-2): Zeile der anderen App – nichts schreiben (auch kein Tagesstand, der kommt nur nach eigenem Schreiben) */
      if (row && !sameApp(row.data)) {
        foreignCloud("Hochladen");
        return;
      }
      if (!row) {
        try {
          await sbFetch("/rest/v1/progress", {
            method: "POST",
            keepalive: ka,
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ user_id: uid(), data: S, updated_at: new Date(upd).toISOString() })
          });
          pushDone(upd);
          return;
        } catch (e) {
          if (e.status === 409) continue;
          throw e;
        }
      }
      const ru = pgMs(row.updated_at),
        changed = (row.data.updated || 0) !== (CFG.syncedAt || 0) && row.data.updated !== merged;
      why.push(
        !Number.isFinite(ru)
          ? "Zeitstempel der Cloud unlesbar"
          : changed
            ? "Cloud zwischendurch geändert"
            : ru === base
              ? "Vergleich abgelehnt bei gleichem Zeitstempel"
              : "Zeitstempel passt nicht"
      );
      /* Cloud übernimmt die Änderung nicht, obwohl der Zeitstempel passt (E-1010-4, Deutsch-Trainer am PC): mit denselben
         Bedingungen nur lesen (Zeile gefunden = Änderung wird unterwegs geblockt, sonst passt die Bedingung nicht),
         dann den Ausweichweg nehmen (prüfen/zusammenführen, dann per POST speichern) */
      if (!NO_CAS && Number.isFinite(ru) && ru === base && !changed) {
        let probe = "Prüfabfrage fehlgeschlagen";
        try {
          const iso = ms => encodeURIComponent(new Date(ms).toISOString());
          const hit = await sbFetch(
            `/rest/v1/progress?user_id=eq.${uid()}&updated_at=gte.${iso(base)}&updated_at=lt.${iso(base + 1)}&select=user_id`
          );
          probe = hit && hit.length ? "Zeile gefunden" : "Zeile nicht gefunden";
        } catch (e) {
          probe += " " + (e.message || e);
        }
        NO_CAS = true;
        appErrLog("Hochladen", `Vergleich wirkungslos (${probe}) – Ausweichweg`);
      }
      if (changed) {
        /* Anderes Gerät hat gespeichert: zusammenführen (während einer Übung erst danach) */
        if (SESSION || keepalive || ptBusy()) {
          setSync("saving");
          return;
        }
        if (hasProgress(S)) safeCopy("-vor-sync", S);
        if (!adoptState(() => mergeStates(S, row.data), "Abgleich (Zusammenführen)")) {
          setSync("err");
          return;
        }
        S.updated = Date.now();
        writeLocal();
        merged = row.data.updated;
        onStateReplaced("Abgleich beim Hochladen", "Mit anderem Gerät zusammengeführt ✓");
      }
      CFG.remoteAt = ru;
      saveCfg();
      if (NO_CAS) {
        /* Ausweichweg, falls die Cloud den Vergleich ablehnt: erst prüfen/zusammenführen, dann schreiben */
        const u2 = S.updated,
          b2 = JSON.stringify({ user_id: uid(), data: S, updated_at: new Date(u2).toISOString() });
        /* K-DA-4 (E-1207-2): Ausweichweg ist nicht atomar – merken, damit dieses Gerät beim Holen zusammenführt statt ersetzt */
        CFG.noCas = Date.now();
        saveCfg();
        await sbFetch("/rest/v1/progress?on_conflict=user_id", {
          method: "POST",
          keepalive: !!keepalive && b2.length < 60000,
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: b2
        });
        /* Danach nachlesen: hat ein anderes Gerät gleichzeitig gespeichert, im nächsten Durchgang zusammenführen */
        if (!keepalive) {
          const back = await fetchRemote();
          if (back && back.data && back.data.updated !== u2) {
            why.push("Cloud direkt nach dem Speichern überschrieben");
            continue;
          }
        }
        pushDone(u2);
        return;
      }
    }
    throw new Error("Sync-Konflikt (" + why.join("; ") + ")");
  } catch (e) {
    if (cloudOn()) {
      setSync(navigator.onLine ? "err" : "offline");
      syncHint();
      if (navigator.onLine && !syncErrQuiet(keepalive)) appErrLog("Hochladen", e);
    }
  } finally {
    PUSHING = false;
    if (PUSH_AGAIN) {
      PUSH_AGAIN = false;
      if (DIRTY) setTimeout(() => pushCloud(), 50);
    }
  }
}
/* Cloud-Konto enthält Daten der anderen App (K-DA-11, E-1207-2): nichts übernehmen oder schreiben, einmal klar melden */
let FOREIGN_HINTED = false;
function foreignCloud(where) {
  setSync("foreign");
  if (FOREIGN_HINTED) return;
  FOREIGN_HINTED = true;
  appErrLog(where, "Cloud-Daten gehören zu einer anderen App");
  toast(
    "Dieses Cloud-Konto enthält Daten der anderen App – bitte für jede App ein eigenes Supabase-Konto. Dein Stand bleibt lokal gesichert."
  );
}
function pushDone(upd) {
  if (S.updated === upd) DIRTY = false;
  CFG.syncedAt = upd;
  CFG.remoteAt = upd;
  saveCfg();
  setSync(DIRTY ? "saving" : "ok");
  if (DIRTY && !PUSH_TIMER) PUSH_AGAIN = true;
  cloudSnapshot().catch(() => {});
  /* Bericht für Claude (E-1010-6, nur mit Schalter; verwaltung.js lädt später, daher zur Laufzeit prüfen) */
  if (typeof reportUpload === "function") reportUpload().catch(() => {});
}
let SYNC_HINTED = false;
function syncHint() {
  if (SYNC_HINTED || !navigator.onLine) return;
  SYNC_HINTED = true;
  setTimeout(
    () =>
      toast(
        "Cloud nicht erreichbar – alles ist lokal gesichert. Länger nicht gelernt? Dann in Supabase „Resume project“ tippen."
      ),
    800
  );
}
/* Täglicher Stand in der Cloud – die letzten 30 Tage bleiben erhalten */
async function cloudSnapshot() {
  const d = todayKey();
  if (CFG.lastSnapDay === d || !hasProgress(S)) return;
  await sbFetch("/rest/v1/snapshots?on_conflict=user_id,day", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: uid(), day: d, data: S })
  });
  const old = new Date();
  old.setDate(old.getDate() - 30);
  await sbFetch(`/rest/v1/snapshots?user_id=eq.${uid()}&day=lt.${todayKey(old)}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" }
  });
  CFG.lastSnapDay = d;
  saveCfg();
}
/* Cloud-Zeile {data, updated_at} oder null */
/* Zeitstempel der Cloud in ms: Supabase liefert Mikrosekunden („…07.123456+00:00“) – auf ms kürzen, sonst parst
   nicht jeder Browser sie (E-1010-3) */
function pgMs(t) {
  return Date.parse(String(t || "").replace(/(\.\d{3})\d+/, "$1"));
}
async function fetchRemote() {
  const rows = await sbFetch(`/rest/v1/progress?select=data,updated_at&user_id=eq.${uid()}`);
  return rows && rows[0] && rows[0].data ? rows[0] : null;
}
/* Holt den neueren Stand aus der Cloud. Rückgabe true = lokaler Stand wurde ersetzt */
async function pullCloud() {
  if (!cloudOn() || !navigator.onLine) {
    if (cloudOn()) setSync("offline");
    return false;
  }
  try {
    const row = await fetchRemote();
    if (!row) {
      if (hasProgress(S)) {
        DIRTY = true;
        pushCloud();
      } else setSync("ok");
      return false;
    }
    const remote = row.data,
      ru = pgMs(row.updated_at);
    /* K-DA-11 (E-1207-2): vor allem anderen – sonst würde der Zeitstempel der fremden Zeile gemerkt und beim Hochladen überschrieben */
    if (!sameApp(remote)) {
      foreignCloud("Abgleich");
      return false;
    }
    if ((remote.updated || 0) > (S.updated || 0) && !SESSION && !ptBusy()) {
      if (hasProgress(S)) safeCopy("-vor-sync", S);
      /* DIRTY: lokale Änderung noch nicht hochgeladen. syncedAt wird genau auf S.updated gesetzt – jede Abweichung heißt
         „ungesendet“, unabhängig davon, ob die Uhren der Geräte gleich gehen (S-1012-121) */
      /* K-DA-4 (E-1207-2): nach dem Ausweichweg (letzte 30 Tage) immer zusammenführen – ein gleichzeitiger POST eines anderen
         Geräts kann den eigenen Stand überschrieben haben, obwohl er als gesendet gilt */
      const unsynced =
        hasProgress(S) &&
        (DIRTY || (S.updated || 0) !== (CFG.syncedAt || 0) || (CFG.noCas || 0) > Date.now() - 30 * DAY);
      CFG.remoteAt = ru;
      saveCfg();
      if (unsynced) {
        if (!adoptState(() => mergeStates(S, remote), "Abgleich (Zusammenführen)")) return false;
        CFG.mergedRemote = remote.updated;
        saveCfg();
        onStateReplaced("Abgleich", false);
        save();
        return true;
      }
      if (!adoptState(() => JSON.parse(JSON.stringify(remote)), "Abgleich (Übernehmen)")) return false;
      writeLocal();
      onStateReplaced("Abgleich", false);
      DIRTY = false;
      CFG.syncedAt = S.updated;
      saveCfg();
      setSync("ok");
      return true;
    }
    if ((remote.updated || 0) !== (S.updated || 0)) {
      DIRTY = true;
      pushCloud();
    } else {
      CFG.remoteAt = ru;
      CFG.syncedAt = S.updated;
      saveCfg();
      setSync("ok");
    }
    return false;
  } catch (e) {
    if (cloudOn()) setSync(navigator.onLine ? "err" : "offline");
    if (cloudOn() && navigator.onLine && !syncErrQuiet()) appErrLog("Abgleich", e);
    return false;
  }
}
/* Erste Verbindung eines Geräts: nie einen echten Fortschritt überschreiben */
async function firstLink() {
  CFG.remoteAt = null;
  saveCfg();
  const row = await fetchRemote(),
    remote = row && row.data;
  /* K-DA-11 (E-1207-2): fremde App gleich zu Beginn ablehnen – auch ohne Fortschritt, sonst schreibt das Hochladen hinein */
  if (remote && !sameApp(remote))
    throw new Error("Diese Cloud-Daten gehören zu einer anderen App – bitte für jede App ein eigenes Supabase-Konto");
  if (remote && hasProgress(remote) && hasProgress(S)) {
    /* Beide haben Fortschritt (auch nur Einstufungstest): zusammenführen statt einen Stand zu ersetzen */
    safeCopy("-vor-sync", S); /* Zusammenführen verliert nichts; die Kopie bleibt für den Notfall */
    if (!adoptState(() => mergeStates(S, remote), "Erste Verbindung")) throw new Error("Cloud-Stand ungültig");
    onStateReplaced("Erste Verbindung", false);
    CFG.remoteAt = pgMs(
      row.updated_at
    ); /* F6 (D-1025-22): wie überall Postgres-Zeitstempel über pgMs */ /* Hochladen vergleicht mit diesem Cloud-Stand – kein zweites Zusammenführen */
    saveCfg();
    save();
    return "merged";
  }
  if (remote && hasProgress(remote)) {
    if (!adoptState(() => JSON.parse(JSON.stringify(remote)), "Erste Verbindung"))
      throw new Error("Cloud-Stand ungültig");
    writeLocal();
    onStateReplaced("Erste Verbindung", false);
    DIRTY = false;
    CFG.syncedAt = S.updated;
    CFG.remoteAt = pgMs(row.updated_at);
    saveCfg();
    setSync("ok");
    return "remote";
  }
  DIRTY = true;
  await pushCloud();
  return "local";
}
/* Cloud-Abgleich nach dem Start – die App ist bis dahin schon mit dem lokalen Stand benutzbar */
/* Die automatische Gesamtanalyse wartet auf den Start-Abgleich (S-1008-15): sonst analysierte ein Gerät seinen
   tagealten Stand und wiederholte Analysen, die das andere Gerät schon gemacht hatte */
let STARTUP_SYNCED = false;
async function startupPull() {
  try {
    if (cloudOn() && (await pullCloud())) onStateReplaced("Start", "Fortschritt aus der Cloud geladen ✓");
  } finally {
    STARTUP_SYNCED = true;
    maybeAutoGlobal();
    ownEnrich(); // S-1014-50
  }
}
let SHOWN_DAY = todayKey();
document.addEventListener("visibilitychange", async () => {
  VIS_AT = Date.now();
  if (document.visibilityState === "hidden") {
    flushSave();
    if (DIRTY && cloudOn()) {
      clearTimeout(PUSH_TIMER);
      pushCloud(true);
    }
    return;
  }
  checkLocal(); /* E-1207-41 (A-3): ein anderer Tab hat inzwischen gespeichert → erst übernehmen */
  /* F2 (D-1025-22): beim Verlassen nicht fertig hochgeladen (Upload zu groß für keepalive) → jetzt sofort nachholen */
  if (DIRTY && cloudOn() && !PUSHING) {
    clearTimeout(PUSH_TIMER);
    pushCloud().catch(() => {});
  }
  if (SESSION) return;
  const day = todayKey(),
    newDay = day !== SHOWN_DAY;
  SHOWN_DAY = day;
  if (await pullCloud()) onStateReplaced("Rückkehr zur App", "Mit anderem Gerät synchronisiert ✓");
  else if (newDay) onStateReplaced("Neuer Tag", true); /* über Nacht offen gelassen: Heute zeigt den neuen Tag */
});
window.addEventListener("pagehide", () => {
  flushSave();
  if (DIRTY && cloudOn()) {
    clearTimeout(PUSH_TIMER);
    pushCloud(true);
  }
});
/* Zweiter Tab/Fenster derselben App: neueren Stand des anderen Tabs zusammenführen (jede Änderung wird
   ohnehin sofort gespeichert – ein alter, vergessener Tab darf den neueren Stand nie überschreiben). */
window.addEventListener("storage", e => {
  if (!S) return;
  if (e.key === CFG_KEY) {
    CFG = loadCfg();
    return;
  }
  if (e.key !== KEY || !e.newValue) return;
  let o;
  try {
    o = JSON.parse(e.newValue);
  } catch (x) {
    return;
  }
  if (!o || typeof o.topics !== "object" || (o.updated || 0) <= (S.updated || 0) || !sameApp(o)) return;
  takeLocal(o, e.newValue);
});
/* E-1207-41 (A-3): aus dem Seiten-Cache zurück (Zurück-Taste, Handy weckt den Tab) – verpasste Ereignisse nachholen */
window.addEventListener("pageshow", e => {
  if (e.persisted) checkLocal();
});
window.addEventListener("online", () => {
  if (DIRTY) pushCloud();
  else pullCloud();
});
window.addEventListener("offline", () => {
  if (cloudOn()) setSync("offline");
});
setInterval(() => {
  if (DIRTY && cloudOn() && !PUSH_TIMER) pushCloud();
}, 60000);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
