let audioCtx: AudioContext | null = null;
let muted = false;

export function setPortalMuted(next: boolean) {
  muted = next;
}

export function isPortalMuted(): boolean {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "triangle",
  volume = 0.08,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPop() {
  playTone(520, 0.09, "sine", 0.07, 0, 740);
}

export function playBoop() {
  playTone(420, 0.11, "triangle", 0.09, 0, 680);
  playTone(680, 0.12, "sine", 0.07, 0.07, 880);
}

export function playSuccess() {
  playTone(523.25, 0.14, "triangle", 0.08, 0);
  playTone(659.25, 0.14, "triangle", 0.08, 0.09);
  playTone(783.99, 0.22, "triangle", 0.09, 0.18);
}

export function playOops() {
  playTone(320, 0.14, "sawtooth", 0.035, 0, 240);
  playTone(230, 0.2, "triangle", 0.06, 0.11, 180);
}

export function playStar() {
  playTone(659.25, 0.12, "sine", 0.08, 0);
  playTone(880, 0.12, "sine", 0.08, 0.08);
  playTone(1046.5, 0.24, "triangle", 0.09, 0.16);
  playTone(1318.5, 0.3, "sine", 0.07, 0.25);
}

export function playSpin() {
  playTone(340, 0.06, "triangle", 0.06, 0);
  playTone(440, 0.06, "triangle", 0.06, 0.05);
  playTone(580, 0.06, "triangle", 0.06, 0.1);
  playTone(760, 0.12, "sine", 0.08, 0.15);
}

export function playNote(freq: number, duration = 0.3) {
  playTone(freq, duration, "triangle", 0.1, 0);
}
