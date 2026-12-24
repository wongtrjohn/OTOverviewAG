/* RecapMode — the full-page, session-selectable recap experience.

   Flow:
   1. Landing: a vertical list of "S## · Book Chapter · Topic" for the user
      to pick from (no glance-at-everything wall of cards like before).
   2. Selected: the session's cover (picture, passage, Starting Question, the
      mode, its six parts, one main button), then a top-to-bottom guided recap:
      • Before you begin… (contextTone)
      • Passage Divisions click-to-reveal, then ONE CARD PER DIVISION,
        clickable; each card opens Q1-Q3 (prompt → user types → show hint →
        reveal suggested answer) and a Mini Summary click-to-reveal at the
        end of each division.
      • Main Point — type your guess, then reveal (bold + Key Verse).
      • Three Threads — pick which threads you think this passage covers,
        then reveal Kingdom / Salvation / Promises content in separate boxes.
      • New Testament Fulfilment — type how the study applies to NT
        believers; Christ's fulfilment shows directly, with God's Character
        & Intent vs Mankind's Sinfulness & Limitations in an optional reveal.
      • Apply This Week click-to-reveal.
      • Recap — Test Yourself (cloze fill-in-the-blanks).
      • Further Study Links.                                            */

const { useState: useStateR, useMemo: useMemoR, useEffect: useEffectR, useLayoutEffect: useLayoutEffectR, useRef: useRefR } = React;

/* ────────────────── small helpers ────────────────── */

function CR_Collapsible({ label, hint, kind, defaultOpen, children, onToggle, step }) {
  const [open, setOpen] = useStateR(!!defaultOpen);
  function toggleOpen() {setOpen((v) => {const nv = !v;if (onToggle) onToggle(nv);return nv;});}
  return (/*#__PURE__*/
    React.createElement("section", { className: "rc-collapse" + (open ? " is-open" : "") + (kind ? " rc-collapse--" + kind : "") }, /*#__PURE__*/
    React.createElement("button", { className: "rc-collapse__head", onClick: toggleOpen, "aria-expanded": open },
    step ? /*#__PURE__*/React.createElement("span", { className: "rc-collapse__step", "aria-hidden": "true" }, step) : null, /*#__PURE__*/
    React.createElement("span", { className: "rc-collapse__chev" }, open ? "▾" : "▸"), /*#__PURE__*/
    React.createElement("span", { className: "rc-collapse__label" }, label),
    !open && hint ? /*#__PURE__*/React.createElement("span", { className: "rc-collapse__hint" }, hint) : null
    ),
    open ? /*#__PURE__*/React.createElement("div", { className: "rc-collapse__body" }, children) : null
    ));

}

/* Reveal-answer pill — click to reveal the suggested answer (3B). */
function CR_RevealAnswer({ answer }) {
  const [shown, setShown] = useStateR(false);
  if (!answer) return null;
  return (/*#__PURE__*/
    React.createElement("div", { className: "rc-revealans" },
    !shown ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary", onClick: () => setShown(true) }, "Show suggested answer"

    ) : /*#__PURE__*/

    React.createElement("div", { className: "rc-revealans__box" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-revealans__label" }, "SUGGESTED ANSWER"), /*#__PURE__*/
    React.createElement("p", { className: "rc-revealans__text" }, answer), /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost rc-btn--sm", onClick: () => setShown(false) }, "hide")
    )

    ));

}

/* A scratchpad — labelled textarea the user types their attempt into. */
function CR_Scratchpad({ label, placeholder, value, onChange, rows }) {
  return (/*#__PURE__*/
    React.createElement("label", { className: "rc-scratch" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-scratch__label" }, label), /*#__PURE__*/
    React.createElement("textarea", {
      className: "rc-scratch__field",
      rows: rows || 3,
      placeholder: placeholder || "Type your attempt here… (just for you, never stored on a server)",
      value: value,
      onChange: (e) => onChange(e.target.value) }
    )
    ));

}

/* ────────────────── Division Q&A card ────────────────── */

function CR_QuestionRow({ idx, q, initValue, onAttemptChange }) {
  const [attempt, setAttempt] = useStateR(initValue || "");
  const [showHint, setShowHint] = useStateR(false);
  const [showAnswer, setShowAnswer] = useStateR(false);
  if (!q || !q.prompt) return null;
  function handleChange(v) {setAttempt(v);if (onAttemptChange) onAttemptChange(v);}
  return (/*#__PURE__*/
    React.createElement("div", { className: "rc-question" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-question__head" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-question__num" }, "Q", idx), /*#__PURE__*/
    React.createElement("p", { className: "rc-question__prompt" }, q.prompt)
    ), /*#__PURE__*/
    React.createElement("textarea", {
      className: "rc-question__field",
      "aria-label": "Your answer to question " + idx + ": " + q.prompt,
      rows: 2,
      placeholder: "Your answer\u2026",
      value: attempt,
      onChange: (e) => handleChange(e.target.value) }
    ), /*#__PURE__*/
    React.createElement("div", { className: "rc-question__btnrow" },
    q.hint ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost", onClick: () => setShowHint((v) => !v) },
    showHint ? "Hide hint" : "Show hint"
    ) :
    null,
    q.answer ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary", onClick: () => setShowAnswer((v) => !v) },
    showAnswer ? "Hide suggested answer" : "Show suggested answer"
    ) :
    null
    ),
    showHint && q.hint ? /*#__PURE__*/
    React.createElement("p", { className: "rc-question__hint" }, "\uD83D\uDCA1 ", q.hint) :
    null,
    showHint && q.image ? /*#__PURE__*/
    React.createElement("figure", { className: "rc-question__image" }, /*#__PURE__*/
    React.createElement("img", { src: q.image, alt: q.imageAlt || '', loading: "lazy" }),
    q.imageAlt ? /*#__PURE__*/React.createElement("figcaption", null, q.imageAlt) : null
    ) :
    null,
    showAnswer && q.answer ? /*#__PURE__*/
    React.createElement("div", { className: "rc-question__answer" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-question__answer-label" }, "Suggested answer"), /*#__PURE__*/
    React.createElement("p", null, q.answer)
    ) :
    null
    ));

}

function CR_DivisionCard({ div, detail, sessionId, index, divSaved, onDivSave }) {
  const [open, setOpen] = useStateR(false);
  const PassageRef = window.PassageRef;
  const questions = detail && detail.questions ? detail.questions.filter((q) => q && q.prompt) : [];
  const summary = detail && detail.summary;
  const saved = divSaved || {};
  function handleQChange(qIdx, val) {
    if (onDivSave) onDivSave({ ...saved, ['q' + (qIdx + 1)]: val });
  }
  /* re-tag Bible refs when card opens */
  useEffectR(() => {
    if (open) {
      const t = setTimeout(() => {
        try {
          if (typeof refTagger !== 'undefined' && refTagger.tag) {
            const el = document.querySelector('.rc-mode__body') || document.body;
            refTagger.tag(el);
          }
        } catch (_) {}
      }, 180);
      return () => clearTimeout(t);
    }
  }, [open]);
  return (/*#__PURE__*/
    React.createElement("article", { className: "rc-divcard" + (open ? " is-open" : "") }, /*#__PURE__*/
    React.createElement("button", { className: "rc-divcard__head", onClick: () => setOpen((v) => !v), "aria-expanded": open }, /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__chev" }, open ? "▾" : "▸"), /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__index" }, "Division ", index), /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__range" }, /*#__PURE__*/
    React.createElement(PassageRef, { refs: div.range, plain: true })
    ),
    div.title ? /*#__PURE__*/React.createElement("span", { className: "rc-divcard__title" }, div.title) : null,
    !open ? /*#__PURE__*/React.createElement("span", { className: "rc-divcard__cta" }, "click to open questions \u2192") : null
    ),
    open ? /*#__PURE__*/
    React.createElement("div", { className: "rc-divcard__body" }, /*#__PURE__*/
    React.createElement("p", { className: "rc-divcard__read" }, "Read ", /*#__PURE__*/React.createElement(PassageRef, { refs: div.range })),
    questions.length ? /*#__PURE__*/
    React.createElement("div", { className: "rc-divcard__questions" },
    questions.slice(0, 3).map((q, i) => /*#__PURE__*/
    React.createElement(CR_QuestionRow, { key: i, idx: i + 1, q: q,
      initValue: saved['q' + (i + 1)] || '',
      onAttemptChange: (v) => handleQChange(i, v) })
    )
    ) : /*#__PURE__*/

    React.createElement("p", { className: "rc-divcard__empty" }, "No questions for this part. Read it and note what stands out."
    ),
    summary ? /*#__PURE__*/

    React.createElement(CR_Collapsible, { label: `Mini Summary — ${div.title || div.range}`, kind: "summary",
      hint: saved.sumRevealed ? "click to hide" : "click to reveal",
      defaultOpen: !!saved.sumRevealed,
      onToggle: (o) => {if (onDivSave) onDivSave({ sumRevealed: o });} }, /*#__PURE__*/
    React.createElement("p", { className: "rc-divcard__summary" }, summary)
    ) : null
    ) :
    null
    ));

}

/* ────────────────── 3 Threads (user-picks-then-reveal) ────────────────── */

function CR_ThreadsBlock({ session, themes, initPicked, initRevealed, onChange }) {
  const [picked, setPicked] = useStateR(() => new Set(initPicked || []));
  const [revealed, setRevealed] = useStateR(!!initRevealed);
  const threadIds = ['kingdom', 'salvation', 'promises'];
  const threadObjs = threadIds.map((id) => themes.find((t) => t.id === id)).filter(Boolean);
  function togglePick(id) {
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      if (onChange) onChange({ picked: [...next], revealed });
      return next;
    });
  }
  function handleReveal() {
    setRevealed(true);
    if (onChange) onChange({ picked: [...picked], revealed: true });
  }
  return (/*#__PURE__*/
    React.createElement("div", { className: "rc-threads" }, /*#__PURE__*/
    React.createElement("p", { className: "rc-threads__lede" }, "Before revealing, pick which of the 3 threads you think this passage covers."

    ), /*#__PURE__*/
    React.createElement("div", { className: "rc-threads__picker" },
    threadObjs.map((t) => /*#__PURE__*/
    React.createElement("button", {
      key: t.id,
      type: "button",
      "aria-pressed": picked.has(t.id),
      className: "rc-threadchip" + (picked.has(t.id) ? " is-on" : ""),
      style: { '--theme-color': `var(--c-${t.id})`, '--theme-soft': `var(--c-${t.id}-soft)` },
      onClick: () => togglePick(t.id) }, /*#__PURE__*/

    React.createElement("span", { className: "rc-threadchip__check", "aria-hidden": "true" }, picked.has(t.id) ? "✓" : ""), /*#__PURE__*/
    React.createElement("span", { className: "rc-threadchip__glyph" }, t.glyph), /*#__PURE__*/
    React.createElement("span", { className: "rc-threadchip__label" }, t.label)
    )
    )
    ),
    !revealed ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary rc-btn--lg", onClick: handleReveal }, "Reveal related threads \u2192"

    ) : /*#__PURE__*/

    React.createElement("div", { className: "rc-threads__reveal" },
    threadObjs.map((t) => {
      const content = (session[t.key] || '').trim();
      const isPresent = !!content;
      const wasPicked = picked.has(t.id);
      return (/*#__PURE__*/
        React.createElement("article", {
          key: t.id,
          className: "rc-threadbox" + (
          isPresent ? " is-present" : " is-absent") + (
          wasPicked && isPresent ? " is-correct" : "") + (
          wasPicked && !isPresent ? " is-wrong" : ""),
          style: { '--theme-color': `var(--c-${t.id})`, '--theme-soft': `var(--c-${t.id}-soft)` } }, /*#__PURE__*/

        React.createElement("header", { className: "rc-threadbox__head" }, /*#__PURE__*/
        React.createElement("span", { className: "rc-threadbox__glyph" }, t.glyph), /*#__PURE__*/
        React.createElement("span", { className: "rc-threadbox__label" }, t.label),
        isPresent ? /*#__PURE__*/
        React.createElement("span", { className: "rc-threadbox__tag" }, "in this passage") : /*#__PURE__*/
        React.createElement("span", { className: "rc-threadbox__tag is-absent" }, "not foregrounded here"),
        wasPicked && isPresent ? /*#__PURE__*/React.createElement("span", { className: "rc-threadbox__judge is-good" }, "\u2713 correct") : null,
        wasPicked && !isPresent ? /*#__PURE__*/React.createElement("span", { className: "rc-threadbox__judge is-bad" }, "\u2014 not in this one") : null
        ),
        isPresent ? /*#__PURE__*/
        React.createElement("p", { className: "rc-threadbox__body" }, window.renderInline ? window.renderInline(content, "rtb" + t.id + "_") : content) : /*#__PURE__*/

        React.createElement("p", { className: "rc-threadbox__empty" }, "This thread isn't foregrounded in this passage \u2014 it's developed elsewhere in the OT.")

        ));

    })
    )

    ));

}

/* ────────────────── Section Tile (design box style) ────────────────── */
/* The parts of a session, in order. The cover and the parts themselves both
   read their names from here. */
const CR_PARTS = {
  study: [
  ['divisions', 'Divisions'], ['mainpoint', 'Main Point'], ['threads', 'Three Threads'],
  ['tension', 'New Testament Fulfilment'], ['apply', 'Apply to Me'], ['pray', 'Pause & Pray']],
  meditate: [
  ['divisions', 'Mini Summaries'], ['mainpoint', 'Main Point'], ['threads', 'Reflect — Old Testament'],
  ['tension', 'New Testament Fulfilment'], ['apply', 'Reflect — New Testament'], ['pray', 'Pause & Pray']]
};
function partName(mode, tone) {return (CR_PARTS[mode].find((p) => p[0] === tone) || [])[1];}

