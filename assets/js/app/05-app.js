const { useState: useStateA, useMemo: useMemoA, useEffect: useEffectA, useLayoutEffect: useLayoutEffectA, useRef: useRefA } = React;

/* ── Small inline illustrations for each view (used on the Home cards and at the
   bottom of the Introduction). Neutral strokes use currentColor so they read on
   both the dark intro boxes and the light home cards; thread accents are fixed. */
const VIEW_ILLUS = {
  intro: `<svg viewBox="0 0 220 112" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="180" cy="56" r="22" fill="#4a7c3f" fill-opacity="0.10"/><path d="M28 40 C 88 40, 124 56, 160 56" stroke="#b7873b" stroke-width="4" stroke-linecap="round"/><path d="M28 56 L 160 56" stroke="#c2451e" stroke-width="4" stroke-linecap="round"/><path d="M28 72 C 88 72, 124 56, 160 56" stroke="#3e6b4f" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="40" r="4.5" fill="#b7873b"/><circle cx="28" cy="56" r="4.5" fill="#c2451e"/><circle cx="28" cy="72" r="4.5" fill="#3e6b4f"/><g stroke="#4a7c3f" stroke-width="5" stroke-linecap="round"><line x1="180" y1="40" x2="180" y2="78"/><line x1="167" y1="52" x2="193" y2="52"/></g></svg>`,
  recap: `<svg viewBox="0 0 220 112" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="40" y="12" width="140" height="88" rx="9" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.30"/><rect x="40" y="12" width="140" height="20" rx="9" fill="#b7873b"/><rect x="40" y="25" width="140" height="7" fill="#b7873b"/><rect x="50" y="18" width="52" height="7" rx="3.5" fill="#ffffff" fill-opacity="0.92"/><rect x="52" y="45" width="84" height="7" rx="3.5" fill="currentColor" fill-opacity="0.55"/><rect x="52" y="60" width="112" height="5" rx="2.5" fill="currentColor" fill-opacity="0.26"/><rect x="52" y="71" width="104" height="5" rx="2.5" fill="currentColor" fill-opacity="0.26"/><rect x="52" y="82" width="60" height="5" rx="2.5" fill="currentColor" fill-opacity="0.26"/><circle cx="160" cy="80" r="12" stroke="currentColor" stroke-opacity="0.16" stroke-width="4"/><circle cx="160" cy="80" r="12" stroke="#4a7c3f" stroke-width="4" stroke-linecap="round" stroke-dasharray="54 30" transform="rotate(-90 160 80)"/></svg>`,
  bigpicture: `<svg viewBox="0 0 220 112" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" stroke-opacity="0.12"><line x1="46" y1="20" x2="46" y2="96"/><line x1="92" y1="20" x2="92" y2="96"/><line x1="138" y1="20" x2="138" y2="96"/><line x1="184" y1="20" x2="184" y2="96"/></g><polyline points="46,36 92,36 138,36 184,36" stroke="#b7873b" stroke-width="4" stroke-linecap="round"/><polyline points="46,58 92,58 138,58 184,58" stroke="#c2451e" stroke-width="4" stroke-linecap="round"/><polyline points="46,80 92,80 138,80 184,80" stroke="#3e6b4f" stroke-width="4" stroke-linecap="round"/><g>${[36,58,80].map(function(y){return [46,92,138,184].map(function(x){var c=y===36?'#b7873b':y===58?'#c2451e':'#3e6b4f';return '<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+c+'"/>';}).join('');}).join('')}</g></svg>`,
  thread: `<svg viewBox="0 0 220 112" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><line x1="26" y1="22" x2="26" y2="96" stroke="#c2451e" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="34" r="5" fill="#c2451e"/><circle cx="26" cy="59" r="5" fill="#c2451e"/><circle cx="26" cy="84" r="5" fill="#c2451e"/><text x="42" y="42" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#c2451e">The thread of Salvation</text><text x="42" y="66" font-family="Georgia,serif" font-size="10" letter-spacing="1" fill="currentColor" fill-opacity="0.55">SUB-THREAD</text><text x="42" y="82" font-family="Georgia,serif" font-size="12.5" font-weight="600" fill="currentColor" fill-opacity="0.85">Saved through one Man</text></svg>`,
  matrix: `<svg viewBox="0 0 220 112" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><rect x="34" y="18" width="152" height="19.5" fill="#b7873b" fill-opacity="0.92"/><g fill="#ffffff" fill-opacity="0.85"><rect x="42" y="25" width="18" height="5" rx="2.5"/><rect x="80" y="25" width="18" height="5" rx="2.5"/><rect x="118" y="25" width="18" height="5" rx="2.5"/><rect x="156" y="25" width="18" height="5" rx="2.5"/></g><g fill="none" stroke="currentColor" stroke-opacity="0.28"><rect x="34" y="18" width="152" height="78"/><line x1="72" y1="18" x2="72" y2="96"/><line x1="110" y1="18" x2="110" y2="96"/><line x1="148" y1="18" x2="148" y2="96"/><line x1="34" y1="37.5" x2="186" y2="37.5"/><line x1="34" y1="57" x2="186" y2="57"/><line x1="34" y1="76.5" x2="186" y2="76.5"/></g><g fill="currentColor" fill-opacity="0.42"><rect x="42" y="44" width="22" height="5" rx="2.5"/><rect x="80" y="44" width="22" height="5" rx="2.5"/><rect x="118" y="63" width="22" height="5" rx="2.5"/><rect x="42" y="83" width="22" height="5" rx="2.5"/><rect x="118" y="83" width="18" height="5" rx="2.5"/></g><text x="156" y="51" font-size="13" fill="#c2451e">★</text><text x="156" y="70" font-size="13" fill="#4a7c3f">★</text></svg>`
};
function ViewIllus({ name }) {
  return /*#__PURE__*/React.createElement("div", { className: "view-illus", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: VIEW_ILLUS[name] || "" } });
}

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

