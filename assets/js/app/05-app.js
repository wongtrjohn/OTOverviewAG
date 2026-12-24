const { useState: useStateA, useMemo: useMemoA, useEffect: useEffectA, useLayoutEffect: useLayoutEffectA, useRef: useRefA } = React;

/* Page hero band — a faint session image behind the title under a heavy
   parchment overlay, so each landing screen gets the warmth of the home banner
   while staying fully legible. */
function PageHero({ img, eyebrow, title, sub }) {
  return (/*#__PURE__*/
    React.createElement("div", { className: "hero-band", style: img ? { '--hero-img': 'url("' + img + '")' } : null }, /*#__PURE__*/
    React.createElement("span", { className: "hero-band__glow", "aria-hidden": "true" }),
    eyebrow ? /*#__PURE__*/React.createElement("p", { className: "hero-band__eyebrow" }, eyebrow) : null, /*#__PURE__*/
    React.createElement("h1", { className: "hero-band__title" }, title),
    sub ? /*#__PURE__*/React.createElement("p", { className: "hero-band__sub" }, sub) : null
    ));

}
window.PageHero = PageHero;

/* Re-run RefTagger over a scoped container after dynamic content renders.
   Retries for a few seconds in case RefTagger.js hasn't finished loading. */
function tagRefsNow(scopeSel) {
  let tries = 0;
  (function attempt() {
    try {
      if (typeof refTagger !== 'undefined' && refTagger.tag) {
        const el = scopeSel && document.querySelector(scopeSel) || document.getElementById('root') || document.body;
        if (el) {refTagger.tag(el);return;}
      }
    } catch (_) {}
    if (tries++ < 12) setTimeout(attempt, 400);
  })();
}

/* The Pentateuch-in-Review session is a wrap-up, not a thread-bearing study, so
   it's excluded from the cross-session overview tables (subway / thread / matrix). */
function isReviewSession(s) {
  return !!s && (s.chapter === 'Review' || s.topic === 'Pentateuch in Review');
}

/* Theme order for the subway & matrix overviews: the three threads, then NT
   Fulfilment as the overarching resolution, and the two tension themes
   (God's Character & Intent · Mankind's Sinfulness & Limitations) only when the
   reader chooses to reveal them. */
const TENSION_THEME_IDS = ['intention', 'reality'];
function orderThemesNtOverarching(themes, showTension) {
  const base = themes.filter((t) => !TENSION_THEME_IDS.includes(t.id)); // …kingdom, salvation, promises, nt
  if (!showTension) return base;
  const tension = TENSION_THEME_IDS.map((id) => themes.find((t) => t.id === id)).filter(Boolean);
  return base.concat(tension);
}

/* Reveal bar shown beneath the subway/matrix NT Fulfilment row — expands the two
   tension themes that Christ resolves. */
function TensionRevealToggle({ open, onToggle }) {
  return (/*#__PURE__*/
    React.createElement("button", {
      type: "button",
      className: "tension-reveal-toggle" + (open ? " is-open" : ""),
      onClick: (e) => { e.stopPropagation(); onToggle(); },
      title: open ? "Hide Christ's fulfilment detail" : "Click to see Christ's fulfilment in detail",
      "aria-expanded": open }, /*#__PURE__*/
    React.createElement("span", { className: "tension-reveal-toggle__glyph", "aria-hidden": "true" }, "✝"), /*#__PURE__*/
    React.createElement("span", { className: "tension-reveal-toggle__text" },
    open ? "Hide the detail" : "Click to see Christ's fulfilment in detail"
    )
    ));

}

/* ─── First visit: three ways in, in members' own words ───────────────── */
/* The words and pictures are in words.js. Home offers the same three below its
   main button, so nothing here is lost when the welcome is closed. */
function HomeWelcome({ onChoose, onDismiss }) {
  const ref = window.useDialog(true, onDismiss);
  const W = window.OT_WORDS.welcome;
  return (/*#__PURE__*/
    React.createElement("div", { className: "wl", ref: ref, role: "dialog", "aria-modal": "true", "aria-labelledby": "wl-title" }, /*#__PURE__*/
    React.createElement("div", { className: "wl__sheet" }, /*#__PURE__*/
    React.createElement("img", { className: "wl__paint", src: window.OTImg('assets/img/ot-overview.webp', 'medium'), alt: "" }), /*#__PURE__*/
    React.createElement("div", { className: "wl__top" }, /*#__PURE__*/
    React.createElement("span", null, "OT Overview"), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "wl__skip", onClick: onDismiss }, "Look around first")
    ), /*#__PURE__*/
    React.createElement(window.OTStoryLine, { height: 90 }), /*#__PURE__*/
    React.createElement("h2", { id: "wl-title", className: "wl__title" }, W.title[0], /*#__PURE__*/React.createElement("em", null, W.title[1])), /*#__PURE__*/
    React.createElement("p", { className: "wl__ask" }, W.question), /*#__PURE__*/
    React.createElement("div", { className: "wl__ways" },
    ['missed', 'again', 'isNew'].map((id, i) => /*#__PURE__*/
    React.createElement("button", { key: id, type: "button", className: "wl__way" + (i === 0 ? " is-first" : ""), onClick: () => onChoose(id) }, /*#__PURE__*/
    React.createElement("span", { className: "wl__pic", "aria-hidden": "true", style: { backgroundImage: 'url("' + window.OTImg(W[id].image, 'small') + '")' } }), /*#__PURE__*/
    React.createElement("span", { className: "wl__words" }, /*#__PURE__*/
    React.createElement("b", null, W[id].label), /*#__PURE__*/
    React.createElement("span", null, W[id].sub)
    ),
    window.OTIcon('arrow', 20)
    ))
    ), /*#__PURE__*/
    React.createElement("p", { className: "wl__promise" }, W.promise)
    )
    ));

}

const firstLine = (v) => String(v || '').split('\n')[0];
const passageOf = (s) => [s.book, s.chapter].filter(Boolean).join(' ').replace(/\s*;\s*/g, '; ');

/* ─── Home: "Do you remember this one?" ───────────────────────────────────
   One picture from a session the member has opened. Nothing is marked and
   nothing they wrote is shown: phones get shared. A new picture each day. */
function HomeRemember({ sessions, pool, onOpen }) {
  const [at, setAt] = useStateA(() => Math.floor(Date.now() / 86400000));
  const [shown, setShown] = useStateA(false);
  const s = sessions.find((x) => x.id === pool[at % pool.length]);
  if (!s) return null;
  return (/*#__PURE__*/
    React.createElement("section", { className: "hm-recall", "aria-labelledby": "hm-recall" }, /*#__PURE__*/
    React.createElement("h2", { id: "hm-recall", className: "hm-h2" }, "Do you remember this one?"), /*#__PURE__*/
    React.createElement("img", { className: "hm-recall__pic", key: s.id, src: window.OTImg(s.image, 'medium'), alt: "Painting for " + passageOf(s), loading: "lazy" }), /*#__PURE__*/
    React.createElement("div", { className: "hm-recall__body", "aria-live": "polite" },
    !shown ? /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("p", { className: "hm-recall__ask" }, "What happened here, and what did it show about God? Say it to yourself first."), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-big ot-big--line", onClick: () => setShown(true) }, window.OTIcon('eye', 20), "Show me")
    ) : /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("p", { className: "hm-recall__name" }, /*#__PURE__*/React.createElement("b", null, firstLine(s.topic)), " ", passageOf(s)), /*#__PURE__*/
    React.createElement("div", { className: "hm-recall__point" }, window.renderMultiline(s.mainPoint)), /*#__PURE__*/
    React.createElement("div", { className: "hm-recall__next" }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-link", onClick: () => onOpen(s.id) }, "Open this session"),
    pool.length > 1 ? /*#__PURE__*/React.createElement("button", { type: "button", className: "ot-link", onClick: () => {setShown(false);setAt(at + 1);} }, "Try another") : null
    )
    )
    )
    ));

}

/* ─── HomeScreen ─────────────────────────────────────────────────────────
   One main button (what comes next), where the member is in the story, one
   picture to remember, then every other way in as quiet rows. */
function HomeScreen({ sessions, onNavigate, onOpenList, onOpenAt, onOpenJournal }) {
  const W = window.OT_WORDS;
  const step = window.getNextStep(sessions), next = step.session;
  const progress = window.getStoryProgress(sessions);
  const doneN = progress.filter((p) => p.key === 'done').length, startedN = progress.filter((p) => p.key === 'started').length;
  const pool = progress.filter((p) => p.key !== 'none' && p.id !== window.RECAP_REVIEW_ID && (!next || p.id !== next.id)).map((p) => p.id);
  let journalCount = 0;
  try {
    (window.collectJournal ? window.collectJournal(sessions) : []).forEach((r) => r.groups.forEach((g) => {journalCount += g[1].length;}));
  } catch (e) {journalCount = 0;}

  const isIntro = !!next && next.id === 1;
  const card = !next ?
  { eyebrow: "You have been through every session", title: "See the whole story together", sub: "Every session and thread on one map", cta: "Open the Big Picture", go: () => onNavigate('bigpicture'), image: 'assets/img/ot-overview.webp' } :
  { eyebrow: (step.kind === 'start' ? "Start here" : step.kind === 'resume' ? "Where you left off" : "Next for you") + " · Session " + next.id,
    title: isIntro ? "Why read the Old Testament?" : firstLine(next.topic), sub: isIntro ? "The introduction" : passageOf(next),
    cta: step.kind === 'resume' ? "Carry on" : "Begin", go: () => onOpenAt(next.id, step.mode), image: next.image || 'assets/img/ot-overview.webp' };

  const current = next && !isIntro ? next.id : null;
  const chapterAt = current ? W.chapters.findIndex((c) => current >= c.from && current <= c.to) : -1;
  const many = (n) => n + (n === 1 ? " session" : " sessions");
  const soFar = doneN && startedN ? " You have finished " + many(doneN) + " and started " + startedN + " more." :
  doneN ? " You have finished " + many(doneN) + "." : startedN ? " You have started " + many(startedN) + "." : "";
  const where = chapterAt >= 0 ? "Chapter " + (chapterAt + 1) + " of " + W.chapters.length + ": " + W.chapters[chapterAt].name + "." + soFar :
  next ? "Six chapters, from Creation to the return from exile, all leading to Jesus." + soFar : soFar.trim();

  const row = (label, sub, onClick) => /*#__PURE__*/
  React.createElement("li", { key: label }, /*#__PURE__*/
  React.createElement("button", { type: "button", className: "hm-row", onClick: onClick }, /*#__PURE__*/
  React.createElement("span", { className: "hm-row__words" }, /*#__PURE__*/
  React.createElement("b", null, label), /*#__PURE__*/
  React.createElement("span", null, sub)
  ),
  window.OTIcon('arrow', 20)
  ));

  return (/*#__PURE__*/
    React.createElement("main", { className: "hm", id: "ot-main" }, /*#__PURE__*/
    React.createElement("div", { className: "hm-top" }, /*#__PURE__*/
    React.createElement("header", { className: "hm-head" }, /*#__PURE__*/
    React.createElement("p", { className: "hm-app" }, "OT Overview"), /*#__PURE__*/
    React.createElement("h1", { className: "hm-title" }, W.welcome.title[0], /*#__PURE__*/React.createElement("em", null, W.welcome.title[1]))
    ), /*#__PURE__*/
    React.createElement("section", { className: "hm-next", "aria-labelledby": "hm-next" }, /*#__PURE__*/
    React.createElement("img", { className: "hm-next__pic", src: window.OTImg(card.image, 'medium'), alt: "" }), /*#__PURE__*/
    React.createElement("div", { className: "hm-next__body" }, /*#__PURE__*/
    React.createElement("p", { className: "hm-next__eyebrow" }, card.eyebrow), /*#__PURE__*/
    React.createElement("h2", { id: "hm-next", className: "hm-next__title" }, card.title), /*#__PURE__*/
    React.createElement("p", { className: "hm-next__sub" }, card.sub), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-big", onClick: card.go }, card.cta, window.OTIcon('arrow', 20))
    )
    )
    ), /*#__PURE__*/

    React.createElement("section", { className: "hm-where", "aria-labelledby": "hm-where" }, /*#__PURE__*/
    React.createElement("div", { className: "hm-where__head" }, /*#__PURE__*/
    React.createElement("h2", { id: "hm-where", className: "hm-h2" }, "Where you are"), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-link", onClick: () => onOpenList() }, "See it all")
    ), /*#__PURE__*/
    React.createElement(window.OTStoryLine, { progress: progress, current: current, names: W.chapters,
      label: "Sessions 2 to 22 on one line, ending at Jesus." + (current ? " You are at session " + current + ", " + firstLine(next.topic) + "." : "") }), /*#__PURE__*/
    React.createElement("p", { className: "hm-where__text" }, where)
    ), /*#__PURE__*/

    React.createElement("div", { className: "hm-lower" + (pool.length ? "" : " is-alone") },
    pool.length ? /*#__PURE__*/React.createElement(HomeRemember, { sessions: sessions, pool: pool, onOpen: (id) => onOpenAt(id, null) }) : null, /*#__PURE__*/
    React.createElement("nav", { className: "hm-ways", "aria-label": "Other ways in" }, /*#__PURE__*/
    React.createElement("ul", { className: "hm-rows" },
    row(W.welcome.missed.label, "Find it by picture or passage", () => onOpenList('study')),
    row(W.welcome.again.label, W.welcome.again.sub, () => onOpenList('meditate')),
    row("My journal", journalCount ? "What you have written: " + journalCount + (journalCount === 1 ? " entry" : " entries") : "What you write is kept here", onOpenJournal)
    ), /*#__PURE__*/
    React.createElement("h2", { className: "hm-h2 hm-h2--small" }, "See how it fits together"), /*#__PURE__*/
    React.createElement("ul", { className: "hm-rows" },
    row("Why read the Old Testament?", "The introduction, and the three threads", () => onNavigate('intro')),
    row("Big Picture", "Every session and thread on one map", () => onNavigate('bigpicture')),
    row("Thread View", "Follow one thread from Creation to Jesus", () => onNavigate('threadview', 'thread-view-section')),
    row("Matrix View", "Every theme against every session", () => onNavigate('matrix'))
    )
    )
    ), /*#__PURE__*/

    React.createElement("footer", { className: "hm-foot" }, /*#__PURE__*/
    React.createElement("p", null, "The purpose of the OT is to know Jesus (see John 5:39\u201340, 46)."), /*#__PURE__*/
    React.createElement("p", null, "Scripture quotations are from the ESV\xAE Bible (The Holy Bible, English Standard Version\xAE), \xA9 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.")
    )
    ));

}

