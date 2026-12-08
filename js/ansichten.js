/* Lern-Engine – ansichten.js: Ansichten: Einrichtung, Heute, Themenliste, Themenseite, Freischaltung/Voraussetzungen.
   Alle Dateien teilen sich den globalen Bereich und werden in der Reihenfolge aus index.html geladen. */
/* ============================================================
   ANSICHTEN
   ============================================================ */
function setTab(tab) {
  ["today", "topics", "vocab", "progress", "settings"].forEach(k => {
    const b = $("#tab-" + k);
    if (b) b.classList.toggle("on", k === tab);
  });
}
/* ---------- Einrichtung (pro Gerät) ---------- */
function renderSetup() {
  const a = CFG.ai || {};
  let h = `<p class="ftitle">${esc(UI.welcome)}</p><h2 style="margin-top:6px">Einrichtung</h2><p class="muted">Einmal pro Gerät. Schlüssel und Passwort bleiben nur auf diesem Gerät.</p>`;
  /* Erst ausprobieren: „Ohne Cloud starten“ steht oben statt ganz unten (E-1007-76) */
  if (!CFG.setupDone && !cloudOn())
    h += `<div class="card"><div class="row" style="padding:0"><div><b>Erst einmal ausprobieren?</b><small>Ohne Cloud wird nur auf diesem Gerät gespeichert. Die Cloud kannst du später verbinden – dein Fortschritt wird mitgenommen.</small></div><button class="btn sm ghost" data-act="setupdone">Ohne Cloud starten</button></div></div>`;
  h += `<div class="card"><div class="label">1 · Cloud-Speicher (Supabase)</div>`;
  if (cloudOn())
    h += `<p>Angemeldet als <b>${esc(CFG.session.user.email || "")}</b>. Jede Antwort wird sofort gespeichert und mit deinen anderen Geräten abgeglichen.</p><div class="btnrow"><button class="btn ghost" data-act="logout">Abmelden</button></div>`;
  else
    h += `<p class="muted">Project URL und anon public key findest du in Supabase unter <i>Project Settings → API</i>. Auf dem ersten Gerät „Neu registrieren“, auf allen weiteren „Anmelden“. Wichtig: Jede App (z. B. ${esc(APP.name)} und eine zweite Sprach-App) braucht ein <b>eigenes</b> Konto oder Supabase-Projekt – sonst können die Apps nicht abgleichen und die Tagesstände überschreiben sich.</p>
  <input id="sburl" class="inp" placeholder="Project URL (https://….supabase.co)" value="${esc(CFG.sbUrl || "")}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-bottom:8px">
  <input id="sbkey" class="inp" placeholder="anon public key" value="${esc(CFG.sbKey || "")}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-bottom:8px">
  <input id="sbmail" class="inp" type="email" placeholder="Deine E-Mail" autocomplete="username" value="${esc(CFG.lastMail || "")}" style="margin-bottom:8px">
  <input id="sbpw" class="inp" type="password" placeholder="Passwort (mind. 6 Zeichen)" autocomplete="current-password">
  <div class="btnrow"><button class="btn" data-act="login">Anmelden</button><button class="btn ghost" data-act="signup">Neu registrieren</button></div><div id="authmsg"></div>`;
  h += `</div><div class="card"><div class="label">2 · ${esc(APP.teacherRole || "KI-Lehrkraft")} ${APP.teacher}</div>
  <select id="aiprov" class="inp" style="margin-bottom:8px"><option value="gemini" ${a.provider !== "openai" && a.provider !== "none" ? "selected" : ""}>Google Gemini (kostenlos)</option><option value="openai" ${a.provider === "openai" ? "selected" : ""}>Anderer Anbieter (OpenAI-kompatibel, z. B. Groq)</option><option value="none" ${a.provider === "none" ? "selected" : ""}>Ohne KI</option></select>
  <input id="aikey" class="inp" type="password" placeholder="API-Schlüssel (von aistudio.google.com)" value="${esc(a.key || "")}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-bottom:8px">
  <details><summary class="muted">Erweitert</summary><input id="aimodel" class="inp" placeholder="Modell (leer = automatisch)" value="${esc(a.model || "")}" autocapitalize="off" style="margin:8px 0"><input id="aibase" class="inp" placeholder="Basis-URL (nur anderer Anbieter)" value="${esc(a.baseUrl || "")}" autocapitalize="off"><input id="aifb" class="inp" placeholder="Ausweich-Modelle, mit Komma getrennt (nur anderer Anbieter)" value="${esc(a.fallback || "")}" autocapitalize="off" style="margin-top:8px"></details>
  <div class="btnrow"><button class="btn" data-act="aisave">Speichern & testen</button></div><div id="aimsg"></div></div>
  <div class="btnrow"><button class="btn" data-act="setupdone">${CFG.setupDone ? "Fertig" : "Los geht’s"}</button></div>
`;
  app().innerHTML = h;
}
function authErr(m) {
  if (/invalid login|invalid_credentials/i.test(m)) return "E-Mail oder Passwort falsch.";
  if (/already registered|already exists/i.test(m))
    return "Diese E-Mail ist schon registriert – bitte „Anmelden“ verwenden.";
  if (/not confirmed/i.test(m)) return "Bitte zuerst die Bestätigungs-E-Mail von Supabase öffnen, dann „Anmelden“.";
  if (/failed to fetch|networkerror|load failed/i.test(m))
    return "Keine Verbindung. Stimmt die Project URL und bist du online?";
  if (/api key|apikey|jwt/i.test(m)) return "Der anon public key stimmt nicht.";
  return "Fehler: " + m;
}
async function doAuth(kind) {
  const url = $("#sburl").value.trim().replace(/\/+$/, ""),
    key = $("#sbkey").value.trim(),
    mail = $("#sbmail").value.trim(),
    pw = $("#sbpw").value,
    msg = $("#authmsg");
  const bad = t => {
    msg.innerHTML = `<p class="muted" style="color:var(--puolukka);margin-top:10px">${esc(t)}</p>`;
  };
  if (!/^https:\/\/\S+$/.test(url)) return bad("Bitte die Project URL eintragen (beginnt mit https://).");
  if (!key) return bad("Bitte den anon public key eintragen.");
  if (!mail || pw.length < 6) return bad("Bitte E-Mail und Passwort (mind. 6 Zeichen) eintragen.");
  CFG.sbUrl = url;
  CFG.sbKey = key;
  CFG.lastMail = mail;
  saveCfg();
  msg.innerHTML = `<p class="muted" style="margin-top:10px">Verbinde ${dots()}</p>`;
  try {
    const j =
      kind === "signup"
        ? await authCall("signup", { email: mail, password: pw })
        : await authCall("token?grant_type=password", { email: mail, password: pw });
    if (!j.access_token) {
      msg.innerHTML = `<p style="margin-top:10px">Fast geschafft: Öffne die Bestätigungs-E-Mail von Supabase und tippe danach hier auf „Anmelden“.</p>`;
      return;
    }
    setSession(j);
    const r = await firstLink();
    toast(
      r === "remote"
        ? "Fortschritt aus der Cloud geladen ✓"
        : r === "merged"
          ? "Fortschritt dieses Geräts und der Cloud zusammengeführt ✓"
          : "Verbunden – dein Fortschritt ist jetzt in der Cloud ✓"
    );
    renderSetup();
  } catch (e) {
    /* K-DA-11 (E-1207-2): Konto der anderen App – Verbindung nicht behalten */
    if (/anderen App/.test(e.message || "")) {
      CFG.session = null;
      saveCfg();
      setSync("local");
    }
    bad(authErr(e.message || String(e)));
  }
}
async function aiSave() {
  CFG.ai = {
    provider: $("#aiprov").value,
    key: $("#aikey").value.trim(),
    model: $("#aimodel").value.trim(),
    baseUrl: $("#aibase").value.trim(),
    fallback: (($("#aifb") || {}).value || "").trim()
  };
  saveCfg();
  const m = $("#aimsg");
  if (CFG.ai.provider === "none") {
    m.innerHTML = `<p class="muted" style="margin-top:10px">Ohne KI: Antworten werden mit den Musterlösungen verglichen. Alles andere funktioniert normal.</p>`;
    return;
  }
  if (!CFG.ai.key) {
    m.innerHTML = `<p class="muted" style="color:var(--puolukka);margin-top:10px">Bitte den Schlüssel eintragen.</p>`;
    return;
  }
  m.innerHTML = `<p class="muted" style="margin-top:10px">Teste ${APP.teacher} ${dots()}</p>`;
  try {
    const t = await aiCall(
      "Antworte mit genau einem " + APP.target.adj + "en Wort, ohne Satzzeichen.",
      "Wie sagt man „Hallo“ auf " + APP.target.name + "?"
    );
    m.innerHTML = `<p style="color:var(--kuusi);margin-top:10px">✓ ${APP.teacher} ist bereit (${esc(CFG.ai.model || CFG.ai.provider)}) und sagt: „${esc(t.slice(0, 40))}“</p>`;
  } catch (e) {
    m.innerHTML = `<p class="muted" style="color:var(--puolukka);margin-top:10px">Test fehlgeschlagen: ${esc(e.message)}</p>`;
  }
}
async function listSnaps() {
  const box = $("#snaplist");
  box.innerHTML = `<p class="muted" style="margin-top:10px">Lade ${dots()}</p>`;
  try {
    const rows = await sbFetch(`/rest/v1/snapshots?select=day&user_id=eq.${uid()}&order=day.desc`);
    box.innerHTML =
      rows && rows.length
        ? `<p class="muted" style="margin-top:10px">Dein aktueller Stand wird vor dem Laden zusätzlich auf dem Gerät aufgehoben.</p>` +
          rows
            .map(
              r =>
                `<div class="row"><span>${new Date(r.day + "T12:00:00").toLocaleDateString(APP.locale, { weekday: "short", day: "numeric", month: "numeric" })}</span><button class="btn sm ghost" data-act="loadsnap" data-id="${esc(r.day)}">Laden</button></div>`
            )
            .join("")
        : `<p class="muted" style="margin-top:10px">Noch keine Tagesstände – der erste entsteht heute.</p>`;
  } catch (e) {
    box.innerHTML = `<p class="muted" style="margin-top:10px">Keine Verbindung zur Cloud.</p>`;
  }
}
async function loadSnap(day, b) {
  if (!b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = "Sicher?";
    return;
  }
  try {
    const rows = await sbFetch(`/rest/v1/snapshots?select=data&user_id=eq.${uid()}&day=eq.${day}`);
    if (!rows || !rows[0]) throw 0;
    replaceState(rows[0].data, "-vor-wiederherstellung");
    CUR = { tab: "today", arg: null };
    render();
    toast("Stand geladen ✓");
  } catch (e) {
    toast(/anderen App/.test((e && e.message) || "") ? e.message : "Laden fehlgeschlagen");
  }
}

