const pages = {
  home: document.getElementById('home-page'),
  question: document.getElementById('question-page'),
  result: document.getElementById('result-page'),
};

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const progressBar = document.getElementById('progress-bar');
const qCounter = document.getElementById('q-counter');
const qCategory = document.getElementById('q-category');
const timerText = document.getElementById('timer-text');
const ringFill = document.getElementById('ring-fill');
const buddyLine = document.getElementById('buddy-line');
const footerHint = document.getElementById('footer-hint');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');

const resultEmoji = document.getElementById('result-emoji');
const resultTitle = document.getElementById('result-title');
const resultSub = document.getElementById('result-sub');
const scoreArc = document.getElementById('score-arc');
const scoreNum = document.getElementById('score-num');
const correctCountEl = document.getElementById('correct-count');
const wrongCountEl = document.getElementById('wrong-count');
const skippedCountEl = document.getElementById('skipped-count');

const reviewModal = document.getElementById('review-modal');
const reviewList = document.getElementById('review-list');

const QUESTION_TIME = 30; // seconds
const ringCircumference = 2 * Math.PI * 18; // r=18 from svg
const scoreCircumference = 2 * Math.PI * 50; // r=50 from svg

const questions = [
  { category: 'Science', question: 'Which gas do plants absorb from the atmosphere during photosynthesis?', options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Helium'], answer: 1 },
  { category: 'Geography', question: 'Which country has the longest coastline in the world?', options: ['Russia', 'Australia', 'Canada', 'Indonesia'], answer: 2 },
  { category: 'Technology', question: 'What does "HTTP" stand for?', options: ['HyperText Transfer Protocol', 'Hyperlink Transmission Package', 'HyperTerminal Transfer Program', 'HyperText Transport Process'], answer: 0 },
  { category: 'History', question: 'The ancient city of Machu Picchu is located in which modern-day country?', options: ['Peru', 'Mexico', 'Chile', 'Ecuador'], answer: 0 },
  { category: 'Space', question: 'Which planet has the largest number of moons?', options: ['Jupiter', 'Saturn', 'Mars', 'Neptune'], answer: 1 },
  
  // Easy (JavaScript)
  { category: 'JS Easy', question: 'What is JavaScript used for in a website?', options: ['Adding interactivity and dynamic behavior', 'Styling the page', 'Storing databases', 'Running the web server'], answer: 0 },
  { category: 'JS Easy', question: 'What keyword is used to declare a variable in JavaScript?', options: ['let', 'def', 'varname', 'make'], answer: 0 },
  { category: 'JS Easy', question: 'What does DOM stand for?', options: ['Document Object Model', 'Data Object Map', 'Document Order Manager', 'Display Object Module'], answer: 0 },
  { category: 'JS Easy', question: 'Which function is used to print a message in the console?', options: ['console.log()', 'print()', 'echo()', 'alert()'], answer: 0 },
  { category: 'JS Easy', question: 'Which event occurs when a user clicks a button?', options: ['click', 'press', 'hover', 'submit'], answer: 0 },

  // Normal (JavaScript)
  { category: 'JS Normal', question: 'What is the difference between var, let, and const?', options: ['Scope and reassignment rules differ', 'They are identical', 'Only const creates variables', 'var is for numbers only'], answer: 0 },
  { category: 'JS Normal', question: 'What is DOM manipulation in JavaScript?', options: ['Changing HTML/CSS content via code', 'Encrypting data', 'Running server scripts', 'Styling with CSS'], answer: 0 },
  { category: 'JS Normal', question: 'How does JavaScript interact with HTML elements?', options: ['Through the DOM API', 'Through SQL queries', 'Only via CSS', 'It cannot interact'], answer: 0 },
  { category: 'JS Normal', question: 'What is an event listener in JavaScript?', options: ['A function that runs when an event happens', 'A debugging tool', 'A CSS animation', 'A browser plugin'], answer: 0 },
  { category: 'JS Normal', question: 'What is the purpose of console.log()? ', options: ['Output messages for debugging', 'Save data to disk', 'Display alerts to users', 'Send emails'], answer: 0 },
  
  // Hard (JavaScript)
  { category: 'JS Hard', question: 'What will be the output of console.log(typeof null) and why?', options: ['"object" due to a historical quirk', '"null" because it is null', '"undefined" because it has no value', '"number" due to coercion'], answer: 0 },
  { category: 'JS Hard', question: 'What is closure in JavaScript?', options: ['A function retaining access to its lexical scope', 'A way to end a loop', 'A DOM method', 'A CSS rule'], answer: 0 },
  { category: 'JS Hard', question: 'What is the difference between synchronous and asynchronous JavaScript?', options: ['Sync runs sequentially, async can pause and resume via callbacks/promises', 'Async is faster always', 'Sync only works in Node.js', 'Async blocks the thread'], answer: 0 },
  { category: 'JS Hard', question: 'What is the event loop in JavaScript?', options: ['The mechanism that handles the call stack and task queues', 'A type of for-loop', 'A browser cache', 'A CSS animation'], answer: 0 },
  { category: 'JS Hard', question: 'What is hoisting in JavaScript?', options: ['Moving declarations to the top during compilation', 'Sorting arrays', 'Animating elements', 'Caching network calls'], answer: 0 },
];

let state = {
  current: 0,
  correct: 0,
  wrong: 0,
  skipped: 0,
  timerId: null,
  timeLeft: QUESTION_TIME,
  locked: false,
  answers: [],
};

function showPage(page) {
  Object.values(pages).forEach(p => p.classList.remove('active'));
  pages[page].classList.add('active');
}

function startQuiz() {
  resetState();
  showPage('question');
  loadQuestion();
}

function resetState() {
  state = { current: 0, correct: 0, wrong: 0, skipped: 0, timerId: null, timeLeft: QUESTION_TIME, locked: false, answers: [] };
  updateProgress();
  reviewList.innerHTML = '';
  closeReview();
}

function loadQuestion() {
  clearTimer();
  state.locked = false;
  const q = questions[state.current];
  const prior = state.answers[state.current];

  qCategory.textContent = q.category;
  qCounter.textContent = `${state.current + 1} / ${questions.length}`;
  questionText.textContent = q.question;

  optionsContainer.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.dataset.index = idx;
    btn.onclick = () => handleAnswer(idx);
    optionsContainer.appendChild(btn);
  });

  if (prior) {
    state.locked = true;
    paintPriorAnswer(prior, q.answer);
    cheer(`Already answered. Want to peek back or hit Next?`);
    timerText.textContent = '--';
    ringFill.style.strokeDasharray = ringCircumference;
    ringFill.style.strokeDashoffset = ringCircumference;
  } else {
    startTimer();
    cheer(randomNudge());
  }

  updateNavButtons();
}

