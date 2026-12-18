import { sound } from './audio.js';
import {
  GAME_MODES,
  PC_COMPONENTS,
  isCustomModeUnlocked,
  markHardModeWon,
  recordModeWin,
} from './gameData.js';

// ============================================================================
// REFERENCIAS AL DOM
// ============================================================================
const views = {
  hub: document.getElementById('view-hub'),
  modes: document.getElementById('view-modes'),
  game: document.getElementById('view-game'),
};

const btnHomeBrand = document.getElementById('btn-home-brand');
const btnMute = document.getElementById('btn-mute');
const muteIcon = document.getElementById('mute-icon');
const muteLabel = document.getElementById('mute-label');
const btnOpenPcGame = document.getElementById('btn-open-pc-game');
const btnModesBack = document.getElementById('btn-modes-back');
const modesGrid = document.getElementById('modes-grid');

const btnGameExit = document.getElementById('btn-game-exit');
const hudModeLabel = document.getElementById('hud-mode-label');
const statTimerBox = document.getElementById('stat-timer-box');
const hudTimer = document.getElementById('hud-timer');
const penaltyPop = document.getElementById('penalty-pop');
const hudProgress = document.getElementById('hud-progress');
const gameProgressFill = document.getElementById('game-progress-fill');
const btnToggleTutorial = document.getElementById('btn-toggle-tutorial');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');

const tutorialBanner = document.getElementById('tutorial-banner');
const tutorialStep = document.getElementById('tutorial-step');
const tutorialPiece = document.getElementById('tutorial-piece');
const tutorialText = document.getElementById('tutorial-text');
const feedbackBar = document.getElementById('feedback-bar');
const selectionHint = document.getElementById('selection-hint');
const trayRemaining = document.getElementById('tray-remaining');
const workbench = document.getElementById('workbench');
const partsTray = document.getElementById('parts-tray');

const overlayPause = document.getElementById('overlay-pause');
const btnResume = document.getElementById('btn-resume');
const btnPauseRestart = document.getElementById('btn-pause-restart');
const btnPauseModes = document.getElementById('btn-pause-modes');

const overlayResult = document.getElementById('overlay-result');
const resultCard = document.getElementById('result-card');
const resultIcon = document.getElementById('result-icon');
const resultBadge = document.getElementById('result-badge');
const resultTitle = document.getElementById('result-title');
const resultText = document.getElementById('result-text');
const resultTimeLabel = document.getElementById('result-time-label');
const resultElapsed = document.getElementById('result-elapsed');
const resultRemaining = document.getElementById('result-remaining');
const resultPieces = document.getElementById('result-pieces');
const resultErrors = document.getElementById('result-errors');
const btnResultReplay = document.getElementById('btn-result-replay');
const btnResultModes = document.getElementById('btn-result-modes');
const btnResultHub = document.getElementById('btn-result-hub');

// ============================================================================
// ESTADO DEL JUEGO
// ============================================================================
const TOTAL_PARTS = PC_COMPONENTS.length;
const componentById = new Map(PC_COMPONENTS.map((c) => [c.id, c]));

const state = {
  activeView: 'hub',
  mode: null,
  status: 'idle', // 'idle' | 'playing' | 'paused' | 'won' | 'lost'
  stepIndex: 0,
  installed: new Set(),
  trayOrder: [],
  selectedId: null,
  draggedId: null,
  showTutorial: true,
  totalMs: 120000,
  remainingMs: 120000,
  elapsedMs: 0,
  errors: 0,
  lastTickSecond: null,
  lastFrameNow: 0,
  rafId: null,
  penaltyTimer: null,
};

// ============================================================================
// UTILIDADES
// ============================================================================
function shuffleComponents() {
  const list = PC_COMPONENTS.map((c) => c.id);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  // Evitar que coincida exactamente con el orden 1..8
  if (list.every((id, idx) => id === PC_COMPONENTS[idx].id)) {
    [list[0], list[3]] = [list[3], list[0]];
  }
  return list;
}

function formatClock(ms, withTenths = false) {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const base = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  if (!withTenths) return base;
  const tenths = Math.floor((safe % 1000) / 100);
  return `${base}.${tenths}`;
}

