import Phaser from 'phaser';
import { TEXT_STYLES } from '../core/UIStyles';

export class UIOverlay extends Phaser.Scene {
  private timerText?: Phaser.GameObjects.Text;
  private errorsText?: Phaser.GameObjects.Text;
  private progressText?: Phaser.GameObjects.Text;
  private messageText?: Phaser.GameObjects.Text;
  private pauseButton?: Phaser.GameObjects.Container;
  private isPaused: boolean = false;
  private parentScene?: string;

  constructor() {
    super({ key: 'UIOverlay', active: false });
  }

  create(data: { parentScene: string }): void {
    this.parentScene = data.parentScene;

    // Timer
    this.timerText = this.add.text(50, 30, 'Time: 0:00', TEXT_STYLES.body);

    // Errors
    this.errorsText = this.add.text(50, 70, 'Errors: 0', TEXT_STYLES.body);

    // Progress
    this.progressText = this.add.text(50, 110, 'Progress: 0/3', TEXT_STYLES.body);

    // Message (centered, initially hidden)
    this.messageText = this.add.text(640, 100, '', {
      ...TEXT_STYLES.heading,
      backgroundColor: '#000000',
      padding: { x: 20, y: 10 }
    });
    this.messageText.setOrigin(0.5);
    this.messageText.setVisible(false);

    // Pause button
    const pauseBg = this.add.rectangle(1200, 50, 100, 50, 0x4ECDC4);
    pauseBg.setStrokeStyle(3, 0xFFFFFF);
    const pauseLabel = this.add.text(1200, 50, 'Pause', TEXT_STYLES.small);
    pauseLabel.setOrigin(0.5);
    
    this.pauseButton = this.add.container(0, 0, [pauseBg, pauseLabel]);
    
    pauseBg.setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.togglePause());
  }

  setTimer(seconds: number): void {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    this.timerText?.setText(`Time: ${mins}:${secs.toString().padStart(2, '0')}`);
  }

  setErrors(count: number): void {
    this.errorsText?.setText(`Errors: ${count}`);
  }

  setProgress(current: number, max: number): void {
    this.progressText?.setText(`Progress: ${current}/${max}`);
  }

  showMessage(message: string, duration: number = 2000): void {
    if (!this.messageText) return;
    
    this.messageText.setText(message);
    this.messageText.setVisible(true);
    
    this.time.delayedCall(duration, () => {
      this.messageText?.setVisible(false);
    });
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    
    if (this.isPaused) {
      if (this.parentScene) {
        this.scene.pause(this.parentScene);
      }
      const label = this.pauseButton?.list[1] as Phaser.GameObjects.Text;
      if (label) label.setText('Resume');
    } else {
      if (this.parentScene) {
        this.scene.resume(this.parentScene);
      }
      const label = this.pauseButton?.list[1] as Phaser.GameObjects.Text;
      if (label) label.setText('Pause');
    }
  }

  reset(): void {
    this.setTimer(0);
    this.setErrors(0);
    this.setProgress(0, 3);
    this.messageText?.setVisible(false);
    this.isPaused = false;
    const label = this.pauseButton?.list[1] as Phaser.GameObjects.Text;
    if (label) label.setText('Pause');
  }
}
