export type FeedbackKind = "valid" | "invalid" | "warn";

// Single shared AudioContext — lazily created so SSR doesn't touch window.
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

const TONES: Record<FeedbackKind, { freq: number; duration: number; type: OscillatorType }> = {
  valid: { freq: 880, duration: 0.12, type: "sine" },
  invalid: { freq: 180, duration: 0.3, type: "sawtooth" },
  warn: { freq: 520, duration: 0.18, type: "triangle" },
};

const VIBRATE: Record<FeedbackKind, number | number[]> = {
  valid: 30,
  invalid: [60, 40, 60],
  warn: 80,
};

export function playFeedback(kind: FeedbackKind) {
  if (typeof window === "undefined") return;

  const audio = getCtx();
  if (audio) {
    try {
      if (audio.state === "suspended") void audio.resume();
      const tone = TONES[kind];
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = tone.type;
      osc.frequency.value = tone.freq;
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + tone.duration);
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + tone.duration + 0.02);
    } catch {
      /* audio not available */
    }
  }

  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(VIBRATE[kind]);
    } catch {
      /* vibration not available */
    }
  }
}