/* Bring something under the sticky bar into view and give it the focus. */
function goToEl(el, focusEl) {
  if (!el) return;
  if (focusEl) focusEl.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

const CR_TILE_GLYPH = { divisions: '§', mainpoint: '◆', threads: '❖', tension: '✝', apply: '✎', pray: '✦', recap: '↻' };
function CR_SectionTile({ tone, step, label, sublabel, defaultOpen, children, done, onOpen, ask }) {
  const [open, setOpen] = useStateR(!!defaultOpen);
  const boxRef = useRefR(null);
  /* The cover asks for a part by name; a new `ask` object each time. */
  useEffectR(() => {
    if (!ask || ask.tone !== tone) return;
    if (!open) {setOpen(true);if (onOpen) onOpen();}
    goToEl(boxRef.current, boxRef.current && boxRef.current.querySelector('.rc-tile__head'));
  }, [ask]);
  function toggle() {
    setOpen((v) => !v);
    if (!open && onOpen) onOpen();
  }
  return (/*#__PURE__*/
    React.createElement("article", { ref: boxRef, className: "rc-tile rc-tile--" + tone + (open ? " is-open" : "") + (done ? " is-done" : "") }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tile__watermark", "aria-hidden": "true" }, CR_TILE_GLYPH[tone] || '✦'), /*#__PURE__*/
    React.createElement("button", { className: "rc-tile__head", onClick: toggle, "aria-expanded": open }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tile__step", "aria-hidden": "true" }, done ? /*#__PURE__*/React.createElement("svg", { width: 15, height: 15, viewBox: "0 0 20 20", fill: "none", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: "M4.8 10.3l3.3 3.3 7-7.4", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" })) : step), /*#__PURE__*/
    React.createElement("span", { className: "rc-tile__textcol" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tile__label" }, label, done ? /*#__PURE__*/React.createElement("span", { className: "sr-only" }, " (done)") : null),
    sublabel ? /*#__PURE__*/React.createElement("span", { className: "rc-tile__sub" }, sublabel) : null
    ), /*#__PURE__*/
    React.createElement("span", { className: "rc-tile__act" }, open ? "Close" : "Open", /*#__PURE__*/
    React.createElement("svg", { width: 12, height: 12, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", focusable: "false" }, /*#__PURE__*/
    React.createElement("path", { d: open ? "M5.5 12l4.5-4.5 4.5 4.5" : "M5.5 8l4.5 4.5L14.5 8", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" })))
    ),
    open ? /*#__PURE__*/React.createElement("div", { className: "rc-tile__body" }, children) : null
    ));

}

/* ────────────────── Prayer: one box, four ways to begin ─────────────── */
/* Used by both modes and by Session 12. Each way keeps its own words under the
   key it always had, so prayers written before December 2026 are still here,
   in the Journal and in the Excel file. Writing is optional: Amen is enough to
   mark the part as done (sd.amen). */
const CR_PRAYERS = [
{ key: 'acts_a', name: 'Adore', column: 'actsAdore', start: 'Lord, I praise you for…',
  ask: (s) => `As you reflect on ${s.topic} (${`${s.book || ''} ${s.chapter || ''}`.trim()}), what does this passage reveal about God’s character that you can praise Him for?` },
{ key: 'acts_c', name: 'Confess', column: 'actsConfess', start: 'I confess that I…',
  ask: () => 'In light of what you’ve studied, where have you fallen short of God’s design? Where have you resisted His good rule?' },
{ key: 'acts_t', name: 'Thank', column: 'actsThank', start: 'Thank you, Father, for…',
  ask: () => 'What can you thank God for in light of this passage — especially how Christ fulfils what you’ve studied?' },
{ key: 'acts_s', name: 'Ask', column: 'actsSupplicate', start: 'Help me to…',
  ask: () => 'What do you need from God as you apply this truth to your life this week?' }];

function CR_Prayer({ session, sd, patch }) {
  const T = (v) => v && String(v).trim() ? String(v).trim() : '';
  const [at, setAt] = useStateR(0);
  const cur = CR_PRAYERS[at];
  const carry = T(session.prayFor);
  /* A prayer from the older "write a prayer" box stays here to read or change,
     even if it is emptied while they are on this screen. */
  const [hasOlder] = useStateR(() => !!T(sd.commitPrayer));
  const boxId = 'pray-' + session.id;
  return (/*#__PURE__*/
    React.createElement("div", { className: "pr" }, /*#__PURE__*/
    React.createElement("h2", { className: "pr__title" }, "Be still, and pray"), /*#__PURE__*/
    React.createElement("div", { className: "pr__ways", role: "group", "aria-label": "Four ways to pray" },
    CR_PRAYERS.map((p, i) => /*#__PURE__*/
    React.createElement("button", { key: p.key, type: "button", className: "pr__way" + (i === at ? " is-on" : ""), "aria-pressed": i === at, onClick: () => setAt(i) }, p.name,
    T(sd[p.key]) ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", { className: "pr__dot", "aria-hidden": "true" }), /*#__PURE__*/React.createElement("span", { className: "sr-only" }, " (written)")) : null))
    ), /*#__PURE__*/
    React.createElement("div", { "aria-live": "polite" }, /*#__PURE__*/
    React.createElement("p", { className: "pr__ask" }, (T(session[cur.column]) || cur.ask(session)).replace(/\s+;/g, ';')),
    cur.key === 'acts_s' && carry ? /*#__PURE__*/
    React.createElement("p", { className: "pr__carry" }, "Carry this with you: ", /*#__PURE__*/React.createElement("b", null, carry.charAt(0).toUpperCase() + carry.slice(1))) : null
    ), /*#__PURE__*/
    React.createElement("label", { className: "pr__label", htmlFor: boxId }, "Write a line, or just pray"), /*#__PURE__*/
    React.createElement("textarea", { id: boxId, className: "pr__box", rows: 4, placeholder: cur.start, value: sd[cur.key] || '', onChange: (e) => patch({ [cur.key]: e.target.value }) }),
    T(sd[cur.key]) ? /*#__PURE__*/React.createElement("p", { className: "pr__saved" }, window.OTIcon('check', 15), "Saved on this device") : null,
    hasOlder ? /*#__PURE__*/
    React.createElement("div", { className: "pr__older" }, /*#__PURE__*/
    React.createElement("label", { className: "pr__label", htmlFor: boxId + '-older' }, "A prayer you wrote here before"), /*#__PURE__*/
    React.createElement("textarea", { id: boxId + '-older', className: "pr__box", rows: 4, value: sd.commitPrayer || '', onChange: (e) => patch({ commitPrayer: e.target.value }) })
    ) : null, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-big pr__amen", "aria-pressed": !!sd.amen, onClick: () => patch({ amen: !sd.amen }) }, sd.amen ? window.OTIcon('check', 20) : null, "Amen"), /*#__PURE__*/
    React.createElement("p", { className: "pr__after", role: "status" }, sd.amen ? "What you write here is kept in My journal." : "")
    ));

}

/* Meditate-mode body — given mini-summaries + main point (no blanks), an OT and
   an NT reflective question, the NT link shown directly (with the tension —
   God's intent vs mankind's sinfulness & limitations — in an optional reveal
   when both are present), and Pause & Pray. No flashcards, no further-study,
   no at-a-glance. */
function CR_MeditateBody({ session, sd, patch, themes, pairedDivisions, doneOf, markSeen, ask }) {
  const T = (v) => v && String(v).trim() ? String(v).trim() : '';
  const hasTension = !!(T(session.intention) && T(session.reality));
  const summaries = (pairedDivisions || []).map((p) => p.detail).filter((d) => d && T(d.summary));
  const otQ = T(session.otReflectQuestion) || "As you sit with this passage, what does it show you about God — and about yourself?";
  const ntQ = T(session.ntReflectQuestion) || "How does Christ fulfil what you’ve read here, and what does that stir in you?";
  return (
    React.createElement(React.Fragment, null,
    React.createElement("div", { className: "rc-tilegrid" },

    React.createElement(CR_SectionTile, { tone: "divisions", step: "01", ask: ask, label: partName('meditate', 'divisions'), sublabel: "The passage, section by section", done: doneOf('divisions'), onOpen: () => markSeen('divisions') },
    summaries.length ?
    React.createElement("div", { className: "rc-medsum" },
    summaries.map((d, i) =>
    React.createElement("div", { key: i, className: "rc-medsum__item" },
    React.createElement("span", { className: "rc-medsum__div" }, d.title || d.range || ('Section ' + (i + 1))),
    React.createElement("p", { className: "rc-medsum__text" }, d.summary)
    ))
    ) :
    React.createElement("p", { className: "rc-medsum__empty" }, "No mini-summaries recorded for this session yet.")
    ),

    React.createElement(CR_SectionTile, { tone: "mainpoint", step: "02", ask: ask, label: partName('meditate', 'mainpoint'), sublabel: "The one big idea of the passage", done: doneOf('mainpoint'), onOpen: () => markSeen('mainpoint') },
    React.createElement("blockquote", { className: "rc-mainpoint__text rc-mainpoint__text--given" },
    renderMultiline ? renderMultiline(session.mainPoint) : React.createElement("p", null, session.mainPoint)
    ),
    session.keyVerse ?
    React.createElement("div", { className: "rc-mainpoint__verse" },
    React.createElement("span", { className: "rc-mainpoint__verse-label" }, "KEY VERSE"),
    React.createElement("p", null, session.keyVerse)
    ) : null
    ),

    React.createElement(CR_SectionTile, { tone: "threads", step: "03", ask: ask, label: partName('meditate', 'threads'), sublabel: "Sit with the passage before God", done: doneOf('threads'), onOpen: () => markSeen('threads') },
    React.createElement("p", { className: "rc-medq__prompt" }, otQ),
    React.createElement("textarea", { className: "rc-medq__field", "aria-label": "Your reflection: " + otQ, rows: 4, placeholder: "Write your reflection here — it’s saved in your browser.", value: sd.otReflect || '', onChange: (e) => patch({ otReflect: e.target.value }) }),
    (sd.otReflect || '').trim() ? React.createElement("span", { className: "rc-acts__step-saved" }, "✓ saved to your browser") : null
    ),

    React.createElement(CR_SectionTile, { tone: "tension", step: "04", ask: ask, label: partName('meditate', 'tension'), sublabel: "How Christ fulfils this passage", done: doneOf('tension'), onOpen: () => markSeen('tension') },
    session.ntPoint ?
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--resolve" },
    React.createElement("span", { className: "rc-tension__resolve-glyph", "aria-hidden": "true" }, "✝"),
    React.createElement("div", { className: "rc-tension__resolve-body" },
    React.createElement("span", { className: "rc-tension__label" }, "Christ Fulfilment"),
    React.createElement("p", null, session.ntPoint,
    session.ntPassage ? React.createElement(React.Fragment, null, " \xB7 ", PassageRef ? React.createElement(PassageRef, { refs: session.ntPassage }) : session.ntPassage) : null
    )
    )
    ) :
    React.createElement("p", { className: "rc-tension__empty" }, "No New Testament link recorded for this session yet."),
    hasTension ?
    React.createElement(CR_Collapsible, { kind: "tension", hint: "click to reveal", label: "See the tension this resolves — God's Character & Intent vs Mankind's Sinfulness & Limitations" },
    React.createElement("div", { className: "rc-tension__pair rc-tension__pair--reveal" },
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--intent" },
    React.createElement("span", { className: "rc-tension__label" }, "God's Character & Intent"),
    React.createElement("p", null, session.intention)
    ),
    React.createElement("span", { className: "rc-tension__sep", "aria-hidden": "true" }, "⇄"),
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--reality" },
    React.createElement("span", { className: "rc-tension__label" }, "Mankind's Sinfulness & Limitations"),
    React.createElement("p", null, session.reality)
    )
    )
    ) : null
    ),

    React.createElement(CR_SectionTile, { tone: "apply", step: "05", ask: ask, label: partName('meditate', 'apply'), sublabel: "How does Christ meet you here?", done: doneOf('apply'), onOpen: () => markSeen('apply') },
    React.createElement("p", { className: "rc-medq__prompt" }, ntQ),
    React.createElement("textarea", { className: "rc-medq__field", "aria-label": "Your reflection: " + ntQ, rows: 4, placeholder: "Write your reflection here — it’s saved in your browser.", value: sd.ntReflect || '', onChange: (e) => patch({ ntReflect: e.target.value }) }),
    (sd.ntReflect || '').trim() ? React.createElement("span", { className: "rc-acts__step-saved" }, "✓ saved to your browser") : null
    ),

    React.createElement(CR_SectionTile, { tone: "pray", step: "06", ask: ask, label: partName('meditate', 'pray'), sublabel: "Set aside time to pray it back to God", done: doneOf('pray'), onOpen: () => markSeen('pray') },
    React.createElement(CR_Prayer, { session: session, sd: sd, patch: patch })
    )

    )
    ));

}

/* ────────────────── Session cover ─────────────────────────────────────
   What this session is, before starting: the picture, the passage, one
   question, its threads, which mode, the six parts and one main button. */

/* "12 ; 15 ; 17" in Genesis → Genesis 12, Genesis 15, Genesis 17. Each is its
   own link, so the passage opens here instead of sending members away. */
function passageLinks(session) {
  return String(session.chapter || '').split(/\s*;\s*/).filter((c) => /^\d/.test(c)).map((c) => session.book + ' ' + c);
}

/* The threads this session carries, main thread first. */
function coverThreads(session) {
  return (window.OT_THEMES || []).filter((t) => ['kingdom', 'salvation', 'promises'].includes(t.id) && window.hasContent(session, t)).
  map((t) => ({ t, main: window.isPrimary(session, t) })).sort((x, y) => (y.main ? 1 : 0) - (x.main ? 1 : 0));
}

/* The main thread is chosen to begin with. In Study the member
   finds the threads for themselves in part 3, so they wait here until then. */
function CR_CoverThreads({ session, tip }) {
  const list = coverThreads(session);
  const [picked, setPicked] = useStateR(list.length ? list[0].t.id : null);
  const cur = list.find((x) => x.t.id === picked);
  if (!cur) return null;
  return (/*#__PURE__*/
    React.createElement("div", { className: "cv-threads" }, /*#__PURE__*/
    React.createElement("div", { className: "cv-threads__row", role: "group", "aria-label": "Threads in this session" },
    list.map(({ t, main }) => /*#__PURE__*/
    React.createElement("button", { key: t.id, type: "button", "aria-pressed": t.id === picked, className: "cv-thread" + (t.id === picked ? " is-on" : ""), style: { '--dc': 'var(--c-' + t.id + ')' }, onClick: () => setPicked(t.id) },
    window.OTIcon(t.id, 17), t.short, main ? /*#__PURE__*/React.createElement("span", { className: "sr-only" }, " (main thread)") : null))
    ),
    tip ? /*#__PURE__*/React.createElement(window.TipBubble, { tip: tip, point: "up" }) : null, /*#__PURE__*/
    React.createElement("div", { className: "cv-threads__line", "aria-live": "polite" }, window.renderMultiline(session[cur.t.key]))
    ));

}

function CR_SessionCover({ session, mode, parts, threadsFound, tip, onChooseMode, onOpenPart, onBegin }) {
  const meditate = mode === 'meditate';
  const PassageRef = window.PassageRef;
  const refs = passageLinks(session);
  const names = CR_PARTS[mode].filter((p) => parts.tones.includes(p[0]));
  const W = window.OT_WORDS;
  /* The tip needs the thing it points at: the threads, or the suggested answer. */
  const hasTip = meditate ? coverThreads(session).length > 0 : !!(session.recapQuestion && session.recapAnswer);
  return (/*#__PURE__*/
    React.createElement("header", { className: "cv" },
    session.image ? /*#__PURE__*/React.createElement("img", { className: "cv__pic", src: window.OTImg(session.image, 'medium'), alt: "" }) : null, /*#__PURE__*/
    React.createElement("div", { className: "cv__cols" }, /*#__PURE__*/
    React.createElement("div", { className: "cv__col" }, /*#__PURE__*/
    React.createElement("div", { className: "cv__head" }, /*#__PURE__*/
    React.createElement("div", { className: "cv__numrow" }, /*#__PURE__*/
    React.createElement("p", { className: "cv__num" }, "Session ", session.id),
    hasTip ? /*#__PURE__*/React.createElement(window.TipButton, { tip: tip }) : null
    ), /*#__PURE__*/
    React.createElement("h1", { className: "cv__title" }, session.topic),
    refs.length ? /*#__PURE__*/
    React.createElement("p", { className: "ot-read" }, window.OTIcon('book', 20), /*#__PURE__*/
    React.createElement("span", null, "Read ", refs.map((r, i) => /*#__PURE__*/React.createElement(React.Fragment, { key: r }, i ? i === refs.length - 1 ? " and " : ", " : "", /*#__PURE__*/React.createElement(PassageRef, { refs: r }))), " here")) :
    null
    ),
    session.recapQuestion ? /*#__PURE__*/
    React.createElement("div", { className: "cv__question" }, /*#__PURE__*/
    React.createElement("p", { className: "cv__ask" }, session.recapQuestion),
    !meditate && session.recapAnswer ? /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement(CR_RevealAnswer, { answer: session.recapAnswer }), /*#__PURE__*/
    React.createElement(window.TipBubble, { tip: tip, point: "up" })) : null
    ) : null,
    meditate || threadsFound ? /*#__PURE__*/React.createElement(CR_CoverThreads, { session: session, tip: meditate ? tip : null }) : null
    ), /*#__PURE__*/

    React.createElement("div", { className: "cv__col" }, /*#__PURE__*/
    React.createElement("div", { className: "cv__mode" }, /*#__PURE__*/
    React.createElement("div", { className: "cv-switch", role: "group", "aria-label": "How would you like to go through it?" },
    [['meditate', 'Meditate'], ['study', 'Study']].map(([m, name]) => /*#__PURE__*/
    React.createElement("button", { key: m, type: "button", "data-mode": m, "aria-pressed": m === mode, className: m === mode ? "is-on" : "", onClick: () => {if (m !== mode) onChooseMode(m);} }, name))
    ), /*#__PURE__*/
    React.createElement("p", { className: "cv__for" }, W.modes[mode])
    ), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("p", { className: "cv__count" }, parts.doneN ? parts.doneN + " of " + parts.total + " done. Saved on this device." : (names.length === 6 ? "Six" : names.length) + " short parts. No need to finish in one sitting."), /*#__PURE__*/
    React.createElement("ol", { className: "cv__parts", "aria-label": "The parts of this session" },
    names.map(([tone, name], i) => /*#__PURE__*/
    React.createElement("li", { key: tone }, /*#__PURE__*/
    React.createElement("button", { type: "button", onClick: () => onOpenPart(tone) }, /*#__PURE__*/
    React.createElement("span", { className: "cv__n" + (parts.done[tone] ? " is-done" : ""), "aria-hidden": "true" }, parts.done[tone] ? window.OTIcon('check', 18) : i + 1), /*#__PURE__*/
    React.createElement("span", null, name, parts.done[tone] ? /*#__PURE__*/React.createElement("span", { className: "sr-only" }, " (done)") : null))))
    )
    ), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "ot-big cv__go", onClick: onBegin },
    !parts.doneN ? "Begin" : parts.doneN < parts.total ? "Carry on" : "Go over it again", window.OTIcon('arrow', 20))
    )
    )
    ));

}