/* Jede Ansicht abgesichert: ein Fehler zeigt einen Hinweis statt einer kaputten Seite (showViewError in start.js) */
function render() {
  try {
    renderView();
  } catch (e) {
    showViewError(e);
  }
}
function renderView() {
  if (S.daily.date !== todayKey()) {
    S.daily = { date: todayKey(), newCards: 0, newTopics: 0, revTopics: 0 };
  }
  if ((!CFG.setupDone && !SESSION) || CUR.tab === "setup") {
    CUR.tab = "setup";
    setTab("");
    return renderSetup();
  }
  setTab(CUR.tab);
  if (CUR.tab === "today") renderToday();
  else if (CUR.tab === "topics")
    CUR.arg === "pt"
      ? renderPlacement()
      : CUR.view === "grammar"
        ? renderGrammar()
        : CUR.arg
          ? renderTopic(CUR.arg)
          : renderTopics();
  else if (CUR.tab === "vocab") renderVocab();
  else if (CUR.tab === "settings") renderSettings();
  else renderProgress();
}
function greeting() {
  const h = new Date().getHours();
  return APP.greeting(h);
}

function renderToday() {
  /* Tagesbudget (E-1202-2, js/termine.js): Pflicht sind höchstens topicBudget() Wiederholungen, der Rest wartet */
  const dueAll = dueTopics(),
    dueT = dueTopicsToday(),
    waitT = dueAll.filter(t => !dueT.includes(t)),
    newT = nextNewTopic(),
    wp = nextWordPack(),
    /* großer Rückstand (mehr fällig als das Tageslimit): erst abbauen, dann neue Themen (E-1007-59); mit
       grammarFirst blockieren Vokabeln nie ein Grammatikthema (D-1014-44) */
    backlog =
      (!(APP.features && APP.features.grammarFirst) &&
        (S.settings.maxReviews ?? 150) > 0 &&
        dueCards().length > (S.settings.maxReviews ?? 150)) ||
      /* E-1202-11 (K-TE-17): auch ein Themen-Rückstand pausiert neue Themen (in beiden Apps) */
      topicBacklog(dueAll),
    capped = S.daily.newTopics >= S.settings.newTopicsPerDay || backlog;
  const dc = dueToday().length,
    nc = newCardsAvail().length,
    rep = S.reports[0],
    bl = newT ? null : blockingReq();
  const GF = !!(APP.features && APP.features.grammarFirst),
    cand = {
      due: dueT.length
        ? () => {
            const t = dueT[0];
            return `<div class="next"><div class="label">Als Nächstes: Wiederholung</div><h2>${esc(t.title)}</h2><p>${esc(weakPlanText(t.id) || S.topics[t.id].ai?.reason || "Dieses Thema ist heute dran.")}</p><button class="btn" data-act="review" data-id="${esc(t.id)}">Wiederholung starten</button></div>`;
          }
        : null,
      vocab:
        dc + nc > 0
          ? () =>
              `<div class="next"><div class="label">Als Nächstes: ${esc(APP.vocabName || "Vokabeln")}</div><h2>${dc} fällig, ${nc} neu</h2><p>Kurz und regelmäßig wirkt am besten.</p><button class="btn" data-act="vocab">${esc(APP.vocabName || "Vokabeln")} lernen</button></div>`
          : null,
      /* S-1014-8 (Simulation D-1014-21: als letzter Punkt im Tagesplan kam der Check bei 10–30 min/Tag nie dran) */
      check: checkDue()
        ? () => {
            const n = checkTopics().length;
            return `<div class="next"><div class="label">Als Nächstes: Langzeit-Check</div><h2>${n} ${n === 1 ? "Thema" : "Themen"} lange nicht geübt</h2><p>Ein paar Übungen aus Themen, die seit über ${CHECK_DAYS} Tagen ruhen – was nicht mehr sitzt, kommt früher wieder.</p><button class="btn" data-act="longcheck">Check starten</button></div>`;
          }
        : null,
      err: openErrors().length
        ? () =>
            `<div class="next"><div class="label">Als Nächstes: Fehler-Training</div><h2>${openErrors().length} offene ${openErrors().length === 1 ? "Übung" : "Übungen"}</h2><p>Richtig beim ersten Versuch = gelöst.</p><button class="btn" data-act="errtrain">Fehler üben</button></div>`
        : null,
      wp: wp
        ? () =>
            `<div class="next"><div class="label">Als Nächstes: Wortschatz-Paket</div><h2>${esc(wp.title)}</h2><p>${wp.v.length} Wörter für den Alltag – neben den Grammatikthemen.</p><button class="btn" data-act="topic" data-id="${wp.id}">Paket öffnen</button></div>`
        : null,
      new:
        newT && !capped
          ? () =>
              `<div class="next"><div class="label">Als Nächstes: neues Thema</div><h2>${esc(newT.title)}</h2><p>${esc(newT.fi)} · Theorie lesen, ${topicWords(newT) ? "Wörter lernen, dann " : "dann "}üben.</p><button class="btn" data-act="topic" data-id="${newT.id}">Thema öffnen</button></div>`
          : null,
      unlock: bl
        ? () =>
            `<div class="next"><div class="label">Als Nächstes: Freischalt-Runde</div><h2>${esc(bl.r.t.title)}</h2><p>Zuletzt ${pct(bl.r.s.last)} – mit 80 % wird „${esc(bl.t.title)}“ frei. Tipp: vorher die Fehler des Themas ansehen.</p><button class="btn" data-act="unlock" data-id="${bl.r.id}">Zeigen, dass ich es kann</button></div>`
        : null
    },
    doneCard = () =>
      `<div class="next"><div class="label">Heute erledigt</div><h2>${APP.doneTitle}</h2><p>${backlog && newT ? "Erst den Rückstand abbauen – neue Themen kommen wieder, wenn die Wiederholungen aufgeholt sind." : capped && newT ? "Für heute genug Neues. Morgen wartet das nächste Thema." : !newT && TOPICS.every(t => S.topics[t.id].status === "learning") ? "Du hast alle Themen gelernt. Schick Claude deinen Bericht (unter ${SET_NAME}) – die neuen Themen sind danach beim nächsten Öffnen automatisch da." : "Alles wiederholt. Neue Themen werden frei, sobald ein Thema mit mindestens 80 % sitzt."}</p></div>`;
  let nextKind = "";
  let h = `<div class="greet">${greeting()}, ${APP.learner}!</div><div class="date">${new Date().toLocaleDateString(APP.locale, { weekday: "long", day: "numeric", month: "long" })}</div>
  <div class="facts"><div><b>${streakNow()}</b><span>Tage in Folge</span></div><div><b>${learnedWords()}</b><span>Wörter gelernt</span></div><div><b>${masteredTopics()}/${TOPICS.length}</b><span>Themen sicher</span></div></div>`;

  // Neue App-Version ohne Daten: Wiederherstellen nur als kleiner Hinweis (die Einspielung liegt in den Einstellungen)
  if (!S.stats.sessions && !Object.keys(S.cards).length)
    h += `<p class="muted" style="margin:0 0 10px">Schon gelernt? <a href="#" data-act="pasteimport">Sicherung einspielen</a></p>`;
  // Wichtigster nächster Schritt (einziger gefüllter Knopf)
  if (S.active && (S.active.gen || T(S.active.id))) {
    const a = S.active;
    h += `<div class="next"><div class="label">Pausierte Runde</div><h2>${esc(activeTitle(a))}</h2><p>Du warst bei Aufgabe ${Math.min(a.idx + 1, a.idxs.length)} von ${a.idxs.length}. Alles bis hierhin ist gespeichert.</p><button class="btn" data-act="resume">Weitermachen</button><p class="aiflagp"><a href="#" class="aiflag" data-act="discard">Runde verwerfen</a></p></div>`;
  } else if (ptOn() && !S.placement.done) {
    h += placementCard(true);
  } else if (ptOn() && !TOPICS.length) {
    h += `<div class="next"><div class="label">Einstufungstest abgeschlossen</div><h2>${esc(APP.doneTitle)}</h2><p>Kopiere deinen Bericht unter ${SET_NAME} → „Bericht für Claude“ und füge ihn im Chat ein. Daraus entstehen deine ersten Themen – passend zu deinem Niveau.</p><button class="btn" data-act="tab" data-id="settings">Bericht öffnen</button></div>`;
  } else {
    /* Reihenfolge (D-1014-43): mit APP.features.grammarFirst zuerst Grammatik (Wiederholung → neues Thema →
       Freischalt-Runde → Langzeit-Check), danach Vokabeln, Fehler-Training und Wortschatz-Pakete */
    const order = GF
      ? ["due", "new", "unlock", "check", "vocab", "err", "wp"]
      : ["due", "vocab", "check", "err", "wp", "new", "unlock"];
    nextKind = order.find(k => cand[k]) || "";
    h += nextKind ? cand[nextKind]() : doneCard();
  }

  // Tagesplan (E-1007-70): die Pflichtteile des Tages auf einen Blick, mit Stand
  const oe = openErrors().length,
    plan = [
      {
        l: "Themen wiederholen",
        n: dueT.length,
        u: dueT.length === 1 ? "Thema" : "Themen",
        act: dueT.length ? `data-act="review" data-id="${dueT[0].id}"` : ""
      },
      { l: APP.vocabName || "Vokabeln", n: dc + nc, u: "Karten", act: 'data-act="vocab"', opt: GF },
      { l: "Fehler-Training", n: oe, u: oe === 1 ? "Übung" : "Übungen", act: 'data-act="errtrain"' }
    ];
  if (checkDue())
    plan.splice(2, 0, { l: "Langzeit-Check", n: checkTopics().length, u: "Themen", act: 'data-act="longcheck"' });
  /* grammarFirst (D-1014-43): Vokabeln stehen im Tagesplan, zählen aber nicht als Pflicht */
  const must = plan.filter(x => !x.opt),
    doneN = must.filter(x => !x.n).length;
  if (TOPICS.some(t => S.topics[t.id].status === "learning") || Object.keys(S.cards).length)
    h += `<div class="card"><div class="row" style="padding:0 0 6px"><div><b>Tagesplan</b></div><small class="muted">${doneN} von ${must.length} erledigt</small></div>${plan
      .map(
        x =>
          `<div class="row"><div><b>${x.n ? (x.opt ? "·" : "○") : "✓"} ${x.l}</b><small>${x.n ? `${x.n} ${x.u} offen${x.opt ? " · freiwillig" : ""}` : "erledigt"}</small></div>${x.n ? `<button class="btn sm ghost" ${x.act}>Los</button>` : ""}</div>`
      )
      .join("")}</div>`;

  // Mehr üben (freiwillig, eingeklappt)
  {
    const hasCards = Object.keys(S.cards).length > 0,
      rows = [];
    if (waitT.length)
      rows.push(
        `<div class="row"><div><b>Weitere Wiederholungen (${waitT.length})</b><small>Dein Tagesziel ist erreicht – diese Themen kommen an den nächsten Tagen dran. Freiwillig geht es auch jetzt.</small></div><button class="btn sm ghost" data-act="review" data-id="${esc(waitT[0].id)}">Wiederholen</button></div>`
      );
    if (learningTopics().length >= 2)
      rows.push(
        `<div class="row"><div><b>Gemischte Wiederholung${S.mixDay === todayKey() ? " ✓" : ""}</b><small>${MIX_N} Übungen aus all deinen Themen durcheinander – schwächere Themen öfter.</small></div><button class="btn sm ghost" data-act="mix">Mischen</button></div>`
      );
    if (hasCards)
      rows.push(
        `<div class="row"><div><b>Zusätzlich Vokabeln lernen</b><small>${extraVocabText()}</small></div><button class="btn sm ghost" data-act="extravocab">Los</button></div>`
      );
    /* Übungen fälliger Wortschatz-Pakete: freiwillig, keine Pflicht-Wiederholung (D-1014-44) */
    dueWordPacks().forEach(t =>
      rows.push(
        `<div class="row"><div><b>${esc(t.title)}</b><small>Übungen zum Wortschatz-Paket</small></div><button class="btn sm ghost" data-act="review" data-id="${t.id}">Üben</button></div>`
      )
    );
    if (wp && nextKind !== "wp")
      rows.push(
        `<div class="row"><div><b>${esc(wp.title)}</b><small>Wortschatz-Paket</small></div><button class="btn sm ghost" data-act="topic" data-id="${wp.id}">Öffnen</button></div>`
      );
    if (newT && !capped && nextKind !== "new")
      rows.push(
        `<div class="row"><div><b>${esc(newT.title)}</b><small>Neues Thema</small></div><button class="btn sm ghost" data-act="topic" data-id="${newT.id}">Öffnen</button></div>`
      );
    if (rows.length)
      h += `<details class="card more"${CFG.moreOpen ? " open" : ""}><summary><b>Mehr üben</b><small class="muted"> · freiwillig</small></summary>${rows.join("")}</details>`;
  }

  // Hinweise gebündelt in einer Karte
  {
    const hints = [];
    const bc = brokenCopies();
    if (bc.length)
      /* K-DA-9 (E-1207-2): unlesbarer Stand – nie still verwerfen, erst sichern, dann bewusst löschen */
      hints.push(
        `<div class="row"><div><b>Unlesbarer Lernstand aufgehoben</b><small>Am ${fmtDate(bc[0].t)} war der gespeicherte Stand auf diesem Gerät unlesbar${bc.length > 1 ? ` (${bc.length} Kopien)` : ""}. Bitte die Rohdaten sichern und Claude schicken. Ist dein Fortschritt vollständig da, kannst du die Kopie löschen.</small></div><span style="display:flex;gap:6px;flex-shrink:0"><button class="btn sm ghost" data-act="rescuedl">Sichern</button><button class="btn sm ghost" data-act="dropbroken">Löschen</button></span></div>`
      );
    const n = genUnreviewed().length;
    if (n)
      hints.push(
        `<div class="row"><div><b>${n} KI-${n === 1 ? "Übung wartet" : "Übungen warten"} auf Claude</b><small>Schick deinen Bericht – erst geprüfte Übungen kommen in deine Runden.</small></div><button class="btn sm ghost" data-act="reportnow">Bericht</button></div>`
      );
    if (NEED_FILE_PERM)
      hints.push(
        `<div class="row"><div><b>Sicherungsdatei freigeben</b><small>Der Browser fragt nach einem Neustart einmal nach.</small></div><button class="btn sm ghost" data-act="fileperm">Freigeben</button></div>`
      );
    if (!cloudOn())
      hints.push(
        `<div class="row"><div><b>Nur auf diesem Gerät gespeichert</b><small>Verbinde die Cloud, damit nichts verloren geht.</small></div><button class="btn sm ghost" data-act="setup">Einrichten</button></div>`
      );
    if (backupDue()) {
      const last = CFG.lastDevBackup;
      hints.push(
        `<div class="row"><div><b>${cloudOn() ? "Wöchentliche" : "Tägliche"} Sicherung</b><small>${last ? `Letzte Sicherung auf diesem Gerät: ${fmtDate(last)}.` : "Auf diesem Gerät gibt es noch keine Sicherungsdatei."}</small></div><span style="display:flex;gap:6px;flex-shrink:0"><button class="btn sm ghost" data-act="${CAN_SHARE_FILE() ? "sharebackup" : "download"}">Sichern</button><button class="btn sm ghost" data-act="backuplater">Später</button></span></div>`
      );
    }
    if (hints.length)
      h += `<div class="card" style="border-color:var(--lakka)"><div class="label">Hinweise</div>${hints.join("")}</div>`;
  }
  if (rep)
    h += `<div class="teacher"><div class="label">${APP.teacher}</div><p>${esc(rep.nextFocus || rep.summary)}</p>${rep.tips && rep.tips[0] ? `<p class="muted">Tipp: ${esc(rep.tips[0])}</p>` : ""}</div>`;
  app().innerHTML = h;
  const more = app().querySelector("details.more");
  if (more)
    more.addEventListener("toggle", () => {
      CFG.moreOpen = more.open;
      saveCfg();
    });
  maybeAutoGlobal();
  ownEnrich(); // S-1014-50
  setTimeout(genAutoStock, 5000);
}

