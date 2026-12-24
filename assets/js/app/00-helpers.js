function _extends() {return _extends = Object.assign ? Object.assign.bind() : function (n) {for (var e = 1; e < arguments.length; e++) {var t = arguments[e];for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);}return n;}, _extends.apply(null, arguments);} /* Shared helpers — extracted from the original OT Overview dashboard so
   subway, session-detail, thread-story, and the new full-page recap can
   share parsers and small UI primitives.                                 */

const { useState: useStateH, useMemo: useMemoH, useEffect: useEffectH, useRef: useRefH } = React;


/* ── localStorage persistence hook ─────────────────────────────────────────
   Reads the stored value for THIS key, and re-reads it whenever the key
   changes (e.g. switching session or Study/Meditate mode). This is what
   keeps every session's answers in their own box: without the key-change
   re-read, the hook held the first session's value in memory and then wrote
   it back under the new session's key, so notes "followed" you across tabs.

   NOTE (future Supabase): this hook is the single place that loads/saves a
   session's answers. To move to Supabase, swap the localStorage get/set
   below for a row keyed by (key) — e.g. user_id + session_id + mode. The
   key-change re-read already guarantees the correct row loads on switch.   */
function useLocalStorage(key, defaultVal) {
  const read = (k) => {
    try {
      const s = localStorage.getItem(k);
      const v = s !== null ? JSON.parse(s) : null;
      return v !== null ? v : defaultVal;
    } catch (e) {return defaultVal;}
  };
  /* state carries the key it belongs to, so a key change is detectable. */
  const [state, setState] = useStateH(() => ({ key: key, val: read(key) }));
  let val = state.val;
  if (state.key !== key) {
    /* Key changed since last render → load this key's own value now (no
       stale value, no flash). Conditional setState during render of the
       same component is the supported "reset state on prop change" pattern. */
    val = read(key);
    setState({ key: key, val: val });
  }
  function set(updater) {
    setState((prev) => {
      const base = prev.key === key ? prev.val : read(key);
      const next = typeof updater === 'function' ? updater(base) : updater;
      try {localStorage.setItem(key, JSON.stringify(next));} catch (e) {}
      return { key: key, val: next };
    });
  }
  return [val, set];
}

/* v29: storage namespace differs per mode so Study and Meditate inputs never collide */
function recapStorageKey(sessionId, mode) {
  return (mode === 'meditate' ? 'OT_RECAP_MED_v1_' : 'OT_RECAP_v1_') + sessionId;
}

/* True once any free text has been typed anywhere in a saved-answers object.
   Ignores the prayMode toggle, which is a setting and not an answer. */
function objHasAnyText(v) {
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.some(objHasAnyText);
  if (v && typeof v === 'object') return Object.keys(v).some((k) => k !== 'prayMode' && objHasAnyText(v[k]));
  return false;
}

/* ── Progress: ONE rule for the whole app ──────────────────────────────
   A session is a handful of parts, and each part is either done or not. The
   ticks and the bar inside a session, and the mark beside it in the session
   list, all come from here, so they can never disagree.

   A part with a box counts as done once something is written in it (Study's
   Main Point and Threads also count once revealed or picked). Meditate parts
   with nothing to type count once opened; those are kept in data.seen.
   Session 12 is always the Meditate review, whichever mode is chosen.

   Returns { tones, done: { tone: true|false }, doneN, total }.              */
