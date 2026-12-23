import * as THREE from '../vendor/three.module.min.js';
import { createHeistTextures } from './textures.js';
import { HeistAudio, HEIST_TRACKS } from './audio.js';
import { HeistPostFX } from './postfx.js';
import { MuseumScene } from './museum.js';

const IS_MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 500;
const MAX_DPR = IS_MOBILE ? 1.35 : 1.75;

const PERFECT_WINDOW = 0.21;
const GOOD_WINDOW = 0.46;

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.15, 75);
camera.position.set(0.55, 2.75, 4.95);
camera.lookAt(0, 1.35, -3.5);

const textures = createHeistTextures(renderer);
const museum = new MuseumScene(textures);
const audio = new HeistAudio();
const postfx = new HeistPostFX(renderer, window.innerWidth, window.innerHeight);

// Declare adaptive performance state BEFORE handleResize()!
let adaptiveReduced = false;
let frameCounter = 0;
let fpsSamples = [];
let currentFps = 60;

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, adaptiveReduced ? 1.0 : MAX_DPR);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 0.72 ? 48 : 42;
  camera.updateProjectionMatrix();
  postfx.resize(Math.max(2, Math.floor(w * dpr)), Math.max(2, Math.floor(h * dpr)));
}
window.addEventListener('resize', handleResize);
handleResize();

// ---- UI ELEMENTS ----
const hudScore = document.getElementById('hud-score');
const hudStreak = document.getElementById('hud-streak');
const streakCount = document.getElementById('streak-count');
const streakMult = document.getElementById('streak-mult');
const hudPhaseTag = document.getElementById('hud-phase-tag');
const hudProgressFill = document.getElementById('hud-progress-fill');
const btnSound = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const cueBanner = document.getElementById('cue-banner');
const cueIcon = document.getElementById('cue-icon');
const cueTitle = document.getElementById('cue-title');
const cueSub = document.getElementById('cue-sub');
const freezeMeterWrap = document.getElementById('freeze-meter-wrap');
const freezeMeterFill = document.getElementById('freeze-meter-fill');
const judgePop = document.getElementById('judge-pop');

const trackPills = Array.from(document.querySelectorAll('.track-pill'));
const btnStart = document.getElementById('btn-start');
const revealOverlay = document.getElementById('reveal-overlay');
const resRankBadge = document.getElementById('res-rank-badge');
const resVerdict = document.getElementById('res-verdict');
const resQuip = document.getElementById('res-quip');
const resScore = document.getElementById('res-score');
const resAcc = document.getElementById('res-acc');
const resCombo = document.getElementById('res-combo');
const btnReplay = document.getElementById('btn-replay');
const btnNextTrack = document.getElementById('btn-next-track');

// ---- GAME STATE ----
let mode = 'ready'; // 'ready' | 'playing' | 'reveal'
let trackIndex = 0;
let currentTrack = HEIST_TRACKS[0];
let currentBeat = 0;
let score = 0;
let combo = 0;
let maxCombo = 0;
let perfects = 0;
let goods = 0;
let misses = 0;
let bustedCount = 0;
let finalRank = 'S';
let isCaughtEnding = false;

let alarmLevel = 0;
let temporaryAlarm = 0;
let freezeTint = 0;
let judgeTimer = 0;

// Hold / Spotlight freeze tracking
let activeFreezeObs = null;
let pointerDown = false;
let pointerStartX = 0;
let pointerStartY = 0;
let pointerConsumed = false;
let keyHoldActive = false;

// Build initial live museum preview
museum.buildTrackObstacles(currentTrack);

function setBodyMode(newMode) {
  mode = newMode;
  document.body.classList.remove('state-ready', 'state-playing', 'state-reveal');
  document.body.classList.add(`state-${newMode}`);
  if (newMode !== 'reveal') {
    revealOverlay.classList.add('hidden');
  }
  if (newMode !== 'playing') {
    cueBanner.classList.add('hidden');
  }
}

function showJudge(text, cls = '') {
  judgePop.textContent = text;
  judgePop.className = cls ? cls : '';
  judgePop.classList.remove('hidden');
  judgePop.style.opacity = '1';
  judgePop.style.transform = 'translate(-50%, -50%) scale(1.16)';
  judgeTimer = 0.62;
  requestAnimationFrame(() => {
    judgePop.style.transform = 'translate(-50%, -58%) scale(1.0)';
  });
}

