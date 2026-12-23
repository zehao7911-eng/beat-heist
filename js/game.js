import * as THREE from '../vendor/three.module.min.js';
import { createHeistTextures } from './textures.js';
import { HeistAudio, HEIST_TRACKS } from './audio.js';
import { HeistPostFX } from './postfx.js';
import { MuseumScene } from './museum.js';

const IS_MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 500;
const MAX_DPR = IS_MOBILE ? 1.35 : 1.75;

const PERFECT_WINDOW = 0.22;
const GOOD_WINDOW = 0.48;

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

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.12, 95);

const textures = createHeistTextures(renderer);
const museum = new MuseumScene(textures, camera);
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
  camera.fov = w / h < 0.72 ? 54 : 46;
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
const beatGaugeFill = document.getElementById('beat-gauge-fill');
const judgePop = document.getElementById('judge-pop');

const actToast = document.getElementById('act-toast');
const actToastNum = document.getElementById('act-toast-num');
const actToastName = document.getElementById('act-toast-name');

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

// ---- STATE ----
let mode = 'ready'; // 'ready' | 'playing' | 'reveal'
let trackIndex = 0;
let currentTrack = HEIST_TRACKS[0];
let currentBeat = 0;
let currentAct = 1;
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
let actToastTimer = 0;

let activeFreezeObs = null;
let pointerDown = false;
let pointerStartX = 0;
let pointerStartY = 0;
let pointerConsumed = false;
let keyHoldActive = false;

museum.buildTrackObstacles(currentTrack);

function setBodyMode(newMode) {
  mode = newMode;
  document.body.classList.remove('state-ready', 'state-playing', 'state-reveal');
  document.body.classList.add(`state-${newMode}`);
  if (newMode !== 'reveal') revealOverlay.classList.add('hidden');
  if (newMode !== 'playing') {
    cueBanner.classList.add('hidden');
    actToast.classList.add('hidden');
  }
}

function showJudge(text, cls = '') {
  judgePop.textContent = text;
  judgePop.className = cls || '';
  judgePop.classList.remove('hidden');
  judgePop.style.opacity = '1';
  judgePop.style.transform = 'translate(-50%, -50%) scale(1.16)';
  judgeTimer = 0.62;
  requestAnimationFrame(() => {
    judgePop.style.transform = 'translate(-50%, -58%) scale(1.0)';
  });
}

function showActToast(numText, nameText) {
  actToastNum.textContent = numText;
  actToastName.textContent = nameText;
  actToast.classList.remove('hidden');
  actToast.style.opacity = '1';
  actToastTimer = 1.45;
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

function registerMiss(busted = false, reasonText = 'TRIPPED LASER!') {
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
  currentAct = 1;

  museum.buildTrackObstacles(currentTrack);
  audio.startTrack(trackIndex);
  setBodyMode('playing');
  hudPhaseTag.textContent = 'ACT I · SKYLIGHT RAPPEL';
  hudPhaseTag.classList.remove('alarm');
  hudProgressFill.style.width = '0%';
  updateHud();
  showActToast('ACT I', 'SKYLIGHT RAPPEL');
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
    resQuip.textContent = 'Left nothing on the velvet but a crimson rose.';
  } else if (acc >= 72) {
    finalRank = 'A';
    isCaughtEnding = false;
    resVerdict.textContent = 'MASTER THIEF';
    resQuip.textContent = 'Cracked the clockwork dome under Paris moonlight.';
  } else if (acc >= 50) {
    finalRank = 'B';
    isCaughtEnding = false;
    resVerdict.textContent = 'CLOSE CALL';
    resQuip.textContent = 'Escaped with the Crown — sirens ringing behind you!';
  } else {
    finalRank = 'C';
    isCaughtEnding = true;
    resVerdict.textContent = 'NEW EXHIBIT!';
    resQuip.textContent = 'Locked inside the golden cage facing the Crown!';
  }

  resRankBadge.textContent = finalRank;
  resRankBadge.classList.toggle('caught', isCaughtEnding);
  resScore.textContent = score.toLocaleString();
  resAcc.textContent = `${acc}%`;
  resCombo.textContent = String(maxCombo);

  museum.enterEnding(isCaughtEnding);
  audio.playEndingFanfare(isCaughtEnding);
  setBodyMode('reveal');
  revealOverlay.classList.remove('hidden');
}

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
    const earlyWin = ev.type === 'freeze' ? 0.78 : GOOD_WINDOW + 0.14;
    if (diff >= -GOOD_WINDOW && diff <= earlyWin && absDiff < bestAbs) {
      bestAbs = absDiff;
      best = { obs, ev, diff, absDiff };
    }
  }
  return best;
}