/* Pair each division of a session with its questions and mini summary:
   1. exact match by range (whitespace-insensitive)
   2. same book and chapter (e.g. "Exodus 32:1-24" → the row for "Exodus 32")
   3. by position, only when both lists are the same length
   Answers are saved by position in this list ("0", "1", …). */
function pairDivisions(session) {
  const detail = (window.OT_DIVISION_DETAIL || {})[session.id] || [];
  const divisions = window.parseDivisions(session.divisions);
  const used = new Set();
  const norm = (s) => (s || '').replace(/\s+/g, '');
  const chapterKey = (s) => {
    const m = (s || '').match(/^([1-3]?\s*[A-Za-z]+)\s+(\d+)/);
    return m ? m[1].replace(/\s+/g, '') + ' ' + m[2] : norm(s);
  };
  return divisions.map((div, i) => {
    let d = detail.find((x, j) => !used.has(j) && x.range && norm(x.range) === norm(div.range));
    if (!d) d = detail.find((x, j) => !used.has(j) && x.range && chapterKey(x.range) === chapterKey(div.range));
    if (!d && divisions.length === detail.length) d = detail[i] || null;
    if (d) used.add(detail.indexOf(d));
    return { div, detail: d };
  });
}

/* ────────────────── Main recap-per-session view ────────────────── */
function CR_SessionRecap({ session, sessions, themes, onBack, mode, onGo, onChooseMode }) {
  const meditate = mode === "meditate";
  const tip = window.useTip(meditate ? 'meditate' : 'study');
  const [ask, setAsk] = useStateR(null);
  const beforeRef = useRefR(null);
  const renderMultiline = window.renderMultiline;
  const PassageRef = window.PassageRef;
  const parseDivisions = window.parseDivisions;
  const parseFurtherStudy = window.parseFurtherStudy;

  const divisions = parseDivisions(session.divisions);
  const pairedDivisions = pairDivisions(session);

  /* ── Persistent session data (localStorage) ─────────────────────── */
  const useLocalStorage = window.useLocalStorage;
  const defaultSD = {
    mp: '', mpR: false, ten: '', tenR: false, app: '',
    app1: '', app2: '', app3: '', pray: '',
    acts_a: '', acts_c: '', acts_t: '', acts_s: '',
    divs: {}, tPicked: [], tReveal: false,
    cz1: '', cz1ok: false, cz2: '', cz2ok: false,
    myDivAttempt: '',
    otReflect: '', ntReflect: '', commitPrayer: '', amen: false
  };
  const [saved, setSd] = useLocalStorage(window.recapStorageKey ? window.recapStorageKey(session.id, mode) : 'OT_RECAP_v1_' + session.id, defaultSD);
  /* A saved session may lack a field this version expects; fill the gaps. */
  const sd = { ...defaultSD, ...saved };
  function patch(u) {setSd((prev) => ({ ...prev, ...u }));}
  function patchDiv(divIdx, u) {
    setSd((prev) => ({
      ...prev,
      divs: { ...prev.divs, [String(divIdx)]: { ...((prev.divs || {})[String(divIdx)] || {}), ...u } }
    }));
  }
  /* convenience aliases (keep JSX readable) */
  const mpAttempt = sd.mp || '';
  const mpRevealed = !!sd.mpR;
  const tensionAttempt = sd.ten || '';
  const tensionRevealed = !!sd.tenR;
  const applyAttempt = sd.app || '';

  function handleReset() {
    const msg = meditate ?
    'Reset your Meditate & Reflect notes for this session? This cannot be undone. (Your Study mode answers are kept separately and are not affected.)' :
    'Reset all your Study answers for this session? This cannot be undone. (Your Meditate notes are kept separately and are not affected.)';
    if (window.confirm(msg)) {
      setSd(defaultSD);
      if (typeof window !== 'undefined') window.location.reload();
    }
  }


  const furtherStudy = parseFurtherStudy(session.furtherStudy);

  /* Per-part "done" ticks + the progress bar. The rule lives in getSessionParts
     (00-helpers.js), which the session list uses too. Opened Meditate parts are
     remembered in sd.seen (booleans only, so they never reach the journal). */
  const parts = window.getSessionParts(session, sd, mode);
  function doneOf(tone) {return !!parts.done[tone];}
  function markSeen(tone) {
    const seen = sd.seen || {};
    if (!seen[tone]) patch({ seen: Object.assign({}, seen, { [tone]: true }) });
  }
  function openPart(tone) {setAsk({ tone: tone });}
  /* The one main button: in Study, first the prayer and what to look out for;
     otherwise the first part that is not done yet. */
  function begin() {
    if (!parts.doneN && beforeRef.current) {goToEl(beforeRef.current, beforeRef.current);return;}
    openPart(parts.tones.find((t) => !parts.done[t]) || parts.tones[0]);
  }
  const prevS = (sessions || []).find((x) => x.id === session.id - 1);
  const nextS = (sessions || []).find((x) => x.id === session.id + 1);
  const shortTopic = (x) => (x.id === 1 ? 'Introduction' : String(x.topic || '').split('\n')[0]);
  const glanceCard = /*#__PURE__*/(
    React.createElement(CR_Collapsible, {
      kind: "at-a-glance",
      label: /*#__PURE__*/
      React.createElement("span", { className: "rc-glance-label" }, /*#__PURE__*/
      React.createElement("span", { className: "rc-glance-label__l1" }, "Done with the recap?"), /*#__PURE__*/
      React.createElement("span", { className: "rc-glance-label__l2" }, "See the session summary"), /*#__PURE__*/
      React.createElement("span", { className: "rc-glance-label__l3" }, "Session ", String(session.id).padStart(2, '0'), " : ", session.topic.split('\n')[0], " \u2014 At a Glance")
      ) },


    (() => {
      const SessionDetail = window.SessionDetail;
      if (!SessionDetail) return /*#__PURE__*/React.createElement("p", { className: "rc-divcard__empty" }, "Session overview not available.");
      return (/*#__PURE__*/
        React.createElement(SessionDetail, {
          session: session,
          themes: themes,
          onPinTheme: () => {} }
        ));

    })()
    ));

  return (/*#__PURE__*/
    React.createElement("article", { className: "rc-session" }, /*#__PURE__*/
    React.createElement(CR_SessionCover, { session: session, mode: mode, parts: parts, threadsFound: !!sd.tReveal, tip: tip, onChooseMode: onChooseMode, onOpenPart: openPart, onBegin: begin }),

    !meditate ? /*#__PURE__*/
    React.createElement("div", { className: "rc-before", ref: beforeRef, tabIndex: -1 },

    (() => {
      const prevSession = (sessions || []).find((s) => s.id === session.id - 1);
      if (!prevSession || !prevSession.mainPoint) return null;
      return (/*#__PURE__*/
        React.createElement(CR_Collapsible, {
          label: "↩ Previous Session's Main Point — Session " + String(prevSession.id).padStart(2, '0') + ' · ' + prevSession.topic.split('\n')[0],
          kind: "prev-mp",
          hint: "click to recall before you begin" }, /*#__PURE__*/
        React.createElement("div", { className: "rc-prevmp" }, /*#__PURE__*/
        React.createElement("span", { className: "rc-prevmp__session-label" }, "Session ", String(prevSession.id).padStart(2, '0'), " Main Point"), /*#__PURE__*/
        React.createElement("blockquote", { className: "rc-prevmp__text" }, prevSession.mainPoint)
        )
        ));

    })(),


    (session.prayFor && session.prayFor.trim()) || (session.contextTone && session.contextTone.trim()) ? /*#__PURE__*/
    React.createElement("section", { className: "rc-begin" },
    session.prayFor && session.prayFor.trim() ? /*#__PURE__*/
    React.createElement("div", { className: "rc-begin__part rc-prayfor" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-begin__label rc-prayfor__label" }, "Before we begin"), /*#__PURE__*/
    React.createElement("p", { className: "rc-begin__pray rc-prayfor__text" }, session.prayFor.charAt(0).toUpperCase() + session.prayFor.slice(1))
    ) : null,
    session.contextTone && session.contextTone.trim() ? /*#__PURE__*/
    React.createElement("div", { className: "rc-begin__part rc-context" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-begin__label rc-context__label" }, "Look out for"), /*#__PURE__*/
    React.createElement("div", { className: "rc-context__body" },
    renderMultiline ? renderMultiline(session.contextTone) : /*#__PURE__*/React.createElement("p", null, session.contextTone)
    )
    ) : null
    ) : null
    ) : null,




    meditate ? /*#__PURE__*/
    React.createElement(CR_MeditateBody, { session: session, sd: sd, patch: patch, themes: themes, pairedDivisions: pairedDivisions, doneOf: doneOf, markSeen: markSeen, ask: ask }) :
    null,
    meditate ? glanceCard : null, /*#__PURE__*/


    !meditate ? /*#__PURE__*/
    React.createElement(React.Fragment, null, /*#__PURE__*/
    React.createElement("div", { className: "rc-tilegrid" },


    divisions.length ? /*#__PURE__*/
    React.createElement(CR_SectionTile, { tone: "divisions", step: "01", ask: ask, label: partName('study', 'divisions'), done: doneOf('divisions'),
      sublabel: `Walk the passage in ${divisions.length} ${divisions.length === 1 ? 'piece' : 'pieces'}` },
    meditate ? /*#__PURE__*/
    React.createElement("p", { className: "rc-divisions__lede rc-divisions__lede--med" }, "Read the passage once through, unhurried. Let the shape of it settle before you move on.") :
    session.id !== 1 ? /*#__PURE__*/
    React.createElement("p", { className: "rc-divisions__lede" }, "Try to divide the passage yourself first, after reading it once through!") :
    null,
    !meditate && session.id !== 1 ? /*#__PURE__*/
    React.createElement(CR_Scratchpad, {
      label: "Write your own division attempt here first:",
      placeholder: "How would you divide this passage? Write your attempt before revealing below\u2026",
      value: sd.myDivAttempt || '',
      onChange: (v) => patch({ myDivAttempt: v }),
      rows: 3 }
    ) :
    null, /*#__PURE__*/
    React.createElement(CR_Collapsible, { label: meditate ? "The passage, in its movements" : "Reveal the assigned passage divisions", kind: "divisions", hint: "click to reveal", defaultOpen: meditate }, /*#__PURE__*/
    React.createElement("ol", { className: "rc-divisions__list" },
    divisions.map((d, i) => /*#__PURE__*/
    React.createElement("li", { key: i, className: "rc-divisions__listitem" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-divisions__listidx" }, i + 1), /*#__PURE__*/
    React.createElement("span", { className: "rc-divisions__listrange" },
    PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: d.range }) : d.range
    ),
    d.title ? /*#__PURE__*/React.createElement("span", { className: "rc-divisions__listtitle" }, "\u2014 ", d.title) : null
    )
    )
    )
    ),

    meditate ? /*#__PURE__*/
    React.createElement("div", { className: "rc-divisions__cards" },
    pairedDivisions.map(({ div, detail }, i) => /*#__PURE__*/
    React.createElement(CR_MeditativeDivision, { key: i, div: div, detail: detail, index: i + 1, session: session,
      divSaved: (sd.divs || {})[String(i)] || {},
      onDivSave: (u) => patchDiv(i, u) })
    )
    ) : /*#__PURE__*/

    React.createElement(CR_Collapsible, { label: "Divisions & Questions", kind: "divisions-all", hint: "click to reveal all divisions and questions" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-divisions__cards" },
    pairedDivisions.map(({ div, detail }, i) => /*#__PURE__*/
    React.createElement(CR_DivisionCard, { key: i, div: div, detail: detail, index: i + 1, sessionId: session.id,
      divSaved: (sd.divs || {})[String(i)] || {},
      onDivSave: (u) => patchDiv(i, u) })
    )
    )
    )

    ) :
    null, /*#__PURE__*/


    React.createElement(CR_SectionTile, { tone: "mainpoint", step: "02", ask: ask, label: partName('study', 'mainpoint'), sublabel: "The one big idea of the passage", done: doneOf('mainpoint') },
    (() => {
      const revealedSummaries = pairedDivisions.
      map(({ div, detail }, i) => ({ div, detail, saved: (sd.divs || {})[String(i)] || {} })).
      filter((x) => x.saved.sumRevealed && x.detail && x.detail.summary);
      return (/*#__PURE__*/
        React.createElement("div", { className: "rc-mp-summaries" }, /*#__PURE__*/
        React.createElement("span", { className: "rc-mp-summaries__label" }, "Mini Summaries you\u2019ve revealed so far"),
        revealedSummaries.length ?
        revealedSummaries.map((x, i) => /*#__PURE__*/
        React.createElement("div", { key: i, className: "rc-mp-summaries__item" }, /*#__PURE__*/
        React.createElement("span", { className: "rc-mp-summaries__div" }, x.div.title || x.div.range), /*#__PURE__*/
        React.createElement("p", { className: "rc-mp-summaries__text" }, x.detail.summary)
        )
        ) : /*#__PURE__*/

        React.createElement("p", { className: "rc-mp-summaries__placeholder" }, "Mini summaries you\u2019ve revealed will appear here.")

        ));

    })(), /*#__PURE__*/
    React.createElement(CR_Scratchpad, {
      label: "What do you think the main point of this passage is?",
      placeholder: "Write the one-sentence Main Point as you see it\u2026",
      value: mpAttempt,
      onChange: (v) => patch({ mp: v }),
      rows: 3 }
    ),
    !mpRevealed ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary rc-btn--lg", onClick: () => patch({ mpR: true }) }, "Reveal main point \u2192"

    ) : /*#__PURE__*/

    React.createElement("div", { className: "rc-mainpoint__reveal" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-mainpoint__line" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-mainpoint__label" }, "MAIN POINT"), /*#__PURE__*/
    React.createElement("blockquote", { className: "rc-mainpoint__text" },
    renderMultiline ? renderMultiline(session.mainPoint) : /*#__PURE__*/React.createElement("p", null, session.mainPoint)
    )
    ),
    session.keyVerse ? /*#__PURE__*/
    React.createElement("div", { className: "rc-mainpoint__verse" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-mainpoint__verse-label" }, "KEY VERSE"), /*#__PURE__*/
    React.createElement("p", null, session.keyVerse)
    ) :
    null
    )

    ), /*#__PURE__*/


    React.createElement(CR_SectionTile, { tone: "threads", step: "03", ask: ask, label: partName('study', 'threads'), sublabel: "Kingdom \xB7 Salvation \xB7 Promises", done: doneOf('threads') }, /*#__PURE__*/
    React.createElement(CR_ThreadsBlock, { session: session, themes: themes,
      initPicked: sd.tPicked || [],
      initRevealed: !!sd.tReveal,
      onChange: (t) => patch({ tPicked: t.picked, tReveal: t.revealed }) })
    ), /*#__PURE__*/


    React.createElement(CR_SectionTile, { tone: "tension", step: "04", ask: ask, label: partName('study', 'tension'), sublabel: "How this passage applies to us, resolved in Christ", done: doneOf('tension') }, /*#__PURE__*/
    React.createElement(CR_Scratchpad, {
      label: "How do you think this study applies to us as New Testament believers?",
      placeholder: "Write your reflection \u2014 how does Christ fulfil this passage for us today?\u2026",
      value: tensionAttempt,
      onChange: (v) => patch({ ten: v }),
      rows: 4 }
    ),
    /* The suggested answer stays hidden until asked for, like every other one. */
    (session.ntPoint || session.intention || session.reality) && !sd.ntR ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary rc-btn--lg", onClick: () => patch({ ntR: true }) }, "Show suggested answer") : /*#__PURE__*/
    React.createElement(React.Fragment, null,
    session.ntPoint ? /*#__PURE__*/
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--resolve" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tension__resolve-glyph", "aria-hidden": "true" }, "\u271D"), /*#__PURE__*/
    React.createElement("div", { className: "rc-tension__resolve-body" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tension__label" }, "Christ Fulfilment \u2014 the resolution"), /*#__PURE__*/
    React.createElement("p", null,
    session.ntPoint,
    session.ntPassage ? /*#__PURE__*/
    React.createElement(React.Fragment, null, " \xB7 ", PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: session.ntPassage }) : session.ntPassage) :
    null
    )
    )
    ) : /*#__PURE__*/
    React.createElement("p", { className: "rc-tension__empty" }, "No New Testament link recorded for this session yet."),
    session.intention || session.reality ? /*#__PURE__*/
    React.createElement(CR_Collapsible, { kind: "tension", hint: "click to reveal", label: "See the tension this resolves \u2014 God's Character & Intent vs Mankind's Sinfulness & Limitations" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-tension__pair rc-tension__pair--reveal" }, /*#__PURE__*/
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--intent" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tension__label" }, "God's Character & Intent"), /*#__PURE__*/
    React.createElement("p", null, session.intention || /*#__PURE__*/React.createElement("em", { className: "rc-tension__empty" }, "\u2014 not foregrounded in this passage \u2014"))
    ), /*#__PURE__*/
    React.createElement("span", { className: "rc-tension__sep", "aria-hidden": "true" }, "\u21C4"), /*#__PURE__*/
    React.createElement("article", { className: "rc-tension__cell rc-tension__cell--reality" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-tension__label" }, "Mankind's Sinfulness & Limitations"), /*#__PURE__*/
    React.createElement("p", null, session.reality || /*#__PURE__*/React.createElement("em", { className: "rc-tension__empty" }, "\u2014 not foregrounded in this passage \u2014"))
    )
    )
    ) :
    null
    )

    ), /*#__PURE__*/


    React.createElement(CR_SectionTile, { tone: "apply", step: "05", ask: ask, label: partName('study', 'apply'), sublabel: "Take it from the passage into your week", done: doneOf('apply') },
    (() => {
      const applyQs = session.applyQuestions && session.applyQuestions.length ?
      session.applyQuestions.filter((q) => q && String(q).trim()) :
      session.ntApplication ? [session.ntApplication] : [];
      if (!applyQs.length) return /*#__PURE__*/React.createElement("p", { className: "rc-apply__empty" }, "No application prompt written for this session yet.");
      return (/*#__PURE__*/
        React.createElement("div", { className: "rc-apply__list" }, /*#__PURE__*/
        React.createElement("p", { className: "rc-apply__intro" }, "Take a minute to reflect and pray about the passage. Write your thoughts below and continue in prayer with another member."),
        applyQs.map((q, i) => /*#__PURE__*/
        React.createElement("div", { key: i, className: "rc-apply__qblock" }, /*#__PURE__*/
        React.createElement("p", { className: "rc-apply__text" },
        applyQs.length > 1 ? /*#__PURE__*/React.createElement("span", { className: "rc-apply__qnum" }, i + 1) : null,
        q
        ), /*#__PURE__*/
        React.createElement("textarea", {
          className: "rc-apply__input",
          "aria-label": "Your answer: " + q,
          rows: 3,
          placeholder: "Write your answer here \u2014 it's saved locally in your browser.",
          value: sd['app' + (i + 1)] || (i === 0 ? sd.app || '' : ''),
          onChange: (e) => patch({ ['app' + (i + 1)]: e.target.value }) }
        )
        )
        )
        ));

    })()
    ), /*#__PURE__*/


    React.createElement(CR_SectionTile, { tone: "pray", step: "06", ask: ask, label: partName('study', 'pray'), sublabel: meditate ? "Set aside time to pray it back to God" : "Turn what you’ve learned into prayer", done: doneOf('pray') }, /*#__PURE__*/
    React.createElement(CR_Prayer, { session: session, sd: sd, patch: patch })
    )

    ),


    furtherStudy.length ? /*#__PURE__*/
    React.createElement("section", { className: "rc-furtherstudy" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-furtherstudy__label" }, "FURTHER STUDY"), /*#__PURE__*/
    React.createElement("div", { className: "rc-furtherstudy__chips" },
    furtherStudy.map((it, i) => /*#__PURE__*/
    React.createElement("a", { key: i, className: "rc-furtherstudy__chip", href: it.url, target: "_blank", rel: "noopener noreferrer" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-furtherstudy__glyph" }, "\u2197"), /*#__PURE__*/
    React.createElement("span", null, it.label)
    )
    )
    )
    ) :
    null, /*#__PURE__*/


    glanceCard
    ) : null, /*#__PURE__*/


    React.createElement("footer", { className: "rc-session__foot" },
    onGo && (prevS || nextS) ? /*#__PURE__*/
    React.createElement("nav", { className: "rc-session__pager", "aria-label": "Previous and next session" },
    prevS ? /*#__PURE__*/React.createElement("button", { type: "button", className: "rc-session__pager-btn", onClick: () => onGo(prevS.id), "aria-label": "Previous session: " + String(prevS.id).padStart(2, '0') + " " + shortTopic(prevS) }, window.OTIcon('back', 15), /*#__PURE__*/React.createElement("span", null, String(prevS.id).padStart(2, '0'), " ", shortTopic(prevS))) : /*#__PURE__*/React.createElement("span", null),
    nextS ? /*#__PURE__*/React.createElement("button", { type: "button", className: "rc-session__pager-btn rc-session__pager-btn--next", onClick: () => onGo(nextS.id), "aria-label": "Next session: " + String(nextS.id).padStart(2, '0') + " " + shortTopic(nextS) }, /*#__PURE__*/React.createElement("span", null, String(nextS.id).padStart(2, '0'), " ", shortTopic(nextS)), window.OTIcon('arrow', 15)) : /*#__PURE__*/React.createElement("span", null)
    ) : null, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost rc-btn--lg", onClick: onBack }, window.OTIcon('list'), "All sessions"), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "rc-session__reset", onClick: handleReset }, "Reset my answers for this session")
    )
    ));

}

