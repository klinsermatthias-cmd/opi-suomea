/* Lern-Engine – ki-pruefung.js: KI-Prompts und Prüfung freier Antworten (aiJudge), Schwächen und Fehlerarten,
   KI-Übungen erzeugen (aiGenerate), Diagnose, Protokollansicht und Fragen an den Lehrer. Abgetrennt von ki.js (E-1207-18);
   nutzt aiCall/aiAudit aus ki.js, wird direkt danach geladen. */
/* Urteile nur als echtes Ja werten (S-1012-125): "false", "no" o. Ä. als Text zählten sonst als richtig.
   Listenfelder immer als Liste: ein Text statt Liste ließ Ansichten abstürzen (D-1025-21) */
const AI_LISTS = ["tips", "strengths", "weaknesses"];
/* D-1025-17: auch ok/end/goal/taskClear/basicsSolid – "false" als Text ergab sonst true */
const AI_BOOLS = ["correct", "typo", "ok", "end", "goal", "taskClear", "basicsSolid"];
function aiBools(o) {
  if (Array.isArray(o)) o.forEach(aiBools);
  else if (o && typeof o === "object")
    for (const k in o)
      if (AI_BOOLS.includes(k) && typeof o[k] !== "boolean") o[k] = o[k] === "true";
      else if (AI_LISTS.includes(k) && !Array.isArray(o[k])) o[k] = typeof o[k] === "string" && o[k] ? [o[k]] : [];
      else aiBools(o[k]);
  return o;
}
function parseJSON(txt) {
  const c = txt.replace(/```json|```/g, "").trim();
  let v;
  try {
    v = JSON.parse(c);
  } catch {
    v = JSON.parse(c.slice(c.indexOf("{"), c.lastIndexOf("}") + 1));
  }
  if (Array.isArray(v) && v.length === 1 && v[0] && typeof v[0] === "object") v = v[0]; // [{…}] statt {…} (D-1025-21)
  return aiBools(v);
}
/* temp: Zufälligkeit der Antwort – Standard 0,3 (verlässlich für Prüfen und Erklären); höher nur zum Ausdenken neuer
   Aufgaben, damit nicht jedes Mal dieselbe kommt */
async function aiJSON(prompt, meta, temp) {
  const txt = await aiCall(SYS_JSON, prompt, { json: true, meta, temp });
  try {
    return parseJSON(txt);
  } catch (e) {
    const t2 = await aiCall(
      SYS_JSON,
      prompt + "\n\nWICHTIG: Halte dich sehr kurz (insgesamt unter 120 Wörter), damit das JSON vollständig ist.",
      { json: true, meta, temp }
    );
    try {
      return parseJSON(t2);
    } catch (e2) {
      const er = aiErr("empty", "Antwort war kein gültiges JSON");
      LAST_AI_ERR = er;
      aiLog("empty", "", er.message);
      throw er;
    }
  }
}

/* Genaue Erklärungen (E-1007-40): Gemini begründete Urteile oft falsch („es fehlt hän“, obwohl es dastand) */
const EXPLAIN_RULE = () => {
  const t = typeof exTid === "function" ? T(exTid()) : null,
    teachesIt = SP.explainTopic && t && SP.explainTopic.test(t.title + " " + (t.th || ""));
  return `Begründung nur, wenn die Antwort falsch ist: Nenne den konkreten Unterschied zwischen Antwort und Lösung (welcher Buchstabe, welche Endung, welches Wort falsch ist oder fehlt) und prüfe, ob deine Begründung wirklich zur Antwort passt – behaupte nichts, was nicht stimmt. Ist die Antwort richtig, aber anders formuliert, sag kurz, dass beides geht. Beispiele nur mit Wörtern aus der Aufgabe oder einfachen, bekannten Wörtern${teachesIt ? "" : `; vermeide ${SP.explainAvoid || "Sonderfälle"}`}.`;
};
/* Gemeinsame Bewertungsregeln für alle Prüfungen (E-1007-51) – einheitliche Toleranz, keine erfundenen Regeln */
const JUDGE_RULES = (strict, base) =>
  `Bewertungsregeln: ${base ? "" : `Die Antwort muss auf ${APP.target.name} sein; eine Antwort ganz oder teilweise in einer anderen Sprache ist falsch. `}Gleichwertige Alternativen sind richtig, auch wenn sie nicht unter den Musterlösungen stehen. ${base ? `Die Antwort muss auf ${APP.base.name} sein (sonst falsch): richtig ist sie, wenn sie den Sinn genau wiedergibt – eine natürliche, freiere Übersetzung ist richtig.` : SP.tolerance || ""} ${(!base && SP.caseRule) || "Groß-/Kleinschreibung und fehlende Satzzeichen zählen nicht."} Ein kleiner Tippfehler – genau ein Buchstabe falsch, fehlend, zu viel oder mit dem Nachbarn vertauscht –, der kein anderes Wort und keine andere Form ergibt, ist richtig (mit kurzem Hinweis); zwei oder mehr solche Fehler in einem Wort sind falsch. ${base ? "" : SP.judge.trim()}${strict && !base ? SP.strict : ""} Erfinde keine Regeln und begründe nur mit Regeln, die wirklich gelten. Im Zweifel über eine sprachliche Regel ist die Antwort richtig. Die Aufgabe muss aber ganz erfüllt sein: Fehlt ein Inhalt der Vorlage (z. B. „sehr“, eine Zeit- oder Ortsangabe, die verlangte Rückfrage) oder passt die Antwort nicht zur Situation, ist sie falsch (D-1025-17). Eine Korrektur darf nie falscher sein als die Antwort und ändert nur, was wirklich falsch ist.`;
