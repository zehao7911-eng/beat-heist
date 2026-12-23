// Authentic 1920s/1960s Parisian Jazz-Funk Caper Audio Engine (Zero Cyber Synth!)

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Track definitions: each beat chart uses:
// type: 'vault' (TAP), 'slide' (SWIPE), 'freeze' (HOLD with durBeats), 'snatch' (CLIMAX SWIPE/TAP)
export const HEIST_TRACKS = [
  {
    id: 'louvre',
    name: 'LOUVRE MIDNIGHT',
    subtitle: 'Noir Swing · 108 BPM',
    bpm: 108,
    rootMidi: 50, // D minor
    totalBeats: 76,
    rotundaBeat: 56,
    escapeBeat: 60,
    events: [
      // Intro stealth groove (gentle onboarding: Vault -> Slide -> Statue Freeze!)
      { beat: 6, type: 'vault', label: 'TAP · VAULT' },
      { beat: 10, type: 'slide', label: 'SWIPE · SLIDE' },
      { beat: 14, type: 'freeze', dur: 2, label: 'HOLD · STATUE' },
      // Gallery Wing 1 — classic Pink Panther call & response
      { beat: 19, type: 'vault' },
      { beat: 21, type: 'vault' },
      { beat: 24, type: 'slide' },
      { beat: 27, type: 'freeze', dur: 2 },
      // Gallery Wing 2 — rising brass groove
      { beat: 32, type: 'vault' },
      { beat: 34, type: 'slide' },
      { beat: 36, type: 'vault' },
      { beat: 39, type: 'freeze', dur: 2.5 },
      { beat: 44, type: 'slide' },
      { beat: 46, type: 'vault' },
      { beat: 48, type: 'slide' },
      { beat: 51, type: 'freeze', dur: 2 },
      // Grand Rotunda — Snatch the Imperial Crown!
      { beat: 56, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // Crimson Alarm Escape Dash!
      { beat: 61, type: 'vault' },
      { beat: 63, type: 'slide' },
      { beat: 65, type: 'vault' },
      { beat: 67, type: 'slide' },
      { beat: 69, type: 'vault' },
      { beat: 71, type: 'vault', label: 'FINAL LEAP!' },
    ],
  },
  {
    id: 'casino',
    name: 'MONTE CARLO',
    subtitle: 'Big Band · 118 BPM',
    bpm: 118,
    rootMidi: 55, // G minor
    totalBeats: 84,
    rotundaBeat: 62,
    escapeBeat: 66,
    events: [
      { beat: 6, type: 'vault', label: 'TAP · VAULT' },
      { beat: 9, type: 'slide', label: 'SWIPE · SLIDE' },
      { beat: 12, type: 'freeze', dur: 2, label: 'HOLD · STATUE' },
      { beat: 17, type: 'vault' },
      { beat: 19, type: 'slide' },
      { beat: 21, type: 'vault' },
      { beat: 24, type: 'freeze', dur: 2 },
      { beat: 28, type: 'slide' },
      { beat: 30, type: 'slide' },
      { beat: 32, type: 'vault' },
      { beat: 35, type: 'freeze', dur: 2.5 },
      { beat: 40, type: 'vault' },
      { beat: 41.5, type: 'vault' },
      { beat: 44, type: 'slide' },
      { beat: 46, type: 'vault' },
      { beat: 49, type: 'freeze', dur: 2 },
      { beat: 53, type: 'slide' },
      { beat: 55, type: 'vault' },
      { beat: 57, type: 'slide' },
      // Crown Snatch!
      { beat: 62, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // Alarm Escape!
      { beat: 67, type: 'vault' },
      { beat: 69, type: 'slide' },
      { beat: 70.5, type: 'vault' },
      { beat: 73, type: 'slide' },
      { beat: 75, type: 'vault' },
      { beat: 77, type: 'slide' },
      { beat: 79, type: 'vault', label: 'FINAL LEAP!' },
    ],
  },
  {
    id: 'vault',
    name: 'ROYAL VAULT',
    subtitle: 'Lupin Chase · 128 BPM',
    bpm: 128,
    rootMidi: 48, // C minor
    totalBeats: 92,
    rotundaBeat: 68,
    escapeBeat: 72,
    events: [
      { beat: 6, type: 'vault', label: 'TAP · VAULT' },
      { beat: 8.5, type: 'slide', label: 'SWIPE · SLIDE' },
      { beat: 11, type: 'freeze', dur: 2, label: 'HOLD · STATUE' },
      { beat: 15, type: 'vault' },
      { beat: 16.5, type: 'vault' },
      { beat: 18.5, type: 'slide' },
      { beat: 21, type: 'freeze', dur: 2 },
      { beat: 25, type: 'slide' },
      { beat: 27, type: 'vault' },
      { beat: 29, type: 'slide' },
      { beat: 31, type: 'vault' },
      { beat: 34, type: 'freeze', dur: 2 },
      { beat: 38, type: 'vault' },
      { beat: 39.5, type: 'slide' },
      { beat: 41.5, type: 'vault' },
      { beat: 43, type: 'vault' },
      { beat: 46, type: 'freeze', dur: 2.5 },
      { beat: 51, type: 'slide' },
      { beat: 53, type: 'vault' },
      { beat: 55, type: 'slide' },
      { beat: 57, type: 'vault' },
      { beat: 60, type: 'freeze', dur: 2 },
      { beat: 64, type: 'vault' },
      // Crown Snatch!
      { beat: 68, type: 'snatch', label: 'SWIPE · SNATCH CROWN!' },
      // Blistering Escape!
      { beat: 73, type: 'vault' },
      { beat: 74.5, type: 'slide' },
      { beat: 76.5, type: 'vault' },
      { beat: 78, type: 'slide' },
      { beat: 80, type: 'vault' },
      { beat: 81.5, type: 'vault' },
      { beat: 84, type: 'slide' },
      { beat: 86, type: 'vault', label: 'FINAL LEAP!' },
    ],
  },
];

// Classic sneaky Noir Jazz walking basslines (semitone offsets from root)
const BASS_PATTERNS = [
  // 8-beat Pink Panther chromatic stealth walk
  [0, 2, 3, 5, 6, 5, 3, 2, 0, -2, -1, 0, 7, 6, 5, 2],
  // 8-beat Monte Carlo swinging stride
  [0, 3, 5, 6, 7, 10, 7, 5, 3, 2, 0, 5, 7, 10, 11, 7],
  // 8-beat Lupin chase bass
  [0, 0, 3, 5, 6, 7, 10, 12, 10, 7, 6, 5, 3, 5, 7, 11],
];

// Jazz minor-9 / dominant-7#5 chord voicings (offsets above root+12)
const CHORD_PROGRESSION = [
  [0, 3, 7, 10, 14], // m9
  [0, 3, 7, 10, 14], // m9
  [5, 8, 12, 15, 19], // iv9
  [7, 11, 14, 17, 20], // V7b9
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
      this.master.gain.value = this.muted ? 0 : 0.88;

      // Gentle master warm compressor so brass hits feel punchy without clipping
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.72;
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.92;

      this.musicBus.connect(comp);
      this.sfxBus.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      // Shared 1.2s white noise buffer for jazz brushes, snares & whooshes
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
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.02);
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

  // Called every RAF to lookahead-schedule jazz percussion, upright bass, vibes & brass!
  update(alarmIntensity = 0, comboHeat = 0) {
    if (!this.playing || !this.ctx) return;
    this.alarmIntensity = alarmIntensity;
    this.comboHeat = comboHeat;

    const spb = this.getSecondsPerBeat();
    const lookahead = 0.14;
    const now = this.ctx.currentTime;

    // Schedule on eighth-note jazz swing grid (2 steps per beat, swung offbeat!)
    while (true) {
      const beatWhole = Math.floor(this.nextStepIndex / 2);
      const isOffbeat = this.nextStepIndex % 2 === 1;
      const swingOffset = isOffbeat ? 0.58 : 0.0; // Authentic jazz swing ratio!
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
    const inEscape = beat >= t.escapeBeat;
    const nearRotunda = beat >= t.rotundaBeat - 4 && beat < t.escapeBeat;
    const root = t.rootMidi;

    // 1. Acoustic Ride Cymbal Swing ("ding — ding-a-ding")
    if (!isOffbeat) {
      this._playRide(time, barBeat === 1 || barBeat === 3 ? 0.14 : 0.09);
    } else if (barBeat === 1 || barBeat === 3 || inEscape) {
      this._playRide(time, 0.075);
    }

    // 2. Upright Walking Bass on downbeats + sneaky octave jump on escape offbeats
    const pattern = BASS_PATTERNS[this.trackIndex % BASS_PATTERNS.length];
    if (!isOffbeat) {
      const semi = pattern[beat % pattern.length];
      const freq = midiToFreq(root - 12 + semi);
      this._playUprightBass(time, freq, spb * 0.85, inEscape ? 0.34 : 0.28);
    } else if (inEscape && (barBeat === 1 || barBeat === 3)) {
      const semi = pattern[beat % pattern.length] + 12;
      this._playUprightBass(time, midiToFreq(root - 12 + semi), spb * 0.35, 0.16);
    }

    // 3. Acoustic Jazz Kick & Brushed Snare / Finger Snap
    if (!isOffbeat) {
      if (barBeat === 0 || (inEscape && barBeat === 2)) {
        this._playKick(time, inEscape ? 0.34 : 0.24);
      }
      if (barBeat === 1 || barBeat === 3) {
        this._playBrushSnare(time, inEscape ? 0.24 : 0.16);
        if (!inEscape && barBeat === 3) {
          this._playFingerSnap(time, 0.12);
        }
      }
    } else if (barBeat === 2 && (this.comboHeat > 0.25 || inEscape)) {
      this._playBrushSnare(time, 0.09); // Swing ghost-note
    }

    // 4. Warm Vibraphone / Lounge Rhodes Chords (syncopated jazz comping)
    const barIdx = Math.floor(beat / 4);
    const chord = CHORD_PROGRESSION[barIdx % CHORD_PROGRESSION.length];
    if ((!isOffbeat && barBeat === 0) || (isOffbeat && barBeat === 2)) {
      const vol = nearRotunda ? 0.12 : 0.095;
      this._playVibeChord(time, root + 12, chord, spb * (isOffbeat ? 0.65 : 1.15), vol);
    }

    // 5. Sneaky Tenor Sax / Muted Trumpet Motif (authentic Pink Panther / Lupin flair!)
    if (!isOffbeat && beat >= 4) {
      if (inEscape) {
        // Dramatic escape brass stabs!
        const stabNotes = [0, 3, 5, 6, 7, 10, 12, 10];
        if (barBeat === 0 || barBeat === 2) {
          const n = root + 12 + stabNotes[beat % stabNotes.length];
          this._playBrassStab(time, midiToFreq(n), spb * 0.55, 0.16);
        }
      } else if (barBeat === 0 && barIdx % 2 === 1) {
        // Classic sneaky chromatic sax riff on alternating bars
        const riff = [0, 2, 3, 6];
        riff.forEach((semi, idx) => {
          this._playBrassStab(
            time + idx * spb * 0.48,
            midiToFreq(root + 12 + semi),
            spb * 0.34,
            0.08 + this.comboHeat * 0.05
          );
        });
      }
    }

    // 6. Diegetic Musical Cue Preview: 1 beat before a Spotlight Freeze, play subtle warning shimmer!
    if (!isOffbeat) {
      for (let i = 0; i < t.events.length; i++) {
        const ev = t.events[i];
        if (ev.type === 'freeze' && Math.abs(ev.beat - 1 - beat) < 0.05) {
          this._playSpotlightCueAt(time);
        }
      }
    }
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

    // Snare body snap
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
    filter.frequency.exponentialRampToValueAtTime(2100, time + 0.045);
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
    // Soft metallic theater lamp click + delicate rising shimmer
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, time);
    osc.frequency.exponentialRampToValueAtTime(1320, time + 0.16);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.08, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.18);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  // ---- TACTILE HEIST FOLEY SFX ----

  playVault(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const root = this.track.rootMidi + 12;
    // Crisp tap-shoe floor spring + brass/vibraphone jump sparkle
    const notes = perfect ? [0, 7, 12] : [0, 7];
    notes.forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiToFreq(root + semi), t + i * 0.026);
      g.gain.setValueAtTime(0.0001, t + i * 0.026);
      g.gain.linearRampToValueAtTime(perfect ? 0.22 : 0.15, t + i * 0.026 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.026 + 0.24);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.026);
      osc.stop(t + i * 0.026 + 0.26);
    });
    if (perfect) {
      this._playBrassStab(t, midiToFreq(root + 10), 0.18, 0.14, this.sfxBus);
    }
  }

  playSlide(perfect = true) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // Silky velvet slide whoosh
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2800, t + 0.12);
    bp.frequency.exponentialRampToValueAtTime(600, t + 0.28);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.3);

    // Slinky saxophone upward scoop!
    const root = this.track.rootMidi + 12;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(root + 3), t);
    osc.frequency.exponentialRampToValueAtTime(midiToFreq(root + (perfect ? 10 : 7)), t + 0.14);
    flt.type = 'lowpass';
    flt.frequency.value = 1650;
    og.gain.setValueAtTime(0.0001, t);
    og.gain.linearRampToValueAtTime(perfect ? 0.18 : 0.12, t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(flt);
    flt.connect(og);
    og.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playStatueFreeze() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // Cheeky classical marble pose harp glissando + crisp stone clack
    const notes = [0, 3, 7, 10, 14];
    notes.forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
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
    // Cheeky finger snap + bright gold bell chime!
    this._playFingerSnap(t, 0.34);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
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
    // Crystal bell-jar clink + triumphant sparkling harp + big band brass chord!
    [0, 4, 7, 11, 12, 16, 19].forEach((semi, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(root + 12 + semi), t + i * 0.032);
      g.gain.setValueAtTime(0.0001, t + i * 0.032);
      g.gain.linearRampToValueAtTime(0.16, t + i * 0.032 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.032 + 0.55);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.032);
      osc.stop(t + i * 0.032 + 0.58);
    });
    [0, 7, 10, 14].forEach((semi) => {
      this._playBrassStab(t + 0.04, midiToFreq(root + semi), 0.52, 0.14, this.sfxBus);
    });
  }

  playAlarmBusted() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    // Comical vintage brass burglar bell + muted trombone "WAH-WAAAH" + iron cage CLANG!
    const clang = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clang.type = 'square';
    clang.frequency.setValueAtTime(340, t);
    clang.frequency.exponentialRampToValueAtTime(110, t + 0.16);
    cg.gain.setValueAtTime(0.16, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    clang.connect(cg);
    cg.connect(this.sfxBus);
    clang.start(t);
    clang.stop(t + 0.22);

    // Classic two-tone vintage museum bell
    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 1140 : 1420, t + i * 0.065);
      g.gain.setValueAtTime(0.11, t + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.065 + 0.055);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(t + i * 0.065);
      osc.stop(t + i * 0.065 + 0.06);
    }

    // Muted trombone descending comic sting
    const tb = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const tg = this.ctx.createGain();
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
    // Soft comic low brass "bwaa"
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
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
      // Hilarious "Wa-Wa-Wa-Waaaaah" museum-exhibit trombone!
      const notes = [0, -1, -2, -3];
      notes.forEach((semi, i) => {
        const dur = i === 3 ? 0.65 : 0.22;
        this._playBrassStab(t + i * 0.24, midiToFreq(root - 12 + semi), dur, 0.2, this.sfxBus);
      });
    } else {
      // Glorious Lupin III Parisian Big Band Victory Chord!
      const arp = [0, 4, 7, 10, 12];
      arp.forEach((semi, i) => {
        this._playBrassStab(t + i * 0.075, midiToFreq(root + semi), 0.72, 0.15, this.sfxBus);
      });
      this._playRide(t + 0.34, 0.22);
    }
  }
}
