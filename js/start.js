/* Lern-Engine – start.js: Ereignisse (Klicks, Eingaben), Rettungsansicht, Start der App. Wird zuletzt geladen.
   Alle Dateien teilen sich den globalen Bereich und werden in der Reihenfolge aus index.html geladen. */
/* ============================================================
   EVENTS
   ============================================================ */
const A = {
  say: t => speak(t),
  theme: k => {
    S.settings.theme = k;
    applyTheme();
    save();
    render();
  },
  setup: () => {
    SESSION = null;
    CUR = { tab: "setup", arg: null };
    render();
    scrollTo(0, 0);
  },
  setupdone: () => {
    CFG.setupDone = true;
    saveCfg();
    CUR = { tab: "today", arg: null };
    render();
    scrollTo(0, 0);
  },
  login: () => doAuth("login"),
  signup: () => doAuth("signup"),
  logout: (id, b) => {
    if (!b.dataset.sure) {
      b.dataset.sure = "1";
      b.textContent = "Wirklich abmelden?";
      return;
    }
    CFG.session = null;
    saveCfg();
    setSync("local");
    render();
  },
  aisave: () => aiSave(),
  glossmerk: (_, b) => glossMerk(b),
  peek: () => peekOpen(),
  gloss: (w, el) => {
    if (el.classList.contains("on")) {
      closeGloss();
      return;
    }
    showGloss(w, el);
  },
  aidiag: () => {
    if (!$("#aidiagbox")) {
      SESSION = null;
      CUR = { tab: "settings", arg: null };
      render();
    }
    const b = $("#aidiagbox");
    b.scrollIntoView({ behavior: "smooth", block: "center" });
    aiDiagnose();
  },
  snaps: () => listSnaps(),
  loadsnap: (day, b) => loadSnap(day, b),
  autofile: () => setupAutoFile(false).then(ok => ok && render()),
  resettopic: id => {
    $("#topresetbox").innerHTML =
      `<p>Zur Bestätigung <b>ZURÜCKSETZEN</b> eintippen. Vorher wird automatisch eine Sicherungsdatei gespeichert.</p><input id="topconf" class="inp" autocomplete="off" autocapitalize="characters" spellcheck="false" autocorrect="off" placeholder="ZURÜCKSETZEN"><div class="btnrow"><button class="btn ghost" data-act="topresetno">Abbrechen</button><button class="btn danger" id="topgo" data-act="topresetgo" data-id="${id}" disabled>Thema zurücksetzen</button></div>`;
    $("#topconf").focus();
  },
  topresetgo: id => doResetTopic(id),
  topresetno: () => render(),
  autofilechange: () => setupAutoFile(true).then(ok => ok && render()),
  autofileoff: (id, b) => {
    if (!b.dataset.sure) {
      b.dataset.sure = "1";
      b.textContent = "Wirklich aus?";
      return;
    }
    stopAutoFile().then(() => render());
  },
  fileperm: () => writeAutoFile(true).then(() => render()),
  offline: () => downloadOffline(),
  resume: () => openSession(),
  // „Pause“: die Runde bleibt in S.active gespeichert und kann später (auch auf dem anderen Gerät) fortgesetzt werden
  abort: () => {
    const id = SESSION && SESSION.id;
    save();
    SESSION = null;
    CUR = id && T(id) ? { tab: "topics", arg: id } : { tab: "today", arg: null };
    render();
  },
  discard: () => {
    endActive();
    save();
    render();
  },
  startanyway: () => {
    const f = PENDING_START;
    PENDING_START = null;
    endActive();
    save();
    if (f) f();
    else render();
  },
  download: () => downloadBackup(),
  sharebackup: () => shareBackup(),
  backuplater: () => {
    CFG.backupSnooze = Date.now() + DAY;
    saveCfg();
    render();
  },
  listen: () => startListen(),
  listens: () => startListenS(),
  listend: () => startListenS(true),
  leshear: () => lesHear(),
  lesshow: () => lesShow(),
  lscheck: () => checkListenS(false),
  lsreveal: () => checkListenS(true),
  lsselfok: () => listenSelfOk(SESSION),
  lsnext: () => {
    SESSION.idx++;
    renderListenS();
  },
  errtrain: guardActive(() => startErrors()),
  mix: guardActive(() => startMix()),
  longcheck: guardActive(() => startCheck()),
  gen: (id, b) => startGen(id, b),
  lcheck: () => checkListen(),
  ldunno: () => checkListen(true),
  lnext: () => {
    SESSION.idx++;
    renderListen();
  },
  /* S-1013-37: Prüfmodus nur auf diesem Gerät (CFG, nicht synchronisiert) */
  togglepruef: () => {
    CFG.pruef = !CFG.pruef;
    saveCfg();
    render();
  },
  togglereport: () => {
    S.settings.cloudReport = !S.settings.cloudReport;
    save();
    render();
    if (S.settings.cloudReport) reportUpload(true).then(() => CUR.tab === "settings" && render());
  },
  toggleauto: () => {
    S.settings.autoplay = !S.settings.autoplay;
    save();
    render();
  },
  toggleweak: () => {
    S.settings.weakPlan = S.settings.weakPlan === false;
    save();
    render();
  },
  /* E-1203-9: Neue Übungen von der App-KI an/aus (überschreibt den Standard der App) */
  toggleaigen: () => {
    S.settings.aiGen = !aiGenOn();
    save();
    render();
  },
  toggleslow: () => {
    S.settings.slow = !S.settings.slow;
    save();
    render();
  },
  allwords: () => {
    CUR.allWords = !CUR.allWords;
    render();
  },
  tab: id => {
    SESSION = null;
    CUR = { tab: id, arg: null };
    render();
    scrollTo(0, 0);
  },
  topic: id => {
    SESSION = null;
    CUR = { tab: "topics", arg: id };
    render();
    scrollTo(0, 0);
  },
  grammar: () => {
    SESSION = null;
    CUR = { tab: "topics", arg: null, view: "grammar" };
    render();
    scrollTo(0, 0);
  },
  back: () => {
    CUR.arg = null;
    CUR.view = null;
    render();
  },
  learn: guardActive(id => startSession(id, "learn")),
  steplearn: guardActive(id => startStep(id)),
  wordpack: guardActive(id => wordPackTake(id)),
  tvocab: id => startTopicVocab(id),
  prevocab: id => {
    const t = T(id);
    if (!t) return;
    addCards(t);
    save();
    startTopicVocab(id);
  },
  reportnow: () => {
    SESSION = null;
    CUR = { tab: "settings", arg: null };
    render();
    A.report();
    const o = $("#out");
    if (o) o.scrollIntoView({ behavior: "smooth", block: "center" });
  },
  tvskip: id => {
    S.topics[id].vocabDone = "skip";
    save();
    render();
  },
  review: guardActive(id => startSession(id, "review")),
  unlock: guardActive(id => startSession(id, "unlock")),
  extra: guardActive(id => startSession(id, "extra")),
  mc: i => answerMC(+i),
  check: () => checkAnswer(),
  lpick: id => lesPick(id),
  dunno: () => dunno(),
  next: () => nextEx(),
  ansedit: () => ansEdit(),
  prevex: () => prevEx(),
  selfok: () => selfJudge(true),
  selfno: () => selfJudge(false),
  selftypo: () => typoToggle(),
  typotoggle: () => typoToggle(),
  pick: i => {
    if (SESSION.locked) return;
    SESSION.cur.picked.push(+i);
    renderOrd();
  },
  unpick: i => {
    if (SESSION.locked) return;
    SESSION.cur.picked.splice(+i, 1);
    renderOrd();
  },
  rate: k => rateTopic(k),
  vhint: () => showVocabHint(),
  askex: () => {
    const b = $("#askex");
    if (!b) return;
    b.innerHTML = `<div style="display:flex;gap:8px;margin-top:10px"><input id="askexq" class="inp" placeholder="${SESSION && SESSION.kind === "vocab" ? "z. B. Beispielsatz? Merkhilfe?" : "Deine Frage zu dieser Aufgabe …"}" autocomplete="off"><button class="btn sm" data-act="askexgo">Fragen</button></div><div id="askexres"></div>`;
    $("#askexq").focus();
  },
  askexgo: () => askExercise(),
  unlearned: (id, b) => {
    const [tid, ei] = id.split("|"),
      ex = (T(tid) || { ex: [] }).ex[+ei];
    if (!ex) return;
    const on = unlearnedToggle(tid, +ei, promptText(ex));
    save();
    b.textContent = unlearnedLabel(on);
    if (on) toast("Gemeldet – Claude schaut sich die Übung an");
  },
  /* E-1009-20: Fehler melden – erst Textfeld, dann „Melden“; ist schon gemeldet, nimmt Tippen zurück */
  exflag: (id, b) => {
    const [tid, ei] = id.split("|"),
      box = b.parentElement.nextElementSibling;
    if (exFlagOn(tid, +ei)) {
      exFlagSet(tid, +ei, "", null);
      save();
      b.textContent = exFlagLabel(false, +ei);
      return;
    }
    if (!box) return;
    box.innerHTML = `<div style="display:flex;gap:8px;margin:6px 0 10px"><input id="exflagq" class="inp" maxlength="300" placeholder="Was ist falsch? (kurz)" autocomplete="off"><button class="btn sm" data-act="exflaggo" data-id="${esc(id)}">Melden</button></div>`;
    $("#exflagq").focus();
  },
  exflaggo: (id, b) => {
    const [tid, ei] = id.split("|"),
      t = T(tid),
      ex = t && +ei >= 0 ? t.ex[+ei] : null,
      box = b.closest(".exflagbox"),
      link = box && box.previousElementSibling && box.previousElementSibling.querySelector('[data-act="exflag"]');
    exFlagSet(tid, +ei, ex ? promptText(ex) : "", ($("#exflagq").value || "").trim());
    save();
    if (box) box.innerHTML = "";
    if (link) link.textContent = exFlagLabel(true, +ei);
    toast("Danke – Claude prüft die Meldung beim nächsten Bericht");
  },
  aiflag: (id, b) => {
    const e = (S.aiAudit || []).find(x => x.id === id);
    if (!e) {
      /* anerkannte Vokabel-Antwort, deren Protokolleintrag schon weggefallen ist (E-1008-59) */
      const va = (S.vocAlt || []).find(x => x.aid === id);
      /* Wort-Erklärung, deren Protokolleintrag schon weggefallen ist (E-1203-2, K-VO-4) */
      const gl = !va && Object.values(S.gloss || {}).find(g => g && g.aid === id);
      if (gl) {
        glossFlag(id, !gl.x);
        save();
        b.textContent = gl.x
          ? "✓ markiert – wird nicht mehr gezeigt (nochmal tippen = zurücknehmen)"
          : "KI lag falsch?";
        return;
      }
      if (va) {
        vocAltFlag(id, !va.x);
        save();
        b.textContent = va.x ? "✓ markiert – gilt nicht mehr (nochmal tippen = zurücknehmen)" : "KI lag falsch?";
        return;
      }
      toast("Eintrag nicht mehr vorhanden");
      return;
    }
    e.flag = !e.flag;
    aiModelStat(e.m, "flag", e.flag ? 1 : -1);
    vocAltFlag(id, e.flag);
    glossFlag(id, e.flag);
    S.aiAudit = auditCap(S.aiAudit);
    save();
    b.textContent = e.flag
      ? "✓ markiert – Claude prüft das beim nächsten Bericht (nochmal tippen = zurücknehmen)"
      : "KI lag falsch?";
    if (e.flag) toast("Markiert – Claude schaut sich das an");
  },
  vocab: () => startVocab(),
  extravocab: () => startExtraVocab(),
  leech: () => startLeech(),
  pairs: () => startPairs(),
  pair: id => pickPair(id),
  ownsave: id => ownSave(id || null),
  owndel: (id, b) => ownDelete(id, b),
  ownedit: id => {
    CUR = { tab: "vocab", arg: id, view: "ownEdit" };
    render();
    const el = $("#ownfi");
    if (el) el.scrollIntoView({ block: "center" });
  },
  ownai: () => ownAsk(),
  ownbulk: () => ownBulk(),
  ownbulksave: () => ownBulkSave(),
  ownbulkclear: () => ownBulkClear(),
  pwrite: id => startWrite(id),
  pfixed: guardActive(id => startFixed(id)),
  pwcheck: () => checkWrite(),
  pchat: id => startChat(id),
  pcsend: () => sendChat(),
  pcend: () => endChat(),
  flip: () => flipCard(),
  crate: k => rateCard(k),
  cundo: () => undoCard(),
  cknown: () => knownCard(),
  knownword: id => knownWord(id),
  global: () => runGlobal(false),
  ask: id => askTeacher(id),
  report: () => showOut("#out", buildReport(), "Bericht – kopieren und im Chat einfügen"),
  export: () => {
    S.lastBackup = Date.now();
    save();
    showOut("#out2", JSON.stringify(S), "Backup – in einer Notiz oder Datei sicher aufbewahren");
  },
  copy: () => copyOut(),
  importpack: () => importPack($("#packta").value),
  pasteimport: () => {
    CUR = { tab: "settings", arg: null };
    render();
    A.importopen();
    $("#out2").scrollIntoView({ behavior: "smooth" });
  },
  importopen: () => {
    $("#out2").innerHTML =
      `<p style="margin-top:14px"><b>Backup einfügen</b></p><input type="file" id="impfile" accept=".json,application/json" class="inp" style="margin-bottom:8px"><textarea class="out" id="impta" placeholder="… oder Backup-Text hier einfügen"></textarea><div class="btnrow"><button class="btn sm" data-act="importdo">Einspielen</button></div>`;
  },
  importdo: () => importText($("#impta").value),
  toggleai: () => {
    S.settings.ai = !S.settings.ai;
    save();
    render();
  },
  /* K-DA-9 (E-1207-2): unlesbare Kopien nur nach Bestätigung löschen */
  dropbroken: () => {
    const bc = brokenCopies();
    if (!bc.length) return;
    if (
      !confirm(
        `${bc.length === 1 ? "Die unlesbare Kopie" : `Die ${bc.length} unlesbaren Kopien`} endgültig löschen? Vorher am besten „Sichern“ tippen – danach lässt sich daraus nichts mehr retten.`
      )
    )
      return;
    bc.forEach(c => {
      try {
        localStorage.removeItem(c.k);
      } catch (e) {}
    });
    render();
    toast("Unlesbare Kopie gelöscht");
  },
  /* Rohdaten sichern: nur Browser-Funktionen, damit es auch geht, wenn andere Dateien nicht geladen wurden */
  rescuedl: () => {
    const id = rescueId(),
      all = {};
    try {
      Object.keys(localStorage)
        .filter(k => rescueKey(k, id))
        .forEach(k => (all[k] = localStorage.getItem(k)));
    } catch (e) {
      all.hinweis = "Browser-Speicher gesperrt: " + e.message;
    }
    try {
      if (typeof S !== "undefined" && S) all.aktuell = JSON.stringify(S);
    } catch (e) {}
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(all)], { type: "application/json" }));
    a.download = id + "-rohdaten-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  },
  reload: () => location.reload(),
  reset: () => {
    const lt = TOPICS.filter(t => S.topics[t.id].status === "learning").length,
      lw = learnedWords();
    $("#delbox").innerHTML =
      `<div class="card" style="border:2px solid var(--puolukka);margin-top:12px"><b style="color:var(--puolukka)">Wirklich alles löschen?</b><p>Das löscht <b>alles</b> auf <b>allen Geräten</b>: ${lt} gelernte ${lt === 1 ? "Thema" : "Themen"}, ${lw} Vokabeln, ${streakNow()} ${streakNow() === 1 ? "Tag" : "Tage"} Lernserie, deinen Verlauf und ${APP.teacher}s Analysen. Vorher wird automatisch eine Sicherungsdatei gespeichert.</p><p>Tippe zur Bestätigung <b>LÖSCHEN</b> ein.</p><input id="delconf" class="inp" autocomplete="off" autocapitalize="characters" spellcheck="false" autocorrect="off" placeholder="LÖSCHEN"><div class="btnrow"><button class="btn ghost" data-act="resetno">Abbrechen</button><button class="btn danger" id="delgo" data-act="resetgo" disabled>Endgültig löschen</button></div></div>`;
    $("#delconf").focus();
  },
  resetgo: () => doDeleteAll(),
  resetno: () => render(),
  undodelete: () => undoDelete(),
  undoimport: () => undoImport(),
  undoreset: (id, b) => undoReset(b),
  pt: () => {
    CUR = { tab: "topics", arg: "pt" };
    render();
    scrollTo(0, 0);
  },
  ptpart: id => {
    S.placement.part = id;
    save();
    renderPlacement();
    scrollTo(0, 0);
  },
  ptu: id => {
    const P = S.placement;
    if (P.c[id]) return;
    if (P.u[id]) delete P.u[id];
    else P.u[id] = true;
    save();
    ptRerender();
  },
  ptcheck: id => ptCheckSection(id),
  ptrf: v => {
    const [id, o] = v.split("|"),
      P = S.placement;
    if (P.c[id]) return;
    if (!P.started) P.started = Date.now();
    P.a[id] = o;
    save();
    ptRerender();
  },
  ptself: v => {
    const [id, r] = v.split("|"),
      c = S.placement.c[id];
    if (!c) return;
    c.r = r;
    save();
    ptRerender();
  },
  ptfinish: (id, b) => ptFinish(b),
  ptreport: () => {
    showOut("#ptout", buildReport(), "Bericht – kopieren und im Chat mit Claude einfügen");
    copyOut();
  },
  ptimport: () => ptImport($("#ptimp").value)
};
/* Fehler in einer Ansicht: Hinweis mit Rückweg statt leerer/kaputter Seite. Daten sind sofort gespeichert,
   eine unterbrochene Übung bleibt in S.active und kann fortgesetzt werden. */
