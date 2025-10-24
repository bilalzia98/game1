import Phaser from 'phaser';

export class Boot extends Phaser.Scene {
  constructor() {
    super({ key: 'Boot' });
  }

  preload(): void {
    // Minimal boot setup
  }

  create(): void {
    this.scene.start('Preload');
  }
}