function startTimer() {
  state.timeLeft = QUESTION_TIME;
  updateTimerUI();
  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    updateTimerUI();
    if (state.timeLeft <= 0) {
      handleAnswer(null);
    }
  }, 1000);
}

function updateTimerUI() {
  timerText.textContent = state.timeLeft.toString().padStart(2, '0');
  const offset = ringCircumference * (1 - state.timeLeft / QUESTION_TIME);
  ringFill.style.strokeDasharray = ringCircumference;
  ringFill.style.strokeDashoffset = offset;
}

function clearTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function handleAnswer(selectedIndex) {
  if (state.locked) return;
  state.locked = true;
  clearTimer();

  const q = questions[state.current];
  const optionButtons = Array.from(optionsContainer.querySelectorAll('.option-btn'));

  const correctIndex = q.answer;
  const isSkip = selectedIndex === null || selectedIndex === undefined;

  optionButtons[correctIndex].classList.add('correct');

  if (isSkip) {
    state.skipped += 1;
  } else if (selectedIndex === correctIndex) {
    state.correct += 1;
    optionButtons[selectedIndex].classList.add('correct');
  } else {
    state.wrong += 1;
    optionButtons[selectedIndex].classList.add('wrong');
  }

  optionButtons.forEach(btn => btn.classList.add('disabled'));

  state.answers[state.current] = {
    question: q.question,
    options: q.options,
    selected: selectedIndex,
    correct: correctIndex,
    category: q.category,
  };

  footerHint.textContent = state.current === questions.length - 1 ? 'Ready to finish!' : 'Next unlocked';
  cheer(isSkip ? 'Skipped—no worries, jump ahead.' : selectedIndex === correctIndex ? 'Boom! Nailed it.' : 'Close one! Try the next.');
  updateNavButtons();
}

function skipQuestion() {
  if (state.answers[state.current]) return;
  handleAnswer(null);
}

function updateProgress() {
  const percent = (state.current / questions.length) * 100;
  progressBar.style.width = `${percent}%`;
}