function updateHud() {
  hudScore.textContent = score.toLocaleString();
  const mult = combo >= 12 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
  if (combo >= 2) {
    hudStreak.classList.remove('hidden');
    streakCount.textContent = String(combo);
    streakMult.textContent = `x${mult}`;
  } else {
    hudStreak.classList.add('hidden');
  }
}

function addScore(basePoints, isPerfect) {
  combo++;
  if (combo > maxCombo) maxCombo = combo;
  if (isPerfect) perfects++;
  else goods++;
  const mult = combo >= 12 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
  score += basePoints * mult;
  updateHud();
}

function registerMiss(busted = false, reasonText = 'TRIPPED!') {
  combo = 0;
  misses++;
  if (busted) bustedCount++;
  temporaryAlarm = Math.max(temporaryAlarm, busted ? 1.0 : 0.65);
  museum.triggerBusted(busted);
  if (busted) audio.playAlarmBusted();
  else audio.playMiss();
  showJudge(reasonText, 'pop-miss');
  updateHud();
}

function selectTrack(idx) {
  trackIndex = ((idx % HEIST_TRACKS.length) + HEIST_TRACKS.length) % HEIST_TRACKS.length;
  currentTrack = HEIST_TRACKS[trackIndex];
  audio.selectTrack(trackIndex);
  trackPills.forEach((p, i) => p.classList.toggle('active', i === trackIndex));
  museum.buildTrackObstacles(currentTrack);
}

function startHeist() {
  score = 0;
  combo = 0;
  maxCombo = 0;
  perfects = 0;
  goods = 0;
  misses = 0;
  bustedCount = 0;
  activeFreezeObs = null;
  pointerDown = false;
  pointerConsumed = false;
  alarmLevel = 0;
  temporaryAlarm = 0;
  freezeTint = 0;
  currentBeat = 0;

  museum.buildTrackObstacles(currentTrack);
  audio.startTrack(trackIndex);
  setBodyMode('playing');
  hudPhaseTag.textContent = 'INFILTRATION';
  hudPhaseTag.classList.remove('alarm');
  hudProgressFill.style.width = '0%';
  updateHud();
  showJudge('SHOWTIME!', '');
}

function finishHeist() {
  audio.stopTrack();
  activeFreezeObs = null;
  const total = Math.max(1, perfects + goods + misses);
  const acc = Math.round(((perfects + goods * 0.72) / total) * 100);

  if (acc >= 88 && bustedCount <= 1) {
    finalRank = 'S';
    isCaughtEnding = false;
    resVerdict.textContent = 'PHANTOM LEGEND';
    resQuip.textContent = 'Vanished into the Paris moonlight. Only a crimson rose remains.';
  } else if (acc >= 72) {
    finalRank = 'A';
    isCaughtEnding = false;
    resVerdict.textContent = 'MASTER THIEF';
    resQuip.textContent = 'Not a single guard blinked. The Crown is yours.';
  } else if (acc >= 52) {
    finalRank = 'B';
    isCaughtEnding = false;
    resVerdict.textContent = 'CLOSE CALL';
    resQuip.textContent = 'Escaped with the Crown — though your top hat took a laser!';
  } else {
    finalRank = 'C';
    isCaughtEnding = true;
    resVerdict.textContent = 'NEW EXHIBIT!';
    resQuip.textContent = 'Caught in the golden cage — still holding the statue pose!';
  }

  resRankBadge.textContent = finalRank;
  resRankBadge.classList.toggle('caught', isCaughtEnding);
  resScore.textContent = score.toLocaleString();
  resAcc.textContent = `${acc}%`;
  resCombo.textContent = String(maxCombo);

  museum.enterEnding(isCaughtEnding, finalRank);
  audio.playEndingFanfare(isCaughtEnding);
  setBodyMode('reveal');
  revealOverlay.classList.remove('hidden');
}