/* ────────────────── Landing — session picker ────────────────── */

function CR_Picker({ sessions, themes, mode, onPick, onOpenJournal }) {
  const meditate = mode === 'meditate';

  const sessionOne = (sessions || []).find((s) => s.id === 1);
  const readReflect = (sessions || []).filter((s) => s.id >= 2 && s.id <= 11);
  const reviewReflect = (sessions || []).filter((s) => s.id === 12);
  const secondHalf = (sessions || []).filter((s) => s.id >= 13 && s.id <= 22);

  /* Not started / Started / Done, from the same rule as the ticks inside a session. */
  const statusOf = (s) => window.getSessionStatus(s, mode);
  const statusText = (st) => st.key === 'started' ? st.label + ', ' + st.doneN + ' of ' + st.total + ' parts done' : st.label;
  function StatusDot({ st }) {
    return (/*#__PURE__*/
      React.createElement("span", { className: "rc-picker__status rc-picker__status--" + st.key, title: statusText(st) }, /*#__PURE__*/
      st.key === 'none' ? null : /*#__PURE__*/React.createElement("span", { className: "rc-picker__status-word", "aria-hidden": "true" }, st.label), /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__status-dot", "aria-hidden": "true" },
      st.key === 'done' ? /*#__PURE__*/React.createElement("svg", { width: 13, height: 13, viewBox: "0 0 20 20", fill: "none", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: "M4.8 10.3l3.3 3.3 7-7.4", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" })) : null), /*#__PURE__*/
      React.createElement("span", { className: "sr-only" }, statusText(st))));
  }

  function Row({ s }) {
    const st = statusOf(s);
    return (/*#__PURE__*/
      React.createElement("li", null, /*#__PURE__*/
      React.createElement("button", { className: "rc-picker__row rc-picker__row--" + st.key, "data-session": s.id, onClick: () => onPick(s.id) },
      s.image ? /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__thumb", style: { backgroundImage: `url("${window.OTImg(s.image, 'small')}")` }, "aria-hidden": "true" }) : /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__thumb rc-picker__thumb--empty", "aria-hidden": "true" }, s.book?.[0] || '\u00b7'), /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__body" }, /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__titleline" }, /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__num" }, String(s.id).padStart(2, '0')), /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__topic" }, s.topic)), /*#__PURE__*/
      React.createElement("span", { className: "rc-picker__passage" }, s.book, s.chapter ? ` · ${s.chapter}` : '')
      ), /*#__PURE__*/
      React.createElement(StatusDot, { st: st })
      )
      ));

  }

  /* Card view (design A): painting on top, passage in a bold band, then number + title.
     Kept compact so many sessions are visible at a glance. */
  const useLocalStorage = window.useLocalStorage;
  const [view, setView] = useLocalStorage('OT_PICKER_VIEW', 'list');
  const cards = view === 'cards';

  function Card({ s }) {
    const st = statusOf(s);
    const passage = [s.book, s.chapter].filter(Boolean).join(' ');
    return (/*#__PURE__*/
      React.createElement("li", null, /*#__PURE__*/
      React.createElement("button", { className: "rc-card", "data-session": s.id, onClick: () => onPick(s.id), title: s.topic + ' \u2014 ' + passage },
      React.createElement("span", { className: "rc-card__img" + (s.image ? "" : " rc-card__img--empty"), style: s.image ? { backgroundImage: `url("${window.OTImg(s.image, 'medium')}")` } : null }, s.image ? null : /*#__PURE__*/React.createElement("span", { "aria-hidden": "true" }, s.book?.[0] || '\u00b7'), /*#__PURE__*/
      React.createElement("span", { className: "rc-card__passage" }, passage),
      st.key === 'done' ? /*#__PURE__*/React.createElement("span", { className: "rc-card__done", "aria-hidden": "true" }, /*#__PURE__*/React.createElement("svg", { width: 13, height: 13, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: "M4.8 10.3l3.3 3.3 7-7.4", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }))) : null), /*#__PURE__*/
      React.createElement("span", { className: "rc-card__foot" }, /*#__PURE__*/
      React.createElement("span", { className: "rc-card__num" }, String(s.id).padStart(2, '0')), /*#__PURE__*/
      React.createElement("span", { className: "rc-card__topic" }, s.topic), /*#__PURE__*/
      React.createElement("span", { className: "sr-only" }, statusText(st))
      ),
      st.key !== 'none' ? /*#__PURE__*/
      React.createElement("span", { className: "rc-card__bar", title: statusText(st), "aria-hidden": "true" }, /*#__PURE__*/
      React.createElement("span", { style: { width: Math.max(6, st.pct) + '%' }, className: st.key === 'done' ? 'is-done' : '' })) :
      null
      )
      ));
  }

  /* Per-section hide/show (Read & Reflect, Review, Part 2). Remembered per browser. */
  const [hiddenGroups, setHiddenGroups] = useLocalStorage('OT_PICKER_HIDDEN', {});
  const isHidden = (id) => !!(hiddenGroups && hiddenGroups[id]);
  const groupToggle = (id, count) => /*#__PURE__*/
  React.createElement("button", {
    type: "button",
    className: "rc-picker__grouptoggle" + (isHidden(id) ? " is-hidden" : ""),
    "aria-expanded": !isHidden(id),
    onClick: () => setHiddenGroups(Object.assign({}, hiddenGroups, { [id]: !isHidden(id) })) },
  isHidden(id) ? `Show ${count} session${count === 1 ? '' : 's'}` : "Hide", /*#__PURE__*/
  React.createElement("span", { className: "rc-picker__grouptoggle-chev", "aria-hidden": "true" }, /*#__PURE__*/React.createElement("svg", { width: 12, height: 12, viewBox: "0 0 20 20", fill: "none", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: isHidden(id) ? "M5.5 8l4.5 4.5L14.5 8" : "M5.5 12l4.5-4.5 4.5 4.5", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }))));
  const groupBody = (id, list) => isHidden(id) ? null : renderSessions(list);

  const renderSessions = (list) => cards ? /*#__PURE__*/
  React.createElement("ol", { className: "rc-cards" }, list.map((s) => /*#__PURE__*/React.createElement(Card, { key: s.id, s: s }))) : /*#__PURE__*/
  React.createElement("ol", { className: "rc-picker__list" }, list.map((s) => /*#__PURE__*/React.createElement(Row, { key: s.id, s: s })));

  return (/*#__PURE__*/
    React.createElement("section", { className: "rc-picker" + (cards ? " rc-picker--cards" : "") },
    React.createElement("header", { className: "rc-picker__head" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__masthead hero-band", style: { '--hero-img': 'url("' + window.OTImg('assets/img/gen1.webp', 'medium') + '")' } }, /*#__PURE__*/
    React.createElement("span", { className: "hero-band__glow", "aria-hidden": "true" }), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__eyebrow" }, meditate ? "Gentle" : "In depth"), /*#__PURE__*/
    React.createElement("h1", { className: "rc-picker__title" }, meditate ? "Meditate & Reflect" : "Study & Reflect"), /*#__PURE__*/
    React.createElement("p", { className: "rc-picker__modesub" }, meditate ? "For a session you\u2019ve already been through." : "Guided questions \u2014 best for a session you missed."), /*#__PURE__*/
    !meditate ? /*#__PURE__*/
    React.createElement("p", { className: "rc-picker__modewarn" }, "Note: Strongly recommended to study God’s Word in depth with others.") :
    null, /*#__PURE__*/
    React.createElement("details", { className: "rc-picker__more" }, /*#__PURE__*/
    React.createElement("summary", { className: "rc-picker__more-summary" }, "More details"), /*#__PURE__*/
    React.createElement("ul", { className: "rc-picker__more-list" },
    meditate ? [/*#__PURE__*/
    React.createElement("li", { key: "a" }, /*#__PURE__*/React.createElement("b", null, "Aim:"), " Spend time with God intentionally over the main truths of each session."), /*#__PURE__*/
    React.createElement("li", { key: "b" }, "Fewer and more intentional questions."), /*#__PURE__*/
    React.createElement("li", { key: "c" }, "Notes kept separate from Study & Reflect mode.")] : [/*#__PURE__*/
    React.createElement("li", { key: "a" }, /*#__PURE__*/React.createElement("b", null, "Aim:"), " In depth study of God’s Word with a time of reflection."), /*#__PURE__*/
    React.createElement("li", { key: "d" }, "Set aside a considerable amount of time to work through the sessions in depth and reflect."), /*#__PURE__*/
    React.createElement("li", { key: "b" }, "Guided questions, with thread and answer reveals, one session at a time."), /*#__PURE__*/
    React.createElement("li", { key: "c" }, "Notes kept separate from Meditate & Reflect mode.")]
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "rc-picker__actions" },
    onOpenJournal ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--journal", onClick: onOpenJournal, "aria-label": "My journal \u2014 see and manage what you have written" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-btn--journal__icon", "aria-hidden": "true" }, window.OTIcon('pen')), "My journal"
    ) :
    null, /*#__PURE__*/
    React.createElement("div", { className: "rc-viewtoggle", role: "group", "aria-label": "How to show the sessions" }, /*#__PURE__*/
    React.createElement("button", { type: "button", className: "rc-viewtoggle__btn" + (!cards ? " is-active" : ""), "aria-pressed": !cards, "aria-label": "List view", title: "List view", onClick: () => setView('list') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-viewtoggle__glyph", "aria-hidden": "true" }, window.OTIcon('list', 17)), /*#__PURE__*/React.createElement("span", { className: "rc-viewtoggle__text" }, "List view")), /*#__PURE__*/
    React.createElement("button", { type: "button", className: "rc-viewtoggle__btn" + (cards ? " is-active" : ""), "aria-pressed": cards, "aria-label": "Card view", title: "Card view", onClick: () => setView('cards') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-viewtoggle__glyph", "aria-hidden": "true" }, window.OTIcon('grid', 17)), /*#__PURE__*/React.createElement("span", { className: "rc-viewtoggle__text" }, "Card view"))
    )
    )
    ),


    sessionOne ? /*#__PURE__*/
    React.createElement("button", { className: "rc-picker__introrow", onClick: () => onPick(1) }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__thumb", style: { backgroundImage: 'url("' + window.OTImg('assets/img/ot-overview.webp', 'small') + '")' }, "aria-hidden": "true" }), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__body" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__titleline" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__num" }, "01"), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__topic" }, "Introduction \u2014 Why OT?")), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__passage" }, "Go to the Introduction")
    ), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__cta", "aria-hidden": "true" }, window.OTIcon('arrow', 16))
    ) :
    null, /*#__PURE__*/


    React.createElement("div", { className: "rc-picker__group" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__grouphead" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupglyph", "aria-hidden": "true" }, window.OTIcon('book', 18)), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__grouptitle" }, "Read & Reflect"), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupsub" }, "Sessions 02\u201311 \xB7 Genesis \u2192 Deuteronomy")
    ), groupToggle("part1", readReflect.length)
    ), /*#__PURE__*/
    groupBody("part1", readReflect)
    ),


    reviewReflect.length ? /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__group rc-picker__group--review" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__grouphead" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupglyph", "aria-hidden": "true" }, window.OTIcon('grid', 18)), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__grouptitle" }, "Review & Reflect"), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupsub" }, "Session 12 \xB7 the whole Pentateuch in one view")
    ), groupToggle("review", reviewReflect.length)
    ), /*#__PURE__*/
    groupBody("review", reviewReflect)
    ) :
    null, /*#__PURE__*/


    secondHalf.length ? /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__group rc-picker__group--part2" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-picker__grouphead" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupglyph", "aria-hidden": "true" }, /*#__PURE__*/React.createElement("svg", { width: 18, height: 18, viewBox: "0 0 20 20", fill: "none", focusable: "false" }, /*#__PURE__*/React.createElement("path", { d: "M3.5 14.5h13M4 14.5L3 6.5l4 3 3-5 3 5 4-3-1 8", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }))), /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__grouptitle" }, "The Second Half — Part 2"), /*#__PURE__*/
    React.createElement("span", { className: "rc-picker__groupsub" }, "Sessions 13–22 \xB7 beyond the Pentateuch: Judges & Kings → Prophets → the Return")
    ), groupToggle("part2", secondHalf.length)
    ), /*#__PURE__*/
    groupBody("part2", secondHalf)
    ) :
    null
    ));

}

