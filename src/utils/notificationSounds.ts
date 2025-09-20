// Notification sound utilities
export class NotificationSounds {
  private static instance: NotificationSounds;
  private audioContext: AudioContext | null = null;
  private isEnabled = true;

  private constructor() {
    // Initialize audio context when first used
    this.initAudioContext();
  }

  static getInstance(): NotificationSounds {
    if (!NotificationSounds.instance) {
      NotificationSounds.instance = new NotificationSounds();
    }
    return NotificationSounds.instance;
  }

  private async initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  private async createBeep(frequency: number, duration: number, volume: number = 0.3) {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Failed to create beep:', error);
    }
  }

  async playCriticalAlert() {
    // High-pitched urgent beep pattern
    await this.createBeep(800, 0.2, 0.8);
    setTimeout(() => this.createBeep(800, 0.2, 0.8), 300);
    setTimeout(() => this.createBeep(800, 0.2, 0.8), 600);
  }

  async playWarningAlert() {
    // Medium-pitched warning beep
    await this.createBeep(600, 0.3, 0.6);
    setTimeout(() => this.createBeep(500, 0.3, 0.6), 400);
  }

  async playInfoAlert() {
    // Lower-pitched notification beep
    await this.createBeep(400, 0.2, 0.4);
  }

  async playMovementAlert() {
    // Soft click sound for movement updates
    await this.createBeep(300, 0.1, 0.3);
  }

  async playEmailAlert() {
    // Distinctive email notification sound
    await this.createBeep(450, 0.15, 0.5);
    setTimeout(() => this.createBeep(550, 0.15, 0.5), 200);
  }

  async playStatusAlert() {
    // Gentle status update sound
    await this.createBeep(350, 0.2, 0.4);
  }
}