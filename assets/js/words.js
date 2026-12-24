/* ── Short wording that is not in the workbook ───────────────────────────────
   The welcome, the six chapter names, the three thread lines on the
   Introduction, what each mode is for, and the tips. Change only the words
   between the quote marks, keep the commas, then commit and push.
   Everything about a session itself still comes from the workbook. */
window.OT_WORDS = {

  /* First visit, and the same three ways in on Home */
  welcome: {
    title: ['One story, from Eden to ', 'Jesus'],
    question: 'Welcome. What would help you today?',
    promise: 'No sign-in. What you write stays on this device.',
    missed: { label: 'I missed a session', sub: 'Find it and catch up', image: 'assets/img/ex11.webp' },
    again: { label: 'I want to go over one again', sub: 'Sit with it and pray', image: 'assets/img/gen12.webp' },
    isNew: { label: 'I am new here', sub: 'Start with why we read the Old Testament', image: 'assets/img/ot-overview.webp' }
  },

  /* The six chapters on Home. `from` and `to` are session numbers. */
  chapters: [
    { name: 'Beginnings', from: 2, to: 4 },
    { name: 'Promise and rescue', from: 5, to: 6 },
    { name: 'At Sinai', from: 7, to: 12 },
    { name: 'A king', from: 13, to: 15 },
    { name: 'Exile and hope', from: 16, to: 21 },
    { name: 'Home', from: 22, to: 22 }
  ],

  /* One line for each thread, on the Introduction */
  threads: {
    kingdom: 'God rules over His people, in a world He made good.',
    salvation: 'People turn away. God comes to rescue them.',
    promises: 'God binds Himself to His people, and keeps His word.'
  },

  /* Who each mode is for */
  modes: {
    study: 'For a session you missed. Every question, with hints and answers.',
    meditate: 'For a session you have been through. Few questions, more time to pray.'
  },

  /* One tip a screen, shown once. The ? button brings it back. */
  tips: {
    meditate: 'Tap a thread to see how it runs through this session.',
    study: 'Think of your own answer first. Then tap to see a suggested one.',
    bigpicture: 'A big dot marks a session’s main thread. Click a thread’s name to light it up.',
    bigpicturePhone: 'A filled dot marks a session’s main thread. Tap a session to read more.',
    threadview: 'Choose a thread to follow it through every session.',
    matrix: 'A star marks a session’s main thread. Choose a theme’s name to light up its row.'
  }
};