/* ────────────────── My Reflective Journal (rollup) ────────────────── */

/* Session 12's four reflection boxes. Shared by the session itself and the
   journal, so a box can't be added to one and forgotten in the other. */
const CR_REVIEW_QS = [
{ text: "How have you grown in appreciation of God’s pattern of Salvation throughout these books?", word: "Salvation", thread: "salvation", key: "otrev1" },
{ text: "What has struck you about God’s character as we read about his covenants and Promises to his people?", word: "Promises", thread: "promises", key: "otrev2" },
{ text: "How has what we’ve seen helped you to long for God’s Kingdom?", word: "Kingdom", thread: "kingdom", key: "otrev3" },
{ text: "Share one aspect of the journey so far in the OT that has impacted your heart — what about our God have you seen anew or refreshed?", key: "ntrev" }];

/* recapJournalGroups: turns ONE session's saved answers (sd) into labelled,
   grouped entries. Shared by the on-screen Journal and the Excel export so the
   two never drift. Returns [] when nothing has been written. */
function recapJournalGroups(s, sd) {
  s = s || {};sd = sd || {};
  const T = (v) => v && String(v).trim() ? String(v).trim() : '';
  const applyQs = s.applyQuestions && s.applyQuestions.length ?
  s.applyQuestions :
  s.ntApplication ? [s.ntApplication] : [];
  const groups = [];
  const reflect = [];
  if (T(sd.mp)) reflect.push({ label: 'Main Point — your guess', value: T(sd.mp) });
  if (T(sd.ten)) reflect.push({ label: 'New Testament fulfilment — your reflection', value: T(sd.ten) });
  if (T(sd.myDivAttempt)) reflect.push({ label: 'Passage divisions — your attempt', value: T(sd.myDivAttempt) });
  if (T(sd.otReflect)) reflect.push({ label: 'Old Testament reflection', value: T(sd.otReflect) });
  if (T(sd.ntReflect)) reflect.push({ label: 'New Testament reflection', value: T(sd.ntReflect) });
  /* Session 12's own boxes */
  if (s.id === window.RECAP_REVIEW_ID) {
    CR_REVIEW_QS.forEach((q) => {if (T(sd[q.key])) reflect.push({ label: q.text, value: T(sd[q.key]) });});
  }
  if (reflect.length) groups.push({ group: 'Reflections', color: 'var(--c-promises)', items: reflect });
  /* Division by division: the Study answers (q1-q3) and any Meditate note */
  const divs = sd.divs || {};
  const passage = [];
  if (Object.keys(divs).length) {
    pairDivisions(s).forEach(({ div, detail }, i) => {
      const saved = divs[String(i)] || {};
      const qs = detail && detail.questions ? detail.questions.filter((q) => q && q.prompt) : [];
      const where = div.title ? div.range + ' — ' + div.title : div.range;
      [1, 2, 3].forEach((n) => {
        const v = T(saved['q' + n]);
        if (v) passage.push({ label: where + ' · ' + (qs[n - 1] ? qs[n - 1].prompt : 'Question ' + n), value: v });
      });
      if (T(saved.reflect)) passage.push({ label: where + ' · Your note', value: T(saved.reflect) });
    });
  }
  if (passage.length) groups.push({ group: 'Working through the passage', color: 'var(--c-kingdom)', items: passage });
  const apply = [];
  ['app1', 'app2', 'app3'].forEach((k, i) => {
    const v = sd[k] || (i === 0 ? sd.app : '');
    if (T(v)) apply.push({ label: applyQs[i] ? 'Q' + (i + 1) + ' · ' + applyQs[i] : 'Apply ' + (i + 1), value: T(v) });
  });
  if (apply.length) groups.push({ group: 'Apply to Me', color: 'var(--c-nt)', items: apply });
  const pray = [];
  CR_PRAYERS.forEach((p) => {
    if (T(sd[p.key])) pray.push({ label: p.name, value: T(sd[p.key]) });
  });
  if (T(sd.pray)) pray.push({ label: 'Prayer', value: T(sd.pray) });
  if (T(sd.commitPrayer)) pray.push({ label: 'Prayer (Commit to God)', value: T(sd.commitPrayer) });
  if (pray.length) groups.push({ group: 'Pause & Pray', color: 'var(--c-intention)', items: pray });
  return groups;
}
window.recapJournalGroups = recapJournalGroups;

/* Groups kept when the "Apply & Pray only" filter is on. */
const JOURNAL_FOCUS_GROUPS = ['Apply to Me', 'Pause & Pray'];

