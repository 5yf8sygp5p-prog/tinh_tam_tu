// src/audio/AudioSystem.js
// Nhạc nền: Phát trực tiếp từ YouTube (https://youtu.be/XruAFFeOwY8) qua YouTube IFrame Player API
// lặp vô hạn, tự phát khi người chơi bước vào chùa, đồng bộ Bật/Tắt & Mute.
// Các hiệu ứng âm thanh tương tác (SFX) vẫn tổng hợp nhẹ bằng Web Audio API.

const YT_BGM_VIDEO_ID = 'XruAFFeOwY8';

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;

    this.muted = false;
    this.musicEnabled = true;
    this.initialized = false;

    // Trạng thái YouTube BGM Player
    this.ytPlayer = null;
    this.ytReady = false;
    this.ytLoading = false;
    this.ytPlayRequested = false;
    this.ytBlockedByEmbed = false;
    this.onMusicError = null;

    // Drone hơi thở thiền riêng trong mini-game Ngồi Thiền
    this.breathOsc = null;
    this.breathSubOsc = null;
    this.breathGain = null;

    // Tiếng mưa rơi nhẹ êm dịu (procedural pink/brown noise) cho chế độ Mưa Nhẹ
    this.rainActive = false;
    this.rainSource = null;
    this.rainGain = null;
  }

  init() {
    // 1. Khởi tạo Web Audio cho hiệu ứng SFX
    if (!this.initialized) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.78;
        this.masterGain.connect(this.ctx.destination);
      }
      this.initialized = true;
    } else if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // 2. Nạp & kích hoạt nhạc nền YouTube XruAFFeOwY8
    this.startYouTubeBGM();
  }

  ensureYouTubeHost() {
    let host = document.getElementById('yt-bgm-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'yt-bgm-host';
      host.style.cssText =
        'position:fixed;right:4px;bottom:4px;width:2px;height:2px;opacity:0.01;pointer-events:none;overflow:hidden;z-index:0;';
      const inner = document.createElement('div');
      inner.id = 'yt-bgm-player';
      host.appendChild(inner);
      document.body.appendChild(host);
    }
    return host;
  }

  startYouTubeBGM() {
    if (!this.musicEnabled) return;
    this.ytPlayRequested = true;

    if (this.ytReady && this.ytPlayer) {
      try {
        if (this.muted) this.ytPlayer.mute();
        else {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(65);
        }
        this.ytPlayer.playVideo();
      } catch (_) {}
      return;
    }

    if (this.ytLoading) return;
    this.ytLoading = true;
    this.ensureYouTubeHost();

    const createPlayer = () => {
      if (this.ytPlayer || !window.YT || !window.YT.Player) return;
      const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const playerVars = {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        modestbranding: 1,
        playlist: YT_BGM_VIDEO_ID,
        playsinline: 1,
        rel: 0
      };
      if (isHttp && window.location.origin) {
        playerVars.origin = window.location.origin;
      }

      this.ytPlayer = new window.YT.Player('yt-bgm-player', {
        width: '200',
        height: '200',
        videoId: YT_BGM_VIDEO_ID,
        playerVars,
        events: {
          onReady: (ev) => {
            this.ytReady = true;
            try {
              const iframe = ev.target.getIframe();
              if (iframe) {
                iframe.setAttribute('allow', 'autoplay; encrypted-media');
                iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
              }
              ev.target.setVolume(65);
              if (this.muted) ev.target.mute();
              else ev.target.unMute();

              if (this.musicEnabled && this.ytPlayRequested) {
                ev.target.playVideo();
              } else {
                ev.target.pauseVideo();
              }
            } catch (_) {}
          },
          onStateChange: (ev) => {
            // Đảm bảo lặp lại liên tục khi kết thúc bài
            if (ev.data === window.YT.PlayerState.ENDED && this.musicEnabled) {
              try {
                ev.target.seekTo(0);
                ev.target.playVideo();
              } catch (_) {}
            }
          },
          onError: (ev) => {
            this.ytBlockedByEmbed = true;
            if (typeof this.onMusicError === 'function') {
              this.onMusicError(ev.data);
            }
          }
        }
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      createPlayer();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  toggleMute() {
    this.init();
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.08);
    }
    if (this.ytReady && this.ytPlayer) {
      try {
        if (this.muted) this.ytPlayer.mute();
        else {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(65);
          if (this.musicEnabled) this.ytPlayer.playVideo();
        }
      } catch (_) {}
    }
    return this.muted;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.init();
      if (this.ytReady && this.ytPlayer) {
        try {
          if (!this.muted) {
            this.ytPlayer.unMute();
            this.ytPlayer.setVolume(65);
          }
          this.ytPlayer.playVideo();
        } catch (_) {}
      }
    } else if (this.ytReady && this.ytPlayer) {
      try {
        this.ytPlayer.pauseVideo();
      } catch (_) {}
    }
    return this.musicEnabled;
  }

  // Âm thanh mưa rơi nhẹ tổng hợp từ pink/brown noise êm dịu, hòa quyện cùng nhạc thiền
  setRainAmbience(active) {
    this.rainActive = Boolean(active);
    if (!this.ctx) {
      if (!this.rainActive) return;
      this.init();
    }
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    if (this.rainActive) {
      if (!this.rainSource) {
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 3.0);
        const buf = this.ctx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);
        // Bộ lọc pink-brown ấm tai cho tiếng mưa rơi tí tách đều êm
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 980;

        const highpass = this.ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 180;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);

        src.connect(highpass).connect(lowpass).connect(gain).connect(this.masterGain);
        src.start(now);
        this.rainSource = src;
        this.rainGain = gain;
      }
      if (this.rainGain) {
        this.rainGain.gain.setTargetAtTime(0.24, now, 0.45);
      }
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }
  }

  // Không còn nhạc tổng hợp nền — nhạc nền phát trực tiếp từ YouTube XruAFFeOwY8
  updateAmbient() {}

  createNoiseBuffer(durationSec = 1.0) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.05 * white) / 1.05;
      lastOut = data[i];
      data[i] *= 2.2;
    }
    return buffer;
  }

  // === HIỆU ỨNG ÂM THANH TƯƠNG TÁC (SFX) ===

  playWoodenFish(pitchScale = 1.0, quality = 'perfect') {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const baseFreq = (quality === 'miss' ? 430 : 595) * pitchScale;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq * 1.18, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.022);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + 0.19);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 2.42, now);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, now + 0.06);

    const env1 = this.ctx.createGain();
    env1.gain.setValueAtTime(0.001, now);
    env1.gain.linearRampToValueAtTime(0.44, now + 0.004);
    env1.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);

    const env2 = this.ctx.createGain();
    env2.gain.setValueAtTime(0.001, now);
    env2.gain.linearRampToValueAtTime(0.17, now + 0.003);
    env2.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

    const clickBuf = this.createNoiseBuffer(0.04);
    const clickSrc = this.ctx.createBufferSource();
    clickSrc.buffer = clickBuf;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1450 * pitchScale;
    bandpass.Q.value = 3.5;

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.24, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    osc1.connect(env1).connect(this.masterGain);
    osc2.connect(env2).connect(this.masterGain);
    clickSrc.connect(bandpass).connect(clickGain).connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    clickSrc.start(now);
    osc1.stop(now + 0.23);
    osc2.stop(now + 0.09);
    clickSrc.stop(now + 0.04);
  }

  playBronzeBell(intensity = 1.0) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const fundamental = 110;
    const partials = [
      { ratio: 0.5, amp: 0.34, decay: 4.8 },
      { ratio: 1.0, amp: 0.45, decay: 4.2 },
      { ratio: 1.004, amp: 0.24, decay: 4.0 },
      { ratio: 1.2, amp: 0.22, decay: 3.1 },
      { ratio: 1.5, amp: 0.20, decay: 2.7 },
      { ratio: 2.0, amp: 0.25, decay: 2.3 },
      { ratio: 2.76, amp: 0.11, decay: 1.5 },
      { ratio: 3.62, amp: 0.07, decay: 1.0 }
    ];

    partials.forEach((p) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * p.ratio, now);

      const gain = this.ctx.createGain();
      const peak = p.amp * intensity * 0.42;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0002, now + p.decay);

      osc.connect(gain).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });

    const thudOsc = this.ctx.createOscillator();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(145, now);
    thudOsc.frequency.exponentialRampToValueAtTime(52, now + 0.09);

    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.3 * intensity, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    thudOsc.connect(thudGain).connect(this.masterGain);
    thudOsc.start(now);
    thudOsc.stop(now + 0.12);
  }

  playBroomSweep() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const duration = 0.28;
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this.createNoiseBuffer(duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(850, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.002, now + duration);

    noiseSrc.connect(filter).connect(gain).connect(this.masterGain);
    noiseSrc.start(now);
    noiseSrc.stop(now + duration + 0.02);
  }

  playWindChime(bright = false, customVol = null) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const scale = bright
      ? [1046.5, 1174.66, 1318.51, 1567.98, 1760.0]
      : [523.25, 659.25, 783.99, 880.0, 1046.5];

    const count = bright ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const t = now + i * (bright ? 0.075 : 0.14);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const gain = this.ctx.createGain();
      const vol = customVol !== null ? customVol : bright ? 0.1 : 0.05;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0003, t + 1.35);

      osc.connect(gain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.4);
    }
  }

  playFootstep() {
    if (!this.ctx || this.muted || !this.initialized) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.035);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playSuccessArpeggio() {
    this.init();
    if (!this.ctx || this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.1);

      osc.connect(gain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  startMeditationBreathTone() {
    this.init();
    if (!this.ctx) return;
    this.stopMeditationBreathTone();

    const now = this.ctx.currentTime;
    this.breathOsc = this.ctx.createOscillator();
    this.breathSubOsc = this.ctx.createOscillator();
    this.breathGain = this.ctx.createGain();

    this.breathOsc.type = 'sine';
    this.breathSubOsc.type = 'sine';
    this.breathOsc.frequency.setValueAtTime(261.63, now);
    this.breathSubOsc.frequency.setValueAtTime(392.0, now);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.35;

    this.breathGain.gain.setValueAtTime(0.001, now);
    this.breathOsc.connect(this.breathGain);
    this.breathSubOsc.connect(subGain).connect(this.breathGain);
    this.breathGain.connect(this.masterGain);

    this.breathOsc.start(now);
    this.breathSubOsc.start(now);
  }

  updateMeditationBreathTone(breathLevel = 0.5, inHarmony = true) {
    if (!this.ctx || !this.breathGain || !this.breathOsc || this.muted) return;
    const now = this.ctx.currentTime;
    const targetGain = inHarmony ? 0.025 + breathLevel * 0.045 : 0.01;
    const targetFreq = 261.63 + breathLevel * 28;
    this.breathGain.gain.setTargetAtTime(targetGain, now, 0.12);
    this.breathOsc.frequency.setTargetAtTime(targetFreq, now, 0.15);
  }

  stopMeditationBreathTone() {
    if (!this.ctx || !this.breathGain) return;
    const now = this.ctx.currentTime;
    try {
      this.breathGain.gain.setTargetAtTime(0.0001, now, 0.12);
      const o1 = this.breathOsc;
      const o2 = this.breathSubOsc;
      setTimeout(() => {
        try {
          if (o1) o1.stop();
          if (o2) o2.stop();
        } catch (_) {}
      }, 280);
    } catch (_) {}
    this.breathOsc = null;
    this.breathSubOsc = null;
    this.breathGain = null;
  }

  playCoinCollect(comboPitch = 0) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 987.77 * Math.pow(1.06, Math.min(8, comboPitch));

    [base, base * 1.335].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.36);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playPurifyWave() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [440, 523.25, 659.25, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.85);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  playFortuneShake() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 9; i++) {
      const t = now + i * 0.095 + Math.random() * 0.025;
      const freq = 720 + Math.random() * 480;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.04);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  playFortuneReveal(isTopTier = false) {
    this.init();
    if (!this.ctx || this.muted) return;
    const notes = isTopTier
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.15);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  playCameraShutter() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.065].forEach((offset, idx) => {
      const t = now + offset;
      const src = this.ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(0.05);
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = idx === 0 ? 2800 : 1900;
      hp.Q.value = 1.6;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.042);

      src.connect(hp).connect(g).connect(this.masterGain);
      src.start(t);
      src.stop(t + 0.05);
    });
  }

  playEventAlert(isGood = true) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = isGood ? [523.25, 783.99, 1046.5] : [392, 349.23, 293.66];
    notes.forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      osc.type = isGood ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = isGood ? 2400 : 1100;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.48);

      osc.connect(filter).connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  playWaterSplash() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(0.22);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.16);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.12, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(g).connect(this.masterGain);
    noise.connect(bp).connect(ng).connect(this.masterGain);
    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.2);
    noise.stop(now + 0.22);
  }

  playFireFan() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.18);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(980, now + 0.14);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    src.connect(lp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.18);
  }

  playTeaPour() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.75);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.linearRampToValueAtTime(1950, now + 0.65);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    src.connect(bp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.75);
    this.playSuccessArpeggio();
  }

  playWatering() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.55);
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1800;
    hp.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    src.connect(hp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.55);
    this.playWindChime(true, 0.085);
  }

  playCatMeow() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.28);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);

    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playPilgrimBless() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  playBossSpawn() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [82.4, 87.3, 123.5].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 1.2);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 1.35);
      osc.connect(lp).connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.4);
    });
  }

  playLightOrb() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.11);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);

    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playBossPurify() {
    this.playBronzeBell(1.0);
    setTimeout(() => this.playSuccessArpeggio(), 220);
  }

  // === BỘ TỔNG HỢP NHẠC PHẬT REMIX (VINAHOUSE / PENTATONIC SYNTH + 128 BPM AUTO-BEAT) ===
  playRemixKick(vol = 0.55) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playRemixBass(freq = 65.41, vol = 0.26) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.18);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(lp).connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playRemixHiHat(open = false) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = open ? 0.16 : 0.055;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(dur);

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6800;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(open ? 0.14 : 0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  playRemixSnareMo() {
    this.playWoodenFish(1.22, 'perfect');
    this.playRemixHiHat(true);
  }

  playRemixPluck(freq) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    [
      { type: 'triangle', detune: 0, gain: 0.24 },
      { type: 'sawtooth', detune: 5, gain: 0.1 }
    ].forEach((layer) => {
      const osc = this.ctx.createOscillator();
      osc.type = layer.type;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.value = layer.detune;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3400, now);
      lp.frequency.exponentialRampToValueAtTime(680, now + 0.55);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(layer.gain, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.68);

      osc.connect(lp).connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.72);
    });
  }

  playRemixPad(padIndex) {
    this.init();
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0]; // Ngũ cung C5 D5 E5 G5 A5
    if (padIndex === 0) {
      this.playRemixKick(0.62);
      this.playRemixBass(65.41, 0.28);
    } else if (padIndex === 1) {
      this.playRemixSnareMo();
    } else if (padIndex === 2) {
      this.playBronzeBell(0.68);
    } else {
      const f = notes[(padIndex - 3) % notes.length];
      this.playRemixPluck(f);
    }
  }

  toggleRemixBeat(onStep = null) {
    this.init();
    if (this.remixInterval) {
      clearInterval(this.remixInterval);
      this.remixInterval = null;
      return false;
    }
    let step = 0;
    const bassLine = [65.41, 65.41, 49.0, 49.0, 55.0, 55.0, 43.65, 49.0]; // C2 - G1 - A1 - F1
    const stepMs = Math.round((60000 / 128) / 2); // 128 BPM 8th-note Vinahouse groove
    this.remixInterval = setInterval(() => {
      if (this.muted) return;
      const barStep = step % 8;
      if (barStep % 2 === 0) {
        this.playRemixKick(0.42);
      } else {
        this.playRemixBass(bassLine[Math.floor(step / 4) % bassLine.length], 0.22);
        this.playRemixHiHat(barStep === 7);
      }
      if (barStep === 2 || barStep === 6) {
        this.playWoodenFish(1.12, 'perfect');
      }
      if (onStep) onStep(barStep);
      step += 1;
    }, stepMs);
    return true;
  }

  stopRemixBeat() {
    if (this.remixInterval) {
      clearInterval(this.remixInterval);
      this.remixInterval = null;
    }
  }

  // === SFX MỚI: QUIZ KINH TẾ, CÀ PHÊ DEADLINE, SÀN CHỨNG KHOÁN TÂM LINH, VƯỜN THẢO DƯỢC ===

  playQuizResult(correct = true) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = correct ? [523.25, 659.25, 783.99, 1046.5] : [330.0, 261.63];
    notes.forEach((freq, idx) => {
      const t = now + idx * (correct ? 0.065 : 0.12);
      const osc = this.ctx.createOscillator();
      osc.type = correct ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = correct ? 3200 : 900;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(correct ? 0.16 : 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0006, t + (correct ? 0.42 : 0.32));

      osc.connect(filter).connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  playCoffeePour() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Tiếng rót cà phê phin ấm áp + tiếng lách tách tách sứ
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.65);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(1650, now + 0.52);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

    src.connect(bp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.65);

    // Tiếng clink muỗng sứ
    const clinkTime = now + 0.38;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2150, clinkTime);
    osc.frequency.exponentialRampToValueAtTime(1880, clinkTime + 0.09);

    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.001, clinkTime);
    cg.gain.linearRampToValueAtTime(0.11, clinkTime + 0.005);
    cg.gain.exponentialRampToValueAtTime(0.0006, clinkTime + 0.18);

    osc.connect(cg).connect(this.masterGain);
    osc.start(clinkTime);
    osc.stop(clinkTime + 0.2);
  }

  playStockTrade(isBuy = true) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Mua: nốt kép đi lên rộn ràng; Bán: nốt khớp lệnh tiền về sắc nét
    const freqs = isBuy ? [659.25, 987.77] : [880.0, 1174.66, 1318.51];
    freqs.forEach((f, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.24);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  playHerbHarvest() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Tiếng lá xào xạc nhẹ + tiếng chuông thảo mộc trong trẻo
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(0.2);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(2800, now + 0.16);
    bp.Q.value = 1.8;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.14, now + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    src.connect(bp).connect(ng).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.2);

    [783.99, 1046.5, 1318.51].forEach((freq, i) => {
      const t = now + 0.05 + i * 0.06;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.45);

      osc.connect(g).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}
