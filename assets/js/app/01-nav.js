/* Side navigation, search box, and guided tour for the Recap edition. */

const { useState: useStateN, useEffect: useEffectN, useRef: useRefN } = React;

/* ───────── SearchBox + searchMatches ───────── */

function SearchBox({ value, onChange, matchCount, total }) {
  return (/*#__PURE__*/
    React.createElement("div", { className: "searchbox" }, /*#__PURE__*/
    React.createElement("span", { className: "searchbox__icon", "aria-hidden": "true" }, "\u2315"), /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      className: "searchbox__input",
      "aria-label": "Search sessions and themes",
      placeholder: "Search \u2014 try 'passover', 'high priest', 'covenant'\u2026",
      value: value,
      onChange: (e) => onChange(e.target.value) }
    ),
    value ? /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("span", { className: "searchbox__count" }, matchCount, "/", total), /*#__PURE__*/
    React.createElement("button", { className: "searchbox__clear", onClick: () => onChange(""), "aria-label": "Clear" }, "\xD7")
    ) :
    null
    ));

}

function searchMatches(s, q) {
  if (!q) return true;
  const needle = q.toLowerCase();
  const haystack = [
  s.book, s.chapter, s.topic, s.mainPoint, s.purpose,
  s.kingdom, s.salvation, s.promises, s.intention, s.reality,
  s.ntPoint, s.ntPassage, s.keyVerse, s.recapAnswer, s.divisions, s.character, s.sin].
  filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(needle);
}

/* ───────── SideNav ───────── */

function SideNav({ currentView, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useStateN(false);
  const [hovered, setHovered] = useStateN(false);
  /* On a phone the menu is a panel over the page, so it behaves like a pop-up. */
  const panelRef = window.useDialog(mobileOpen, () => setMobileOpen(false));

  function go(dest) {
    setMobileOpen(false);
    setHovered(false);
    if (onNavigate) onNavigate(dest);
  }

  const navItems = [
  { id: 'home', glyph: '⌂', label: 'Home', sub: 'Mode chooser' },
  { id: 'intro', glyph: '✦', label: 'Introduction', sub: 'Session 01 · Foundations' },
  { id: 'recap', glyph: '↻', label: 'Recap Mode', sub: 'Guided session recap' },
  { id: 'bigpicture', glyph: '▆', label: 'The Big Picture', sub: 'Subway map' },
  { id: 'threadview', glyph: '❖', label: 'Thread View', sub: 'Follow a thread' },
  { id: 'matrix', glyph: '▦', label: 'Matrix View', sub: 'Themes × sessions grid' }];


  return (/*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("button", { className: "sidenav-fab", onClick: () => setMobileOpen(true), "aria-label": "Jump to: open the menu", "aria-expanded": mobileOpen }, /*#__PURE__*/
    React.createElement("span", { className: "sidenav-fab__icon" }, "\u2261"), /*#__PURE__*/
    React.createElement("span", { className: "sidenav-fab__txt" }, "Jump to")
    ),
    mobileOpen ? /*#__PURE__*/React.createElement("div", { className: "sidenav__scrim", onClick: () => setMobileOpen(false) }) : null, /*#__PURE__*/
    React.createElement("nav", {
      ref: panelRef,
      className: "sidenav" + (mobileOpen ? " is-mobile-open" : "") + (hovered ? " is-hovered" : ""),
      "aria-label": "Jump to section",
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false) }, /*#__PURE__*/

    React.createElement("div", { className: "sidenav__topline" }, /*#__PURE__*/
    React.createElement("span", { className: "sidenav__title" }, "Jump to"), /*#__PURE__*/
    React.createElement("button", { className: "sidenav__close", onClick: () => setMobileOpen(false), "aria-label": "Close menu" }, "\xD7")
    ),
    navItems.map((item) => {
      const isActive = currentView === item.id;
      return (/*#__PURE__*/
        React.createElement("button", { key: item.id,
          className: "sidenav__item" + (isActive ? " is-active" : ""),
          "aria-current": isActive ? "page" : undefined,
          onClick: () => go(item.id),
          title: item.label }, /*#__PURE__*/

        React.createElement("span", { className: "sidenav__glyph" }, item.glyph), /*#__PURE__*/
        React.createElement("span", { className: "sidenav__body" }, /*#__PURE__*/
        React.createElement("span", { className: "sidenav__label" }, item.label), /*#__PURE__*/
        React.createElement("span", { className: "sidenav__sel" }, item.sub)
        )
        ));

    })
    )
    ));

}