function showViewError(e) {
  console.error(e);
  appErrLog("Ansicht " + ((CUR && CUR.tab) || ""), e);
  SESSION = null;
  app().innerHTML = `<div class="card"><div class="label">Fehler in dieser Ansicht</div><p>Hier ist etwas schiefgelaufen. Deine Daten sind gespeichert.</p><p class="muted">${esc(e && (e.message || e))}</p><div class="btnrow"><button class="btn" data-act="tab" data-id="today">Zu Heute</button><button class="btn ghost" data-act="rescuedl">Rohdaten sichern</button></div></div>`;
}
document.addEventListener("click", e => {
  const k = e.target.closest("[data-ch]");
  if (k) {
    e.preventDefault();
    return insertChar(k.dataset.ch);
  }
  const b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  const f = A[b.dataset.act];
  if (!f) return;
  e.preventDefault();
  usageAdd(b.dataset.act);
  const se0 = SESSION;
  try {
    const r = f(b.dataset.id, b);
    /* Runde verlassen: offene „Nur vertippt“-Wahl gilt wie bei „Weiter“ (E-1010-5) */
    if (se0 && SESSION !== se0) typoCommit(se0);
    if (r && typeof r.catch === "function")
      r.catch(err => {
        console.error(err);
        appErrLog("Aktion " + b.dataset.act, err);
        toast("Fehler: " + ((err && err.message) || err) + " – deine Daten sind gespeichert");
      });
  } catch (err) {
    showViewError(err);
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "delconf" && $("#delgo")) $("#delgo").disabled = !confirmOk(e.target.value, "LÖSCHEN");
  if (e.target.id === "topconf" && $("#topgo")) $("#topgo").disabled = !confirmOk(e.target.value, "ZURÜCKSETZEN");
});
document.addEventListener("change", e => {
  if (e.target.id === "newper") {
    S.settings.newCardsPerDay = +e.target.value;
    save();
  }
  if (e.target.id === "extranum") {
    S.settings.extraCards = +e.target.value;
    save();
  }
  /* Stimme wählen (E-1008-62): gerätelokal, weil jedes Gerät andere Stimmen hat */
  if (e.target.id === "voicesel") {
    CFG.voice = e.target.value;
    saveCfg();
    pickVoice();
    speak(APP.target.sample);
  }
  if (e.target.id === "maxrev") {
    S.settings.maxReviews = +e.target.value;
    save();
  }
  if (e.target.id === "revtop") {
    S.settings.topicReviewsPerDay = +e.target.value;
    save();
  }
  if (e.target.id === "newtop") {
    S.settings.newTopicsPerDay = +e.target.value;
    save();
  }
  if (e.target.id === "impfile" && e.target.files[0]) {
    const fr = new FileReader();
    fr.onload = () => importText(fr.result);
    fr.readAsText(e.target.files[0]);
  }
});
document.addEventListener("keydown", e => {
  // Einstufungstest: Enter springt zum nächsten Feld
  const t = e.target;
  if (e.key === "Enter" && t.matches && t.matches("input.pgap,textarea.pline")) {
    e.preventDefault();
    const fields = [...app().querySelectorAll("input.pgap:not([readonly]),textarea.pline,textarea.plong")],
      i = fields.indexOf(t);
    if (fields[i + 1]) fields[i + 1].focus();
    return;
  }
  /* Vokabeltrainer am PC wie Anki (Ideenliste 11.10.): 1–4 bewerten, Leertaste deckt auf – nicht in Eingabefeldern */
  if (
    SESSION &&
    SESSION.kind === "vocab" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !(t.matches && t.matches("input,textarea,select"))
  ) {
    if (SESSION.shown && /^[1-4]$/.test(e.key)) {
      const b = document.querySelectorAll("#cact .rates .rate")[+e.key - 1];
      if (b) {
        e.preventDefault();
        b.click();
      }
      return;
    }
    if (!SESSION.shown && e.key === " ") {
      e.preventDefault();
      flipCard();
      return;
    }
  }
  if (e.key !== "Enter" || !SESSION) return;
  if (e.target.id === "askq" || e.target.id === "askexq") return;
  if (SESSION.kind === "chat" && e.target.id === "chatin") {
    e.preventDefault();
    sendChat();
    return;
  }
  if (SESSION.kind === "topic") {
    // Schreibaufgabe: Enter macht eine neue Zeile, geprüft wird mit dem Knopf
    if (!SESSION.locked && e.target.matches && e.target.matches("textarea.schta")) return;
    e.preventDefault();
    const cell = e.target.classList && ["tcell", "dcell"].find(c => e.target.classList.contains(c));
    if (!SESSION.locked && cell) {
      const cs = [...document.querySelectorAll("." + cell)],
        i = cs.indexOf(e.target);
      const nx = cs.slice(i + 1).find(c => !c.value.trim()) || cs.slice(i + 1)[0];
      if (nx) {
        nx.focus();
        return;
      }
    }
    if (!SESSION.locked) checkAnswer();
    else if ($("#nextbtn")) nextEx();
  } else if (SESSION.kind === "vocab" && !SESSION.shown) {
    e.preventDefault();
    flipCard();
  } else if (SESSION.kind === "listen") {
    e.preventDefault();
    if (!SESSION.shown) checkListen();
    else {
      SESSION.idx++;
      renderListen();
    }
  } else if (SESSION.kind === "listenS") {
    e.preventDefault();
    if (!SESSION.shown) checkListenS(false);
    else if ($("#nextbtn")) {
      SESSION.idx++;
      renderListenS();
    }
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "askexq") {
    e.preventDefault();
    askExercise();
  }
  if (e.key === "Enter" && e.target.id === "exflagq") {
    e.preventDefault();
    const b = e.target.closest(".exflagbox")?.querySelector('[data-act="exflaggo"]');
    if (b) b.click();
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "askq") {
    e.preventDefault();
    const b = document.querySelector('[data-act="ask"]');
    if (b) askTeacher(b.dataset.id);
  }
});