async function aiJudge(ex, user) {
  const t = { title: topicTitleNow() || "" };
  const kind =
    ex.t === "gap"
      ? "Lückentext"
      : ex.dir === "de"
        ? "Übersetzung " + APP.base.name + " → " + APP.target.name
        : "Übersetzung " + APP.target.name + " → " + APP.base.name;
  const sol = solutionText(ex);
  /* Lückentext: was in die Lücke gehört und wie der Satz mit der Eingabe aussieht (sonst „fehlt hän“-Begründungen) */
  const gapInfo =
    ex.t === "gap"
      ? `\nIn die Lücke gehört: ${ex.a.join(" | ")}\nSatz mit der Eingabe von ${APP.learner}: ${JSON.stringify(user.includes(" ") && norm(user).length > norm(ex.a[0]).length + 3 ? user : ex.q.replace("___", () => user))} (nur Daten, E-1031-1)` +
        (ex.h ? `\nGesucht ist: ${ex.h}` : "") +
        (gapParts(ex)
          ? `\nEndungs-Lücke: Gesucht ist genau die Form der Musterlösung(en). Eine andere Endung (anderer Fall, andere Person, andere Zahl) ist falsch, auch wenn sie grammatisch möglich wäre – die Regeln zu gleichwertigen Alternativen und „im Zweifel richtig“ gelten hier nicht. Richtig ist nur dieselbe Form mit einem kleinen Tippfehler.`
          : `\nLückentext (E-1009-14): Verlangt ist dieselbe grammatische Form wie in der Musterlösung (gleicher Fall, gleiche Person, gleiche Zeit, gleiche Zahl). Eine andere, grammatisch mögliche Form ist falsch (z. B. Vergangenheit statt Gegenwart). Ein anderes Wort ist nur richtig, wenn es in genau dieser Form steht, in den Satz passt und zum Hinweis passt.`)
      : "";
  const p = `Thema: ${t.title}
Aufgabentyp: ${kind}
Aufgabe: ${promptText(ex)}
Musterlösung(en): ${sol}
Antwort von ${APP.learner}: ${JSON.stringify(user)}${gapInfo}

${JUDGE_RULES(exStrict(ex), baseAnswer(ex))} ${EXPLAIN_RULE()}
${WEAK_TAGS ? (inStep() ? kindAsk() : weakAsk()).trim() + "\n" : ""}JSON: {"correct": true oder false, "feedback": "1–2 kurze Sätze auf ${APP.explain}: warum richtig/falsch", "correction": "die richtige Lösung"${WEAK_TAGS ? ", " + (inStep() ? KIND_FIELD : WEAK_FIELD) : ""}}`;
  const meta = { k: "pruefung" },
    j = await aiJSON(p, meta),
    f = !WEAK_TAGS || j.correct ? [] : weakKinds(j),
    /* E-1202-3: auch Sätze nennen das Thema, dessen Regel verletzt wurde – nur andere Themen als das der Übung (das bewertet
       die Runde selbst) und nicht im Lernschritt */
    g = !WEAK_TAGS || j.correct || inStep() ? [] : weakTags(j).filter(id => id !== exTid());
  j._aid = aiAudit("pruefung", meta, {
    q: `[${kind}] ${promptText(ex)}`,
    sol,
    u: user,
    ok: !!j.correct,
    r: `${j.correct ? "richtig" : "falsch"} – ${j.feedback || ""}${j.correction ? " | Korrektur: " + j.correction : ""}${weakText(g, f)}`
  });
  /* E-1031-1 (K-RU-1): zweiter Versuch derselben Übung schreibt keinen neuen Schwächen-Eintrag */
  if (!exRetry()) weakNote("satz", exTid(), g, j._aid, exEi(), f);
  return j;
}

/* Schwächen nach Grammatikthema (E-1007-6): Beim Prüfen freier Antworten (Schreibaufgabe, Dialog, freies Schreiben,
   Rollenspiel) nennt die KI zu Fehlern die gelernten Themen, deren Regel verletzt wurde (z. B. Verneinung).
   Gesammelt in S.weak (35 Tage, mind. 100 Einträge, E-1202-3; synchronisiert), sichtbar im KI-Protokoll und im Bericht, damit Claude die Zuordnung
   prüfen kann. Wiederholte Treffer ziehen das Thema vor (weakPlan, E-1008-22). Abschalten: WEAK_TAGS = false –
   gesammelte Einträge bleiben erhalten. */
const WEAK_TAGS = true;
/* S-1014-4 (Matthias): Fehlerarten – jede KI-Prüfung mit Fehler nennt zusätzlich die Art des Fehlers aus APP.errorKinds;
   passt keine, eine neue Bezeichnung „neu: …“ (die Liste wächst: Claude nimmt wiederkehrende neue Arten nach der
   Auswertung in APP.errorKinds auf). Gespeichert in S.weak (Feld f), im Bericht „WIEDERKEHRENDE FEHLERARTEN“ –
   getrennt nach Texten (Schreibaufgabe, Dialog, freies Schreiben, Rollenspiel) und Sätzen (Übersetzung, Lücke). */