function showView(viewName) {
  if (viewName !== 'game' && (state.status === 'playing' || state.status === 'paused')) {
    stopTimer();
    state.status = 'idle';
  }
  hideOverlays();
  state.activeView = viewName;

  Object.entries(views).forEach(([key, el]) => {
    const active = key === viewName;
    el.hidden = !active;
    el.classList.toggle('is-active', active);
  });

  if (viewName === 'modes') {
    renderModes();
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

function hideOverlays() {
  overlayPause.hidden = true;
  overlayResult.hidden = true;
}

function syncMuteUI() {
  const muted = sound.isMuted();
  btnMute.setAttribute('aria-pressed', String(muted));
  btnMute.setAttribute('aria-label', muted ? 'Activar sonidos' : 'Silenciar sonidos');
  muteIcon.textContent = muted ? '🔇' : '🔊';
  muteLabel.textContent = muted ? 'Silencio' : 'Sonido';
}

// ============================================================================
// SELECTOR DE MODOS (CON LÓGICA DE DESBLOQUEO PREPARADA)
// ============================================================================
function renderModes() {
  const customUnlocked = isCustomModeUnlocked();
  modesGrid.innerHTML = '';

  GAME_MODES.forEach((mode) => {
    const card = document.createElement('article');
    card.className = 'mode-card';

    let badgeClass = 'badge-live';
    let badgeText = mode.badge;
    let actionHtml = '';
    let noteHtml = '';

    if (mode.status === 'playable') {
      card.classList.add('mode-playable');
      actionHtml = `<button type="button" class="btn btn-primary btn-block" data-start-mode="${mode.id}">Jugar modo ${mode.name} →</button>`;
    } else if (mode.status === 'dev') {
      card.classList.add('mode-dev');
      badgeClass = 'badge-dev';
      badgeText = 'En desarrollo';
      actionHtml = `<button type="button" class="btn btn-disabled btn-block" disabled>En desarrollo</button>`;
    } else if (mode.status === 'locked') {
      if (customUnlocked) {
        // Cuando el modo Difícil esté listo y se gane, se podrá habilitar aquí el panel de configuración
        card.classList.add('mode-unlocked-pending');
        badgeClass = 'badge-dev';
        badgeText = 'Desbloqueado · Próximamente';
        noteHtml = `<p class="mode-lock-note is-unlocked">🔓 ¡Ganaste Difícil! El editor personalizado se habilitará pronto.</p>`;
        actionHtml = `<button type="button" class="btn btn-disabled btn-block" disabled>Próximamente</button>`;
      } else {
        card.classList.add('mode-locked');
        badgeClass = 'badge-locked';
        badgeText = '🔒 Bloqueado';
        noteHtml = `<p class="mode-lock-note">🔒 ${mode.lockedReason}</p>`;
        actionHtml = `<button type="button" class="btn btn-disabled btn-block" disabled>Bloqueado</button>`;
      }
    }

    const chips = mode.meta.map((m) => `<span class="chip">${m}</span>`).join('');

    card.innerHTML = `
      <div class="mode-card-top">
        <span class="badge ${badgeClass}">${badgeText}</span>
        ${mode.status === 'playable' ? '<span class="mode-tag-check">Tutorial incluido</span>' : ''}
      </div>
      <div class="mode-card-body">
        <h2 class="mode-title">${mode.name}</h2>
        <p class="mode-desc">${mode.description}</p>
        ${noteHtml}
        <div class="meta-chips">${chips}</div>
      </div>
      ${actionHtml}
    `;

    modesGrid.appendChild(card);
  });

  modesGrid.querySelectorAll('[data-start-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modeId = btn.getAttribute('data-start-mode');
      startGame(modeId);
    });
  });
}

// ============================================================================
// MOTOR DEL JUEGO "ARMÁ LA PC CONTRA RELOJ"
// ============================================================================
function startGame(modeId) {
  const mode = GAME_MODES.find((m) => m.id === modeId && m.status === 'playable');
  if (!mode) return;

  stopTimer();
  state.mode = mode;
  state.status = 'playing';
  state.stepIndex = 0;
  state.installed = new Set();
  state.trayOrder = shuffleComponents();
  state.selectedId = null;
  state.draggedId = null;
  state.showTutorial = Boolean(mode.tutorial);
  state.totalMs = mode.timeSeconds * 1000;
  state.remainingMs = state.totalMs;
  state.elapsedMs = 0;
  state.errors = 0;
  state.lastTickSecond = null;

  hudModeLabel.textContent = mode.name.toUpperCase();
  btnPause.textContent = 'Pausa';
  btnToggleTutorial.hidden = !mode.tutorial;
  syncTutorialToggleUI();
  hideOverlays();
  setFeedback('Arrastrá o tocá el primer componente y colocalo en la estación de armado.', 'neutral');

  showView('game');
  renderAllGameUI();
  updateTimerDisplay();
  sound.playStart();
  startTimer();
}

