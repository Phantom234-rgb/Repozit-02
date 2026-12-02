const ADMIN_EMAIL = 'admin@chistiyblesk.ru';
const form = document.querySelector('#requestForm');
const nameInput = form.elements.name;
const phoneInput = form.elements.phone;
const dateInput = form.elements.date;
const submitButton = form.querySelector('button[type="submit"]');
const buttonLabel = submitButton.querySelector('.button-label');
const statusMessage = document.querySelector('#statusMsg');

const hoursStatus = document.querySelector('#hoursStatus');
const dateShortcuts = form.querySelector('.date-shortcuts');
const dateChoices = [...dateShortcuts.querySelectorAll('button')];
const moscowClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23'
});

function refreshVisitDetails() {
  const { year, month, day, hour } = Object.fromEntries(
    moscowClock.formatToParts().map(({ type, value }) => [type, value])
  );
  const today = `${year}-${month}-${day}`;
  dateInput.min = today;

  for (const choice of dateChoices) {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + Number(choice.dataset.dateOffset));
    choice.value = date.toISOString().slice(0, 10);
    choice.setAttribute('aria-pressed', String(choice.value === dateInput.value));
  }

  const isOpen = Number(hour) >= 8 && Number(hour) < 22;
  hoursStatus.dataset.open = String(isOpen);
  hoursStatus.textContent = isOpen ? 'Сейчас открыто' : 'Сейчас закрыто';
}

dateShortcuts.addEventListener('click', (event) => {
  const choice = event.target.closest('button[data-date-offset]');
  if (!choice) return;

  refreshVisitDetails();
  dateInput.value = choice.value;
  dateInput.dispatchEvent(new Event('input', { bubbles: true }));
});

dateInput.addEventListener('input', refreshVisitDetails);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshVisitDetails();
});
window.addEventListener('pageshow', refreshVisitDetails);
setInterval(refreshVisitDetails, 60_000);

function showStatus(message, state = '') {
  statusMessage.dataset.state = state;
  statusMessage.textContent = message;
}

function reportFieldError(field, message) {
  field.setCustomValidity(message);
  field.reportValidity();
}

refreshVisitDetails();
dateShortcuts.hidden = false;
submitButton.disabled = false;

form.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement) event.target.setCustomValidity('');
  if (!submitButton.disabled) showStatus('');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const date = dateInput.value;
  const phoneDigits = phone.replace(/\D/g, '');
  refreshVisitDetails();

  if (name.length < 2) {
    reportFieldError(nameInput, 'Введите имя. Нужно хотя бы два символа.');
    return;
  }
  if (!/^\+?[\d\s().-]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    reportFieldError(phoneInput, 'Введите корректный номер телефона.');
    return;
  }
  if (!dateInput.reportValidity()) return;

  submitButton.disabled = true;
  submitButton.setAttribute('aria-busy', 'true');
  buttonLabel.textContent = 'Отправляем…';
  showStatus('Отправляем заявку.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${ADMIN_EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        _subject: 'Новая заявка на автомойку',
        Имя: name,
        Телефон: phone,
        'Желаемая дата': date
      })
    });
    if (!response.ok) throw new Error('Form submission failed');
    const result = await response.json();
    if (String(result?.success) !== 'true') throw new Error('Form submission not confirmed');

    form.reset();
    refreshVisitDetails();
    showStatus('Заявка отправлена. Мы свяжемся с вами для подтверждения записи.', 'success');
  } catch {
    showStatus('Не удалось подтвердить отправку. Позвоните нам: +7 (999) 123-45-67.', 'error');
  } finally {
    clearTimeout(timeout);
    submitButton.disabled = false;
    submitButton.removeAttribute('aria-busy');
    buttonLabel.textContent = 'Отправить заявку';
  }
});

function observeScrollReveals() {
  if (!('IntersectionObserver' in window)) return;

  const blocks = document.querySelectorAll('.hero-copy, .benefit-card, .booking-copy, .booking-form, .contacts-heading, .contact-panel, .contact-item');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.dataset.reveal = 'visible';
      observer.unobserve(entry.target);
    }
  });

  for (const block of blocks) {
    if (block.getBoundingClientRect().bottom <= 0) continue;

    block.dataset.reveal = 'pending';
    observer.observe(block);
  }
}

observeScrollReveals();

