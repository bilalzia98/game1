export class AudioManager {
  private context: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.context = new AudioContext();
      } catch (e) {
        console.warn('Web Audio API not supported');
      }
    }
  }

  playClick(): void {
    this.playTone(800, 0.05, 0.1);
  }

  playSuccess(): void {
    this.playTone(1200, 0.1, 0.2);
    setTimeout(() => this.playTone(1600, 0.1, 0.2), 100);
  }

  playError(): void {
    this.playTone(200, 0.2, 0.3);
  }

  private playTone(frequency: number, duration: number, volume: number = 0.1): void {
    if (!this.context) return;

    try {
      const oscillator = this.context.createOscillator();
      const gainNode = this.context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.context.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(volume, this.context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

      oscillator.start(this.context.currentTime);
      oscillator.stop(this.context.currentTime + duration);
    } catch (e) {
      // Silent fail
    }
  }
}

export default new AudioManager();