function CR_JournalRollup({ sessions, onBack }) {
  const [applyPrayOnly, setApplyPrayOnly] = useStateR(false);
  const [helpOpen, setHelpOpen] = useStateR(false);

  function readSD(id, mode) {
    try {
      const key = window.recapStorageKey ? window.recapStorageKey(id, mode) :
      (mode === 'meditate' ? 'OT_RECAP_MED_v1_' : 'OT_RECAP_v1_') + id;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {return {};}
  }
  const MODES = [['study', 'Study'], ['meditate', 'Meditate']];
  const rows = (sessions || []).map((s) => {
    const blocks = [];
    MODES.forEach(([m, modeLabel]) => {
      let groups = recapJournalGroups(s, readSD(s.id, m));
      if (applyPrayOnly) groups = groups.filter((g) => JOURNAL_FOCUS_GROUPS.indexOf(g.group) !== -1);
      if (groups.length) blocks.push({ mode: m, modeLabel: modeLabel, groups: groups });
    });
    return { session: s, blocks };
  }).filter((r) => r.blocks.length);

  return (/*#__PURE__*/
    React.createElement("section", { className: "rc-journal" }, /*#__PURE__*/
    React.createElement("header", { className: "rc-journal__bar" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost", onClick: onBack }, window.OTIcon('back'), "All sessions"), /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__actions" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary rc-btn--sm", onClick: () => window.OT_exportAnswers && window.OT_exportAnswers(), title: "Save a backup file of all your answers" }, "\u2b07 Export backup"), /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--primary rc-btn--sm", onClick: () => window.OT_importAnswers && window.OT_importAnswers(), title: "Restore answers from a backup file" }, "\u2b06 Import backup"), /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--journal rc-btn--export rc-btn--sm", onClick: () => window.exportJournalXlsx(sessions), title: "Download a readable Excel copy" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-btn--journal__icon", "aria-hidden": "true" }, "\u2913"), "Excel"
    ), /*#__PURE__*/
    React.createElement("button", { className: "rc-journal__help-btn", onClick: () => setHelpOpen((v) => !v), "aria-expanded": helpOpen, "aria-label": "How this journal works — saving and moving your answers" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__help-q", "aria-hidden": "true" }, "?"), /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__help-btn-txt" }, helpOpen ? "Close" : "How this works"))
    )
    ),
    helpOpen ? /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__help", role: "region", "aria-label": "How this journal works" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-journal__help-close", onClick: () => setHelpOpen(false), "aria-label": "Close help" }, "\u2715"), /*#__PURE__*/
    React.createElement("h3", { className: "rc-journal__help-title" }, "How your Journal works"), /*#__PURE__*/
    React.createElement("ul", { className: "rc-journal__help-list" }, /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "What you see here \u2014 "), "every answer you\u2019ve typed across all sessions, gathered in one place and grouped by session. Both ", /*#__PURE__*/React.createElement("b", null, "Study"), " and ", /*#__PURE__*/React.createElement("b", null, "Meditate"), " entries are shown, each tagged with its mode."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Apply & Pray only \u2014 "), "flip the toggle to hide everything except your ", /*#__PURE__*/React.createElement("b", null, "Apply to Me"), " commitments and ", /*#__PURE__*/React.createElement("b", null, "Pause & Pray"), " prayers \u2014 handy for a quick devotional review."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Export backup \u2014 "), "saves a single ", /*#__PURE__*/React.createElement("b", null, ".json"), " file with ", /*#__PURE__*/React.createElement("em", null, "all"), " your answers. Keep it safe, or use it to move your journal to another device or browser."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Import backup \u2014 "), "loads a ", /*#__PURE__*/React.createElement("b", null, ".json"), " file you exported earlier (e.g. on your phone) back into this browser. You\u2019ll be asked to confirm before anything changes."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Excel \u2014 "), "downloads a readable spreadsheet (one sheet per session) for printing or sharing. It ", /*#__PURE__*/React.createElement("em", null, "cannot"), " be imported back \u2014 use ", /*#__PURE__*/React.createElement("b", null, "Export backup"), " to switch devices."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Editing \u2014 "), "to change or add to an entry, open that session and edit it there."), /*#__PURE__*/
    React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Privacy \u2014 "), "your answers live only in this browser. Nothing is uploaded anywhere unless you choose to share a backup file yourself.")
    )
    ) :
    null, /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__intro" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__eyebrow" }, "MY JOURNAL"), /*#__PURE__*/
    React.createElement("h1", { className: "rc-journal__title" }, "View & manage all my inputs"), /*#__PURE__*/
    React.createElement("p", { className: "rc-journal__lede" }, "Everything you\u2019ve written \u2014 reflections, commitments, and prayers \u2014 collected from every session, in both Study and Meditate mode. It all stays in this browser unless you export a backup."), /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__toggle" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__toggle-label" }, "Show"), /*#__PURE__*/
    React.createElement("div", { className: "rc-segmented", role: "group", "aria-label": "Filter journal entries" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-segmented__btn" + (applyPrayOnly ? '' : ' is-active'), "aria-pressed": !applyPrayOnly, onClick: () => setApplyPrayOnly(false) }, "Everything"), /*#__PURE__*/
    React.createElement("button", { className: "rc-segmented__btn" + (applyPrayOnly ? ' is-active' : ''), "aria-pressed": applyPrayOnly, onClick: () => setApplyPrayOnly(true) }, "Apply & Pray only")
    )
    )
    ),
    !rows.length ? /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__empty" }, /*#__PURE__*/
    React.createElement("p", null, applyPrayOnly ? "No \u201cApply to Me\u201d or \u201cPause & Pray\u201d entries yet." : "No journal entries yet."), /*#__PURE__*/
    React.createElement("p", null, "Open a session and write in the ", /*#__PURE__*/React.createElement("b", null, "Apply to Me"), " or ", /*#__PURE__*/React.createElement("b", null, "Pause & Pray"), " sections to start your journal.")
    ) : /*#__PURE__*/

    React.createElement("div", { className: "rc-journal__entries" },
    rows.map(({ session, blocks }) => /*#__PURE__*/
    React.createElement("article", { key: session.id, className: "rc-journal__session" }, /*#__PURE__*/
    React.createElement("header", { className: "rc-journal__session-head" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__session-num" }, "S", String(session.id).padStart(2, '0')), /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__session-text" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__session-topic" }, session.topic), /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__session-passage" }, session.book, " ", session.chapter)
    )
    ),
    blocks.map(({ mode, modeLabel, groups }) => /*#__PURE__*/
    React.createElement("div", { key: mode, className: "rc-journal__modeblock" },
    blocks.length > 1 || mode === 'meditate' ? /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__modetag rc-journal__modetag--" + mode }, modeLabel, " mode") :
    null,
    groups.map((g, gi) => /*#__PURE__*/
    React.createElement("div", { key: gi, className: "rc-journal__group" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__group-label" }, g.group), /*#__PURE__*/
    React.createElement("div", { className: "rc-journal__group-fields" },
    g.items.map((fld, i) => /*#__PURE__*/
    React.createElement("div", { key: i, className: "rc-journal__field", style: { '--field-color': g.color } }, /*#__PURE__*/
    React.createElement("span", { className: "rc-journal__field-label" }, fld.label), /*#__PURE__*/
    React.createElement("p", { className: "rc-journal__field-value" }, fld.value)
    )
    )
    )
    )
    )
    )
    )
    )
    )
    )

    ));

}

/* ────────────────── Outer component ────────────────── */

/* The reminder shown when someone switches to Study. */
function CR_StudyNotice({ onClose }) {
  const ref = window.useDialog(true, onClose);
  return ReactDOM.createPortal( /*#__PURE__*/
    React.createElement("div", { className: "rc-modal", onClick: onClose }, /*#__PURE__*/
    React.createElement("div", { className: "rc-modal__box", ref: ref, role: "dialog", "aria-modal": "true", "aria-labelledby": "rc-modal-title", "aria-describedby": "rc-modal-body", onClick: (e) => e.stopPropagation() }, /*#__PURE__*/
    React.createElement("h2", { id: "rc-modal-title", className: "rc-modal__title" }, "Study & Reflect Mode"), /*#__PURE__*/
    React.createElement("p", { id: "rc-modal-body", className: "rc-modal__body" }, "Note: This mode is for studying God’s Word in depth. It is strongly recommended to study God’s Word in depth with someone else who has been through the study before."), /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-modal__ok", onClick: onClose }, "Got it")
    )
    ), document.body);
}

/* What is open (the list, a session or the journal) and the mode both come from
   the app shell, which keeps them in step with the web address and the Back
   button. This component only asks for changes. */
