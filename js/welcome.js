/* ============================================
   THE KHANS' — WELCOME PAGE LOGIC
   Loader → Welcome → Redirect to home
   ============================================ */

(function () {

  /* ── Elements ── */
  const loadingScreen  = document.getElementById('loading-screen');
  const welcomeScreen  = document.getElementById('welcome-screen');
  const nameInput      = document.getElementById('visitor-name');
  const enterBtn       = document.getElementById('enter-btn');
  const nameError      = document.getElementById('name-error');
  const progressFill   = document.getElementById('progress-fill');
  const progressPct    = document.getElementById('progress-percent');

  /* ── If already named, skip straight to home ── */
  const existingName = getName();
  if (existingName) {
    window.location.replace('home.html');
    return;
  }

  /* ── Progress counter (purely visual) ── */
  const LOADER_DURATION = 4500; // 4.5 seconds in ms
  const TICK = 50;              // update every 50ms
  let elapsed = 0;

  const progressTimer = setInterval(() => {
    elapsed += TICK;
    const pct = Math.min(Math.round((elapsed / LOADER_DURATION) * 100), 100);
    if (progressPct) progressPct.textContent = pct + '%';
  }, TICK);

  /* ── Hide loader, show welcome after duration ── */
  setTimeout(() => {

    clearInterval(progressTimer);
    if (progressPct) progressPct.textContent = '100%';

    /* Fade out loader */
    loadingScreen.classList.add('hidden');

    /* Show welcome after loader fades */
    setTimeout(() => {
      welcomeScreen.classList.add('visible');
      /* Auto-focus input for keyboard users */
      nameInput.focus();
    }, 850); /* matches CSS transition duration */

  }, LOADER_DURATION);

  /* ── Input: clear error on type ── */
  nameInput.addEventListener('input', () => {
    if (nameError.classList.contains('visible')) {
      nameError.classList.remove('visible');
    }
  });

  /* ── Enter key support ── */
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleEnter();
  });

  /* ── Button click ── */
  enterBtn.addEventListener('click', handleEnter);

  /* ── Core enter logic ── */
  function handleEnter() {
    const raw  = nameInput.value.trim();

    /* Validation */
    if (!raw || raw.length < 2) {
      nameError.classList.add('visible');
      nameInput.focus();
      /* Shake input */
      nameInput.style.animation = 'none';
      nameInput.offsetHeight;    /* force reflow */
      nameInput.style.borderColor = 'rgba(244, 168, 154, 0.8)';
      setTimeout(() => {
        nameInput.style.borderColor = '';
      }, 1200);
      return;
    }

    /* Save name, formatted nicely */
    const formatted = titleCase(raw);
    saveName(formatted);

    /* Animate out then redirect */
    enterBtn.textContent = 'Welcome, ' + formatted + ' \u2014';
    enterBtn.disabled = true;
    enterBtn.style.opacity = '0.85';

    document.body.style.animation = 'pageOut 0.6s ease forwards';
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 600);
  }

})();