/* ─── IntroTensionPanel ───────────────────────────────────────────────
   Opens the "Tension & NT Fulfilment" thread in the Thread View. */
function IntroTensionPanel() {
  const PassageRef = window.PassageRef;

  const examples = [
  {
    god: { text: "God is merciful and holy", ref: "Exodus 34:6-7" },
    man: { text: "Man is deeply sinful from the heart.", ref: "Genesis 8:21" }
  },
  {
    god: { text: "God made a very good world under His good rule", ref: "Genesis 1:31" },
    man: { text: "Man rebelled, grasping to be God himself", ref: "Genesis 3:1-7" }
  },
  {
    god: { text: "God binds Himself to His people by covenant", ref: "Genesis 15:17-18" },
    man: { text: "Israel breaks the covenant almost at once", ref: "Exodus 32:7-8" }
  }];


  const questions = [
  "How can a holy God dwell with a deeply sinful people?",
  "How can a holy, just God show mercy to a guilty people?"];


  return (/*#__PURE__*/
    React.createElement("section", { className: "intro-tension", "aria-label": "The tension that drives the story" }, /*#__PURE__*/
    React.createElement("div", { className: "intro-tension__header" }, /*#__PURE__*/
    React.createElement("p", { className: "intro-tension__eyebrow" }, "THE TENSION THAT DRIVES THE STORY"), /*#__PURE__*/
    React.createElement("h2", { className: "intro-tension__title" }, /*#__PURE__*/
    React.createElement("span", { style: { color: "var(--c-intention)" } }, "God’s Character & Intent"),
    " ⇌ ", /*#__PURE__*/
    React.createElement("span", { style: { color: "var(--c-reality)" } }, "Mankind’s Sinfulness & Limitations")
    ), /*#__PURE__*/
    React.createElement("p", { className: "intro-tension__desc" }, "Again and again, who God is and what He intends meets what we actually are. A few examples \u2014 then the questions they raise, and how Christ answers them. Every session is listed below."
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "intro-tension__examples" },
    examples.map((ex, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: "intro-tension__row" }, /*#__PURE__*/
    React.createElement("div", { className: "intro-tension__col intro-tension__col--god" }, /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__col-tag" }, "GOD’S CHARACTER & INTENT"), /*#__PURE__*/
    React.createElement("p", { className: "intro-tension__col-text" }, ex.god.text),
    PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: ex.god.ref, className: "intro-tension__ref" }) : /*#__PURE__*/React.createElement("span", { className: "intro-tension__ref-plain" }, ex.god.ref)
    ), /*#__PURE__*/
    React.createElement("div", { className: "intro-tension__vs", "aria-hidden": "true" }, "⇌"), /*#__PURE__*/
    React.createElement("div", { className: "intro-tension__col intro-tension__col--man" }, /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__col-tag" }, "MANKIND’S SINFULNESS & LIMITATIONS"), /*#__PURE__*/
    React.createElement("p", { className: "intro-tension__col-text" }, ex.man.text),
    PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: ex.man.ref, className: "intro-tension__ref" }) : /*#__PURE__*/React.createElement("span", { className: "intro-tension__ref-plain" }, ex.man.ref)
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "intro-tension__questions" }, /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__q-label" }, "OVERARCHING TENSION QUESTIONS"),
    questions.map((q, i) => /*#__PURE__*/
    React.createElement("p", { key: i, className: "intro-tension__q-item" }, /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__q-badge", "aria-hidden": "true" }, "?"), /*#__PURE__*/
    React.createElement("em", null, q)
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "intro-tension__christ" }, /*#__PURE__*/
    React.createElement("div", { className: "intro-tension__christ-head" }, /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__christ-glyph" }, "✝"), /*#__PURE__*/
    React.createElement("span", { className: "intro-tension__christ-label" }, "ANSWERED IN CHRIST")
    ), /*#__PURE__*/
    React.createElement("p", { className: "intro-tension__christ-text" },
    "God put forward Christ as the propitiation — by His blood — who paid the price of our sinfulness in full, so that God remains just and the justifier of the one who has faith in Jesus. ",
    PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: "Romans 3:23-26", className: "intro-tension__ref" }) : /*#__PURE__*/React.createElement("span", { className: "intro-tension__ref-plain" }, "Romans 3:23-26")
    )
    )
    ));

}

/* ─── IntroductionPage ───────────────────────────────────────────────────
   Why, the three threads, how to use this, then begin. The longer material
   (what each thread means, its passages, and the holy God / sinful people
   table) is in the Thread View, one tap away. */
function IntroductionPage({ sessions, themes, onNavigate, onStart }) {
  const PassageRef = window.PassageRef;
  const W = window.OT_WORDS;
  const one = sessions.find((s) => s.id === 1) || {};
  const first = sessions.find((s) => s.id === 2) || {};
  return (/*#__PURE__*/
    React.createElement("article", { className: "in" }, /*#__PURE__*/
    React.createElement("img", { className: "in__paint", src: window.OTImg('assets/img/ot-overview.webp', 'medium'), alt: "" }), /*#__PURE__*/
    React.createElement("section", { className: "in__part" }, /*#__PURE__*/
    React.createElement("h1", { className: "in__title" }, "Why read the Old Testament?"), /*#__PURE__*/
    React.createElement("p", { className: "in__lede" }, "To know Jesus. He said so Himself:"), /*#__PURE__*/
    React.createElement("blockquote", { className: "in__quote" }, "\u201CYou search the Scriptures because you think that in them you have eternal life; and it is they that bear witness about me.\u201D"), /*#__PURE__*/
    React.createElement("p", { className: "ot-read" }, window.OTIcon('book', 20), /*#__PURE__*/React.createElement("span", null, "Read ", /*#__PURE__*/React.createElement(PassageRef, { refs: "John 5:39-46" }), " here")), /*#__PURE__*/
    React.createElement("p", { className: "in__lede" }, "So ask of every passage: ", /*#__PURE__*/React.createElement("b", null, "what does this tell me about Jesus?"))
    ), /*#__PURE__*/

    React.createElement("section", { className: "in__part", "aria-labelledby": "in-threads" }, /*#__PURE__*/
    React.createElement("h2", { id: "in-threads", className: "in__h2" }, "Three threads run through it"), /*#__PURE__*/
    React.createElement("ul", { className: "in__threads" },
    ['kingdom', 'salvation', 'promises'].map((id) => {
      const t = themes.find((x) => x.id === id);
      return (/*#__PURE__*/
        React.createElement("li", { key: id, style: { '--dc': 'var(--c-' + id + ')' } }, /*#__PURE__*/
        React.createElement("span", { className: "in__mark" }, window.OTIcon(id, 24)), /*#__PURE__*/
        React.createElement("div", null, /*#__PURE__*/
        React.createElement("h3", null, t.short), /*#__PURE__*/
        React.createElement("p", null, W.threads[id])
        )
        ));

    })
    ), /*#__PURE__*/
    React.createElement("p", { className: "in__meet" }, /*#__PURE__*/React.createElement("b", null, "They meet in Jesus."),
    one.mainPoint ? /*#__PURE__*/React.createElement(React.Fragment, null, " In one line: ", /*#__PURE__*/React.createElement("em", null, String(one.mainPoint).trim().replace(/\.$/, ''), ".")) : null), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-link", onClick: () => {window.__OT_THREAD = 'kingdom';onNavigate('threadview', 'thread-view-section');} }, "Go deeper into each thread")
    ), /*#__PURE__*/

    React.createElement("section", { className: "in__part", "aria-labelledby": "in-how" }, /*#__PURE__*/
    React.createElement("h2", { id: "in-how", className: "in__h2" }, "How to use this"), /*#__PURE__*/
    React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, "Study"), " a session you missed. Every question, with hints and answers."), /*#__PURE__*/
    React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, "Meditate"), " on a session you have been through. Few questions, more time to pray."), /*#__PURE__*/
    React.createElement("p", { className: "in__quiet" }, "What you write stays on this device.")
    ), /*#__PURE__*/

    React.createElement("button", { type: "button", className: "ot-big in__go", onClick: () => onStart(first.id) }, "Start with ", firstLine(first.topic), window.OTIcon('arrow', 20))
    ));

}

/* ─── BigPictureView ─────────────────────────────────────────────────── */
/* ─── Phone Big Picture (≤600px) ──────────────────────────────────────────
   The subway map needs a wide screen; on phones each session becomes one row:
   picture, number, title, a dot per thread (big filled = main thread, small
   ring = also present) and a cross when it has an NT fulfilment. Tap a row to
   read that session's thread lines. Same data and rules as the map. */
function useIsPhone() {
  const q = '(max-width: 600px)';
  const [m, setM] = useStateA(() => typeof window.matchMedia === 'function' && window.matchMedia(q).matches);
  useEffectA(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    return () => {mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on);};
  }, []);
  return m;
}
function bplBold(text) {
  /* **bold** markers in the workbook text → <strong>; everything else as plain text */
  return String(text || '').split('**').map((part, i) => i % 2 ? /*#__PURE__*/React.createElement("strong", { key: i }, part) : part);
}
function BigPicturePhoneList({ sessions, themes, onOpenSession }) {
  const [openId, setOpenId] = useStateA(null);
  const hasContent = window.hasContent, isPrimary = window.isPrimary, longPassage = window.longPassage;
  const T = ['kingdom', 'salvation', 'promises'].map((id) => themes.find((t) => t.id === id)).filter(Boolean);
  const nt = themes.find((t) => t.id === 'nt');
  const extra = themes.filter((t) => !['kingdom', 'salvation', 'promises', 'nt'].includes(t.id));
  const pad = (n) => (n < 10 ? '0' : '') + n;
  return (/*#__PURE__*/
    React.createElement("div", { className: "bpl" }, /*#__PURE__*/
    React.createElement("div", { className: "bpl__head", "aria-hidden": "true" }, /*#__PURE__*/
    React.createElement("span", { className: "bpl__head-label" }, "Session"),
    T.map((t) => /*#__PURE__*/React.createElement("span", { key: t.id, className: "bpl__head-col", style: { color: 'var(--c-' + t.id + ')' } }, t.short)), /*#__PURE__*/
    React.createElement("span", { className: "bpl__head-col" }, "NT")
    ),
    [['p1', 'Part 1 \u00B7 Genesis \u2192 Deuteronomy', sessions.filter((s) => s.id <= 12)], ['p2', 'Part 2 \u00B7 Judges \u2192 the Return', sessions.filter((s) => s.id >= 13)]].filter((g) => g[2].length).map(([gid, gtitle, list]) => /*#__PURE__*/
    React.createElement("section", { key: gid, className: "bpl__group", "aria-label": gtitle }, /*#__PURE__*/
    React.createElement("h3", { className: "bpl__group-title" }, gtitle),
    list.map((s) => {
      const open = openId === s.id;
      const mains = T.filter((t) => hasContent(s, t) && isPrimary(s, t)).map((t) => t.short);
      const present = T.filter((t) => hasContent(s, t) && !isPrimary(s, t)).map((t) => t.short);
      const hasNt = !!(nt && hasContent(s, nt));
      const summary = 'Session ' + s.id + ', ' + s.topic +
      (mains.length ? '. Main thread: ' + mains.join(' and ') : '') +
      (present.length ? '. Also: ' + present.join(', ') : '') +
      (hasNt ? '. Fulfilled in Jesus' : '');
      const lines = T.concat(extra).filter((t) => hasContent(s, t)).map((t) => ({ id: t.id, name: t.label + (isPrimary(s, t) ? ' · main' : ''), text: s[t.key] }));
      return (/*#__PURE__*/
        React.createElement("div", { key: s.id, className: "bpl__item" + (open ? " is-open" : "") }, /*#__PURE__*/
        React.createElement("button", { type: "button", className: "bpl__row", "aria-expanded": open, "aria-label": summary,
          onClick: () => setOpenId(open ? null : s.id) },
        s.image ? /*#__PURE__*/React.createElement("span", { className: "bpl__thumb", style: { backgroundImage: 'url("' + window.OTImg(s.image, 'small') + '")' }, "aria-hidden": "true" }) : /*#__PURE__*/
        React.createElement("span", { className: "bpl__thumb bpl__thumb--empty", "aria-hidden": "true" }), /*#__PURE__*/
        React.createElement("span", { className: "bpl__name" }, /*#__PURE__*/
        React.createElement("span", { className: "bpl__num" }, "Session " + pad(s.id)), /*#__PURE__*/
        React.createElement("span", { className: "bpl__title" }, s.topic)
        ),
        T.map((t) => {
          const has = hasContent(s, t), main = has && isPrimary(s, t);
          return (/*#__PURE__*/React.createElement("span", { key: t.id, className: "bpl__cell", "aria-hidden": "true" }, /*#__PURE__*/
            React.createElement("span", { className: "bpl__dot" + (main ? " is-main" : has ? " is-on" : ""), style: { '--dc': 'var(--c-' + t.id + ')' } })));
        }), /*#__PURE__*/
        React.createElement("span", { className: "bpl__cell", "aria-hidden": "true" }, hasNt ? /*#__PURE__*/React.createElement("span", { className: "bpl__cross" }, "\u271D") : null)
        ),
        open ? /*#__PURE__*/
        React.createElement("div", { className: "bpl__detail" }, /*#__PURE__*/
        React.createElement("p", { className: "bpl__ref" }, longPassage ? longPassage(s) : s.book + ' ' + s.chapter),
        lines.map((l) => /*#__PURE__*/
        React.createElement("div", { key: l.id, className: "bpl__line", style: { '--dc': 'var(--c-' + l.id + ', var(--ink-3))' } }, /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-name" }, l.name), /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-text" }, bplBold(l.text))
        )
        ),
        hasNt ? /*#__PURE__*/
        React.createElement("div", { className: "bpl__line", style: { '--dc': 'var(--c-nt)' } }, /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-name" }, nt.label + (s.ntPassage ? ' · ' + s.ntPassage : '')), /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-text" }, bplBold(s[nt.key]))
        ) : null,
        s.mainPoint ? /*#__PURE__*/
        React.createElement("div", { className: "bpl__line", style: { '--dc': 'var(--ink)' } }, /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-name" }, "Main point"), /*#__PURE__*/
        React.createElement("span", { className: "bpl__line-text" }, bplBold(s.mainPoint))
        ) : null,
        onOpenSession ? /*#__PURE__*/
        React.createElement("button", { type: "button", className: "bpl__open", onClick: () => onOpenSession(s.id) }, "Open this session ", window.OTIcon('arrow', 14)) : null
        ) :
        null
        ));
    })))
    ));
}
window.BigPicturePhoneList = BigPicturePhoneList;