function getExpectedComponent() {
  return PC_COMPONENTS[state.stepIndex] || null;
}

function startTimer() {
  if (state.rafId !== null || state.status !== 'playing') return;
  state.lastFrameNow = performance.now();
  state.rafId = requestAnimationFrame(tickTimer);
}

function stopTimer() {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
}

function tickTimer(now) {
  state.rafId = null;
  if (state.status !== 'playing') return;

  const delta = Math.min(250, Math.max(0, now - state.lastFrameNow));
  state.lastFrameNow = now;
  state.elapsedMs += delta;
  state.remainingMs = Math.max(0, state.remainingMs - delta);

  const wholeSec = Math.ceil(state.remainingMs / 1000);
  if (wholeSec > 0 && wholeSec <= 10 && wholeSec !== state.lastTickSecond) {
    state.lastTickSecond = wholeSec;
    sound.playTick();
  }

  updateTimerDisplay();

  if (state.remainingMs <= 0) {
    finishGame(false);
    return;
  }

  state.rafId = requestAnimationFrame(tickTimer);
}

function updateTimerDisplay() {
  const showTenths = state.remainingMs <= 15000 && state.remainingMs > 0;
  hudTimer.textContent = formatClock(state.remainingMs, showTenths);
  statTimerBox.classList.toggle('is-warn', state.remainingMs <= 30000 && state.remainingMs > 15000);
  statTimerBox.classList.toggle('is-danger', state.remainingMs <= 15000);
}

function syncTutorialToggleUI() {
  btnToggleTutorial.setAttribute('aria-pressed', String(state.showTutorial));
  btnToggleTutorial.textContent = state.showTutorial ? 'Guía: ON' : 'Guía: OFF';
  tutorialBanner.hidden = !state.showTutorial || state.status === 'won' || state.status === 'lost';
}

function setFeedback(message, type = 'neutral') {
  feedbackBar.textContent = message;
  feedbackBar.className = `feedback-bar is-${type}`;
}

function triggerPenaltyAnimation(seconds) {
  penaltyPop.textContent = `−${seconds} s`;
  penaltyPop.classList.remove('is-popping');
  // Forzar reinicio de animación solo en el badge puntual
  void penaltyPop.offsetWidth;
  penaltyPop.classList.add('is-popping');
  window.clearTimeout(state.penaltyTimer);
  state.penaltyTimer = window.setTimeout(() => {
    penaltyPop.classList.remove('is-popping');
  }, 750);
}

function shakeElement(el) {
  if (!el) return;
  el.classList.remove('is-shake');
  void el.offsetWidth;
  el.classList.add('is-shake');
  el.addEventListener(
    'animationend',
    () => {
      el.classList.remove('is-shake');
    },
    { once: true }
  );
}

function selectComponent(compId) {
  if (state.status !== 'playing' || state.installed.has(compId)) return;
  if (state.selectedId === compId) {
    state.selectedId = null;
  } else {
    state.selectedId = compId;
    sound.playSelect();
  }
  renderSelectionHint();
  renderTray();
}

