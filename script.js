/* ==========================================================================
   1. CUSTOM CURSOR & HOVER EFFECTS
   ========================================================================== */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

(function animateCursor() {
  rx += (mx - rx) * 0.16;
  ry += (my - ry) * 0.16;
  cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateCursor);
})();

// Combined Hover Selector
const hoverElements = 'a, button, .scroll-dot, .social-icon, .hobby-item, .need-card, .fun-item, .quiz-opt, .mood-btn, .fact-item, .proof-card';
document.querySelectorAll(hoverElements).forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width = '22px'; cursor.style.height = '22px';
    cursorRing.style.width = '54px'; cursorRing.style.height = '54px';
    cursorRing.style.borderColor = 'rgba(0,194,255,0.6)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width = '12px'; cursor.style.height = '12px';
    cursorRing.style.width = '36px'; cursorRing.style.height = '36px';
    cursorRing.style.borderColor = 'rgba(0,194,255,0.4)';
  });
});

/* ==========================================================================
   2. SYSTEM UI (Clock & Mode Toggle)
   ========================================================================== */
const clock = document.getElementById('liveClock');
const updateClock = () => {
  const now = new Date();
  clock.textContent = `${now.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })} · ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
};
setInterval(updateClock, 1000);
updateClock();

const toggle = document.getElementById('modeToggle');
toggle.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-mode');
  toggle.textContent = isLight ? '🌙 Dark' : '☀ Light';
});

/* ==========================================================================
   3. SHARED INTERSECTION OBSERVER (Scroll Reveal & Counters)
   ========================================================================== */
const observerOptions = { threshold: 0.15 };

const globalObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Handle Card Reveal
      if (entry.target.classList.contains('card')) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.progress-fill, .skill-fill').forEach(bar => {
          bar.style.width = bar.dataset.width + '%';
        });
      }
      // Handle Stat Counters
      if (entry.target.id === 'hero-section') {
        entry.target.querySelectorAll('.stat-num[data-count]').forEach(animateCounter);
        globalObserver.unobserve(entry.target);
      }
    }
  });
}, observerOptions);

function animateCounter(el) {
  const target = +el.dataset.count;
  let curr = 0;
  const int = setInterval(() => {
    curr += Math.ceil(target / 30);
    if (curr >= target) { curr = target; clearInterval(int); }
    el.textContent = curr + (target >= 10 ? '+' : '');
  }, 40);
}

document.querySelectorAll('.card, #hero-section').forEach(el => globalObserver.observe(el));

/* ==========================================================================
   4. SECTION NAVIGATION
   ========================================================================== */
const dots = document.querySelectorAll('.scroll-dot');
const navTargets = ['#hero-section', '#grid-section', '#fun-section'];

dots.forEach(dot => {
  dot.addEventListener('click', () => {
    document.querySelector(dot.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
  });
});

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const idx = navTargets.indexOf('#' + e.target.id);
      if (idx !== -1) dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
  });
}, { threshold: 0.5 });
navTargets.forEach(id => { const el = document.querySelector(id); if(el) navObserver.observe(el); });

/* ==========================================================================
   5. FEATURES (Particles, Mood, Guestbook)
   ========================================================================== */
// Optimized Particle Spawning
const pContainer = document.getElementById('particles');
const spawn = () => {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 3 + 1;
  const dur = Math.random() * 15 + 8;
  p.style.cssText = `left:${Math.random()*100}%; width:${size}px; height:${size}px; background:${['#00c2ff','#7b2fff','#ff4ecd','#06d6a0'][Math.floor(Math.random()*4)]}; animation-duration:${dur}s;`;
  pContainer.appendChild(p);
  setTimeout(() => p.remove(), dur * 1000);
};
setInterval(spawn, 800);

// Mood Tracker
const moodLabels = { '🔥': 'On fire!', '😊': 'Feeling good!', '😐': 'Vibing.', '😴': 'Tired.', '💪': 'Grinding!' };
document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.mood-btn.active')?.classList.remove('active');
    btn.classList.add('active');
    moodResult.textContent = moodLabels[btn.dataset.mood];
    moodResult.style.color = 'var(--accent)';
  });
});

// Guestbook
const gbSubmit = document.getElementById('gbSubmit');
const escape = s => s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

const renderEntry = e => {
  const div = document.createElement('div');
  div.className = 'gb-entry';
  div.innerHTML = `<div class="gb-entry-name">${escape(e.name)}</div><div class="gb-entry-msg">${escape(e.msg)}</div><div class="gb-entry-time">${e.time}</div>`;
  document.getElementById('gbEntries').prepend(div);
};

gbSubmit.addEventListener('click', () => {
  const n = document.getElementById('gbName'), m = document.getElementById('gbMsg');
  if (!n.value || !m.value) return;
  const entry = { name: n.value, msg: m.value, time: new Date().toLocaleString('en-PH') };
  const logs = JSON.parse(localStorage.getItem('guestbook') || '[]');
  logs.push(entry); localStorage.setItem('guestbook', JSON.stringify(logs));
  renderEntry(entry); n.value = ''; m.value = '';
});
JSON.parse(localStorage.getItem('guestbook') || '[]').forEach(renderEntry);

/* ==========================================================================
   6. INTERACTIVE GAMES (Quiz, Typing, Quotes)
   ========================================================================== */
// Trivia Logic
let quizIdx = 0, quizScore = 0;
const trivia = [
  { q: "What does 'HTTP' stand for?", a: "HyperText Transfer Protocol", opts: ["HyperText Transfer Protocol","High Tech Transmission Protocol","Host Transfer Typing Protocol","HyperText Typing Program"] },
  { q: "Which language is the backbone of the web?", a: "JavaScript", opts: ["Python","JavaScript","Java","Ruby"] },
  { q: "What does 'SQL' stand for?", a: "Structured Query Language", opts: ["Simple Query Language","Structured Query Language","System Queue Logic","Standard Query Link"] }
];

function loadQuiz() {
  const item = trivia[quizIdx];
  if (!item) {
    quizQ.textContent = `🎉 Score: ${quizScore}/${trivia.length}`;
    quizOptions.innerHTML = ''; quizNext.style.display = 'none';
    return;
  }
  quizQ.textContent = item.q; quizOptions.innerHTML = '';
  item.opts.sort(() => Math.random() - 0.5).forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt'; btn.textContent = opt;
    btn.onclick = () => {
      if (opt === item.a) { quizScore++; btn.classList.add('correct'); } else { btn.classList.add('wrong'); }
      document.querySelectorAll('.quiz-opt').forEach(b => b.disabled = true);
      quizNext.style.display = 'block';
    };
    quizOptions.appendChild(btn);
  });
}
quizNext.onclick = () => { quizIdx++; loadQuiz(); };
loadQuiz();

// Quote Generator
const quotes = [
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" }
];
document.getElementById('quoteBtn').onclick = () => {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  const txt = document.getElementById('quoteText'), auth = document.getElementById('quoteAuthor');
  txt.style.opacity = 0; auth.style.opacity = 0;
  setTimeout(() => {
    txt.textContent = `"${q.text}"`; auth.textContent = `— ${q.author}`;
    txt.style.opacity = 1; auth.style.opacity = 1;
  }, 300);
};