function handleTapAction() {
  if (mode !== 'playing') return;
  const cand = findCandidate(['vault', 'crack', 'snatch']);
  if (!cand) {
    if (museum.actionState === 'idle') {
      museum.triggerVault(false);
      audio.playVault(false);
    }
    return;
  }

  const perfect = cand.absDiff <= PERFECT_WINDOW;
  if (cand.ev.type === 'crack') {
    museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
    museum.triggerVaultCrack(cand.ev.tumbler || 0);
    audio.playVaultCrack(cand.ev.tumbler || 0, perfect);
    addScore(perfect ? 400 : 220, perfect);
    showJudge(perfect ? 'LOCK CRACKED!' : 'CLICK!', perfect ? '' : 'pop-good');
    return;
  }

  if (cand.ev.type === 'snatch') {
    museum.markObstacleResolved(cand.obs, 'perfect');
    museum.triggerCrownSnatch();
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

function handleSwipeAction(dir = 1) {
  if (mode !== 'playing') return;
  const cand = findCandidate(['slide', 'snatch']);
  if (!cand) {
    if (museum.actionState === 'idle') {
      museum.triggerSlide(false, dir);
      audio.playSlide(false);
    }
    return;
  }

  const perfect = cand.absDiff <= PERFECT_WINDOW;
  if (cand.ev.type === 'snatch') {
    museum.markObstacleResolved(cand.obs, 'perfect');
    museum.triggerCrownSnatch();
    audio.playCrownSnatch();
    addScore(1000, true);
    showJudge('CROWN SNATCHED!', 'pop-crown');
    return;
  }

  museum.markObstacleResolved(cand.obs, perfect ? 'perfect' : 'good');
  museum.triggerSlide(perfect, dir);
  audio.playSlide(perfect);
  addScore(perfect ? 300 : 150, perfect);
  showJudge(perfect ? 'SILKY SMOOTH!' : 'CLOSE!', perfect ? '' : 'pop-good');
}

function engageFreeze(cand) {
  activeFreezeObs = cand.obs;
  activeFreezeObs.userData.startPerfect = cand.absDiff <= PERFECT_WINDOW + 0.08;
  museum.triggerStatue(true);
  audio.playStatueFreeze();
  showJudge(currentAct === 1 ? 'ROPE FREEZE!' : 'MASK DISGUISE!', '');
}

function releaseFreeze(early = false) {
  if (!activeFreezeObs) return;
  const obs = activeFreezeObs;
  const ev = obs.userData.event;
  const endBeat = ev.beat + (ev.dur || 2);
  activeFreezeObs = null;

  if (early && currentBeat < endBeat - 0.52) {
    museum.markObstacleResolved(obs, 'miss');
    registerMiss(true, 'BUSTED! DON\'T MOVE!');
  } else {
    const perfect = Math.abs(currentBeat - endBeat) <= 0.44 || obs.userData.startPerfect;
    museum.triggerStatue(false);
    museum.markObstacleResolved(obs, perfect ? 'perfect' : 'good');
    audio.playStatueRelease(perfect);
    addScore(perfect ? 450 : 250, perfect);
    showJudge(perfect ? 'UNSEEN PHANTOM!' : 'FOOLED THEM!', perfect ? '' : 'pop-good');
  }
}

// ---- POINTER & KEYBOARD INPUT ----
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

  const freezeCand = findCandidate(['freeze']);
  if (freezeCand) {
    engageFreeze(freezeCand);
    pointerConsumed = true;
    return;
  }

  const tapCand = findCandidate(['vault', 'crack']);
  const swipeCand = findCandidate(['slide', 'snatch']);
  if (tapCand && (!swipeCand || tapCand.absDiff <= swipeCand.absDiff)) {
    handleTapAction();
    pointerConsumed = true;
  }
}

function onPointerMove(e) {
  if (!pointerDown || pointerConsumed || mode !== 'playing') return;
  const dx = e.clientX - pointerStartX;
  const dy = e.clientY - pointerStartY;
  if (Math.hypot(dx, dy) >= 22) {
    pointerConsumed = true;
    handleSwipeAction(dx >= 0 ? 1 : -1);
  }
}

function onPointerUp() {
  if (mode !== 'playing') {
    pointerDown = false;
    return;
  }
  if (activeFreezeObs && !keyHoldActive) {
    releaseFreeze(true);
  } else if (pointerDown && !pointerConsumed) {
    handleTapAction();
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
    handleSwipeAction(e.code === 'ArrowLeft' ? -1 : 1);
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyF') {
    e.preventDefault();
    const fc = findCandidate(['freeze']);
    if (fc) {
      keyHoldActive = true;
      engageFreeze(fc);
    }
  } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    const fc = findCandidate(['freeze']);
    if (fc) {
      keyHoldActive = true;
      engageFreeze(fc);
    } else {
      handleTapAction();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyF' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (keyHoldActive && activeFreezeObs) {
      keyHoldActive = false;
      releaseFreeze(true);
    }
    keyHoldActive = false;
  }
});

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