/* ───────── Guided Tours (overview + per-page) ───────── */

const OT_TOURS = {
  /* The original whole-app tour, opened from the Mode Chooser. */
  overview: [
  { glyph: "✦", view: "home", target: ".home-screen__layout",
    title: "Welcome — let's take a quick look around",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "This home page is your ", /*#__PURE__*/React.createElement("b", null, "Mode Chooser"), " \u2014 four ways into the same Old Testament story. I'll open each one so you can see what it's for. Just tap ", /*#__PURE__*/React.createElement("b", null, "Next"), ".") },

  { glyph: "✝", view: "intro", target: ".overview-intro",
    title: "1 · Introduction — start here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "The ", /*#__PURE__*/React.createElement("b", null, "Introduction"), " lays the foundations: the three threads \u2014 Kingdom, Salvation, Promises \u2014 and the tension between God's character and our reality that only Christ resolves. New here? ", /*#__PURE__*/React.createElement("b", null, "Begin with this.")) },

  { glyph: "↻", view: "recap", session: null, target: ".rc-picker",
    title: "2 · Recap Mode — the heart of the site",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Pick any session and go through it at your own pace. It has ", /*#__PURE__*/React.createElement("b", null, "two styles"), " \u2014 ", /*#__PURE__*/React.createElement("b", null, "Meditate"), " (the gentle default, for the heart) and ", /*#__PURE__*/React.createElement("b", null, "Study"), " (to catch up in depth) \u2014 and I'll explain those inside. This is where you ", /*#__PURE__*/React.createElement("b", null, "write and save your answers"), ".") },

  { glyph: "✍", view: "recap", journal: true, target: ".rc-journal__intro",
    title: "Your Journal — everything you write, gathered",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Let's step inside ", /*#__PURE__*/React.createElement("b", null, "My Journal"), ". It collects every answer you've written — across all sessions and both styles — ", /*#__PURE__*/React.createElement("b", null, "grouped by session"), ". Filter to ", /*#__PURE__*/React.createElement("b", null, "Apply & Pray only"), " for a quick devotional review, or download it all to ", /*#__PURE__*/React.createElement("b", null, "Excel"), ".") },

  { glyph: "?", view: "recap", journal: true, openSelector: ".rc-journal__help-btn", target: ".rc-journal__help",
    title: "How your answers are saved — please read",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "The ", /*#__PURE__*/React.createElement("b", null, "How this works"), " button opens this guide. The key point: your answers are saved ", /*#__PURE__*/React.createElement("b", null, "only in this browser, on this device"), " — they're private and never uploaded. To use them on ", /*#__PURE__*/React.createElement("b", null, "another device or browser"), ", tap ", /*#__PURE__*/React.createElement("b", null, "Export backup"), " here, then ", /*#__PURE__*/React.createElement("b", null, "Import backup"), " on the other one.") },

  { glyph: "⊞", view: "bigpicture", scrollId: "big-picture-section", target: ".bigpic-selector",
    title: "3 · The Big Picture — the whole map",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Every session as one ", /*#__PURE__*/React.createElement("b", null, "subway map"), " \u2014 columns are sessions, rows are threads. A great way to see how it all connects. Best ", /*#__PURE__*/React.createElement("b", null, "once you've worked through a few sessions"), ".") },

  { glyph: "❖", view: "threadview", scrollId: "thread-view-section", target: ".thread-toggle-bar",
    title: "4 · Thread View — follow one thread",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, "Pick a single thread"), " \u2014 Kingdom, Salvation, Promises, or Tension & NT Fulfilment \u2014 and trace just that one across the Old Testament.") },

  { glyph: "▦", view: "matrix", target: ".bigpic-selector",
    title: "5 · Matrix View — everything in a grid",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Every theme against every session in one table. Each cell is that session's point for a thread; a ", /*#__PURE__*/React.createElement("b", null, "\u2605"), " marks its main focus. ", /*#__PURE__*/React.createElement("b", null, "Tap a theme name"), " to highlight that thread across the grid.") },

  { glyph: "≡", view: "home", peekNav: true, targets: [".sidenav", ".sidenav-fab"],
    title: "The 'Jump to' menu — go anywhere",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "This menu takes you ", /*#__PURE__*/React.createElement("b", null, "straight to any part of the site"), " from wherever you are. On a phone, tap the ", /*#__PURE__*/React.createElement("b", null, "Jump to"), " button in the bottom corner.") },

  { glyph: "→", view: "home", target: ".home-screen__layout",
    title: "A simple way through",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Not sure where to start? ", /*#__PURE__*/React.createElement("b", null, "Introduction"), " for the foundations \u2192 ", /*#__PURE__*/React.createElement("b", null, "Recap Mode"), " to sit with each session (Meditate to dwell, or Study to catch up) \u2192 ", /*#__PURE__*/React.createElement("b", null, "The Big Picture"), " to step back and see how it fits. Every page has its own ", /*#__PURE__*/React.createElement("b", null, "\u201C? Need help\u201D"), " tour too.") }],


  /* ── Introduction page ── */
  intro: [
  { glyph: "✝", view: "intro", target: ".overview-intro",
    title: "Introduction — the big idea",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "This first block sums up the ", /*#__PURE__*/React.createElement("b", null, "whole Old Testament in one sentence"), ": God saving His people back into His Kingdom, through His Promises. Everything else hangs off this.") },
  { glyph: "❖", view: "intro", target: ".overview-intro__threads", openSelector: ".overview-subtheme-reveal__head",
    title: "The three threads — tap to reveal",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Kingdom, Salvation and Promises run through every session. Boxes like this say ", /*#__PURE__*/React.createElement("b", null, "\u201Cclick to reveal\u201D"), " \u2014 I've opened one for you as an example. Tap the heading again to close it.") },
  { glyph: "⇌", view: "intro", target: ".intro-tension",
    title: "The tension that drives the story",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "The engine of the storyline: ", /*#__PURE__*/React.createElement("b", null, "God's character & intent"), " set against ", /*#__PURE__*/React.createElement("b", null, "Mankind's sinfulness & limitations"), ". Hold this tension in mind \u2014 it's resolved only in Christ.") },
  { glyph: "→", view: "intro", target: ".intro-nav-section",
    title: "Where to next",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "From here, head into ", /*#__PURE__*/React.createElement("b", null, "Recap Mode"), " to sit with a session, or the ", /*#__PURE__*/React.createElement("b", null, "Big Picture"), " to see how it all fits together.") },

  { glyph: "?", view: "intro", target: ".help-tour__btn",
    title: "Need help? It's always right here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "See this ", /*#__PURE__*/React.createElement("b", null, "?"), " button at the top of the page? Tap it anytime to get help or replay this tour — ", /*#__PURE__*/React.createElement("b", null, "every page has one"), ".") }],


  /* ── Recap Mode (session picker, then a peek inside a session) ── */
  recap: [
  { glyph: "✦", view: "recap", session: null, target: ".rc-modetoggle",
    title: "Two ways to recap — pick what fits you",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Up here you choose your style. ", /*#__PURE__*/React.createElement("b", null, "Meditate & Reflect"), " is the gentle default — fewer prompts, more space to dwell and pray; best for a session you ", /*#__PURE__*/React.createElement("b", null, "already attended"), ". ", /*#__PURE__*/React.createElement("b", null, "Study & Reflect"), " goes deeper — guided questions and thread reveals; best for ", /*#__PURE__*/React.createElement("b", null, "catching up"), " on one you missed. Switch anytime — each style keeps its own answers.") },

  { glyph: "↻", view: "recap", session: null, target: ".rc-picker__list, .rc-cards",
    title: "Pick a session",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Each picture is one session. The ", /*#__PURE__*/React.createElement("b", null, "mark beside it"), " shows whether you've started or finished. Tap a session to open it.") },
  { glyph: "✍", view: "recap", session: null, target: ".rc-btn--journal",
    title: "My Journal \u2014 view & manage all my inputs",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Everything you write across all sessions is gathered here. ", /*#__PURE__*/React.createElement("b", null, "Export"), " / ", /*#__PURE__*/React.createElement("b", null, "Import"), " a backup to move between devices, filter to ", /*#__PURE__*/React.createElement("b", null, "Apply & Pray only"), ", or tap the ", /*#__PURE__*/React.createElement("b", null, "?"), " button on the journal page for a full guide.") },
  { glyph: "?", view: "recap", session: null, target: ".help-tour__btn",
    title: "Need help? It's always right here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "See this ", /*#__PURE__*/React.createElement("b", null, "?"), " button at the top of the page? Tap it anytime to get help or replay this tour — ", /*#__PURE__*/React.createElement("b", null, "every page has one"), ".") },
  { glyph: "⬚", view: "recap", session: 2, target: ".rc-session",
    title: "Inside a session — Session 02 · Creation",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "I've opened ", /*#__PURE__*/React.createElement("b", null, "Session 02 \u2014 Creation"), " as an example. Each session is a few short parts, from the passage to ", /*#__PURE__*/React.createElement("b", null, "Pause & Pray"), ". Tap a part to open it. What you write is saved as you type.") },
  { glyph: "✎", view: "recap", session: 2, openSelector: ".rc-tile--apply .rc-tile__head", target: ".rc-tile--apply",
    title: "Make it yours — don't rush this one",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "This is where the passage meets your life. ", /*#__PURE__*/React.createElement("b", null, "Take your time here"), " and write honestly. Truth we only understand stays in the head; truth we ", /*#__PURE__*/React.createElement("b", null, "apply"), " begins to take root in the heart.") },
  { glyph: "✦", view: "recap", session: 2, openSelector: ".rc-tile--pray .rc-tile__head", target: ".rc-tile--pray",
    title: "Pause & Pray — let it sink in",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "End by bringing it to God. ", /*#__PURE__*/React.createElement("b", null, "Linger here in prayer"), " \u2014 adore, confess, thank, and ask. This is how God's truths move from the page into our hearts and slowly change us.") }],


  /* ── Big Picture View ── */
  bigpicture: [
  { glyph: "⊞", view: "bigpicture", scrollId: "big-picture-section", target: ".bigpic-selector",
    title: "Big Picture — choose your range",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "By default this shows ", /*#__PURE__*/React.createElement("b", null, "all sessions"), ". Use this selector to stop the map at the session you've reached \u2014 handy if you're only up to a certain week.") },
  { glyph: "◍", view: "bigpicture", target: ".bigpic-legend",
    title: "How to read the map",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Each ", /*#__PURE__*/React.createElement("b", null, "column"), " is a session; each ", /*#__PURE__*/React.createElement("b", null, "row"), " is a thread. Bold dots mark where a thread is a session's main focus.") },
  { glyph: "❖", view: "bigpicture", scrollId: "thread-view-section", target: ".thread-toggle-bar",
    title: "Thread View is just below",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Scroll on for ", /*#__PURE__*/React.createElement("b", null, "Thread View"), " \u2014 follow a single thread across every session. There's a separate help button there too.") },

  { glyph: "?", view: "bigpicture", target: ".help-tour__btn",
    title: "Need help? It's always right here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "See this ", /*#__PURE__*/React.createElement("b", null, "?"), " button at the top of the page? Tap it anytime to get help or replay this tour — ", /*#__PURE__*/React.createElement("b", null, "every page has one"), ".") }],


  /* ── Thread View ── */
  threadview: [
  { glyph: "❖", view: "threadview", scrollId: "thread-view-section", target: ".thread-toggle-bar",
    title: "Thread View — pick one thread",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Choose ", /*#__PURE__*/React.createElement("b", null, "Kingdom, Salvation, Promises"), ", or ", /*#__PURE__*/React.createElement("b", null, "Tension & NT Fulfilment"), ", then trace just that one thread across the Old Testament.") },
  { glyph: "↻", view: "threadview", scrollId: "thread-view-section", clickSelector: "[data-thread='promises']", target: ".thread-view-page",
    title: "Watch it develop, session by session",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "I've opened the ", /*#__PURE__*/React.createElement("b", null, "Promises"), " thread. Each card is one session's take on it, in order \u2014 a clean way to watch a single idea develop over time.") },
  { glyph: "↳", view: "threadview", scrollId: "thread-view-section", target: "[data-thread='covenants']",
    title: "Sub-headers under a thread",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Within a thread you'll often find a ", /*#__PURE__*/React.createElement("b", null, "sub-thread"), ". Here it's ", /*#__PURE__*/React.createElement("b", null, "The Covenants across the Old Testament"), " \u2014 God ", /*#__PURE__*/React.createElement("b", null, "makes"), " His promises, ", /*#__PURE__*/React.createElement("b", null, "seals"), " them by His own hand, and gives ", /*#__PURE__*/React.createElement("b", null, "signs"), " that point forward to Christ. Salvation has one too — ", /*#__PURE__*/React.createElement("b", null, "Saved through One Man"), ".") },

  { glyph: "?", view: "threadview", scrollId: "thread-view-section", target: ".help-tour__btn",
    title: "Need help? It's always right here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "See this ", /*#__PURE__*/React.createElement("b", null, "?"), " button at the top of the page? Tap it anytime to get help or replay this tour — ", /*#__PURE__*/React.createElement("b", null, "every page has one"), ".") }],


  /* ── Matrix View ── */
  matrix: [
  { glyph: "▦", view: "matrix", target: ".bigpic-selector",
    title: "Matrix View — choose your range",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Shows ", /*#__PURE__*/React.createElement("b", null, "all sessions by default"), ". Use the selector to limit the grid to the sessions you've covered so far.") },
  { glyph: "▦", view: "matrix", target: ".matrix",
    title: "Every theme × every session",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Each cell is a session's point for one thread; a ", /*#__PURE__*/React.createElement("b", null, "\u2605"), " marks that session's main focus. The first column stays pinned as you scroll across.") },
  { glyph: "⚖", view: "matrix", target: ".matrix-sizer",
    title: "Resize to taste",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "Drag ", /*#__PURE__*/React.createElement("b", null, "Box width"), " to fit more on screen (Compact) or make cells easier to read (Wide).") },

  { glyph: "?", view: "matrix", target: ".help-tour__btn",
    title: "Need help? It's always right here",
    body: /*#__PURE__*/React.createElement(React.Fragment, null, "See this ", /*#__PURE__*/React.createElement("b", null, "?"), " button at the top of the page? Tap it anytime to get help or replay this tour — ", /*#__PURE__*/React.createElement("b", null, "every page has one"), ".") }],
};
window.OT_TOURS = OT_TOURS;

/* onRecapState({ session, journal }) puts Recap Mode on the screen a step needs:
   a step with `session: 2` opens Session 2, `session: null` the list, and
   `journal: true` the journal. */
function GuidedTour({ open, onClose, onNavigate, onRecapState, tourId }) {
  const steps = OT_TOURS[tourId] || OT_TOURS.overview;
  const [step, setStep] = useStateN(0);
  /* Tracks the view we last asked the app to navigate to during this tour, so we
     don't re-navigate (and jarringly scroll to the top) between steps that live
     on the same page. */
  const navViewRef = useRefN(null);
  /* Also tracks the section (scrollId) we last asked the app to scroll to, so
     consecutive steps that share one section don't re-navigate and bounce the
     page back to that section's top before highlighting their own target. */
  const navScrollRef = useRefN(null);

  /* reset to first step whenever a tour opens or the tour changes */
  useEffectN(() => {if (open) {setStep(0);navViewRef.current = null;navScrollRef.current = null;}}, [open, tourId]);

  useEffectN(() => {
    if (!open) return;
    const s = steps[Math.min(step, steps.length - 1)];
    /* Only navigate when the page actually changes, or when a step targets a
       *different* section (scrollId) than the one we last scrolled to. Staying
       put avoids a scroll-to-top/section flash between steps that share a page
       or section — e.g. the later Recap-mode steps and the whole Thread View
       tour, whose steps all live in the thread-view-section. */
    const viewChanged = s.view !== navViewRef.current;
    const scrollChanged = !!s.scrollId && s.scrollId !== navScrollRef.current;
    if (s.view && onNavigate && (viewChanged || scrollChanged)) {
      onNavigate(s.view, s.scrollId);
    }
    navViewRef.current = s.view;
    if (onRecapState && ('session' in s || s.journal)) onRecapState({ session: s.session || null, journal: !!s.journal });
    if (s.scrollId) navScrollRef.current = s.scrollId;
    let el = null,peekEl = null,fabEl = null;
    const timers = [];

    function highlight() {
      const sels = s.targets || (s.target ? [s.target] : []);
      for (const sel of sels) {
        const cand = document.querySelector(sel);
        if (cand && cand.offsetParent !== null) {el = cand;break;}
        if (cand && !el) el = cand;
      }
      if (s.peekNav) {
        peekEl = document.querySelector('.sidenav');
        if (peekEl) peekEl.classList.add('is-peek');
        fabEl = document.querySelector('.sidenav-fab');
        if (fabEl) fabEl.classList.add('is-flash');
      }
      if (el) {
        el.classList.add('tour-highlight');
        /* Tall targets (e.g. a whole recap session, or an expanded tile) can't be
           centred without their top sliding under the sticky top bar — which,
           because the highlight sits above the bar, looks like it "eats into" it.
           Align those to the start instead, where scroll-margin-top clears the bar. */
        const tall = el.getBoundingClientRect().height > window.innerHeight * 0.72;
        el.scrollIntoView({ behavior: 'smooth', block: tall ? 'start' : 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    const t = setTimeout(() => {
      /* optional: navigate by clicking (e.g. open a session) */
      if (s.clickSelector) {
        const ce = document.querySelector(s.clickSelector);
        if (ce && ce.offsetParent !== null) ce.click();
      }
      const t2 = setTimeout(() => {
        /* optional: open a click-to-reveal box as an example */
        if (s.openSelector) {
          const oe = document.querySelector(s.openSelector);
          if (oe && oe.getAttribute('aria-expanded') === 'false') oe.click();
        }
        const t3 = setTimeout(highlight, s.openSelector ? 220 : 0);
        timers.push(t3);
      }, s.clickSelector ? 420 : 0);
      timers.push(t2);
    }, 480);
    timers.push(t);

    return () => {
      timers.forEach(clearTimeout);
      if (el) el.classList.remove('tour-highlight');
      if (peekEl) peekEl.classList.remove('is-peek');
      if (fabEl) fabEl.classList.remove('is-flash');
    };
  }, [open, step, tourId]);

  const dockRef = window.useDialog(open, finish, { lock: false });
  const s = steps[Math.min(step, steps.length - 1)];

  function finish() {
    try {if (window.localStorage) window.localStorage.setItem('OT_TOUR_SEEN_v5', '1');} catch (_) {}
    if ((tourId === 'overview' || !tourId) && onNavigate) {
      onNavigate('home');
    } else {
      /* return to the top of the page where the Help button was clicked */
      const back = tourId === 'recap' && !!onRecapState;
      if (back) onRecapState({ session: null, journal: false });
      setTimeout(() => {
        try {window.scrollTo({ top: 0, behavior: 'smooth' });} catch (_) {window.scrollTo(0, 0);}
      }, back ? 200 : 60);
    }
    setStep(0);
    onClose();
  }

  if (!open) return null;
  return (/*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "tour-scrim", "aria-hidden": "true" }), /*#__PURE__*/
    React.createElement("div", { className: "tourdock", ref: dockRef, role: "dialog", "aria-modal": "true", "aria-label": "Guided tour" }, /*#__PURE__*/
    React.createElement("div", { className: "tourdock__card", "aria-live": "polite" }, /*#__PURE__*/
    React.createElement("div", { className: "tourdock__head" }, /*#__PURE__*/
    React.createElement("span", { className: "tourdock__glyph" }, s.glyph), /*#__PURE__*/
    React.createElement("span", { className: "tourdock__step" }, "STEP ", step + 1, " / ", steps.length), /*#__PURE__*/
    React.createElement("button", { className: "tourdock__close", onClick: finish, "aria-label": "Close tour" }, "\xD7")
    ), /*#__PURE__*/
    React.createElement("h3", { className: "tourdock__title" }, s.title), /*#__PURE__*/
    React.createElement("p", { className: "tourdock__body" }, s.body), /*#__PURE__*/
    React.createElement("div", { className: "tourdock__dots" },
    steps.map((_, i) => /*#__PURE__*/
    React.createElement("button", { key: i, className: "tour__dot" + (i === step ? " is-on" : ""), onClick: () => setStep(i), "aria-label": "Step " + (i + 1) })
    )
    ), /*#__PURE__*/
    React.createElement("div", { className: "tourdock__foot" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn", onClick: () => step === 0 ? finish() : setStep(step - 1) }, step === 0 ? "Skip" : "← Back"),
    step < steps.length - 1 ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary", onClick: () => setStep(step + 1) }, "Next \u2192") : /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary", onClick: finish }, "Done \u2713")
    )
    )
    )));

}

/* Small "Need help?" button placed at the top of each page/section. */
function HelpTourButton({ tour, label }) {
  return (/*#__PURE__*/
    React.createElement("div", { className: "help-tour" }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "help-tour__btn", "aria-label": label === "Tour" ? "Take the tour of this page" : undefined, onClick: () => {if (window.startOTTour) window.startOTTour(tour);} }, /*#__PURE__*/
    React.createElement("span", { className: "help-tour__icon", "aria-hidden": "true" }, window.OTIcon('help', 18)),
    label || "Tour of this page"
    )
    ));

}
window.HelpTourButton = HelpTourButton;

window.SearchBox = SearchBox;
window.searchMatches = searchMatches;
window.SideNav = SideNav;
window.GuidedTour = GuidedTour;