// Lesson data for Borrow Room: four curated Rust ownership traces.
// Each case is a short program whose lines are revealed one step at a time.
// `state` is what the diagram draws: one owner, optional borrowers, optional move.

export const cases = {
  move: {
    title: 'Move',
    lines: [
      'let s = String::from("hello");',
      'let t = s;',
      'println!("{s}");'
    ],
    question: 'Why can s no longer be used after the move?',
    repair: true,
    steps: [
      {
        title: 's owns the String',
        text: 'String::from allocates on the heap and s owns that allocation. One value, one owner.',
        state: { owner: 's', value: 'hello', borrowers: [] }
      },
      {
        title: 'The move',
        text: 'let t = s moves the handle. The allocation does not move; ownership does. s is now uninitialised.',
        state: { owner: 't', value: 'hello', borrowers: [], moved: 's' }
      },
      {
        title: 'Using s after the move',
        prediction: 'Does println!("{s}") compile after s was moved into t?',
        answer: false,
        wrong: 'After the move, s holds nothing to print. Rust rejects the use of a moved value.',
        code: 'E0382',
        state: { owner: 't', value: 'hello', borrowers: [], moved: 's', error: true }
      }
    ]
  },

  borrow: {
    title: 'Borrow',
    lines: [
      'let s = String::from("hello");',
      'let r = &s;',
      'println!("{r}");'
    ],
    question: 'What does r get, if not the String itself?',
    repair: false,
    steps: [
      {
        title: 's owns the String',
        text: 'One owner, one allocation. Everything else is access borrowed from s.',
        state: { owner: 's', value: 'hello', borrowers: [] }
      },
      {
        title: 'A shared borrow',
        text: '&s borrows s instead of moving it. r can read the String; s keeps ownership.',
        state: { owner: 's', value: 'hello', borrowers: ['r · shared'] }
      },
      {
        title: 'The borrow ends at its last use',
        prediction: 'Once r has been used for the last time, can s be used again?',
        answer: true,
        wrong: 'A shared borrow ends at its last use, not at the end of the block, so s is usable again.',
        state: { owner: 's', value: 'hello', borrowers: ['r · shared'], ended: 'borrow of s ends here' }
      }
    ]
  },

  boundary: {
    title: 'Boundary',
    lines: [
      'let mut s = String::from("hello");',
      'let r = &s;',
      'let w = &mut s;',
      'println!("{r}");'
    ],
    question: 'Where is the boundary between a read and a write?',
    repair: true,
    steps: [
      {
        title: 'A mutable owner',
        text: 's is declared mut, so it can be borrowed mutably later. mut is about the binding, not the heap.',
        state: { owner: 's', value: 'hello', borrowers: [] }
      },
      {
        title: 'r borrows to read',
        text: 'A shared borrow. Any number of readers may hold the value at the same time.',
        state: { owner: 's', value: 'hello', borrowers: ['r · shared'] }
      },
      {
        title: 'w asks for exclusive access',
        prediction: 'Does &mut s compile while r is still used on the next line?',
        answer: false,
        wrong: 'A shared borrow and a mutable borrow cannot overlap. Rust refuses the second borrow.',
        code: 'E0502',
        state: { owner: 's', value: 'hello', borrowers: ['r · shared'], attempt: 'w · exclusive' }
      },
      {
        title: 'Order matters, not scope',
        text: 'If r’s last use came before w, the two borrows would not overlap and the program would compile.',
        state: { owner: 's', value: 'hello', borrowers: ['w · exclusive'], ended: 'r ended before w began' }
      }
    ]
  },

  return: {
    title: 'Return',
    lines: [
      'fn make() -> String {',
      '    let s = String::from("hello");',
      '    s',
      '}',
      'let t = make();'
    ],
    question: 'Who owns the String once the function returns?',
    repair: false,
    steps: [
      {
        title: 'Ownership moves out',
        text: 'Returning s moves it to the caller. The local binding ends with the function; the value does not.',
        state: { owner: 's', value: 'hello', borrowers: [] }
      },
      {
        title: 'The caller owns it',
        prediction: 'Does returning s compile, or is it a use-after-move?',
        answer: true,
        wrong: 'Returning by value is a move to the caller, which is allowed. t becomes the owner.',
        state: { owner: 't', value: 'hello', borrowers: [], moved: 's' }
      },
      {
        title: 'One owner at a time',
        text: 't is now the only owner of that allocation. The function’s s no longer exists.',
        state: { owner: 't', value: 'hello', borrowers: [] }
      }
    ]
  }
};

export const repairs = {
  borrow: {
    label: 'Borrow instead',
    text: 'Pass a reference instead of the value: s keeps ownership and the callee reads through &s. No copy, no move.',
    line: 'let r = &s;',
    owner: 's',
    borrowers: ['r · shared'],
    copies: 1
  },
  clone: {
    label: 'Clone instead',
    text: 's.clone() allocates a second String with the same contents. Both names are owners, of two separate allocations.',
    line: 'let t = s.clone();',
    owner: 's',
    borrowers: [],
    copies: 2
  }
};

export const sources = [
  ['The Rust Programming Language, ch. 4: Understanding Ownership', 'https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html'],
  ['Rust error index E0382: borrow of moved value', 'https://doc.rust-lang.org/error_codes/E0382.html'],
  ['Rust error index E0502: cannot borrow as mutable', 'https://doc.rust-lang.org/error_codes/E0502.html'],
  ['std::string::String', 'https://doc.rust-lang.org/std/string/struct.String.html']
];

export function initial() {
  return { caseId: Object.keys(cases)[0], index: -1, revealed: false, answer: null, repair: null };
}

export function transition(state, event, value) {
  const c = cases[state.caseId];
  switch (event) {
    case 'CASE':
      return { ...initial(), caseId: value };
    case 'RESET':
      return { ...initial(), caseId: state.caseId };
    case 'ANSWER':
      if (state.answer !== null) return state;
      return { ...state, answer: Boolean(value), revealed: true };
    case 'REPAIR':
      return { ...state, repair: value };
    case 'NEXT': {
      const step = c.steps[state.index];
      if (step && step.prediction && !state.revealed) return state;
      const next = Math.min(state.index + 1, c.steps.length - 1);
      const nextStep = c.steps[next];
      return { ...state, index: next, answer: null, revealed: !nextStep.prediction };
    }
    default:
      return state;
  }
}
