import Phaser from 'phaser';

export interface TimingBarConfig {
  speed: number;
  targetHits: number;
  allowedMistakes: number;
  duration: number;
}

export class TimingBar {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private indicator: Phaser.GameObjects.Rectangle;
  private targetZone: Phaser.GameObjects.Rectangle;
  private bar: Phaser.GameObjects.Rectangle;
  private config: TimingBarConfig;
  private successCount: number = 0;
  private errorCount: number = 0;
  private direction: number = 1;
  private position: number = 0;
  private active: boolean = false;
  private instructionText: Phaser.GameObjects.Text;
  private onComplete: (success: boolean, errors: number) => void;
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private timer?: Phaser.Time.TimerEvent;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    config: TimingBarConfig,
    onComplete: (success: boolean, errors: number) => void
  ) {
    this.scene = scene;
    this.config = config;
    this.onComplete = onComplete;
    this.container = scene.add.container(x, y);

    // Create UI
    const barWidth = 600;
    const barHeight = 40;
    
    this.bar = scene.add.rectangle(0, 0, barWidth, barHeight, 0x444444);
    this.bar.setStrokeStyle(4, 0xFFFFFF);
    
    const targetWidth = 100;
    const targetX = -50;
    this.targetZone = scene.add.rectangle(targetX, 0, targetWidth, barHeight, 0x00FF00, 0.5);
    
    this.indicator = scene.add.rectangle(-barWidth/2, 0, 20, barHeight, 0xFFFF00);
    
    this.instructionText = scene.add.text(0, -60, 'Press SPACE when indicator is in green zone', {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    this.instructionText.setOrigin(0.5);
    
    const statusText = scene.add.text(0, 60, `Target: ${config.targetHits} hits | Errors: 0/${config.allowedMistakes}`, {
      fontSize: '22px',
      color: '#FFFFFF'
    });
    statusText.setOrigin(0.5);
    (this as any).statusText = statusText;
    
    this.container.add([this.bar, this.targetZone, this.indicator, this.instructionText, statusText]);
    
    this.spaceKey = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  start(): void {
    this.active = true;
    this.successCount = 0;
    this.errorCount = 0;
    this.position = -300;
    
    this.scene.input.on('pointerdown', this.handleInput, this);
    this.spaceKey?.on('down', this.handleInput, this);
    
    // Auto-complete after duration
    this.timer = this.scene.time.delayedCall(this.config.duration, () => {
      this.stop(false);
    });
  }

  stop(success: boolean = false): void {
    this.active = false;
    this.scene.input.off('pointerdown', this.handleInput, this);
    this.spaceKey?.off('down', this.handleInput, this);
    if (this.timer) this.timer.remove();
    
    const finalSuccess = success && this.successCount >= this.config.targetHits && this.errorCount <= this.config.allowedMistakes;
    this.onComplete(finalSuccess, this.errorCount);
  }

  private handleInput = (): void => {
    if (!this.active) return;
    
    const inZone = Math.abs(this.indicator.x - this.targetZone.x) < 50;
    
    if (inZone) {
      this.successCount++;
      this.indicator.setFillStyle(0x00FF00);
      this.scene.time.delayedCall(100, () => {
        if (this.indicator) this.indicator.setFillStyle(0xFFFF00);
      });
    } else {
      this.errorCount++;
      this.indicator.setFillStyle(0xFF0000);
      this.scene.time.delayedCall(100, () => {
        if (this.indicator) this.indicator.setFillStyle(0xFFFF00);
      });
    }
    
    this.updateStatus();
    
    if (this.successCount >= this.config.targetHits) {
      this.stop(true);
    } else if (this.errorCount > this.config.allowedMistakes) {
      this.stop(false);
    }
  };

  private updateStatus(): void {
    const statusText = (this as any).statusText as Phaser.GameObjects.Text;
    statusText.setText(`Hits: ${this.successCount}/${this.config.targetHits} | Errors: ${this.errorCount}/${this.config.allowedMistakes}`);
  }

  update(): void {
    if (!this.active) return;
    
    this.position += this.direction * this.config.speed * 3;
    
    if (this.position > 300) {
      this.position = 300;
      this.direction = -1;
    } else if (this.position < -300) {
      this.position = -300;
      this.direction = 1;
    }
    
    this.indicator.x = this.position;
  }

  destroy(): void {
    this.active = false;
    if (this.timer) this.timer.remove();
    this.scene.input.off('pointerdown', this.handleInput, this);
    this.spaceKey?.off('down', this.handleInput, this);
    this.container.destroy();
  }
}