function attemptPlace(compId, slotId, slotElement) {
  if (state.status !== 'playing') return;

  if (!compId) {
    setFeedback('Primero tocá un componente de la bandeja de abajo (o arrastralo acá).', 'neutral');
    return;
  }

  if (state.installed.has(compId) || state.installed.has(slotId)) return;

  const expected = getExpectedComponent();
  const chosen = componentById.get(compId);
  if (!expected || !chosen) return;

  const penalty = state.mode.penaltySeconds;

  // Caso 1: Orden incorrecto (eligió una pieza que todavía no toca)
  if (chosen.id !== expected.id) {
    state.errors += 1;
    state.remainingMs = Math.max(0, state.remainingMs - penalty * 1000);
    sound.playError();
    triggerPenaltyAnimation(penalty);
    shakeElement(slotElement);
    updateTimerDisplay();
    setFeedback(
      `✕ ¡Orden incorrecto! Elegiste ${chosen.name}, pero primero va ${expected.name} (paso ${expected.order + 1} de ${TOTAL_PARTS}). −${penalty} s`,
      'error'
    );
    state.selectedId = null;
    renderSelectionHint();
    renderTray();
    if (state.remainingMs <= 0) finishGame(false);
    return;
  }

  // Caso 2: Pieza correcta, pero lugar (ranura) incorrecto
  if (slotId !== expected.id) {
    state.errors += 1;
    state.remainingMs = Math.max(0, state.remainingMs - penalty * 1000);
    sound.playError();
    triggerPenaltyAnimation(penalty);
    shakeElement(slotElement);
    updateTimerDisplay();
    setFeedback(`✕ ¡Lugar incorrecto! ${expected.wrongSlotHint} −${penalty} s`, 'error');
    if (state.remainingMs <= 0) finishGame(false);
    return;
  }

  // Caso 3: ¡Correcto!
  state.installed.add(expected.id);
  const completedStep = state.stepIndex;
  state.stepIndex += 1;
  state.selectedId = null;
  sound.playPlace(completedStep);
  setFeedback(`✓ ${expected.successMsg}`, 'success');

  renderAllGameUI();

  if (state.stepIndex >= TOTAL_PARTS) {
    finishGame(true);
  }
}

function finishGame(won) {
  stopTimer();
  state.status = won ? 'won' : 'lost';
  state.selectedId = null;

  if (won) {
    recordModeWin(state.mode.id);
    // Nota: cuando el modo Difícil sea jugable, markHardModeWon() desbloquea Personalizado
    if (state.mode.id === 'dificil') {
      markHardModeWon();
    }
    sound.playWin();
  } else {
    state.remainingMs = 0;
    updateTimerDisplay();
    sound.playLose();
  }

  syncTutorialToggleUI();

  resultCard.className = `modal-card ${won ? 'is-win' : 'is-lose'}`;
  resultIcon.textContent = won ? '🏆' : '⏱️';
  resultBadge.className = `badge ${won ? 'badge-live' : 'badge-error'}`;
  resultBadge.textContent = won ? 'VICTORIA' : 'TIEMPO AGOTADO';
  resultTitle.textContent = won ? '¡PC armada correctamente!' : 'Se terminó el tiempo';
  resultText.textContent = won
    ? `Completaste los ${TOTAL_PARTS} pasos en modo ${state.mode.name}. ¡Excelente armado!`
    : `Llegaste a colocar ${state.installed.size} de ${TOTAL_PARTS} componentes. ¡Intentá de nuevo y mejorá tu marca!`;

  resultTimeLabel.textContent = 'TIEMPO FINAL';
  resultElapsed.textContent = formatClock(state.elapsedMs, true);
  resultRemaining.textContent = formatClock(state.remainingMs, true);
  resultPieces.textContent = `${state.installed.size} / ${TOTAL_PARTS}`;
  resultErrors.textContent =
    state.errors === 0
      ? '0'
      : `${state.errors} (−${state.errors * state.mode.penaltySeconds} s)`;

  overlayResult.hidden = false;
  btnResultReplay.focus();
}

function togglePause(forcePause = null) {
  if (state.status !== 'playing' && state.status !== 'paused') return;
  const shouldPause = forcePause !== null ? forcePause : state.status === 'playing';

  if (shouldPause && state.status === 'playing') {
    state.status = 'paused';
    stopTimer();
    overlayPause.hidden = false;
    btnPause.textContent = 'Seguir';
  } else if (!shouldPause && state.status === 'paused') {
    state.status = 'playing';
    overlayPause.hidden = true;
    btnPause.textContent = 'Pausa';
    startTimer();
  }
}