/* Voraussetzungen eines Themas: jedes muss beim letzten Ergebnis ≥ 80 % haben */
/* Kein neues Thema frei, weil eine gelernte Voraussetzung unter 80 % liegt (E-1008-4): das erste gesperrte Thema, dem
   nur noch solche Voraussetzungen fehlen, und die erste davon – „Heute“ bietet dann die Freischalt-Runde an */
function blockingReq() {
  for (const t of TOPICS) {
    if ((S.topics[t.id] || {}).status !== "locked") continue;
    const R = reqInfo(t);
    if (!R.every(x => x.ok || x.s.status === "learning")) continue;
    const r = R.find(x => !x.ok && !(S.active && S.active.id === x.id));
    if (r) return { t, r };
  }
  return null;
}
/* Unbekannte req-ID (z. B. Lektion zur Laufzeit verworfen) bleibt sichtbar als „fehlt“ und gilt wie in prereqMet als nicht erfüllt (K-LP-4) */
function reqInfo(t) {
  return (t.req || []).map(id => {
    const rt = T(id),
      s = (rt && S.topics[id]) || {};
    if (!rt) return { id, t: { title: id + " (fehlt)" }, s, ok: false, missing: true };
    return { id, t: rt, s, ok: s.last != null && s.last >= 0.8 };
  });
}
/* Kurzform für die Themenliste: nur die offenen Voraussetzungen zählen (Details auf der Themenseite) */
function reqOpenText(t) {
  const open = reqInfo(t).filter(r => !r.ok);
  if (!open.length) return "Voraussetzungen erfüllt";
  if (open.length === 1)
    return `Noch offen: ${esc(open[0].t.title)}${open[0].s.last != null ? " (" + pct(open[0].s.last) + ")" : ""}`;
  return `Noch ${open.length} Themen offen`;
}
function reqHint(r) {
  const s = r.s;
  if (r.missing) return "Dieses Thema fehlt gerade (Lektion nicht geladen) – bitte im Bericht melden.";
  if (s.status === "locked") return "Noch gesperrt – zuerst dessen Voraussetzungen schaffen.";
  if (s.status === "new") return "Noch nicht geübt – Thema öffnen und die Übungen machen.";
  if (r.ok) return "Erfüllt.";
  const due = topicDue(r.id);
  return (
    "Mit „Zeigen, dass ich es kann“ jederzeit möglich" +
    (due && due > endOfDay()
      ? ` – sonst Wiederholung ${relDays(due)} (${fmtDate(due)})`
      : " – Wiederholung ist heute fällig") +
    "."
  );
}
function topicBadge(t) {
  const s = S.topics[t.id];
  if (s.status === "locked") return '<span class="badge locked">Gesperrt</span>';
  if (s.status === "new") return '<span class="badge new">Neu</span>';
  const due = topicDue(t.id);
  if (due <= endOfDay()) return '<span class="badge due">Fällig</span>';
  return `<span class="badge">${relDays(due)}</span>`;
}
function renderTopics() {
  let h = `<h2>Themen</h2>${placementTopicRow()}`;
  if (!TOPICS.length) {
    app().innerHTML =
      h +
      `<p class="muted">${ptOn() ? "Deine Themen erscheinen hier nach dem Einstufungstest. Claude baut sie aus deinem Ergebnis." : "Noch keine Themen."}</p>`;
    return;
  }
  if (pruefOn())
    h += `<p class="muted">🔍 Prüfmodus an: Auch gesperrte Themen lassen sich öffnen und durchsehen (Einstellungen).</p>`;
  h += `<p class="muted">Ein Thema wird frei, sobald alle seine Voraussetzungen mit mindestens 80 % sitzen.</p><div class="btnrow" style="margin:0 0 12px"><button class="btn ghost" data-act="grammar">📖 Grammatik-Übersicht</button></div><div class="card" style="padding:4px 14px">`;
  TOPICS.forEach((t, i) => {
    const s = S.topics[t.id],
      lk = s.status === "locked";
    const sub = subParent(t, new Set(TOPICS.map(x => x.id)));
    h += `<button class="titem${lk ? " locked" : ""}${sub ? " sub" : ""}" data-act="topic" data-id="${esc(t.id)}"><span class="num">${topicNum(t)}</span><span class="body"><b>${esc(t.title)}</b><div class="fi">${esc(t.fi)} · ${esc(t.lvl)}</div>${lk && t.req.length ? `<div class="req">🔒 ${reqOpenText(t)}</div>` : ""}${s.last != null ? `<div class="bar"><i style="width:${Math.round(s.last * 100)}%"></i></div>` : ""}</span>${topicBadge(t)}</button>`;
  });
  app().innerHTML = h + "</div>";
}
/* Sicherungsdatei vor einem gefährlichen Schritt. Rückgabe false = nicht gesichert → Schritt abbrechen */
async function backupBefore(name) {
  const txt = JSON.stringify(S);
  if (CAN_SHARE_FILE()) {
    try {
      await navigator.share({
        files: [new File([txt], name, { type: "application/json" })],
        title: APP.name + "-Sicherung"
      });
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return false;
    }
  }
  try {
    dl(txt, name, "application/json");
    return true;
  } catch (e) {
    return false;
  }
}
const confirmOk = (v, word) => {
  v = String(v || "")
    .trim()
    .toUpperCase()
    .replace(/OE/g, "Ö")
    .replace(/UE/g, "Ü");
  return v === word;
};
function deletedCopy() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY + "-vor-loeschen"));
    return o && typeof o.topics === "object" && hasProgress(o) ? o : null;
  } catch (e) {
    return null;
  }
}
async function doDeleteAll() {
  if (!confirmOk($("#delconf").value, "LÖSCHEN")) return;
  if (!(await backupBefore(APP.id + "-vor-dem-loeschen-" + todayKey() + ".json"))) {
    toast("Sicherung abgebrochen – es wurde nichts gelöscht");
    return;
  }
  /* Speicher voll (S-1012-126): alte Lösch-Kopie weg (sie würde sonst einen falschen Stand zurückholen), noch ein Versuch;
     klappt es nicht, wird erst nach einem zweiten Tippen gelöscht – Rückgängig dann nur mit der Sicherungsdatei */
  let copied = safeCopy("-vor-loeschen", S);
  if (!copied) {
    try {
      localStorage.removeItem(KEY + "-vor-loeschen");
    } catch (e) {}
    copied = safeCopy("-vor-loeschen", S);
  }
  if (!copied && !(DEL_NOCOPY > Date.now())) {
    DEL_NOCOPY = Date.now() + 120000;
    toast(
      "Gerätespeicher voll – „Rückgängig“ ginge nur mit der eben gespeicherten Sicherungsdatei. Nichts gelöscht. Zum Löschen trotzdem noch einmal tippen."
    );
    return;
  }
  DEL_NOCOPY = 0;
  S = defaultState();
  S.wiped = Date.now(); /* Merkzeichen: ein Gerät mit altem Stand darf den gelöschten Fortschritt nicht zurückbringen */
  migrate();
  save();
  CUR = { tab: "today", arg: null };
  render();
  toast(
    copied
      ? "Fortschritt gelöscht – Sicherung gespeichert. Rückgängig unter " + SET_NAME + "."
      : "Fortschritt gelöscht. Rückgängig nur über „Sicherung einspielen“ mit der eben gespeicherten Datei."
  );
}
let DEL_NOCOPY = 0;
/* E-1207-40 (A-4): Stand vor dem letzten Einspielen zurückholen, solange die Kopie jünger als COPY_DAYS ist */
function importCopy() {
  try {
    const t = copyTimes()["-vor-import"] || 0;
    if (!(t > Date.now() - COPY_DAYS * DAY)) return null;
    const o = JSON.parse(localStorage.getItem(KEY + "-vor-import"));
    return o && typeof o.topics === "object" ? { o, t } : null;
  } catch (e) {
    return null;
  }
}
function importUndoHTML() {
  const c = importCopy();
  return c
    ? `<div class="card" style="margin-top:12px"><b>Sicherung eingespielt am ${fmtDate(c.t)}</b><p class="muted">Der Stand davor (${esc(stateSummary(c.o))}) liegt noch auf diesem Gerät.</p><div class="btnrow"><button class="btn ghost" data-act="undoimport">Stand vor dem Einspielen zurückholen</button></div></div>`
    : "";
}
function undoImport() {
  const c = importCopy();
  if (!c) {
    toast("Keine Kopie vom Einspielen gefunden");
    return;
  }
  if (
    !confirm(
      `Den Stand von vor dem Einspielen zurückholen (${stateSummary(c.o)})? Der eingespielte Stand wird ersetzt; eine Kopie davon bleibt.`
    )
  )
    return;
  try {
    replaceState(c.o, "-vor-wiederherstellung");
  } catch (e) {
    toast("Die Kopie ist nicht lesbar – bitte eine Sicherungsdatei einspielen");
    return;
  }
  try {
    localStorage.removeItem(KEY + "-vor-import");
  } catch (e) {}
  CUR = { tab: "today", arg: null };
  render();
  toast("Stand vor dem Einspielen zurückgeholt ✓");
}
function undoDelete() {
  const o = deletedCopy();
  if (!o) {
    toast("Keine gelöschte Kopie gefunden");
    return;
  }
  try {
    replaceState(o, "-vor-wiederherstellung");
  } catch (e) {
    toast("Die gelöschte Kopie ist nicht lesbar – bitte die Sicherungsdatei einspielen");
    return;
  }
  CUR = { tab: "today", arg: null };
  render();
  toast("Gelöschter Stand wiederhergestellt ✓");
}
async function doResetTopic(id) {
  if (!confirmOk($("#topconf").value, "ZURÜCKSETZEN")) return;
  /* Auswahl vor dem Speichern der Sicherung lesen: währenddessen kann die Ansicht neu gezeichnet werden */
  const voc = !!($("#resetvoc") && $("#resetvoc").checked);
  if (!(await backupBefore(APP.id + "-vor-zuruecksetzen-" + id + "-" + todayKey() + ".json"))) {
    toast("Sicherung abgebrochen – nichts zurückgesetzt");
    return;
  }
  resetTopic(id, voc);
}
function resetTopic(id, voc) {
  const t = T(id);
  if (!t) return;
  if (voc === undefined) voc = !!($("#resetvoc") && $("#resetvoc").checked);
  const oldVocab = S.topics[id] && S.topics[id].vocabDone;
  /* S-1014-25: Kopie + Angabe, welches Thema wann – für „Zurücksetzen rückgängig machen“ */
  if (safeCopy("-vor-reset", S))
    try {
      localStorage.setItem(KEY + "-vor-reset-info", JSON.stringify({ id, at: Date.now() }));
    } catch (e) {}
  /* Merkzeichen für den Abgleich: ältere Stände dieses Themas (und ggf. seiner Vokabeln) gelten als überholt */
  S.resets = { ...(S.resets || {}), [id]: { at: Date.now(), voc } };
  S.topics[id] = {
    status: "new",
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
  if (S.active && S.active.id === id) {
    endActive();
    if (SESSION && SESSION.id === id) SESSION = null;
  }
  if (S.exToday) S.exToday.k = S.exToday.k.filter(k => !k.startsWith(id + ":"));
  if (S.exLog) for (const k in S.exLog) if (k.startsWith(id + ":")) delete S.exLog[k];
  if (voc)
    t.v.forEach((w, i) => {
      delete S.cards[id + "-" + i];
      delete S.cards[id + "-" + i + "-r"];
    });
  /* Vokabeln behalten → Schritt „Wörter lernen“ bleibt erledigt; Vokabeln neu → Wörter kommen wieder zuerst */ else if (
    oldVocab ||
    topicVocabIds(id).every(x => S.cards[x] && !S.cards[x].isNew)
  )
    S.topics[id].vocabDone = oldVocab || "reset";
  save();
  render();
  scrollTo(0, 0);
  toast("„" + t.title + "“ zurückgesetzt" + (voc ? " – inklusive Vokabeln" : "") + " – rückgängig auf der Themenseite");
}
/* ---------- „Zurücksetzen rückgängig machen“ (S-1014-25, nach einem versehentlichen Zurücksetzen) ----------
   Nutzt die Kopie von unmittelbar vor dem letzten Zurücksetzen auf diesem Gerät. Angeboten, solange das Thema seitdem
   nicht wieder geübt wurde; stellt den ganzen Stand von vorher her (wie „Gelöschten Stand wiederherstellen“) – der
   Abgleich behandelt das Zurücksetzen danach als überholt (replaceState → restoreWins). */
function resetUndoInfo() {
  try {
    const i = JSON.parse(localStorage.getItem(KEY + "-vor-reset-info"));
    if (!i || !i.id || !T(i.id) || !S.topics[i.id]) return null;
    if (topicAct(S.topics[i.id]) > i.at) return null;
    const o = JSON.parse(localStorage.getItem(KEY + "-vor-reset"));
    if (!o || typeof o.topics !== "object" || !o.cards || !o.topics[i.id]) return null;
    return { ...i, o };
  } catch (e) {
    return null;
  }
}
function resetUndoHTML(id) {
  const r = resetUndoInfo();
  if (!r || (id && r.id !== id)) return "";
  return `<div class="card" style="border:2px solid var(--lakka)"><b>Versehentlich zurückgesetzt?</b><p class="muted">„${esc(T(r.id).title)}“ wurde am ${fmtDate(r.at)} um ${new Date(r.at).toLocaleTimeString(APP.locale, { hour: "2-digit", minute: "2-digit" })} zurückgesetzt. Auf diesem Gerät gibt es noch den Stand von unmittelbar davor. Wiederherstellen setzt die ganze App auf diesen Stand zurück – was seitdem geübt wurde, geht verloren.</p><div class="btnrow"><button class="btn" data-act="undoreset">Zurücksetzen rückgängig machen</button></div></div>`;
}
function undoReset(b) {
  const r = resetUndoInfo();
  if (!r) return toast("Keine Kopie von vor dem Zurücksetzen gefunden");
  if (b && !b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = "Sicher? Nochmal tippen";
    return;
  }
  try {
    replaceState(r.o, "-vor-wiederherstellung");
  } catch (e) {
    return toast("Die Kopie ist nicht lesbar – bitte eine Sicherungsdatei einspielen");
  }
  try {
    localStorage.removeItem(KEY + "-vor-reset-info");
  } catch (e) {}
  CUR = { tab: "topics", arg: r.id };
  render();
  toast("Zurücksetzen rückgängig gemacht ✓");
}
/* Themenseite: Opettajas Übungen und Claudes Prüfung */
function genTopicCard(id) {
  const sets = (S.genReview || []).filter(x => x.topic === id);
  if (!sets.length) return "";
  const all = sets.flatMap(x => x.ex),
    ok = all.filter(e => (genVerdictOf(e.gid) || {}).ok).length,
    bad = all.filter(e => {
      const v = genVerdictOf(e.gid);
      return v && !v.ok;
    }),
    open = all.length - ok - bad.length;
  return `<div class="card"><div class="label">${APP.teacher}s Übungen · Prüfung durch Claude</div><p class="muted" style="margin:0">${all.length} erzeugt: <b style="color:var(--kuusi)">${ok} ✓ korrekt</b> · <b style="color:var(--puolukka)">${bad.length} ✗ fehlerhaft</b> · ${open} noch ungeprüft</p>${bad
    .map(e => {
      const v = genVerdictOf(e.gid);
      return `<div class="err"><div>${esc(promptText(e))}</div><div class="u">KI-Lösung: ${esc(expectedText(e))}</div><div class="r">Richtig: ${esc(v.korrektur || "–")}${v.grund ? " · " + esc(v.grund) : ""}</div></div>`;
    })
    .join("")}</div>`;
}
function renderTopic(id) {
  const t = T(id),
    s = S.topics[id];
  let h = `<button class="back" data-act="back">‹ Alle Themen</button><p class="ftitle">${esc(t.fi)}</p><h2 style="margin-top:6px">${esc(t.title)}</h2>`;
  if (s.status !== "locked" && reqInfo(t).length)
    h += `<p class="muted" style="margin:-4px 0 12px">Baut auf: ${reqInfo(t)
      .map(r => esc(r.t.title))
      .join(", ")}</p>`;
  if (s.status === "locked") {
    h += `<div class="card"><div class="label">🔒 Noch gesperrt</div><p>Dieses Thema wird frei, sobald <b>alle</b> Voraussetzungen beim letzten Ergebnis mindestens 80 % haben. Gezählt wird der erste Versuch jeder Übung.</p>${reqInfo(
      t
    )
      .map(
        r =>
          `<div class="reqrow"><div class="rq"><b>${esc(r.t.title)}</b> <span class="req"><span class="${r.ok ? "ok" : "no"}">${r.ok ? "✓" : "✗"}</span></span><small>${r.s.last != null ? "Zuletzt " + pct(r.s.last) + " · " : ""}${esc(reqHint(r))}</small></div>${r.ok || r.missing ? "" : r.s.status === "learning" && !(S.active && S.active.id === r.id) ? `<button class="btn sm" data-act="unlock" data-id="${r.id}">Zeigen, dass ich es kann</button>` : `<button class="btn sm ghost" data-act="topic" data-id="${r.id}">Öffnen</button>`}</div>`
      )
      .join("")}</div>`;
    /* Stockt eine Voraussetzung (3 Freischaltversuche unter 80 %): die Wörter dieses Themas schon vorab lernen (E-1007-62) */
    if (t.req.some(r => ((S.topics[r] || {}).unlockFails || 0) >= 3) && t.v.length && topicWords(t))
      h += `<div class="card"><div class="label">Schon vorbereiten</div><p class="muted">Eine Voraussetzung hakt gerade. Damit du trotzdem weiterkommst, kannst du die ${t.v.length} Wörter dieses Themas schon jetzt lernen – die Übungen kommen, sobald es frei ist.</p><button class="btn ghost" data-act="prevocab" data-id="${esc(t.id)}">Wörter vorab lernen</button></div>`;
    if (pruefOn()) {
      h += pruefPreviewHTML(t, true);
      app().innerHTML = h;
      app().querySelectorAll(".theory").forEach(decorateTheory);
      return;
    }
    app().innerHTML = h;
    return;
  }
  let act;
  const due = topicDue(id),
    wtx = weakPlanText(id);
  if (S.active && S.active.id === id)
    act = `<p>Du warst bei Aufgabe ${Math.min(S.active.idx + 1, S.active.idxs.length)} von ${S.active.idxs.length}. Alles bis hierhin ist gespeichert.</p><button class="btn" data-act="resume">Pausierte Runde fortsetzen</button><p class="aiflagp"><a href="#" class="aiflag" data-act="discard">Runde verwerfen und neu beginnen</a></p>`;
  else if (s.status === "new" && isWordPack(t))
    act = `<div class="label">Wortschatz-Paket</div><p>Lies die Erklärungen unten. Mit „Wörter übernehmen“ kommen die ${t.v.length} Wörter in deine ${esc(APP.vocabName || "Vokabeln")} (in beide Richtungen, so viele pro Tag wie eingestellt). Die Übungen des Pakets kommen danach als Wiederholung.</p><button class="btn" data-act="wordpack" data-id="${id}">Wörter übernehmen</button>`;
  else if (s.status === "new" && !vocabReady(id)) {
    const pr = topicVocabProgress(id);
    act = `<div class="label">Nächster Schritt: Wörter lernen</div><p>Lies die Theorie unten, dann lerne die ${t.v.length} Wörter dieses Themas – in beide Richtungen. Sobald du jedes Wort einmal gewusst hast, werden die Übungen frei.</p>${pr.ok ? `<div class="bar" style="margin:0 0 10px"><i style="width:${Math.round((pr.ok / pr.all) * 100)}%"></i></div><p class="muted" style="margin-top:-4px">${pr.ok} von ${pr.all} Karten geschafft</p>` : ""}<button class="btn" data-act="tvocab" data-id="${id}">${pr.ok ? "Weiterlernen" : "Wörter dieses Themas lernen"}</button><p class="aiflagp"><a href="#" class="aiflag" data-act="tvskip" data-id="${id}">Wörter kenne ich schon – direkt zu den Übungen</a></p>`;
  } else if (s.status === "new" && stepNow(id) >= 0) {
    /* Lernschritte (S-1014-1) */
    const st = topicSteps(t),
      k = stepNow(id);
    act = `<div class="label">${k < st.length ? `Lernschritt ${k + 1} von ${st.length}` : "Alle Lernschritte geschafft"}</div><div class="bar" style="margin:0 0 10px"><i style="width:${Math.round((k / st.length) * 100)}%"></i></div>${st
      .map(
        (x, i) =>
          `<div class="reqrow"><div class="rq"><span class="req"><span class="${i < k ? "ok" : "no"}">${i < k ? "✓" : i + 1}</span></span> ${i === k ? `<b>${esc(x.t)}</b>` : esc(x.t)}</div></div>`
      )
      .join(
        ""
      )}${k < st.length ? `<p class="muted">Lies den Theorie-Abschnitt zu diesem Schritt unten, dann übe nur ihn. Ab 80 % kommt der nächste Schritt dazu.</p><button class="btn" data-act="steplearn" data-id="${id}">Schritt ${k + 1} üben: ${esc(st[k].t)}</button>` : `<p class="muted">Jetzt die Abschlussrunde mit Übungen aus dem ganzen Thema – danach gilt das Thema als gelernt und kommt in deine Wiederholungen.</p><button class="btn" data-act="learn" data-id="${id}">Abschlussrunde starten</button>`}`;
  } else if (s.status === "new")
    act = `<div class="label">Nächster Schritt: Übungen</div><button class="btn" data-act="learn" data-id="${id}">Zu den Übungen</button>`;
  else if (due <= endOfDay())
    act = `${wtx ? `<p class="muted">${esc(wtx)}</p>` : ""}<button class="btn" data-act="review" data-id="${id}">Wiederholung starten</button>`;
  else
    act = `<p class="muted">Nächste geplante Wiederholung: ${relDays(due)} (${fmtDate(due)}). ${wtx ? esc(wtx) + " " : ""}Extra-Übung ändert den Plan nicht (Fehler in freien Antworten können das Thema aber vorziehen).</p><button class="btn ghost" data-act="extra" data-id="${id}">Extra üben</button>`;
  if (s.status === "learning" && !t.wort && !(S.active && S.active.id === id) && (s.last ?? 0) < 0.8) {
    const blocks = TOPICS.filter(x => x.req.includes(id) && S.topics[x.id].status === "locked");
    act += `<button class="btn${due <= endOfDay() ? " ghost" : ""}" style="margin-top:8px" data-act="unlock" data-id="${id}">Zeigen, dass ich es kann</button><p class="muted" style="margin:6px 0 0">Eine längere Runde: ${t.ex.length > UNLOCK_MAX ? `${UNLOCK_MAX} Übungen aus ${t.ex.length}` : `alle ${t.ex.length} Übungen`}, zählt wie eine Wiederholung. Schaffst du 80 %, ${blocks.length ? "wird frei: " + blocks.map(x => esc(x.title)).join(", ") : "gilt das Thema als sicher"}.</p>`;
  }
  if (s.status === "learning" && !(S.active && S.active.id === id) && genUnlockedFor(id) && aiReady())
    act += `<button class="btn ghost" style="margin-top:8px" data-act="gen" data-id="${id}">Neue Übungen anfordern</button><p class="muted" style="margin:6px 0 0">${APP.teacher} schreibt neue Sätze zu diesem Thema. Sobald Claude sie geprüft hat, kommen sie zufällig in deine Wiederholungen – vorher nicht, damit du nichts Falsches lernst. Vorrat: ${genStock(id)} neue.</p>`;
  /* Schritt-Leiste bei neuen Themen (E-1007-71): Theorie → Wörter → Übungen, die Aktion steht oben */
  if (s.status === "new" && !(S.active && S.active.id === id)) {
    const tw = topicWords(t),
      cur = vocabReady(id) ? (tw ? 3 : 2) : 2;
    h += `<div class="steps">${(tw ? ["Theorie lesen", "Wörter lernen", "Übungen"] : ["Theorie lesen", "Übungen"])
      .map(
        (x, i) =>
          `<span class="${i + 1 < cur ? "done" : i + 1 === cur ? "cur" : ""}">${i + 1 < cur ? "✓" : i + 1} ${x}</span>`
      )
      .join("")}</div>`;
  }
  h += `<div class="card">${act}</div>`;
  if (s.ai && s.ai.feedback)
    h += `<div class="teacher"><div class="label">${APP.teacher}s letzte Notiz</div><p>${esc(s.ai.feedback)}</p>${(s.ai.tips || []).map(x => `<p class="muted">Tipp: ${esc(x)}</p>`).join("")}</div>`;
  const vocabList = !topicWords(t)
    ? ""
    : `<details class="card fold"${s.status === "new" ? " open" : ""}><summary><b>Wörter in diesem Thema</b><small class="muted"> · ${t.v.length}</small></summary><div class="theory" style="padding:0;border:0;box-shadow:none;margin:0"><p class="muted">Lies sie dir einmal laut durch – in den Übungen kommen sie vor. Danach landen sie automatisch in deinen Vokabelkarten.</p>${vocabListHTML(t.v)}</div></details>`;
  /* Am Ende der Theorie den nächsten Schritt noch einmal anbieten (nur bei neuen Themen, wo man oben anfängt) */
  const again =
    s.status === "new" && !(S.active && S.active.id === id)
      ? `<div class="btnrow" style="margin-top:4px">${vocabReady(id) ? (stepNow(id) >= 0 && stepNow(id) < topicSteps(t).length ? `<button class="btn ghost" data-act="steplearn" data-id="${id}">Weiter: Schritt ${stepNow(id) + 1} üben</button>` : `<button class="btn ghost" data-act="learn" data-id="${id}">Weiter zu den Übungen</button>`) : `<button class="btn ghost" data-act="tvocab" data-id="${id}">Weiter: Wörter lernen</button>`}</div>`
      : "";
  h += resetUndoHTML(id);
  h += `<div class="card theory">${s.status === "new" && stepNow(id) >= 0 ? stepTheory(t, stepNow(id)) : t.th}${again}${exFlagLink(id, -1)}</div>${vocabList}
  ${genTopicCard(id)}${practiceCardHTML(id)}
  <div class="card"><div class="label">Frag ${APP.teacher}</div><p class="muted">Etwas unklar? Frag einfach.</p><div style="display:flex;gap:8px"><input id="askq" class="inp" placeholder="${APP.askPlaceholder}" autocomplete="off"><button class="btn sm" data-act="ask" data-id="${id}">Fragen</button></div><div id="askres"></div></div>`;
  const hasCards = t.v.some((w, i) => S.cards[id + "-" + i] && !S.cards[id + "-" + i].isNew);
  /* Zurücksetzen eingeklappt und erst, wenn es etwas zurückzusetzen gibt (Ergebnis, gelernte Wörter) */
  if (s.status === "learning" || s.last != null || hasCards || s.vocabDone)
    h += `<details class="card fold reset"><summary><b>Thema zurücksetzen …</b></summary><p class="muted">Das Thema startet wieder als neues Thema – mit allen Übungen. Ergebnisse, Wiederholungsplan, eine unterbrochene Übung und ${APP.teacher}s Notizen zu diesem Thema werden gelöscht. Andere Themen bleiben unverändert.</p>${hasCards ? `<label style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><input type="checkbox" id="resetvoc"> Auch die Vokabeln dieses Themas neu lernen</label>` : ""}<div id="topresetbox"><button class="btn ghost" data-act="resettopic" data-id="${id}">Thema zurücksetzen</button></div></details>`;
  if (pruefOn()) h += pruefPreviewHTML(t, false);
  app().innerHTML = h;
  app().querySelectorAll(".theory").forEach(decorateTheory);
}
/* ---------- Prüfmodus (S-1013-37, Wunsch Matthias) ----------
   Nur auf diesem Gerät (CFG.pruef, wird nicht synchronisiert): jedes Thema – auch gesperrte – zeigt Theorie, Wörter und
   alle Übungen mit Lösung zum Durchsehen. Ändert weder Lernstand noch Freischaltung; geübt wird weiter nur in freien
   Themen. Gedacht zum Prüfen der Inhalte (z. B. Deutsch-Trainer durch Matthias). */
const pruefOn = () => !!CFG.pruef;
const PRUEF_ART = {
  mc: "Auswahl",
  gap: "Lücke",
  tr: "Übersetzung",
  ord: "Satz ordnen",
  tab: "Tabelle",
  luk: "Lückentext",
  zuo: "Zuordnen",
  les: "Lesetext",
  sch: "Schreibaufgabe",
  dlg: "Dialog"
};
function pruefPreviewHTML(t, locked) {
  const theory = locked
    ? `<div class="card theory">${t.th || ""}</div><details class="card fold"><summary><b>Wörter in diesem Thema</b><small class="muted"> · ${t.v.length}</small></summary><div class="theory" style="padding:0;border:0;box-shadow:none;margin:0">${vocabListHTML(t.v)}</div></details>`
    : "";
  const n = t.ex.filter(e => !e.aus).length;
  return `${theory}<details class="card fold pruef"><summary><b>🔍 Prüfmodus: alle Übungen mit Lösung</b><small class="muted"> · ${n}${n < t.ex.length ? ` (+${t.ex.length - n} ausgeblendet)` : ""}</small></summary>${t.ex
    .map((e, i) =>
      e.aus
        ? ""
        : `<details class="pex"><summary>${i}. ${esc(PRUEF_ART[e.t] || e.t)}${e.aus ? " · ausgeblendet" : ""}: ${esc(cut(promptText(e), 90))}</summary><pre>${esc(exDescribe(e))}</pre><p><b>Lösung:</b> ${esc(solutionText(e))}</p>${e.h ? `<p class="muted">Hinweis: ${esc(e.h)}</p>` : ""}${e.x ? `<p class="muted">Erklärung: ${esc(e.x)}</p>` : ""}</details>`
    )
    .join("")}</details>`;
}