const ERR_KINDS_DEFAULT = ["Wortstellung", "Endung/Fall", "Konjugation/Verbform", "Wortwahl", "Rechtschreibung"];
const errKinds = () => (Array.isArray(APP.errorKinds) && APP.errorKinds.length ? APP.errorKinds : ERR_KINDS_DEFAULT);
const KIND_FIELD = `"kinds": ["Art jedes Fehlers aus FEHLERARTEN (höchstens 3, wörtlich übernehmen); passt keine, eine neue kurze Bezeichnung (2–4 Wörter) mit „neu: “ davor; ohne Fehler leer"]`;
const kindAsk = () => `\nFEHLERARTEN: ${errKinds().join("; ")}`;
function weakKinds(j) {
  if (!j || !Array.isArray(j.kinds)) return [];
  const known = new Map(errKinds().map(k => [norm(k), k]));
  return [
    ...new Set(
      j.kinds
        .map(x => String(x || "").trim())
        .filter(Boolean)
        .map(x => {
          const raw = x.replace(/^neu\s*:\s*/i, "").trim();
          return known.get(norm(raw)) || "neu: " + cut(raw, 40);
        })
        .filter(x => x !== "neu: ")
    )
  ].slice(0, 3);
}
function weakAsk() {
  if (!WEAK_TAGS) return "";
  const L = TOPICS.filter(t => S.topics[t.id] && S.topics[t.id].status === "learning");
  return (
    (L.length ? `\nTHEMEN (gelernte Grammatikthemen): ${L.map(t => t.id + " " + t.title).join("; ")}` : "") + kindAsk()
  );
}
/* S-1014-9 (Simulation D-1014-22: KI nannte für Fehler ohne passendes Thema fast immer ein Nachbarthema) */
const WEAK_FIELD = `"topics": ["IDs aus THEMEN, deren Regel bei einem Fehler verletzt wurde – nur bei echten Grammatikfehlern, höchstens 3, sonst leer. Nur ein Thema nennen, dessen Theorie genau diese Regel lehrt; gibt es keins, leer lassen (die Fehlerart genügt)"], ${KIND_FIELD}`;
/* S-1014-10 (Simulation D-1014-23: Schreibaufgaben in Lernschritten wurden an aller Grammatik gemessen, nur 11–12 %
   beim ersten Versuch richtig): in einer Lernschritt-Runde zählt nur die Regel des Themas */
const inStep = () => !!(SESSION && SESSION.mode === "step");
/* D-1025-17: Titel des Lernschritts, damit die KI weiß, welche Regel gemeint ist */
function stepTitleNow() {
  try {
    const t = T(exTid()),
      st = t && S.active && S.active.step != null ? topicSteps(t)[S.active.step] : null;
    return (st && st.t) || "";
  } catch (e) {
    return "";
  }
}
const STEP_RULE = () =>
  SESSION && SESSION.mode === "step"
    ? ` LERNSCHRITT: ${APP.learner} lernt das Thema „${topicTitleNow()}“ gerade erst${stepTitleNow() ? ` (Lernschritt: ${stepTitleNow()})` : ""}. Diese Regel geht den Bewertungsregeln oben vor. Werte die Antwort nur dann als falsch, wenn sie gegen eine Regel dieses Themas verstößt oder die Aufgabe nicht erfüllt. Andere Fehler (andere Grammatik, Wortwahl, Rechtschreibung) verbesserst du in der Korrektur und nennst sie kurz, die Antwort zählt aber als richtig. Nenne in "kinds" trotzdem die Art jedes solchen Fehlers.`
    : "";
function weakTags(j) {
  if (!WEAK_TAGS || !j || !Array.isArray(j.topics)) return [];
  return [...new Set(j.topics.map(x => String(x).trim().split(/\s/)[0]))]
    .filter(id => T(id) && S.topics[id] && S.topics[id].status === "learning")
    .slice(0, 3);
}
const weakText = (g, f) =>
  (g.length ? " | Themen: " + g.join(", ") : "") + (f && f.length ? " | Fehlerarten: " + f.join(", ") : "");
/* Nur bei Fehlern merken; tid = Thema der Übung, g = von der KI genannte Themen, aid = Eintrag im KI-Protokoll,
   f = Fehlerarten (S-1014-4) */
function weakNote(k, tid, g, aid, ei, f, minor) {
  if (!g.length && !(f && f.length)) return;
  const x = { d: Date.now(), k, tid: tid || "", g, aid };
  if (f && f.length) x.f = f;
  /* S-1014-20: im Lernschritt nicht gewerteter Fehler (Antwort zählte als richtig) – nur Fehlerart, kein Vorziehen */
  if (minor) x.m = 1;
  if (ei >= 0) x.ei = ei;
  /* E-1202-3 (K-RU-1 Rest): dieselbe Übung zählt höchstens einmal am Tag – z. B. nach einer Pause während der KI-Prüfung
     wird sie beim Fortsetzen erneut geprüft */
  const day = todayKey();
  if (
    ei >= 0 &&
    (S.weak || []).some(w => w && w.k === k && w.tid === x.tid && w.ei === ei && todayKey(new Date(w.d)) === day)
  )
    return;
  S.weak = weakCap([x, ...(S.weak || [])]);
}
/* E-1202-3 (K-KI-5): Schwächen nach Zeit statt nach Anzahl – alles der letzten WEAK_KEEP_DAYS Tage (bis WEAK_MAX Einträge),
   mindestens die 100 jüngsten; so decken Bericht, „Meine Schwächen“, topicCap und weakPlan immer volle 30 Tage ab */
const WEAK_KEEP_DAYS = 35,
  WEAK_MAX = 600;