function RecapMode({ sessions, themes, onExit, sessionId, mode, journalOpen, onOpenSession, onOpenList, onOpenJournal, onModeChange }) {
  const [studyNotice, setStudyNotice] = useStateR(false);
  const session = sessionId ? sessions.find((s) => s.id === sessionId) : null;
  const isReview = !!session && session.id === window.RECAP_REVIEW_ID;

  /* Changing the mode on a cover swaps the page underneath. Keep the switch
     where the finger is, and keep the focus on it. */
  const switchRef = useRefR({ mode: mode, top: null });
  const theSwitch = () => document.querySelector('.cv-switch [data-mode="' + mode + '"]');
  useLayoutEffectR(() => {
    const was = switchRef.current, btn = theSwitch();
    switchRef.current = { mode: mode, top: null };
    if (was.mode === mode || !btn || was.top === null) return;
    window.scrollBy({ top: btn.getBoundingClientRect().top - was.top, behavior: 'instant' });
    btn.focus({ preventScroll: true });
  }, [mode]);

  function chooseMode(m) {
    /* Switching from Meditate & Reflect → Study & Reflect surfaces a
       reminder that in-depth study is best done alongside someone else. */
    if (m === 'study' && mode === 'meditate') setStudyNotice(true);
    if (window.setRecapMode) window.setRecapMode(m);
    const btn = theSwitch();
    if (btn) switchRef.current = { mode: mode, top: btn.getBoundingClientRect().top };
    onModeChange(m);
  }

  useEffectR(() => {
    document.body.classList.add('is-recap-mode');
    return () => document.body.classList.remove('is-recap-mode');
  }, []);

  /* ── RefTagger: re-tag whenever the session changes ── */
  useEffectR(() => {
    let timer;
    function tag() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          if (typeof refTagger !== 'undefined' && refTagger.tag) {
            const el = document.querySelector('.rc-mode__body') || document.body;
            refTagger.tag(el);
          }
        } catch (_) {}
      }, 250);
    }
    tag();
    const body = document.querySelector('.rc-mode__body');
    if (!body) return () => clearTimeout(timer);
    let tagging = false;
    const obs = new MutationObserver(() => {
      if (tagging) return;
      tagging = true;
      tag();
      setTimeout(() => {tagging = false;}, 600);
    });
    obs.observe(body, { childList: true, subtree: true });
    return () => {obs.disconnect();clearTimeout(timer);};
  }, [sessionId, mode]);

  return (/*#__PURE__*/
    React.createElement("div", { className: "rc-mode rc-mode--" + mode, id: "ot-main", role: "main", "aria-label": "Recap Mode" },
    studyNotice ? /*#__PURE__*/React.createElement(CR_StudyNotice, { onClose: () => setStudyNotice(false) }) : null, /*#__PURE__*/
    React.createElement("header", { className: "rc-mode__topbar" }, /*#__PURE__*/
    React.createElement("div", { className: "rc-mode__topnav" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost", onClick: onExit }, window.OTIcon('back'), "Exit recap"),
    session && !journalOpen ? /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--backlist", onClick: onOpenList }, window.OTIcon('list'), "All sessions") :
    null
    ), /*#__PURE__*/
    React.createElement("span", { className: "rc-mode__title" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-mode__glyph" }, window.OTIcon('recap')), "Recap Mode"

    ),
    /* Inside a session the choice is on its cover. Session 12 is one review for
       both modes, so there is nothing to choose. */
    session && !journalOpen ? null : /*#__PURE__*/
    React.createElement("div", { className: "rc-modetoggle-wrap" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-modetoggle__label" }, "Choose a mode:"), /*#__PURE__*/
    React.createElement("div", { className: "rc-modetoggle", role: "group", "aria-label": "Choose recap mode" }, /*#__PURE__*/
    React.createElement("button", {
      type: "button",
      className: "rc-modetoggle__btn" + (mode === 'meditate' ? ' is-active' : ''),
      "aria-pressed": mode === 'meditate',
      "aria-label": "Meditate & Reflect",
      onClick: () => chooseMode('meditate') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-modetoggle__glyph", "aria-hidden": "true" }, window.OTIcon('leaf')), "Meditate"
    ), /*#__PURE__*/
    React.createElement("button", {
      type: "button",
      className: "rc-modetoggle__btn" + (mode === 'study' ? ' is-active' : ''),
      "aria-pressed": mode === 'study',
      "aria-label": "Study & Reflect",
      onClick: () => chooseMode('study') }, /*#__PURE__*/
    React.createElement("span", { className: "rc-modetoggle__glyph", "aria-hidden": "true" }, window.OTIcon('book')), "Study"
    )
    )
    )
    ), /*#__PURE__*/

    React.createElement("div", { className: "rc-mode__body" },
    journalOpen ? /*#__PURE__*/
    React.createElement(CR_JournalRollup, { sessions: sessions, onBack: onOpenList }) :
    !session ? /*#__PURE__*/
    React.createElement(CR_Picker, { sessions: sessions, themes: themes, mode: mode, onPick: onOpenSession, onOpenJournal: onOpenJournal }) :
    isReview ? /*#__PURE__*/
    React.createElement(CR_ReviewReflect, { key: 'meditate:' + session.id, session: session, sessions: sessions, themes: themes, mode: 'meditate', onBack: onOpenList }) : /*#__PURE__*/

    React.createElement(CR_SessionRecap, { key: mode + ':' + session.id, session: session, sessions: sessions, themes: themes, mode: mode, onBack: onOpenList, onGo: onOpenSession, onChooseMode: chooseMode })

    )
    ));

}

/* Flashcards ("Test Yourself") were removed from the app on 2026-06-23.
   The full feature is archived in archive/flashcards.js (with restore notes). */


/* ───────────── Reflective Journal → Excel export ─────────────
   Collects the same data the Journal page renders, then writes a real
   .xlsx (README sheet first/active, one sheet per session).            */
function collectJournal(sessions) {
  function readSD(id, mode) {
    try {
      const key = window.recapStorageKey ? window.recapStorageKey(id, mode) :
      (mode === 'meditate' ? 'OT_RECAP_MED_v1_' : 'OT_RECAP_v1_') + id;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {return {};}
  }
  const MODES = [['study', 'Study'], ['meditate', 'Meditate']];
  return (sessions || []).map((s) => {
    const groups = [];
    MODES.forEach(([m, modeLabel]) => {
      recapJournalGroups(s, readSD(s.id, m)).forEach((g) => {
        groups.push([g.group + ' · ' + modeLabel + ' mode', g.items.map((it) => [it.label, it.value])]);
      });
    });
    return { session: s, groups };
  }).filter((r) => r.groups.length);
}
window.collectJournal = collectJournal;

/* -- tiny dependency-free XLSX writer (store-only zip + inline strings) -- */
function _xlsxEsc(s) {
  return String(s == null ? '' : s).
  replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').
  replace(/"/g, '&quot;').
  replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}
function _colLetter(n) {
  let s = '';
  while (n > 0) {const m = (n - 1) % 26;s = String.fromCharCode(65 + m) + s;n = Math.floor((n - 1) / 26);}
  return s;
}
function _sheetXml(rows) {
  let body = '';
  rows.forEach((row, ri) => {
    const cells = row.cells || row;
    let rowXml = '';
    cells.forEach((cell, ci) => {
      const val = cell && typeof cell === 'object' ? cell.v : cell;
      const style = cell && typeof cell === 'object' && cell.s ? cell.s : 0;
      if (val === '' || val == null) return;
      const ref = _colLetter(ci + 1) + (ri + 1);
      rowXml += '<c r="' + ref + '" t="inlineStr"' + (style ? ' s="' + style + '"' : '') +
      '><is><t xml:space="preserve">' + _xlsxEsc(val) + '</t></is></c>';
    });
    body += '<row r="' + (ri + 1) + '">' + rowXml + '</row>';
  });
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="80" customWidth="1"/></cols>' +
  '<sheetData>' + body + '</sheetData></worksheet>';
}
function _crc32(bytes) {
  let crc = -1;
  for (let i = 0; i < bytes.length; i++) {
    let c = (crc ^ bytes[i]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1;
    crc = crc >>> 8 ^ c;
  }
  return (crc ^ -1) >>> 0;
}
function _zipStore(files) {
  const enc = new TextEncoder();
  const u16 = (n) => [n & 0xff, n >> 8 & 0xff];
  const u32 = (n) => [n & 0xff, n >> 8 & 0xff, n >> 16 & 0xff, n >> 24 & 0xff];
  const chunks = [];const central = [];let offset = 0;
  files.forEach((f) => {
    const nameB = enc.encode(f.name);
    const data = f.data instanceof Uint8Array ? f.data : enc.encode(f.data);
    const crc = _crc32(data);const sz = data.length;
    const local = [].concat([0x50, 0x4b, 0x03, 0x04], u16(20), u16(0), u16(0), u16(0), u16(0),
    u32(crc), u32(sz), u32(sz), u16(nameB.length), u16(0));
    chunks.push(new Uint8Array(local), nameB, data);
    const cen = [].concat([0x50, 0x4b, 0x01, 0x02], u16(20), u16(20), u16(0), u16(0), u16(0), u16(0),
    u32(crc), u32(sz), u32(sz), u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
    central.push(new Uint8Array(cen), nameB);
    offset += local.length + nameB.length + sz;
  });
  let cdSize = 0;central.forEach((a) => cdSize += a.length);
  const eocd = [].concat([0x50, 0x4b, 0x05, 0x06], u16(0), u16(0),
  u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0));
  const parts = chunks.concat(central, [new Uint8Array(eocd)]);
  let total = 0;parts.forEach((p) => total += p.length);
  const out = new Uint8Array(total);let pos = 0;
  parts.forEach((p) => {out.set(p, pos);pos += p.length;});
  return out;
}
function _stylesXml() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<fonts count="3">' +
  '<font><sz val="11"/><name val="Calibri"/></font>' +
  '<font><b/><sz val="11"/><name val="Calibri"/></font>' +
  '<font><b/><sz val="14"/><name val="Calibri"/></font>' +
  '</fonts>' +
  '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
  '<fill><patternFill patternType="solid"><fgColor rgb="FFF1E7CF"/><bgColor indexed="64"/></patternFill></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="5">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
  '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '</styleSheet>';
}
function _safeSheetName(name, used) {
  let n = String(name).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31).trim() || 'Sheet';
  let base = n,i = 2;
  while (used[n]) {n = (base.slice(0, 28) + ' ' + i).slice(0, 31);i++;}
  used[n] = true;return n;
}
function exportJournalXlsx(sessions) {
  const rowsData = window.collectJournal(sessions);
  const sheets = [];

  const today = new Date().toISOString().slice(0, 10);
  const readme = [
  [{ v: 'My Reflective Journal — OT Overview Recap', s: 3 }],
  [{ v: 'Exported ' + today, s: 0 }],
  [''],
  [{ v: 'How to use this workbook', s: 1 }],
  [{ v: 'Each session you have written in has its OWN sheet (tab).', s: 0 }],
  [{ v: 'Use the sheet tabs at the BOTTOM of this window to switch between sessions.', s: 0 }],
  [{ v: 'Inside each sheet your entries are grouped: Reflections, Working through the passage, Apply to Me, and Pause & Pray.', s: 0 }],
  [''],
  [{ v: 'Sessions included in this export', s: 1 }],
  [{ v: 'Session', s: 4 }, { v: 'Entries written', s: 4 }]];

  rowsData.forEach((r) => {
    let count = 0;r.groups.forEach((g) => count += g[1].length);
    readme.push([
    { v: 'S' + String(r.session.id).padStart(2, '0') + ' · ' + r.session.topic + ' (' + (r.session.book || '') + ' ' + (r.session.chapter || '') + ')', s: 0 },
    { v: count, s: 0 }]
    );
  });
  if (!rowsData.length) readme.push([{ v: '(No journal entries yet — write in a session’s Apply to Me or Pause & Pray sections.)', s: 2 }]);
  sheets.push({ name: 'README', rows: readme });

  rowsData.forEach((r) => {
    const rows = [];
    rows.push([{ v: 'S' + String(r.session.id).padStart(2, '0') + ' · ' + r.session.topic, s: 3 }]);
    rows.push([{ v: (r.session.book || '') + ' ' + (r.session.chapter || ''), s: 0 }]);
    rows.push(['']);
    r.groups.forEach((g) => {
      rows.push([{ v: g[0], s: 4 }, { v: 'Your Answer', s: 4 }]);
      g[1].forEach(([label, value]) => rows.push([{ v: label, s: 2 }, { v: value, s: 2 }]));
      rows.push(['']);
    });
    sheets.push({ name: 'S' + String(r.session.id).padStart(2, '0') + ' ' + r.session.topic, rows: rows });
  });

  const used = {};
  const sheetMeta = sheets.map((sh, i) => ({ file: 'sheet' + (i + 1) + '.xml', name: _safeSheetName(sh.name, used), xml: _sheetXml(sh.rows) }));
  const files = [];
  files.push({ name: '[Content_Types].xml',
    data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    sheetMeta.map((m) => '<Override PartName="/xl/worksheets/' + m.file + '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') +
    '</Types>' });
  files.push({ name: '_rels/.rels',
    data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>' });
  files.push({ name: 'xl/workbook.xml',
    data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<bookViews><workbookView activeTab="0" firstSheet="0"/></bookViews>' +
    '<sheets>' + sheetMeta.map((m, i) => '<sheet name="' + _xlsxEsc(m.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets>' +
    '</workbook>' });
  files.push({ name: 'xl/_rels/workbook.xml.rels',
    data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    sheetMeta.map((m, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/' + m.file + '"/>').join('') +
    '<Relationship Id="rId' + (sheetMeta.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>' });
  files.push({ name: 'xl/styles.xml', data: _stylesXml() });
  sheetMeta.forEach((m) => files.push({ name: 'xl/worksheets/' + m.file, data: m.xml }));

  const zip = _zipStore(files);
  const blob = new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;a.download = 'My Reflective Journal ' + today + '.xlsx';
  document.body.appendChild(a);a.click();
  setTimeout(() => {document.body.removeChild(a);URL.revokeObjectURL(url);}, 1500);
}
window.exportJournalXlsx = exportJournalXlsx;



/* ══════════════════════════════════════════════════════════════════════
   v29 — Meditate & Reflect components
   ══════════════════════════════════════════════════════════════════════ */

/* A single reflective prompt the reader sits with (no right/wrong answer).
   Prompt text is data-overridable (detail.meditatePrompt / session.reflectionFocus)
   with a gentle generic fallback, so all edits can still live in Data Entry. */
function CR_MeditativeDivision({ div, detail, session, index, divSaved, onDivSave }) {
  const [open, setOpen] = useStateR(index === 1);
  const PassageRef = window.PassageRef;
  const saved = divSaved || {};
  const summary = detail && detail.summary;
  const t = (v) => v && String(v).trim() ? String(v).trim() : '';
  const FALLBACKS = [
  'Read this slowly, even aloud. What does it show you about God — His character, His heart toward His people?',
  'Sit with this part of the passage. Where do you see yourself in it, and what is your honest response to God?',
  'What one phrase here do you want to carry with you today? Tell God why.'];

  const prompt = t(detail && detail.meditatePrompt) || t(session.reflectionFocus) || FALLBACKS[(index - 1) % FALLBACKS.length];
  useEffectR(() => {
    if (open) {
      const tm = setTimeout(() => {try {if (typeof refTagger !== 'undefined' && refTagger.tag) {const el = document.querySelector('.rc-mode__body') || document.body;refTagger.tag(el);}} catch (_) {}}, 180);
      return () => clearTimeout(tm);
    }
  }, [open]);
  return (/*#__PURE__*/
    React.createElement("article", { className: "rc-divcard rc-divcard--med" + (open ? " is-open" : "") }, /*#__PURE__*/
    React.createElement("button", { className: "rc-divcard__head", onClick: () => setOpen((v) => !v), "aria-expanded": open }, /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__chev" }, open ? "▾" : "▸"), /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__index" }, index), /*#__PURE__*/
    React.createElement("span", { className: "rc-divcard__range" }, PassageRef ? /*#__PURE__*/React.createElement(PassageRef, { refs: div.range }) : div.range),
    div.title ? /*#__PURE__*/React.createElement("span", { className: "rc-divcard__title" }, div.title) : null
    ),
    open ? /*#__PURE__*/
    React.createElement("div", { className: "rc-divcard__body" }, /*#__PURE__*/
    React.createElement(CR_Collapsible, { label: `Mini Summary — ${div.title || div.range}`, kind: "summary",
      hint: saved.sumRevealed ? "click to hide" : "click to reveal",
      defaultOpen: !!saved.sumRevealed,
      onToggle: (o) => {if (onDivSave) onDivSave({ sumRevealed: o });} },
    summary ? /*#__PURE__*/React.createElement("p", { className: "rc-divcard__summary" }, summary) : /*#__PURE__*/
    React.createElement("p", { className: "rc-divcard__empty" }, "No Mini Summary written for this division yet.")
    ), /*#__PURE__*/
    React.createElement("div", { className: "rc-medprompt" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-medprompt__label" }, "DWELL"), /*#__PURE__*/
    React.createElement("p", { className: "rc-medprompt__text" }, prompt), /*#__PURE__*/
    React.createElement("textarea", {
      className: "rc-medprompt__field", rows: 3,
      placeholder: "Write a sentence or two if you'd like \u2014 just for you, saved locally.",
      value: saved.reflect || '',
      onChange: (e) => {if (onDivSave) onDivSave({ ...saved, reflect: e.target.value });} }
    )
    )
    ) :
    null
    ));

}
window.CR_MeditativeDivision = CR_MeditativeDivision;

/* ══════════════════════════════════════════════════════════════════════
   v29 — Session 12: "Review & Reflect"
   Content is condensed to a brief summary + a big-picture view of the
   whole Pentateuch; the weight is on reflection and prayer.
   ══════════════════════════════════════════════════════════════════════ */
function CR_ReviewReflect({ session, sessions, themes, mode, onBack }) {
  const renderMultiline = window.renderMultiline;
  const useLocalStorage = window.useLocalStorage;
  const PassageRef = window.PassageRef;
  const t = (v) => v && String(v).trim() ? String(v).trim() : '';
  const defaultSD = { app: '', app1: '', app2: '', app3: '', acts_a: '', acts_c: '', acts_t: '', acts_s: '', pray: '' };
  const [sd, setSd] = useLocalStorage(window.recapStorageKey ? window.recapStorageKey(session.id, mode) : 'OT_RECAP_v1_' + session.id, defaultSD);
  function patch(u) {setSd((prev) => ({ ...prev, ...u }));}

  /* Highlight one word inside a question, coloured by its thread. */
  function hl(text, word, thread) {
    const parts = String(text).split(word);
    const out = [];
    parts.forEach((p, i) => {
      if (p) out.push(p);
      if (i < parts.length - 1) out.push(
      React.createElement("strong", { key: 'h' + i, className: "rc-rev__hl rc-rev__hl--" + thread }, word));
    });
    return out;
  }
  const refEl = (r) => PassageRef ? React.createElement(PassageRef, { refs: r }) : r;

  const otQs = CR_REVIEW_QS.filter((q) => q.thread);
  const ntQ = CR_REVIEW_QS.find((q) => q.key === 'ntrev').text;
  const tensionQs = [
  "How can the holy God dwell with sinful humanity?",
  "How can merciful and gracious Yahweh also justly visit the sins of the guilty — all at the same time?"];

  const hebItems = [
  { t: "The Better Tent", ref: "Hebrews 8:1-6", note: "The earthly tabernacle was only a copy and shadow of the real thing. Christ now ministers in the true, heavenly sanctuary set up by the Lord, not by man." },
  { t: "The Better Covenant", ref: "Hebrews 8:7-13", note: "The first covenant was broken by the people. Christ mediates a new and better covenant — God's law written on our hearts, and our sins remembered no more." },
  { t: "The Better High Priest", ref: "Hebrews 9:11-27", note: "Where the old priests had to repeat their offerings again and again, Christ entered the Most Holy Place once for all by His own blood, securing an eternal redemption." },
  { t: "The Better Sacrifice", ref: "Hebrews 10:12-14", note: "The blood of bulls and goats could never truly take away sin. Christ's single sacrifice, offered once, perfects for all time those who are being made holy." },
  { t: "Better and Confident access to God", ref: "Hebrews 10:19-22", note: "Because of all the above — the curtain torn open in His flesh — we may now draw near to God with full confidence through the blood of Jesus.", full: true }];

  const kingdomItems = [
  { t: "Law fulfilled", ref: "Matthew 5:17", note: "Christ came not to abolish the Law and the Prophets but to fulfil them — perfectly keeping the law and embodying everything it pointed forward to." },
  { t: "God’s kingdom order established through a fulfilled law", ref: "Romans 8:3-4", note: "What the law, weakened by our sinful flesh, could never do, God did by sending His own Son. Now the law's righteous requirement is fulfilled in us who walk by the Spirit — His good kingdom order being restored." }];

  /* The Temple / God-dwelling-with-His-people thread, and the Spirit thread:
     each traced through the OT, then fulfilled in three movements —
     Christ's first coming, the in-between (now), and Christ's second coming. */
  const templeOT = [
  { t: "Eden — God walks with man", ref: "Genesis 3:8", note: "The garden is the first sanctuary: God dwells and walks with humanity — until sin drives them out." },
  { t: "The Tabernacle", ref: "Exodus 25:8; 40:34-35", note: "“Let them make me a sanctuary, that I may dwell in their midst.” God’s glory fills the tent and travels with His people." },
  { t: "Solomon’s Temple", ref: "1 Kings 8:10-11; 8:27", note: "The glory fills the temple — yet Solomon knows “heaven and the highest heaven cannot contain you.” The building was always a shadow." },
  { t: "The glory departs", ref: "Ezekiel 10:18-19; 11:22-23", note: "Because of Israel’s sin, God’s glory leaves the temple — the dwelling of God with man is broken." },
  { t: "A promised greater dwelling", ref: "Ezekiel 37:26-27; 47:1-12", note: "God promises, “My dwelling place shall be with them,” and a new temple with a river of life flowing out of it." }];
  const templeStages = [
  { n: "1", title: "At Christ’s first coming", note: "The Word “became flesh and dwelt (literally, tabernacled) among us.” In Christ the whole fullness of God dwells bodily; He is the true temple — “Destroy this temple, and in three days I will raise it up,” speaking of His body.", refs: ["John 1:14", "Colossians 2:9", "John 2:19-21"] },
  { n: "2", title: "Now — the in-between", note: "By the Spirit, the church has become God’s temple — together and each believer’s body. God no longer dwells in a building made with hands, but in His people.", refs: ["1 Corinthians 3:16", "Ephesians 2:21-22", "1 Peter 2:5", "1 Corinthians 6:19"] },
  { n: "3", title: "At Christ’s second coming", note: "The dwelling is consummated: “Behold, the dwelling place of God is with man.” The New Jerusalem needs no temple, “for its temple is the Lord God the Almighty and the Lamb” — Eden restored, the river of life flowing.", refs: ["Revelation 21:3", "Revelation 21:22", "Revelation 22:1-2"] }];

  const spiritOT = [
  { t: "The Spirit over creation", ref: "Genesis 1:2", note: "The Spirit of God hovers over the waters — God’s life-giving presence from the very beginning." },
  { t: "The Spirit equips for service", ref: "Exodus 31:3; Numbers 11:25", note: "The Spirit fills Bezalel to build the tabernacle and rests on the seventy elders — coming upon particular people for particular tasks." },
  { t: "The Spirit on judges & kings", ref: "Judges 6:34; 1 Samuel 16:13", note: "The Spirit rushes upon Gideon and anoints David — empowering God’s chosen to save and to rule." },
  { t: "The Spirit could depart", ref: "1 Samuel 16:14; Psalm 51:11", note: "The Spirit departs from Saul; David pleads, “Take not your Holy Spirit from me.” The Spirit was not yet given to all, nor to stay." },
  { t: "A promised outpouring", ref: "Ezekiel 36:26-27; Joel 2:28-29", note: "God promises a new heart and His Spirit within — poured out on all flesh, causing His people to walk in His ways." }];
  const spiritStages = [
  { n: "1", title: "At Christ’s first coming", note: "Jesus is conceived by the Spirit, anointed by the Spirit at His baptism, and ministers in His power. He promises “another Helper” — but the Spirit is given only after Jesus is glorified.", refs: ["Luke 1:35", "Luke 3:21-22", "Luke 4:18", "John 7:39"] },
  { n: "2", title: "Now — the in-between", note: "At Pentecost the Spirit is poured out on all flesh, fulfilling Joel. He now indwells every believer permanently — sealing us, writing God’s law on our hearts, and bearing His fruit.", refs: ["Acts 2:16-17; 2:33", "John 14:16-17", "Ephesians 1:13-14", "Galatians 5:22-23"] },
  { n: "3", title: "At Christ’s second coming", note: "The Spirit is the guarantee (down-payment) of our full inheritance and the firstfruits of resurrection — the Spirit and the Bride cry “Come!” until our bodies are redeemed and we dwell with God forever.", refs: ["Ephesians 1:14", "Romans 8:23", "Revelation 22:17"] }];

  const templeSpot = { label: "The hinge — God comes to dwell", quote: "“And the Word became flesh and dwelt among us … and we have seen his glory, glory as of the only Son from the Father, full of grace and truth.”", ref: "John 1:14 · “dwelt” = tabernacled" };
  const spiritSpot = { label: "The promise — a new heart, the Spirit within", quote: "“And I will give you a new heart, and a new spirit I will put within you … And I will put my Spirit within you, and cause you to walk in my statutes.”", ref: "Ezekiel 36:26-27" };

  function ftIcon(theme) {
    const d = theme === 'spirit' ?
    "M13.5 .67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5 .67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z" :
    "M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z";
    return (/*#__PURE__*/
      React.createElement("svg", { className: "ft-icon__svg", viewBox: "0 0 24 24", "aria-hidden": "true", fill: "currentColor" }, /*#__PURE__*/
      React.createElement("path", { d: d })));

  }

  function fulfilTheme(otList, stages, theme, spot) {
    return (/*#__PURE__*/
      React.createElement(React.Fragment, null, /*#__PURE__*/
      React.createElement("p", { className: "ft-eyebrow" }, "Where Scripture raises it — across the Old Testament"), /*#__PURE__*/
      React.createElement("div", { className: "ft-grid" },
      otList.map((o, i) => /*#__PURE__*/
      React.createElement("div", { key: i, className: "ft-card" }, /*#__PURE__*/
      React.createElement("div", { className: "ft-card__head" }, /*#__PURE__*/
      React.createElement("span", { className: "ft-icon" }, ftIcon(theme)), /*#__PURE__*/
      React.createElement("span", { className: "ft-card__ref" }, refEl(o.ref))
      ), /*#__PURE__*/
      React.createElement("h4", { className: "ft-card__title" }, o.t), /*#__PURE__*/
      React.createElement("p", { className: "ft-card__note" }, o.note)
      ))
      ),
      spot ? /*#__PURE__*/
      React.createElement("div", { className: "ft-spot" }, /*#__PURE__*/
      React.createElement("span", { className: "ft-spot__label" }, spot.label), /*#__PURE__*/
      React.createElement("blockquote", { className: "ft-spot__quote" }, spot.quote), /*#__PURE__*/
      React.createElement("cite", { className: "ft-spot__cite" }, spot.ref)
      ) : null, /*#__PURE__*/
      React.createElement("p", { className: "ft-eyebrow ft-eyebrow--stages" }, "Fulfilled in Christ — in three movements"), /*#__PURE__*/
      React.createElement("div", { className: "ft-stages" },
      stages.map((s, i) => /*#__PURE__*/
      React.createElement("div", { key: i, className: "ft-stage" }, /*#__PURE__*/
      React.createElement("span", { className: "ft-stage__num", "aria-hidden": "true" }, s.n), /*#__PURE__*/
      React.createElement("div", { className: "ft-stage__body" }, /*#__PURE__*/
      React.createElement("span", { className: "ft-stage__title" }, s.title), /*#__PURE__*/
      React.createElement("p", { className: "ft-stage__text" }, s.note), /*#__PURE__*/
      React.createElement("p", { className: "ft-stage__refs" },
      s.refs.map((r, j) => /*#__PURE__*/React.createElement("span", { key: j, className: "ft-ref" }, refEl(r)))
      )
      )
      ))
      )
      ));

  }

  return (/*#__PURE__*/
    React.createElement("article", { className: "rc-session rc-review2" }, /*#__PURE__*/
    React.createElement("header", { className: "rc-session__bar" }, /*#__PURE__*/
    React.createElement("button", { className: "rc-btn rc-btn--ghost", onClick: onBack }, window.OTIcon('back'), "All sessions"), /*#__PURE__*/
    React.createElement("span", { className: "rc-session__crumb" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-session__num" }, "SESSION 12"), /*#__PURE__*/
    React.createElement("span", { className: "rc-session__dot" }, "\xB7"), /*#__PURE__*/
    React.createElement("span", { className: "rc-session__topic" }, "Pentateuch Review")
    )
    ), /*#__PURE__*/

    React.createElement("section", { className: "rc-review2__hero" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-review2__eyebrow" }, "MEDITATE & REFLECT \xB7 PENTATEUCH REVIEW"), /*#__PURE__*/
    React.createElement("h1", { className: "rc-review2__title" }, session.topic || 'The whole story, in one view'),
    t(session.mainPoint) ? /*#__PURE__*/
    React.createElement("blockquote", { className: "rc-review2__mainpoint" }, renderMultiline ? renderMultiline(session.mainPoint) : session.mainPoint) :
    null,
    t(session.keyVerse) ? /*#__PURE__*/React.createElement("p", { className: "rc-review2__verse" }, session.keyVerse) : null
    ), /*#__PURE__*/


    React.createElement("section", { className: "rc-review2__bigpic" }, /*#__PURE__*/
    React.createElement("h2", { className: "rc-bigpic__h" }, "The Big Picture — the whole Pentateuch in one view"), /*#__PURE__*/
    React.createElement("p", { className: "rc-bigpic__nav" }, "Explore the map below, then reflect on the three questions under it."),
    window.BigPictureView ? /*#__PURE__*/
    React.createElement(window.BigPictureView, { sessions: (sessions || []).filter((s) => s.id <= 12), themes: themes, embedded: true }) : /*#__PURE__*/
    React.createElement("p", { className: "rc-medsum__empty" }, "Big Picture view unavailable.")
    ), /*#__PURE__*/


    React.createElement("div", { className: "rc-tilegrid" }, /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "threads", step: "01", label: "Reflect — Old Testament", sublabel: "Sit with the whole journey before God", defaultOpen: true },
    otQs.map((q) => /*#__PURE__*/
    React.createElement("div", { key: q.key, className: "rc-medq__block" }, /*#__PURE__*/
    React.createElement("p", { className: "rc-medq__prompt" }, hl(q.text, q.word, q.thread)), /*#__PURE__*/
    React.createElement("textarea", { className: "rc-medq__field", "aria-label": "Your reflection: " + q.text, rows: 3, placeholder: "Write your reflection here — it’s saved in your browser.", value: sd[q.key] || '', onChange: (e) => patch({ [q.key]: e.target.value }) }),
    (sd[q.key] || '').trim() ? /*#__PURE__*/React.createElement("span", { className: "rc-acts__step-saved" }, "✓ saved to your browser") : null
    ))
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "tension", step: "02", label: "New Testament Fulfilment — Tensions", sublabel: "The two great questions of the Pentateuch", defaultOpen: true }, /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox rc-ntbox--tension" }, /*#__PURE__*/
    React.createElement("ul", { className: "rc-ntbox__qs" },
    tensionQs.map((q, i) => /*#__PURE__*/React.createElement("li", { key: i, className: "rc-ntbox__q" }, q))
    ), /*#__PURE__*/
    React.createElement("blockquote", { className: "rc-ntbox__verse" }, "“For from his fullness we have all received, grace upon grace. For the law was given through Moses; grace and truth came through Jesus Christ.” (John 1:16-17).")
    )
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "tension", step: "03", label: "New Testament Fulfilment — Salvation through Christ", sublabel: "Click each to reveal where Christ fulfils it", defaultOpen: true }, /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox rc-ntbox--salv" },
    hebItems.map((h, i) => /*#__PURE__*/
    React.createElement(CR_Collapsible, { key: i, kind: "reveal", hint: "click to reveal", label: h.t }, /*#__PURE__*/
    React.createElement("p", { className: "rc-ntbox__note" }, h.note), /*#__PURE__*/
    React.createElement("p", { className: "rc-ntbox__reveal" }, refEl(h.ref)),
    h.full ? /*#__PURE__*/
    React.createElement("blockquote", { className: "rc-ntbox__fullverse" }, /*#__PURE__*/
    React.createElement("mark", { className: "rc-ntbox__mk" }, "Therefore"),
    ", brothers, since we have confidence to enter the holy places by the blood of Jesus, by the new and living way that he opened for us through the curtain, that is, through his flesh, and since we have a great priest over the house of God, ", /*#__PURE__*/
    React.createElement("mark", { className: "rc-ntbox__mk rc-ntbox__mk--key" }, "let us draw near with a true heart in full assurance of faith"),
    ", with our hearts sprinkled clean from an evil conscience and our bodies washed with pure water.", /*#__PURE__*/
    React.createElement("cite", { className: "rc-ntbox__fullverse-cite" }, "Hebrews 10:19-22, ESV")
    ) :
    null
    )), /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox__summary" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-ntbox__summary-label" }, "Summary — how the Pentateuch teaches us about God’s work to save us from our sins:"), /*#__PURE__*/
    React.createElement("p", null, "Because of the Better Tent, that our Better Priest entered into, with Himself the Better Sacrifice, we have a Better Covenant written on our hearts…"), /*#__PURE__*/
    React.createElement("p", null, "So draw near to God with our Better Access to the Father through Christ!")
    )
    )
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "tension", step: "04", label: "New Testament Fulfilment — God’s promised Kingdom", sublabel: "The law fulfilled in Christ", defaultOpen: true }, /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox rc-ntbox--kingdom" }, /*#__PURE__*/
    React.createElement("ul", { className: "rc-ntbox__list" },
    kingdomItems.map((k, i) => /*#__PURE__*/
    React.createElement("li", { key: i, className: "rc-ntbox__item" }, /*#__PURE__*/
    React.createElement("span", { className: "rc-ntbox__item-t" }, k.t), /*#__PURE__*/
    React.createElement("span", { className: "rc-ntbox__item-ref" }, refEl(k.ref)), /*#__PURE__*/
    React.createElement("p", { className: "rc-ntbox__item-note" }, k.note)
    ))
    )
    )
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "tension", step: "05", label: "New Testament Fulfilment — The Temple", sublabel: "God dwelling with His people: Eden → Tabernacle → Temple → Christ → us → the New Creation", defaultOpen: true }, /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox rc-ntbox--temple" }, fulfilTheme(templeOT, templeStages, 'temple', templeSpot))
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "tension", step: "06", label: "New Testament Fulfilment — The Spirit", sublabel: "God’s presence and power: from hovering over the waters to poured out on all flesh", defaultOpen: true }, /*#__PURE__*/
    React.createElement("div", { className: "rc-ntbox rc-ntbox--spirit" }, fulfilTheme(spiritOT, spiritStages, 'spirit', spiritSpot))
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "apply", step: "07", label: "Reflection — New Testament", sublabel: "How has Christ met you across this journey?", defaultOpen: true }, /*#__PURE__*/
    React.createElement("p", { className: "rc-medq__prompt" }, ntQ), /*#__PURE__*/
    React.createElement("textarea", { className: "rc-medq__field", "aria-label": "Your reflection: " + ntQ, rows: 4, placeholder: "Write your reflection here — it’s saved in your browser.", value: sd.ntrev || '', onChange: (e) => patch({ ntrev: e.target.value }) }),
    (sd.ntrev || '').trim() ? /*#__PURE__*/React.createElement("span", { className: "rc-acts__step-saved" }, "✓ saved to your browser") : null
    ), /*#__PURE__*/

    React.createElement(CR_SectionTile, { tone: "pray", step: "08", label: "Pause & Pray", sublabel: "Set aside time to pray it back to God", defaultOpen: true }, /*#__PURE__*/
    React.createElement(CR_Prayer, { session: session, sd: sd, patch: patch })
    )

    )
    ));

}
window.CR_ReviewReflect = CR_ReviewReflect;


window.RecapMode = RecapMode;