/* ─── First-visit welcome — intent picker ────────────────────────────── */
/* Drives the welcome card the member sees on arrival (and can re-open any
   time from the home "Welcome" button). */
const HOME_INTENTS = [
{ id: 'tour', glyph: "?",
  label: "Show me around first",
  desc: "A one-minute guided tour of everything on the site." },
{ id: 'intro', glyph: "✝",
  label: "I'm new — where do I start?",
  desc: "Read the Introduction — the three threads and the one big idea." },
{ id: 'reflect', glyph: "↻",
  label: "I want to reflect session-by-session",
  desc: "Reflect, Meditate or study a session in detail in Recap Mode." },
{ id: 'bigpicture', glyph: "⊞",
  label: "Show me how it all fits together",
  desc: "See the Big Picture, Thread and Matrix views across every session." }];


function HomeWelcome({ onChoose, onDismiss }) {
  const ref = window.useDialog(true, onDismiss);
  return (/*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "welcome-scrim", onClick: onDismiss, "aria-hidden": "true" }), /*#__PURE__*/
    React.createElement("div", { className: "welcome-card", ref: ref, role: "dialog", "aria-modal": "true", "aria-label": "Welcome to the OT Overview" }, /*#__PURE__*/
    React.createElement("span", { className: "welcome-card__glyph", "aria-hidden": "true" }, "✝"), /*#__PURE__*/
    React.createElement("p", { className: "welcome-card__eyebrow" }, "WELCOME"), /*#__PURE__*/
    React.createElement("h2", { className: "welcome-card__title" }, "Welcome to the OT Overview"), /*#__PURE__*/
    React.createElement("p", { className: "welcome-card__sub" }, "What brings you here today?"), /*#__PURE__*/
    React.createElement("div", { className: "welcome-card__opts" },
    HOME_INTENTS.map((it) => /*#__PURE__*/
    React.createElement("button", { key: it.id, className: "welcome-opt", onClick: () => onChoose(it.id) }, /*#__PURE__*/
    React.createElement("span", { className: "welcome-opt__glyph", "aria-hidden": "true" }, it.glyph), /*#__PURE__*/
    React.createElement("span", { className: "welcome-opt__text" }, /*#__PURE__*/
    React.createElement("span", { className: "welcome-opt__label" }, it.label), /*#__PURE__*/
    React.createElement("span", { className: "welcome-opt__desc" }, it.desc)
    ), /*#__PURE__*/
    React.createElement("span", { className: "welcome-opt__arrow", "aria-hidden": "true" }, "→")
    ))
    ), /*#__PURE__*/
    React.createElement("button", { className: "welcome-skip", onClick: onDismiss }, "Just let me look around →")
    )
    ));

}

/* ─── Home: Big Picture / Thread / Matrix cards (Page B mockup) ───────── */
function HomeViewCard({ icon, title, sub, cta, label, onClick, children }) {
  return (/*#__PURE__*/
    React.createElement("button", { className: "home-views__card", onClick: onClick, "aria-label": label }, /*#__PURE__*/
    React.createElement("span", { className: "home-views__head" }, /*#__PURE__*/
    React.createElement("span", { className: "home-views__icon", "aria-hidden": "true" }, window.OTIcon(icon, 15)), /*#__PURE__*/
    React.createElement("span", { className: "home-views__titles" }, /*#__PURE__*/
    React.createElement("span", { className: "home-views__title" }, title), /*#__PURE__*/
    React.createElement("span", { className: "home-views__sub" }, sub))
    ), /*#__PURE__*/
    React.createElement("span", { className: "home-views__preview", "aria-hidden": "true" }, children), /*#__PURE__*/
    React.createElement("span", { className: "home-views__cta", "aria-hidden": "true" }, cta, " \u2192")
    ));
}

/* Real dots from the session data: filled = main thread, ring = thread present. */
function HomeDotPreview({ sessions, themes }) {
  const hasContent = window.hasContent, isPrimary = window.isPrimary;
  const T = ['kingdom', 'salvation', 'promises'].map((id) => (themes || []).find((t) => t.id === id)).filter(Boolean);
  const list = (sessions || []).filter((s) => s.id >= 2 && !isReviewSession(s));
  if (!T.length || !list.length || !hasContent || !isPrimary) return null;
  return (/*#__PURE__*/
    React.createElement("span", { className: "home-dots", style: { gridTemplateColumns: 'repeat(' + list.length + ', 1fr)' } },
    T.map((t) => list.map((s) => {
      const on = hasContent(s, t), prim = on && isPrimary(s, t);
      return React.createElement("span", { key: t.id + s.id, className: "home-dots__d" + (prim ? " is-main" : on ? " is-on" : ""), style: { '--dc': 'var(--c-' + t.id + ')' } });
    }))
    ));
}

function HomeMatrixPreview() {
  const tint = ['', '', 'k', '', 's', '', 's', '', '', 'p', '', '', '', 'p', '', '', 'k', ''];
  return (/*#__PURE__*/
    React.createElement("span", { className: "home-mx" },
    tint.map((c, i) => React.createElement("span", { key: i, className: "home-mx__c" + (c ? " home-mx__c--" + c : "") }))
    ));
}