// Find nearest unresolved obstacle within timing window
function findCandidate(types) {
  let best = null;
  let bestAbs = Infinity;
  for (let i = 0; i < museum.obstacles.length; i++) {
    const obs = museum.obstacles[i];
    if (obs.userData.resolved) continue;
    const ev = obs.userData.event;
    if (types && !types.includes(ev.type)) continue;
    const diff = ev.beat - currentBeat;
    const absDiff = Math.abs(diff);
    if (diff >= -GOOD_WINDOW && diff <= GOOD_WINDOW + 0.12 && absDiff < bestAbs) {
      bestAbs = absDiff;
      best = { obs, ev, diff, absDiff };
    }
  }
  return best;
}

function handleVaultAction() {
  if (mode !== 'playing') return;
  const cand = findCandidate(['vault', 'snatch']);
  if (!cand) {
    // Alive playful jump flourish if tapped between beats
    if (museum.actionState === 'sneak') {
      museum.triggerVault(false);
      audio.playVault(false);
    }
    return;
  }

  const perfect = cand.absDiff <= PERFECT_WINDOW;
  if (cand.ev.type === 'snatch') {
    museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
    museum.triggerCrownSnatch(cand.obs);
    audio.playCrownSnatch();
    addScore(1000, true);
    showJudge('CROWN SNATCHED!', 'pop-crown');
    return;
  }

  museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
  museum.triggerVault(perfect);
  audio.playVault(perfect);
  addScore(perfect ? 300 : 150, perfect);
  showJudge(perfect ? 'MAGNIFIQUE!' : 'SLICK!', perfect ? '' : 'pop-good');
}

function handleSlideAction() {
  if (mode !== 'playing') return;
  const cand = findCandidate(['slide', 'snatch']);
  if (!cand) {
    if (museum.actionState === 'sneak') {
      museum.triggerSlide(false);
      audio.playSlide(false);
    }
    return;
  }

  const perfect = cand.absDiff <= PERFECT_WINDOW;
  if (cand.ev.type === 'snatch') {
    museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
    museum.triggerCrownSnatch(cand.obs);
    audio.playCrownSnatch();
    addScore(1000, true);
    showJudge('CROWN SNATCHED!', 'pop-crown');
    return;
  }

  museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
  museum.triggerSlide(perfect);
  audio.playSlide(perfect);
  addScore(perfect ? 300 : 150, perfect);
  showJudge(perfect ? 'SILKY SMOOTH!' : 'CLOSE!', perfect ? '' : 'pop-good');
}

function engageStatueFreeze(cand) {
  activeFreezeObs = cand.obs;
  activeFreezeObs.userData.holdStarted = true;
  activeFreezeObs.userData.startPerfect = cand.absDiff <= PERFECT_WINDOW + 0.08;
  museum.triggerStatue(true);
  audio.playStatueFreeze();
  showJudge('STATUE MODE!', '');
}

function releaseStatueFreeze(early = false) {
  if (!activeFreezeObs) return;
  const obs = activeFreezeObs;
  const ev = obs.userData.event;
  const endBeat = ev.beat + (ev.dur || 2);
  activeFreezeObs = null;

  if (early && currentBeat < endBeat - 0.52) {
    // Moved while the spotlight was still shining right on you -> BUSTED IN GOLDEN CAGE!!
    museum.markObstacleResolved(obs, 'miss');
    registerMiss(true, 'BUSTED! DON\'T MOVE!');
  } else {
    const perfect = Math.abs(currentBeat - endBeat) <= 0.42 || obs.userData.startPerfect;
    museum.triggerStatue(false);
    museum.markObstacleResolved(obs, perfect ? 'perfect' : 'good');
    audio.playStatueRelease(perfect);
    addScore(perfect ? 450 : 250, perfect);
    showJudge(perfect ? 'PURE MARBLE!' : 'FOOLED THEM!', perfect ? '' : 'pop-good');
  }
}

// ---- POINTER & KEYBOARD INPUT (One-Thumb Mobile Perfection!) ----
function onPointerDown(e) {
  if (e.target.closest('button')) return;
  if (mode === 'ready') {
    startHeist();
    return;
  }
  if (mode !== 'playing') return;

  pointerDown = true;
  pointerConsumed = false;
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;

  // Smart immediate zero-latency dispatch based on imminent obstacle type!
  const freezeCand = findCandidate(['freeze']);
  if (freezeCand) {
    engageStatueFreeze(freezeCand);
    pointerConsumed = true;
    return;
  }

  const vaultCand = findCandidate(['vault']);
  const slideCand = findCandidate(['slide', 'snatch']);

  // If a Vault is imminent (and closer than any Slide), fire Vault instantaneously on touch-down!
  if (vaultCand && (!slideCand || vaultCand.absDiff <= slideCand.absDiff)) {
    handleVaultAction();
    pointerConsumed = true;
  }
}

