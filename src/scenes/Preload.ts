import Phaser from 'phaser';
import { TEXT_STYLES } from '../core/UIStyles';

export class Preload extends Phaser.Scene {
  constructor() {
    super({ key: 'Preload' });
  }

  preload(): void {
    // Create loading text
    const loadingText = this.add.text(640, 360, 'Loading...', TEXT_STYLES.heading);
    loadingText.setOrigin(0.5);

    // Create progress bar
    const progressBar = this.add.rectangle(640, 400, 0, 30, 0x4ECDC4);
    const progressBox = this.add.rectangle(640, 400, 400, 30);
    progressBox.setStrokeStyle(4, 0xFFFFFF);

    this.load.on('progress', (value: number) => {
      progressBar.width = 400 * value;
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // In a real game, we'd load assets here
    // For this project, we're using programmatic shapes
  }

  create(): void {
    this.scene.start('Hub');
  }
}