function weakCap(list) {
  const since = Date.now() - WEAK_KEEP_DAYS * DAY;
  return list
    .filter(Boolean)
    .sort((a, b) => b.d - a.d)
    .filter((x, i) => i < 100 || (x.d >= since && i < WEAK_MAX));
}
/* Treffer aus Übungen, die als „Noch nicht gelernt?“ gemeldet sind, zählen nicht (E-1009-3) */
const weakCounts = x => !(x.ei >= 0 && unlearnedOn(x.tid, x.ei));
function mergeWeak(L, R) {
  const seen = new Set();
  return weakCap(
    [...(L || []), ...(R || [])].filter(x => x && (seen.has(x.d + "|" + x.aid) ? false : seen.add(x.d + "|" + x.aid)))
  );
}
/* Zählung je Thema der letzten 30 Tage; full = mit Beispielen aus dem KI-Protokoll (für den Bericht) */
function weakSummary(full) {
  const since = Date.now() - 30 * DAY,
    W = (S.weak || []).filter(x => x.d >= since && weakCounts(x)),
    by = {};
  W.forEach(x => x.g.forEach(id => (by[id] = by[id] || []).push(x)));
  const ids = Object.keys(by).sort((a, b) => by[b].length - by[a].length);
  if (!ids.length) return "";
  const kinds = {
    schreibaufgabe: "Schreibaufgabe",
    dialog: "Dialog",
    schreiben: "Schreiben",
    rollenspiel: "Rollenspiel"
  };
  return ids
    .map(id => {
      const L = by[id],
        n = {};
      L.forEach(x => (n[kinds[x.k] || x.k] = (n[kinds[x.k] || x.k] || 0) + 1));
      let line = `- ${id} ${(T(id) || {}).title || ""}: ${L.length}× (${Object.entries(n)
        .map(([k, v]) => k + " " + v)
        .join(", ")})`;
      if (full)
        line += L.slice(0, 3)
          .map(x => {
            const a = (S.aiAudit || []).find(e => e.id === x.aid);
            return a ? `\n    · [${x.tid}] „${cut(a.u || "", 120)}“ → ${cut(a.r || "", 160)}` : "";
          })
          .join("");
      return line;
    })
    .join("\n");
}
function weakReport() {
  const w = weakSummary(true);
  if (!w) return "";
  const wp = weakPlan(),
    moved = Object.keys(wp).filter(id => wp[id].moved);
  return `\n\nSCHWÄCHEN NACH THEMA (KI-Zuordnung der letzten 30 Tage – bitte prüfen, ob sie stimmt):\n${w}${
    moved.length
      ? `\n→ deshalb vorgezogen: ${moved.map(id => `${id} ${wp[id].n}× (${fmtDate(wp[id].due)})`).join(", ")}`
      : weakPlanOn()
        ? ""
        : "\n→ Vorziehen ist ausgeschaltet"
  }`;
}
/* S-1014-4: wiederkehrende Fehlerarten der letzten 30 Tage – Anzahl, Texte/Sätze, Trend (letzte 15 Tage gegenüber den
   15 davor), Beispiele; neue Arten („neu: …“) markiert, damit Claude sie in APP.errorKinds aufnimmt bzw. Themen plant */
const TEXT_KINDS = ["schreibaufgabe", "dialog", "schreiben", "rollenspiel"];
function kindSummary(full) {
  const now = Date.now(),
    since = now - 30 * DAY,
    half = now - 15 * DAY,
    W = (S.weak || []).filter(x => x.d >= since && weakCounts(x) && Array.isArray(x.f) && x.f.length),
    by = {};
  W.forEach(x => x.f.forEach(k => (by[k] = by[k] || []).push(x)));
  const ks = Object.keys(by).sort((a, b) => by[b].length - by[a].length);
  return ks
    .map(k => {
      const L = by[k],
        txt = L.filter(x => TEXT_KINDS.includes(x.k)).length,
        neu = L.filter(x => x.d >= half).length,
        alt = L.length - neu,
        tr = neu > alt ? "↑" : neu < alt ? "↓" : "→";
      const mi = L.filter(x => x.m).length;
      let line = `- ${k}${/^neu: /.test(k) ? " (noch nicht in der Liste)" : ""}: ${L.length}× (Texte ${txt}, Sätze ${L.length - txt}${mi ? `; davon ${mi} im Lernschritt nicht gewertet` : ""}) ${tr}`;
      if (full)
        line += L.slice(0, 2)
          .map(x => {
            const a = (S.aiAudit || []).find(e => e.id === x.aid);
            return a ? `\n    · [${x.tid}] „${cut(a.u || "", 100)}“ → ${cut(a.r || "", 140)}` : "";
          })
          .join("");
      return line;
    })
    .join("\n");
}
function kindReport() {
  const s = kindSummary(true);
  return s
    ? `\n\nWIEDERKEHRENDE FEHLERARTEN (30 Tage, S-1014-4; Trend ↑/↓ = letzte 15 Tage mehr/weniger als davor; „neu“ = bitte in APP.errorKinds aufnehmen, bei Häufung Thema vorziehen oder neues Thema planen):\n${s}`
    : "";
}
function flagLink(aid, label) {
  return aid
    ? `<p class="aiflagp"><a href="#" class="aiflag" data-act="aiflag" data-id="${esc(aid)}">${label || "KI lag falsch?"}</a></p>`
    : "";
}

/* Grundlagen = die Grundthemen der App (BASE_TOPICS); hat eine App keine (Deutsch-Trainer: alles aus Lektionen),
   gelten die ersten 6 Themen. Ohne Themen sind die Grundlagen nie „sicher“. */
function basicIds() {
  return (BASE_TOPICS.length ? BASE_TOPICS : TOPICS.slice(0, 6)).map(t => t.id);
}
/* Sitzt ein Grundthema? Letztes Ergebnis ≥ 80 % und entweder ≥ 2 Themen-Wiederholungen oder – weil gut gekonnte
   Themen lange Abstände bekommen – genug Übungen dieses Themas in anderen Runden (gemischt, Langzeit-Check, Extra):
   mindestens 8 Versuche mit höchstens 20 % Fehlern (E-1007-35) */
function topicEvidence(id) {
  let n = 0,
    w = 0;
  for (const k in S.exLog || {})
    if (k.startsWith(id + ":")) {
      n += S.exLog[k].n || 0;
      w += S.exLog[k].w || 0;
    }
  return { n, w };
}
function basicSolid(id) {
  const s = S.topics[id];
  if (!s || s.status !== "learning" || (s.last || 0) < 0.8) return false;
  if ((s.reps || 0) >= 2) return true;
  const e = topicEvidence(id);
  return e.n >= 8 && e.w / e.n <= 0.2;
}
function basicsStatus() {
  const ids = basicIds();
  const solid = ids.filter(basicSolid).length;
  return { solid, total: ids.length, ok: ids.length > 0 && solid === ids.length };
}
function genUnlocked() {
  return !!(S.genUnlock && S.genUnlock.on);
}
/* S-1013-48 (Matthias): neue Übungen von der KI je Thema schon, sobald dieses Thema sitzt (zuletzt ≥ 80 % und
   gefestigt wie basicSolid) – nicht erst, wenn alle Grundlagen sitzen. Geprüft werden sie weiter von Claude. */