function onPointerMove(e) {
  if (!pointerDown || pointerConsumed || mode !== 'playing') return;
  const dx = e.clientX - pointerStartX;
  const dy = e.clientY - pointerStartY;
  if (Math.hypot(dx, dy) >= 22) {
    pointerConsumed = true;
    handleSlideAction();
  }
}

function onPointerUp() {
  if (mode !== 'playing') {
    pointerDown = false;
    return;
  }
  if (activeFreezeObs && !keyHoldActive) {
    releaseStatueFreeze(true);
  } else if (pointerDown && !pointerConsumed) {
    // Quick tap when no slide swipe occurred -> check snatch or playful vault
    handleVaultAction();
  }
  pointerDown = false;
  pointerConsumed = false;
}

window.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (mode === 'ready' && (e.code === 'Space' || e.code === 'Enter')) {
    startHeist();
    return;
  }
  if (mode !== 'playing') return;

  if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
    e.preventDefault();
    handleSlideAction();
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyF') {
    e.preventDefault();
    const fc = findCandidate(['freeze']);
    if (fc) {
      keyHoldActive = true;
      engageStatueFreeze(fc);
    }
  } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    const fc = findCandidate(['freeze']);
    if (fc) {
      keyHoldActive = true;
      engageStatueFreeze(fc);
    } else {
      handleVaultAction();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyF' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (keyHoldActive && activeFreezeObs) {
      keyHoldActive = false;
      releaseStatueFreeze(true);
    }
    keyHoldActive = false;
  }
});

// UI Buttons
btnSound.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.ensureContext();
  const muted = audio.toggleMute();
  iconSoundOn.classList.toggle('hidden', muted);
  iconSoundOff.classList.toggle('hidden', !muted);
});

trackPills.forEach((pill) => {
  pill.addEventListener('click', (e) => {
    e.stopPropagation();
    selectTrack(Number(pill.dataset.track));
  });
});

btnStart.addEventListener('click', (e) => {
  e.stopPropagation();
  startHeist();
});

btnReplay.addEventListener('click', (e) => {
  e.stopPropagation();
  startHeist();
});

btnNextTrack.addEventListener('click', (e) => {
  e.stopPropagation();
  selectTrack(trackIndex + 1);
  startHeist();
});

