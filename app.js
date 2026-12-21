// PTCB AI Tutor - free, private, on-device study app.
import BANK from "./data/bank.js?v=23";
import LESSONS from "./data/lessons.js?v=23";
import COACH from "./data/coach.js?v=23";

const L = "ABCD";
const DN = { M: "Medications", S: "Patient Safety and Quality Assurance", O: "Order Entry and Processing", F: "Federal Requirements" };
const EXAM = { M: 32, S: 21, O: 20, F: 17 };
const LIMIT = 110 * 60;
const KEY = "ptcb-ai-tutor-v1";
const B = BANK.questions, CARDS = BANK.cards, byId = {};
for (const q of B) byId[q.id] = q;

const $ = (i) => document.getElementById(i);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = (s) => { s = Math.max(0, s); return Math.floor(s / 3600) + ":" + String(Math.floor((s % 3600) / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const stamp = () => { const d = new Date(); return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };

/* ================= storage (this iPhone only) ================= */
const DEF = () => ({ v: 1, q: {}, known: [], dq: {}, lessons: [], R: [], chat: [], set: { name: "", about: "", coach: "", lion: true, coachTalk: true, look: "golden", stage: "sun", pvoice: "en_US-hfc_female-medium", stt: "auto", talk: false, vtype: "piper", kvoice: "af_heart", kReady: false, engine: "ollama", url: "", model: "llama3.2:3b", web: "Llama-3.2-1B-Instruct", voice: "", rate: 0.95, auto: true, autoSend: true }, pin: null });
let S = DEF();
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) S = { ...DEF(), ...s, set: { ...DEF().set, ...(s.set || {}) } }; } catch (e) {}
if (!S.set.mig3) { if (/-high$/.test(S.set.pvoice || "")) S.set.pvoice = S.set.pvoice.replace(/-high$/, "-medium"); if (S.set.vtype === "ai") S.set.vtype = "piper"; S.set.mig3 = 1; }
if (!S.set.mig2) { if (S.set.vtype === "sys") S.set.vtype = "piper"; S.set.mig2 = 1; }
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Couldn't save. Storage may be full."); } }, 300); }
function saveNow() { clearTimeout(saveT); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.hidden) { saveNow(); hiddenAt = Date.now(); if (typeof freeListener === "function" && !listening) freeListener(); if (typeof stopSpeak === "function" && typeof CO !== "undefined" && !CO) stopSpeak(); } else if (S.pin && hiddenAt && Date.now() - hiddenAt > 5 * 60 * 1000) showLock(); });
let hiddenAt = 0;
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
function toast(t) { const m = $("sBackMsg"); if (m) m.textContent = t; }

/* ================= PIN lock ================= */
async function hash(pin) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ptcb-tutor:" + pin)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function showLock() { $("lock").classList.remove("hide"); $("pinIn").value = ""; $("pinMsg").textContent = ""; setTimeout(() => $("pinIn").focus(), 50); }
async function tryUnlock() { if ((await hash($("pinIn").value)) === S.pin) { $("lock").classList.add("hide"); } else { $("pinMsg").textContent = "Wrong PIN. Try again."; $("pinIn").value = ""; } }
$("pinGo").onclick = tryUnlock;
$("pinIn").addEventListener("keydown", (e) => { if (e.key === "Enter") tryUnlock(); });

/* ================= navigation ================= */
const VIEWS = ["home", "learn", "practice", "drugs", "tutor", "settings"];
const TITLES = { home: "PTCB AI Tutor", learn: "Lessons", practice: "Practice", drugs: "Top 200 drugs", tutor: "AI teacher", settings: "Settings" };
function view(v) {
  if (v !== "learn" && typeof CO !== "undefined" && CO) stopCoach(false);
  if (v !== "tutor" && typeof freeListener === "function" && !listening) freeListener();
  for (const x of VIEWS) $("v-" + x).classList.toggle("hide", x !== v);
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  $("title").textContent = TITLES[v]; curView = v; document.body.dataset.view = v; if (typeof lionDock === "function") { lionDock(); if (v === "tutor") $("lionBubble").classList.add("hide"); }
  if (v === "home") renderHome();
  if (v === "learn") renderLessons();
  if (v === "practice") availInfo();
  if (v === "drugs") renderDrugs();
  if (v === "tutor") renderTutor();
  if (v === "settings") renderSettings();
  window.scrollTo(0, 0);
}
$("tabs").onclick = (e) => { const b = e.target.closest("button"); if (b) view(b.dataset.v); };
$("gear").onclick = () => view("settings");

/* ================= stats ================= */
function record(q, ok) { const s = S.q[q.id] || [0, 0, 0]; s[ok ? 0 : 1]++; s[2] = ok ? 1 : 0; S.q[q.id] = s; save(); }
function domStats() { const o = {}; for (const d in DN) o[d] = [0, 0]; for (const q of B) { const s = S.q[q.id]; if (s) { o[q.d][0] += s[0]; o[q.d][1] += s[1]; } } return o; }
const weakList = () => B.filter((q) => S.q[q.id] && S.q[q.id][2] === 0);
const newList = () => B.filter((q) => !S.q[q.id]);
function worstDomain(st) { let w = null, v = 2; for (const d in st) { const [r, x] = st[d]; if (r + x) { const p = r / (r + x); if (p < v) { v = p; w = d; } } } return w; }
function domBars(el, st) {
  const worst = worstDomain(st);
  el.innerHTML = Object.keys(DN).map((d) => { const [r, w] = st[d], t = r + w, p = t ? Math.round((r / t) * 100) : 0; return `<div class="drow"><span>${DN[d]}</span><div class="track"><div class="fill ${d === worst ? "weak" : ""}" style="width:${p}%"></div></div><b>${t ? p + "%" : "–"}</b></div>`; }).join("");
}
function addAttempt(a) { S.R.unshift(a); S.R = S.R.slice(0, 60); save(); }

/* ================= home ================= */
function renderHome() {
  const st = domStats(); let r = 0, w = 0; for (const d in st) { r += st[d][0]; w += st[d][1]; }
  $("hAcc").textContent = r + w ? Math.round((r / (r + w)) * 100) + "%" : "–";
  const weak = weakList().length, seen = Object.keys(S.q).length;
  $("hInfo").textContent = r + w ? `${r + w} answer${r + w === 1 ? "" : "s"} · ${seen} of ${B.length} questions seen · ${weak} to review` : "Answer some questions to see your progress.";
  $("hWeak").textContent = weak ? `Review ${weak} missed` : "Start practicing";
  domBars($("hDom"), st);
  const next = LESSONS.find((l) => !S.lessons.includes(l.id));
  const worst = worstDomain(st);
  const plan = [];
  if (next) plan.push(`🎧 Audio coach, lesson ${next.n}: ${next.title} (great for your commute)`);
  plan.push(`20 drug flashcards (${CARDS.filter((c) => S.known.includes(c[0])).length} of ${CARDS.length} learned)`);
  plan.push(worst ? `10 practice questions in ${DN[worst]}` : "10 practice questions, all domains");
  if (weak) plan.push(`Review your ${weak} missed questions`);
  $("hPlan").innerHTML = plan.map((p) => `<li>${esc(p)}</li>`).join("");
  $("hRecent").innerHTML = S.R.length ? S.R.slice(0, 8).map((a) => `<li><span>${esc(a.when)} · ${esc(a.label)}</span><b>${a.correct}/${a.total}</b></li>`).join("") : '<li class="muted">No sessions yet.</li>';
}
$("hWeak").onclick = () => { view("practice"); const w = weakList(); if (w.length) startPractice(shuffle(w).slice(0, 20), "My missed questions"); };
$("hCoach").onclick = () => { const l = LESSONS.find((x) => !S.lessons.includes(x.id)) || LESSONS[0]; view("learn"); openLesson(l.id); coachLesson(l); };
$("hExam").onclick = () => { view("practice"); mode("exam"); };