// ============================================================================
// RENDERIZADO DEL TABLERO, TUTORIAL Y BANDEJA
// ============================================================================
function renderAllGameUI() {
  const count = state.installed.size;
  hudProgress.textContent = `${count}/${TOTAL_PARTS}`;
  trayRemaining.textContent =
    TOTAL_PARTS - count === 1 ? '1 restante' : `${TOTAL_PARTS - count} restantes`;
  gameProgressFill.style.transform = `scaleX(${count / TOTAL_PARTS})`;

  renderTutorial();
  renderSelectionHint();
  renderWorkbench();
  renderTray();
}

function renderTutorial() {
  const expected = getExpectedComponent();
  if (!expected || !state.showTutorial) {
    tutorialBanner.hidden = true;
    return;
  }
  tutorialBanner.hidden = false;
  tutorialStep.textContent = `PASO ${expected.order + 1} DE ${TOTAL_PARTS}`;
  tutorialPiece.textContent = expected.name;
  tutorialText.textContent = expected.tutorial;
}

function renderSelectionHint() {
  if (state.selectedId) {
    const comp = componentById.get(state.selectedId);
    selectionHint.textContent = `Seleccionada: ${comp.shortName} — tocá su lugar`;
    selectionHint.classList.add('has-selection');
  } else {
    selectionHint.textContent = 'Tocá o arrastrá una pieza';
    selectionHint.classList.remove('has-selection');
  }
}