/* D-1014-48 (ändert S-1013-48): auch schwache Themen (mindestens eine Runde, zuletzt unter 80 %) bekommen neue
   Übungen – gezielt zur schwachen Teilregel und zu den offenen Fehlern (aiGenerate); geübt erst nach Claudes Prüfung */
function genWeak(id) {
  const s = S.topics[id],
    t = T(id);
  return !!(t && !t.wort && s && s.status === "learning" && (s.hist || []).length && (s.last || 0) < 0.8);
}
/* E-1202-4 (Matthias, 2.12.2026): Mit APP.features.noAiGen schreibt nur Claude neue Übungen (aus den Berichten) – die
   App-KI erzeugt keine (Knopf, täglicher Vorrat, Analyse-Freischaltung aus). Bereits von Claude geprüfte bleiben. */
/* E-1203-9 (Matthias, 3.12.2026): statt fest im Code eine Einstellung „Neue Übungen von …“ (S.settings.aiGen, wird
   synchronisiert). null = Standard der App: APP.features.noAiGen legt nur noch den Standard „aus“ fest. */
const aiGenOn = () => {
  const v = S && S.settings ? S.settings.aiGen : null;
  return typeof v === "boolean" ? v : !(APP.features && APP.features.noAiGen);
};
function genUnlockedFor(id) {
  return aiGenOn() && (genUnlocked() || basicSolid(id) || genWeak(id));
}
function genSolidTopics() {
  return learningTopics().filter(t => basicSolid(t.id) || genWeak(t.id));
}
/* Theorie eines Themas als reiner Text (für KI-Aufträge), gekürzt. Statt einfach den Anfang zu nehmen (oft Situation
   und Landeskunde), werden die Regel-Teile bevorzugt: Regel-Kästen, Tabellen, „Typischer Fehler“; Tipps und die
   Situationsbeschreibung zuletzt. Ausgabe in der ursprünglichen Reihenfolge (E-1007-55). */