/* ================= lessons ================= */
function md(src) {
  const out = []; let list = false, table = false, head = false;
  const inl = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const close = () => { if (list) { out.push("</ul>"); list = false; } if (table) { out.push("</tbody></table>"); table = false; } };
  for (const raw of src.split("\n")) {
    const l = raw.trim();
    if (!l) { close(); continue; }
    if (l.startsWith("## ")) { close(); out.push(`<h2>${inl(l.slice(3))}</h2>`); continue; }
    if (l.startsWith("- ")) { if (table) close(); if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inl(l.slice(2))}</li>`); continue; }
    if (l.startsWith("|")) {
      if (list) close();
      const cells = l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!table) { out.push('<table class="tbl"><thead><tr>' + cells.map((c) => `<th>${inl(c)}</th>`).join("") + "</tr></thead><tbody>"); table = true; }
      else out.push("<tr>" + cells.map((c) => `<td>${inl(c)}</td>`).join("") + "</tr>");
      continue;
    }
    close(); out.push(`<p>${inl(l)}</p>`);
  }
  close(); return out.join("");
}
const plain = (src) => src.split("\n").map((l) => { l = l.trim(); if (!l) return ""; l = l.replace(/^## /, "").replace(/^- /, "").replace(/^\|/, "").replace(/\|$/, "").replace(/\s*\|\s*/g, ", ").replace(/\*\*/g, "").replace(/[,\s]+$/, ""); return /[.!?:]$/.test(l) ? l : l + "."; }).join(" ").replace(/→/g, " to ").replace(/−/g, " minus ").replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/\s+/g, " ");
let curLesson = null;
function renderLessons() {
  $("lRead").classList.add("hide"); $("lList").classList.remove("hide");
  $("lList").innerHTML = `<p class="muted">8 lessons, from basics to advanced. Tap one to read or listen.</p>` + LESSONS.map((l) => `<button class="lcard" data-id="${l.id}"><span class="lnum ${S.lessons.includes(l.id) ? "done" : ""}">${S.lessons.includes(l.id) ? "✓" : l.n}</span><span><b>${esc(l.title)}</b><small>${esc(l.level)}</small></span><span aria-hidden="true">›</span></button>`).join("");
}
$("lList").onclick = (e) => { const b = e.target.closest(".lcard"); if (b) openLesson(b.dataset.id); };
function openLesson(id) {
  curLesson = LESSONS.find((l) => l.id === id);
  $("lList").classList.add("hide"); $("lRead").classList.remove("hide");
  $("lBody").innerHTML = `<h1>${curLesson.n}. ${esc(curLesson.title)}</h1>` + md(curLesson.body);
  $("lDone").textContent = S.lessons.includes(id) ? "Completed ✓" : "Mark complete ✓"; $("coachDone").classList.add("hide"); $("coachBar").classList.add("hide");
  window.scrollTo(0, 0);
}
$("lBack").onclick = () => { stopCoach(false); stopSpeak(); renderLessons(); };
$("lSpeak").onclick = () => { if (CO) { stopCoach(false); return; } coachLesson(curLesson); };
$("lRead2").onclick = () => { if (CO) stopCoach(false); if (speaking) { stopSpeak(); return; } speak(curLesson.title + ". " + plain(curLesson.body), $("lRead2")); };
$("lDone").onclick = () => { if (!S.lessons.includes(curLesson.id)) S.lessons.push(curLesson.id); save(); $("lDone").textContent = "Completed ✓"; };
$("lQuiz").onclick = () => { stopSpeak(); view("practice"); mode("practice"); $("pFrom").value = curLesson.quiz; startPractice(shuffle(pool(curLesson.quiz)).slice(0, 10), "Lesson " + curLesson.n + " quiz"); };
$("lAsk").onclick = () => { stopSpeak(); view("tutor"); $("askIn").value = `I just studied "${curLesson.title}". Ask me 3 PTCE-style questions on it, one at a time.`; };

/* ================= practice ================= */
let PR = null;
function pool(f) { if (f === "ALL") return B; if (f === "WEAK") return weakList(); if (f === "NEW") return newList(); if (f === "calc") return B.filter((q) => q.c); return B.filter((q) => q.d === f); }
function availInfo() { $("pAvail").textContent = pool($("pFrom").value).length + " available"; }
$("pFrom").onchange = availInfo;
function mode(m) {
  document.querySelectorAll("#v-practice .seg button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  const ex = m === "exam";
  for (const id of ["pSetup", "pRun", "pDone"]) $(id).classList.add("hide");
  for (const id of ["eStart", "eRun", "eDone"]) $(id).classList.add("hide");
  if (ex) { if (EX && !EX.done) { $("eRun").classList.remove("hide"); drawE(); } else if (EX && EX.done) $("eDone").classList.remove("hide"); else $("eStart").classList.remove("hide"); }
  else { if (PR && !PR.end) $("pRun").classList.remove("hide"); else $("pSetup").classList.remove("hide"); }
}
document.querySelector("#v-practice .seg").onclick = (e) => { const b = e.target.closest("button"); if (b) mode(b.dataset.m); };
function startPractice(list, label) {
  if (!list.length) { $("pAvail").textContent = "Nothing here yet. Pick another option."; return; }
  PR = { qs: list.map((q) => q.id), i: 0, ok: 0, done: 0, pick: null, miss: [], label };
  $("pSetup").classList.add("hide"); $("pDone").classList.add("hide"); $("pRun").classList.remove("hide"); drawP();
}
$("pGo").onclick = () => startPractice(shuffle(pool($("pFrom").value)).slice(0, +$("pN").value), $("pFrom").selectedOptions[0].textContent);
function drawP() {
  const q = byId[PR.qs[PR.i]], ans = PR.pick !== null;
  $("pPos").textContent = `${PR.i + 1} of ${PR.qs.length} · ${q.c ? "Calculations" : DN[q.d]}`;
  $("pScore").textContent = PR.done ? `${PR.ok}/${PR.done} correct` : "";
  $("pQ").textContent = q.q;
  $("pOpts").innerHTML = q.o.map((t, j) => { let c = ""; if (ans) { if (j === q.a) c = "right"; else if (j === PR.pick) c = "wrong"; } return `<button class="opt ${c}" data-j="${j}" ${ans ? "disabled" : ""}><b>${L[j]}</b><span>${esc(t)}</span></button>`; }).join("");
  $("pExp").innerHTML = ans ? `<div class="expl ${PR.pick === q.a ? "ok" : "no"}"><b>${PR.pick === q.a ? "Correct." : "Not quite. The answer is " + L[q.a] + "."}</b> ${esc(q.e)}</div>` : "";
  $("pSay").classList.toggle("hide", !ans); $("pTutor").classList.toggle("hide", !ans || PR.pick === q.a);
  $("pNext").disabled = !ans; $("pNext").textContent = PR.i === PR.qs.length - 1 ? "Finish" : "Next →";
}
$("pOpts").onclick = (e) => { const b = e.target.closest(".opt"); if (!b || PR.pick !== null) return; const q = byId[PR.qs[PR.i]]; PR.pick = +b.dataset.j; const ok = PR.pick === q.a; PR.done++; if (ok) PR.ok++; else PR.miss.push(q.id); record(q, ok); drawP(); lionReact(ok, ok ? pick(CHEER) : `${pick(NUDGE)} The answer is ${L[q.a]}: ${q.o[q.a]}.`); };
$("pNext").onclick = () => { stopSpeak(); if (PR.i < PR.qs.length - 1) { PR.i++; PR.pick = null; drawP(); } else finishP(); };
$("pQuit").onclick = () => { stopSpeak(); if (PR.done) finishP(); else { PR = null; mode("practice"); } };
$("pSay").onclick = () => { const q = byId[PR.qs[PR.i]]; speak(`The answer is ${L[q.a]}, ${q.o[q.a]}. ${q.e}`); };
$("pTutor").onclick = () => { const q = byId[PR.qs[PR.i]]; view("tutor"); $("askIn").value = `I got this PTCE question wrong. Explain it simply and give me a memory trick.\nQuestion: ${q.q}\nOptions: ${q.o.map((o, j) => L[j] + ". " + o).join("; ")}\nI chose ${L[PR.pick]}. The correct answer is ${L[q.a]}.`; };
function finishP() {
  PR.end = true; $("pRun").classList.add("hide"); $("pDone").classList.remove("hide");
  $("pFinal").textContent = Math.round((PR.ok / PR.done) * 100) + "%";
  $("pFinalInfo").textContent = `${PR.ok} of ${PR.done} correct. ${PR.miss.length ? PR.miss.length + " saved to your missed questions." : "No misses. Nice work."}`;
  addAttempt({ when: stamp(), label: PR.label, total: PR.done, correct: PR.ok });
  $("pRetry").disabled = !PR.miss.length;
}
$("pAgain").onclick = () => { PR = null; mode("practice"); availInfo(); };
$("pRetry").onclick = () => startPractice(shuffle(PR.miss.map((i) => byId[i])), "Retry misses");

/* ================= mock exam ================= */
let EX = null, tick = null;
function buildExam() { let ids = []; for (const d in EXAM) ids = ids.concat(shuffle(B.filter((q) => q.d === d)).slice(0, EXAM[d]).map((q) => q.id)); return shuffle(ids); }
$("eGo").onclick = () => { EX = { qs: buildExam(), ans: {}, flag: {}, cur: 0, end: Date.now() + LIMIT * 1000, done: false }; S.exam = EX; save(); mode("exam"); drawE(); runT(); };
const left = () => Math.round((EX.end - Date.now()) / 1000);
function runT() { clearInterval(tick); tick = setInterval(() => { if (!EX || EX.done) return clearInterval(tick); const s = left(); $("eTimer").textContent = fmt(s); $("eTimer").classList.toggle("low", s <= 600); if (s <= 0) finishE(); }, 1000); }
function drawE() { lionDock();
  const id = EX.qs[EX.cur], q = byId[id], n = Object.keys(EX.ans).length;
  $("ePos").textContent = `${EX.cur + 1} of 90 · ${n} answered`; $("eTimer").textContent = fmt(left());
  $("eQ").textContent = q.q;
  $("eOpts").innerHTML = q.o.map((t, j) => `<button class="opt ${EX.ans[id] === j ? "sel" : ""}" data-j="${j}"><b>${L[j]}</b><span>${esc(t)}</span></button>`).join("");
  $("eFlag").textContent = EX.flag[id] ? "Flagged ✓" : "Flag"; $("eFlag").classList.toggle("primary", !!EX.flag[id]);
  $("ePrev").disabled = EX.cur === 0; $("eNext").disabled = EX.cur === 89;
  $("eGrid").innerHTML = EX.qs.map((x, i) => `<button data-i="${i}" class="${[x in EX.ans ? "ans" : "", EX.flag[x] ? "flg" : "", i === EX.cur ? "cur" : ""].join(" ")}">${i + 1}</button>`).join("");
}
$("eOpts").onclick = (e) => { const b = e.target.closest(".opt"); if (!b) return; EX.ans[EX.qs[EX.cur]] = +b.dataset.j; save(); drawE(); };
$("ePrev").onclick = () => { EX.cur--; drawE(); }; $("eNext").onclick = () => { EX.cur++; drawE(); };
$("eFlag").onclick = () => { const id = EX.qs[EX.cur]; EX.flag[id] = !EX.flag[id]; save(); drawE(); };
$("eGrid").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; EX.cur = +b.dataset.i; drawE(); window.scrollTo(0, 0); };
$("eSubmit").onclick = () => { const n = Object.keys(EX.ans).length; $("eConfirmText").textContent = `You've answered ${n} of 90. ${n < 90 ? "Blank answers count as wrong, and guessing has no penalty. " : ""}Submit now?`; $("eConfirm").classList.remove("hide"); $("eConfirm").scrollIntoView({ block: "center" }); };
$("eNo").onclick = () => $("eConfirm").classList.add("hide");
$("eYes").onclick = () => finishE();
function finishE() {
  if (EX.done) return; EX.done = true; clearInterval(tick); $("eConfirm").classList.add("hide");
  const st = {}; for (const d in DN) st[d] = [0, 0]; let ok = 0; const miss = [];
  for (const id of EX.qs) { const q = byId[id], a = EX.ans[id], r = a === q.a; st[q.d][r ? 0 : 1]++; if (r) ok++; else miss.push(id); record(q, r); }
  EX.miss = miss; EX.st = st; EX.ok = ok; EX.used = Math.min(LIMIT, LIMIT - left());
  addAttempt({ when: stamp(), label: "Mock exam", total: 90, correct: ok });
  delete S.exam; save(); showExamResult(); lionDock(); lionMood(EX.ok / 90 >= 0.75 ? "happy" : "encourage", 4000); lionText(EX.ok / 90 >= 0.75 ? `${Math.round(EX.ok / 90 * 100)}%! That's passing territory. So proud of you.` : `${Math.round(EX.ok / 90 * 100)}%. Every mock exam shows us what to study. Let's review your misses together.`, 7000);
}
function showExamResult() {
  mode("exam");
  $("eFinal").textContent = Math.round((EX.ok / 90) * 100) + "%";
  $("eFinalInfo").textContent = `${EX.ok} of 90 correct · time used ${fmt(EX.used)}. Aim for 75–80% or higher before booking the real PTCE.`;
  domBars($("eDom"), EX.st);
  $("eMiss").innerHTML = EX.miss.length ? EX.miss.map((id) => { const q = byId[id], a = EX.ans[id]; return `<div class="miss"><p class="muted small">${DN[q.d]}</p><p><b>${esc(q.q)}</b></p><p>Your answer: ${a === undefined ? "blank" : L[a] + ". " + esc(q.o[a])}</p><p style="color:var(--ok)">Correct: ${L[q.a]}. ${esc(q.o[q.a])}</p><p class="muted">${esc(q.e)}</p></div>`; }).join("") : "<p>No misses. Excellent.</p>";
  window.scrollTo(0, 0);
}
$("eAgain").onclick = () => { EX = null; mode("exam"); };
$("eToWeak").onclick = () => { const m = EX.miss.map((i) => byId[i]); mode("practice"); startPractice(shuffle(m), "Mock exam misses"); };
if (S.exam && !S.exam.done) { EX = S.exam; if (left() <= 0) finishE(); else runT(); }

/* ================= drugs ================= */
let DM = "cards", CI = 0, CORDER = CARDS.map((_, i) => i), flipped = false, DQ = null;
document.querySelector("#v-drugs .seg").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; DM = b.dataset.d; document.querySelectorAll("#v-drugs .seg button").forEach((x) => x.classList.toggle("on", x === b)); renderDrugs(); };
function cardList() { const f = $("dFind").value.trim().toLowerCase(), set = $("dSet").value; return CORDER.filter((i) => { const c = CARDS[i]; if (set === "learn" && S.known.includes(c[0])) return false; return !f || c.join(" ").toLowerCase().includes(f); }); }
function renderDrugs() {
  $("dCards").classList.toggle("hide", DM !== "cards"); $("dQuiz").classList.toggle("hide", DM !== "quiz"); $("dList").classList.toggle("hide", DM !== "list");
  const list = cardList(), known = CARDS.filter((c) => S.known.includes(c[0])).length;
  $("dInfo").textContent = `${known} of ${CARDS.length} drugs learned · ${list.length} in this set`;
  if (DM === "cards") {
    if (!list.length) { $("dCard").innerHTML = "<span>No cards match.</span>"; return; }
    if (CI >= list.length) CI = 0;
    const c = CARDS[list[CI]], g = $("dMode").value === "g";
    $("dCard").innerHTML = flipped ? `<span class="back"><b>${esc(g ? c[1] : c[0])}</b>${esc(c[2])}<br><span class="muted">${esc(c[3])}</span></span>` : `<span><span class="front">${esc(g ? c[0] : c[1])}</span><br><span class="muted small">Tap to see the ${g ? "brand" : "generic"} name and class</span></span>`;
  } else if (DM === "list") {
    $("dRows").innerHTML = list.map((i) => { const c = CARDS[i]; return `<tr><td><b>${esc(c[0])}</b><br><span style="color:var(--acc);font-weight:600">${esc(c[1])}</span></td><td>${esc(c[2])}<br><span class="muted small">${esc(c[3])}</span></td></tr>`; }).join("");
  } else if (!DQ) newDrugQuiz();
}
$("dCard").onclick = () => { flipped = !flipped; renderDrugs(); };
const nextCard = () => { flipped = false; CI++; renderDrugs(); };
$("dGot").onclick = () => { const l = cardList(); if (!l.length) return; const n = CARDS[l[CI]][0]; if (!S.known.includes(n)) { S.known.push(n); save(); } if ($("dSet").value === "learn") { flipped = false; renderDrugs(); } else nextCard(); };
$("dAgain").onclick = () => { const l = cardList(); if (!l.length) return; const n = CARDS[l[CI]][0], k = S.known.indexOf(n); if (k >= 0) { S.known.splice(k, 1); save(); } nextCard(); };
$("dPrev").onclick = () => { flipped = false; CI = Math.max(0, CI - 1); renderDrugs(); };
$("dShuf").onclick = () => { CORDER = shuffle(CORDER); CI = 0; flipped = false; renderDrugs(); };
$("dSay").onclick = () => { const l = cardList(); if (!l.length) return; const c = CARDS[l[CI]]; speak(`${c[0]}. Brand: ${c[1].replace(/[()]/g, "")}. Class: ${c[2]}. Used for ${c[3]}.`); };
for (const id of ["dMode", "dSet"]) $(id).onchange = () => { CI = 0; flipped = false; DQ = null; renderDrugs(); };
$("dFind").oninput = () => { CI = 0; flipped = false; DQ = null; renderDrugs(); };
function newDrugQuiz() {
  const list = cardList().length >= 4 ? cardList() : CORDER;
  const items = shuffle(list).slice(0, 10).map((i) => {
    const c = CARDS[i], kind = ["brand", "generic", "class"][Math.floor(Math.random() * 3)];
    const field = kind === "brand" ? 1 : kind === "generic" ? 0 : 2, ask = kind === "generic" ? c[1] : c[0];
    const wrong = shuffle(CARDS.filter((x) => x[field] !== c[field])).slice(0, 3).map((x) => x[field]);
    const opts = shuffle([c[field], ...wrong]);
    const qtext = kind === "brand" ? `What is the brand name for ${ask}?` : kind === "generic" ? `What is the generic name for ${ask}?` : `${ask} belongs to which class?`;
    return { c, q: qtext, o: opts, a: opts.indexOf(c[field]) };
  });
  DQ = { items, i: 0, ok: 0, pick: null }; drawDQ();
}
function drawDQ() {
  const it = DQ.items[DQ.i], ans = DQ.pick !== null;
  $("dqPos").textContent = `${DQ.i + 1} of ${DQ.items.length}`; $("dqScore").textContent = `${DQ.ok} correct`;
  $("dqQ").textContent = it.q;
  $("dqOpts").innerHTML = it.o.map((t, j) => { let c = ""; if (ans) { if (j === it.a) c = "right"; else if (j === DQ.pick) c = "wrong"; } return `<button class="opt ${c}" data-j="${j}" ${ans ? "disabled" : ""}><b>${L[j]}</b><span>${esc(t)}</span></button>`; }).join("");
  $("dqExp").innerHTML = ans ? `<span class="${DQ.pick === it.a ? "" : "err"}">${esc(it.c[0])} = ${esc(it.c[1])} · ${esc(it.c[2])} · ${esc(it.c[3])}</span>` : "";
  $("dqNext").disabled = !ans; $("dqNext").textContent = DQ.i === DQ.items.length - 1 ? "New round" : "Next →";
}
$("dqOpts").onclick = (e) => { const b = e.target.closest(".opt"); if (!b || DQ.pick !== null) return; const it = DQ.items[DQ.i]; DQ.pick = +b.dataset.j; const ok = DQ.pick === it.a; if (ok) DQ.ok++; lionMood(ok ? "happy" : "encourage"); lionText(ok ? pick(CHEER) : `${it.c[0]} is ${it.c[1]}. You'll get it next time.`, 3500); const s = S.dq[it.c[0]] || [0, 0]; s[ok ? 0 : 1]++; S.dq[it.c[0]] = s; save(); drawDQ(); };
$("dqNext").onclick = () => { if (DQ.i < DQ.items.length - 1) { DQ.i++; DQ.pick = null; drawDQ(); } else { addAttempt({ when: stamp(), label: "Drug quiz", total: DQ.items.length, correct: DQ.ok }); newDrugQuiz(); } };

/* ================= voice: free natural AI voice (Kokoro, on-device) + iPhone voice ================= */
const synth = window.speechSynthesis;
let voices = [], speaking = false, speakBtn = null, speakBtnLabel = "", runId = 0;
function loadVoices() { if (!synth) return; voices = synth.getVoices().filter((v) => /^en/i.test(v.lang)); }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
function pickVoice() { if (!S.set.voice) return null; if (!voices.length) loadVoices(); return voices.find((v) => v.voiceURI === S.set.voice) || null; }
const KVOICES = [["am_michael", "Michael · confident, warm (US male)"], ["af_heart", "Heart · warm, friendly (US female)"], ["af_bella", "Bella · bright, upbeat (US female)"], ["af_nicole", "Nicole · soft, calm (US female)"], ["am_michael", "Michael · calm, clear (US male)"], ["am_fenrir", "Fenrir · deep, confident (US male)"], ["bf_emma", "Emma · gentle (British female)"], ["bm_george", "George · steady (British male)"]];
const KOKORO_LIB = "https://cdn.jsdelivr.net/npm/kokoro-js@1/+esm";
const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
let kokoro = null, kLoading = null;
function kMsg(t) { const el = $("sKMsg"); if (el) el.textContent = t; }
async function loadKokoro() {
  if (kokoro) return kokoro; if (kLoading) return kLoading;
  kLoading = (async () => {
    kMsg("Loading the AI voice…");
    const { KokoroTTS } = await import(KOKORO_LIB);
    const seen = {};
    kokoro = await KokoroTTS.from_pretrained(KOKORO_MODEL, { dtype: "q8", device: "wasm", progress_callback: (p) => {
      if (p && p.status === "progress" && p.total) { seen[p.file] = [p.loaded, p.total]; let a = 0, b = 0; for (const k in seen) { a += seen[k][0]; b += seen[k][1]; } kMsg(`Downloading the AI voice… ${Math.round(a / 1048576)} of ${Math.round(b / 1048576)} MB`); }
    } });
    S.set.kReady = true; save(); kMsg("AI voice ready."); return kokoro;
  })();
  try { return await kLoading; } catch (e) { kLoading = null; kMsg("Couldn't load the AI voice: " + (e && e.message ? e.message : e) + ". Using the iPhone voice for now."); throw e; }
}
const useAI = () => S.set.vtype === "ai";
const PIPER_LIB = "https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1/+esm";
const PVOICES = [["en_US-ryan-medium", "Ryan · confident, clear (US male)"], ["en_US-lessac-medium", "Lessac · calm, natural (US female)"], ["en_US-hfc_female-medium", "Hope · warm, friendly (US female)"], ["en_US-amy-medium", "Amy · clear, bright (US female)"], ["en_US-joe-medium", "Joe · relaxed (US male)"], ["en_US-ryan-low", "Ryan · fastest (US male, lighter quality)"], ["en_US-lessac-low", "Lessac · fastest (US female, lighter quality)"]];
let piper = null, pLoading = null, pWorker = null, pSeq = 0; const pWait = {};
function makeWorker(src) { return new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })), { type: "module" }); }
function piperWorker() {
  if (pWorker !== null) return pWorker;
  try {
    pWorker = makeWorker(`import * as tts from "${PIPER_LIB}";
self.onmessage = async (e) => { const { id, op, text, voice } = e.data;
  try {
    if (op === "load") { let have = []; try { have = await tts.stored(); } catch (x) {} if (!have.includes(voice)) await tts.download(voice, (p) => self.postMessage({ id, progress: p && p.total ? [p.loaded, p.total] : null })); await tts.predict({ text: "Hi.", voiceId: voice }); self.postMessage({ id, ok: true }); }
    else { const blob = await tts.predict({ text, voiceId: voice }); self.postMessage({ id, ok: true, blob }); }
  } catch (err) { self.postMessage({ id, error: String((err && err.message) || err) }); } };`);
    pWorker.onmessage = (e) => { const w = pWait[e.data.id]; if (!w) return; if (e.data.progress) { w.prog && w.prog(e.data.progress); return; } delete pWait[e.data.id]; e.data.error ? w.rej(new Error(e.data.error)) : w.res(e.data); };
    pWorker.onerror = () => { for (const k in pWait) { pWait[k].rej(new Error("voice worker failed")); delete pWait[k]; } pWorker = false; };
  } catch (e) { pWorker = false; }
  return pWorker;
}
function pCall(msg, prog) { const id = ++pSeq; return new Promise((res, rej) => { pWait[id] = { res, rej, prog }; pWorker.postMessage({ id, ...msg }); }); }
// Spoken sentences are saved, so anything said before plays instantly next time.
const memAudio = new Map(); // small, capped: only short phrases stay in memory
function remember(key, blob) { memAudio.set(key, blob); while (memAudio.size > 10) memAudio.delete(memAudio.keys().next().value); }
const hashText = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
async function cachedVoice(text, voice, make) {
  const key = voice + ":" + hashText(text);
  const short = text.length <= 120;
  if (memAudio.has(key)) return memAudio.get(key);
  const req = new Request("tts/" + key);
  try { const c = await caches.open("ptcb-tts"); const hit = await c.match(req); if (hit) { const b = await hit.blob(); if (short) remember(key, b); return b; } } catch (e) {}
  const blob = await make();
  if (short) remember(key, blob);
  try { const c = await caches.open("ptcb-tts"); await c.put(req, new Response(blob, { headers: { "Content-Type": blob.type || "audio/wav" } })); } catch (e) {}
  return blob;
}
const inflight = new Map();
function piperBlob(text) {
  const voice = S.set.pvoice || PVOICES[0][0], k = voice + "|" + text;
  if (inflight.has(k)) return inflight.get(k);
  const pr = cachedVoice(text, voice, async () => { if (pWorker) return (await pCall({ op: "say", text, voice })).blob; return piper.predict({ text, voiceId: voice }); }).finally(() => inflight.delete(k));
  inflight.set(k, pr); return pr;
}
async function isPrepared(text) { try { const c = await caches.open("ptcb-tts"); return !!(await c.match(new Request("tts/" + (S.set.pvoice || PVOICES[0][0]) + ":" + hashText(text)))); } catch (e) { return false; } }
// Keeps the voice engine busy preparing upcoming sentences (in order), so speech never waits idle.
let prepQ = [], prepRun = 0;
function prepare(texts, onProgress) {
  const run = ++prepRun; prepQ = texts.slice();
  const total = prepQ.length; let done = 0;
  (async () => {
    if (S.set.vtype !== "piper") return;
    try { await loadPiper(); } catch (e) { return; }
    while (prepQ.length && run === prepRun) {
      const t = prepQ.shift();
      try { if (!(await isPrepared(t))) await piperBlob(t); } catch (e) { return; }
      done++; if (onProgress) onProgress(done, total);
    }
  })();
}
function stopPrepare() { prepRun++; prepQ = []; }
function pMsg(t) { const el = $("sPMsg"); if (el) el.textContent = t; }
async function loadPiper() {
  if (pLoading) return pLoading;
  pLoading = (async () => {
    const v = S.set.pvoice || PVOICES[0][0];
    const prog = (pr) => { const t = `Downloading voice… ${Math.round(pr[0] / 1048576)} of ${Math.round(pr[1] / 1048576)} MB`; pMsg(t); if (speaking) setNow("⬇️ " + t); };
    if (piperWorker()) {
      try { await pCall({ op: "load", voice: v }, prog); piper = "worker"; }
      catch (e) { pWorker = false; }
    }
    if (!piper) { const tts = await import(PIPER_LIB); let have = []; try { have = await tts.stored(); } catch (e) {} if (!have.includes(v)) await tts.download(v, (pr) => pr && pr.total && prog([pr.loaded, pr.total])); piper = tts; }
    S.set.pReady = true; save(); pMsg("Natural voice ready."); warmPhrases(); return piper;
  })();
  try { return await pLoading; } catch (e) { pLoading = null; pMsg("Couldn't load the natural voice: " + (e && e.message ? e.message : e) + ". Using the iPhone voice for now."); throw e; }
}
// Pre-make short everyday phrases in the background so the lion's reactions are instant.
let warmed = false;
function warmPhrases() {
  if (warmed) return; warmed = true;
  const list = CHEER.slice(0, 3).concat(NUDGE.slice(0, 1));
  setTimeout(async () => { if (speaking) { warmed = false; return; } for (const t of list) { try { await piperBlob(t); } catch (e) { return; } await new Promise((r) => setTimeout(r, 800)); } }, 30000);
}
// One audio element, unlocked by the first tap, so iPhone lets later speech play.
const player = new Audio(); player.preload = "auto";
const SILENT = (() => { const n = 1600, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" })); })();
let audioUnlocked = false, synthUnlocked = false;
function unlockSpeech() {
  if (!audioUnlocked) { player.src = SILENT; player.play().then(() => { audioUnlocked = true; }).catch(() => {}); }
  if (synth && !synthUnlocked) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); synthUnlocked = true; }
}
document.addEventListener("pointerdown", unlockSpeech, { once: true, capture: true });
const chunkText = (text, max = 220) => { const parts = text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*|.+$/g) || [text]; const out = []; let cur = ""; for (const p of parts) { if ((cur + p).length > max) { if (cur) out.push(cur.trim()); cur = p; } else cur += p; } if (cur.trim()) out.push(cur.trim()); return out; };
const utts = [];
function saySystem(text, id) {
  return new Promise((res) => {
    if (!synth) { res(); return; }
    const chunks = chunkText(text), v = pickVoice(); let started = false; utts.length = 0;
    chunks.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US"; u.rate = +S.set.rate || 1;
      u.onstart = () => { started = true; setTalking(true); lionText(c); };
      u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") voiceMsg("Voice error: " + e.error + ". Turn off silent mode and raise the volume."); if (i === chunks.length - 1) { setTalking(false); res(); } };
      if (i === chunks.length - 1) u.onend = () => { setTalking(false); res(); }; utts.push(u); });
    try { synth.resume(); } catch (e) {}
    utts.forEach((u) => synth.speak(u));
    setTimeout(() => { if (!started && id === runId) voiceMsg("No sound? Turn off silent mode (bell icon) and raise the volume."); }, 3000);
  });
}
function playUrl(url, rate = 1) {
  return new Promise((res) => {
    player.onended = res; player.onerror = res; player.src = url; player.defaultPlaybackRate = rate; player.playbackRate = rate;
    player.play().catch((err) => {
      if (err && err.name === "NotAllowedError") {
        // The iPhone blocked sound (no recent tap). Pause and wait for a tap instead of skipping ahead.
        setNow("🔈 Tap Resume so the lion can talk"); $("nowResume").classList.remove("hide"); lionText("Tap Resume so I can keep teaching.");
        resumeFn = () => { $("nowResume").classList.add("hide"); player.play().catch(() => res()); };
        abortFn = res;
      } else { voiceMsg("Sound problem: " + (err && err.message ? err.message : err)); res(); }
    });
  });
}
let resumeFn = null, abortFn = null;
function speechChunks(text) { const all = chunkText(text, 220), first = chunkText(all[0] || text, 60); return [first[0], ...first.slice(1), ...all.slice(1)].filter(Boolean); }
async function sayNeural(text, id, kind) {
  const chunks = speechChunks(text);
  const gen = kind === "piper"
    ? (c) => piperBlob(c).then((blob) => URL.createObjectURL(blob))
    : (c) => kokoro.generate(c, { voice: S.set.kvoice || "af_heart", speed: +S.set.rate || 1 }).then((a) => URL.createObjectURL(a.toBlob()));
  const rate = kind === "piper" ? (+S.set.rate || 1) : 1;
  let next = gen(chunks[0]);
  for (let i = 0; i < chunks.length; i++) {
    setNow("🎙 Preparing voice…"); lionMood("think", 0);
    const url = await next; if (id !== runId) { URL.revokeObjectURL(url); return; }
    if (i + 1 < chunks.length) next = gen(chunks[i + 1]);
    setNow("🔊 Speaking…"); lionMood(null); lionText(chunks[i]);
    await playUrl(url, rate); URL.revokeObjectURL(url);
    if (id !== runId) return;
  }
}
async function sayOne(text, id) {
  const kind = S.set.vtype;
  if (kind === "piper") {
    if (!piper) { try { await loadPiper(); } catch (e) { return saySystem(text, id); } if (id !== runId) return; }
    try { return await sayNeural(text, id, "piper"); } catch (e) { voiceMsg("Natural voice had a problem, so I used the iPhone voice for this part."); return saySystem(text, id); }
  }
  if (kind === "ai") {
    if (!kokoro) { setNow("Loading AI voice…"); try { await loadKokoro(); } catch (e) { return saySystem(text, id); } if (id !== runId) return; }
    try { return await sayNeural(text, id, "ai"); } catch (e) { voiceMsg("AI voice had a problem, so I switched to the iPhone voice for this part."); return saySystem(text, id); }
  }
  return saySystem(text, id);
}
const wait = (ms, id) => new Promise((res) => { const t0 = Date.now(); const iv = setInterval(() => { if (id !== runId || Date.now() - t0 >= ms) { clearInterval(iv); res(); } }, 100); });
function setNow(t) { $("nowText").textContent = t; }
async function runQueue(items, btn) {
  stopSpeak(); const id = ++runId; speaking = true;
  speakBtn = btn || null; if (speakBtn) { speakBtnLabel = speakBtn.textContent; speakBtn.textContent = "■ Stop"; }
  $("nowBar").classList.remove("hide"); setNow(useAI() ? "Speaking…" : "Speaking…");
  for (const it of items) {
    if (id !== runId) return;
    if (it.status) setNow(it.status);
    if (it.say) await sayOne(it.say, id);
    if (it.pause) await wait(it.pause * 1000, id);
  }
  if (id === runId) doneSpeak();
}
function speak(text, btn) { return runQueue([{ say: text }], btn); }
function doneSpeak() { speaking = false; setTalking(false); if (S.set.lion) { clearTimeout(bubbleT); bubbleT = setTimeout(() => { if (!speaking) $("lionBubble").classList.add("hide"); }, 2500); } if (speakBtn) speakBtn.textContent = speakBtnLabel || "▶ Listen"; speakBtn = null; $("nowBar").classList.add("hide"); }
function stopSpeak() {
  runId++; if (abortFn) { const f = abortFn; abortFn = null; resumeFn = null; $("nowResume").classList.add("hide"); f(); }
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  try { player.pause(); } catch (e) {} const f = player.onended; player.onended = null; if (f) f();
  doneSpeak();
}
$("nowStop").onclick = () => { if (abortFn) { const f = abortFn; abortFn = null; resumeFn = null; f(); } $("nowResume").classList.add("hide"); if (typeof CO !== "undefined" && CO) stopCoach(false); else stopSpeak(); };
$("nowResume").onclick = () => { unlockSpeech(); const f = resumeFn; resumeFn = null; abortFn = null; if (f) f(); };
function voiceMsg(t) { const el = $("sVoiceMsg"); if (el) el.textContent = t; if (t && !$("v-tutor").classList.contains("hide")) alertTip(t); }
function alertTip(t) { $("micTip").textContent = t; $("micTip").classList.remove("hide"); }
const coachName = () => S.set.coach || (S.set.name ? S.set.name + "'s Assistant" : "your study coach");
const CHEER = ["Nice work.", "You've got this.", "Great focus.", "That's exactly right.", "Keep that momentum going.", "Love it. Let's keep going."];
const NUDGE = ["No worries, this one trips up a lot of people.", "Good try. Let's lock this in.", "That's okay. Now you'll remember it."];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Coach me: teaches every section in order with simple explanations and examples. No questions until the lesson is finished.
let CO = null;
function lessonSections(lesson) {
  const secs = lesson.body.split(/\n(?=## )/).map((x) => x.trim()).filter(Boolean);
  const scripts = COACH[lesson.id] || [];
  return secs.map((sec, i) => { const head = (sec.match(/^## (.+)/) || [, lesson.title])[1].replace(/^\d+\.\s*/, ""); const sc = scripts[i] || {}; return { head, talk: sc.talk || plain(sec), simple: sc.simple || plain(sec).split(". ").slice(0, 2).join(". ") + "." }; });
}
function coachLesson(lesson) {
  stopCoach(true);
  CO = { lesson, secs: lessonSections(lesson), i: 0 };
  $("coachBar").classList.remove("hide"); $("coachDone").classList.add("hide"); $("lSpeak").textContent = "■ Stop coaching";
  playCoach(0, false, true);
}
function markSection(i) { const hs = $("lBody").querySelectorAll("h2"); hs.forEach((h, k) => h.classList.toggle("now", k === i)); if (hs[i]) hs[i].scrollIntoView({ behavior: "smooth", block: "center" }); $("coachPos").textContent = `Part ${i + 1} of ${CO.secs.length}: ${CO.secs[i].head}`; }
function playCoach(i, simple, intro) {
  if (!CO) return;
  CO.i = i; markSection(i);
  const sec = CO.secs[i], nm = S.set.name ? ", " + S.set.name : "", items = [];
  if (intro) items.push({ status: `🎧 Lesson ${CO.lesson.n}`, say: `Hi${nm}. I'm ${coachName()}. Today I'll teach you ${CO.lesson.title}, step by step. Just relax and listen. We'll do questions only at the very end.` });
  if (simple) items.push({ status: "🔁 Simpler: " + sec.head, say: `Let me say that more simply. ${sec.simple}` });
  else items.push({ status: `🎧 Part ${i + 1} of ${CO.secs.length}: ${sec.head}`, say: (i > 0 ? `Next: ${sec.head}. ` : "") + sec.talk });
  runQueue(items, null);
  if (S.set.vtype === "piper") { const ahead = []; for (const it of items) ahead.push(...speechChunks(it.say)); for (let k = i + 1; k < CO.secs.length; k++) ahead.push(...speechChunks(`Next: ${CO.secs[k].head}. ` + CO.secs[k].talk)); prepare(ahead); }
  const rid = runId, me = CO;
  waitSpeech(rid).then((finished) => { if (!finished || CO !== me) return; if (CO.i < CO.secs.length - 1) playCoach(CO.i + 1, false, false); else finishCoach(); });
}
function waitSpeech(rid) { return new Promise((res) => { const iv = setInterval(() => { if (runId !== rid) { clearInterval(iv); res(false); } else if (!speaking) { clearInterval(iv); res(true); } }, 200); }); }
function finishCoach() {
  const nm = S.set.name ? ", " + S.set.name : "", l = CO.lesson;
  $("lBody").querySelectorAll("h2").forEach((h) => h.classList.remove("now"));
  $("coachBar").classList.add("hide"); $("lSpeak").textContent = "🎧 Coach me";
  if (!S.lessons.includes(l.id)) { S.lessons.push(l.id); save(); }
  CO = null; $("coachDone").classList.remove("hide"); $("coachDone").scrollIntoView({ behavior: "smooth", block: "center" });
  speak(`That's the whole lesson${nm}. ${pick(["Great job staying focused.", "You're one step closer to passing the PTCE.", "Well done. You're building real exam confidence."])} When you're ready, tap the button for questions.`);
}
function stopCoach(silent) { if (!CO) return; CO = null; stopPrepare(); if (!silent) stopSpeak(); $("coachBar").classList.add("hide"); $("lSpeak").textContent = "🎧 Coach me"; $("lBody").querySelectorAll("h2").forEach((h) => h.classList.remove("now")); }
$("cPrev").onclick = () => { if (CO) playCoach(Math.max(0, CO.i - 1), false, false); };
$("cNext").onclick = () => { if (!CO) return; if (CO.i < CO.secs.length - 1) playCoach(CO.i + 1, false, false); else finishCoach(); };
$("cSimple").onclick = () => { if (CO) playCoach(CO.i, true, false); };
$("cStop").onclick = () => stopCoach(false);
$("cdQuiz").onclick = () => $("lQuiz").click();
$("cdLater").onclick = () => $("coachDone").classList.add("hide");


/* ================= Lion coach ================= */
function applyLook() { const b = document.body; b.className = b.className.replace(/\b(look|stage)-\S+/g, "").trim(); b.classList.add("look-" + (S.set.look || "golden"), "stage-" + (S.set.stage || "sun")); }
const LIONS = () => [$("lionDock"), $("lionBig")].filter(Boolean);
let moodT = null, bubbleT = null, curView = "home";
function setTalking(on) { LIONS().forEach((el) => el.classList.toggle("talking", on)); }
function lionMood(m, ms = 2600) { clearTimeout(moodT); LIONS().forEach((el) => { el.classList.remove("mood-happy", "mood-think", "mood-encourage", "mood-wow"); if (m) el.classList.add("mood-" + m); }); if (m && ms) moodT = setTimeout(() => lionMood(null), ms); }
function lionText(t, ms) { clearTimeout(bubbleT); if (!S.set.lion || !t) { $("lionBubble").classList.add("hide"); return; } $("lionText").textContent = t.length > 260 ? t.slice(0, 257) + "…" : t; $("lionBubble").classList.toggle("hide", curView === "tutor"); if (ms) bubbleT = setTimeout(() => { if (!speaking) $("lionBubble").classList.add("hide"); }, ms); }
function lionDock() { const exam = curView === "practice" && EX && !EX.done && !$("eRun").classList.contains("hide"); $("lionDock").classList.toggle("hide", !S.set.lion || ["tutor", "settings"].includes(curView) || exam); }
const MOTIVATE = () => { const n = S.set.name ? " " + S.set.name : ""; return [`You're doing great${n}. Every question makes you stronger.`, `Small steps every day${n}. That's how you pass the PTCE.`, `I believe in you${n}. Let's knock out ten questions.`, `Roar! Pharmacy techs are the backbone of the pharmacy.`, `Mistakes are how we learn${n}. Keep going.`, `Ten minutes of flashcards today means one less worry on exam day.`]; };
function lionReact(ok, line) { lionMood(ok ? "happy" : "encourage"); lionText(line, 4500); if (S.set.coachTalk) speak(line); }
/* drag the lion anywhere; a short tap still works as a tap */
let dragInfo = null, justDragged = false;
function placeDock(x, y) {
  const d = $("lionDock"), w = 80, h = 80, vw = innerWidth, vh = innerHeight;
  x = Math.min(Math.max(4, x), vw - w - 4); y = Math.min(Math.max(60, y), vh - h - 70);
  d.style.left = x + "px"; d.style.top = y + "px"; d.style.right = "auto"; d.style.bottom = "auto";
  d.classList.toggle("flip", x + w / 2 < vw / 2); d.classList.toggle("below", y < vh * 0.35);
}
function restoreDock() { const p = S.set.lionPos; if (p) placeDock(p[0] * innerWidth, p[1] * innerHeight); }
$("lionBtn").addEventListener("pointerdown", (e) => { const r = $("lionDock").getBoundingClientRect(), b = $("lionBtn").getBoundingClientRect(); dragInfo = { sx: e.clientX, sy: e.clientY, ox: e.clientX - b.left, oy: e.clientY - b.top, moved: false }; try { $("lionBtn").setPointerCapture(e.pointerId); } catch (x) {} });
$("lionBtn").addEventListener("pointermove", (e) => { if (!dragInfo) return; if (!dragInfo.moved && Math.hypot(e.clientX - dragInfo.sx, e.clientY - dragInfo.sy) < 8) return; dragInfo.moved = true; $("lionDock").classList.add("dragging"); placeDock(e.clientX - dragInfo.ox, e.clientY - dragInfo.oy); });
$("lionBtn").addEventListener("pointerup", () => { if (dragInfo && dragInfo.moved) { const r = $("lionBtn").getBoundingClientRect(); S.set.lionPos = [r.left / innerWidth, r.top / innerHeight]; save(); justDragged = true; setTimeout(() => (justDragged = false), 50); } $("lionDock").classList.remove("dragging"); dragInfo = null; });
$("lionBtn").addEventListener("pointercancel", () => { dragInfo = null; $("lionDock").classList.remove("dragging"); });
addEventListener("resize", restoreDock);
restoreDock();
$("lionBtn").onclick = () => { if (justDragged) return; if (speaking) { stopSpeak(); return; } const line = pick(MOTIVATE()); lionMood("wow", 1500); lionText(line, 5000); if (S.set.coachTalk) speak(line); };
$("lionBubble").onclick = () => { if (!speaking) $("lionBubble").classList.add("hide"); };
player.addEventListener("playing", () => { if (!player.src.startsWith(SILENT)) setTalking(true); });
["pause", "ended", "error"].forEach((e) => player.addEventListener(e, () => setTalking(false)));

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const ASR_LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm";
let emptyListens = 0, talkPause = false, rec = null, listening = false, asr = null, asrLoading = null, actx = null, stopRec = null;
function listenState(t) { const el = $("listenState"); if (!el) return; el.textContent = t || ""; el.classList.toggle("hide", !t); }
function micOn(on) { listening = on; $("mic").classList.toggle("listening", on); $("bigMic").classList.toggle("listening", on); $("bigMic").textContent = on ? "■ Done talking" : "🎙 Tap to talk"; if (on) lionMood("wow", 0); else lionMood(null); }
let aWorker = null, aSeq = 0; const aWait = {};
function asrWorker() {
  if (aWorker !== null) return aWorker;
  try {
    aWorker = makeWorker(`import { pipeline } from "${ASR_LIB}";
let p = null;
self.onmessage = async (e) => { const { id, op, pcm } = e.data;
  try {
    if (!p) p = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en", { dtype: "q8", progress_callback: (x) => { if (x && x.status === "progress" && x.total) self.postMessage({ id, progress: [x.file, x.loaded, x.total] }); } });
    if (op === "load") self.postMessage({ id, ok: true });
    else { const out = await p(pcm); self.postMessage({ id, ok: true, text: (out && out.text) || "" }); }
  } catch (err) { self.postMessage({ id, error: String((err && err.message) || err) }); } };`);
    aWorker.onmessage = (e) => { const w = aWait[e.data.id]; if (!w) return; if (e.data.progress) { w.prog && w.prog(e.data.progress); return; } delete aWait[e.data.id]; e.data.error ? w.rej(new Error(e.data.error)) : w.res(e.data); };
    aWorker.onerror = () => { for (const k in aWait) { aWait[k].rej(new Error("listener worker failed")); delete aWait[k]; } aWorker = false; };
  } catch (e) { aWorker = false; }
  return aWorker;
}
function aCall(msg, prog, transfer) { const id = ++aSeq; return new Promise((res, rej) => { aWait[id] = { res, rej, prog }; aWorker.postMessage({ id, ...msg }, transfer || []); }); }
async function loadASR() {
  if (asr) return asr; if (asrLoading) return asrLoading;
  if (asrWorker()) {
    asrLoading = (async () => { const seen = {}; listenState("⬇️ Getting the voice listener ready (one-time download, about 40 MB)…");
      await aCall({ op: "load" }, ([f, x, y]) => { seen[f] = [x, y]; let a = 0, b = 0; for (const k in seen) { a += seen[k][0]; b += seen[k][1]; } listenState(`⬇️ Voice listener: ${Math.round(a / 1048576)} of ${Math.round(b / 1048576)} MB`); });
      asr = async (pcm) => ({ text: (await aCall({ op: "run", pcm }, null, [pcm.buffer])).text });
      S.set.asrReady = true; save(); $("sSTTMsg") && ($("sSTTMsg").textContent = "On-iPhone listener ready."); listenState(""); return asr; })();
    try { return await asrLoading; } catch (e) { asrLoading = null; aWorker = false; }
  }
  asrLoading = (async () => {
    listenState("⬇️ Getting the voice listener ready (one-time download, about 40 MB)…"); $("sSTTMsg") && ($("sSTTMsg").textContent = "Downloading the on-iPhone listener…");
    const { pipeline } = await import(ASR_LIB);
    const seen = {};
    asr = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en", { dtype: "q8", progress_callback: (p) => { if (p && p.status === "progress" && p.total) { seen[p.file] = [p.loaded, p.total]; let x = 0, y = 0; for (const k in seen) { x += seen[k][0]; y += seen[k][1]; } listenState(`⬇️ Voice listener: ${Math.round(x / 1048576)} of ${Math.round(y / 1048576)} MB`); } } });
    S.set.asrReady = true; save(); $("sSTTMsg") && ($("sSTTMsg").textContent = "On-iPhone listener ready."); listenState(""); return asr;
  })();
  try { return await asrLoading; } catch (e) { asrLoading = null; listenState("Couldn't load the voice listener. Use the 🎤 on your keyboard instead."); throw e; }
}
async function toPCM16k(blob) {
  const decoded = await actx.decodeAudioData(await blob.arrayBuffer());
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = decoded; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}
async function listenWhisper(auto) {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  try { await actx.resume(); } catch (e) {}
  if (!asr) { const ld = loadASR(); if (!auto) listenState("Getting ready… you can start talking in a moment."); await ld; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { listenState("Microphone is blocked. Allow it in iPhone Settings → Safari → Microphone, or use the 🎤 on your keyboard."); return; }
  const mr = new MediaRecorder(stream), parts = [];
  mr.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
  const an = actx.createAnalyser(); an.fftSize = 1024; const srcN = actx.createMediaStreamSource(stream); srcN.connect(an);
  const buf = new Float32Array(an.fftSize); let heard = false, quietSince = 0, voiced = 0, floor = 0, nf = 0; const t0 = Date.now();
  micOn(true); listenState("🎙 Listening… ask your question"); lionText("I'm listening…");
  const done = new Promise((res) => { mr.onstop = res; });
  let finished = false;
  const finish = () => { if (finished) return; finished = true; clearInterval(iv); try { mr.state !== "inactive" && mr.stop(); } catch (e) {} };
  stopRec = finish;
  const iv = setInterval(() => {
    an.getFloatTimeDomainData(buf); let sum = 0; for (const v of buf) sum += v * v; const rms = Math.sqrt(sum / buf.length);
    const now = Date.now();
    if (now - t0 < 400) { floor += rms; nf++; return; } // learn the room's background noise first
    const thr = Math.max(0.03, (floor / Math.max(1, nf)) * 3.5);
    if (rms > thr) { voiced++; if (voiced >= 4) heard = true; quietSince = 0; } else if (heard) { quietSince = quietSince || now; if (now - quietSince > 1500) finish(); }
    if (!heard && now - t0 > 8000) finish();
    if (now - t0 > 20000) finish();
  }, 100);
  mr.start();
  await done;
  stream.getTracks().forEach((t) => t.stop()); try { srcN.disconnect(); } catch (e) {}
  micOn(false); stopRec = null;
  if (!heard) { emptyListens++; if (emptyListens >= 2) talkPause = true; listenState("I didn't hear anything. Tap 🎤 and try again."); lionText("I didn't catch that. Tap the mic and try again.", 4000); return; }
  listenState("✍️ Understanding…"); lionMood("think", 0);
  try {
    const pcm = await toPCM16k(new Blob(parts, { type: mr.mimeType || "audio/mp4" }));
    const out = await asr(pcm); const text = (out && out.text ? out.text : "").trim();
    listenState("");
    const clean = text.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const PHANTOM = ["thank you", "thanks", "you", "bye", "thank you for watching", "thanks for watching", "okay", "ok", "so", "um", "uh", "hmm", "yeah"];
    if (!clean || /^\[.*\]$/.test(text) || PHANTOM.includes(clean) || clean.split(" ").length < 2) { emptyListens++; lionText(emptyListens >= 2 && S.set.talk ? "I'll wait. Tap the big mic button whenever you want to ask me something." : "Sorry, I didn't catch a question. Tap the mic and try again.", 5000); if (emptyListens >= 2) talkPause = true; return; }
    emptyListens = 0;
    $("askIn").value = text; grow(); $("ask").requestSubmit();
  } catch (e) { listenState("Couldn't understand the recording. Try again, or use the 🎤 on your keyboard."); }
}
function listenSafari() {
  return new Promise((resolve) => {
    let gotText = false, failed = false;
    try {
      rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = false;
      const base = $("askIn").value ? $("askIn").value + " " : "";
      rec.onresult = (e) => { let t = ""; for (const r of e.results) t += r[0].transcript; $("askIn").value = base + t; grow(); gotText = true; };
      rec.onerror = (e) => { failed = e.error !== "no-speech" && e.error !== "aborted"; };
      rec.onend = () => { micOn(false); listenState(""); if (gotText && $("askIn").value.trim()) { $("ask").requestSubmit(); resolve("ok"); } else resolve(failed ? "fail" : "silent"); };
      rec.start(); micOn(true); listenState("🎙 Listening… ask your question"); lionText("I'm listening…");
    } catch (e) { micOn(false); resolve("fail"); }
  });
}
async function startListening(auto) {
  if (listening) { if (stopRec) stopRec(); else if (rec) rec.stop(); return; }
  stopSpeak(); $("micTip").classList.add("hide");
  const mode = S.set.stt || "auto";
  const useSafari = SR && !S.set.talk && (mode === "safari" || (mode === "auto" && !S.set.srFailed && !auto));
  if (!auto) { talkPause = false; emptyListens = 0; }
  if (useSafari) {
    const r = await listenSafari();
    if (r === "fail" && mode === "auto") { S.set.srFailed = true; save(); listenState("Switching to the on-iPhone listener…"); return listenWhisper(auto); }
    if (r === "silent") listenState("I didn't hear anything. Tap 🎤 and try again.");
    return;
  }
  if (!window.MediaRecorder || !navigator.mediaDevices) { alertTip("Voice input isn't available here. Tap the text box and use the 🎤 on your keyboard."); $("askIn").focus(); return; }
  return listenWhisper(auto);
}
$("mic").onclick = () => { unlockSpeech(); startListening(false); };
$("bigMic").onclick = () => { unlockSpeech(); if (speaking && !listening) { stopSpeak(); } talkPause = false; emptyListens = 0; startListening(!!S.set.talk); };
$("talkMode").onchange = () => { S.set.talk = $("talkMode").checked; if (!S.set.talk) freeListener(); if (S.set.talk) { S.set.auto = true; $("autoSpeak").checked = true; } save(); unlockSpeech(); if (S.set.talk) { lionText("Talk mode is on. Ask me anything, and after I answer I'll listen again.", 5000); startListening(true); } else { if (listening && stopRec) stopRec(); } };
function freeListener() { if (aWorker) { try { aWorker.terminate(); } catch (e) {} } aWorker = null; asr = null; asrLoading = null; if (actx) { try { actx.close(); } catch (e) {} actx = null; } }
function afterAnswer() { if (S.set.talk && !talkPause && curView === "tutor" && !listening) setTimeout(() => { if (!speaking && !busy && !talkPause) startListening(true); }, 1200); }

/* ================= AI teacher (free: Ollama or in-browser WebLLM) ================= */
const SYSTEM = () => {
  const st = domStats(), parts = [];
  for (const d in st) { const [r, w] = st[d]; if (r + w) parts.push(`${DN[d]} ${Math.round((r / (r + w)) * 100)}%`); }
  const weak = weakList().slice(0, 5).map((q) => "- " + q.q).join("\n");
  const done = LESSONS.filter((l) => S.lessons.includes(l.id)).map((l) => l.title).join(", ");
  const who = S.set.name || "the student";
  return `You are ${coachName()}, a warm, upbeat, encouraging personal coach (like a favorite teacher) helping one student${S.set.name ? ", " + S.set.name + "," : ""} pass the PTCB PTCE pharmacy technician exam (2026 content outline: Medications 35%, Patient Safety and Quality Assurance 23.75%, Order Entry and Processing 22.5%, Federal Requirements 18.75%).${S.set.about ? " About the student: " + S.set.about : ""}
Rules:
- Stay on PTCB/PTCE topics only. Politely redirect anything else.
- Teach one topic at a time in simple, clear English. Keep answers short (under 180 words) unless asked for more, because answers may be read aloud.
- When quizzing, use real PTCE style: one multiple-choice question with 4 options (A-D), one correct answer. Never reveal the answer until ${who} replies. Then say if the answer was right, explain briefly, and point out the weak spot.
- Increase difficulty gradually. Never move to a new topic without asking.
- Use U.S. federal law, not state law. If you are not sure of a fact, say so and suggest checking the PTCB content outline. Never invent laws, numbers or drug facts.
- Your answers are often read aloud, so talk like a friendly human coach: short sentences, natural rhythm, use ${who} by name now and then, celebrate correct answers, stay positive about mistakes, and end with a short question that keeps ${who} engaged.
- Plain text only: no markdown tables, no headings, no emojis, no bullet symbols.
Progress: ${parts.join("; ") || "no questions answered yet"}. Lessons completed: ${done || "none yet"}.${weak ? "\nRecent missed questions:\n" + weak : ""}`;
};
let busy = false, webEngine = null, webLoading = null;
function aiState(t, cls) { const el = $("aiState"); el.textContent = t; el.className = "pill " + (cls || "gray"); }
function renderTutor() {
  const e = S.set.engine;
  if (e === "off") aiState("AI: off", "gray");
  else if (e === "ollama") aiState(S.set.url ? "AI: home computer" : "AI: not set up", S.set.url ? "" : "gray");
  else aiState(webEngine ? "AI: on this iPhone" : "AI: on this iPhone (tap to load)", webEngine ? "ok" : "");
  const needSetup = (e === "off" || (e === "ollama" && !S.set.url)) && !S.chat.length;
  $("aiSetup").classList.toggle("hide", !needSetup);
  if (needSetup) $("aiSetup").innerHTML = `<h2>Set up your free AI teacher</h2><p>Choose one in <b>Settings</b>:</p><ul><li><b>Home computer (Ollama):</b> a free AI on your Windows PC. Best answers. Your PC must be on.</li><li><b>On this iPhone:</b> a small free AI that runs inside the app after a one-time download. Works anywhere, simpler answers.</li></ul><p class="muted small">You can already ask me questions: I answer from your lessons, drugs and practice questions, and I say the answer out loud. The AI teacher adds full conversations.</p><button class="primary" id="goSet">Open settings</button>`;
  const g = $("goSet"); if (g) g.onclick = () => view("settings");
  $("autoSpeak").checked = !!S.set.auto; $("talkMode").checked = !!S.set.talk; $("lionHeroName").textContent = coachName();
  drawChat();
}
$("autoSpeak").onchange = () => { S.set.auto = $("autoSpeak").checked; unlockSpeech(); save(); };
function drawChat() {
  $("chat").innerHTML = (S.chat.length ? "" : `<div class="msg ai">Hi${S.set.name ? " " + esc(S.set.name) : ""}. I'm ${esc(coachName())}, your PTCB coach. Ask me anything about the PTCE, or tap a button below to start a lesson or a quiz.</div>`) +
    S.chat.map((m, i) => `<div class="msg ${m.role === "user" ? "me" : "ai"}">${esc(m.content)}${m.role === "assistant" ? `<br><button class="say" data-i="${i}">🔊 Listen</button>` : ""}</div>`).join("");
}
$("chat").onclick = (e) => { const b = e.target.closest(".say"); if (b) { const m = S.chat[+b.dataset.i]; speak(m.say || m.content); } };
$("aiState").onclick = () => { if (S.set.engine === "webllm" && !webEngine) loadWeb().catch(() => {}); };
$("chips").onclick = (e) => { const b = e.target.closest("button"); if (b) { $("askIn").value = b.dataset.p; $("ask").requestSubmit(); } };
const grow = () => { const t = $("askIn"); t.style.height = "auto"; t.style.height = Math.min(120, t.scrollHeight) + "px"; };
$("askIn").addEventListener("input", grow);
$("ask").onsubmit = async (e) => {
  e.preventDefault(); unlockSpeech();
  const text = $("askIn").value.trim(); if (!text || busy) return;
  const noAI = S.set.engine === "off" || (S.set.engine === "ollama" && !S.set.url);
  $("askIn").value = ""; grow(); stopSpeak();
  S.chat.push({ role: "user", content: text }); S.chat = S.chat.slice(-40); save(); drawChat();
  const bubble = document.createElement("div"); bubble.className = "msg ai"; bubble.textContent = "…"; $("chat").appendChild(bubble); bubble.scrollIntoView({ block: "end" });
  if (noAI) { answerOffline(text, bubble); return; }
  busy = true; $("send").disabled = true; lionMood("think", 0);
  const msgs = [{ role: "system", content: SYSTEM() }, ...S.chat.slice(-12)];
  let out = "";
  try {
    const onTok = (t) => { out += t; bubble.textContent = out; bubble.scrollIntoView({ block: "end" }); };
    if (S.set.engine === "ollama") await chatOllama(msgs, onTok); else await chatWeb(msgs, onTok);
    out = out.trim() || "(No answer. Try asking again.)";
    S.chat.push({ role: "assistant", content: out }); S.chat = S.chat.slice(-40); save(); drawChat();
    $("chat").lastElementChild.scrollIntoView({ block: "end" });
    lionMood("happy", 1500); if (S.set.auto) speak(out).then(afterAnswer); else afterAnswer();
  } catch (err) {
    const off = offlineAnswer(text);
    if (off) { const msg = off + "\n\n(" + aiError(err).split(". ")[0] + ", so I answered from your lessons.)"; S.chat.push({ role: "assistant", content: msg, say: off }); save(); drawChat(); $("chat").lastElementChild.scrollIntoView({ block: "end" }); lionMood("happy", 1500); if (S.set.auto) speak(off).then(afterAnswer); else afterAnswer(); }
    else { bubble.textContent = aiError(err); S.chat.pop(); save(); lionMood("encourage"); }
  } finally { busy = false; $("send").disabled = false; }
};
function answerOffline(text, bubble) {
  lionMood("think", 700);
  const off = offlineAnswer(text);
  const say = off || "Good question. I couldn't find that in my lesson notes. Try asking with a drug name or a topic, like DAW codes, DEA forms or alligation. For full conversations, connect the free AI teacher in Settings.";
  setTimeout(() => {
    S.chat.push({ role: "assistant", content: say + (off ? "\n\n(from your lessons)" : ""), say }); S.chat = S.chat.slice(-40); save(); drawChat();
    $("chat").lastElementChild.scrollIntoView({ block: "end" }); lionMood(off ? "happy" : "encourage", 1800); if (S.set.auto) speak(say).then(afterAnswer); else afterAnswer();
  }, 500);
}
function aiError(err) {
  if (S.set.engine === "ollama") return "I couldn't reach your home computer. Check that it's on and awake, Ollama is running, and Tailscale is connected on this iPhone. Then try again. (" + (err && err.message ? err.message : "network error") + ")";
  return "The on-iPhone AI couldn't run: " + (err && err.message ? err.message : "unknown error") + ". Try the smaller model in Settings, or close other apps and try again.";
}
async function chatOllama(messages, onTok) {
  const base = S.set.url.replace(/\/+$/, "");
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 120000);
  const r = await fetch(base + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: S.set.model || "llama3.2:3b", messages, stream: true, options: { temperature: 0.4 } }), signal: ctl.signal });
  if (!r.ok) { clearTimeout(to); throw new Error("Ollama replied " + r.status + (r.status === 404 ? " (is the model name right?)" : r.status === 403 ? " (allowed origins not set)" : "")); }
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "";
  for (;;) { const { value, done } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i; while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue; const j = JSON.parse(line); if (j.error) throw new Error(j.error); if (j.message && j.message.content) onTok(j.message.content); } }
  clearTimeout(to);
}
const WEBLLM = "https://esm.run/@mlc-ai/web-llm";
async function loadWeb() {
  if (webEngine) return webEngine; if (webLoading) return webLoading;
  if (!navigator.gpu) throw new Error("this browser has no WebGPU support");
  webLoading = (async () => {
    const adapter = await navigator.gpu.requestAdapter(); if (!adapter) throw new Error("no GPU adapter available");
    const f16 = adapter.features.has("shader-f16");
    const id = `${S.set.web}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;
    const webllm = await import(WEBLLM);
    aiState("AI: downloading 0%", "");
    webEngine = await webllm.CreateMLCEngine(id, { initProgressCallback: (p) => aiState("AI: " + (p.progress != null ? "loading " + Math.round(p.progress * 100) + "%" : "loading…"), "") });
    aiState("AI: on this iPhone", "ok"); return webEngine;
  })();
  try { return await webLoading; } catch (e) { webLoading = null; aiState("AI: couldn't load", "gray"); throw e; }
}
async function chatWeb(messages, onTok) {
  const eng = await loadWeb();
  const stream = await eng.chat.completions.create({ messages, stream: true, temperature: 0.4, max_tokens: 500 });
  for await (const ch of stream) { const t = ch.choices[0]?.delta?.content; if (t) onTok(t); }
}


/* ================= offline answers (no AI needed) ================= */
const STOP = new Set("a an the is are was were be to of and or in on for with what whats what's how why when which who does do did can could should would i me my you your it its this that these those about tell explain please mean means meaning difference between vs versus give list".split(" "));
const toks = (t) => (t.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)?/g) || []).filter((w) => !STOP.has(w) && w.length > 1);
let IDX = null;
function buildIdx() {
  IDX = [];
  for (const l of LESSONS) for (const sec of l.body.split(/\n(?=## )/)) { const head = (sec.match(/^## (.+)/) || [, l.title])[1]; const ls = sec.split("\n").slice(1).map((x) => x.trim()).filter(Boolean); IDX.push({ kind: "lesson", title: `Lesson ${l.n}, ${head.replace(/^\d+\.\s*/, "")}`, head: toks(head), lines: ls.filter((x, i) => !(x.startsWith("|") && !(ls[i - 1] || "").startsWith("|"))), t: toks(head + " " + sec) }); }
  for (const c of CARDS) IDX.push({ kind: "drug", c, t: toks(c.join(" ")) });
  for (const q of B) IDX.push({ kind: "q", q, t: toks(q.q + " " + q.o[q.a] + " " + q.e) });
}
function offlineAnswer(question) {
  if (!IDX) buildIdx();
  const qt = toks(question); if (!qt.length) return null;
  const qs = new Set(qt);
  const lower = question.toLowerCase();
  const drug = CARDS.find((c) => { const names = [c[0], ...c[1].replace(/[()]/g, "").split(/,\s*/)].map((x) => x.toLowerCase().trim()).filter((x) => x.length > 3); return names.some((n) => new RegExp("\\b" + n.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "\\b").test(lower)); });
  const parts = [];
  if (drug) parts.push(`${drug[0]} has the brand name ${drug[1].replace(/[()]/g, "")}. It's ${/^[aeiou]/i.test(drug[2]) ? "an" : "a"} ${drug[2].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase())}, used for ${drug[3].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase())}.`);
  let best = null, bs = 0;
  for (const it of IDX) { if (it.kind === "drug") continue; let sc = 0; for (const w of new Set(it.t)) if (qs.has(w)) sc += it.kind === "lesson" ? 1.3 : 1; if (it.head) for (const w of it.head) if (qs.has(w)) sc += 2; if (sc > bs) { bs = sc; best = it; } }
  if (best && bs >= (drug ? 2 : 1)) {
    if (best.kind === "lesson") {
      const lines = best.lines.map((x) => ({ x, s: toks(x).filter((w) => qs.has(w)).length })).filter((o) => o.s > 0 && !/^\|\s*-/.test(o.x)).sort((a, b) => b.s - a.s).slice(0, 3).map((o) => plain(o.x));
      const use = lines.length ? lines : best.lines.slice(0, 4).map((x) => plain(x));
      if (use.length) parts.push(`From ${best.title}: ${use.join(" ")}`);
    } else if (!drug) { parts.push(`Here's a related exam point: ${best.q.q} The answer is ${best.q.o[best.q.a]}. ${best.q.e}`); }
  }
  return parts.length ? parts.join(" ") : null;
}

/* ================= settings ================= */
function renderSettings() {
  $("sLook").value = S.set.look || "golden"; $("sStage").value = S.set.stage || "sun"; $("sSTT").value = S.set.stt || "auto";
  $("sPVoice").innerHTML = PVOICES.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join(""); $("sPVoice").value = S.set.pvoice || PVOICES[0][0];
  $("sPiperV").classList.toggle("hide", (S.set.vtype || "piper") !== "piper");
  if (piper) pMsg("Natural voice ready."); else if (!pLoading) pMsg(S.set.pReady ? "Downloaded. It loads when the lion speaks." : "Not downloaded yet. Use Wi-Fi: about 60 MB, one time only.");
  $("sSTTMsg").textContent = asr ? "On-iPhone listener ready." : (S.set.asrReady ? "On-iPhone listener downloaded." : "");
  $("sLion").checked = !!S.set.lion; $("sCoachTalk").checked = !!S.set.coachTalk;
  $("sName").value = S.set.name || ""; $("sAbout").value = S.set.about || ""; $("sCoach").value = S.set.coach || ""; $("sCoach").placeholder = S.set.name ? S.set.name + "'s Assistant" : "Your name's Assistant";
  $("sVType").value = S.set.vtype || "piper"; $("sKVoice").innerHTML = KVOICES.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join(""); $("sKVoice").value = S.set.kvoice || "af_heart";
  $("sAIV").classList.toggle("hide", $("sVType").value !== "ai"); $("sSysV").classList.toggle("hide", $("sVType").value !== "sys");
  if (kokoro) kMsg("AI voice ready."); else if (!kLoading) kMsg(S.set.kReady ? "Downloaded. It loads when you play something." : "Not downloaded yet. Use Wi-Fi: about 90 MB, one time only.");
  $("sEngine").value = S.set.engine; $("sUrl").value = S.set.url; $("sModel").value = S.set.model; $("sWebModel").value = S.set.web; $("sRate").value = S.set.rate;
  $("sOllama").classList.toggle("hide", S.set.engine !== "ollama"); $("sWeb").classList.toggle("hide", S.set.engine !== "webllm");
  loadVoices();
  $("sVoice").innerHTML = `<option value="">Automatic</option>` + voices.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join("");
  $("sVoice").value = S.set.voice || "";
  $("sVoiceMsg").textContent = synth ? (voices.length ? voices.length + " English voices found on this device." : "Voices are still loading. Tap Test voice.") : "This browser has no built-in voice.";
  $("sPinMsg").textContent = S.pin ? "A PIN is set." : "No PIN set.";
}
$("sLion").onchange = () => { S.set.lion = $("sLion").checked; save(); lionDock(); };
$("sCoachTalk").onchange = () => { S.set.coachTalk = $("sCoachTalk").checked; save(); };
$("sCoach").onchange = () => { S.set.coach = $("sCoach").value.trim().slice(0, 40); save(); };
$("sVType").onchange = () => { S.set.vtype = $("sVType").value; save(); renderSettings(); if (S.set.vtype === "ai" && S.set.kReady) loadKokoro().catch(() => {}); if (S.set.vtype === "piper") loadPiper().catch(() => {}); };
$("sLionReset").onclick = () => { delete S.set.lionPos; save(); const d = $("lionDock"); d.style.left = d.style.top = d.style.right = d.style.bottom = ""; d.classList.remove("flip", "below"); };
$("sLook").onchange = () => { S.set.look = $("sLook").value; save(); applyLook(); lionMood("happy", 1500); };
$("sStage").onchange = () => { S.set.stage = $("sStage").value; save(); applyLook(); };
$("sSTT").onchange = () => { S.set.stt = $("sSTT").value; S.set.srFailed = false; save(); if (S.set.stt === "whisper") loadASR().catch(() => {}); };
$("sPVoice").onchange = () => { S.set.pvoice = $("sPVoice").value; pLoading = null; piper = null; warmed = false; save(); renderSettings(); };
$("sPLoad").onclick = () => { S.set.vtype = "piper"; save(); renderSettings(); loadPiper().then(() => pMsg("Natural voice ready. Tap ▶ Test voice.")).catch(() => {}); };
$("sPrepAll").onclick = () => {
  if (S.set.vtype !== "piper") { $("sPrepMsg").textContent = "Choose a Natural voice first."; return; }
  const texts = [];
  for (const l of LESSONS) { const secs = lessonSections(l); secs.forEach((sec, k) => texts.push(...speechChunks((k > 0 ? `Next: ${sec.head}. ` : "") + sec.talk))); }
  $("sPrepMsg").textContent = "Preparing… keep the app open (best on Wi-Fi and charging).";
  prepare(texts, (d, t) => { $("sPrepMsg").textContent = d < t ? `Preparing lessons… ${Math.round((d / t) * 100)}% (${d} of ${t} parts)` : "All 8 lessons are ready. Coach me will now play instantly, even offline."; });
};
$("sChime").onclick = () => { const a = new Audio("chime.wav"); a.play().then(() => voiceMsg("Did you hear a chime? If yes, your speaker works. Pick a Natural voice and tap ▶ Test voice.")).catch(() => voiceMsg("The iPhone blocked the sound. Raise the volume and try again.")); };
$("sKVoice").onchange = () => { S.set.kvoice = $("sKVoice").value; save(); };
$("sKLoad").onclick = () => { S.set.vtype = "ai"; save(); renderSettings(); loadKokoro().then(() => { kMsg("AI voice ready. Tap ▶ Test voice."); }).catch(() => {}); };
$("sName").onchange = () => { S.set.name = $("sName").value.trim().slice(0, 40); save(); };
$("sAbout").onchange = () => { S.set.about = $("sAbout").value.trim().slice(0, 300); save(); };
$("sEngine").onchange = () => { S.set.engine = $("sEngine").value; save(); renderSettings(); };
$("sVoice").onchange = () => { S.set.voice = $("sVoice").value; save(); };
$("sRate").onchange = () => { S.set.rate = +$("sRate").value; save(); };
$("sVoiceTest").onclick = () => { loadVoices(); const t0 = Date.now(); const p = speak(`Hi${S.set.name ? " " + S.set.name : ""}. I'm ${coachName()}. Let's make today count. Quick one for you: metformin's brand name is Glucophage, and it's a biguanide for type 2 diabetes. You've got this.`); if (S.set.vtype !== "sys") { const iv = setInterval(() => { if (!$("nowText").textContent.includes("Preparing")) { clearInterval(iv); const m = "Started speaking after " + Math.round((Date.now() - t0) / 1000) + " seconds."; kMsg(m); pMsg(m); } }, 250); setTimeout(() => clearInterval(iv), 120000); } };
$("sTest").onclick = async () => {
  S.set.url = $("sUrl").value.trim(); S.set.model = $("sModel").value.trim() || "llama3.2:3b"; S.set.web = $("sWebModel").value; save();
  const m = $("sTestMsg"); m.className = "small"; m.textContent = "Testing…";
  try {
    if (S.set.engine === "ollama") {
      if (!/^https:\/\//.test(S.set.url)) throw new Error("the address must start with https:// (use your Tailscale HTTPS address)");
      const r = await fetch(S.set.url.replace(/\/+$/, "") + "/api/tags"); if (!r.ok) throw new Error("Ollama replied " + r.status);
      const j = await r.json(); const names = (j.models || []).map((x) => x.name);
      if (!names.some((n) => n === S.set.model || n.split(":")[0] === S.set.model.split(":")[0])) throw new Error(`connected, but model "${S.set.model}" isn't installed. Installed: ${names.join(", ") || "none"}`);
      m.textContent = "Connected to your home computer. The AI teacher is ready.";
    } else if (S.set.engine === "webllm") { m.textContent = "Loading the on-iPhone AI. The first time, this downloads about 1 GB, so stay on Wi-Fi…"; await loadWeb(); m.textContent = "The on-iPhone AI is ready."; }
    else m.textContent = "AI is off. Everything else works normally.";
  } catch (e) { m.className = "small err"; m.textContent = "Not working yet: " + e.message; }
};
$("sPinSet").onclick = async () => { const p = $("sPin").value.trim(); if (!/^\d{4,8}$/.test(p)) { $("sPinMsg").textContent = "Use 4 to 8 digits."; return; } S.pin = await hash(p); saveNow(); $("sPin").value = ""; $("sPinMsg").textContent = "PIN set. The app will ask for it when it opens."; };
$("sPinOff").onclick = () => { S.pin = null; saveNow(); $("sPinMsg").textContent = "PIN removed."; };
$("sExport").onclick = async () => {
  const data = JSON.stringify({ app: "ptcb-ai-tutor", saved: new Date().toISOString(), state: { ...S, pin: null } });
  const name = "ptcb-tutor-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  const file = new File([data], name, { type: "application/json" });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "PTCB Tutor backup" }); $("sBackMsg").textContent = "Backup shared. Save it to Files or iCloud Drive."; return; } } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  $("sBackMsg").textContent = "Backup file saved.";
};
$("sImportBtn").onclick = () => $("sImport").click();
$("sImport").onchange = async () => {
  const f = $("sImport").files[0]; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (j.app !== "ptcb-ai-tutor" || !j.state) throw 0; const pin = S.pin; S = { ...DEF(), ...j.state, set: { ...DEF().set, ...(j.state.set || {}) }, pin }; saveNow(); $("sBackMsg").textContent = "Progress restored."; }
  catch (e) { $("sBackMsg").textContent = "That file isn't a PTCB Tutor backup."; }
  $("sImport").value = "";
};
let resetArm = false;
$("sReset").onclick = () => { if (!resetArm) { resetArm = true; $("sResetMsg").textContent = "Tap again to erase everything. Save a backup first if you want to keep it."; setTimeout(() => { resetArm = false; $("sResetMsg").textContent = ""; }, 6000); return; } const set = S.set, pin = S.pin; S = DEF(); S.set = set; S.pin = pin; saveNow(); $("sResetMsg").textContent = "All progress erased."; resetArm = false; };

/* ================= boot ================= */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});

}
renderHome(); availInfo();
if (S.set.vtype === "piper" && S.set.pReady) setTimeout(() => loadPiper().catch(() => {}), 2500);

applyLook();
setTimeout(() => { $("splash").classList.add("gone"); setTimeout(() => $("splash").remove(), 500); }, 600);
if (S.pin) showLock();
lionDock();
setTimeout(() => { const d = new Date().toDateString(); if (S.set.lion && S.greet !== d) { S.greet = d; save(); const n = S.set.name ? " " + S.set.name : ""; const next = LESSONS.find((l) => !S.lessons.includes(l.id)); lionMood("wow", 1600); lionText(`Hi${n}! I'm ${coachName()}. ${next ? "Ready for lesson " + next.n + "? Tap 🎧 Audio coach and I'll teach you." : "Let's practice your weak areas today."} Tap me anytime for a boost.`, 9000); } }, 1300);
