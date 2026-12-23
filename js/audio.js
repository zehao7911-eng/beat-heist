// 4-Act Parisian Grand Heist Jazz-Funk Big Band Synthesizer (100% Acoustic/Vintage, Zero Cyber!)

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 4-Act Cinematic Heist Structure per track:
// Act 1 (Rappel): Vertical Skylight Silk-Rope Dive through rotating ruby laser webs + spotlight freeze
// Act 2 (Rotunda): Sweeping circular floor dash past marble columns, high/low lasers & Venetian mask freeze
// Act 3 (Vault): Face-to-face Clockwork Brass Safe cracking (3 rapid lock snaps!) + Crown Snatch!
// Act 4 (Escape): Crimson alarm chandelier sprint & leap to the 3D Moonlit Eiffel Balcony!
export const HEIST_TRACKS = [
  {
    id: 'louvre',
    name: 'LOUVRE DOME',
    subtitle: 'Noir Swing · 108 BPM',
    bpm: 108,
    rootMidi: 50, // D minor
    totalBeats: 74,
    act2Beat: 22,
    act3Beat: 44,
    act4Beat: 56,
    events: [
      // ACT 1: SKYLIGHT RAPPEL DIVE
      { beat: 6, act: 1, type: 'vault', label: 'TAP · ROPE TWIST' },
      { beat: 10, act: 1, type: 'slide', label: 'SWIPE · SWING CLEAR' },
      { beat: 14, act: 1, type: 'freeze', dur: 2, label: 'HOLD · FREEZE ON ROPE' },
      { beat: 19, act: 1, type: 'vault', label: 'TAP · TOUCHDOWN!' },
      // ACT 2: GRAND ROTUNDA FLOOR DASH
      { beat: 25, act: 2, type: 'vault' },
      { beat: 27, act: 2, type: 'slide' },
      { beat: 30, act: 2, type: 'freeze', dur: 2, label: 'HOLD · STATUE MASK' },
      { beat: 35, act: 2, type: 'vault' },
      { beat: 37, act: 2, type: 'slide' },
      { beat: 39, act: 2, type: 'vault' },
      { beat: 41, act: 2, type: 'slide' },
      // ACT 3: CLOCKWORK VAULT SAFE CRACKING & CROWN SNATCH!
      { beat: 46, act: 3, type: 'crack', tumbler: 0, label: 'TAP · CRACK LOCK I' },
      { beat: 48, act: 3, type: 'crack', tumbler: 1, label: 'TAP · CRACK LOCK II' },
      { beat: 50, act: 3, type: 'crack', tumbler: 2, label: 'TAP · UNLOCK DOME!' },
      { beat: 53, act: 3, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // ACT 4: CRIMSON ALARM ESCAPE!
      { beat: 58, act: 4, type: 'vault' },
      { beat: 60, act: 4, type: 'slide' },
      { beat: 62, act: 4, type: 'vault' },
      { beat: 64, act: 4, type: 'slide' },
      { beat: 66, act: 4, type: 'vault' },
      { beat: 68, act: 4, type: 'slide' },
      { beat: 70, act: 4, type: 'vault', label: 'TAP · BALCONY LEAP!' },
    ],
  },
  {
    id: 'palais',
    name: 'GRAND PALAIS',
    subtitle: 'Big Band · 118 BPM',
    bpm: 118,
    rootMidi: 55, // G minor
    totalBeats: 82,
    act2Beat: 24,
    act3Beat: 48,
    act4Beat: 60,
    events: [
      // ACT 1: RAPPEL
      { beat: 6, act: 1, type: 'vault', label: 'TAP · ROPE TWIST' },
      { beat: 9, act: 1, type: 'slide', label: 'SWIPE · SWING CLEAR' },
      { beat: 12, act: 1, type: 'vault' },
      { beat: 15, act: 1, type: 'freeze', dur: 2, label: 'HOLD · FREEZE ON ROPE' },
      { beat: 20, act: 1, type: 'slide' },
      { beat: 22, act: 1, type: 'vault', label: 'TAP · TOUCHDOWN!' },
      // ACT 2: ROTUNDA
      { beat: 27, act: 2, type: 'vault' },
      { beat: 29, act: 2, type: 'slide' },
      { beat: 31, act: 2, type: 'vault' },
      { beat: 34, act: 2, type: 'freeze', dur: 2, label: 'HOLD · STATUE MASK' },
      { beat: 39, act: 2, type: 'slide' },
      { beat: 41, act: 2, type: 'vault' },
      { beat: 43, act: 2, type: 'slide' },
      { beat: 45, act: 2, type: 'vault' },
      // ACT 3: CLOCKWORK SAFE & CROWN
      { beat: 50, act: 3, type: 'crack', tumbler: 0, label: 'TAP · CRACK LOCK I' },
      { beat: 51.5, act: 3, type: 'crack', tumbler: 1, label: 'TAP · CRACK LOCK II' },
      { beat: 53, act: 3, type: 'crack', tumbler: 2, label: 'TAP · UNLOCK DOME!' },
      { beat: 56, act: 3, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // ACT 4: ESCAPE
      { beat: 62, act: 4, type: 'vault' },
      { beat: 64, act: 4, type: 'slide' },
      { beat: 65.5, act: 4, type: 'vault' },
      { beat: 68, act: 4, type: 'slide' },
      { beat: 70, act: 4, type: 'vault' },
      { beat: 72, act: 4, type: 'slide' },
      { beat: 74, act: 4, type: 'vault' },
      { beat: 77, act: 4, type: 'vault', label: 'TAP · BALCONY LEAP!' },
    ],
  },
  {
    id: 'vault',
    name: 'ROYAL VAULT',
    subtitle: 'Lupin Chase · 128 BPM',
    bpm: 128,
    rootMidi: 48, // C minor
    totalBeats: 90,
    act2Beat: 26,
    act3Beat: 54,
    act4Beat: 66,
    events: [
      // ACT 1: RAPPEL
      { beat: 6, act: 1, type: 'vault', label: 'TAP · ROPE TWIST' },
      { beat: 8.5, act: 1, type: 'slide', label: 'SWIPE · SWING CLEAR' },
      { beat: 11, act: 1, type: 'vault' },
      { beat: 13, act: 1, type: 'slide' },
      { beat: 16, act: 1, type: 'freeze', dur: 2, label: 'HOLD · FREEZE ON ROPE' },
      { beat: 21, act: 1, type: 'vault' },
      { beat: 23, act: 1, type: 'vault', label: 'TAP · TOUCHDOWN!' },
      // ACT 2: ROTUNDA
      { beat: 29, act: 2, type: 'slide' },
      { beat: 31, act: 2, type: 'vault' },
      { beat: 33, act: 2, type: 'slide' },
      { beat: 35, act: 2, type: 'vault' },
      { beat: 38, act: 2, type: 'freeze', dur: 2, label: 'HOLD · STATUE MASK' },
      { beat: 43, act: 2, type: 'vault' },
      { beat: 44.5, act: 2, type: 'vault' },
      { beat: 46.5, act: 2, type: 'slide' },
      { beat: 49, act: 2, type: 'vault' },
      { beat: 51, act: 2, type: 'slide' },
      // ACT 3: CLOCKWORK SAFE & CROWN
      { beat: 56, act: 3, type: 'crack', tumbler: 0, label: 'TAP · CRACK LOCK I' },
      { beat: 57.5, act: 3, type: 'crack', tumbler: 1, label: 'TAP · CRACK LOCK II' },
      { beat: 59, act: 3, type: 'crack', tumbler: 2, label: 'TAP · UNLOCK DOME!' },
      { beat: 62, act: 3, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // ACT 4: BLISTERING ESCAPE
      { beat: 68, act: 4, type: 'vault' },
      { beat: 69.5, act: 4, type: 'slide' },
      { beat: 71.5, act: 4, type: 'vault' },
      { beat: 73.5, act: 4, type: 'slide' },
      { beat: 75.5, act: 4, type: 'vault' },
      { beat: 77, act: 4, type: 'vault' },
      { beat: 79.5, act: 4, type: 'slide' },
      { beat: 82, act: 4, type: 'vault' },
      { beat: 85, act: 4, type: 'vault', label: 'TAP · BALCONY LEAP!' },
    ],
  },
];

const BASS_PATTERNS = [
  [0, 2, 3, 5, 6, 5, 3, 2, 0, -2, -1, 0, 7, 6, 5, 2],
  [0, 3, 5, 6, 7, 10, 7, 5, 3, 2, 0, 5, 7, 10, 11, 7],
  [0, 0, 3, 5, 6, 7, 10, 12, 10, 7, 6, 5, 3, 5, 7, 11],
];

const CHORD_PROGRESSION = [
  [0, 3, 7, 10, 14],
  [0, 3, 7, 10, 14],
  [5, 8, 12, 15, 19],
  [7, 11, 14, 17, 20],
];

export class HeistAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.muted = false;
    this.track = HEIST_TRACKS[0];
    this.trackIndex = 0;

    this.playing = false;
    this.startTime = 0;
    this.nextStepIndex = 0;
    this.alarmIntensity = 0;
    this.comboHeat = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.74;
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.94;

      this.musicBus.connect(comp);
      this.sfxBus.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      const len = Math.floor(this.ctx.sampleRate * 1.2);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  selectTrack(index) {
    this.trackIndex = ((index % HEIST_TRACKS.length) + HEIST_TRACKS.length) % HEIST_TRACKS.length;
    this.track = HEIST_TRACKS[this.trackIndex];
  }

  startTrack(index = this.trackIndex) {
    this.ensureContext();
    this.selectTrack(index);
    this.playing = true;
    this.startTime = this.ctx.currentTime + 0.06;
    this.nextStepIndex = 0;
    this.alarmIntensity = 0;
    this.comboHeat = 0;
  }

  stopTrack() {
    this.playing = false;
  }

  getBeat() {
    if (!this.playing || !this.ctx) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this.startTime);
    return elapsed * (this.track.bpm / 60);
  }

  getSecondsPerBeat() {
    return 60 / this.track.bpm;
  }

  update(alarmIntensity = 0, comboHeat = 0) {
    if (!this.playing || !this.ctx) return;
    this.alarmIntensity = alarmIntensity;
    this.comboHeat = comboHeat;

    const spb = this.getSecondsPerBeat();
    const lookahead = 0.14;
    const now = this.ctx.currentTime;

    while (true) {
      const beatWhole = Math.floor(this.nextStepIndex / 2);
      const isOffbeat = this.nextStepIndex % 2 === 1;
      const swingOffset = isOffbeat ? 0.58 : 0.0;
      const stepBeat = beatWhole + swingOffset;
      if (stepBeat > this.track.totalBeats + 2) break;

      const stepTime = this.startTime + stepBeat * spb;
      if (stepTime > now + lookahead) break;

      if (stepTime >= now - 0.03) {
        this._scheduleJazzStep(beatWhole, isOffbeat, stepTime, spb);
      }
      this.nextStepIndex++;
    }
  }

  _scheduleJazzStep(beat, isOffbeat, time, spb) {
    const t = this.track;
    const barBeat = beat % 4;
    const inAct3 = beat >= t.act3Beat && beat < t.act4Beat;
    const inEscape = beat >= t.act4Beat;
    const root = t.rootMidi;

    // 1. Acoustic Ride Cymbal Swing
    if (!isOffbeat) {
      this._playRide(time, barBeat === 1 || barBeat === 3 ? 0.14 : 0.09);
    } else if (barBeat === 1 || barBeat === 3 || inEscape) {
      this._playRide(time, 0.08);
    }

    // 2. Upright Walking Bass (tense staccato heartbeat during Act 3 Clockwork Safe!)
    const pattern = BASS_PATTERNS[this.trackIndex % BASS_PATTERNS.length];
    if (!isOffbeat) {
      const semi = inAct3 ? (barBeat === 0 ? 0 : barBeat === 2 ? 7 : 6) : pattern[beat % pattern.length];
      this._playUprightBass(time, midiToFreq(root - 12 + semi), spb * (inAct3 ? 0.45 : 0.85), inEscape ? 0.35 : 0.29);
    } else if (inEscape && (barBeat === 1 || barBeat === 3)) {
      const semi = pattern[beat % pattern.length] + 12;
      this._playUprightBass(time, midiToFreq(root - 12 + semi), spb * 0.35, 0.17);
    }

    // 3. Acoustic Jazz Kick, Brushed Snare & Finger Snap + Clockwork Tick in Act 3!
    if (!isOffbeat) {
      if (barBeat === 0 || (inEscape && barBeat === 2)) {
        this._playKick(time, inEscape ? 0.35 : 0.24);
      }
      if (barBeat === 1 || barBeat === 3) {
        this._playBrushSnare(time, inEscape ? 0.25 : 0.16);
        if (!inEscape && barBeat === 3) this._playFingerSnap(time, 0.13);
      }
      if (inAct3) {
        this._playClockTick(time, barBeat === 0 ? 0.16 : 0.11);
      }
    } else if (barBeat === 2 && (this.comboHeat > 0.2 || inEscape)) {
      this._playBrushSnare(time, 0.095);
    }

    // 4. Warm Vibraphone / Parisian Lounge Chords
    const barIdx = Math.floor(beat / 4);
    const chord = CHORD_PROGRESSION[barIdx % CHORD_PROGRESSION.length];
    if ((!isOffbeat && barBeat === 0) || (isOffbeat && barBeat === 2)) {
      this._playVibeChord(time, root + 12, chord, spb * (isOffbeat ? 0.65 : 1.15), inAct3 ? 0.12 : 0.095);
    }

    // 5. Tenor Sax / Big-Band Muted Brass Motifs
    if (!isOffbeat && beat >= 4) {
      if (inEscape) {
        const stabNotes = [0, 3, 5, 6, 7, 10, 12, 10];
        if (barBeat === 0 || barBeat === 2) {
          this._playBrassStab(time, midiToFreq(root + 12 + stabNotes[beat % stabNotes.length]), spb * 0.55, 0.17);
        }
      } else if (!inAct3 && barBeat === 0 && barIdx % 2 === 1) {
        const riff = [0, 2, 3, 6];
        riff.forEach((semi, idx) => {
          this._playBrassStab(
            time + idx * spb * 0.48,
            midiToFreq(root + 12 + semi),
            spb * 0.34,
            0.085 + this.comboHeat * 0.05
          );
        });
      }
    }

    // 6. Subtle audio spotlight cue 1 beat before Freeze
    if (!isOffbeat) {
      for (let i = 0; i < t.events.length; i++) {
        const ev = t.events[i];
        if (ev.type === 'freeze' && Math.abs(ev.beat - 1 - beat) < 0.05) {
          this._playSpotlightCueAt(time);
        }
      }
    }
  }

  _playClockTick(time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1680, time);
    osc.frequency.exponentialRampToValueAtTime(920, time + 0.025);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.038);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.045);
  }

  _playUprightBass(time, freq, dur, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.04, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.032);
    sub.frequency.setValueAtTime(freq * 0.5, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, time);
    filter.frequency.exponentialRampToValueAtTime(220, time + dur * 0.7);
    filter.Q.value = 1.4;

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);

    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.03);
    sub.stop(time + dur + 0.03);
  }

  _playKick(time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.16);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  _playBrushSnare(time, vol) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.007);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.13);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(215, time);
    osc.frequency.exponentialRampToValueAtTime(132, time + 0.05);
    og.gain.setValueAtTime(vol * 0.45, time);
    og.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    osc.connect(og);
    og.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.07);
  }

  _playRide(time, vol) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.085);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.1);
  }

  _playFingerSnap(time, vol) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 4.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.042);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.05);
  }

  _playVibeChord(time, baseMidi, notes, dur, vol) {
    const ctx = this.ctx;
    const perNote = vol / notes.length;
    notes.forEach((semi, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(baseMidi + semi), time + idx * 0.009);
      g.gain.setValueAtTime(0.0001, time + idx * 0.009);
      g.gain.linearRampToValueAtTime(perNote, time + idx * 0.009 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0006, time + dur);
      osc.connect(g);
      g.connect(this.musicBus);
      osc.start(time + idx * 0.009);
      osc.stop(time + dur + 0.04);
    });
  }

  _playBrassStab(time, freq, dur, vol, bus = null) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.985, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.025);
    osc2.frequency.setValueAtTime(freq * 1.004, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, time);
    filter.frequency.exponentialRampToValueAtTime(2150, time + 0.045);
    filter.frequency.exponentialRampToValueAtTime(720, time + dur);
    filter.Q.value = 2.4;

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.022);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(bus || this.musicBus);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.04);
    osc2.stop(time + dur + 0.04);
  }

  _playSpotlightCueAt(time) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, time);
    osc.frequency.exponentialRampToValueAtTime(1320, time + 0.16);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.085, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.18);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  // ---- TACTILE 4-ACT HEIST FOLEY ----
  playVault(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    const notes = perfect ? [0, 7, 12] : [0, 7];
    notes.forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = ctxGain(this.ctx);
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiToFreq(root + semi), t + i * 0.024);
      g.gain.setValueAtTime(0.0001, t + i * 0.024);
      g.gain.linearRampToValueAtTime(perfect ? 0.22 : 0.15, t + i * 0.024 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.024 + 0.24);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.024);
      osc.stop(t + i * 0.024 + 0.26);
    });
    if (perfect) this._playBrassStab(t, midiToFreq(root + 10), 0.18, 0.14, this.sfxBus);
  }

  playSlide(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2900, t + 0.12);
    bp.frequency.exponentialRampToValueAtTime(620, t + 0.28);
    bp.Q.value = 1.6;
    const g = ctxGain(this.ctx);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.3);

    const root = this.track.rootMidi + 12;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const og = ctxGain(this.ctx);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(root + 3), t);
    osc.frequency.exponentialRampToValueAtTime(midiToFreq(root + (perfect ? 10 : 7)), t + 0.14);
    flt.type = 'lowpass';
    flt.frequency.value = 1700;
    og.gain.setValueAtTime(0.0001, t);
    og.gain.linearRampToValueAtTime(perfect ? 0.18 : 0.12, t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(flt);
    flt.connect(og);
    og.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  // Heavy Mechanical Brass Clockwork Safe Tumbler Lock Snap!
  playVaultCrack(tumblerIdx = 0, perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    const pitchLift = tumblerIdx * 3;
    // Heavy metallic bolt CLACK
    const clack = this.ctx.createOscillator();
    const cg = ctxGain(this.ctx);
    clack.type = 'triangle';
    clack.frequency.setValueAtTime(520 + tumblerIdx * 120, t);
    clack.frequency.exponentialRampToValueAtTime(140, t + 0.065);
    cg.gain.setValueAtTime(0.28, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    clack.connect(cg);
    cg.connect(this.sfxBus);
    clack.start(t);
    clack.stop(t + 0.09);

    // Golden clockwork bell harmonic chime!
    [0, 7, 12].forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = ctxGain(this.ctx);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(root + 12 + pitchLift + semi), t + 0.015 + i * 0.02);
      g.gain.setValueAtTime(0.0001, t + 0.015 + i * 0.02);
      g.gain.linearRampToValueAtTime(perfect ? 0.18 : 0.12, t + 0.025 + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36 + i * 0.02);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + 0.015 + i * 0.02);
      osc.stop(t + 0.4 + i * 0.02);
    });
  }

  playStatueFreeze() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    [0, 3, 7, 10, 14].forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = ctxGain(this.ctx);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(this.track.rootMidi + 12 + semi), t + i * 0.024);
      g.gain.setValueAtTime(0.0001, t + i * 0.024);
      g.gain.linearRampToValueAtTime(0.14, t + i * 0.024 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.024 + 0.22);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.024);
      osc.stop(t + i * 0.024 + 0.24);
    });
  }

  playStatueRelease(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this._playFingerSnap(t, 0.34);
    const osc = this.ctx.createOscillator();
    const g = ctxGain(this.ctx);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(this.track.rootMidi + (perfect ? 24 : 19)), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  playCrownSnatch() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    [0, 4, 7, 11, 12, 16, 19].forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = ctxGain(this.ctx);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(root + 12 + semi), t + i * 0.032);
      g.gain.setValueAtTime(0.0001, t + i * 0.032);
      g.gain.linearRampToValueAtTime(0.16, t + i * 0.032 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.032 + 0.58);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.032);
      osc.stop(t + i * 0.032 + 0.6);
    });
    [0, 7, 10, 14].forEach((semi) => {
      this._playBrassStab(t + 0.04, midiToFreq(root + semi), 0.54, 0.15, this.sfxBus);
    });
  }

  playAlarmBusted() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const clang = this.ctx.createOscillator();
    const cg = ctxGain(this.ctx);
    clang.type = 'square';
    clang.frequency.setValueAtTime(340, t);
    clang.frequency.exponentialRampToValueAtTime(110, t + 0.16);
    cg.gain.setValueAtTime(0.16, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    clang.connect(cg);
    cg.connect(this.sfxBus);
    clang.start(t);
    clang.stop(t + 0.22);

    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const g = ctxGain(this.ctx);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 1140 : 1420, t + i * 0.065);
      g.gain.setValueAtTime(0.11, t + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.065 + 0.055);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.065);
      osc.stop(t + i * 0.065 + 0.06);
    }

    const tb = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const tg = ctxGain(this.ctx);
    tb.type = 'sawtooth';
    tb.frequency.setValueAtTime(246, t + 0.05);
    tb.frequency.linearRampToValueAtTime(218, t + 0.2);
    tb.frequency.linearRampToValueAtTime(174, t + 0.44);
    flt.type = 'lowpass';
    flt.frequency.value = 820;
    tg.gain.setValueAtTime(0.0001, t + 0.05);
    tg.gain.linearRampToValueAtTime(0.19, t + 0.08);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    tb.connect(flt);
    flt.connect(tg);
    tg.connect(this.sfxBus);
    tb.start(t + 0.05);
    tb.stop(t + 0.5);
  }

  playMiss() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = ctxGain(this.ctx);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(164, t);
    osc.frequency.exponentialRampToValueAtTime(118, t + 0.22);
    flt.type = 'lowpass';
    flt.frequency.value = 540;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  playEndingFanfare(caught = false) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    if (caught) {
      [0, -1, -2, -3].forEach((semi, i) => {
        this._playBrassStab(t + i * 0.24, midiToFreq(root - 12 + semi), i === 3 ? 0.65 : 0.22, 0.2, this.sfxBus);
      });
    } else {
      [0, 4, 7, 10, 12].forEach((semi, i) => {
        this._playBrassStab(t + i * 0.075, midiToFreq(root + semi), 0.72, 0.16, this.sfxBus);
      });
      this._playRide(t + 0.34, 0.24);
    }
  }
}

function ctxGain(ctx) {
  return ctx.createGain();
}