// ---- 4-ACT GAMEPLAY & CUE GAUGE LOGIC ----
function updateGameplayLogic(dt) {
  currentBeat = audio.getBeat();
  const comboHeat = Math.min(1, combo / 10);

  // Detect Act transitions cleanly for cinema cards!
  let nextAct = 1;
  if (currentBeat >= currentTrack.act4Beat) nextAct = 4;
  else if (currentBeat >= currentTrack.act3Beat) nextAct = 3;
  else if (currentBeat >= currentTrack.act2Beat) nextAct = 2;

  if (nextAct !== currentAct) {
    currentAct = nextAct;
    if (currentAct === 2) {
      hudPhaseTag.textContent = 'ACT II · GRAND ROTUNDA';
      hudPhaseTag.classList.remove('alarm');
      showActToast('ACT II', 'THE GRAND ROTUNDA');
    } else if (currentAct === 3) {
      hudPhaseTag.textContent = 'ACT III · CLOCKWORK VAULT';
      hudPhaseTag.classList.remove('alarm');
      showActToast('ACT III', 'CLOCKWORK VAULT');
    } else if (currentAct === 4) {
      hudPhaseTag.textContent = 'ACT IV · ALARM ESCAPE!';
      hudPhaseTag.classList.add('alarm');
      showActToast('ACT IV', 'ALARM ESCAPE!');
    }
  }

  const inEscape = currentAct === 4;
  const targetAlarm = inEscape ? 0.65 : 0.0;
  temporaryAlarm = Math.max(0, temporaryAlarm - dt * 1.1);
  alarmLevel = Math.max(targetAlarm, temporaryAlarm);

  audio.update(alarmLevel, comboHeat);

  const prog = Math.min(100, (currentBeat / currentTrack.totalBeats) * 100);
  hudProgressFill.style.width = `${prog.toFixed(1)}%`;

  // Active Freeze Progress Gauge
  if (activeFreezeObs) {
    const ev = activeFreezeObs.userData.event;
    const dur = ev.dur || 2;
    const endBeat = ev.beat + dur;
    const frac = THREE.MathUtils.clamp((currentBeat - ev.beat) / dur, 0, 1);
    beatGaugeFill.style.width = `${(frac * 100).toFixed(0)}%`;
    if (currentBeat >= endBeat + 0.08) {
      releaseFreeze(false);
    }
  }

  // Resolve missed obstacles & find next imminent cue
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
        museum.markObstacleResolved(obs, 'good');
        museum.triggerCrownSnatch();
        audio.playCrownSnatch();
        showJudge('CLUMSY GRAB!', 'pop-good');
      } else if (ev.type === 'crack') {
        museum.markObstacleResolved(obs, 'miss');
        museum.triggerVaultCrack(ev.tumbler || 0);
        registerMiss(false, 'LOCK JAMMED!');
      } else if (ev.type === 'freeze') {
        museum.markObstacleResolved(obs, 'miss');
        registerMiss(true, 'SPOTTED! BUSTED!');
      } else {
        museum.markObstacleResolved(obs, 'miss');
        registerMiss(false, 'TRIPPED LASER!');
      }
      continue;
    }

    if (!nextCue && diff <= 2.35 && diff >= -GOOD_WINDOW) {
      nextCue = ev;
    }
  }

  // Update Diegetic Timing & Action Banner
  if (activeFreezeObs) {
    cueBanner.className = 'type-freeze';
    cueIcon.textContent = '◆';
    cueTitle.textContent = 'HOLD · STAY STILL!';
    cueSub.textContent = 'Searchlight passing over you';
  } else if (nextCue) {
    const diff = nextCue.beat - currentBeat;
    const fillPct = THREE.MathUtils.clamp((1 - diff / 2.35) * 90, 4, 100);
    beatGaugeFill.style.width = `${fillPct.toFixed(0)}%`;

    cueBanner.className = `type-${nextCue.type}`;
    if (nextCue.type === 'vault') {
      cueIcon.textContent = '▲';
      cueTitle.textContent = nextCue.label || 'TAP · VAULT';
      if (nextCue.label && nextCue.label.includes('BALCONY')) {
        cueSub.textContent = 'Leap onto the moonlit balcony!';
      } else if (nextCue.label && nextCue.label.includes('TOUCHDOWN')) {
        cueSub.textContent = 'Land onto the marble floor!';
      } else {
        cueSub.textContent = currentAct === 1 ? 'Twist through laser web' : 'Vault low ruby beam';
      }
    } else if (nextCue.type === 'slide') {
      cueIcon.textContent = '▼';
      cueTitle.textContent = nextCue.label || 'SWIPE · SLIDE';
      cueSub.textContent = currentAct === 1 ? 'Swing past laser fan' : 'Slide under laser arch';
    } else if (nextCue.type === 'freeze') {
      cueIcon.textContent = '◆';
      cueTitle.textContent = nextCue.label || 'HOLD · FREEZE';
      cueSub.textContent = 'Golden spotlight sweeping!';
    } else if (nextCue.type === 'crack') {
      cueIcon.textContent = '⚙';
      cueTitle.textContent = nextCue.label || 'TAP · CRACK LOCK';
      cueSub.textContent = 'Snap the brass tumbler!';
    } else if (nextCue.type === 'snatch') {
      cueIcon.textContent = '♛';
      cueTitle.textContent = 'SWIPE · SNATCH CROWN!';
      cueSub.textContent = 'Leave the crimson rose!';
    }
  } else {
    cueBanner.classList.add('hidden');
  }

  if (currentBeat >= currentTrack.totalBeats + 1.1) {
    finishHeist();
  }
}