/* ============================================================
   LANDSCHAFT IM KOPF & START
   ============================================================ */
/* Kopf, Titel und Tabs aus den App-Einstellungen (js/app.js) */
function landscape() {
  document.title = APP.name;
  const tc = document.getElementById("themecolor");
  if (tc) tc.setAttribute("content", APP.color);
  $("#brandlogo").innerHTML = APP.logo;
  $("#brandname").textContent = APP.name;
  $("#brandtag").textContent = APP.tagline;
  ["today", "topics", "vocab", "progress"].forEach((id, i) => {
    const b = document.getElementById("tab-" + id);
    if (b) {
      b.querySelector("b").textContent = APP.tabs[i][0];
      b.querySelector("small").textContent = APP.tabs[i][1];
    }
  });
  APP.landscape($("#landscape"));
}
/* Nachtmodus */
const DARK_MQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function applyTheme() {
  const t = S ? S.settings.theme : "auto";
  const dark = t === "dark" || (t === "auto" && DARK_MQ && DARK_MQ.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
if (DARK_MQ && DARK_MQ.addEventListener) DARK_MQ.addEventListener("change", applyTheme);
applyTheme();
/* Einzige Stelle, über die die Speicher-/Sync-Schicht (daten.js, abgleich.js, sync.js) die Anzeige erreicht (E-1207-16): ein Stand wurde
   übernommen (Abgleich, Wiederherstellen, zweiter Tab) oder der Tag hat gewechselt. Zwischenspeicher, die vom Stand
   abhängen, verwerfen und das Farbschema setzen; mit show (true oder Meldungstext) auch neu zeichnen – während einer
   Übung nicht, damit sie nicht abbricht. reason nennt den Auslöser (für Tests und Fehlersuche). */
function onStateReplaced(reason, show) {
  DICT = null;
  EXSENT = { sig: null, m: new Map() };
  applyTheme();
  if (!show) return;
  if (!SESSION) render();
  if (typeof show === "string") toast(show);
}
/* Neue Version: Die Veröffentlichung legt version.json (Commit-Kennung) ab. Weicht sie vom Stand beim Start ab,
   erscheint ein Hinweis zum Neuladen. Eine laufende Übung bleibt dabei gespeichert (S.active). */
let APP_VERSION = null;
async function checkVersion() {
  try {
    const t0 = Date.now(),
      r = await fetch("version.json", { cache: "no-store" });
    if (!r.ok) return;
    clockCheck(r.headers.get("date"), r.headers.get("age"), t0, Date.now());
    const v = (await r.json()).v;
    if (!v) return;
    if (!APP_VERSION) APP_VERSION = v;
    else if (v !== APP_VERSION) showUpdate();
  } catch (e) {}
}
/* E-1207-41 (A-1): Uhr dieses Geräts gegen die Serverzeit (Date-Kopfzeile von version.json, sekundengenau, evtl. aus
   dem Zwischenspeicher des Servers, daher Age). Die Serverzeit lag zwischen Anfrage (t0) und Antwort (t1) im Bereich
   [Date, Date + Age + 1 s] – nur was außerhalb davon liegt, ist sicher eine falsche Uhr. Ergebnis geräte-lokal in
   CFG.clockOff (ms, + = Uhr geht nach); ab CLOCK_WARN gibt es einen Hinweis. */
const CLOCK_WARN = 5 * 60000;
function clockCheck(date, age, t0, t1) {
  const d = Date.parse(date || "");
  if (!d) return;
  const lo = d - t1,
    hi = d + (Math.max(0, +age || 0) + 1) * 1000 - t0,
    off = lo > 0 ? lo : hi < 0 ? hi : 0,
    v = Math.abs(off) > 60000 ? Math.round(off / 1000) * 1000 : 0,
    was = CFG.clockOff || 0;
  if (v === was) return;
  if (v) CFG.clockOff = v;
  else delete CFG.clockOff;
  saveCfg();
  if (Math.abs(v) >= CLOCK_WARN && Math.abs(was) < CLOCK_WARN) {
    appErrLog("Uhr", clockWarn());
    toast(clockWarn());
  }
}
function clockWarn() {
  const off = CFG.clockOff || 0;
  if (Math.abs(off) < CLOCK_WARN) return "";
  const m = Math.round(Math.abs(off) / 60000),
    t = m >= 120 ? `${Math.round(m / 60)} Std.` : `${m} Min.`;
  return `Die Uhr dieses Geräts geht etwa ${t} ${off > 0 ? "nach" : "vor"}. Bitte Datum und Uhrzeit automatisch einstellen – sonst kann der Abgleich zwischen den Geräten Lernstände falsch zuordnen.`;
}
function showUpdate() {
  if (document.getElementById("update")) return;
  const d = document.createElement("div");
  d.id = "update";
  d.innerHTML = `<span>Neue Version verfügbar</span><button class="btn sm" data-act="reload">Jetzt neu laden</button>`;
  document.body.appendChild(d);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") return checkVersion();
  /* App in den Hintergrund: offene „Nur vertippt“-Wahl zählen, damit sie nicht verloren geht (E-1010-5) */
  if (SESSION) typoCommit(SESSION);
});
/* Rettung: falls beim Start etwas schiefgeht, nie eine weiße Seite – Rohdaten sichern können */
/* App-Kennung auch ohne app.js: der Pfad der App (…/opi-suomea/ bzw. …/deutsch-trainer/) entspricht APP.id */
function rescueId() {
  if (typeof APP !== "undefined" && APP.id) return APP.id;
  return location.pathname.split("/").filter(Boolean)[0] || "app";
}
/* nur Lernstände dieser App (inkl. Sicherheitskopien) – nie die Gerätekonfiguration mit Schlüsseln, nie die andere App */
function rescueKey(k, id) {
  return k === id + "-v1" || k.startsWith(id + "-v1-");
}
function rescue(e) {
  /* Muss auch funktionieren, wenn andere Dateien (z. B. daten.js) fehlen: nur Browser-Funktionen verwenden */
  const msg = String((e && (e.message || e)) || "");
  /* Nach einem Update bei langsamem Netz können alte und neue Dateien gemischt geladen sein („… is not defined“ /
     „… is not a function“). Dann einmal (höchstens alle 10 Minuten) automatisch neu laden – meist passt es danach. */
  try {
    const k = (typeof APP !== "undefined" && APP.id ? APP.id : "app") + "-neustart";
    if (
      navigator.onLine &&
      /is not defined|is not a function|Can't find variable|undefined is not an object/.test(msg) &&
      Date.now() - (+sessionStorage.getItem(k) || 0) > 600000
    ) {
      sessionStorage.setItem(k, String(Date.now()));
      location.reload();
      return;
    }
  } catch (x) {}
  const el = document.getElementById("app");
  if (!el) return;
  let cloud = false;
  try {
    cloud = cloudOn();
  } catch (x) {}
  const safe = String(msg).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  el.innerHTML = `<div class="card"><div class="label">Die App konnte nicht starten</div><p>Deine Daten sind noch auf diesem Gerät${cloud ? " und in der Cloud" : ""}. Bitte sichere zuerst die Rohdaten und schick Claude die Fehlermeldung.</p><p class="muted">${safe}</p><div class="btnrow"><button class="btn" data-act="rescuedl">Rohdaten sichern</button><button class="btn ghost" data-act="reload">Neu laden</button></div></div>`;
}
let ERR_SHOWN = 0;
window.addEventListener("error", e => {
  appErrLog("Skript", e.error || e.message);
  if (Date.now() - ERR_SHOWN < 10000) return;
  ERR_SHOWN = Date.now();
  const el = document.getElementById("app");
  if (el && !el.innerHTML.trim()) rescue(e.error || e.message);
  else toast("Unerwarteter Fehler – deine Daten sind gespeichert. Bitte App neu laden.");
});
window.addEventListener("unhandledrejection", e => appErrLog("Hintergrund", e.reason));
(async function init() {
  try {
    landscape();
    await load();
    applyTheme();
    render();
  } catch (e) {
    console.error(e);
    rescue(e);
    return;
  }
  startupPull();
  checkVersion();
  setInterval(checkVersion, 15 * 60000);
  if (CFG.autoFile) writeAutoFile(false);
  loadRepoLessons().then(loadGenVerdicts);
  if ("serviceWorker" in navigator && location.protocol === "https:")
    navigator.serviceWorker.register("sw.js").catch(() => {});
})();