function BigPictureView({ sessions, themes, embedded, onOpenSession }) {
  const isPhone = useIsPhone();
  const tip = window.useTip('bigpicture', isPhone ? 'bigpicturePhone' : 'bigpicture');
  const studySessions = useMemoA(() => sessions.filter((s) => s.id !== 1 && !isReviewSession(s)), [sessions]);
  const [upToId, setUpToId] = useStateA(() => {const ss = sessions.filter((s) => s.id !== 1 && !isReviewSession(s));return ss.length ? ss[ss.length - 1].id : null;});
  const [search, setSearch] = useStateA('');
  const [activeTheme, setActiveTheme] = useStateA(null);
  const [pinnedTheme, setPinnedTheme] = useStateA(null);
  const [boxW, setBoxW] = useStateA(118);
  const [fontScale, setFontScale] = useStateA(1);
  const [showTension, setShowTension] = useStateA(false);
  const BIGPIC_ROWS = [
  { id: 'kingdom', label: "God's Kingdom" },
  { id: 'salvation', label: "God's Salvation" },
  { id: 'promises', label: "God's Promises" },
  { id: 'nt', label: 'NT Fulfilment' },
  { id: 'mainPoint', label: 'Main Point' }];
  const [visibleRows, setVisibleRows] = useStateA(() => ({ kingdom: true, salvation: true, promises: true, nt: true, mainPoint: true }));
  /* Thread rows filtered by the row checkboxes; tension themes appended on
     reveal. "Main Point" toggles the main-point ribbon at the foot of the map. */
  const shownThemes = useMemoA(() => {
    const base = themes.filter((t) => ['kingdom', 'salvation', 'promises', 'nt'].includes(t.id)).filter((t) => visibleRows[t.id] !== false);
    const tension = themes.filter((t) => ['intention', 'reality'].includes(t.id));
    return showTension ? base.concat(tension) : base;
  }, [themes, showTension, visibleRows]);
  const SubwayMap = window.SubwayMap;
  const SearchBox = window.SearchBox;
  const searchMatches = window.searchMatches;

  const filteredBySession = useMemoA(
    () => upToId ? studySessions.filter((s) => s.id <= upToId) : [],
    [studySessions, upToId]
  );
  const searchMatchIds = useMemoA(() => {
    if (!search || !searchMatches) return null;
    return new Set(filteredBySession.filter((s) => searchMatches(s, search)).map((s) => s.id));
  }, [filteredBySession, search]);
  const displaySessions = useMemoA(
    () => searchMatchIds ? filteredBySession.filter((s) => searchMatchIds.has(s.id)) : filteredBySession,
    [filteredBySession, searchMatchIds]
  );

  /* Linkify Bible references once the subway map / content is shown */
  useEffectA(() => {
    if (!upToId) return;
    const t = setTimeout(() => tagRefsNow('.bigpic-page'), 220);
    return () => clearTimeout(t);
  }, [upToId, displaySessions, search, boxW]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "bigpic-page" + (embedded ? " bigpic-page--embedded" : "") },
    !embedded ? /*#__PURE__*/React.createElement("div", { className: "ot-tiprow" }, /*#__PURE__*/React.createElement(window.TipButton, { tip: tip })) : null, /*#__PURE__*/
    !embedded ? /*#__PURE__*/React.createElement(PageHero, { img: window.OTImg("assets/img/ot-overview.webp", "medium"), eyebrow: "OT OVERVIEW · BIG PICTURE", title: "The Big Picture", sub: isPhone ? "Every session and thread, woven together." : "Every session and theme, woven together across the Old Testament." }) : null,
    !embedded && isPhone ? /*#__PURE__*/
    React.createElement("nav", { className: "bp-tabs", "aria-label": "Big Picture or Thread view" }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bp-tabs__tab is-active", "aria-current": "page", onClick: () => {const el = document.getElementById('big-picture-section');if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });} }, window.OTIcon('grid', 15), "Big Picture"), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bp-tabs__tab", onClick: () => {const el = document.getElementById('thread-view-section');if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });} }, window.OTIcon('threads', 15), "Thread view")
    ) : null, /*#__PURE__*/
    !embedded ? /*#__PURE__*/
    React.createElement("div", { className: "bigpic-selector" }, /*#__PURE__*/
    React.createElement("label", { className: "bigpic-selector__label", htmlFor: "bigpic-upto" }, isPhone ? "Show sessions up to" : "Show sessions up to:"

    ), /*#__PURE__*/
    React.createElement("select", { id: "bigpic-upto", className: "bigpic-selector__select",
      value: upToId || '', onChange: (e) => setUpToId(e.target.value ? parseInt(e.target.value, 10) : null) }, /*#__PURE__*/
    React.createElement("option", { value: "" }, "\u2014 select a session \u2014"),
    studySessions.map((s) => /*#__PURE__*/
    React.createElement("option", { key: s.id, value: s.id }, "Session ", String(s.id).padStart(2, '0'), " \u2014 ", s.topic.split('\n')[0])
    )
    ), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bigpic-selector__all",
      onClick: () => setUpToId(studySessions.length ? studySessions[studySessions.length - 1].id : null) }, "Show all sessions"

    ), /*#__PURE__*/
    React.createElement("p", { className: "bigpic-selector__hint" }, isPhone ? "Best after you\u2019ve recapped a session." : "(Strongly recommended to go through a study/recap first before seeing where it fits into the overview)")
    ) :
    null, /*#__PURE__*/


    isPhone ? /*#__PURE__*/
    React.createElement("ul", { className: "bigpic-legend bp-key", "aria-label": "Key" }, /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("span", { className: "bp-key__dot is-main", "aria-hidden": "true" }), "Main thread"), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("span", { className: "bp-key__dot", "aria-hidden": "true" }), "Also present"), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("span", { className: "bp-key__cross", "aria-hidden": "true" }, "\u271D"), "Fulfilled in Jesus")
    ) : /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend" }, /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend__row" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__grid-icon", "aria-hidden": "true" }, window.OTIcon('grid', 20)), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__text" }, "Each ", /*#__PURE__*/
    React.createElement("strong", null, "column"), " is ONE session \u2014 each ", /*#__PURE__*/React.createElement("strong", null, "row"), " addresses a specific thread."
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend__row" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dots-demo", "aria-label": "Example of big bold dots" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot bigpic-legend__dot--primary", style: { "--dc": "var(--c-kingdom)" } }), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot bigpic-legend__dot--primary", style: { "--dc": "var(--c-salvation)" } }), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot bigpic-legend__dot--primary", style: { "--dc": "var(--c-promises)" } })
    ), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__text" }, "The ", /*#__PURE__*/
    React.createElement("strong", null, "big, bold dots"), " (like those shown) represent the ", /*#__PURE__*/React.createElement("strong", null, "main thread(s)"), " of that particular session."
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend__row" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dots-demo", "aria-label": "Example of smaller hollow dots" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot", style: { "--dc": "var(--c-kingdom)" } }), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot", style: { "--dc": "var(--c-salvation)" } }), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__dot", style: { "--dc": "var(--c-promises)" } })
    ), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__text" }, "Smaller ", /*#__PURE__*/
    React.createElement("strong", null, "hollow dots"), " indicate the thread is present but not the main focus of that session."
    )
    )
    ),

    !upToId ? /*#__PURE__*/
    React.createElement("div", { className: "bigpic-placeholder" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-placeholder__icon" }, window.OTIcon('grid', 28)), /*#__PURE__*/
    React.createElement("p", null, "Please ", /*#__PURE__*/React.createElement("strong", null, "SELECT a session above"), " to see the big picture in previous sessions.")
    ) : /*#__PURE__*/

    React.createElement(React.Fragment, null,
    SearchBox ? /*#__PURE__*/
    React.createElement("div", { className: "bigpic-toolbar" }, /*#__PURE__*/
    React.createElement(SearchBox, { value: search, onChange: setSearch,
      matchCount: searchMatchIds ? searchMatchIds.size : filteredBySession.length,
      total: filteredBySession.length })
    ) :
    null,
    isPhone ? /*#__PURE__*/
    React.createElement(React.Fragment, null,
    !embedded ? /*#__PURE__*/React.createElement(window.TipBubble, { tip: tip, point: "down" }) : null, /*#__PURE__*/
    React.createElement(BigPicturePhoneList, { sessions: displaySessions, themes: shownThemes, onOpenSession: onOpenSession }), /*#__PURE__*/
    React.createElement(TensionRevealToggle, { open: showTension, onToggle: () => setShowTension((v) => !v) })
    ) : /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "matrix-sizer" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__label" }, "Box width"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end" }, "Compact"), /*#__PURE__*/
    React.createElement("input", { className: "matrix-sizer__range", type: "range", min: "80", max: "240", step: "10",
      value: boxW, onChange: (e) => setBoxW(parseInt(e.target.value, 10)),
      "aria-label": "Adjust subway map box width" }), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end" }, "Wide"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__hint" }, "Compact fits more on screen \xB7 Wide is easier to read")
    ), /*#__PURE__*/
    React.createElement("div", { className: "matrix-sizer" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__label" }, "Text size"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end", style: { fontSize: '11px' } }, "A"), /*#__PURE__*/
    React.createElement("input", { className: "matrix-sizer__range", type: "range", min: "80", max: "170", step: "5",
      value: Math.round(fontScale * 100), onChange: (e) => setFontScale(parseInt(e.target.value, 10) / 100),
      "aria-label": "Adjust subway map text size" }), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end", style: { fontSize: '19px' } }, "A"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__hint" }, "Scales all text in the map")
    ), /*#__PURE__*/
    React.createElement("div", { className: "matrix-rowfilter" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-rowfilter__label" }, "Show rows:"),
    BIGPIC_ROWS.map((r) => /*#__PURE__*/
    React.createElement("label", { key: r.id, className: "matrix-rowfilter__opt" }, /*#__PURE__*/
    React.createElement("input", { type: "checkbox", checked: visibleRows[r.id] !== false,
      onChange: (e) => setVisibleRows((v) => ({ ...v, [r.id]: e.target.checked })) }),
    r.label
    )
    ),
    React.createElement("span", { className: "matrix-sizer__hint" }, "Main Point toggles the row at the foot of the map")
    ),
    !embedded ? /*#__PURE__*/React.createElement(window.TipBubble, { tip: tip, point: "down" }) : null,
    SubwayMap ? /*#__PURE__*/
    React.createElement(SubwayMap, { sessions: displaySessions, themes: shownThemes,
      selectedSession: null, onSelectSession: () => {},
      activeTheme: activeTheme, pinnedTheme: pinnedTheme,
      colW: boxW,
      fontScale: fontScale,
      showMainPoint: visibleRows.mainPoint !== false,
      onHoverTheme: setActiveTheme,
      onPinTheme: (id) => setPinnedTheme(pinnedTheme === id ? null : id),
      labelFooter: /*#__PURE__*/React.createElement(TensionRevealToggle, { open: showTension, onToggle: () => setShowTension((v) => !v) }) }) :
    null
    )
    )

    ));

}
window.BigPictureView = BigPictureView;

