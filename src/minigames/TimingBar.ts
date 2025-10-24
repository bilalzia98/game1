import Phaser from 'phaser';
import type { MinigameCallbacks } from '../types';
import { getDifficultyConfig } from '../core/Difficulty';
import { GlobalState } from '../core/GlobalState';
import { Audio } from '../core/Audio';

export class TimingBar {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private indicator: Phaser.GameObjects.Rectangle;
  private targetZone: Phaser.GameObjects.Rectangle;
  private callbacks: MinigameCallbacks;
  
  private barWidth: number = 600;
  private barHeight: number = 60;
  private indicatorPos: number = 0;
  private direction: number = 1;
  private speed: number = 2;
  private isActive: boolean = false;
  
  private successCount: number = 0;
  private errorCount: number = 0;
  private targetHits: number;
  private allowedErrors: number;
  
  private spaceKey: Phaser.Input.Keyboard.Key | null = null;
  
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    callbacks: MinigameCallbacks
  ) {
    this.scene = scene;
    this.callbacks = callbacks;
    
    const config = getDifficultyConfig(GlobalState.difficulty);
    this.speed = 2 * config.speed;
    this.targetHits = config.rounds * 6;
    this.allowedErrors = config.allowedMistakes;
    
    this.container = scene.add.container(x, y);
    
    // Background bar
    const bg = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, 0x333333);
    this.container.add(bg);
    
    // Target zone (green)
    const targetWidth = 150;
    const targetX = -this.barWidth / 2 + this.barWidth / 2;
    this.targetZone = scene.add.rectangle(targetX, 0, targetWidth, this.barHeight, 0x2ecc71, 0.5);
    this.container.add(this.targetZone);
    
    // Indicator
    this.indicator = scene.add.rectangle(-this.barWidth / 2, 0, 10, this.barHeight, 0xffffff);
    this.container.add(this.indicator);
    
    // Instructions
    const instructions = scene.add.text(0, -80, 'Press SPACE when indicator is in the green zone', {
      fontSize: '22px',
      color: '#ffffff',
    });
    instructions.setOrigin(0.5);
    this.container.add(instructions);
    
    // Status text
    const statusText = scene.add.text(0, 80, `Hits: 0/${this.targetHits} | Errors: 0/${this.allowedErrors}`, {
      fontSize: '22px',
      color: '#ffffff',
    });
    statusText.setOrigin(0.5);
    this.container.add(statusText);
    this.container.setData('statusText', statusText);
    
    // Keyboard
    if (scene.input.keyboard) {
      this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }
  }
  
  public start(): void {
    this.isActive = true;
    this.successCount = 0;
    this.errorCount = 0;
    this.updateStatus();
  }
  
  public stop(): void {
    this.isActive = false;
  }
  
  public update(): void {
    if (!this.isActive) return;
    
    // Move indicator
    this.indicatorPos += this.direction * this.speed;
    
    if (this.indicatorPos >= this.barWidth / 2) {
      this.indicatorPos = this.barWidth / 2;
      this.direction = -1;
    } else if (this.indicatorPos <= -this.barWidth / 2) {
      this.indicatorPos = -this.barWidth / 2;
      this.direction = 1;
    }
    
    this.indicator.x = this.indicatorPos;
    
    // Check for space key press
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.checkTiming();
    }
  }
  
  private checkTiming(): void {
    const targetBounds = this.targetZone.getBounds();
    const indicatorX = this.container.x + this.indicatorPos;
    
    const isInTarget = 
      indicatorX >= targetBounds.x - targetBounds.width / 2 &&
      indicatorX <= targetBounds.x + targetBounds.width / 2;
    
    if (isInTarget) {
      this.successCount++;
      Audio.playSuccess();
    } else {
      this.errorCount++;
      Audio.playError();
    }
    
    this.updateStatus();
    this.checkCompletion();
  }
  
  private updateStatus(): void {
    const statusText = this.container.getData('statusText') as Phaser.GameObjects.Text;
    if (statusText) {
      statusText.setText(`Hits: ${this.successCount}/${this.targetHits} | Errors: ${this.errorCount}/${this.allowedErrors}`);
    }
  }
  
  private checkCompletion(): void {
    if (this.successCount >= this.targetHits) {
      this.isActive = false;
      if (this.callbacks.onSuccess) {
        this.callbacks.onSuccess();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(true);
      }
    } else if (this.errorCount > this.allowedErrors) {
      this.isActive = false;
      if (this.callbacks.onFail) {
        this.callbacks.onFail();
      }
      if (this.callbacks.onComplete) {
        this.callbacks.onComplete(false);
      }
    }
  }
  
  public destroy(): void {
    this.isActive = false;
    this.container.destroy();
    if (this.spaceKey) {
      this.spaceKey.destroy();
    }
  }
}