const RECAP_REVIEW_ID = 12;
function getSessionParts(session, data, mode) {
  session = session || {};
  data = data || {};
  const txt = (...keys) => keys.some((k) => !!(data[k] && String(data[k]).trim()));
  const seen = data.seen || {};
  /* Writing is optional: tapping Amen counts as well. */
  const prayed = !!data.amen || txt('acts_a', 'acts_c', 'acts_t', 'acts_s', 'pray', 'commitPrayer');
  const done = {};
  if (session.id === RECAP_REVIEW_ID) {
    done.threads = txt('otrev1', 'otrev2', 'otrev3');
    done.apply = txt('ntrev');
  } else if (mode === 'meditate') {
    done.divisions = !!seen.divisions;
    done.mainpoint = !!seen.mainpoint;
    done.threads = txt('otReflect');
    done.tension = !!seen.tension;
    done.apply = txt('ntReflect');
  } else {
    if (parseDivisions(session.divisions).length) done.divisions = txt('myDivAttempt') || objHasAnyText(data.divs);
    done.mainpoint = txt('mp') || !!data.mpR;
    done.threads = (data.tPicked || []).length > 0 || !!data.tReveal;
    done.tension = txt('ten');
    done.apply = txt('app', 'app1', 'app2', 'app3');
  }
  done.pray = prayed;
  const tones = Object.keys(done);
  return { tones: tones, done: done, doneN: tones.filter((k) => done[k]).length, total: tones.length };
}

/* Not started / Started / Done for one session, read from this browser. */
function getSessionStatus(session, mode) {
  const m = session.id === RECAP_REVIEW_ID ? 'meditate' : mode;
  let data = {};
  try {
    const s = localStorage.getItem(recapStorageKey(session.id, m));
    if (s) data = JSON.parse(s) || {};
  } catch (e) {}
  const p = getSessionParts(session, data, m);
  const key = p.doneN >= p.total ? 'done' : p.doneN > 0 || objHasAnyText(data) ? 'started' : 'none';
  return { key: key, label: key === 'done' ? 'Done' : key === 'started' ? 'Started' : 'Not started',
    doneN: p.doneN, total: p.total, pct: Math.round(p.doneN / p.total * 100) };
}

/* v29: global Study/Meditate preference */
function getRecapMode() {
  try {const m = localStorage.getItem('OT_RECAP_MODE');return m === 'study' ? 'study' : 'meditate';}
  catch (e) {return 'study';}
}
/* Straight after the Introduction: the mode they chose, or Study for someone
   new, because they have not been through any session yet. */
function getFirstMode() {
  try {return localStorage.getItem('OT_RECAP_MODE') ? getRecapMode() : 'study';} catch (e) {return 'study';}
}
function setRecapMode(m) {
  try {localStorage.setItem('OT_RECAP_MODE', m === 'meditate' ? 'meditate' : 'study');} catch (e) {}
}

/* How far the member has come, across both modes: one entry per session 2-22. */
function getStoryProgress(sessions) {
  const rank = { none: 0, started: 1, done: 2 };
  return (sessions || []).filter((s) => s.id !== 1).map((s) => {
    const a = getSessionStatus(s, 'study').key, b = getSessionStatus(s, 'meditate').key;
    return { id: s.id, key: rank[a] >= rank[b] ? a : b };
  });
}

/* What Home offers first: the session left unfinished, or the next one.
   kind: start (nothing opened yet) · resume · next · finished */
function getNextStep(sessions) {
  const list = sessions || [], byId = (id) => list.find((s) => s.id === id) || null;
  let last = null;
  try {last = JSON.parse(localStorage.getItem('OT_LAST_v1'));} catch (e) {}
  const at = last && byId(last.sessionId);
  if (!at) return { kind: 'start', session: byId(1), mode: null };
  const mode = last.mode === 'study' || last.mode === 'meditate' ? last.mode : at.id === 1 ? getFirstMode() : getRecapMode();
  if (at.id !== 1 && getSessionStatus(at, mode).key !== 'done') return { kind: 'resume', session: at, mode: mode };
  const left = getStoryProgress(list).filter((p) => p.key !== 'done');
  const next = left.find((p) => p.id > at.id) || left[0];
  return next ? { kind: 'next', session: byId(next.id), mode: mode } : { kind: 'finished', session: null, mode: mode };
}

window.getStoryProgress = getStoryProgress;
window.getNextStep = getNextStep;
window.useLocalStorage = useLocalStorage;
window.getSessionParts = getSessionParts;
window.getSessionStatus = getSessionStatus;
window.RECAP_REVIEW_ID = RECAP_REVIEW_ID;
window.recapStorageKey = recapStorageKey;
window.getRecapMode = getRecapMode;
window.getFirstMode = getFirstMode;
window.setRecapMode = setRecapMode;

