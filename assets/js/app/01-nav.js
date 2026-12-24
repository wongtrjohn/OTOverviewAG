/* Side navigation, search box, and the one tip each screen may show. */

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
  { id: 'home', glyph: '⌂', label: 'Home', sub: 'Where you are' },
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

/* ───────── One tip, once ─────────
   A screen may show one sentence that points at the thing it explains. It opens
   by itself the first time it is actually seen, and never again; the round "?"
   button brings it back. The sentences are in words.js, and OT_TIPS_v1 in this
   browser remembers which have been seen.

     const tip = window.useTip('matrix');
     … React.createElement(window.TipButton, { tip: tip })      the "?"
     … React.createElement(window.TipBubble, { tip: tip })      beside the thing */
function tipsSeen() {
  try {return JSON.parse(localStorage.getItem('OT_TIPS_v1')) || {};} catch (e) {return {};}
}
function useTip(id, textId) {
  const text = window.OT_WORDS && window.OT_WORDS.tips[textId || id] || '';
  const [open, setOpen] = useStateN(() => !!text && !tipsSeen()[id]);
  return { id: id, text: text, open: open && !!text, show: () => setOpen(true), hide: () => setOpen(false),
    markSeen: () => {
      try {localStorage.setItem('OT_TIPS_v1', JSON.stringify(Object.assign(tipsSeen(), { [id]: 1 })));} catch (e) {}
    } };
}

/* `point` says where the thing is: 'up' (above the bubble) or 'down' (below). */
function TipBubble({ tip, point }) {
  const ref = useRefN(null);
  useEffectN(() => {
    const el = ref.current;
    if (!tip.open || !el) return;
    if (typeof IntersectionObserver === 'undefined') {tip.markSeen();return;}
    const io = new IntersectionObserver((list) => {if (list.some((x) => x.isIntersecting)) {tip.markSeen();io.disconnect();}}, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [tip.open]);
  return (/*#__PURE__*/
    React.createElement("div", { role: "status", className: "ot-tip-slot", "data-tip": tip.id },
    tip.open ? /*#__PURE__*/
    React.createElement("div", { className: "ot-tip ot-tip--" + (point || 'up'), ref: ref }, /*#__PURE__*/
    React.createElement("p", { className: "ot-tip__text" }, tip.text), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-tip__ok", onClick: tip.hide }, "Got it")
    ) : null
    ));

}

function TipButton({ tip }) {
  function toggle() {
    if (tip.open) {tip.hide();return;}
    tip.show();
    /* It may be further down the page than the button. */
    setTimeout(() => {
      const el = document.querySelector('[data-tip="' + tip.id + '"]');
      if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    }, 40);
  }
  return (/*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-tipbtn", "aria-label": tip.open ? "Hide the tip for this screen" : "Show the tip for this screen", "aria-expanded": tip.open, onClick: toggle }, "?"));

}
window.useTip = useTip;
window.TipBubble = TipBubble;
window.TipButton = TipButton;

window.SearchBox = SearchBox;
window.searchMatches = searchMatches;
window.SideNav = SideNav;
