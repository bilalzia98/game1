import Phaser from 'phaser';
import { TextStyles } from '../core/UIStyles';

export default class UIOverlay extends Phaser.Scene {
  private timerText!: Phaser.GameObjects.Text;
  private errorsText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private isPaused: boolean = false;

  constructor() {
    super({ key: 'UIOverlay', active: false });
  }

  create() {
    const { width } = this.cameras.main;

    // Background panel
    const panel = this.add.rectangle(width / 2, 35, width - 40, 60, 0x000000, 0.7);

    // Timer
    this.timerText = this.add.text(50, 35, 'Time: 0:00', TextStyles.body);
    this.timerText.setOrigin(0, 0.5);
    this.timerText.setFontSize(20);

    // Errors
    this.errorsText = this.add.text(250, 35, 'Errors: 0', TextStyles.body);
    this.errorsText.setOrigin(0, 0.5);
    this.errorsText.setFontSize(20);

    // Progress
    this.progressText = this.add.text(450, 35, 'Step: 1/4', TextStyles.body);
    this.progressText.setOrigin(0, 0.5);
    this.progressText.setFontSize(20);

    // Pause button
    const pauseBtn = this.add.text(width - 100, 35, '[P] Pause', TextStyles.body);
    pauseBtn.setOrigin(0.5);
    pauseBtn.setFontSize(20);
    pauseBtn.setInteractive({ useHandCursor: true });
    pauseBtn.on('pointerdown', () => this.togglePause());

    // Message text (centered, hidden by default)
    this.messageText = this.add.text(width / 2, 100, '', {
      fontSize: '24px',
      color: '#ffd700',
      backgroundColor: '#000000',
      padding: { x: 20, y: 10 },
    });
    this.messageText.setOrigin(0.5);
    this.messageText.setVisible(false);

    // Keyboard
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-P', () => this.togglePause());
    }
  }

  public setTimer(seconds: number): void {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    this.timerText.setText(`Time: ${minutes}:${secs.toString().padStart(2, '0')}`);
  }

  public setErrors(count: number): void {
    this.errorsText.setText(`Errors: ${count}`);
  }

  public setProgress(current: number, total: number): void {
    this.progressText.setText(`Step: ${current}/${total}`);
  }

  public showMessage(message: string, duration: number = 3000): void {
    this.messageText.setText(message);
    this.messageText.setVisible(true);

    this.time.delayedCall(duration, () => {
      this.messageText.setVisible(false);
    });
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    const scene = this.scene.get(this.scene.manager.keys[this.scene.manager.keys.length - 1]);
    
    if (this.isPaused) {
      scene.scene.pause();
      this.showMessage('PAUSED - Press P to resume', 999999);
    } else {
      scene.scene.resume();
      this.messageText.setVisible(false);
    }
  }

  public reset(): void {
    this.setTimer(0);
    this.setErrors(0);
    this.setProgress(1, 4);
    this.messageText.setVisible(false);
  }
}