// ---- DIEGETIC CUE BANNER & OBSTACLE RESOLUTION ----
function updateGameplayLogic(dt) {
  currentBeat = audio.getBeat();
  const comboHeat = Math.min(1, combo / 10);
  const inEscape = currentBeat >= currentTrack.escapeBeat;
  const targetAlarm = inEscape ? 0.65 : 0.0;
  temporaryAlarm = Math.max(0, temporaryAlarm - dt * 1.1);
  alarmLevel = Math.max(targetAlarm, temporaryAlarm);

  audio.update(alarmLevel, comboHeat);

  // Update Progress Bar & Phase Tag
  const prog = Math.min(100, (currentBeat / currentTrack.totalBeats) * 100);
  hudProgressFill.style.width = `${prog.toFixed(1)}%`;

  if (inEscape) {
    hudPhaseTag.textContent = 'ALARM ESCAPE!';
    hudPhaseTag.classList.add('alarm');
  } else if (currentBeat >= currentTrack.rotundaBeat - 3.5) {
    hudPhaseTag.textContent = 'CROWN VAULT';
    hudPhaseTag.classList.remove('alarm');
  } else {
    hudPhaseTag.textContent = currentTrack.name;
    hudPhaseTag.classList.remove('alarm');
  }

  // Handle Active Statue Freeze completion or auto-release
  if (activeFreezeObs) {
    const ev = activeFreezeObs.userData.event;
    const dur = ev.dur || 2;
    const endBeat = ev.beat + dur;
    const frac = THREE.MathUtils.clamp((currentBeat - ev.beat) / dur, 0, 1);
    freezeMeterWrap.classList.remove('hidden');
    freezeMeterFill.style.width = `${(frac * 100).toFixed(0)}%`;

    if (currentBeat >= endBeat + 0.08) {
      // Held cleanly all the way through the spotlight scan!
      releaseStatueFreeze(false);
    }
  } else {
    freezeMeterWrap.classList.add('hidden');
  }

  // Resolve missed obstacles that passed behind the Beat-Line
  let nextCue = null;
  for (let i = 0; i < museum.obstacles.length; i++) {
    const obs = museum.obstacles[i];
    if (obs.userData.resolved) continue;
    const ev = obs.userData.event;

    if (obs === activeFreezeObs) {
      nextCue = ev;
      continue;
    }

    const diff = ev.beat - currentBeat;
    if (diff < -GOOD_WINDOW) {
      if (ev.type === 'snatch') {
        // Dramatic clumsy grab so the Escape Finale always erupts!
        museum.markObstacleResolved(obs, 'good');
        museum.triggerCrownSnatch(obs);
        audio.playCrownSnatch();
        showJudge('CLUMSY GRAB!', 'pop-good');
      } else if (ev.type === 'freeze') {
        museum.markObstacleResolved(obs, 'miss');
        registerMiss(true, 'SPOTTED! BUSTED!');
      } else {
        museum.markObstacleResolved(obs, 'miss');
        registerMiss(false, ev.type === 'vault' ? 'TRIPPED LASER!' : 'SINGED HAT!');
      }
      continue;
    }

    if (!nextCue && diff <= 2.4 && diff >= -GOOD_WINDOW) {
      nextCue = ev;
    }
  }

  // Update Diegetic Action Cue Banner
  if (activeFreezeObs) {
    cueBanner.className = 'type-freeze';
    cueIcon.textContent = '◆';
    cueTitle.textContent = 'HOLD · STAY FROZEN!';
    cueSub.textContent = 'Wait for the spotlight to pass';
  } else if (nextCue) {
    cueBanner.className = `type-${nextCue.type}`;
    if (nextCue.type === 'vault') {
      cueIcon.textContent = '▲';
      cueTitle.textContent = nextCue.label || 'TAP · VAULT';
      cueSub.textContent = 'Low ruby laser ahead';
    } else if (nextCue.type === 'slide') {
      cueIcon.textContent = '▼';
      cueTitle.textContent = nextCue.label || 'SWIPE · SLIDE';
      cueSub.textContent = 'High laser curtain ahead';
    } else if (nextCue.type === 'freeze') {
      cueIcon.textContent = '◆';
      cueTitle.textContent = nextCue.label || 'HOLD · STATUE';
      cueSub.textContent = 'Security spotlight incoming';
    } else if (nextCue.type === 'snatch') {
      cueIcon.textContent = '♛';
      cueTitle.textContent = 'SWIPE · SNATCH CROWN!';
      cueSub.textContent = 'Leave the crimson rose!';
    }
  } else {
    cueBanner.classList.add('hidden');
  }

  // End of Heist Check!
  if (currentBeat >= currentTrack.totalBeats + 1.2) {
    finishHeist();
  }
}