/* ── Pictures: use a lighter copy where the picture is shown small ────────
   size 'small' (240px) for thumbnails, 'medium' (960px) for cards and page
   headers. make_thumbnails.py makes the copies and lists them in
   image-sizes.js; anything not listed falls back to the full picture. */
function OTImg(src, size) {
  const m = /^(assets\/img\/)([^\/]+)$/.exec(src || '');
  return m && (window.OT_IMG_COPIES || []).indexOf(m[2]) !== -1 ? m[1] + size + '/' + m[2] : src;
}
window.OTImg = OTImg;

/* ── Pop-ups: one behaviour for every dialog ──────────────────────────────
   While `active`: focus moves into the box, Tab stays inside it, Escape closes
   it, and the page behind keeps still. When it closes, focus goes back to
   where it was. Put the returned ref on the dialog element. */
function useDialog(active, onClose, opts) {
  const ref = useRefH(null);
  const close = useRefH(onClose);
  close.current = onClose;
  const lock = !(opts && opts.lock === false);
  useEffectH(() => {
    const box = ref.current;
    if (!active || !box) return;
    const before = document.activeElement;
    const root = document.documentElement;
    const oldOverflow = root.style.overflow, oldPad = root.style.paddingRight;
    if (lock) {
      const bar = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      if (bar > 0) root.style.paddingRight = bar + 'px';
    }
    box.setAttribute('tabindex', '-1');
    box.focus({ preventScroll: true });
    function onKey(e) {
      if (e.key === 'Escape') {e.preventDefault();e.stopPropagation();close.current();return;}
      if (e.key !== 'Tab') return;
      const items = Array.from(box.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter((el) => el.getClientRects().length);
      if (!items.length) {e.preventDefault();return;}
      const first = items[0], last = items[items.length - 1], at = document.activeElement;
      if (!box.contains(at)) {e.preventDefault();first.focus();} else
      if (e.shiftKey && (at === first || at === box)) {e.preventDefault();last.focus();} else
      if (!e.shiftKey && at === last) {e.preventDefault();first.focus();}
    }
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      root.style.overflow = oldOverflow;
      root.style.paddingRight = oldPad;
      if (before && before !== document.body && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [active]);
  return ref;
}
window.useDialog = useDialog;

/* Parse "range|title\nrange|title" → [{range,title}, ...] */
function parseDivisions(raw) {
  if (!raw) return [];
  return raw.split(/\r?\n/).map((line) => {
    const idx = line.indexOf("|");
    if (idx < 0) return { range: line.trim(), title: "" };
    return { range: line.slice(0, idx).trim(), title: line.slice(idx + 1).trim() };
  }).filter((x) => x.range);
}

/* Parse "label|url\nlabel|url" → [{label,url}, ...] */
function parseFurtherStudy(raw) {
  if (!raw) return [];
  return raw.split(/\r?\n/).map((line) => {
    const idx = line.indexOf("|");
    if (idx < 0) return null;
    const label = line.slice(0, idx).trim();
    const url = line.slice(idx + 1).trim();
    if (!label || !url) return null;
    return { label, url };
  }).filter(Boolean);
}

/* PassageRef — Bible reference chips. Rendered as plain <span> text so that
   RefTagger can add hover-to-read tooltips automatically. RefTagger handles
   the click-to-open-Bible-Gateway behaviour via linksOpenBibleGW:true.      */
/* References sit inside sentences, so they stay <span>s that wrap with the text,
   but they act as buttons for the keyboard and for screen readers. */
const REF_BUTTON = { role: "button", tabIndex: 0, "aria-haspopup": "dialog" };
window.OT_REF_BUTTON = REF_BUTTON;
/* Split a reference string into individually-resolvable references, carrying
   book + chapter forward so each piece is a complete lookup:
     "Hebrews 9:1; 9:11-14"        -> ["Hebrews 9:1", "Hebrews 9:11-14"]
     "Revelation 21:1-5 & 22:1-5"  -> ["Revelation 21:1-5", "Revelation 22:1-5"]
   Shared by PassageRef AND the inline linkifier (window.linkifyRefs) so a
   combined ref ("A & B") can never reach the verse API as one unresolvable
   string, in any view. */
function splitBibleRef(refs) {
  if (!refs) return [];
  const raw = String(refs).replace(/[‐-―−]/g, '-');
  const parts = raw.split(/\s*[;&]\s*|(?:,\s*(?=[1-3]?\s*[A-Z]))/g).
  map((s) => s.trim()).filter(Boolean);
  let lastBook = '', lastChap = '';
  return parts.map((p) => {
    const m = p.match(/^((?:[1-3]\s+)?[A-Za-z][A-Za-z.]*)\s+(\d+)/);
    if (m) {lastBook = m[1].trim();lastChap = m[2];return p;}
    if (/^\d{1,3}:/.test(p) && lastBook) {lastChap = p.match(/^(\d+):/)[1];return lastBook + ' ' + p;}
    if (/^\d{1,3}(?:[-–]\d+)?$/.test(p) && lastBook && lastChap) return lastBook + ' ' + lastChap + ':' + p;
    return p;
  });
}

function PassageRef({ refs, className, plain }) {
  if (!refs) return null;
  /* Inside another button a reference is just text; a button can't hold a button. */
  if (plain) return /*#__PURE__*/React.createElement("span", { className: "passage-refs " + (className || "") }, String(refs));
  // Normalise unicode dashes so RefTagger recognises verse ranges (5–13 → 5-13).
  const raw = String(refs).replace(/[\u2010-\u2015\u2212]/g, '-');
  // Split on ";", "&", and book-introducing "," — each piece becomes its own
  // chip. "&" matters because the verse API can't resolve "A & B" as one ref,
  // so "Revelation 21:1-5 & 22:1-5" must become two resolvable chips.
  const parts = raw.split(/\s*[;&]\s*|(?:,\s*(?=[1-3]?\s*[A-Z]))/g).
  map((s) => s.trim()).filter(Boolean);
  // Carry book + chapter forward so partial segments become full references:
  //   "Hebrews 9:1; 9:11-14"        → 2nd chip "Hebrews 9:11-14"
  //   "Revelation 21:1-5 & 22:1-5"  → 2nd chip "Revelation 22:1-5"
  //   "John 5:39-40 & 46"           → 2nd chip "John 5:46" (verse-only carry)
  let lastBook = '', lastChap = '';
  const withBook = parts.map((p) => {
    const m = p.match(/^((?:[1-3]\s+)?[A-Za-z][A-Za-z.]*)\s+(\d+)/);
    if (m) {lastBook = m[1].trim();lastChap = m[2];return p;}
    if (/^\d{1,3}:/.test(p) && lastBook) {lastChap = p.match(/^(\d+):/)[1];return lastBook + ' ' + p;}
    if (/^\d{1,3}(?:[-–]\d+)?$/.test(p) && lastBook && lastChap) return lastBook + ' ' + lastChap + ':' + p;
    return p;
  });
  return (/*#__PURE__*/
    React.createElement("span", { className: "passage-refs " + (className || "") },
    withBook.map((p, i) => /*#__PURE__*/
    React.createElement("span", _extends({ key: i, className: "passage-ref" }, REF_BUTTON), p)
    )
    ));

}

/* Bible references: hover (desktop) or tap (mobile) shows the ESV passage in a
   popup, fetched from Faithlife's public Biblia CDN via JSONP — the same data
   RefTagger used — driven by our own code since RefTagger v2 no longer tags our
   dynamically-rendered refs. Tapping no longer jumps straight to the website;
   the popup carries a "See more" button to open Bible Gateway. Covers every
   .passage-ref (PassageRef + linkifyRefs). */
(function () {
  if (typeof document === 'undefined' || (typeof window !== 'undefined' && window.__otRefHover)) return;
  if (typeof window !== 'undefined') window.__otRefHover = true;
  var cache = {}, tip = null, hideTimer = null, enterTimer = null, n = 0;
  var opener = null;      // the reference this pop-up belongs to
  var pinned = false;     // opened by click, tap or keyboard: stays until closed
  function bgUrl(ref) { return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=ESV'; }
  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.className = 'otref-tip';
    tip.setAttribute('role', 'dialog');
    tip.innerHTML = '<div class="otref-tip__head"><span class="otref-tip__ref"></span>' +
                    '<button type="button" class="otref-tip__close" aria-label="Close the passage">✕</button></div>' +
                    '<div class="otref-tip__body" tabindex="0" aria-live="polite"></div>' +
                    '<div class="otref-tip__foot"><a class="otref-tip__more" target="_blank" rel="noopener">See more on Bible Gateway →</a></div>';
    document.body.appendChild(tip);
    tip.querySelector('.otref-tip__close').addEventListener('click', function () {close(true);});
    tip.addEventListener('mouseenter', function () {clearTimeout(hideTimer);});
    tip.addEventListener('mouseleave', hide);
    return tip;
  }
  function isOpen() {return !!tip && tip.classList.contains('is-on');}
  /* Under the reference, or above it when there is no room below. */
  function place(span) {
    var r = span.getBoundingClientRect(), t = ensureTip(), page = document.documentElement;
    t.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + page.clientWidth - t.offsetWidth - 12)) + 'px';
    var below = r.bottom + 8, above = r.top - 8 - t.offsetHeight;
    var fits = below + t.offsetHeight <= page.clientHeight - 8;
    t.style.top = (window.scrollY + (!fits && above >= 8 ? above : below)) + 'px';
  }
  function show(span, ref, html) {
    var t = ensureTip();
    opener = span;
    t.setAttribute('aria-label', ref + ', ESV');
    t.querySelector('.otref-tip__ref').textContent = ref + ' · ESV';
    t.querySelector('.otref-tip__body').innerHTML = html;
    t.querySelector('.otref-tip__more').href = bgUrl(ref);
    place(span);
    t.classList.add('is-on');
  }
  function close(returnFocus) {
    clearTimeout(hideTimer);clearTimeout(enterTimer);
    if (!isOpen()) return;
    tip.classList.remove('is-on');
    pinned = false;
    if (returnFocus && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }
  function hide() {if (!pinned) hideTimer = setTimeout(function () {if (!pinned) close(false);}, 140);}
  function fetchVerse(ref, cb) {
    if (cache[ref]) {cb(cache[ref]);return;}
    var cbName = '__otref_cb_' + n++, s = document.createElement('script'), done = false;
    function finish(html) {
      if (done) return;
      done = true;
      if (html) cache[ref] = html;
      window[cbName] = function () {};   // a late answer is ignored
      if (s.parentNode) s.parentNode.removeChild(s);
      cb(html);
    }
    window[cbName] = function (d) {finish(d && d.content || '');};
    s.onerror = function () {finish('');};
    s.src = 'https://reftagger.bibliacdn.com/bible/ESV/' + encodeURIComponent(ref) + '?target=reftagger&callback=' + cbName + '&noInlineStyle=true';
    document.head.appendChild(s);
    setTimeout(function () {finish('');}, 8000);
  }
  /* Click, tap or keyboard: open at once, then fill in the passage. */
  function openPinned(span, fromKeyboard) {
    stripTitle(span);
    clearTimeout(hideTimer);clearTimeout(enterTimer);
    var ref = (span.textContent || '').trim();
    if (!ref) return;
    pinned = true;
    show(span, ref, cache[ref] || '<p>Loading the passage…</p>');
    if (fromKeyboard) tip.querySelector('.otref-tip__close').focus({ preventScroll: true });
    if (!cache[ref]) fetchVerse(ref, function (html) {
      if (opener === span && isOpen()) show(span, ref, html || '<p>This passage couldn’t be loaded here. Use “See more” below to read it.</p>');
    });
  }
  // Strip any native browser tooltip ("Read … (ESV)") off references so it can
  // never overlap our own popup — now and for any future-rendered ref.
  function stripTitle(span) {if (span && span.hasAttribute('title')) span.removeAttribute('title');}
  function refAt(e) {return e.target && e.target.closest ? e.target.closest('.passage-ref') : null;}
  document.addEventListener('mouseover', function (e) {
    var span = refAt(e);
    if (!span || pinned) return;
    stripTitle(span);
    clearTimeout(hideTimer);clearTimeout(enterTimer);
    var ref = (span.textContent || '').trim();
    if (!ref) return;
    enterTimer = setTimeout(function () {fetchVerse(ref, function (html) {if (html && !pinned) show(span, ref, html);});}, 130);
  });
  document.addEventListener('mouseout', function (e) {
    if (!refAt(e)) return;
    clearTimeout(enterTimer);hide();
  });
  /* Click / tap shows the popup — it no longer jumps straight to the website
     (the "See more" button in the popup opens Bible Gateway). On mobile, where
     there is no hover, this is how the passage is read. */
  document.addEventListener('click', function (e) {
    var span = refAt(e);
    if (span) {e.preventDefault();openPinned(span, false);return;}
    if (!(e.target && e.target.closest && e.target.closest('.otref-tip'))) close(false);
  });
  /* Capture on window, so Escape closes the passage before any dialog under it. */
  window.addEventListener('keydown', function (e) {
    var span = refAt(e);
    if (span && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault();e.stopPropagation();openPinned(span, true);return;}
    if (e.key === 'Escape' && isOpen()) {e.preventDefault();e.stopPropagation();close(true);}
  }, true);
  window.OT_closePassage = function () {close(false);};
})();

/* Section divider — horizontal rule + chip with label/sub. */
function SectionDivider({ id, label, sub }) {
  return (/*#__PURE__*/
    React.createElement("div", _extends({ className: "secdiv" }, id ? { id } : {}), /*#__PURE__*/
    React.createElement("span", { className: "secdiv__rule" }), /*#__PURE__*/
    React.createElement("div", { className: "secdiv__chip" }, /*#__PURE__*/
    React.createElement("span", { className: "secdiv__label" }, label),
    sub ? /*#__PURE__*/React.createElement("span", { className: "secdiv__sub" }, sub) : null
    ), /*#__PURE__*/
    React.createElement("span", { className: "secdiv__rule" })
    ));

}

/* Decorative section divider — a thin rule broken by a small medallion
   (· ✝ ·) where the threads of the story meet in Christ. Purely visual. */
function ThreadDivider() {
  return (/*#__PURE__*/
    React.createElement("div", { className: "thread-divider", "aria-hidden": "true" }, /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__line" }), /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__med" }, /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__dot" }), /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__cross" }, "✝"), /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__dot" })
    ), /*#__PURE__*/
    React.createElement("span", { className: "thread-divider__line thread-divider__line--r" })
    ));

}
window.ThreadDivider = ThreadDivider;