function theoryText(t, max) {
  const plain = x =>
    String(x || "")
      .replace(/<\/(td|th)>/g, " ")
      .replace(/<\/tr>/g, "; ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const parts = String(t.th || "").split(/(?=<(?:p|h3|h4|table|ul|ol|div)[\s>])/i);
  const blocks = [];
  parts.forEach(p => {
    if (/^<h[34]/i.test(p) && blocks.length >= 0) blocks.push({ h: plain(p), x: "" });
    else if (blocks.length && blocks[blocks.length - 1].h && !blocks[blocks.length - 1].x)
      blocks[blocks.length - 1].x = p;
    else blocks.push({ h: "", x: p });
  });
  const sc = b => {
    const raw = b.x + " " + b.h;
    let v = 0;
    if (/class="rule"/i.test(raw)) v += 5;
    if (/regel|merke|achtung|fehler|endung|form|konjug|tabelle/i.test(plain(raw))) v += 2;
    if (/<table/i.test(raw)) v += 1;
    if (/class="tip"/i.test(raw)) v -= 2;
    if (/^<p>\s*Situation/i.test(b.x)) v -= 1;
    return v;
  };
  const items = blocks.map((b, i) => ({ i, t: plain((b.h ? b.h + ": " : "") + b.x), v: sc(b) })).filter(b => b.t);
  const chosen = new Set();
  let len = 0;
  [...items]
    .sort((a, b) => b.v - a.v || a.i - b.i)
    .forEach(b => {
      if (len + b.t.length + 1 <= max) {
        chosen.add(b.i);
        len += b.t.length + 1;
      }
    });
  const out = items
    .filter(b => chosen.has(b.i))
    .map(b => b.t)
    .join(" ");
  return out || plain(t.th).slice(0, max);
}
/* E-1009-21: von Claude als falsch bestätigte KI-Übungen dieses Themas (✗ in lektionen/ki-pruefung.json), die
   jüngsten 5 mit Korrektur und Grund – kommen in den Auftrag, damit Opettaja denselben Fehler nicht wiederholt */
function genWrongFor(id, n = 5) {
  return (S.genReview || [])
    .filter(x => x.topic === id)
    .sort((a, b) => b.d - a.d)
    .flatMap(x => x.ex.map(e => ({ e, v: (x.v || {})[e.gid] })).filter(o => o.v && !o.v.ok))
    .slice(0, n)
    .map(
      ({ e, v }) =>
        `- ${cut(promptText(e), 90)} → deine Lösung: ${cut(expectedText(e), 60)}; richtig: ${cut(v.korrektur || "?", 60)}${v.grund ? " (" + cut(v.grund, 120) + ")" : ""}`
    );
}
async function aiGenerate(t) {
  /* Wörter des Themas und seiner (auch indirekten) Voraussetzungen – wie beim freien Üben (E-1008-13, vorher alle
     gelernten Wörter: der größte Teil des Auftrags) */
  const voc = knownWords(t).join("; ");
  const weak =
    S.errors
      .filter(e => e.topic === t.id && !e.ok)
      .slice(0, 6)
      .map(e => `- ${e.q} (richtig: ${e.exp})`)
      .join("\n") || "keine";
  const theory = theoryText(t, 1800);
  const wrong = genWrongFor(t.id);
  /* D-1014-48: bei schwachen Themen Schwerpunkt auf die schwache Teilregel bzw. die Regeln hinter den Fehlern */
  const ws = genWeak(t.id) ? weakStep(t.id) : -1,
    focus = genWeak(t.id)
      ? `SCHWERPUNKT: ${APP.learner} ist in diesem Thema noch unsicher (zuletzt ${Math.round((S.topics[t.id].last || 0) * 100)} %). Mindestens 5 der 7 Übungen üben gezielt ${ws >= 0 ? `die Teilregel „${topicSteps(t)[ws].t}“ und ` : ""}die Regeln hinter den aktuellen Fehlern (unten) – mit neuen Sätzen, nicht dieselben Sätze.\n`
      : "";
  /* vorhandene Aufgaben mitschicken, damit Opettaja sie nicht wiederholt (nur die Aufgabentexte, gekürzt) */
  const known = t.ex
    .map(promptText)
    .slice(0, 20)
    .map(x => "- " + String(x).slice(0, 80))
    .join("\n");
  const p = `Erstelle 7 NEUE Übungen zum Thema „${t.title}“ (${t.lvl}). Weder die Sätze aus der Theorie noch die vorhandenen Übungen wiederholen – neue Sätze, gleiche Grammatik. Ziel ist Verständnis, nicht Auswendiglernen.
${focus}Theorie (Auszug): ${theory}
Vorhandene Übungen (NICHT wiederholen, auch nicht leicht umformuliert):
${known}
WORTLISTE – Wörter dieses Themas und seiner Voraussetzungen, die ${APP.learner} kennt: ${voc}
${WORD_ONLY}
Aktuelle Fehler von ${APP.learner} in diesem Thema:
${weak}
${wrong.length ? `Von Claude geprüft und FALSCH – frühere Übungen von dir zu diesem Thema (diese Fehler NICHT wiederholen):\n${wrong.join("\n")}\n` : ""}
Mische (S-1013-48: vor allem längere Eingabe-Aufgaben, kein Wiedererkennen): 1× "luk" (kurzer zusammenhängender Text oder Mini-Dialog mit 3–5 Lücken), 1× "gap", 2× "tr" (dir "de" = ${APP.base.name}→${APP.target.name}, ganze Sätze mit mindestens 4 Wörtern), 1× "tr" (dir "fi" = ${APP.target.name}→${APP.base.name}), 1× "tab", 1× "mc" als REGELFRAGE (wann/wofür/bei welchen Wörtern gilt die Regel – neu formuliert und mit anderen Beispielwörtern als in der Theorie, mit kurzer Erklärung in "x"). Wo das Format missverständlich sein könnte, einen Hinweis "h" angeben (Hinweise "h" kurz in derselben Sprache wie in den Beispielen (D-1025-17), Erklärungen "x" auf ${APP.explain}) (z. B. „nur die Endung eintippen“, bei Tabellen: was jedes Kästchen bedeutet). Alle ${APP.target.adj}en Formen müssen korrekt sein.
Formate:
${APP.genExamples}  (Lücken in [eckigen Klammern], Alternativen mit |)
{"t":"luk","q":"Ergänze den Text.","h":"was in jedes Kästchen kommt","txt":["Satz mit [Lücke] …","nächster Satz mit [Lücke|Alternative] …"]}
{"t":"mc","q":"Bei welchem Verb verwendet man …?","o":["richtig","falsch","falsch","falsch"],"a":0,"x":"kurze Erklärung der Regel"}
JSON: {"ex":[ … ]}`;
  const meta = { k: "uebungen" },
    j = await aiJSON(p, meta);
  const ok = (j.ex || []).filter(validEx);
  ok._aid = aiAudit("uebungen", meta, {
    q: `${t.id} ${t.title}: 7 neue Übungen`,
    r: JSON.stringify(j.ex || []),
    rmax: 2400,
    ok: ok.length === (j.ex || []).length
  });
  return ok;
}
/* ---------- Verbindungs-Check für Opettaja ---------- */
async function aiDiagnose() {
  const box = $("#aidiagbox");
  if (!box) return;
  const a = CFG.ai || {};
  AI_NET_DOWN = 0; /* E-1031-2: bewusst neu versuchen */
  const row = (ok, t, d) =>
    `<div class="setrow"><span>${ok === null ? "…" : ok ? "✓" : "✗"} ${esc(t)}</span><small>${esc(d || "")}</small></div>`;
  let h = "";
  const put = x => {
    h += x;
    box.innerHTML = h + `<p class="muted">Prüfe ${dots()}</p>`;
  };
  put(row(navigator.onLine, "Internet", navigator.onLine ? "verbunden" : "offline – bitte WLAN/Daten prüfen"));
  if (!navigator.onLine) {
    box.innerHTML = h;
    return;
  }
  if (!S.settings.ai) {
    box.innerHTML = h + row(false, APP.teacher, "ist in den Einstellungen ausgeschaltet");
    return;
  }
  if (!a.key || !a.provider || a.provider === "none") {
    box.innerHTML = h + row(false, "KI-Schlüssel", "fehlt – unter „Cloud & KI einrichten“ eintragen");
    return;
  }
  if (a.provider === "openai") {
    /* E-1203-1 (K-KI-1): jedes Modell einzeln, mit Protokolleintrag */
    for (const m of openaiModels(a)) {
      const t0 = Date.now();
      try {
        await openaiCall("Antworte mit OK.", "Test", { ...a, model: m }, { timeout: 20000, only: true });
        put(row(true, m, `antwortet (${Date.now() - t0} ms)`));
      } catch (e) {
        aiLog(e.kind || "unknown", m, e.message);
        put(row(false, m, aiErrText(e)));
      }
    }
    box.innerHTML = h;
    return;
  }
  // Schlüssel + verfügbare Modelle
  let avail = [];
  try {
    const r = await fetchT(
      "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
      { headers: { "x-goog-api-key": a.key } },
      15000
    );
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      box.innerHTML =
        h +
        row(
          false,
          "API-Schlüssel",
          "ungültig – auf aistudio.google.com einen neuen erstellen und unter „Cloud & KI einrichten“ eintragen"
        );
      return;
    }
    if (!r.ok) throw aiErr(r.status >= 500 ? "overload" : "unknown", "HTTP " + r.status);
    const d = await r.json();
    avail = (d.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => m.name.replace(/^models\//, ""));
    put(row(true, "API-Schlüssel", "gültig"));
  } catch (e) {
    box.innerHTML = h + row(false, "Google erreichbar", aiErrText(e));
    return;
  }
  const flash = avail.filter(m => /flash/i.test(m) && !/image|tts|audio|live|exp|preview/i.test(m));
  const cands = [...GEMINI_MODELS, ...flash]
    .filter((m, i, arr) => arr.indexOf(m) === i && (avail.includes(m) || GEMINI_MODELS.includes(m)))
    .slice(0, 7);
  const results = [];
  for (const m of cands) {
    const t0 = Date.now();
    let r;
    try {
      await geminiCall("Antworte nur mit dem Wort OK.", "Test", { ...a, model: m }, { timeout: 20000, only: true });
      r = { m, ok: true, ms: Date.now() - t0 };
    } catch (e) {
      r = { m, ok: false, err: e };
      aiLog(e.kind || "unknown", m, e.message);
    }
    results.push(r);
    put(row(r.ok, m, r.ok ? `${r.ms} ms` : aiErrText(r.err)));
  }
  const good = results
    .filter(r => r.ok)
    .sort((x, y) => /lite/.test(x.m) - /lite/.test(y.m) || cands.indexOf(x.m) - cands.indexOf(y.m));
  if (good.length) {
    /* E-1203-1 (K-KI-3): ein „lite“-Modell wird nie Einstellung – es springt nur vorübergehend ein (E-1007-38) */
    const best = good.find(r => !/lite/.test(r.m));
    if (best) CFG.ai.model = best.m;
    saveCfg();
    LAST_AI_ERR = null;
    h += best
      ? `<p style="color:var(--kuusi);margin-top:10px">✓ ${APP.teacher} ist erreichbar. Eingestellt: <b>${esc(best.m)}</b> (bestes erreichbares Modell). Fällt es aus, springen die anderen automatisch ein.</p>`
      : `<p style="color:var(--kuusi);margin-top:10px">✓ ${APP.teacher} ist erreichbar, gerade aber nur mit <b>${esc(good[0].m)}</b> (schwächeres Modell, springt vorübergehend ein; Prüfungen vergleichen bis dahin mit der Musterlösung). Die Einstellung bleibt beim besten Modell.</p>`;
  } else {
    const kinds = results.map(r => r.err && r.err.kind);
    const tip = kinds.includes("quota-day")
      ? "Das Gratis-Tageslimit ist bei allen Modellen aufgebraucht. Es setzt sich täglich um ca. 9 Uhr (österreichische Zeit) zurück. Bis dahin funktioniert alles ohne KI weiter."
      : kinds.includes("quota-min")
        ? "Zu viele Anfragen in kurzer Zeit. Warte eine Minute und prüf dann nochmal."
        : kinds.includes("overload")
          ? "Google ist gerade überlastet. Das ist meist nach wenigen Minuten vorbei."
          : kinds.includes("timeout")
            ? "Die Verbindung ist sehr langsam. Probier es mit besserem Empfang oder WLAN."
            : "Unklarer Fehler – siehe Protokoll unten.";
    h += `<p style="color:var(--puolukka);margin-top:10px">Kein Modell antwortet gerade.</p><p>${tip}</p>`;
  }
  box.innerHTML = h + aiLogHTML();
}
function aiLogHTML() {
  const L = (CFG.aiLog || []).filter(x => x.kind !== "ok").slice(0, 8);
  const okN = (CFG.aiLog || []).filter(x => x.kind === "ok").length;
  if (!L.length) return "";
  return `<details style="margin-top:10px"><summary class="muted">Letzte Probleme (${L.length})</summary>${L.map(x => `<div class="setrow"><span><small>${new Date(x.t).toLocaleString(APP.locale, { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })} · ${esc(x.model || "")}</small></span><small>${esc(aiErrText(x))}</small></div>`).join("")}<p class="muted">Von den letzten ${(CFG.aiLog || []).length} Anfragen waren ${okN} erfolgreich.</p></details>`;
}
/* Kurze KI-Antworten anzeigen: **fett**, *kursiv*, Zeilenumbrüche – alles andere bleibt Text */
function mdLite(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/(^|[^*])\*([^*\n]+?)\*/g, "$1<i>$2</i>")
    .replace(/\n/g, "<br>");
}
/* „Frag Opettaja“ in einer Übung. Vor dem Prüfen nur Hinweise (Lösung wird nicht verraten), danach volle Erklärung. */
function exDescribe(ex) {
  return FMT[ex.t] ? FMT[ex.t].describe(ex) : promptText(ex);
}
async function askExercise() {
  const se = SESSION;
  if (se && se.kind === "vocab") return askVocab();
  if (!se || se.kind !== "topic") return;
  const inp = $("#askexq"),
    box = $("#askexres");
  if (!inp || !box) return;
  const q = inp.value.trim();
  if (!q) return;
  if (!aiReady()) {
    box.innerHTML = `<p class="muted">${APP.teacher} ist noch nicht eingerichtet (${SET_NAME} → „Cloud & KI einrichten“).</p>`;
    return;
  }
  const ex = se.items[se.idx],
    checked = !!se.locked,
    t = T(exTid()) || T(se.id) || { title: se.title },
    last = checked ? se.results[se.results.length - 1] : null;
  const sol = solutionText(ex);
  const rule = checked
    ? `${APP.learner} hat die Aufgabe schon beantwortet. Erkläre vollständig und konkret, auch warum die Antwort richtig oder falsch ist. ${EXPLAIN_RULE()}`
    : APP.learner +
      " hat die Aufgabe NOCH NICHT beantwortet. Verrate die Lösung NICHT – weder ganz noch teilweise, auch nicht die gesuchten Wortformen oder Endungen der Lösung. Erkläre stattdessen die Regel, gib Denkanstöße und Beispiele mit ANDEREN Wörtern – nur einfache, bekannte Wörter, keine " +
      (SP.explainAvoid || "Sonderfälle") +
      ".";
  box.innerHTML = `<p class="muted">${APP.teacher} denkt nach ${dots()}</p>`;
  const meta = { k: "frage" };
  try {
    const ans = await aiCall(
      TEACHER +
        " Antworte kurz (max. 120 Wörter) auf " +
        APP.explain +
        ", mit korrekten " +
        APP.target.adj +
        "en Beispielen. Verwende kein Markdown außer **fett**. " +
        rule,
      `Thema: ${t.title}\nTheorie (Auszug): ${t.th ? theoryText(t, 500) : "–"}\nAufgabe: ${exDescribe(ex)}\nMusterlösung (nur für dich): ${sol}${last ? `\nAntwort von ${APP.learner}: ${last.user} (${last.correct ? "richtig" : "falsch"})` : ""}\n\nFrage von ${APP.learner}: ${q}`,
      { meta }
    );
    if (SESSION !== se) return;
    const aid = aiAudit("frage", meta, {
      q: `[Übung ${checked ? "nach" : "vor"} dem Prüfen] ${promptText(ex)} – Frage: ${q}`,
      sol,
      u: last ? last.user : undefined,
      r: ans,
      rmax: 900
    });
    box.innerHTML = `<div class="teacher" style="margin:10px 0 0"><p>${mdLite(ans)}</p>${flagLink(aid)}</div>`;
    inp.value = "";
  } catch (e) {
    if (SESSION === se)
      box.innerHTML = `<p class="muted">${APP.teacher} nicht erreichbar: ${esc(aiErrShort())}. <a href="#" data-act="aidiag">Verbindung prüfen</a></p>`;
  }
}
/* „Frag Opettaja“ auf der Vokabelkarte (nach dem Aufdecken): Bedeutung, Beispielsatz, Grundform, Merkhilfe … */
async function askVocab() {
  const se = SESSION,
    id = se && se.queue[0],
    w = id && cardWord(id);
  const inp = $("#askexq"),
    box = $("#askexres");
  if (!w || !inp || !box) return;
  const q = inp.value.trim();
  if (!q) return;
  if (!aiReady()) {
    box.innerHTML = `<p class="muted">${APP.teacher} ist noch nicht eingerichtet (${SET_NAME} → „Cloud & KI einrichten“).</p>`;
    return;
  }
  box.innerHTML = `<p class="muted">${APP.teacher} denkt nach ${dots()}</p>`;
  const meta = { k: "frage" },
    dirL = se.dir === "fi" ? APP.target.name + " → " + APP.base.name : APP.base.name + " → " + APP.target.name;
  try {
    const ans = await aiCall(
      TEACHER +
        " Antworte kurz (max. 120 Wörter) auf " +
        APP.explain +
        ", mit korrekten " +
        APP.target.adj +
        "en Beispielen. Verwende kein Markdown außer **fett**. Die Lösung der Karte ist schon aufgedeckt – du darfst sie frei erklären (z. B. Grundform, Beispielsatz, Merkhilfe, Unterschied zu ähnlichen Wörtern).",
      `Keine erfundenen Wortherkünfte; eine Merkhilfe als Eselsbrücke kennzeichnen. Beispielsätze nur einfach und korrekt.\nVokabelkarte (${dirL}): ${APP.target.name} „${w[0]}“ = ${APP.base.name} „${w[1]}“${se.typed ? `\nEingabe von ${APP.learner}: „${se.typed}“` : ""}\n\nFrage von ${APP.learner}: ${q}`,
      { meta }
    );
    if (SESSION !== se || se.queue[0] !== id) return;
    const aid = aiAudit("frage", meta, {
      q: `[Vokabel ${w[0]} = ${w[1]}] – Frage: ${q}`,
      u: se.typed || undefined,
      r: ans,
      rmax: 900
    });
    box.innerHTML = `<div class="teacher" style="margin:10px 0 0"><p>${mdLite(ans)}</p>${flagLink(aid)}</div>`;
    inp.value = "";
  } catch (e) {
    if (SESSION === se && se.queue[0] === id)
      box.innerHTML = `<p class="muted">${APP.teacher} nicht erreichbar: ${esc(aiErrShort())}. <a href="#" data-act="aidiag">Verbindung prüfen</a></p>`;
  }
}
async function askTeacher(id) {
  const q = $("#askq").value.trim();
  if (!q) return;
  const t = T(id) || { id, title: id === "pt" ? "Einstufungstest" : "Allgemein" };
  const box = $("#askres");
  if (!aiReady()) {
    box.innerHTML = `<p class="muted">${APP.teacher} ist noch nicht eingerichtet. Unter Einstellungen → „Cloud & KI einrichten“ trägst du deinen kostenlosen Gemini-Schlüssel ein.</p>`;
    return;
  }
  box.innerHTML = `<p class="muted">${APP.teacher} denkt nach ${dots()}</p>`;
  try {
    const meta = { k: "frage" };
    const ans = await aiCall(
      TEACHER +
        " Antworte kurz (max. 120 Wörter) auf " +
        APP.explain +
        ", mit korrekten " +
        APP.target.adj +
        "en Beispielen. Verwende kein Markdown außer **fett**.",
      `Aktuelles Thema: ${t.title} (${t.lvl || ""}).\nTheorie (Auszug): ${theoryText(t, 500) || "–"}\nBeantworte die Frage mit dem, was ${APP.learner} schon gelernt hat; Weiterführendes nur kurz als Ausblick kennzeichnen. Nenne nur Regeln, die wirklich gelten – erfinde nichts.\n\nFrage von ${APP.learner}: ${q}`,
      { meta }
    );
    const aid = aiAudit("frage", meta, { q: `${t.id}: ${q}`, r: ans, rmax: 900 });
    box.innerHTML = `<div class="teacher" style="margin:12px 0 0"><p>${mdLite(ans)}</p>${flagLink(aid)}</div>`;
  } catch (e) {
    box.innerHTML = `<p class="muted">${APP.teacher} nicht erreichbar: ${esc(aiErrShort())}. <a href="#" data-act="aidiag">Verbindung prüfen</a></p>`;
  }
}