function setupWashFilm() {
  const video = document.querySelector('#washVideo');
  const player = document.querySelector('.wash-player');
  if (!video || !player) return;

  const screen = player.querySelector('.wash-screen');
  const canvas = screen.querySelector('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;

  const poster = screen.querySelector('img');
  const play = player.querySelector('.wash-play');
  const sound = player.querySelector('.wash-sound');
  const progress = player.querySelector('.wash-progress');
  const time = player.querySelector('.wash-time');
  const fullscreen = player.querySelector('.wash-fullscreen');
  const error = player.querySelector('.wash-error');

  // Display the frames on the canvas so browser video toolbars have no visible target.
  video.controls = false;
  video.remove();
  player.hidden = false;

  let frameRequest = 0;
  let lastFrameTime = -1;
  let autoplayAttempted = false;
  let wantsPlayback = false;

  function drawFrame(force = false) {
    if (video.readyState < 2 || (!force && Math.abs(lastFrameTime - video.currentTime) < .03)) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    lastFrameTime = video.currentTime;
    canvas.hidden = false;
    poster.hidden = true;
  }

  function tick() {
    frameRequest = 0;
    drawFrame();
    if (!video.paused && !video.ended) frameRequest = requestAnimationFrame(tick);
  }

  function formatTime(value) {
    const seconds = Math.floor(value);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function updateProgress() {
    if (!Number.isFinite(video.duration)) return;
    progress.disabled = false;
    progress.max = video.duration;
    progress.value = video.currentTime;
    time.textContent = formatTime(video.currentTime) + ' / ' + formatTime(video.duration);
    progress.setAttribute('aria-valuetext', time.textContent);
  }

  function updateControls() {
    play.textContent = video.paused ? (video.ended ? 'Повторить' : 'Воспроизвести') : 'Пауза';
    sound.textContent = video.muted ? 'Включить звук' : 'Выключить звук';
  }

  function stopFrames() {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    drawFrame(true);
    updateControls();
    updateProgress();
  }

  function startPlayback(manual = false) {
    autoplayAttempted = true;
    video.play().catch((reason) => {
      if (manual && reason.name !== 'AbortError') error.hidden = false;
    });
  }

  play.addEventListener('click', () => {
    if (video.paused) startPlayback(true);
    else {
      wantsPlayback = false;
      video.pause();
    }
  });
  screen.addEventListener('click', () => play.click());
  sound.addEventListener('click', () => { video.muted = !video.muted; });
  progress.addEventListener('input', () => { video.currentTime = progress.valueAsNumber; });
  video.addEventListener('volumechange', updateControls);
  video.addEventListener('loadedmetadata', updateProgress);
  video.addEventListener('timeupdate', updateProgress);
  video.addEventListener('seeked', () => {
    drawFrame(true);
    updateProgress();
  });
  video.addEventListener('playing', () => {
    wantsPlayback = true;
    error.hidden = true;
    updateControls();
    if (!frameRequest) tick();
  });
  video.addEventListener('pause', stopFrames);
  video.addEventListener('ended', () => {
    wantsPlayback = false;
    stopFrames();
  });
  video.addEventListener('error', () => { error.hidden = false; });

  const nativeFullscreen = document.fullscreenEnabled && typeof player.requestFullscreen === 'function';
  const fullscreenDialog = document.createElement('dialog');
  const canExpand = typeof fullscreenDialog.showModal === 'function';
  if (nativeFullscreen || canExpand) {
    fullscreenDialog.className = 'wash-expanded-dialog';
    fullscreenDialog.setAttribute('aria-label', 'Видео процесса мойки на весь экран');
    const updateFullscreen = () => {
      const expanded = document.fullscreenElement === player || fullscreenDialog.open;
      fullscreen.textContent = expanded ? 'Выйти из экрана' : 'На весь экран';
    };
    const expandInPage = () => {
      if (!canExpand) return;
      player.before(fullscreenDialog);
      fullscreenDialog.append(player);
      fullscreenDialog.showModal();
      fullscreen.focus();
      updateFullscreen();
    };
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', () => {
      if (fullscreenDialog.open) fullscreenDialog.close();
      else if (document.fullscreenElement === player) document.exitFullscreen().catch(() => {});
      else if (nativeFullscreen) player.requestFullscreen().catch(expandInPage);
      else expandInPage();
    });
    fullscreenDialog.addEventListener('close', () => {
      fullscreenDialog.before(player);
      fullscreenDialog.remove();
      fullscreen.focus();
      updateFullscreen();
    });
    document.addEventListener('fullscreenchange', updateFullscreen);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .15) video.pause();
      else if (entry.intersectionRatio >= .45 && (!autoplayAttempted || wantsPlayback) && video.paused) startPlayback();
    }, { threshold: [.15, .45] });
    observer.observe(screen);
  }
}

function setupQuickBooking() {
  if (!('IntersectionObserver' in window)) return;

  const quickBooking = document.querySelector('.quick-booking');
  const hero = document.querySelector('.hero-actions');
  const booking = document.querySelector('.booking-form');
  const mobileViewport = matchMedia('(max-width: 48rem)');

  function updateQuickBooking() {
    const betweenSections = hero.getBoundingClientRect().bottom <= 0
      && booking.getBoundingClientRect().top >= window.innerHeight;
    quickBooking.hidden = !mobileViewport.matches || !betweenSections;
  }

  const observer = new IntersectionObserver(updateQuickBooking);
  observer.observe(hero);
  observer.observe(booking);
  window.addEventListener('resize', updateQuickBooking);
  window.addEventListener('pageshow', updateQuickBooking);
}

setupWashFilm();
setupQuickBooking();