/* Mini-map scrubber — timeline above the subway view. */
function ScrubMap({ sessions, selectedSession, onSelectSession }) {
  return (/*#__PURE__*/
    React.createElement("div", { className: "scrubmap", "aria-label": "Session timeline" }, /*#__PURE__*/
    React.createElement("div", { className: "scrubmap__ticks" },
    sessions.map((s) => /*#__PURE__*/
    React.createElement("button", {
      key: s.id,
      className: "scrubmap__tick" + (selectedSession === s.id ? " is-on" : ""),
      onClick: () => onSelectSession(s.id),
      title: `S${String(s.id).padStart(2, '0')} · ${s.topic.split('\n')[0]}` }, /*#__PURE__*/

    React.createElement("span", null, String(s.id).padStart(2, '0'))
    )
    )
    )
    ));

}

window.parseDivisions = parseDivisions;
window.parseFurtherStudy = parseFurtherStudy;
window.PassageRef = PassageRef;
window.splitBibleRef = splitBibleRef;
window.SectionDivider = SectionDivider;
window.ScrubMap = ScrubMap;

/* ── v28: backup export / import of all saved answers ─────────────────── */
function OT_exportAnswers() {
  const data = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf('OT_') === 0) data[k] = localStorage.getItem(k);
    }
  } catch (e) {alert('Could not read saved answers: ' + e.message);return;}
  const payload = { app: 'OT_RECAP_BACKUP', version: 1, exported: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();const pad = (n) => String(n).padStart(2, '0');
  a.download = 'ot-recap-answers-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(() => {try {URL.revokeObjectURL(a.href);} catch (e) {}}, 2000);
}
function OT_importAnswers() {
  const input = document.createElement('input');
  input.type = 'file';input.accept = '.json,application/json';
  input.onchange = () => {
    const f = input.files && input.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        if (!payload || payload.app !== 'OT_RECAP_BACKUP' || !payload.data) {alert("That file doesn't look like an OT Recap backup.");return;}
        const keys = Object.keys(payload.data).filter((k) => k.indexOf('OT_') === 0);
        if (!keys.length) {alert('No saved answers found in that file.');return;}
        if (!window.confirm('Import ' + keys.length + ' saved item(s) from ' + (payload.exported ? payload.exported.slice(0, 10) : 'backup') + '? Matching answers on this device will be overwritten.')) return;
        keys.forEach((k) => {try {localStorage.setItem(k, payload.data[k]);} catch (e) {}});
        alert('Backup imported — reloading to show your answers.');
        location.reload();
      } catch (e) {alert('Could not import: ' + e.message);}
    };
    reader.readAsText(f);
  };
  input.click();
}
window.OT_exportAnswers = OT_exportAnswers;
window.OT_importAnswers = OT_importAnswers;