function attachDropHandlers(el, slotId) {
  el.addEventListener('click', () => {
    attemptPlace(state.selectedId, slotId, el);
  });

  el.addEventListener('dragover', (e) => {
    if (state.status !== 'playing' || state.installed.has(slotId)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    el.classList.add('is-dragover');
  });

  el.addEventListener('dragleave', (e) => {
    if (!el.contains(e.relatedTarget)) {
      el.classList.remove('is-dragover');
    }
  });

  el.addEventListener('drop', (e) => {
    e.preventDefault();
    el.classList.remove('is-dragover');
    const droppedId = e.dataTransfer.getData('text/plain') || state.draggedId;
    attemptPlace(droppedId, slotId, el);
    state.draggedId = null;
  });
}

function renderWorkbench() {
  const expected = getExpectedComponent();
  const hasCase = state.installed.has('gabinete');
  const hasMobo = state.installed.has('placa-madre');
  const hasCables = state.installed.has('cables');
  workbench.innerHTML = '';

  if (!hasCase) {
    const emptyDesk = document.createElement('button');
    emptyDesk.type = 'button';
    emptyDesk.className = 'desk-dropzone';
    emptyDesk.dataset.slot = 'gabinete';
    if (state.showTutorial && expected && expected.id === 'gabinete') {
      emptyDesk.classList.add('is-hint');
    }
    emptyDesk.innerHTML = `
      <span class="desk-icon" aria-hidden="true">${componentById.get('gabinete').icon}</span>
      <strong class="desk-title">Mesa de trabajo vacía</strong>
      <span class="desk-sub">Colocá acá el <b>Gabinete</b> para iniciar el armado</span>
    `;
    attachDropHandlers(emptyDesk, 'gabinete');
    workbench.appendChild(emptyDesk);
    return;
  }

  const tower = document.createElement('div');
  tower.className = 'pc-tower';
  if (hasMobo) tower.classList.add('has-mobo');
  if (hasCables) tower.classList.add('is-powered');

  const header = document.createElement('div');
  header.className = 'pc-tower-bar';
  header.innerHTML = `
    <span class="tower-label">✓ Gabinete ATX instalado</span>
    <span class="tower-led ${hasCables ? 'is-on' : ''}">${hasCables ? '● ENCENDIDA' : '○ SIN ENERGÍA'}</span>
  `;
  tower.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'pc-tower-grid';

  const slotIds = ['placa-madre', 'procesador', 'ram', 'disco', 'gpu', 'fuente', 'cables'];
  slotIds.forEach((id) => {
    const comp = componentById.get(id);
    const isInstalled = state.installed.has(id);
    const isHint = state.showTutorial && expected && expected.id === id;

    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = `pc-slot slot-${id}`;
    slot.dataset.slot = id;
    slot.disabled = isInstalled;
    slot.setAttribute(
      'aria-label',
      isInstalled ? `${comp.name} instalado` : `Ranura: ${comp.slotLabel}`
    );

    if (isInstalled) slot.classList.add('is-installed');
    if (isHint) slot.classList.add('is-hint');

    if (isInstalled) {
      slot.innerHTML = `
        <span class="slot-icon">${comp.icon}</span>
        <span class="slot-meta">
          <strong class="slot-name">✓ ${comp.shortName}</strong>
          <span class="slot-spec">${comp.spec}</span>
        </span>
      `;
    } else {
      slot.innerHTML = `
        <span class="slot-empty-label">${comp.slotLabel}</span>
        <span class="slot-empty-hint">${isHint ? 'Siguiente paso' : 'Soltar / tocar'}</span>
      `;
      attachDropHandlers(slot, id);
    }

    grid.appendChild(slot);
  });

  tower.appendChild(grid);
  workbench.appendChild(tower);
}

function renderTray() {
  partsTray.innerHTML = '';

  state.trayOrder.forEach((id) => {
    const comp = componentById.get(id);
    const isInstalled = state.installed.has(id);
    const isSelected = state.selectedId === id;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'part-card';
    card.dataset.part = id;
    card.disabled = isInstalled;
    card.draggable = !isInstalled;
    card.setAttribute('aria-pressed', String(isSelected));
    card.setAttribute(
      'aria-label',
      isInstalled ? `${comp.name} ya instalada` : `Seleccionar ${comp.name}`
    );

    if (isInstalled) card.classList.add('is-installed');
    if (isSelected) card.classList.add('is-selected');

    card.innerHTML = `
      <span class="part-icon">${comp.icon}</span>
      <span class="part-info">
        <strong class="part-name">${comp.shortName}</strong>
        <span class="part-spec">${isInstalled ? '✓ Colocada' : comp.spec}</span>
      </span>
    `;

    if (!isInstalled) {
      card.addEventListener('click', () => selectComponent(id));

      card.addEventListener('dragstart', (e) => {
        if (state.status !== 'playing') {
          e.preventDefault();
          return;
        }
        state.draggedId = id;
        state.selectedId = id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
        card.classList.add('is-dragging');
        renderSelectionHint();
        sound.playSelect();
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
        state.draggedId = null;
        workbench.querySelectorAll('.is-dragover').forEach((el) => el.classList.remove('is-dragover'));
        if (state.status === 'playing' && !state.installed.has(id) && state.selectedId === id) {
          card.classList.add('is-selected');
          card.setAttribute('aria-pressed', 'true');
        }
      });
    }

    partsTray.appendChild(card);
  });
}

// ============================================================================
// EVENTOS GLOBALES
// ============================================================================
btnHomeBrand.addEventListener('click', () => {
  sound.playSelect();
  showView('hub');
});

btnMute.addEventListener('click', () => {
  sound.toggleMute();
  syncMuteUI();
});

btnOpenPcGame.addEventListener('click', () => {
  sound.playSelect();
  showView('modes');
});

btnModesBack.addEventListener('click', () => {
  sound.playSelect();
  showView('hub');
});

btnGameExit.addEventListener('click', () => {
  sound.playSelect();
  showView('modes');
});

btnToggleTutorial.addEventListener('click', () => {
  state.showTutorial = !state.showTutorial;
  sound.playSelect();
  syncTutorialToggleUI();
  renderAllGameUI();
});

btnPause.addEventListener('click', () => {
  sound.playSelect();
  togglePause();
});

btnRestart.addEventListener('click', () => {
  if (state.mode) startGame(state.mode.id);
});

btnResume.addEventListener('click', () => {
  sound.playSelect();
  togglePause(false);
});

btnPauseRestart.addEventListener('click', () => {
  if (state.mode) startGame(state.mode.id);
});

btnPauseModes.addEventListener('click', () => {
  sound.playSelect();
  showView('modes');
});

btnResultReplay.addEventListener('click', () => {
  if (state.mode) startGame(state.mode.id);
});

btnResultModes.addEventListener('click', () => {
  sound.playSelect();
  showView('modes');
});

btnResultHub.addEventListener('click', () => {
  sound.playSelect();
  showView('hub');
});

// Pausar reloj automáticamente si el usuario cambia de pestaña
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.status === 'playing') {
    togglePause(true);
  }
});

// Tecla Escape para pausar / reanudar
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.activeView === 'game') {
    if (state.status === 'playing') togglePause(true);
    else if (state.status === 'paused') togglePause(false);
  }
});

// Inicialización
syncMuteUI();
showView('hub');