/* ─── HomeScreen v2 ──────────────────────────────────────────────────── */
function HomeScreen({ sessions, themes, onNavigate, onContinue, onOpenJournal, onOpenWelcome, coachmark }) {
  let __last = null;
  try {const r = localStorage.getItem('OT_LAST_v1');if (r) __last = JSON.parse(r);} catch (e) {}
  const lastSession = __last && __last.sessionId ? (sessions || []).find((s) => s.id === __last.sessionId) : null;
  const PassageRef = window.PassageRef;
  let journalCount = 0;
  try {
    (window.collectJournal ? window.collectJournal(sessions) : []).forEach((r) => r.groups.forEach((g) => {journalCount += g[1].length;}));
  } catch (e) {journalCount = 0;}
  return (/*#__PURE__*/
    React.createElement("main", { className: "home-screen", id: "ot-main" }, /*#__PURE__*/
    React.createElement("header", { className: "home-screen__header hb-header" }, /*#__PURE__*/
    React.createElement("div", { className: "home-screen__masthead hb-hero" }, /*#__PURE__*/
    React.createElement("p", { className: "hb-hero__eyebrow" }, "OT Overview \u00B7 Recap edition"), /*#__PURE__*/
    React.createElement("h1", { className: "hb-hero__title" }, "God\u2019s Kingdom, Salvation and Promises ", /*#__PURE__*/React.createElement("em", null, "fulfilled in Jesus")), /*#__PURE__*/
    React.createElement("p", { className: "hb-hero__sub" }, "Three threads woven from Genesis to the return from exile."), /*#__PURE__*/
    React.createElement("ul", { className: "hb-chips", "aria-label": "The three threads" },
    [['kingdom', 'Kingdom', 'M3.5 14.5h13M4 14.5L3 6.5l4 3 3-5 3 5 4-3-1 8'], ['salvation', 'Salvation', 'M10 3v14M5.5 7.5h9'], ['promises', 'Promises', 'M3 15a7 7 0 0 1 14 0M6.5 15a3.5 3.5 0 0 1 7 0']].map(([id, label, d]) => /*#__PURE__*/
    React.createElement("li", { key: id, className: "hb-chip" }, /*#__PURE__*/
    React.createElement("svg", { width: 15, height: 15, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", focusable: "false" }, /*#__PURE__*/
    React.createElement("path", { d: d, stroke: 'var(--c-' + id + ')', strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })), label))
    ), /*#__PURE__*/
    React.createElement("p", { className: "hb-hero__new" }, /*#__PURE__*/
    React.createElement("span", { className: "hb-hero__new-dot", "aria-hidden": "true" }), "New \u00B7 Sessions 13\u201322, Judges \u2192 the Return")
    ), /*#__PURE__*/
    React.createElement("button", { className: "home-welcome-btn", onClick: () => onOpenWelcome && onOpenWelcome() }, "Welcome \u2014 start here", /*#__PURE__*/
    React.createElement("span", { className: "home-welcome-btn__icon", "aria-hidden": "true" }, window.OTIcon('arrow'))
    ), /*#__PURE__*/
    React.createElement("figure", { className: "hb-verse" }, /*#__PURE__*/
    React.createElement("svg", { width: 18, height: 18, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", focusable: "false" }, /*#__PURE__*/
    React.createElement("path", { d: "M10 3v14M5.5 7.5h9", stroke: "var(--c-promises)", strokeWidth: 1.5, strokeLinecap: "round" })), /*#__PURE__*/
    React.createElement("blockquote", { className: "hb-verse__text" }, "Why study the OT? ", /*#__PURE__*/React.createElement("span", null, "To know Jesus.")), /*#__PURE__*/
    React.createElement("figcaption", { className: "hb-verse__cite" }, PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: "John 5:39" }) : "John 5:39"), /*#__PURE__*/
    React.createElement("span", { className: "hb-verse__lines", "aria-hidden": "true" }, /*#__PURE__*/
    React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null))
    )
    ),

    lastSession && onContinue ? /*#__PURE__*/
    React.createElement("button", { className: "home-continue", onClick: () => onContinue(lastSession.id) }, /*#__PURE__*/
    React.createElement("span", { className: "home-continue__icon", "aria-hidden": "true" }, window.OTIcon('play', 16)), /*#__PURE__*/
    React.createElement("span", { className: "home-continue__body" }, /*#__PURE__*/
    React.createElement("span", { className: "home-continue__label" }, "Continue where you left off"), /*#__PURE__*/
    React.createElement("span", { className: "home-continue__sub" },
    'S' + String(lastSession.id).padStart(2, '0') + ' · ' + (lastSession.book || '') + ' ' + (lastSession.chapter || '') + (lastSession.topic ? ' — ' + lastSession.topic : '')
    )
    ), /*#__PURE__*/
    React.createElement("span", { className: "home-continue__cta" }, "resume \u2192")
    ) :
    null, /*#__PURE__*/

    React.createElement("div", { className: "home-screen__layout" }, /*#__PURE__*/

    React.createElement("nav", { className: "hb-path", "aria-label": "A simple way through" },
    [['1', 'Foundations', 'M10 3v14M5.5 7.5h9', () => onNavigate('intro')], ['2', 'Session by session', null, () => onNavigate('recap')], ['3', 'The big picture', null, () => onNavigate('bigpicture')]].map(([n, label, d, go]) => /*#__PURE__*/
    React.createElement("button", { key: n, className: "hb-path__step", onClick: go, "aria-label": "Step " + n + ": " + label }, /*#__PURE__*/
    React.createElement("span", { className: "hb-path__ic", "aria-hidden": "true" },
    n === '1' ? /*#__PURE__*/React.createElement("svg", { width: 18, height: 18, viewBox: "0 0 20 20", fill: "none", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: d, stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" })) :
    window.OTIcon(n === '2' ? 'recap' : 'grid', 18), /*#__PURE__*/
    React.createElement("span", { className: "hb-path__n" }, n)), /*#__PURE__*/
    React.createElement("span", { className: "hb-path__label", "aria-hidden": "true" }, label)))
    ), /*#__PURE__*/

    React.createElement("button", { className: "home-card home-card--intro-hero hb-card" + (coachmark ? " is-coachmark" : ""), onClick: () => onNavigate('intro') }, /*#__PURE__*/
    React.createElement("span", { className: "hb-card__top" }, /*#__PURE__*/
    React.createElement("span", { className: "home-card__start-tag" + (coachmark ? " is-coachmark" : "") }, "New? Start here"), /*#__PURE__*/
    React.createElement("span", { className: "hb-card__num", "aria-hidden": "true" }, "01")), /*#__PURE__*/
    React.createElement(ViewIllus, { name: "intro" }), /*#__PURE__*/
    React.createElement("span", { className: "home-card__title" }, "Introduction \u2014 Why read the OT?"), /*#__PURE__*/
    React.createElement("p", { className: "home-card__desc" }, "The three big threads, and the one big idea."), /*#__PURE__*/
    React.createElement("span", { className: "home-card__cta" }, "Read the foundations \u2192")
    ), /*#__PURE__*/

    React.createElement("button", { className: "home-card home-card--featured hb-card", onClick: () => onNavigate('recap') }, /*#__PURE__*/
    React.createElement("span", { className: "hb-card__top" }, /*#__PURE__*/
    React.createElement("span", { className: "hb-card__ic", "aria-hidden": "true" }, window.OTIcon('recap', 18)), /*#__PURE__*/
    React.createElement("span", { className: "hb-modes", "aria-hidden": "true" }, /*#__PURE__*/
    React.createElement("span", { className: "hb-mode" }, window.OTIcon('leaf', 13), "Meditate"), /*#__PURE__*/
    React.createElement("span", { className: "hb-mode" }, window.OTIcon('book', 13), "Study"))), /*#__PURE__*/
    React.createElement("span", { className: "home-card__title" }, "Recap Mode"), /*#__PURE__*/
    React.createElement("p", { className: "home-card__desc" }, "Reflect, meditate and study \u2014 session by session."), /*#__PURE__*/
    React.createElement("span", { className: "hb-thumbs", "aria-hidden": "true" },
    ['gen1', 'gen3', 'gen6', 'gen12'].map((k) => /*#__PURE__*/React.createElement("span", { key: k, className: "hb-thumb", style: { backgroundImage: 'url("' + window.OTImg('assets/img/' + k + '.webp', 'small') + '")' } }))), /*#__PURE__*/
    React.createElement("span", { className: "home-card__cta" }, "Start recapping \u2192")
    ), /*#__PURE__*/


    React.createElement("div", { className: "home-screen__section-head", id: "home-explore" }, /*#__PURE__*/
    React.createElement("h2", { className: "home-screen__section-title" }, "The Big Picture"), /*#__PURE__*/
    React.createElement("p", { className: "home-screen__section-sub home-screen__section-sub--italic" }, "After each session \u2014 see where it fits.")
    ), /*#__PURE__*/

    React.createElement("div", { className: "home-screen__pair home-screen__pair--trio home-views" },
    React.createElement(HomeViewCard, { icon: 'grid', title: "Big Picture view", sub: "Every session and thread, at a glance", cta: "Explore the map",
      label: "Big Picture view \u2014 see the big threads and NT fulfilment across every session",
      onClick: () => onNavigate('bigpicture') },
      React.createElement(HomeDotPreview, { sessions: sessions, themes: themes })), /*#__PURE__*/
    React.createElement(HomeViewCard, { icon: 'threads', title: "Thread view", sub: "Follow one thread across the sessions", cta: "Explore threads",
      label: "Thread view \u2014 pick a thread and follow it across the sessions",
      onClick: () => onNavigate('threadview', 'thread-view-section') },
      React.createElement("span", { className: "home-views__thread" }, /*#__PURE__*/
      React.createElement("span", { className: "home-views__thread-name" }, "The thread of Salvation"), /*#__PURE__*/
      React.createElement("span", { className: "home-views__thread-sub" }, "Saved through one Man"))), /*#__PURE__*/
    React.createElement(HomeViewCard, { icon: 'matrix', title: "Matrix view", sub: "Every theme against every session", cta: "Scan the grid",
      label: "Matrix view \u2014 every theme against every session in one grid",
      onClick: () => onNavigate('matrix') },
      React.createElement(HomeMatrixPreview, null))
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "home-journal" }, /*#__PURE__*/
    React.createElement("button", { className: "home-journal__pill", onClick: () => onOpenJournal && onOpenJournal(), "aria-label": "My journal \u2014 see and manage what you have written" + (journalCount ? " (" + journalCount + " entries)" : "") }, /*#__PURE__*/
    React.createElement("span", { className: "home-journal__icon", "aria-hidden": "true" }, window.OTIcon('pen')), /*#__PURE__*/
    React.createElement("span", { className: "home-journal__label" }, "My journal"),
    journalCount ? /*#__PURE__*/React.createElement("span", { className: "home-journal__count", "aria-hidden": "true" }, "\u00B7 " + journalCount + (journalCount === 1 ? " entry" : " entries")) : null
    )
    ), /*#__PURE__*/

    React.createElement("footer", { className: "home-screen__foot" }, "The purpose of the OT is to know Jesus (see John 5:39\u201340, 46).", /*#__PURE__*/

    React.createElement("span", { className: "home-screen__esv" }, "Scripture quotations are from the ESV\xAE Bible (The Holy Bible, English Standard Version\xAE), \xA9 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.")
    )
    ));

}

/* ─── SubthemeReveal — click-to-reveal sub-thread box ────────────────── */
function SubthemeReveal({ title, hint, children }) {
  const [open, setOpen] = useStateA(false);
  return (/*#__PURE__*/
    React.createElement("div", { className: "overview-subtheme-reveal" + (open ? " is-open" : "") }, /*#__PURE__*/
    React.createElement("button", { className: "overview-subtheme-reveal__head", onClick: () => setOpen((v) => !v), "aria-expanded": open }, /*#__PURE__*/
    React.createElement("span", { className: "overview-subtheme-reveal__arrow" }, open ? "▾" : "▸"), /*#__PURE__*/
    React.createElement("span", { className: "overview-subtheme-reveal__title" }, title),
    !open ? /*#__PURE__*/React.createElement("span", { className: "overview-subtheme-reveal__cta" }, hint || "click to reveal") : null
    ),
    open ? /*#__PURE__*/React.createElement("div", { className: "overview-subtheme-reveal__body" }, children) : null
    ));

}

/* ─── IntroductionPage ───────────────────────────────────────────────── */

/* ─── IntroTensionPanel ─────────────────────────────────────────────── */
function IntroTensionPanel({ themes }) {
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
    React.createElement("p", { className: "intro-tension__desc" }, "Again and again, who God is and what He intends meets what we actually are. A few examples \u2014 then the questions they raise, and how Christ answers them.",
    " ", /*#__PURE__*/
    React.createElement("em", null, "(Open ", /*#__PURE__*/React.createElement("strong", null, "The Big Picture \u2192 Tension view"), " to see this for every session.)")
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

function IntroductionPage({ sessions, themes, onNavigate }) {
  const PassageRef = window.PassageRef;
  const CountUp = window.CountUp;
  const overviewSession = sessions.find((s) => s.id === 1);
  const studySessions = sessions.filter((s) => s.id !== 1);
  const themeCounts = useMemoA(() => {
    const map = {};
    for (const t of themes) map[t.id] = studySessions.filter((s) => (s[t.key] || '').trim().length > 0).length;
    return map;
  }, [studySessions, themes]);

  /* Linkify Bible references in the Introduction */
  useEffectA(() => {
    const t = setTimeout(() => tagRefsNow('.intro-bg'), 220);
    return () => clearTimeout(t);
  }, []);

  return (/*#__PURE__*/
    React.createElement("div", { className: "intro-bg" },
    window.HelpTourButton ? /*#__PURE__*/React.createElement(window.HelpTourButton, { tour: "intro" }) : null, /*#__PURE__*/

    React.createElement("header", { className: "hero" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("p", { className: "hero__eyebrow" }, /*#__PURE__*/
    React.createElement("span", { className: "dot" }), "OT OVERVIEW ", /*#__PURE__*/
    React.createElement("span", { className: "dot", style: { opacity: 0.2 } }), " SIMPLIFIED FOR RECAP ", /*#__PURE__*/React.createElement("span", { className: "dot", style: { opacity: 0.2 } }), " 22 SESSIONS THROUGH THE OLD TESTAMENT"
    ), /*#__PURE__*/
    React.createElement("h1", null, "OT Overview \u2014 God's Kingdom, Salvation and Promises ", /*#__PURE__*/React.createElement("em", null, "fulfilled in Jesus")), /*#__PURE__*/
    React.createElement("p", { className: "hero__sub" }, "Across the Old Testament, from Genesis to the return from exile, three great threads \u2014 ", /*#__PURE__*/
    React.createElement("b", null, "God's Kingdom"), ", ", /*#__PURE__*/React.createElement("b", null, "God's Salvation"), ", and ", /*#__PURE__*/React.createElement("b", null, "God's Promises"), " \u2014 weave a single story that finds its fulfilment in ", /*#__PURE__*/React.createElement("b", null, "Jesus"), "."
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "hero__legend" }, /*#__PURE__*/
    React.createElement("h4", null, "The Threads"),
    (() => {
      const renderChip = (t) => /*#__PURE__*/
      React.createElement("span", { key: t.id, className: "theme-chip", style: { '--swatch': `var(--c-${t.id})` } }, /*#__PURE__*/
      React.createElement("span", { className: "theme-chip__sw" }), /*#__PURE__*/
      React.createElement("span", { className: "theme-chip__name" }, t.label), /*#__PURE__*/
      React.createElement("span", { className: "theme-chip__count" }, /*#__PURE__*/React.createElement(CountUp, { to: themeCounts[t.id] || 0 }), "/", studySessions.length)
      );

      const pick = (ids) => themes.filter((t) => ids.includes(t.id));
      return (/*#__PURE__*/
        React.createElement(React.Fragment, null, /*#__PURE__*/
        React.createElement("div", { className: "legend-group" }, /*#__PURE__*/
        React.createElement("span", { className: "legend-group__label" }, "Three great threads"), /*#__PURE__*/
        React.createElement("div", { className: "theme-chips" }, pick(['kingdom', 'salvation', 'promises']).map(renderChip))
        ), /*#__PURE__*/
        React.createElement("div", { className: "legend-group" }, /*#__PURE__*/
        React.createElement("span", { className: "legend-group__label" }, "The tension"), /*#__PURE__*/
        React.createElement("div", { className: "theme-chips" }, pick(['intention', 'reality']).map(renderChip))
        ), /*#__PURE__*/
        React.createElement("div", { className: "legend-group" }, /*#__PURE__*/
        React.createElement("span", { className: "legend-group__label" }, "Answered in Christ"), /*#__PURE__*/
        React.createElement("div", { className: "theme-chips" }, pick(['nt']).map(renderChip))
        )
        ));

    })()
    )
    ), /*#__PURE__*/


    React.createElement("section", { className: "christ-anchor", "aria-label": "Reading the Old Testament through Christ" }, /*#__PURE__*/
    React.createElement("div", { className: "christ-anchor__rail", "aria-hidden": "true" }), /*#__PURE__*/
    React.createElement("div", { className: "christ-anchor__inner" }, /*#__PURE__*/
    React.createElement("div", { className: "christ-anchor__eyebrow" }, /*#__PURE__*/
    React.createElement("span", { className: "christ-anchor__glyph" }, "\u271D"), "THE LENS \xB7 ASK OF EVERY PASSAGE"
    ), /*#__PURE__*/
    React.createElement("h2", { className: "christ-anchor__q" }, "What does this tell me ", /*#__PURE__*/React.createElement("em", null, "about Jesus?")), /*#__PURE__*/
    React.createElement("blockquote", { className: "christ-anchor__quote" }, /*#__PURE__*/
    React.createElement("span", { className: "christ-anchor__quote-mark", "aria-hidden": "true" }, "\u201C"), "You search the Scriptures because you think that in them you have eternal life; and it is they that bear witness about me.", /*#__PURE__*/

    React.createElement("cite", null, "\u2014 John 5:39")
    ), /*#__PURE__*/
    React.createElement("p", { className: "christ-anchor__note" }, "Every session below is read with this question in view. Watch for the",
    ' ', /*#__PURE__*/
    React.createElement("span", { className: "christ-anchor__nt-pill" }, /*#__PURE__*/React.createElement("span", { className: "christ-anchor__nt-glyph" }, "\u271D"), " NT Fulfilment"), ' ', "panels \u2014 they trace how each passage bears witness about Him."

    )
    )
    ),


    overviewSession ? /*#__PURE__*/
    React.createElement("section", { className: "overview-intro", "aria-label": "Session 01 \xB7 OT Overview" }, /*#__PURE__*/
    React.createElement("header", { className: "overview-intro__head" }, /*#__PURE__*/
    React.createElement("div", { className: "overview-intro__meta" }, /*#__PURE__*/
    React.createElement("span", { className: "overview-intro__badge" }, "SESSION 01 \xB7 OVERVIEW"), /*#__PURE__*/
    React.createElement("span", { className: "overview-intro__topic" }, "\u201CWhy OT?\u201D")
    )
    ), /*#__PURE__*/
    React.createElement("blockquote", { className: "overview-intro__thesis" }, /*#__PURE__*/
    React.createElement("span", { className: "overview-intro__qmark", "aria-hidden": "true" }, "\u201C"),
    overviewSession.mainPoint, /*#__PURE__*/
    React.createElement("span", { className: "overview-intro__qmark overview-intro__qmark--end", "aria-hidden": "true" }, "\u201D")
    ), /*#__PURE__*/
    React.createElement("p", { className: "overview-intro__lede" }, "Three threads woven through the Old Testament \u2014 what these studies are about."

    ), /*#__PURE__*/
    React.createElement("div", { className: "overview-intro__threads" },
    ['kingdom', 'salvation', 'promises'].map((tid) => {
      const t = themes.find((th) => th.id === tid);
      const ov = (window.OT_OVERVIEW || {})[tid] || {};
      const ovDesc = ov.desc || '';
      const ovSub = ov.subthread || '';
      const subTitle = tid === 'salvation' ?
      "Sub-thread: God’s pattern of saving His people through one Man" :
      tid === 'promises' ?
      "Sub-thread: God’s Promises revealed through His covenants" :
      null;
      return (/*#__PURE__*/
        React.createElement("article", { key: t.id, className: "overview-thread",
          style: { '--theme-color': `var(--c-${t.id})`, '--theme-soft': `var(--c-${t.id}-soft)` } }, /*#__PURE__*/
        React.createElement("span", { className: "overview-thread__watermark", "aria-hidden": "true" }, t.glyph), /*#__PURE__*/
        React.createElement("div", { className: "overview-thread__head" }, /*#__PURE__*/
        React.createElement("span", { className: "overview-thread__glyph" }, t.glyph), /*#__PURE__*/
        React.createElement("span", { className: "overview-thread__label" }, t.label)
        ),
        ovDesc ? /*#__PURE__*/React.createElement("p", { className: "overview-thread__desc" }, ovDesc) : null,
        ovSub && subTitle ? /*#__PURE__*/
        React.createElement(SubthemeReveal, { title: subTitle }, /*#__PURE__*/React.createElement("p", null, ovSub)) :
        ovSub ? /*#__PURE__*/
        React.createElement("p", { className: "overview-thread__subdesc" }, ovSub) :
        null, /*#__PURE__*/
        React.createElement("div", { className: "overview-thread__refs-wrap" }, /*#__PURE__*/
        React.createElement(SubthemeReveal, { title: "PASSAGES", hint: "click to reveal" },
        PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: overviewSession[t.key], className: "overview-thread__reflinks" }) : null
        )
        )
        ));

    })
    ), /*#__PURE__*/
    React.createElement("footer", { className: "overview-intro__foot" }, /*#__PURE__*/
    React.createElement("span", { className: "overview-intro__arrow", "aria-hidden": "true" }, "\u2193"), /*#__PURE__*/
    React.createElement("span", null, "These studies trace these threads from ", /*#__PURE__*/React.createElement("b", null, "Genesis"), " to the ", /*#__PURE__*/React.createElement("b", null, "return from exile"), ". Remember to ask of every passage \u2014 ", /*#__PURE__*/React.createElement("em", null, "what does this tell me about Jesus?"))
    )
    ) :
    null, /*#__PURE__*/

    window.ThreadDivider ? /*#__PURE__*/React.createElement(window.ThreadDivider, null) : null, /*#__PURE__*/

    React.createElement(IntroTensionPanel, { themes: themes }), /*#__PURE__*/

    window.ThreadDivider ? /*#__PURE__*/React.createElement(window.ThreadDivider, null) : null, /*#__PURE__*/

    React.createElement("div", { className: "intro-nav-section" }, /*#__PURE__*/
    React.createElement("div", { className: "intro-nav-block" }, /*#__PURE__*/
    React.createElement("h2", { className: "intro-nav-block__heading" }, "\u21BB Recap View"), /*#__PURE__*/
    React.createElement(ViewIllus, { name: "recap" }), /*#__PURE__*/
    React.createElement("p", { className: "intro-nav-block__desc" }, "Missed a session, or want it in detail? Each session explored step by step \u2014 guided questions and prayers."), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => onNavigate('recap') }, "Go to Recap Mode \u2192")
    ), /*#__PURE__*/
    React.createElement("div", { className: "intro-nav-block" }, /*#__PURE__*/
    React.createElement("h2", { className: "intro-nav-block__heading" }, "\u2586 Big Picture View"), /*#__PURE__*/
    React.createElement(ViewIllus, { name: "bigpicture" }), /*#__PURE__*/
    React.createElement("p", { className: "intro-nav-block__desc" }, "Best after you've been through the sessions \u2014 a subway map of how every session and theme connects."), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => onNavigate('bigpicture') }, "Go to Big Picture \u2192")
    ), /*#__PURE__*/
    React.createElement("div", { className: "intro-nav-block" }, /*#__PURE__*/
    React.createElement("h2", { className: "intro-nav-block__heading" }, "\u2756 Thread View"), /*#__PURE__*/
    React.createElement(ViewIllus, { name: "thread" }), /*#__PURE__*/
    React.createElement("p", { className: "intro-nav-block__desc" }, "Follow one thread \u2014 like Salvation \u2014 across every session from Genesis to the return from exile."), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => { try { window.__OT_THREAD = 'salvation'; } catch (e) {} onNavigate('threadview', 'thread-view-section'); } }, "Go to Thread View \u2192")
    ), /*#__PURE__*/
    React.createElement("div", { className: "intro-nav-block" }, /*#__PURE__*/
    React.createElement("h2", { className: "intro-nav-block__heading" }, "\u25A6 Matrix View"), /*#__PURE__*/
    React.createElement(ViewIllus, { name: "matrix" }), /*#__PURE__*/
    React.createElement("p", { className: "intro-nav-block__desc" }, "Every theme against every session in one grid \u2014 read the whole story point by point."), /*#__PURE__*/
    React.createElement("button", { className: "intro-nav-btn", onClick: () => onNavigate('matrix') }, "Go to Matrix View \u2192")
    )
    )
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
    !embedded && window.HelpTourButton ? /*#__PURE__*/React.createElement(window.HelpTourButton, { tour: "bigpicture" }) : null, /*#__PURE__*/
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
    React.createElement(React.Fragment, null, /*#__PURE__*/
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

function ThreadViewPage({ sessions, themes, onOpenSession }) {
  const [activeThread, setActiveThread] = useStateA(function () { try { var t = window.__OT_THREAD; if (t) { delete window.__OT_THREAD; return t; } } catch (e) {} return 'kingdom'; });
  window.__OT_THREAD_LAST = activeThread;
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
    window.HelpTourButton ? /*#__PURE__*/React.createElement(window.HelpTourButton, { tour: "threadview", label: "Need help? Tour the Thread View" }) : null, /*#__PURE__*/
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
    React.createElement("div", { className: "thread-view-page__content" },
    activeThread === 'story' ? /*#__PURE__*/
    React.createElement(BigStory, { onOpenSession: openSession, onOpenThread: goThread }) :
    activeThread === 'covenants' ? /*#__PURE__*/
    React.createElement(CovenantDeepDive, { onOpenSession: openSession }) :
    activeThread === 'oneman' ? /*#__PURE__*/
    React.createElement(OneManDeepDive, { onOpenSession: openSession }) :
    activeThread === 'madenew' ? /*#__PURE__*/
    React.createElement(MadeNewInChrist, { onOpenSession: openSession, onOpenThread: goThread }) :
    activeThread === 'tension' ? /*#__PURE__*/
    React.createElement("div", { className: "tension-view" },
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
    window.HelpTourButton ? /*#__PURE__*/React.createElement(window.HelpTourButton, { tour: "matrix" }) : null, /*#__PURE__*/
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
  const [tourOpen, setTourOpen] = useStateA(false);
  const [tourId, setTourId] = useStateA('overview');
  /* A tour moves through the site for the member; none of that is their history. */
  const tourRef = useRefA(false);
  tourRef.current = tourOpen;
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
      kind: tourRef.current ? 'replace' : opts.kind || 'push',
      y: 'y' in opts ? opts.y : backToList ? pl.list : 0,
      from: r.session, n: r.n + 1 }));
  }
  /* Session 1 is the Introduction, which has its own page. */
  function openSession(id) {go(id === 1 ? { view: 'intro', session: null, journal: false } : { view: 'recap', session: id, journal: false });}
  const setTourState = (st) => go({ view: 'recap', session: st.session, journal: st.journal });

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
      setTourOpen(false);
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
    if (route.n > 0 && !tourRef.current && (!at || at === document.body || at.id === 'ot-main')) {
      const row = route.from && !route.session ? document.querySelector('[data-session="' + route.from + '"]') : null;
      const el = row || document.getElementById('ot-main');
      if (el) {
        if (!row) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    }
    /* Remember the last session the member opened, for "Continue" on Home. */
    if (route.view === 'recap' && route.session && !tourRef.current) {
      try {localStorage.setItem('OT_LAST_v1', JSON.stringify({ sessionId: route.session, ts: Date.now() }));} catch (e) {}
    }
  }, [route]);

  /* First-visit welcome — replaces the old auto-fired tour. Suppressed once
     answered/dismissed, and for anyone who already has saved recap answers or
     has finished a tour before (returning members shouldn't be re-welcomed). */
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

  /* Coachmark: a one-time gentle pulse on the Introduction card for a new
     member who *declined* the welcome (dismissed it without choosing) — a soft
     "start here" nudge. Shown until they leave the home page. */
  const [coachmark, setCoachmark] = useStateA(() => {
    try {return localStorage.getItem('OT_COACHMARK_v1') === 'show';} catch (e) {return false;}
  });
  function looksNew() {
    try {
      if (localStorage.getItem('OT_LAST_v1')) return false;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('OT_RECAP_v1_') === 0 || k.indexOf('OT_RECAP_MED_v1_') === 0) return false;
      }
    } catch (e) {return false;}
    return true;
  }

  function dismissWelcome() {
    try {localStorage.setItem('OT_WELCOME_SEEN_v1', '1');} catch (e) {}
    setWelcomeOpen(false);
  }
  /* Declining the welcome (skip / Esc / backdrop) — arm the Intro-card coachmark
     for a genuinely new member, once ever. */
  function declineWelcome() {
    dismissWelcome();
    try {
      if (looksNew() && !localStorage.getItem('OT_COACHMARK_v1')) {
        localStorage.setItem('OT_COACHMARK_v1', 'show');
        setCoachmark(true);
      }
    } catch (e) {}
  }
  /* Route a welcome-card intent to the right place. */
  function chooseIntent(intent) {
    dismissWelcome();
    if (intent === 'tour') {setTourId('overview');setTourOpen(true);return;}
    if (intent === 'reflect') {
      if (window.setRecapMode) window.setRecapMode('meditate');
      go({ view: 'recap', session: null, journal: false, mode: 'meditate' });
      return;
    }
    /* "how it all fits together" → the three explore views on the home page,
       not straight into the subway map. */
    if (intent === 'bigpicture') {navigateTo('home', 'home-explore');return;}
    navigateTo('intro');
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

  /* Once the coachmark has done its job (the member leaves home), retire it. */
  useEffectA(() => {
    if (coachmark && currentView !== 'home') {
      setCoachmark(false);
      try {localStorage.setItem('OT_COACHMARK_v1', 'done');} catch (e) {}
    }
  }, [currentView, coachmark]);

  /* RefTagger for non-recap views */
  useEffectA(() => {
    if (currentView === 'recap') return;
    const t = setTimeout(() => tagRefsNow(), 280);
    return () => clearTimeout(t);
  }, [currentView]);

  useEffectA(() => {
    window.startOTTour = (id) => {setTourId(id || 'overview');setTourOpen(true);};
    return () => {try {delete window.startOTTour;} catch (_) {}};
  }, []);

  /* First time the member lands in Recap Mode, auto-open its tour. Skipped when
     a tour is already running (e.g. the overview tour passing through recap),
     and only ever once (OT_RECAP_TOUR_SEEN_v1). */
  useEffectA(() => {
    if (currentView !== 'recap' || tourOpen) return;
    /* Someone who followed a link to a session came to read it, not to be toured. */
    if (route.session || route.journal) return;
    let seen = true;
    try {seen = !!(window.localStorage && window.localStorage.getItem('OT_RECAP_TOUR_SEEN_v1'));} catch (_) {seen = true;}
    if (seen) return;
    try {if (window.localStorage) window.localStorage.setItem('OT_RECAP_TOUR_SEEN_v1', '1');} catch (_) {}
    setTourId('recap');
    setTourOpen(true);
  }, [route, tourOpen]);

  const SideNav = window.SideNav;
  const GuidedTour = window.GuidedTour;
  const RecapMode = window.RecapMode;

  /* Stable key so React keeps this subtree (incl. GuidedTour, which holds the
     current tour step in state) mounted as currentView changes — otherwise a
     view change during a tour remounts GuidedTour and snaps it back to step 1. */
  const chrome = /*#__PURE__*/
  React.createElement(React.Fragment, { key: "chrome" },
  SideNav ? /*#__PURE__*/React.createElement(SideNav, { currentView: currentView, onNavigate: navigateTo }) : null,
  GuidedTour ? /*#__PURE__*/
  React.createElement(GuidedTour, { open: tourOpen, tourId: tourId, onClose: () => setTourOpen(false),
    onNavigate: navigateTo, onRecapState: setTourState }) :
  null
  );


  if (currentView === 'home') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(HomeScreen, { sessions: allSessions, themes: themes, onNavigate: navigateTo, onContinue: openSession, onOpenJournal: () => go({ view: 'recap', session: null, journal: true }), onOpenWelcome: () => setWelcomeOpen(true), coachmark: coachmark }),
    welcomeOpen ? /*#__PURE__*/React.createElement(HomeWelcome, { onChoose: chooseIntent, onDismiss: declineWelcome }) : null,
    chrome);
  }
  if (currentView === 'recap') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, RecapMode ? /*#__PURE__*/React.createElement(RecapMode, { sessions: allSessions, themes: themes, onExit: goHome,
      sessionId: recapSession, mode: recapMode, journalOpen: route.journal,
      onOpenSession: openSession,
      onOpenList: () => go({ view: 'recap', session: null, journal: false }),
      onOpenJournal: () => go({ view: 'recap', session: null, journal: true }),
      onModeChange: (m) => go({ mode: m }, { kind: 'replace', y: recapSession ? 0 : null }) }) : /*#__PURE__*/React.createElement("p", null, "Loading\u2026"), chrome);
  }

  const LABELS = { intro: 'Introduction', bigpicture: 'Big Picture & Thread View', matrix: 'Matrix View' };
  const backBar = /*#__PURE__*/
  React.createElement("div", { className: "home-back-bar" }, /*#__PURE__*/
  React.createElement("button", { className: "rc-btn rc-btn--ghost home-back-bar__btn", onClick: goHome }, "\u2190 home"), /*#__PURE__*/
  React.createElement("span", { className: "home-back-bar__crumb" }, "OT OVERVIEW \xB7 ", (LABELS[currentView] || '').toUpperCase())
  );


  if (currentView === 'intro') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("main", { className: "shell", id: "ot-main" }, backBar, /*#__PURE__*/React.createElement(IntroductionPage, { sessions: sessions, themes: themes, onNavigate: navigateTo })), chrome);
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