/* ─── ThreadDeepDive — a sub-thread's deep-dive view in the Thread View ─────
   Shared by "The Covenants" and "Saved through One Man". Shows a card per stage
   (what it CARRIES forward vs. what is NEW), a progress ladder of what each
   stage adds, an "at a glance" table tracing recurring elements across every
   stage, and — kept separate — how it is all fulfilled in Christ. `cfg` holds
   the data arrays (cards / progress / threads / fulfil) plus the section text.
   A card's main box is `lead` and its two boxes beneath are `pair`; covenant
   cards fall back to their promise / sign / surety fields. */
function ThreadDeepDive({ cfg, onOpenSession }) {
  const COVS = cfg.cards || [];
  const THREADS = cfg.threads || [];
  const PROGRESS = cfg.progress || [];
  const FULFIL = cfg.fulfil || [];
  const openSession = onOpenSession || function () {};
  /* One or more at-a-glance tables. `cfg.glances` = [{ head, sub, rows }];
     otherwise the single `threads` table with the default heading. */
  const GLANCES = cfg.glances || (THREADS.length ? [{ head: "At a glance — the same threads, developing", sub: cfg.glanceSub, rows: THREADS }] : []);

  /* Optional strand heading shown before a card (`c.strand`) to group the
     stack into parts, e.g. "The promised King". */
  const renderStrand = (st, accent) => /*#__PURE__*/
    React.createElement("header", { className: "covstrand", style: { '--cov-accent': `var(--c-${st.accent || accent})`, '--cov-soft': `var(--c-${st.accent || accent}-soft)` } },
    st.eyebrow ? /*#__PURE__*/React.createElement("span", { className: "covstrand__eyebrow" }, st.eyebrow) : null, /*#__PURE__*/
    React.createElement("h3", { className: "covstrand__title" }, st.title),
    st.passage ? /*#__PURE__*/React.createElement("span", { className: "covstrand__passage" }, st.passage) : null,
    st.text ? /*#__PURE__*/React.createElement("p", { className: "covstrand__text" }, st.text) : null
    );

  /* Main box + the two boxes beneath it. `text` may be a string or an array of
     children (spread into the <p> so no list keys are needed). */
  const cardLead = (c) => c.lead || (c.promise ? { label: "The promise", text: c.promise } : null);
  const cardPair = (c) => c.pair || [
  c.sign ? { label: "The sign", text: [/*#__PURE__*/React.createElement("b", null, c.sign.label), " · ", c.sign.ref] } : null,
  c.surety ? { label: "How it is guaranteed — the surety", text: c.surety, emphasis: true } : null].
  filter(Boolean);

  const renderCard = (c) => c.strand ? /*#__PURE__*/
    React.createElement(React.Fragment, { key: c.id }, renderStrand(c.strand, c.accent), renderCardBody(c)) :
    renderCardBody(c);

  const renderCardBody = (c) => /*#__PURE__*/
    React.createElement("article", {
      key: c.id,
      className: "covcard" + (c.isNew ? " covcard--new" : "") + (c.isChrist ? " covcard--christ" : ""),
      style: { '--cov-accent': `var(--c-${c.accent})`, '--cov-soft': `var(--c-${c.accent}-soft)` } }, /*#__PURE__*/

    React.createElement("div", { className: "covcard__head" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__order", "aria-hidden": "true" }, c.badge || (c.isNew ? "✦" : c.order)), /*#__PURE__*/
    React.createElement("div", { className: "covcard__headmeta" }, /*#__PURE__*/
    React.createElement("h3", { className: "covcard__name" }, c.name), /*#__PURE__*/
    React.createElement("div", { className: "covcard__tags" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__passage" }, c.passage),
    c.session ? /*#__PURE__*/React.createElement("button", { className: "covcard__session", style: { cursor: 'pointer' }, onClick: () => openSession(c.session), title: "Open Session " + String(c.session).padStart(2, '0') }, "Session ", String(c.session).padStart(2, '0'), " →") : null,
    c.sessionNote ? /*#__PURE__*/React.createElement("span", { className: "covcard__sessnote" }, c.sessionNote) : null
    )
    )
    ), /*#__PURE__*/

    React.createElement("p", { className: "covcard__with" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__withlabel" }, c.withLabel || "With"), " ", c.with
    ),
    c.summary ? /*#__PURE__*/React.createElement("p", { className: "covcard__summary" }, c.summary) : null,

    cardLead(c) ? /*#__PURE__*/
    React.createElement("div", { className: "covcard__promise" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__fieldlabel" }, cardLead(c).label), /*#__PURE__*/
    React.createElement("p", null, cardLead(c).text)
    ) : null, /*#__PURE__*/

    React.createElement("div", { className: "covcard__row2" },
    cardPair(c).map((f, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: f.emphasis ? "covcard__surety" : "covcard__sign" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__fieldlabel" + (f.emphasis ? " covcard__fieldlabel--surety" : "") }, f.label), /*#__PURE__*/
    React.createElement.apply(React, ["p", null].concat(f.text))
    )
    )
    ),

    /* Optional names panel (e.g. the four names of Isaiah 9:6). */
    c.names && c.names.length ? /*#__PURE__*/
    React.createElement("div", { className: "covnames" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__fieldlabel" }, c.namesLabel || "His names"), /*#__PURE__*/
    React.createElement("div", { className: "covnames__grid" },
    c.names.map((n, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: "covnames__item" }, /*#__PURE__*/
    React.createElement("span", { className: "covnames__name" }, n.name),
    n.hebrew ? /*#__PURE__*/React.createElement("span", { className: "covnames__hebrew" }, n.hebrew) : null, /*#__PURE__*/
    React.createElement("p", { className: "covnames__text" }, n.text),
    n.contrast ? /*#__PURE__*/React.createElement("p", { className: "covnames__contrast" }, /*#__PURE__*/React.createElement("b", null, "Unlike before: "), n.contrast) : null,
    n.ref ? /*#__PURE__*/React.createElement("span", { className: "covnames__ref" }, n.ref) : null
    )
    )
    )
    ) : null,

    /* Optional shadow → substance list (the Christ card). */
    c.shadows && c.shadows.length ? /*#__PURE__*/
    React.createElement("div", { className: "covshadows" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__fieldlabel" }, c.shadowsLabel || "The shadows — and the substance"),
    c.shadowsSub ? /*#__PURE__*/React.createElement("p", { className: "covshadows__sub" }, c.shadowsSub) : null, /*#__PURE__*/
    React.createElement("ol", { className: "covshadows__list" },
    c.shadows.map((sh, i) => /*#__PURE__*/
    React.createElement("li", { key: i, className: "covshadows__row", style: { '--cov-accent': `var(--c-${sh.accent || c.accent})` } }, /*#__PURE__*/
    React.createElement("span", { className: "covshadows__who" }, sh.who), /*#__PURE__*/
    React.createElement("span", { className: "covshadows__shadow" }, /*#__PURE__*/React.createElement("span", { className: "covshadows__tag" }, "Shadow"), sh.shadow), /*#__PURE__*/
    React.createElement("span", { className: "covshadows__arrow", "aria-hidden": "true" }, "→"), /*#__PURE__*/
    React.createElement("span", { className: "covshadows__substance" }, /*#__PURE__*/React.createElement("span", { className: "covshadows__tag covshadows__tag--sub" }, "In Christ"), sh.substance, " ", /*#__PURE__*/React.createElement("span", { className: "covshadows__ref" }, sh.ref))
    )
    )
    )
    ) : null,

    /* What carries forward vs. what is added. */
    (c.carries || c.adds ? /*#__PURE__*/
    React.createElement("div", { className: "covcard__develop" },
    c.carries && c.carries.length ? /*#__PURE__*/
    React.createElement("div", { className: "covcard__col covcard__col--carries" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__collabel" }, "↻ Carries forward"), /*#__PURE__*/
    React.createElement("ul", null, c.carries.map((t, i) => /*#__PURE__*/React.createElement("li", { key: i }, t)))
    ) : null,
    c.adds && c.adds.length ? /*#__PURE__*/
    React.createElement("div", { className: "covcard__col covcard__col--adds" }, /*#__PURE__*/
    React.createElement("span", { className: "covcard__collabel" }, "✦ New this time"), /*#__PURE__*/
    React.createElement("ul", null, c.adds.map((t, i) => /*#__PURE__*/React.createElement("li", { key: i }, t)))
    ) : null
    ) : null)
    );

  /* Optional "Key sessions" panel shown right under the section title:
     `cfg.keySessions` = { head, sub, main: [{ session, title, ref, why, part, accent }], also: [{ session, title, why }] }. */
  const IMGS = window.OT_IMAGES || {};
  const pad2 = (sid) => String(sid).padStart(2, '0');
  const KS = cfg.keySessions;
  const renderKeySessions = () => /*#__PURE__*/
    React.createElement("section", { className: "covkeys", "aria-label": KS.head || "Key sessions" }, /*#__PURE__*/
    React.createElement("div", { className: "covkeys__headrow" }, /*#__PURE__*/
    React.createElement("h3", { className: "covkeys__head" }, KS.head || "Key sessions"),
    KS.sub ? /*#__PURE__*/React.createElement("p", { className: "covkeys__sub" }, KS.sub) : null
    ), /*#__PURE__*/
    React.createElement("ol", { className: "covkeys__grid" },
    (KS.main || []).map((k) => /*#__PURE__*/
    React.createElement("li", { key: k.session }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "covkeys__card" + (k.peak ? " is-peak" : ""), style: { '--cov-accent': `var(--c-${k.accent || 'salvation'})` }, onClick: () => openSession(k.session), title: "Open Session " + pad2(k.session) },
    IMGS[k.session] ? /*#__PURE__*/React.createElement("span", { className: "covkeys__img", style: { backgroundImage: `url("${window.OTImg(IMGS[k.session], 'medium')}")` }, "aria-hidden": "true" }) : null, /*#__PURE__*/
    React.createElement("span", { className: "covkeys__body" }, /*#__PURE__*/
    React.createElement("span", { className: "covkeys__meta" }, /*#__PURE__*/
    React.createElement("span", { className: "covkeys__num" }, "Session ", pad2(k.session)),
    k.part ? /*#__PURE__*/React.createElement("span", { className: "covkeys__part" }, k.part) : null,
    k.peak ? /*#__PURE__*/React.createElement("span", { className: "covkeys__peak" }, "★ ", k.peak === true ? "Peak" : k.peak) : null
    ), /*#__PURE__*/
    React.createElement("span", { className: "covkeys__title" }, k.title),
    k.ref ? /*#__PURE__*/React.createElement("span", { className: "covkeys__ref" }, k.ref) : null, /*#__PURE__*/
    React.createElement("span", { className: "covkeys__why" }, k.why), /*#__PURE__*/
    React.createElement("span", { className: "covkeys__go", "aria-hidden": "true" }, "Open session →")
    )
    )
    )
    )
    ),
    KS.also && KS.also.length ? /*#__PURE__*/
    React.createElement("div", { className: "covkeys__also" }, /*#__PURE__*/
    React.createElement("span", { className: "covkeys__alsolabel" }, KS.alsoLabel || "Also touches this thread:"),
    KS.also.map((k) => /*#__PURE__*/
    React.createElement("button", { key: k.session, type: "button", className: "mncard__chip covkeys__chip", onClick: () => openSession(k.session), title: (k.why ? k.why + " — " : "") + "Open Session " + pad2(k.session) },
    IMGS[k.session] ? /*#__PURE__*/React.createElement("span", { className: "mncard__chipimg", style: { backgroundImage: `url("${window.OTImg(IMGS[k.session], 'small')}")` }, "aria-hidden": "true" }) : null,
    pad2(k.session), " · ", k.title
    )
    )
    ) : null
    );

  return (/*#__PURE__*/
    React.createElement("div", { className: "covdeep" },
    cfg.title ? /*#__PURE__*/
    React.createElement("header", { className: "covdeep__header" },
    cfg.eyebrow ? /*#__PURE__*/React.createElement("span", { className: "covdeep__eyebrow" }, cfg.eyebrow) : null, /*#__PURE__*/
    React.createElement("h2", { className: "covdeep__title" }, cfg.title)
    ) : null,
    KS ? renderKeySessions() : null, /*#__PURE__*/
    React.createElement("p", { className: "covdeep__lede" }, cfg.lede), /*#__PURE__*/

    React.createElement("div", { className: "covdeep__flow", "aria-hidden": "true" },
    COVS.map((c, i) => /*#__PURE__*/
    React.createElement(React.Fragment, { key: c.id },
    c.strand && c.strand.flow ? /*#__PURE__*/React.createElement("span", { className: "covdeep__flowstrand" + (i > 0 ? " is-break" : ""), style: { '--cov-accent': `var(--c-${c.strand.accent || c.accent})` } }, c.strand.flow) :
    i > 0 ? /*#__PURE__*/React.createElement("span", { className: "covdeep__flowarrow" }, "→") : null, /*#__PURE__*/
    React.createElement("span", { className: "covdeep__flowpill" + (c.isNew ? " is-new" : ""), style: { '--cov-accent': `var(--c-${c.accent})` } }, c.short || c.name.replace(' Covenant', '').replace('The ', ''))
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "covdeep__stack" }, COVS.map(renderCard)),

    PROGRESS.length ? /*#__PURE__*/
    React.createElement("div", { className: "covprog" }, /*#__PURE__*/
    React.createElement("h3", { className: "covprog__head" }, cfg.progressHead), /*#__PURE__*/
    React.createElement("p", { className: "covprog__sub" }, cfg.progressSub),
    PROGRESS.map((p, pi) => /*#__PURE__*/
    React.createElement(React.Fragment, { key: p.id },
    p.strand ? /*#__PURE__*/React.createElement("div", { className: "covprog__strand", style: { '--cov-accent': `var(--c-${p.accent})` } }, p.strand) : null, /*#__PURE__*/
    React.createElement("div", { className: "covprog__rung" + (p.isNew ? " covprog__rung--new" : ""), style: { '--cov-accent': `var(--c-${p.accent})`, '--cov-soft': `var(--c-${p.accent}-soft)` } }, /*#__PURE__*/
    React.createElement("div", { className: "covprog__marker", "aria-hidden": "true" }, /*#__PURE__*/
    React.createElement("span", { className: "covprog__dot" }, p.isNew ? "✦" : pi + 1)
    ), /*#__PURE__*/
    React.createElement("div", { className: "covprog__body" }, /*#__PURE__*/
    React.createElement("div", { className: "covprog__rownhead" }, /*#__PURE__*/
    React.createElement("span", { className: "covprog__name" }, p.name), /*#__PURE__*/
    React.createElement("span", { className: "covprog__addlabel" }, p.base ? "establishes" : "adds")
    ),
    p.note ? /*#__PURE__*/React.createElement("p", { className: "covprog__note" }, p.note) : null, /*#__PURE__*/
    React.createElement("ul", { className: "covprog__adds" },
    p.adds.map((a, ai) => /*#__PURE__*/
    React.createElement("li", { key: ai, className: "covprog__add" }, /*#__PURE__*/
    React.createElement("span", { className: "covprog__addtext" }, a.text), /*#__PURE__*/
    React.createElement("span", { className: "covprog__addref" }, a.ref)
    )
    )
    )
    )
    )
    )
    )
    ) : null,

    GLANCES.map((g, gi) => /*#__PURE__*/
    React.createElement("div", { key: gi, className: "covglance" }, /*#__PURE__*/
    React.createElement("h3", { className: "covglance__head" }, g.head),
    g.sub ? /*#__PURE__*/React.createElement("p", { className: "covglance__sub" }, g.sub) : null,
    g.rows.map((row) => /*#__PURE__*/
    React.createElement("div", { key: row.id, className: "covglance__row" }, /*#__PURE__*/
    React.createElement("div", { className: "covglance__rowlabel" }, row.label), /*#__PURE__*/
    React.createElement("div", { className: "covglance__steps", style: { '--steps': row.steps.length > 6 ? Math.ceil(row.steps.length / 2) : row.steps.length } },
    row.steps.map((s, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: "covglance__step", style: { '--cov-accent': `var(--c-${s.cov})`, '--cov-soft': `var(--c-${s.cov}-soft)` } }, /*#__PURE__*/
    React.createElement("span", { className: "covglance__stepname" }, s.name), /*#__PURE__*/
    React.createElement("span", { className: "covglance__steptext" }, s.text),
    s.ref ? /*#__PURE__*/React.createElement("span", { className: "covglance__stepref" }, s.ref) : null
    )
    )
    )
    )
    )
    )
    ),

    FULFIL.length ? /*#__PURE__*/
    React.createElement("div", { className: "covfulfil" }, /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__eyebrow" }, "✝  Separate — the goal of it all"), /*#__PURE__*/
    React.createElement("h3", { className: "covfulfil__head" }, "Fulfilled in Christ"), /*#__PURE__*/
    React.createElement("p", { className: "covfulfil__sub" }, cfg.fulfilSub),
    FULFIL.map((f, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: "covfulfil__row" }, /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__label" }, f.label), /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__text" }, f.text), /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__ref" }, f.ref)
    )
    )
    ) : null
    ));

}

/* "The Covenants" — sub-header under God's Promises. Noahic → Abrahamic →
   Mosaic → Davidic, ending on the New Covenant of Jeremiah 31. */
function CovenantDeepDive({ onOpenSession }) {
  return /*#__PURE__*/React.createElement(ThreadDeepDive, { onOpenSession: onOpenSession, cfg: {
      cards: window.OT_COVENANT_DEEPDIVE, progress: window.OT_COVENANT_PROGRESS,
      threads: window.OT_COVENANT_THREADS, fulfil: window.OT_COVENANT_FULFILMENT,
      lede: /*#__PURE__*/React.createElement(React.Fragment, null, "A ", /*#__PURE__*/React.createElement("b", null, "covenant"), " is a binding relationship God makes with His people. Read in order, the covenants build like layers — each one ", /*#__PURE__*/React.createElement("b", null, "carries forward"), " what came before and ", /*#__PURE__*/React.createElement("b", null, "adds"), " something new — up to the ", /*#__PURE__*/React.createElement("b", null, "New Covenant"), " promised in Jeremiah 31. How each thread is finally fulfilled in Christ follows at the end."),
      progressHead: "The progress of the covenants",
      progressSub: /*#__PURE__*/React.createElement(React.Fragment, null, "Nothing is lost along the way — each covenant keeps what came before and stacks something new on top. Here is what each one ", /*#__PURE__*/React.createElement("b", null, "adds"), ", step by step."),
      glanceSub: "Follow any one row left to right to watch a single theme grow from Noah to the New Covenant.",
      fulfilSub: "The Old Testament covenants all lean forward. Jesus is where every promise, sign and surety finally lands — He is the guarantor of the New Covenant, sealed in His own blood." } });
}

/* "Saved through One Man" — sub-header under God's Salvation. Three parts:
   the one man in the gap (Offspring → High Priest), the promised King (the
   demand of 1 Sam 8 → Isaiah's God-King), and the two pictures meeting in the
   Suffering Servant and in Christ, the final One Man. */
function OneManDeepDive({ onOpenSession }) {
  const b = (t) => /*#__PURE__*/React.createElement("b", null, t);
  return /*#__PURE__*/React.createElement(ThreadDeepDive, { onOpenSession: onOpenSession, cfg: {
      eyebrow: "God’s Salvation · Sub-thread", title: "Saved through One Man",
      keySessions: window.OT_ONEMAN_KEY_SESSIONS,
      cards: window.OT_ONEMAN_DEEPDIVE, progress: window.OT_ONEMAN_PROGRESS, fulfil: window.OT_ONEMAN_FULFILMENT,
      glances: [
      { head: "At a glance — the one man in the gap", sub: "Follow any row to watch a single theme grow — from Adam’s fall, through the mediators and judges, to the Suffering Servant.", rows: window.OT_ONEMAN_THREADS || [] },
      { head: "At a glance — the promised King", sub: "From the people’s demand in 1 Samuel 8 to Isaiah’s God-King: follow any row to see what each king showed — and where each fell short.", rows: window.OT_ONEMAN_KING_THREADS || [] }].
      filter((g) => g.rows.length),
      lede: /*#__PURE__*/React.createElement(React.Fragment, null, "It begins with one man who fails — ", b("Adam"), ", through whom all fall. Then, again and again, God saves ", b("the many through one man"), ". Each figure ", b("carries forward"), " what came before and ", b("adds"), " something new — yet each one also ", b("falls short"), ", showing that another is needed. Two great pictures build side by side: the one man who ", b("stands in the gap"), " (mediator, priest), and the ", b("promised King"), " — a story that begins with Israel’s sinful demand for “a king like all the nations” (1 Sam 8) and climbs to Isaiah’s ", b("God-King"), " with four names (Isa 9:6). The two pictures meet in the ", b("Suffering Servant"), " — and in ", b("Jesus Christ"), ", the final One Man, of whom every other was only a shadow."),
      progressHead: "The progress of the one Man",
      progressSub: /*#__PURE__*/React.createElement(React.Fragment, null, "Each new figure keeps what came before and fills in more of the picture of the One who will save. Here is what each one ", b("adds"), ", step by step."),
      fulfilSub: "Every one of these men was partial — every mediator fell short, every king failed, and the God-King and the Servant were never named. Jesus is the one Man they all pointed toward: righteous, obedient, mediator, priest and sacrifice — and the King on David’s throne who is God Himself." } });
}

/* ─── ThreadViewPage ─────────────────────────────────────────────────── */
/* "Made New in Christ" \u2014 the five great OT longings the return from exile did
   not complete, each fulfilled in Jesus. Shown as a sub-view under Tension & NT
   Fulfilment. Reuses the covfulfil styling; session pills open the session. */
function MadeNewInChrist({ onOpenSession, onOpenThread }) {
  const ITEMS = window.OT_MADE_NEW || [];
  const openSession = onOpenSession || function () {};
  /* Card view (default) or the original list rows; remembered per browser. */
  const [view, setView] = window.useLocalStorage('OT_MADENEW_VIEW', 'cards');
  const cards = view !== 'list';
  const IMGS = window.OT_IMAGES || {};
  const pad = (sid) => String(sid).padStart(2, '0');

  const sessionChips = (it, cls) => it.sessions && it.sessions.length ? /*#__PURE__*/
  React.createElement("span", { className: cls },
  it.sessions.map((sid) => /*#__PURE__*/
  React.createElement("button", { key: sid, type: "button", className: "mncard__chip", onClick: () => openSession(sid), title: "Open Session " + pad(sid) },
  IMGS[sid] ? /*#__PURE__*/React.createElement("span", { className: "mncard__chipimg", style: { backgroundImage: `url("${window.OTImg(IMGS[sid], 'small')}")` }, "aria-hidden": "true" }) : null,
  "Session ", pad(sid), " \u2192"))) : null;

  function Card({ it }) {
    const imgSid = it.cardImgSession || (it.sessions && it.sessions[0]);
    const img = imgSid ? window.OTImg(IMGS[imgSid], 'medium') : null;
    const refs = String(it.refs || '').split(';').map((r) => r.trim()).filter(Boolean);
    return (/*#__PURE__*/
      React.createElement("li", { className: "mncard" },
      img ? /*#__PURE__*/React.createElement("span", { className: "mncard__img", style: { backgroundImage: `url("${img}")` }, "aria-hidden": "true" }) : null, /*#__PURE__*/
      React.createElement("span", { className: "mncard__passage" }, refs.map((r) => /*#__PURE__*/React.createElement("span", { key: r }, r))), /*#__PURE__*/
      React.createElement("div", { className: "mncard__body" }, /*#__PURE__*/
      React.createElement("h4", { className: "mncard__title" }, /*#__PURE__*/
      React.createElement("span", { className: "mncard__num" }, it.n), "New ", it.title), /*#__PURE__*/
      React.createElement("p", { className: "mncard__longing" }, it.longing), /*#__PURE__*/
      React.createElement("p", { className: "mncard__christ" }, /*#__PURE__*/
      React.createElement("b", null, "In Christ: "), it.christ, " ", /*#__PURE__*/
      React.createElement("span", { className: "mncard__christref" }, "(", it.christRef, ")")),
      sessionChips(it, "mncard__sessions"))
      ));
  }

  return (/*#__PURE__*/
    React.createElement("div", { className: "covfulfil madenew-view" + (cards ? " madenew-view--cards" : "") }, /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__eyebrow" }, "\u2726  Not finished at the Return \u2014 fulfilled in Christ"), /*#__PURE__*/
    React.createElement("h3", { className: "covfulfil__head" }, "Made New in Christ"), /*#__PURE__*/
    React.createElement("p", { className: "covfulfil__sub" }, "At the end of the Old Testament the people are home from exile, but the return and Nehemiah\u2019s rebuilding did not bring these five great longings to completion. Each one is finally made new in Jesus."), /*#__PURE__*/
    onOpenThread ? /*#__PURE__*/React.createElement("button", { type: "button", className: "bigstory__threadlink madenew-storylink", onClick: () => onOpenThread('story') }, "← See the whole development: The Big Story") : null, /*#__PURE__*/
    React.createElement("div", { className: "rc-viewtoggle madenew-viewtoggle", role: "group", "aria-label": "How to show the five longings" }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "rc-viewtoggle__btn" + (!cards ? " is-active" : ""), "aria-pressed": !cards, onClick: () => setView('list') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-viewtoggle__glyph", "aria-hidden": "true" }, "\u2630"), "List view"), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "rc-viewtoggle__btn" + (cards ? " is-active" : ""), "aria-pressed": cards, onClick: () => setView('cards') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-viewtoggle__glyph", "aria-hidden": "true" }, "\u25a6"), "Card view")),
    cards ? /*#__PURE__*/
    React.createElement("ol", { className: "mncards" }, ITEMS.map((it) => /*#__PURE__*/React.createElement(Card, { key: it.n, it: it }))) :
    ITEMS.map((it) => /*#__PURE__*/
    React.createElement("div", { key: it.n, className: "covfulfil__row" }, /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__label" }, it.n, " \xB7 New ", it.title), /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__text" },
    it.longing, " ", /*#__PURE__*/React.createElement("b", null, "In Christ: "), it.christ, " (", it.christRef, ")",
    it.sessions && it.sessions.length ? /*#__PURE__*/
    React.createElement("span", { style: { display: 'block', marginTop: '0.4rem' } },
    it.sessions.map((sid) => /*#__PURE__*/
    React.createElement("button", { key: sid, className: "covcard__session", style: { cursor: 'pointer', marginRight: '0.4rem' }, onClick: () => openSession(sid), title: "Open Session " + String(sid).padStart(2, '0') }, "Session ", String(sid).padStart(2, '0'), " \u2192")
    )
    ) : null
    ), /*#__PURE__*/
    React.createElement("span", { className: "covfulfil__ref" }, it.refs)
    )
    )
    ));

}