/* ── OTIcon — thin line icons (Standing Table "Intake" style) ──────────────
   Replaces the old text glyphs (≡ ↻ ✎ ❀ ✍ ⊞ ▦ ❖ ?) so icons look the same on
   every phone and computer. Decorative: always aria-hidden; the button text
   or aria-label says what it does. Usage: OTIcon('back') or OTIcon('book', 18). */
const OT_ICON_PATHS = {
  back: 'M12.5 4.5L7 10l5.5 5.5',
  list: 'M4 5.5h12M4 10h12M4 14.5h12',
  pen: 'M4 16l1-4 8-8 3 3-8 8zM11.5 5.5l3 3',
  recap: 'M15.5 8.5A6 6 0 0 0 4.6 7M4.5 11.5A6 6 0 0 0 15.4 13M4.5 3.8V7h3.2M15.5 16.2V13h-3.2',
  book: 'M10 5.5C8.5 4.3 6 4 3.5 4.5v10c2.5-.5 5-.2 6.5 1 1.5-1.2 4-1.5 6.5-1v-10C14 4 11.5 4.3 10 5.5zM10 5.5v10',
  leaf: 'M5 15c0-6 4-10 11-10 0 7-4 11-10 11M5 15l6-6',
  grid: 'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
  threads: 'M3 6c4 0 5 8 14 8M3 14c4 0 5-8 14-8M3 10h14',
  matrix: 'M3.5 3.5h13v13h-13zM3.5 8h13M3.5 12.5h13M8 3.5v13M12.5 3.5v13',
  help: 'M10 3.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M8 8.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1V12M10 14.2v.1',
  arrow: 'M4.5 10h11M11 5.5l4.5 4.5-4.5 4.5',
  play: 'M7 4.8v10.4L15 10z',
  check: 'M4.8 10.3l3.3 3.3 7-7.4',
  eye: 'M2.5 10S5.5 4.8 10 4.8 17.5 10 17.5 10 14.5 15.2 10 15.2 2.5 10 2.5 10zM10 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  kingdom: 'M3.5 14.5h13M4 14.5L3 6.5l4 3 3-5 3 5 4-3-1 8',
  salvation: 'M10 3v14M5.5 7.5h9',
  promises: 'M3 15a7 7 0 0 1 14 0M6.5 15a3.5 3.5 0 0 1 7 0'
};
function OTIcon(name, size) {
  const d = OT_ICON_PATHS[name];
  if (!d) return null;
  const s = size || 16;
  return React.createElement("svg", { className: "ot-icon ot-icon--" + name, width: s, height: s, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", focusable: "false" },
    React.createElement("path", { d: d, stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" }));
}
window.OTIcon = OTIcon;

/* ── The story line: three threads woven together, ending at the cross ──────
   With `progress` it carries one dot per session (filled = done, a dot inside
   = started, the large one = where you are). Without it, it is decoration. */
function OTStoryLine({ progress, current, label, names, width, height }) {
  const box = useRefH(null);
  const [measured, setMeasured] = useStateH(0);
  useEffectH(() => {
    const el = box.current;
    if (width || !el) return;
    const read = () => setMeasured(Math.round(el.clientWidth));
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  const w = width || measured || 350, big = w > 640;
  const amp = big ? 24 : 13, h = height || (big ? 84 : 74), mid = h / 2;
  const cross = w - (big ? 26 : 16), end = cross - (big ? 14 : 4);
  const turns = Math.max(3, Math.round(end / (big ? 125 : 92))), step = (end - 4) / turns;
  function strand(up) {
    let d = '', x = 2, y = mid + (up ? -amp : amp);
    d = 'M' + x + ' ' + y;
    for (let i = 1; i <= turns; i++) {
      const y2 = i === turns ? mid : 2 * mid - y;
      d += 'C' + (x + step * 0.4).toFixed(1) + ' ' + y + ' ' + (x + step * 0.6).toFixed(1) + ' ' + y2 + ' ' + (x + step).toFixed(1) + ' ' + y2;
      x += step;y = y2;
    }
    return d;
  }
  const line = (d, colour) => React.createElement("path", { d: d, stroke: colour, strokeWidth: big ? 4 : 3, fill: "none", strokeLinecap: "round" });
  const dots = progress || [];
  const x0 = big ? 24 : 11, gap = dots.length > 1 ? (end - (big ? 34 : 22) - x0) / (dots.length - 1) : 0;
  const r = Math.min(big ? 7.5 : 5, gap * 0.31), at = (i) => x0 + gap * i;
  return (
    React.createElement("div", { className: "ot-line", ref: box },
    React.createElement("svg", { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, focusable: "false",
      role: label ? "img" : undefined, "aria-label": label || undefined, "aria-hidden": label ? undefined : "true" },
    line(strand(true), '#b7873b'), line(strand(false), 'var(--c-promises)'), line('M2 ' + mid + 'H' + end, 'var(--c-salvation)'),
    dots.map((p, i) => p.id === current ?
    React.createElement("g", { key: p.id },
    React.createElement("circle", { cx: at(i), cy: mid, r: r * 1.95, fill: 'var(--ink)' }),
    React.createElement("circle", { cx: at(i), cy: mid, r: r * 0.75, fill: '#f2c879' })) :
    React.createElement("g", { key: p.id },
    React.createElement("circle", { cx: at(i), cy: mid, r: r, fill: p.key === 'done' ? 'var(--ink)' : '#fffdf8', stroke: 'var(--ink)', strokeWidth: 1.6 }),
    p.key === 'started' ? React.createElement("circle", { cx: at(i), cy: mid, r: r * 0.4, fill: 'var(--ink)' }) : null)),
    React.createElement("path", { d: 'M' + cross + ' ' + (mid - (big ? 28 : 17)) + 'v' + (big ? 60 : 36) + 'M' + (cross - (big ? 17 : 10)) + ' ' + (mid - (big ? 11 : 6)) + 'h' + (big ? 34 : 20), stroke: 'var(--ink)', strokeWidth: big ? 5 : 3, strokeLinecap: "round" })
    ),
    big && names && dots.length ?
    React.createElement("div", { className: "ot-line__names", "aria-hidden": "true" },
    names.map((c) => {
      const from = dots.findIndex((p) => p.id === c.from), to = dots.findIndex((p) => p.id === c.to);
      return React.createElement("span", { key: c.name, className: current >= c.from && current <= c.to ? "is-on" : "", style: { left: (at(from) + at(to)) / 2 + 'px' } }, c.name);
    })) : null
    ));
}
window.OTStoryLine = OTStoryLine;