function finishQuiz() {
  updateProgress();
  progressBar.style.width = '100%';
  showPage('result');

  const total = questions.length;
  const percent = Math.round((state.correct / total) * 100);
  scoreNum.textContent = percent;
  correctCountEl.textContent = state.correct;
  wrongCountEl.textContent = state.wrong;
  skippedCountEl.textContent = state.skipped;

  const offset = scoreCircumference * (1 - percent / 100);
  scoreArc.style.strokeDashoffset = offset;

  let tone = { emoji: '\u{1F389}', title: 'Brilliant!', sub: `You answered ${state.correct} of ${total} correctly.` };
  if (percent >= 80) tone = { emoji: '\u{1F929}', title: 'Outstanding!', sub: `You nailed ${state.correct} / ${total}.` };
  else if (percent >= 60) tone = { emoji: '\u{1F60A}', title: 'Well Done', sub: `Solid work - ${state.correct} correct.` };
  else if (percent >= 40) tone = { emoji: '\u{1F642}', title: 'Keep Going', sub: `You got ${state.correct}. Review and try again!` };
  else tone = { emoji: '\u{1F4AA}', title: 'Try Again', sub: `Only ${state.correct} correct. Another round?` };

  resultEmoji.textContent = tone.emoji;
  resultTitle.textContent = tone.title;
  resultSub.textContent = tone.sub;
}

function restartQuiz() {
  resetState();
  showPage('home');
}

function reviewAnswers() {
  reviewList.innerHTML = '';
  state.answers.forEach((entry, idx) => {
    const div = document.createElement('div');
    div.className = 'review-item';

    const status = entry.selected === null ? 'skipped' : entry.selected === entry.correct ? 'correct' : 'wrong';
    const statusLabel = status[0].toUpperCase() + status.slice(1);

    div.innerHTML = `
      <div class="review-question">${idx + 1}. ${entry.question}</div>
      <div class="review-answers">
        <span class="pill ${status}">${statusLabel}</span>
        <span class="pill">${entry.category}</span>
        <div><strong>Your answer:</strong> ${entry.selected === null ? 'Skipped' : entry.options[entry.selected]}</div>
        <div><strong>Correct:</strong> ${entry.options[entry.correct]}</div>
      </div>
    `;
    reviewList.appendChild(div);
  });
  reviewModal.classList.remove('hidden');
}

function closeReview() {
  reviewModal.classList.add('hidden');
}

function nextQuestion() {
  const atLast = state.current >= questions.length - 1;
  const answered = Boolean(state.answers[state.current]);
  if (!answered) {
    footerHint.textContent = 'Pick or skip to move forward';
    cheer('Answer unlocks the Next button.');
    return;
  }
  if (atLast) {
    finishQuiz();
  } else {
    state.current += 1;
    updateProgress();
    loadQuestion();
  }
}

function prevQuestion() {
  if (state.current === 0) return;
  state.current -= 1;
  updateProgress();
  loadQuestion();
}

function paintPriorAnswer(entry, correctIndex) {
  const optionButtons = Array.from(optionsContainer.querySelectorAll('.option-btn'));
  optionButtons[correctIndex].classList.add('correct');
  if (entry.selected !== null && entry.selected !== correctIndex) {
    optionButtons[entry.selected].classList.add('wrong');
  }
  optionButtons.forEach(btn => btn.classList.add('disabled'));
}

function updateNavButtons() {
  const answered = Boolean(state.answers[state.current]);
  prevBtn.disabled = state.current === 0;
  nextBtn.disabled = !answered;
  nextBtn.textContent = state.current === questions.length - 1 ? 'Finish →' : 'Next →';
  footerHint.textContent = answered ? (state.current === questions.length - 1 ? 'All set—finish strong!' : 'Next unlocked') : 'Answer to unlock Next';
}

function randomNudge() {
  const nudges = [
    'Pick fast, trust your gut!',
    'Need a clue? Eliminate the obvious.',
    'Speed run? Tap your best guess.',
    'Think like a detective for this one.',
    'Let instinct drive this choice.'
  ];
  return nudges[state.current % nudges.length];
}

function cheer(line) {
  buddyLine.textContent = line;
}

// Make Enter key start quiz on home page for accessibility
document.addEventListener('keydown', (e) => {
  if (pages.home.classList.contains('active') && (e.key === 'Enter' || e.key === ' ')) {
    startQuiz();
  }
});

// Start at home by default
showPage('home');