// ---- CINEMATIC 4-ACT CAMERA & RENDER LOOP ----
const camLookSmooth = new THREE.Vector3(0, 1.9, 0);
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const time = now * 0.001;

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

  if (judgeTimer > 0) {
    judgeTimer -= dt;
    if (judgeTimer <= 0.18) judgePop.style.opacity = String(Math.max(0, judgeTimer / 0.18));
    if (judgeTimer <= 0) judgePop.classList.add('hidden');
  }
  if (actToastTimer > 0) {
    actToastTimer -= dt;
    if (actToastTimer <= 0.35) actToast.style.opacity = String(Math.max(0, actToastTimer / 0.35));
    if (actToastTimer <= 0) actToast.classList.add('hidden');
  }

  const freezeTarget = museum.actionState === 'statue' ? 1.0 : 0.0;
  freezeTint += (freezeTarget - freezeTint) * Math.min(1, dt * 8);

  // Update Camera along 4-Act Cinematic Movie Path!
  if (mode === 'ready') {
    // Jaw-dropping opening vista: hovering gently inside the Ribbed Skylight Dome peering straight down at the Crown Altar!
    const sway = Math.sin(time * 0.55) * 0.75;
    camera.position.set(sway, 14.8 + Math.sin(time * 0.9) * 0.25, 3.6 + Math.cos(time * 0.45) * 0.45);
    camLookSmooth.lerp(new THREE.Vector3(0, 2.2, 0), Math.min(1, dt * 5));
    camera.lookAt(camLookSmooth);
  } else if (mode === 'playing') {
    const tf = museum.getPathTransform(currentBeat, currentTrack);
    const beatBob = currentAct === 1 || currentAct === 3 ? 0 : Math.abs(Math.sin(currentBeat * Math.PI)) * 0.08;

    let actionY = 0;
    let rollZ = 0;
    if (museum.actionState === 'vault') {
      const p = Math.sin((museum.actionTimer / museum.actionDuration) * Math.PI);
      actionY = currentAct === 1 ? 0 : p * 1.15;
      rollZ = currentAct === 1 ? p * 0.22 : p * 0.06;
    } else if (museum.actionState === 'slide') {
      const p = Math.sin((museum.actionTimer / museum.actionDuration) * Math.PI);
      actionY = currentAct === 1 ? 0 : -p * 0.92;
      rollZ = p * 0.22 * museum.swipeDir;
    }

    const shakeX = museum.shake > 0 ? (Math.random() - 0.5) * museum.shake : 0;
    const shakeY = museum.shake > 0 ? (Math.random() - 0.5) * museum.shake : 0;

    camera.position.lerp(
      new THREE.Vector3(tf.pos.x + shakeX, tf.pos.y + beatBob + actionY + shakeY, tf.pos.z),
      Math.min(1, dt * 11)
    );
    camLookSmooth.lerp(
      new THREE.Vector3(tf.look.x, tf.look.y + actionY * 0.35, tf.look.z),
      Math.min(1, dt * 9)
    );
    camera.lookAt(camLookSmooth);
    if (Math.abs(rollZ) > 0.001) {
      camera.rotateZ(rollZ);
    }
  } else {
    // Reveal Ending Camera: True 3D Eiffel Tower Moonlit Balcony OR First-Person Golden Birdcage!
    if (isCaughtEnding) {
      const sway = Math.sin(time * 0.7) * 0.14;
      camera.position.lerp(new THREE.Vector3(sway, 1.82, 3.75), Math.min(1, dt * 6));
      camLookSmooth.lerp(new THREE.Vector3(0, 1.62, 0), Math.min(1, dt * 6));
      camera.lookAt(camLookSmooth);
    } else {
      const sway = Math.sin(time * 0.45) * 0.25;
      // Frame Limestone Balustrade + Full 3D Lattice Eiffel Tower + Moon + Uncropped Gloved Crown!
      camera.position.lerp(new THREE.Vector3(sway, 2.05, 62.15), Math.min(1, dt * 6));
      camLookSmooth.lerp(new THREE.Vector3(0.45, 3.15, 42.0), Math.min(1, dt * 6));
      camera.lookAt(camLookSmooth);
    }
  }

  museum.update(dt, time, currentBeat, mode, currentTrack, alarmLevel);

  frameCounter++;
  if (frameCounter % 2 === 1) {
    renderer.shadowMap.needsUpdate = true;
  }

  postfx.render(museum.scene, camera, alarmLevel, freezeTint, adaptiveReduced);
}

window.__BEAT_HEIST__ = {
  getState: () => ({
    mode,
    act: currentAct,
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
    unlockedTumblers: museum.unlockedTumblers,
    fps: Math.round(currentFps),
    useHDR: postfx.useHDR,
  }),
};

requestAnimationFrame(animate);
