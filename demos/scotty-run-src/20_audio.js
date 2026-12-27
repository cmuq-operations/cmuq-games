// ============================================================
// AUDIO — Web Audio API synthesized sounds
// ============================================================
let audioCtx = null;
function initAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!audioCtx && AC) audioCtx = new AC();
    if (audioCtx && audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
  } catch (err) {
    audioCtx = null; // no sound available: the game still plays
  }
}
function toggleMute() {
  muted = !muted;
  document.getElementById('muteBtn').textContent = muted ? 'MUTE' : 'SND';
}
function playSound(type) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime;
  const g = audioCtx.createGain();
  g.connect(audioCtx.destination);

  if (type === 'jump') {
    const o = audioCtx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(200, t);
    o.frequency.linearRampToValueAtTime(400, t + 0.1);
    g.gain.setValueAtTime(0.15, t);
    g.gain.linearRampToValueAtTime(0, t + 0.1);
    o.connect(g); o.start(t); o.stop(t + 0.1);
  } else if (type === 'doubleJump') {
    const o = audioCtx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(400, t);
    o.frequency.linearRampToValueAtTime(600, t + 0.08);
    g.gain.setValueAtTime(0.15, t);
    g.gain.linearRampToValueAtTime(0, t + 0.08);
    o.connect(g); o.start(t); o.stop(t + 0.08);
  } else if (type === 'coin') {
    const o = audioCtx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(800, t);
    o.frequency.linearRampToValueAtTime(1200, t + 0.08);
    o.frequency.linearRampToValueAtTime(800, t + 0.15);
    g.gain.setValueAtTime(0.12, t);
    g.gain.linearRampToValueAtTime(0, t + 0.15);
    o.connect(g); o.start(t); o.stop(t + 0.15);
  } else if (type === 'shield') {
    const o = audioCtx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(300, t);
    o.frequency.linearRampToValueAtTime(800, t + 0.3);
    g.gain.setValueAtTime(0.15, t);
    g.gain.linearRampToValueAtTime(0, t + 0.3);
    o.connect(g); o.start(t); o.stop(t + 0.3);
  } else if (type === 'stomp') {
    const o = audioCtx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(100, t);
    o.frequency.linearRampToValueAtTime(50, t + 0.1);
    g.gain.setValueAtTime(0.2, t);
    g.gain.linearRampToValueAtTime(0, t + 0.1);
    o.connect(g); o.start(t); o.stop(t + 0.1);
  } else if (type === 'hit') {
    const o = audioCtx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(80, t);
    g.gain.setValueAtTime(0.18, t);
    g.gain.linearRampToValueAtTime(0, t + 0.2);
    o.connect(g); o.start(t); o.stop(t + 0.2);
  } else if (type === 'bossHit') {
    const o = audioCtx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(150, t);
    o.frequency.linearRampToValueAtTime(50, t + 0.15);
    g.gain.setValueAtTime(0.22, t);
    g.gain.linearRampToValueAtTime(0, t + 0.15);
    o.connect(g); o.start(t); o.stop(t + 0.15);
  } else if (type === 'bossDefeat') {
    // C-E-G-C triumphant arpeggio
    const notes = [261.6, 329.6, 392, 523.3];
    notes.forEach((freq, i) => {
      const o = audioCtx.createOscillator();
      const ng = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t + i * 0.12);
      ng.gain.setValueAtTime(0.15, t + i * 0.12);
      ng.gain.linearRampToValueAtTime(0, t + i * 0.12 + 0.2);
      o.connect(ng); ng.connect(audioCtx.destination);
      o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.2);
    });
  }
}

// Called whenever the scene changes: city id, or title, boss, buggy, victory...
function setMusic(track) {}
