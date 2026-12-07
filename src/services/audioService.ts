export type ToneName = 'move' | 'repeat' | 'skip' | 'error' | 'finish';

interface Tone {
  frequency: number;
  duration: number;
  delay?: number;
  type?: OscillatorType;
}

const TONES: Readonly<Record<ToneName, readonly Tone[]>> = Object.freeze({
  move: [{ frequency: 660, duration: 0.09 }, { frequency: 880, duration: 0.12, delay: 0.09 }],
  repeat: [{ frequency: 440, duration: 0.12 }],
  skip: [{ frequency: 330, duration: 0.14 }],
  error: [{ frequency: 180, duration: 0.2, type: 'square' }],
  finish: [
    { frequency: 523, duration: 0.12 },
    { frequency: 659, duration: 0.12, delay: 0.12 },
    { frequency: 784, duration: 0.24, delay: 0.24 },
  ],
});

let audioContext: AudioContext | null = null;

type AudioContextGlobal = typeof globalThis & { webkitAudioContext?: typeof AudioContext };

function getAudioContextClass(): typeof AudioContext | null {
  const scope = globalThis as AudioContextGlobal;
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}

/**
 * Creates the audio context. Browsers only allow audio after a user gesture, so call this
 * from a click or key handler. Safe to call repeatedly.
 */
export function unlockAudio(): void {
  if (audioContext) {
    if (audioContext.state === 'suspended') void audioContext.resume();
    return;
  }
  const AudioContextClass = getAudioContextClass();
  if (!AudioContextClass) return;
  try {
    audioContext = new AudioContextClass();
  } catch (error: unknown) {
    console.warn('Sound is unavailable in this browser.', error);
  }
}

export function playSound(name: ToneName, { enabled }: { enabled: boolean }): void {
  if (!enabled || !audioContext || audioContext.state !== 'running') return;
  const tones = TONES[name];
  const now = audioContext.currentTime;
  for (const tone of tones) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = now + (tone.delay ?? 0);
    oscillator.type = tone.type ?? 'sine';
    oscillator.frequency.value = tone.frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.2, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + tone.duration + 0.02);
  }
}

/** Test helper: forget the context so each test starts clean. */
export function resetAudioForTests(): void {
  audioContext = null;
}