// ---- CINEMATIC CAMERA & MAIN RENDER LOOP ----
const camTargetPos = new THREE.Vector3();
const camTargetLook = new THREE.Vector3();
const camCurrentLook = new THREE.Vector3(0, 1.35, -3.5);
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const time = now * 0.001;

  // Lightweight rolling FPS monitor & adaptive mobile fallback
  fpsSamples.push(1 / Math.max(0.004, rawDt));
  if (fpsSamples.length > 45) {
    fpsSamples.shift();
    let sum = 0;
    for (let i = 0; i < fpsSamples.length; i++) sum += fpsSamples[i];
    currentFps = sum / fpsSamples.length;
    if (!adaptiveReduced && currentFps < 26 && frameCounter > 140) {
      adaptiveReduced = true;
      handleResize();
    }
  }

  if (mode === 'playing') {
    updateGameplayLogic(dt);
  } else {
    alarmLevel = Math.max(0, alarmLevel - dt * 1.6);
  }

  // Fade judge callout cleanly
  if (judgeTimer > 0) {
    judgeTimer -= dt;
    if (judgeTimer <= 0.18) {
      judgePop.style.opacity = String(Math.max(0, judgeTimer / 0.18));
    }
    if (judgeTimer <= 0) {
      judgePop.classList.add('hidden');
    }
  }

  // Smooth antique marble glow during Statue Freeze
  const freezeTarget = museum.actionState === 'statue' ? 1.0 : 0.0;
  freezeTint += (freezeTarget - freezeTint) * Math.min(1, dt * 8);

  // Update 3D Museum & Gentleman Thief
  museum.update(dt, time, currentBeat, mode, currentTrack, alarmLevel);

  // Cinematic Camera Choreography (Steady & Clear in Play, Hero Diorama in Ready/Reveal!)
  if (mode === 'ready') {
    const sway = Math.sin(time * 0.65) * 0.36;
    // Frame entire Gentleman Thief (top hat to shoes!) cleanly ABOVE bottom track pills!
    camTargetPos.set(0.45 + sway, 2.18 + Math.sin(time * 1.1) * 0.06, 5.35);
    camTargetLook.set(0, 0.92, -2.2);
  } else if (mode === 'playing') {
    const beatBob = Math.abs(Math.sin(currentBeat * Math.PI)) * 0.055;
    const slideDip = museum.actionState === 'slide' ? -0.45 : 0;
    const vaultLift = museum.actionState === 'vault' ? 0.25 : 0;
    const shakeX = museum.shake > 0 ? (Math.random() - 0.5) * museum.shake : 0;
    const shakeY = museum.shake > 0 ? (Math.random() - 0.5) * museum.shake : 0;
    const inEscape = currentBeat >= currentTrack.escapeBeat;
    // Slight dramatic pull-back right after snatching Crown so players see the rose & soaring bell jar!
    const snatchPull = museum.snatchSlowTimer > 0 ? 0.55 : 0;
    camTargetPos.set(
      0.26 + shakeX,
      2.62 + beatBob + slideDip + vaultLift + shakeY,
      (inEscape ? 4.45 : 4.75) + snatchPull
    );
    camTargetLook.set(0, 1.16 + slideDip * 0.35, -4.4);
  } else {
    // Reveal Diorama Camera — frames full Thief + Moonlit Balcony / Golden Cage cleanly ABOVE bottom result card!
    const orbit = Math.sin(time * 0.65) * 0.42;
    if (isCaughtEnding) {
      camTargetPos.set(0.28 + orbit, 1.88, 4.45);
      camTargetLook.set(0, 0.72, 0);
    } else {
      camTargetPos.set(0.24 + orbit, 1.92, 4.35);
      camTargetLook.set(0, 0.86, -0.5);
    }
  }

  camera.position.lerp(camTargetPos, Math.min(1, dt * (mode === 'playing' ? 8.5 : 4.2)));
  camCurrentLook.lerp(camTargetLook, Math.min(1, dt * 7.5));
  camera.lookAt(camCurrentLook);

  // Every-2nd-frame shadow map updates for locked mobile framerate
  frameCounter++;
  if (frameCounter % 2 === 1) {
    renderer.shadowMap.needsUpdate = true;
  }

  postfx.render(sceneOrMuseum(), camera, alarmLevel, freezeTint, adaptiveReduced);
}

function sceneOrMuseum() {
  return museum.scene;
}

// Read-only telemetry hook for automated QA verification
window.__BEAT_HEIST__ = {
  getState: () => ({
    mode,
    trackIndex,
    trackName: currentTrack.name,
    beat: Number(currentBeat.toFixed(2)),
    totalBeats: currentTrack.totalBeats,
    score,
    combo,
    maxCombo,
    perfects,
    goods,
    misses,
    bustedCount,
    rank: finalRank,
    caught: isCaughtEnding,
    actionState: museum.actionState,
    crownStolen: museum.crownStolen,
    fps: Math.round(currentFps),
    useHDR: postfx.useHDR,
    adaptiveReduced,
  }),
  getNextEvent: () => {
    for (let i = 0; i < museum.obstacles.length; i++) {
      const o = museum.obstacles[i];
      if (!o.userData.resolved) {
        return {
          type: o.userData.event.type,
          beat: o.userData.event.beat,
          dur: o.userData.event.dur || 0,
        };
      }
    }
    return null;
  },
};

requestAnimationFrame(animate);