/* "The Big Story" — the main point developed one phrase at a time, then pulled
   together. Each step links to its sessions and to the Thread View tab that
   explores it; the phrase chips at the top jump to each step. */
function BigStory({ onOpenSession, onOpenThread }) {
  const STEPS = window.OT_BIG_STORY || [];
  const IMGS = window.OT_IMAGES || {};
  const openSession = onOpenSession || function () {};
  const openThread = onOpenThread || function () {};
  const pad = (sid) => String(sid).padStart(2, '0');
  const jump = (id) => { const el = document.getElementById('bigstory-' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const sentence = (cls) => /*#__PURE__*/
  React.createElement("h3", { className: cls },
  STEPS.map((st, i) => /*#__PURE__*/
  React.createElement(React.Fragment, { key: st.id },
  React.createElement("button", { type: "button", className: "bigstory__phrase", style: { '--ph': `var(--c-${st.color})` }, onClick: () => jump(st.id), title: "Jump to “" + st.phrase + "”" }, st.phrase),
  i < STEPS.length - 1 ? " " : null)));

  return (/*#__PURE__*/
    React.createElement("div", { className: "bigstory" }, /*#__PURE__*/
    React.createElement("span", { className: "bigstory__eyebrow" }, "The Old Testament in one sentence"),
    sentence("bigstory__sentence"), /*#__PURE__*/
    React.createElement("p", { className: "bigstory__lede" }, "Tap a phrase to see how it develops across the sessions. At the end, all five come together — and point to Jesus."),

    STEPS.map((st, i) => /*#__PURE__*/
    React.createElement("section", { key: st.id, id: 'bigstory-' + st.id, className: "bigstory__step", style: { '--ph': `var(--c-${st.color})`, '--ph-soft': `var(--c-${st.color}-soft)` } }, /*#__PURE__*/
    React.createElement("header", { className: "bigstory__stephead" }, /*#__PURE__*/
    React.createElement("span", { className: "bigstory__num" }, i + 1), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("h4", { className: "bigstory__steptitle" }, st.phrase), /*#__PURE__*/
    React.createElement("p", { className: "bigstory__desc" }, st.desc))), /*#__PURE__*/
    React.createElement("div", { className: "bigstory__body" + (st.images.length === 1 ? " bigstory__body--single" : "") }, /*#__PURE__*/
    React.createElement("div", { className: "bigstory__imgs bigstory__imgs--" + st.images.length },
    st.images.map((im, k) => /*#__PURE__*/
    React.createElement("button", { key: k, type: "button", className: "bigstory__img", onClick: () => openSession(im.session), title: "Open Session " + pad(im.session) },
    IMGS[im.session] ? /*#__PURE__*/React.createElement("span", { className: "bigstory__imgpic", style: { backgroundImage: `url("${window.OTImg(IMGS[im.session], 'medium')}")` }, "aria-hidden": "true" }) : null, /*#__PURE__*/
    React.createElement("span", { className: "bigstory__imgcap" }, /*#__PURE__*/
    React.createElement("b", null, "Session ", pad(im.session)), " \xB7 ", im.caption)))), /*#__PURE__*/
    React.createElement("div", { className: "bigstory__text" }, /*#__PURE__*/
    React.createElement("div", { className: "bigstory__quotes" },
    st.quotes.map((q, k) => /*#__PURE__*/
    React.createElement("blockquote", { key: k, className: "bigstory__quote" }, "“", q.text, "” ", /*#__PURE__*/
    React.createElement("cite", null, q.ref)))), /*#__PURE__*/
    React.createElement("p", { className: "bigstory__note" }, st.note))), /*#__PURE__*/
    React.createElement("div", { className: "bigstory__links" },
    st.sessions.map((sid) => /*#__PURE__*/
    React.createElement("button", { key: sid, type: "button", className: "mncard__chip", onClick: () => openSession(sid), title: "Open Session " + pad(sid) },
    IMGS[sid] ? /*#__PURE__*/React.createElement("span", { className: "mncard__chipimg", style: { backgroundImage: `url("${window.OTImg(IMGS[sid], 'small')}")` }, "aria-hidden": "true" }) : null,
    "Session ", pad(sid), " →")), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bigstory__threadlink", onClick: () => openThread(st.thread) }, "Explore the thread: ", st.threadLabel, " →")))), /*#__PURE__*/

    React.createElement("section", { id: "bigstory-all", className: "bigstory__all" }, /*#__PURE__*/
    React.createElement("span", { className: "bigstory__eyebrow" }, "All together"),
    sentence("bigstory__sentence bigstory__sentence--sum"), /*#__PURE__*/
    React.createElement("ol", { className: "bigstory__sum" },
    STEPS.map((st) => {
      const sid = st.id === 'people' ? 13 : st.id === 'kingdom' ? 21 : st.id === 'promises' ? 19 : st.sessions[0];
      return (/*#__PURE__*/
        React.createElement("li", { key: st.id, className: "bigstory__sumcol", style: { '--ph': `var(--c-${st.color})` } }, /*#__PURE__*/
        React.createElement("button", { type: "button", className: "bigstory__sumbtn", onClick: () => jump(st.id) }, /*#__PURE__*/
        React.createElement("span", { className: "bigstory__sumpill" }, st.phrase.replace(/^back into /, '').replace(/^through /, '')),
        IMGS[sid] ? /*#__PURE__*/React.createElement("span", { className: "bigstory__sumimg", style: { backgroundImage: `url("${window.OTImg(IMGS[sid], 'medium')}")` }, "aria-hidden": "true" }) : null, /*#__PURE__*/
        React.createElement("span", { className: "bigstory__sumdesc" }, st.desc.split(' — ')[0]), /*#__PURE__*/
        React.createElement("span", { className: "bigstory__sumref" }, st.quotes.map((q) => q.ref).join('; ')))));
    })), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bigstory__fulfil", onClick: () => openThread('madenew') }, "… all fulfilled in Jesus, the King who saves — see ", /*#__PURE__*/React.createElement("b", null, "Made New in Christ"), " →"))
    ));
}

/* What one thread means (was on the Introduction). The words are in data.js;
   the thread's passages are in its Session 01 row just below. */
function ThreadAbout({ id }) {
  const about = (window.OT_OVERVIEW || {})[id] || {};
  if (!about.desc && !about.subthread) return null;
  return (/*#__PURE__*/
    React.createElement("section", { className: "th-about", style: { '--dc': 'var(--c-' + id + ')' }, "aria-label": "What this thread is" },
    about.desc ? /*#__PURE__*/React.createElement("p", { className: "th-about__desc" }, about.desc) : null,
    about.subthread ? /*#__PURE__*/React.createElement("p", null, about.subthread) : null
    ));

}

function ThreadViewPage({ sessions, themes, onOpenSession }) {
  const [activeThread, setActiveThread] = useStateA(function () { try { var t = window.__OT_THREAD; if (t) { delete window.__OT_THREAD; return t; } } catch (e) {} return 'kingdom'; });
  window.__OT_THREAD_LAST = activeThread;
  const tip = window.useTip('threadview');
  const ThreadStory = window.ThreadStory;
  const TensionTriad = window.TensionTriad;
  const openSession = onOpenSession || function () {};
  /* Top-level threads. Salvation, Promises and Tension each carry a sub-thread,
     shown as a directly-clickable sub-header beneath the parent button AND, when
     the parent is active, as a collapsed "Sub-threads" expander at the top. */
  const TABS = [
  { id: 'story',     label: "The Big Story" },
  { id: 'kingdom',   label: "God's Kingdom" },
  { id: 'salvation', label: "God's Salvation", sub: { id: 'oneman', label: 'Saved through One Man', color: 'salvation' } },
  { id: 'promises',  label: "God's Promises", sub: { id: 'covenants', label: 'The Covenants', color: 'promises' } },
  { id: 'tension',   label: "Tension & NT Fulfilment", sub: { id: 'madenew', label: 'Made New in Christ', color: 'nt' } }];

  const themeObj = themes.find((t) => t.id === activeThread);
  /* The Pentateuch-in-Review wrap-up is excluded from the thread overview. */
  const viewSessions = useMemoA(() => sessions.filter((s) => !isReviewSession(s)), [sessions]);

  /* Linkify Bible references when a thread tab renders / changes */
  useEffectA(() => {
    const t = setTimeout(() => tagRefsNow('.thread-view-page'), 220);
    return () => clearTimeout(t);
  }, [activeThread, sessions]);

  const topColor = (id) => id === 'story' ? { '--tab-color': 'var(--ink)' } : id !== 'tension' ? { '--tab-color': `var(--c-${id})` } : {};
  /* Switch tab from inside a view (Big Story / Made New links) and bring the tabs into view. */
  const goThread = (id) => {
    setActiveThread(id);
    setTimeout(() => { const bar = document.querySelector('.thread-toggle-bar'); if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
  };

  /* Collapsed "Sub-threads" expander shown at the top of a parent thread. */
  const subNote = (label, children) => /*#__PURE__*/
    React.createElement("details", { className: "subthread-note", style: { margin: '0 0 1.2rem', border: '1px solid rgba(128,128,128,0.3)', borderRadius: '10px', padding: '0.55rem 0.95rem', background: 'rgba(128,128,128,0.08)' } }, /*#__PURE__*/
    React.createElement("summary", { style: { cursor: 'pointer', fontWeight: 600, fontSize: '0.92em' } }, "Sub-threads: ", /*#__PURE__*/React.createElement("b", null, label), /*#__PURE__*/React.createElement("span", { style: { fontWeight: 400, opacity: 0.7 } }, "  \u2014 click to expand / hide")), /*#__PURE__*/
    React.createElement("div", { style: { marginTop: '0.9rem' } }, children)
    );

  return (/*#__PURE__*/
    React.createElement("div", { className: "thread-view-page" },
    React.createElement("div", { className: "ot-tiprow" }, /*#__PURE__*/React.createElement(window.TipButton, { tip: tip })), /*#__PURE__*/
    React.createElement("div", { className: "thread-toggle-bar" },
    TABS.map((tab) => /*#__PURE__*/
    React.createElement("div", { key: tab.id, className: "thread-toggle-group", style: { display: 'flex', flexDirection: 'column', gap: '0.3rem', alignItems: 'stretch' } }, /*#__PURE__*/
    React.createElement("button", { "data-thread": tab.id,
      className: "thread-toggle-btn" + (activeThread === tab.id ? " is-active" : ""),
      style: topColor(tab.id),
      onClick: () => setActiveThread(tab.id) },
    tab.label
    ),
    tab.sub ? /*#__PURE__*/
    React.createElement("button", { "data-thread": tab.sub.id,
      className: "thread-toggle-btn thread-toggle-btn--sub" + (activeThread === tab.sub.id ? " is-active" : ""),
      style: { '--tab-color': `var(--c-${tab.sub.color})`, fontSize: '0.8em', padding: '0.4rem 0.6rem' },
      onClick: () => setActiveThread(tab.sub.id) },
    "\u21b3 ", tab.sub.label
    ) : null
    )
    )
    ), /*#__PURE__*/
    React.createElement(window.TipBubble, { tip: tip, point: "up" }), /*#__PURE__*/
    React.createElement("div", { className: "thread-view-page__content" },
    ['kingdom', 'salvation', 'promises'].includes(activeThread) ? /*#__PURE__*/
    React.createElement(ThreadAbout, { id: activeThread }) : null,
    activeThread === 'story' ? /*#__PURE__*/
    React.createElement(BigStory, { onOpenSession: openSession, onOpenThread: goThread }) :
    activeThread === 'covenants' ? /*#__PURE__*/
    React.createElement(CovenantDeepDive, { onOpenSession: openSession }) :
    activeThread === 'oneman' ? /*#__PURE__*/
    React.createElement(OneManDeepDive, { onOpenSession: openSession }) :
    activeThread === 'madenew' ? /*#__PURE__*/
    React.createElement(MadeNewInChrist, { onOpenSession: openSession, onOpenThread: goThread }) :
    activeThread === 'tension' ? /*#__PURE__*/
    React.createElement("div", { className: "tension-view" }, /*#__PURE__*/
    React.createElement(IntroTensionPanel, null),
    subNote('Made New in Christ', /*#__PURE__*/React.createElement(MadeNewInChrist, { onOpenSession: openSession, onOpenThread: goThread })), /*#__PURE__*/
    React.createElement("p", { className: "tension-view__lede" }, /*#__PURE__*/
    React.createElement("b", null, "God's intention & character"), " vs ", /*#__PURE__*/React.createElement("b", null, "Mankind's sinfulness & limitations"), " \u2014 and how Christ resolves each tension. Click any session below to explore."
    ),
    viewSessions.map((s) => {
      const intV = (s.intention || '').trim();
      const realV = (s.reality || '').trim();
      const ntV = (s.ntPoint || '').trim();
      if (!intV && !realV && !ntV) return null;
      return (/*#__PURE__*/
        React.createElement("div", { key: s.id, className: "tension-view__session" }, /*#__PURE__*/
        React.createElement("h3", { className: "tension-view__session-head" }, "Session ",
        String(s.id).padStart(2, '0'), " \xB7 ", s.topic.split('\n')[0]
        ),
        TensionTriad ? /*#__PURE__*/React.createElement(TensionTriad, { session: s, themes: themes, onPinTheme: null }) : null
        ));

    })
    ) :
    activeThread === 'salvation' && themeObj && ThreadStory ? /*#__PURE__*/
    React.createElement(React.Fragment, null,
    subNote('Saved through One Man', /*#__PURE__*/React.createElement(OneManDeepDive, { onOpenSession: openSession })), /*#__PURE__*/
    React.createElement(ThreadStory, { theme: themeObj, sessions: viewSessions, onSelectSession: openSession })
    ) :
    activeThread === 'promises' && themeObj && ThreadStory ? /*#__PURE__*/
    React.createElement(React.Fragment, null,
    subNote('The Covenants', /*#__PURE__*/React.createElement(CovenantDeepDive, { onOpenSession: openSession })), /*#__PURE__*/
    React.createElement(ThreadStory, { theme: themeObj, sessions: viewSessions, onSelectSession: openSession })
    ) :
    themeObj && ThreadStory ? /*#__PURE__*/
    React.createElement(ThreadStory, { theme: themeObj, sessions: viewSessions, onSelectSession: openSession }) :
    null
    )
    ));

}

/* ─── Matrix grid (themes × sessions) ───────────────── */
function Matrix({ sessions, themes, onSelectSession, onPinTheme, activeTheme, pinnedTheme, selectedSession, colW, fontScale, ntReveal }) {
  const shortPassage = window.shortPassage;
  const isPrimary = window.isPrimary;
  const truncate = window.truncate;
  const focus = pinnedTheme || activeTheme;
  return (/*#__PURE__*/
    React.createElement("div", { className: "matrix" }, /*#__PURE__*/
    React.createElement("div", { className: "matrix__inner", style: { '--sess-cols': sessions.length, '--mcol-w': (colW || 180) + 'px', '--matrix-font-scale': fontScale || 1 } }, /*#__PURE__*/
    React.createElement("div", { className: "mhead mhead--corner" }, "Theme \u2193 \xA0\xB7\xA0 Session \u2192"),
    sessions.map((s) => /*#__PURE__*/
    React.createElement("div", {
      key: `h-${s.id}`,
      className: "mhead session",
      onClick: () => onSelectSession && onSelectSession(s.id),
      style: selectedSession === s.id ? { background: 'var(--bg-warm)' } : null },

    String(s.id).padStart(2, '0'), " \xB7 ", shortPassage(s), /*#__PURE__*/
    React.createElement("b", null, (s.topic || '').split('\n')[0])
    )
    ),
    themes.map((t) => /*#__PURE__*/
    React.createElement(React.Fragment, { key: t.id }, /*#__PURE__*/
    React.createElement("div", {
      className: "mlabel" + (t.id === 'nt' && ntReveal ? " mlabel--nt" : ""),
      style: {
        '--theme-color': `var(--c-${t.id})`,
        opacity: focus && focus !== t.id ? 0.4 : 1,
        background: focus === t.id ? `var(--c-${t.id}-soft)` : 'var(--bg-card-2)'
      },
      onClick: () => onPinTheme && onPinTheme(pinnedTheme === t.id ? null : t.id) }, /*#__PURE__*/

    React.createElement("span", { className: "mlabel__glyph" }, t.glyph),
    t.label,
    t.id === 'nt' && ntReveal ? ntReveal : null
    ),
    sessions.map((s) => {
      const v = s[t.key] || '';
      const has = v.trim().length > 0;
      const prim = has && isPrimary(s, t);
      return (/*#__PURE__*/
        React.createElement("div", {
          key: `c-${t.id}-${s.id}`,
          className: `mcell ${has ? '' : 'is-empty'} ${prim ? 'is-primary' : ''}`,
          style: {
            '--theme-color': `var(--c-${t.id})`,
            '--theme-soft': `var(--c-${t.id}-soft)`,
            opacity: focus && focus !== t.id ? 0.35 : 1
          },
          onClick: () => {if (onPinTheme && has) onPinTheme(t.id);} },

        t.id === 'nt' && s.ntPassage ? /*#__PURE__*/
        React.createElement("div", { className: "mcell__ntref" }, window.linkifyRefs ? window.linkifyRefs(s.ntPassage) : s.ntPassage) :
        null,
        has ? (window.truncateRich || truncate)(v, t.id === 'mainPoint' ? Infinity : 200) : /*#__PURE__*/React.createElement("span", null, "\u2014")
        ));

    })
    )
    )
    )
    ));

}

/* ─── MatrixViewPage ───────────────────────────── */
function MatrixViewPage({ sessions, themes }) {
  const tip = window.useTip('matrix');
  const studySessions = useMemoA(() => sessions.filter((s) => s.id !== 1 && !isReviewSession(s)), [sessions]);
  const [upToId, setUpToId] = useStateA(() => {const ss = sessions.filter((s) => s.id !== 1 && !isReviewSession(s));return ss.length ? ss[ss.length - 1].id : null;});
  const [activeTheme, setActiveTheme] = useStateA(null);
  const [pinnedTheme, setPinnedTheme] = useStateA(null);
  const [colW, setColW] = useStateA(180);
  const [fontScale, setFontScale] = useStateA(1);
  const [showTension, setShowTension] = useStateA(false);
  const MATRIX_ROWS = [
  { id: 'mainPoint', label: 'Main Point' },
  { id: 'kingdom', label: "God's Kingdom" },
  { id: 'salvation', label: "God's Salvation" },
  { id: 'promises', label: "God's Promises" },
  { id: 'nt', label: 'NT Fulfilment' }];
  const [visibleRows, setVisibleRows] = useStateA(() => ({ kingdom: true, salvation: true, promises: true, nt: true, mainPoint: true }));
  /* Rows: Main Point leads, then the three threads and NT Fulfilment (all
     rendered like ordinary cells) — filtered by the row checkboxes. Keeping NT
     Fulfilment last means the tension-reveal pill at the foot sits directly
     beneath it; the two tension themes are appended on demand via that pill. */
  const shownThemes = useMemoA(() => {
    const mainPointTheme = { id: 'mainPoint', key: 'mainPoint', label: 'Main Point', short: 'Main Point', glyph: '◆' };
    const base = [mainPointTheme].concat(themes.filter((t) => ['kingdom', 'salvation', 'promises', 'nt'].includes(t.id)));
    const filtered = base.filter((t) => visibleRows[t.id] !== false);
    const tension = themes.filter((t) => ['intention', 'reality'].includes(t.id));
    return showTension ? filtered.concat(tension) : filtered;
  }, [themes, showTension, visibleRows]);

  const displaySessions = useMemoA(
    () => upToId ? studySessions.filter((s) => s.id <= upToId) : [],
    [studySessions, upToId]
  );

  /* Linkify Bible references (incl. NT Fulfilment) once the grid is shown */
  useEffectA(() => {
    if (!upToId) return;
    const t = setTimeout(() => tagRefsNow('.matrix'), 220);
    return () => clearTimeout(t);
  }, [upToId, displaySessions, colW]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "bigpic-page matrix-page" },
    React.createElement("div", { className: "ot-tiprow" }, /*#__PURE__*/React.createElement(window.TipButton, { tip: tip })), /*#__PURE__*/
    React.createElement(PageHero, { img: window.OTImg("assets/img/gen1.webp", "medium"), eyebrow: "OT OVERVIEW · MATRIX", title: "The Matrix", sub: "Every theme against every session, point by point in one grid." }), /*#__PURE__*/
    React.createElement("div", { className: "bigpic-selector" }, /*#__PURE__*/
    React.createElement("label", { className: "bigpic-selector__label", htmlFor: "matrix-upto" }, "Show sessions up to:"

    ), /*#__PURE__*/
    React.createElement("select", { id: "matrix-upto", className: "bigpic-selector__select",
      value: upToId || '', onChange: (e) => setUpToId(e.target.value ? parseInt(e.target.value, 10) : null) }, /*#__PURE__*/
    React.createElement("option", { value: "" }, "\u2014 select a session \u2014"),
    studySessions.map((s) => /*#__PURE__*/
    React.createElement("option", { key: s.id, value: s.id }, "Session ", String(s.id).padStart(2, '0'), " \u2014 ", s.topic.split('\n')[0])
    )
    ), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "bigpic-selector__all",
      onClick: () => setUpToId(studySessions.length ? studySessions[studySessions.length - 1].id : null) }, "Show all sessions"

    ), /*#__PURE__*/
    React.createElement("p", { className: "bigpic-selector__hint" }, "(Strongly recommended to go through a study/recap first before seeing the full grid)")
    ), /*#__PURE__*/

    React.createElement("div", { className: "bigpic-legend" }, /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend__row" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__grid-icon", "aria-hidden": "true" }, window.OTIcon('matrix', 20)), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__text" }, "Each ", /*#__PURE__*/
    React.createElement("strong", null, "column"), " is ONE session \u2014 each ", /*#__PURE__*/React.createElement("strong", null, "row"), " is one thread. Every cell shows that session's point for that thread."
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "bigpic-legend__row" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-legend__star", "aria-hidden": "true" }, "\u2605"), /*#__PURE__*/
    React.createElement("span", { className: "bigpic-legend__text" }, "A ", /*#__PURE__*/
    React.createElement("strong", null, "star"), " marks the ", /*#__PURE__*/React.createElement("strong", null, "main focus"), " of that session. ", /*#__PURE__*/React.createElement("strong", null, "Click any theme name"), " (or a filled cell) to highlight that thread across all sessions."
    )
    )
    ),

    !upToId ? /*#__PURE__*/
    React.createElement("div", { className: "bigpic-placeholder" }, /*#__PURE__*/
    React.createElement("span", { className: "bigpic-placeholder__icon" }, window.OTIcon('matrix', 28)), /*#__PURE__*/
    React.createElement("p", null, "Please ", /*#__PURE__*/React.createElement("strong", null, "SELECT a session above"), " to see the thematic grid for the sessions covered so far.")
    ) : /*#__PURE__*/

    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "matrix-sizer" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__label" }, "Box width"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end" }, "Compact"), /*#__PURE__*/
    React.createElement("input", { className: "matrix-sizer__range", type: "range", min: "130", max: "320", step: "10",
      value: colW, onChange: (e) => setColW(parseInt(e.target.value, 10)),
      "aria-label": "Adjust matrix box width" }), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end" }, "Wide"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__hint" }, "First column stays pinned as you scroll \u2192")
    ), /*#__PURE__*/
    React.createElement("div", { className: "matrix-sizer" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__label" }, "Text size"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end", style: { fontSize: '11px' } }, "A"), /*#__PURE__*/
    React.createElement("input", { className: "matrix-sizer__range", type: "range", min: "80", max: "170", step: "5",
      value: Math.round(fontScale * 100), onChange: (e) => setFontScale(parseInt(e.target.value, 10) / 100),
      "aria-label": "Adjust matrix text size" }), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__end", style: { fontSize: '19px' } }, "A"), /*#__PURE__*/
    React.createElement("span", { className: "matrix-sizer__hint" }, "Scales all text in the grid")
    ), /*#__PURE__*/
    React.createElement("div", { className: "matrix-rowfilter" }, /*#__PURE__*/
    React.createElement("span", { className: "matrix-rowfilter__label" }, "Show rows:"),
    MATRIX_ROWS.map((r) => /*#__PURE__*/
    React.createElement("label", { key: r.id, className: "matrix-rowfilter__opt" }, /*#__PURE__*/
    React.createElement("input", { type: "checkbox", checked: visibleRows[r.id] !== false,
      onChange: (e) => setVisibleRows((v) => ({ ...v, [r.id]: e.target.checked })) }),
    r.label
    )
    )
    ), /*#__PURE__*/
    React.createElement(window.TipBubble, { tip: tip, point: "down" }), /*#__PURE__*/
    React.createElement(Matrix, {
      sessions: displaySessions,
      themes: shownThemes,
      colW: colW,
      fontScale: fontScale,
      onSelectSession: null,
      onPinTheme: (id) => setPinnedTheme(pinnedTheme === id ? null : id),
      activeTheme: activeTheme,
      pinnedTheme: pinnedTheme,
      selectedSession: null,
      ntReveal: /*#__PURE__*/React.createElement(TensionRevealToggle, { open: showTension, onToggle: () => setShowTension((v) => !v) }) }
    )
    )

    ));

}

