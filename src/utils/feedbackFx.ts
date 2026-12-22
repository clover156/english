/**
 * Lightweight, zero-dependency micro-delight sound & smooth interaction utilities.
 * Uses gentle Web Audio tones (never harsh buzzers) and respects reduced-motion preferences.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playToneSequence(
  notes: Array<{ freq: number; delay: number; duration: number; gain: number; type?: OscillatorType }>
): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type ?? 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);

      gain.gain.setValueAtTime(0.0001, now + n.delay);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.duration + 0.02);
    }
  } catch {
    // Silent fallback on restricted audio contexts
  }
}

/** Ultra-light tactile tick for checklist toggles, option taps, and step transitions */
export function playSoftTick(): void {
  playToneSequence([{ freq: 620, delay: 0, duration: 0.06, gain: 0.032, type: 'triangle' }]);
}

/** Bubbly positive 2-note pop (E5 -> A5) for correct answers, saved words, Good/Easy ratings */
export function playSuccessPop(): void {
  playToneSequence([
    { freq: 659.25, delay: 0, duration: 0.11, gain: 0.052, type: 'sine' },
    { freq: 880.0, delay: 0.065, duration: 0.16, gain: 0.06, type: 'sine' },
  ]);
}

/** Warm, gentle single tone for "try again" / "review again" — never a harsh error buzzer */
export function playGentleNudge(): void {
  playToneSequence([{ freq: 392.0, delay: 0, duration: 0.14, gain: 0.038, type: 'sine' }]);
}

/** Cheerful 4-note sparkle triad (C5 -> E5 -> G5 -> C6) for finishing a quiz, tab, drill, or review */
export function playMiniFanfare(): void {
  playToneSequence([
    { freq: 523.25, delay: 0, duration: 0.14, gain: 0.055, type: 'sine' },
    { freq: 659.25, delay: 0.075, duration: 0.15, gain: 0.06, type: 'sine' },
    { freq: 783.99, delay: 0.15, duration: 0.17, gain: 0.065, type: 'sine' },
    { freq: 1046.5, delay: 0.23, duration: 0.3, gain: 0.07, type: 'triangle' },
  ]);
}

/** Smoothly scrolls an element into view while honoring prefers-reduced-motion */
export function smoothScrollToElement(
  el: HTMLElement | null | undefined,
  block: ScrollLogicalPosition = 'start'
): void {
  if (!el || typeof window === 'undefined') return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block,
  });
}

const VI_CHEERS = [
  'Quá mượt! ✨',
  'Chuẩn luôn! 🎯',
  'Xịn quá bạn ơi! 🚀',
  'Đỉnh thật sự! 🌟',
  'Cứ thế phát huy nhé! 💫',
];

const EN_CHEERS = [
  'Smooth! ✨',
  'Spot on! 🎯',
  'Nailed it! 🚀',
  'Awesome! 🌟',
  'Keep rolling! 💫',
];

export function pickCheer(isEn: boolean, seed = Math.floor(Math.random() * 100)): string {
  const list = isEn ? EN_CHEERS : VI_CHEERS;
  return list[Math.abs(seed) % list.length];
}