/* ─── AppRecap ───────────────────────────────────────────────────────── */
function BigPictureAndThreadPage({ sessions, themes, onNavigate, onOpenSession }) {
  return (/*#__PURE__*/
    React.createElement("div", { className: "bigpic-and-thread-page" }, /*#__PURE__*/
    React.createElement("div", { id: "big-picture-section" }, /*#__PURE__*/
    React.createElement(BigPictureView, { sessions: sessions, themes: themes, onOpenSession: onOpenSession }), /*#__PURE__*/
    React.createElement("div", { className: "combined-recap-cta" }, /*#__PURE__*/
    React.createElement("p", { className: "combined-recap-cta__text" }, "Missed any of the sessions? Or want to visit them in detail?"), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => onNavigate('recap') }, "Click here to go to Recap Mode \u2192"

    )
    )
    ), /*#__PURE__*/
    window.ThreadDivider ? /*#__PURE__*/React.createElement(window.ThreadDivider, null) : null, /*#__PURE__*/
    React.createElement("div", { id: "thread-view-section", className: "combined-section--thread" }, /*#__PURE__*/
    React.createElement(ThreadViewPage, { sessions: sessions, themes: themes, onOpenSession: onOpenSession }), /*#__PURE__*/
    React.createElement("div", { className: "combined-recap-cta" }, /*#__PURE__*/
    React.createElement("p", { className: "combined-recap-cta__text" }, "Missed any of the sessions? Or want to visit them in detail?"), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => onNavigate('recap') }, "Click here to go to Recap Mode \u2192"

    )
    )
    )
    ));

}

/* ── Web address ⇄ screen ─────────────────────────────────────────────────
   #view=recap&s=6&m=study opens Session 6 in Study, #view=recap&journal=1 the
   journal, and no hash at all is Home. */
function readRoute() {
  const r = { view: 'home', session: null, journal: false, mode: null };
  let p;
  try {p = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));} catch (e) {return r;}
  const v = p.get('view');
  if (['intro', 'bigpicture', 'threadview', 'matrix', 'recap'].indexOf(v) === -1) return r;
  r.view = v === 'threadview' ? 'bigpicture' : v;
  if (v !== 'recap') return r;
  const m = p.get('m'), s = parseInt(p.get('s'), 10);
  if (m === 'meditate' || m === 'study') r.mode = m;
  if (s === 1) {r.view = 'intro';return r;}
  if ((window.OT_SESSIONS || []).some((x) => x.id === s)) {
    r.session = s;
    /* Links shared before December 2026 left the mode out when it was Study. */
    if (!r.mode) r.mode = 'study';
  } else if (p.get('journal')) r.journal = true;
  return r;
}
function routeToHash(r) {
  if (r.view === 'home') return '';
  if (r.view !== 'recap') return 'view=' + r.view;
  if (r.journal) return 'view=recap&journal=1';
  return 'view=recap' + (r.session ? '&s=' + r.session : '') + '&m=' + r.mode;
}
function routeTitle(r, sessions) {
  const app = 'OT Overview';
  if (r.view === 'home') return app + ' · Recap Edition';
  if (r.view === 'intro') return 'Introduction · ' + app;
  if (r.view === 'bigpicture') return 'Big Picture and Thread View · ' + app;
  if (r.view === 'matrix') return 'Matrix View · ' + app;
  if (r.journal) return 'My journal · ' + app;
  const mode = r.mode === 'study' ? 'Study' : 'Meditate';
  const s = r.session ? (sessions || []).find((x) => x.id === r.session) : null;
  if (!s) return mode + ': all sessions · ' + app;
  return 'Session ' + s.id + ': ' + String(s.topic || '').split('\n')[0] + (s.id === window.RECAP_REVIEW_ID ? '' : ' (' + mode + ')') + ' · ' + app;
}

/* Scroll positions, one per step in the browser's history. Kept for this tab
   only, so a reload or the Back button returns to the same spot. */
let placeCount = 0;
function newPlaceKey() {return Date.now().toString(36) + '-' + ++placeCount;}
function loadPlaces() {
  let at = {};
  try {at = JSON.parse(sessionStorage.getItem('OT_PLACES') || '{}') || {};} catch (e) {}
  return { at: at, list: 0, key: history.state && history.state.ot || newPlaceKey() };
}
function savePlaces(pl) {
  const keys = Object.keys(pl.at).slice(-60), at = {};
  keys.forEach((k) => {at[k] = pl.at[k];});
  try {sessionStorage.setItem('OT_PLACES', JSON.stringify(at));} catch (e) {}
}

function AppRecap() {
  const allSessions = window.OT_SESSIONS;                       // full set incl. Part 2 (sessions 13-22) — used by Home + Recap Mode
  const sessions = allSessions;  // every view now covers the whole OT; Session 12's review embed scopes its own copy to 1-12
  const themes = window.OT_THEMES;

  /* ── Where the member is ──────────────────────────────────────────────
     One object says what is on screen, and the web address always matches it:
       view     home · intro · bigpicture · matrix · recap
       session  the open session in Recap Mode, or null for the list
       journal  the journal is open
       mode     meditate · study
     Every move goes through go(), which adds a step the Back button can undo
     ('push') or updates the current step ('replace'). `y` is where to scroll
     to afterwards; null leaves the page where it is.                       */
  const [route, setRoute] = useStateA(() => {
    const r = readRoute();
    return { view: r.view, session: r.session, journal: r.journal,
      mode: r.mode || (window.getRecapMode ? window.getRecapMode() : 'meditate'), kind: 'replace', y: null, n: 0 };
  });
  const currentView = route.view, recapSession = route.session, recapMode = route.mode;
  const place = useRefA(null);
  if (!place.current) place.current = loadPlaces();

  const routeRef = useRefA(route);
  function setPlace(next) {routeRef.current = next;setRoute(next);}
  function go(patch, opts) {
    opts = opts || {};
    const pl = place.current, r = routeRef.current;
    const next = Object.assign({}, r, patch);
    const isList = (x) => x.view === 'recap' && !x.session && !x.journal;
    pl.at[pl.key] = window.scrollY;
    if (isList(r) && !isList(next)) pl.list = window.scrollY;
    /* Coming back to the list returns to the row you left from. */
    const backToList = isList(next) && !isList(r) && r.view === 'recap';
    setPlace(Object.assign(next, {
      kind: opts.kind || 'push',
      y: 'y' in opts ? opts.y : backToList ? pl.list : 0,
      from: r.session, n: r.n + 1 }));
  }
  /* Session 1 is the Introduction, which has its own page. */
  function openSession(id) {go(id === 1 ? { view: 'intro', session: null, journal: false } : { view: 'recap', session: id, journal: false });}
  /* Open a session, or the list when id is null, in a given mode. */
  function openIn(id, mode) {
    if (id === 1) {openSession(1);return;}
    const m = mode === 'study' || mode === 'meditate' ? mode : routeRef.current.mode;
    if (window.setRecapMode && m !== routeRef.current.mode) window.setRecapMode(m);
    go({ view: 'recap', session: id || null, journal: false, mode: m });
  }

  /* Back, Forward, or an address typed or pasted while the app is open. */
  useEffectA(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    function onPop(e) {
      const pl = place.current;
      pl.at[pl.key] = window.scrollY;
      const own = e.state && e.state.ot;       // a step this app recorded
      pl.key = own || newPlaceKey();
      const r = readRoute();
      const patch = { view: r.view, session: r.session, journal: r.journal };
      /* Back keeps the mode chosen last; a pasted link says which mode it wants. */
      if (!own && r.mode) patch.mode = r.mode;
      if (window.__OT_THREAD_LAST) window.__OT_THREAD = window.__OT_THREAD_LAST;
      setWelcomeOpen(false);
      const old = routeRef.current;
      setPlace(Object.assign({}, old, patch, { kind: 'replace', y: pl.at[pl.key] || 0, from: old.session, n: old.n + 1 }));
    }
    const save = () => {place.current.at[place.current.key] = window.scrollY;savePlaces(place.current);};
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', save);
    return () => {window.removeEventListener('popstate', onPop);window.removeEventListener('pagehide', save);};
  }, []);

  /* Keep the address, the tab title, the scroll position and the focus in step. */
  useLayoutEffectA(() => {
    const pl = place.current;
    const hash = routeToHash(route);
    if (hash !== window.location.hash.replace(/^#/, '') || !(history.state && history.state.ot)) {
      if (route.kind === 'push') pl.key = newPlaceKey();
      const url = hash ? '#' + hash : window.location.pathname + window.location.search;
      try {history[route.kind === 'push' ? 'pushState' : 'replaceState']({ ot: pl.key }, '', url);} catch (_) {}
    }
    document.title = routeTitle(route, allSessions);
    if (window.OT_closePassage) window.OT_closePassage();
    const y = route.n === 0 ? pl.at[pl.key] : route.y;
    if (y != null) {
      window.scrollTo({ top: y, behavior: 'instant' });
      if (y > 0) requestAnimationFrame(() => {if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });});
    }
    /* The button that was pressed is often gone now. Rather than lose the place
       for keyboard and screen-reader users, move focus to the new screen. */
    const at = document.activeElement;
    if (route.n > 0 && (!at || at === document.body || at.id === 'ot-main')) {
      const row = route.from && !route.session ? document.querySelector('[data-session="' + route.from + '"]') : null;
      const el = row || document.getElementById('ot-main');
      if (el) {
        if (!row) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    }
    /* Remember where the member is, for the main button on Home. Reading the
       Introduction counts only until they have opened a session. */
    const last = route.view === 'recap' ? route.session : route.view === 'intro' ? 1 : null;
    if (last) {
      try {
        if (last !== 1 || !localStorage.getItem('OT_LAST_v1')) localStorage.setItem('OT_LAST_v1', JSON.stringify({ sessionId: last, mode: last === 1 ? undefined : route.mode, ts: Date.now() }));
      } catch (e) {}
    }
  }, [route]);

  /* First-visit welcome. Suppressed once answered or closed, and for anyone who
     has been here before: saved answers, an opened session, or the old tour. */
  const [welcomeOpen, setWelcomeOpen] = useStateA(() => {
    try {
      if (localStorage.getItem('OT_WELCOME_SEEN_v1')) return false;
      let returning = !!(localStorage.getItem('OT_LAST_v1') || localStorage.getItem('OT_TOUR_SEEN_v5'));
      for (let i = 0; i < localStorage.length && !returning; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('OT_RECAP_v1_') === 0 || k.indexOf('OT_RECAP_MED_v1_') === 0) returning = true;
      }
      if (returning) {localStorage.setItem('OT_WELCOME_SEEN_v1', '1');return false;}
      return true;
    } catch (e) {return false;}
  });

  function closeWelcome() {
    try {localStorage.setItem('OT_WELCOME_SEEN_v1', '1');} catch (e) {}
    setWelcomeOpen(false);
  }
  function chooseWay(id) {
    closeWelcome();
    if (id === 'isNew') openSession(1);else
    openIn(null, id === 'missed' ? 'study' : 'meditate');
  }
  function navigateTo(dest, scrollId) {
    if (dest === 'threadview' && !scrollId) scrollId = 'thread-view-section';
    go({ view: dest === 'threadview' ? 'bigpicture' : dest, session: null, journal: false });
    if (scrollId) {
      const tryScroll = (n) => {
        const el = document.getElementById(scrollId);
        if (el) {el.scrollIntoView({ behavior: 'smooth' });} else
        if (n > 0) {setTimeout(() => tryScroll(n - 1), 160);}
      };
      setTimeout(() => tryScroll(6), 220);
    }
  }
  function goHome() {navigateTo('home');}

  /* RefTagger for non-recap views */
  useEffectA(() => {
    if (currentView === 'recap') return;
    const t = setTimeout(() => tagRefsNow(), 280);
    return () => clearTimeout(t);
  }, [currentView]);

  const SideNav = window.SideNav;
  const RecapMode = window.RecapMode;

  const chrome = SideNav ? /*#__PURE__*/React.createElement(SideNav, { key: "chrome", currentView: currentView, onNavigate: navigateTo }) : null;

  if (currentView === 'home') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(HomeScreen, { sessions: allSessions, onNavigate: navigateTo, onOpenList: (m) => openIn(null, m), onOpenAt: openIn, onOpenJournal: () => go({ view: 'recap', session: null, journal: true }) }),
    welcomeOpen ? /*#__PURE__*/React.createElement(HomeWelcome, { onChoose: chooseWay, onDismiss: closeWelcome }) : null,
    chrome);
  }
  if (currentView === 'recap') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, RecapMode ? /*#__PURE__*/React.createElement(RecapMode, { sessions: allSessions, themes: themes, onExit: goHome,
      sessionId: recapSession, mode: recapMode, journalOpen: route.journal,
      onOpenSession: openSession,
      onOpenList: () => go({ view: 'recap', session: null, journal: false }),
      onOpenJournal: () => go({ view: 'recap', session: null, journal: true }),
      onModeChange: (m) => go({ mode: m }, { kind: 'replace', y: null }) }) : /*#__PURE__*/React.createElement("p", null, "Loading\u2026"), chrome);
  }

  const LABELS = { intro: 'Introduction', bigpicture: 'Big Picture & Thread View', matrix: 'Matrix View' };
  const backBar = /*#__PURE__*/
  React.createElement("div", { className: "home-back-bar" }, /*#__PURE__*/
  React.createElement("button", { className: "rc-btn rc-btn--ghost home-back-bar__btn", onClick: goHome }, "\u2190 home"), /*#__PURE__*/
  React.createElement("span", { className: "home-back-bar__crumb" }, "OT OVERVIEW \xB7 ", (LABELS[currentView] || '').toUpperCase())
  );


  if (currentView === 'intro') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("main", { className: "shell", id: "ot-main" }, backBar, /*#__PURE__*/React.createElement(IntroductionPage, { sessions: sessions, themes: themes, onNavigate: navigateTo, onStart: (id) => openIn(id, window.getFirstMode()) })), chrome);
  }
  if (currentView === 'bigpicture') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("main", { className: "shell", id: "ot-main" }, backBar, /*#__PURE__*/React.createElement(BigPictureAndThreadPage, { sessions: allSessions, themes: themes, onNavigate: navigateTo, onOpenSession: openSession })), chrome);
  }
  if (currentView === 'matrix') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("main", { className: "shell", id: "ot-main" }, backBar, /*#__PURE__*/React.createElement(MatrixViewPage, { sessions: allSessions, themes: themes })), chrome);
  }
  return null;
}

ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(AppRecap, null));